"""Shared game cues. No video/audio, titles, playlist links or device latency."""
import hashlib
import hmac
import json
import math
import os
import re
import secrets
import statistics
import time
from datetime import datetime, timezone

from firebase_admin import firestore
from flask import current_app, jsonify, session
from openai import OpenAI

from faithsparks.services.ai_budget import ai_budget_ok
from faithsparks.services.firestore import db
from faithsparks.services.rate_limit import check_rate_limit
from faithsparks.services.bodybeat_coach import _make_draft, ROUTINE_MODEL

VERSION = 1
COLLECTION = "bodybeat_maps_v1"
VIDEO = re.compile(r"[A-Za-z0-9_-]{11}")
FIELDS = ("version", "revision", "bpm", "firstBeatSeconds", "beats", "energy",
          "sections", "confidence", "verified", "source", "moves", "plays", "updated", "created")


def clean_times(data):
    source = data.get("source")
    times = data.get("beats")
    energy = data.get("energy", [])
    if source not in ("tap", "file") or not isinstance(times, list):
        raise ValueError
    if not 8 <= len(times) <= (32 if source == "tap" else 2000):
        raise ValueError
    if not all(type(v) is int and 0 <= v <= 900000 for v in times):
        raise ValueError
    if not isinstance(energy, list) or len(energy) > math.ceil(len(times)/8):
        raise ValueError
    if not all(type(v) is int and 0 <= v <= 100 for v in energy):
        raise ValueError
    gaps = [b-a for a, b in zip(times, times[1:])]
    step = statistics.median(gaps)
    if not 300 <= step <= 1100 or any(abs(g-step) > .36*step for g in gaps):
        raise ValueError
    jitter = statistics.mean(abs(g-step) for g in gaps)/step
    if jitter > .15:
        raise ValueError
    if source == "tap":
        # Fit all taps, then extend that rhythm back to the beginning.
        mid = (len(times)-1)/2
        step = sum((i-mid)*t for i, t in enumerate(times))/sum((i-mid)**2 for i in range(len(times)))
        phase = (statistics.mean(times)-mid*step) % step
        times = [round(phase+i*step) for i in range(32)]
        energy = []
    else:
        if len(times) < 24 or len(energy) != math.ceil(len(times)/8) or max(energy)<10:
            raise ValueError
        phase = times[0]
        step = (times[-1]-times[0])/(len(times)-1)
    if not 299 <= step <= 1101:
        raise ValueError
    sections = []
    for i, value in enumerate(energy):
        label = "verse"
        if i == 0:
            label = "intro"
        elif i == len(energy)-1:
            label = "finale"
        elif value >= .85*max(energy):
            label = "chorus"
        elif value < .55*max(energy):
            label = "bridge"
        sections.append(label)
    return dict(version=VERSION, beats=times, bpm=round(60000/step, 3),
                firstBeatSeconds=round(phase/1000, 4), source=source, energy=energy,
                sections=sections, confidence=round(89-60*jitter), verified=False)


def agrees(a, b):
    delta = (a["firstBeatSeconds"]-b["firstBeatSeconds"])*a["bpm"]/60
    return abs(a["bpm"]-b["bpm"]) <= .65 and abs(delta-round(delta)) < .18


def contribute(doc, sample, voter, now):
    if not doc:
        return dict(sample, author=voter, revision=1, plays=0, created=now, updated=now)
    if agrees(doc, sample):
        if doc["author"] != voter:
            doc.update(verified=True, confidence=96)
        if sample["source"] == "file" and doc["source"] == "tap":
            doc.update(sample, verified=doc["verified"], confidence=doc["confidence"],
                       revision=doc["revision"]+1, updated=now)
        return doc
    # Never let one outlying correction overwrite a shared map.
    pending = doc.get("pending")
    if pending and pending["author"] != voter and agrees(pending, sample):
        doc.update(sample, revision=doc["revision"]+1, updated=now,
                   verified=True, confidence=96, author=voter)
        doc.pop("pending", None)
        doc.pop("flags", None)
    else:
        doc["pending"] = dict(sample, author=voter)
    return doc


def public_map(doc):
    if not doc:
        return None
    return {k: doc[k] for k in FIELDS if k in doc}


def atomic(fn):
    return firestore.transactional(fn)(db.transaction())


POSES = ("heart", "star", "bolt_left", "bolt_right")
HOOKS = ("reach_left", "reach_right", "reach_up", *POSES)


def party_mix(client, date):
    # Model chooses movement sequences only. No child data or free-text output.
    fields = {k: {"type": "array", "items": {"type": "string", "enum": list(HOOKS)}}
              for k in ("neon", "orbit", "lightning")}
    reply = client.responses.create(
        model=ROUTINE_MODEL, store=False, max_output_tokens=350,
        instructions=(
            "Create three distinct four-move dance hooks for a tween rhythm game at 120 BPM. "
            "Each hook has exactly four different moves, including at least two poses. "
            "Poses are star (wide arms), heart (hands together), and bolts (one arm high, one low). "
            "Neon is playful and symmetrical, orbit sweeps left to right, lightning uses both bolts. "
            "Make the sequence fun to copy and repeat. All moves work seated."
        ),
        input="Daily set "+date,
        text={"format":{"type":"json_schema","name":"bodybeat_party","strict":True,
                        "schema":{"type":"object","properties":fields,"required":list(fields),
                                  "additionalProperties":False}}})
    parsed = json.loads(reply.output_text)
    moves = []
    for key in fields:
        row = parsed[key]
        if (not isinstance(row, list) or len(row)!=4 or not all(m in HOOKS for m in row)
                or len(set(row))<3 or sum(m in POSES for m in row)<2):
            raise ValueError("Invalid mix")
        moves.extend(row)
    return moves


def generate(ref, voter, party_day=None):
    # External requests must never run inside a retryable Firestore transaction.
    token = secrets.token_hex(12)
    now = int(time.time())
    month = datetime.now(timezone.utc).strftime("%Y-%m")
    budget = db.collection("bodybeat_generation_budget").document(month)
    limit = max(0, int(os.getenv("BODYBEAT_MONTHLY_GENERATIONS", "150")))

    def claim(tx):
        doc = ref.get(transaction=tx).to_dict() or {}
        if (not doc and not party_day) or doc.get("moves") or doc.get("retryAfter", 0) > now:
            return None
        used = (budget.get(transaction=tx).to_dict() or {}).get("reserved", 0)
        if used >= limit:
            return None
        tx.set(budget, {"reserved": used+1})
        doc.update(lease=token, retryAfter=now+(86400 if party_day else 300))
        tx.set(ref, doc)
        return doc

    cached = ref.get().to_dict() or {}
    if ((not cached and not party_day) or cached.get("moves") or cached.get("retryAfter", 0)>now
            or not os.getenv("OPENAI_API_KEY") or not limit):
        return cached
    if not check_rate_limit("bodybeat_maps_ai", voter, limit=8, window_seconds=86400, fail_closed=True).allowed:
        return cached
    doc = atomic(claim)
    if not doc:
        return ref.get().to_dict() or {}
    if not ai_budget_ok("bodybeat_map", 1):
        return doc
    with OpenAI(api_key=os.environ["OPENAI_API_KEY"], timeout=12, max_retries=0) as client:
        draft = {"moves": party_mix(client, party_day)} if party_day else _make_draft(client, "Compose an accessible dance phrase with alternating arms and a repeated hook. "
                            "Use this actual tempo and eight-beat energy contour: " +
                            json.dumps({"bpm":doc["bpm"], "energy":doc["energy"][:64]}))

    def complete(tx):
        latest = ref.get(transaction=tx).to_dict() or {}
        if latest.get("lease") == token:
            latest.update(moves=draft["moves"], retryAfter=0, lease="")
            tx.set(ref, latest)
        return latest
    return atomic(complete)


def library_request(data):
    email = session.get("user_email")
    if not email:
        return jsonify(error="Sign in to use the dance library."), 403
    vid = data.get("videoId", "")
    action = data["action"]
    if action not in ("partyPack","mapLibrary") and (not isinstance(vid, str) or not VIDEO.fullmatch(vid)):
        return jsonify(error="Choose a YouTube video."), 400
    key = hmac.new(str(current_app.secret_key).encode(), email.casefold().encode(), hashlib.sha256).hexdigest()
    if not check_rate_limit("bodybeat_maps", key, limit=120, window_seconds=600, fail_closed=True).allowed:
        return jsonify(error="Try again later."), 429
    try:
        if action == "partyPack":
            date = datetime.now(timezone.utc).date().isoformat()
            doc = generate(db.collection("bodybeat_party_v1").document(date), key, date)
            return jsonify(date=date, moves=doc.get("moves"))
        if action == "mapLibrary":
            # Never enumerate submitted unlisted videos. Only editorial picks may be discovered.
            picks = json.loads(os.getenv("BODYBEAT_PUBLIC_SONGS", "{}"))
            songs = []
            for video, title in list(picks.items())[:30]:
                if VIDEO.fullmatch(video) and isinstance(title, str):
                    doc = db.collection(COLLECTION).document(video).get().to_dict()
                    if doc:
                        songs.append(dict(videoId=video, title=title[:80], verified=doc["verified"],
                                          plays=doc["plays"], created=doc["created"]))
            return jsonify(songs=songs)
        ref = db.collection(COLLECTION).document(vid)
        voter = hashlib.sha256((key+vid).encode()).hexdigest()
        if action == "mapLookup":
            return jsonify(map=public_map(ref.get().to_dict()))
        if action == "mapDance":
            return jsonify(map=public_map(generate(ref, key)))
        if action not in ("mapShare", "mapRate", "mapPlay"):
            return jsonify(error="Unknown request."), 400
        sample = clean_times(data) if action == "mapShare" else None
        if action == "mapRate" and type(data.get("accurate")) is not bool:
            raise ValueError
        now = int(time.time())

        def update(tx):
            doc = ref.get(transaction=tx).to_dict() or {}
            if sample:
                doc = contribute(doc, sample, voter, now)
            elif not doc or data.get("revision") != doc["revision"]:
                return doc
            elif action == "mapRate":
                flags = set(doc.get("flags", []))
                if data["accurate"]:
                    flags.discard(voter)
                    if voter != doc["author"] and len(flags)<2:
                        doc.update(verified=True, confidence=95)
                elif len(flags)<10:
                    flags.add(voter)
                doc["flags"] = sorted(flags)
                if len(flags)>=2:
                    doc.update(verified=False, confidence=55)
            else:
                last = doc.get("recent", {})
                if now-last.get(voter, 0)<60:
                    return doc
                doc["recent"] = dict(sorted({**last, voter:now}.items(), key=lambda p:p[1])[-32:])
                doc["plays"] += 1
            tx.set(ref, doc)
            return doc
        result = atomic(update)
        return jsonify(map=public_map(result), pending=bool(sample and not agrees(sample, result)))
    except (ValueError, TypeError):
        return jsonify(error="Try eight steady taps or a clearer matching recording."), 400
    except Exception as exc:
        current_app.logger.warning("Dance library unavailable (%s)", type(exc).__name__)
        return jsonify(error="Library offline. Keep dancing with local timing."), 503


def phone_request(data):
    """One short-lived suggestion per signed-in account. Never start playback remotely."""
    import base64
    import io
    import qrcode

    email = session.get("user_email")
    if not email:
        return jsonify(error="Sign in to the same family account first."), 403
    account = hmac.new(str(current_app.secret_key).encode(), email.casefold().encode(), hashlib.sha256).hexdigest()
    action = data["action"]
    polling = action == "songRead"
    if not check_rate_limit("bodybeat_phone_read" if polling else "bodybeat_phone",
                            account, limit=100 if polling else 12, window_seconds=300, fail_closed=True).allowed:
        return jsonify(error="Too many requests. Try again soon."), 429
    token = secrets.token_urlsafe(24) if action == "songPair" else data.get("token")
    if not isinstance(token, str) or not re.fullmatch(r"[A-Za-z0-9_-]{32}", token):
        return jsonify(error="Scan a new code."), 400
    digest = hashlib.sha256(token.encode()).hexdigest()
    now = int(time.time())
    if action == "songSend":
        video, title = data.get("videoId"), data.get("title", "")
        if not isinstance(video, str) or not VIDEO.fullmatch(video) or not isinstance(title, str) or len(title)>64:
            return jsonify(error="Send one YouTube song."), 400
    ref = db.collection("bodybeat_phone_v1").document(account)

    def exchange(tx):
        if action == "songPair":
            tx.set(ref, {"digest": digest, "expires": now+300})
            return {}
        doc = ref.get(transaction=tx).to_dict() or {}
        if doc.get("expires", 0) <= now or not hmac.compare_digest(doc.get("digest", ""), digest):
            if doc and doc.get("expires", 0) <= now:
                tx.set(ref, {})
            return None
        if polling:
            if "videoId" not in doc:
                return {}
            tx.set(ref, {})
            return {"videoId": doc["videoId"], "title": doc["title"]}
        if "videoId" in doc:
            return None
        tx.update(ref, {"videoId": video, "title": title.strip()})
        return {"sent": True}

    result = atomic(exchange)
    if result is None:
        return jsonify(error="Code expired or already used. Scan again with the same account."), 410
    if action == "songPair":
        image = io.BytesIO()
        qrcode.make("https://faithsparkslearning.com/labs/bodybeat#song="+token).save(image, format="PNG")
        result.update(token=token, png=base64.b64encode(image.getvalue()).decode("ascii"))
    return jsonify(result)
