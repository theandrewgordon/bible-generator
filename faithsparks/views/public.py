import hashlib
import hmac
import json
import os
import re
import secrets
from datetime import datetime, timedelta, timezone
from io import BytesIO
from pathlib import Path

from firebase_admin import firestore
from PIL import Image, ImageDraw, ImageFont
from flask import Blueprint, jsonify, make_response, render_template, redirect, url_for, session, Response, request, flash, send_file, abort, current_app, g
from flask_dance.contrib.google import google
from faithsparks.util.proverb import get_proverb_of_day
from faithsparks.services.collections import get_collections
from faithsparks.services.lesson_pack import (
    LESSON_PACK_AGE_PROFILES,
    LESSON_PACK_MODES,
    LESSON_PACK_SESSION_MINUTES,
    available_lesson_pack_versions,
    selectable_lesson_pack_versions,
    create_lesson_pack,
)
from faithsparks.services.rate_limit import check_rate_limit
from faithsparks.services.sharded_counters import shard_ref
from faithsparks.services.firestore import db
from faithsparks.services.account_operations import generation_guard
from faithsparks.services.scroll_quest_release import story_intro as scroll_quest_intro
from faithsparks.services.storage import signed_url_for_path
from faithsparks.services.users import get_user_doc, has_family_game_night_access
from faithsparks.util.request_utils import get_client_ip
from faithsparks.products import MATURITY, products_for, products_for_audience, product_is_available, learning_adventures


bp = Blueprint('public', __name__)
MAX_LESSON_PACK_VERSE_LEN = 120
MAX_LESSON_PACK_VERSION_LEN = 12
MAX_LESSON_PACK_AGE_LEN = 24


def _is_signed_in() -> bool:
    return bool(google.authorized and session.get("user_email"))


def _require_login(next_url: str | None = None):
    flash("Please sign in to use your lesson packs.", "warning")
    return redirect(url_for("google.login", next=next_url or request.url))


def _valid_lesson_pack_slug(slug: str) -> bool:
    return bool(re.fullmatch(r'[a-z0-9\-]+', slug or ""))


def _owned_lesson_pack(slug: str) -> dict | None:
    session_owned = set(session.get("owned_lesson_pack_slugs") or [])
    if not (_valid_lesson_pack_slug(slug) and db and session.get("user_email")):
        return {"slug": slug} if slug in session_owned else None
    email = session["user_email"]
    try:
        docs = (
            db.collection("lesson_packs")
            .where(filter=firestore.FieldFilter("email", "==", email))
            .where(filter=firestore.FieldFilter("slug", "==", slug))
            .limit(1)
            .stream()
        )
        doc = next(docs, None)
        if doc:
            return doc.to_dict()
        return {"slug": slug} if slug in session_owned else None
    except Exception as exc:
        try:
            current_app.logger.warning("[%s] lesson pack ownership check failed: %s", getattr(g, "req_id", ""), exc)
        except Exception:
            pass
        return {"slug": slug} if slug in session_owned else None


def _remember_lesson_pack_slug(slug: str) -> None:
    if not _valid_lesson_pack_slug(slug):
        return
    owned = set(session.get("owned_lesson_pack_slugs") or [])
    owned.add(slug)
    session["owned_lesson_pack_slugs"] = sorted(owned)[-25:]


def _too_long(value: str, max_len: int) -> bool:
    return len(value or "") > max_len


def _lesson_pack_storage_paths(owned: dict, slug: str) -> tuple[str | None, str | None]:
    pdf_storage_path = owned.get("pdf_storage_path") or f"lesson_packs/{slug}/{slug}.pdf"
    zip_storage_path = owned.get("zip_storage_path") or f"lesson_packs/{slug}/{slug}.zip"
    return pdf_storage_path, zip_storage_path


def _lesson_pack_local_paths(slug: str) -> tuple[Path, Path]:
    pack_dir = Path('output') / 'lesson_packs' / slug
    return pack_dir / f'{slug}.pdf', pack_dir / f'{slug}.zip'


def _lesson_pack_local_manifest(slug: str) -> dict:
    manifest_path = Path("output") / "lesson_packs" / slug / f"{slug}-manifest.json"
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, ValueError, TypeError):
        return {}
    return data if isinstance(data, dict) else {}


def _lesson_pack_result_details(owned: dict, slug: str) -> dict:
    manifest = _lesson_pack_local_manifest(slug)
    raw_components = owned.get("components") or manifest.get("components") or {}
    components = raw_components if isinstance(raw_components, dict) else {}
    normalized_components = {
        "worksheet": bool(components.get("worksheet", True)),
        "coloring": bool(components.get("coloring", False)),
        "word_search": bool(components.get("word_search", True)),
        "parent_guide": bool(components.get("parent_guide", True)),
        "combined_pdf": bool(components.get("combined_pdf", owned.get("pdf_storage_path"))),
    }
    warnings = owned.get("warnings") or manifest.get("warnings") or []
    if not isinstance(warnings, list):
        warnings = []
    pdf_path, _ = _lesson_pack_local_paths(slug)
    has_pdf = pdf_path.exists() or bool(owned.get("pdf_storage_path")) or normalized_components["combined_pdf"]
    lesson_mode = owned.get("lesson_mode") or manifest.get("lessonMode") or "house-church"
    session_minutes = owned.get("session_minutes") or manifest.get("sessionMinutes") or 40
    include_coloring = owned.get("include_coloring")
    if include_coloring is None:
        include_coloring = manifest.get("includeColoring", normalized_components["coloring"])
    scripture_verified = owned.get("scripture_verified")
    if scripture_verified is None:
        scripture_verified = manifest.get("scriptureVerified", False)
    return {
        "components": normalized_components,
        "status": owned.get("status") or manifest.get("status") or "ready",
        "warnings": [str(item) for item in warnings if str(item).strip()][:5],
        "download_format": "PDF" if has_pdf else "ZIP",
        "lesson_mode": lesson_mode if lesson_mode in LESSON_PACK_MODES else "house-church",
        "session_minutes": int(session_minutes) if str(session_minutes).isdigit() else 40,
        "include_coloring": bool(include_coloring),
        "scripture_verified": bool(scripture_verified),
        "mode_label": LESSON_PACK_MODES.get(lesson_mode, LESSON_PACK_MODES["house-church"])["short_label"],
    }


def _lesson_pack_artifact_available(owned: dict, slug: str) -> bool:
    pdf_path, zip_path = _lesson_pack_local_paths(slug)
    if pdf_path.exists() or zip_path.exists():
        return True
    pdf_storage_path, zip_storage_path = _lesson_pack_storage_paths(owned, slug)
    return bool(
        (pdf_storage_path and signed_url_for_path(pdf_storage_path, minutes=10))
        or (zip_storage_path and signed_url_for_path(zip_storage_path, minutes=10))
    )


@bp.route('/')
def index():
    if google.authorized:
        nxt = session.pop("after_login_next", None)
        if nxt:
            return redirect(nxt)
    game_of_week = _get_game_of_week()
    learning_home = getattr(g, "site_kind", "printables") == "learning"
    host = str(session.get("user_email") or "").strip().lower() if learning_home else ""
    is_learning_admin = bool(_learning_admin_email())
    return render_template(
        "learning_index.html" if learning_home else "index.html",
        user_info=session.get("user_info"),
        proverb_of_day=get_proverb_of_day(),
        game_of_week=game_of_week,
        learning_adventures=learning_adventures(),
        scroll_quest_intro=scroll_quest_intro() if learning_home else None,
        owns_complete_game=bool(host and has_family_game_night_access(get_user_doc(host))),
        play_products=products_for("play"),
        is_learning_admin=is_learning_admin,
    )


@bp.get("/family-mode")
def family_mode():
    if g.site_kind != "learning":
        abort(404)
    admin = bool(_learning_admin_email())
    games = [game for game in learning_adventures() if admin or not game.get("admin_only")]
    response = make_response(render_template("family_mode.html", games=games))
    response.headers["Cache-Control"] = "private, no-store"
    return response


@bp.route('/about')
def about():
    return render_template('about.html')


@bp.route('/copyright')
def copyright_policy():
    return render_template('copyright_policy.html')


@bp.route('/terms')
def terms():
    return render_template('terms.html', legal_state=os.getenv('LEGAL_STATE', '').strip())


@bp.route('/privacy')
def privacy():
    return render_template('privacy.html')


@bp.route('/start-here')
def start_here():
    return render_template(
        'start_here.html',
        proverb_of_day=get_proverb_of_day(),
        game_of_week=_get_game_of_week(),
    )


@bp.get('/library')
def library_alias():
    """Older public name for My Library. Nav already sends people to /prints."""
    return redirect(url_for('prints'))


@bp.get('/families')
def families():
    return render_template(
        'audience_start.html',
        audience_kicker='For Families & Homeschool',
        audience_title='Bring Scripture into the week you already have.',
        page_description='Simple tools for homeschool mornings, family worship, memory work, and time together—without another complicated curriculum.',
        primary_label="Make today’s worksheet",
        primary_path='/generate',
        secondary_label='Plan a family Scripture week',
        secondary_path='/lesson-pack?mode=family',
        products=products_for_audience('families'),
        audience='families',
    )


@bp.get('/churches')
def churches():
    return render_template(
        'audience_start.html',
        audience_kicker='For Churches & Small Groups',
        audience_title='Prepare the gathering. Lead it from the room.',
        page_description='Low-prep tools for house churches and small teams: build the plan, present worship clearly, and help mixed ages participate.',
        primary_label='Build a gathering',
        primary_path='/lesson-pack?mode=house-church',
        secondary_label='Open Worship',
        secondary_path='/worship',
        products=products_for_audience('churches'),
        audience='churches',
    )


@bp.get('/prepare')
def prepare():
    return render_template('prepare.html', products=products_for('prepare'))


@bp.get('/play', strict_slashes=False)
def play():
    return redirect(url_for('public.index', _anchor='bible-games'), code=301)


def _serve_account_scoped_labs_html(game_file: Path):
    """Install account-scoped storage before a standalone Labs game reads localStorage."""
    if not game_file.is_file():
        abort(404)
    html = game_file.read_text(encoding="utf-8")
    runtime = '<script src="/static/js/labs-storage-runtime.js"></script>'
    html = html.replace("<head>", "<head>" + runtime, 1) if "<head>" in html else runtime + html
    response = make_response(html)
    response.mimetype = "text/html"
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["X-Robots-Tag"] = "noindex, nofollow"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@bp.get('/labs/learningadventure/math')
@bp.get('/labs/math-fact-adventure')
@bp.get('/labs/math-fact-rally')
def math_fact_rally():
    game_file = Path(__file__).resolve().parents[2] / 'static' / 'labs' / 'math-fact-rally.html'
    return _serve_account_scoped_labs_html(game_file)


@bp.before_app_request
def protect_learning_preview_files():
    # Flask can also serve the games directly, outside their page routes.
    if request.endpoint != "static":
        return
    filename = os.path.normpath(request.view_args["filename"])
    if filename in {"labs/grammar-grove.html", "labs/grammar-grove.js", "labs/geo-detectives.html"} or filename.startswith("labs/learning/geo/"):
        _light_lab_admin_email()


@bp.get('/labs/learningadventure/grammar')
@bp.get('/labs/grammar-grove')
def grammar_grove():
    _light_lab_admin_email()
    game_file = Path(__file__).resolve().parents[2] / 'static' / 'labs' / 'grammar-grove.html'
    return _serve_account_scoped_labs_html(game_file)


@bp.get('/labs/learningadventure/geo')
@bp.get('/labs/geo-detectives')
def geo_detectives():
    _light_lab_admin_email()
    game_file = Path(__file__).resolve().parents[2] / 'static' / 'labs' / 'geo-detectives.html'
    return _serve_account_scoped_labs_html(game_file)


@bp.get('/labs/bodybeat')
def bodybeat_lab():
    """Serve the production bundle for the camera-controlled rhythm game."""
    game_file = Path(current_app.static_folder) / 'labs' / 'bodybeat' / 'index.html'
    if not game_file.is_file():
        abort(503)
    html = game_file.read_text(encoding='utf-8')
    html = html.replace("<head>", '<head><script src="/static/js/labs-storage-runtime.js"></script>', 1)
    response = make_response(html)
    response.mimetype = 'text/html'
    response.headers['Cache-Control'] = 'private, no-store'
    response.headers['X-Robots-Tag'] = 'noindex, nofollow'
    # Do not copy other Labs routes' no-referrer header: YouTube embeds need referrer identity.
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response


@bp.post("/labs/bodybeat/coach")
def bodybeat_coach():
    from faithsparks.services.bodybeat_coach import coach_request
    return coach_request()


@bp.get('/labs/chess-coach')
def chess_coach_lab():
    if not product_is_available('chess-coach'):
        abort(404)
    game_file = Path(current_app.static_folder) / 'labs' / 'chess-coach' / 'index.html'
    html = game_file.read_text(encoding='utf-8')
    html = html.replace("<head>", '<head><script src="/static/js/labs-storage-runtime.js"></script>', 1)
    response = make_response(html)
    response.mimetype = 'text/html'
    response.headers.update({
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'Permissions-Policy': 'camera=(self), microphone=()',
        'X-Content-Type-Options': 'nosniff',
    })
    return response


@bp.post('/labs/chess-coach/voice')
def chess_coach_voice():
    if not product_is_available('chess-coach'):
        abort(404)
    from faithsparks.services.chess_coach_voice import speak_move
    return speak_move()


@bp.get('/labs')
def labs():
    return render_template(
        'labs.html',
        is_learning_admin=bool(_learning_admin_email()),
        products=tuple(product for product in products_for('labs') if product.get('group') != 'learning'),
        maturity_labels=MATURITY,
        noindex=True,
    )


@bp.get("/labs/reading-quest")
def reading_quest_lab():
    """Standalone reading practice lab; no child profile or server-side data."""
    if not product_is_available("reading-quest"):
        abort(404)
    from faithsparks.services.reading_quest_audio import TASKS, CUES
    response = make_response(render_template(
        "labs_reading_quest.html", noindex=True, reading_tasks=TASKS,
        reading_audio_cues={text: cue for cue, text in CUES.items()},
        reading_csrf=_same_brain_public_csrf(),
    ))
    response.headers["Cache-Control"] = "private, no-store"
    return response


@bp.post("/labs/reading-quest/tts")
def reading_quest_tts():
    if not product_is_available("reading-quest"):
        abort(404)
    from openai import OpenAI
    from faithsparks.services.reading_quest_audio import CUES, INSTRUCTIONS
    from faithsparks.services.ai_budget import ai_budget_ok

    def reply(body, status=200, **headers):
        response = Response(body, status=status, mimetype="audio/mpeg") if isinstance(body, bytes) else jsonify(body)
        response.status_code = status
        response.headers.update({"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", **headers})
        return response

    if request.content_length is None or request.content_length > 256:
        return reply({"error": "invalid"}, 413)
    if request.headers.get("Sec-Fetch-Site") == "cross-site":
        return reply({"error": "csrf"}, 403)
    token = request.headers.get("X-CSRF-Token", "")
    expected = session.get("_csrf_token", "")
    if not token or not expected or not hmac.compare_digest(token, expected):
        return reply({"error": "csrf"}, 403)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) != {"cue"} or not isinstance(payload["cue"], str) or payload["cue"] not in CUES:
        return reply({"error": "invalid"}, 400)
    from faithsparks.services import lab_voice
    text = CUES[payload["cue"]]
    profile = [lab_voice.MODEL, lab_voice.VOICE, INSTRUCTIONS, "0.85", text]
    digest = hashlib.sha256("\n".join(profile).encode()).hexdigest()
    path = f"reading_quest/audio/{digest}.mp3"
    cached = lab_voice.download_storage_bytes(path)
    if cached:
        return reply(cached, **{"X-AI-Voice": "OpenAI", "X-TTS-Cache": "HIT"})
    if not os.getenv("OPENAI_API_KEY") or os.getenv("READING_QUEST_TTS_DISABLED", "").lower() in {"1", "true", "yes", "on"}:
        return reply({"error": "tts_unavailable"}, 503)
    # Keyed digest avoids storing raw IPs or child identifiers in limiter records.
    ip_key = hmac.new(str(current_app.secret_key).encode(), get_client_ip().encode(), hashlib.sha256).hexdigest()
    for scope, key, limit, window in (
        ("reading_quest_tts_clip", digest, 1, 30),
        ("reading_quest_tts_minute", ip_key, 20, 60),
        ("reading_quest_tts_day", ip_key, 100, 86400),
        ("reading_quest_tts_global", "all", 500, 86400),
    ):
        result = check_rate_limit(scope, key, limit=limit, window_seconds=window, fail_closed=True)
        if not result.allowed:
            return reply({"error": "rate_limited"}, 429, **{"Retry-After": str(result.retry_after)})
    if not ai_budget_ok("reading_quest_tts", 3):
        return reply({"error": "tts_unavailable"}, 503)
    try:
        # No retries: every admitted request can incur at most one paid call.
        with OpenAI(api_key=os.environ["OPENAI_API_KEY"], timeout=12, max_retries=0) as client:
            speech = client.audio.speech.create(
                model=lab_voice.MODEL, voice=lab_voice.VOICE, input=text,
                instructions=INSTRUCTIONS, response_format="mp3", speed=0.85,
            )
            audio = speech.read()
        if not audio or len(audio) > 2_000_000:
            return reply({"error": "tts_failed"}, 503)
    except Exception:
        return reply({"error": "tts_failed"}, 503)
    saved = lab_voice.upload_storage_bytes(audio, path, content_type="audio/mpeg")
    return reply(audio, **{"X-AI-Voice": "OpenAI", "X-TTS-Cache": "MISS" if saved else "UNCACHED"})


_SAME_BRAIN_FILE = Path(__file__).resolve().parents[1] / "content" / "lab_games" / "same-brain.html"
SAME_BRAIN_SHORT_COLLECTION = "same_brain_challenges"
SAME_BRAIN_DAILY_COLLECTION = "same_brain_daily_stats"
SAME_BRAIN_TOGETHER_COLLECTION = "same_brain_together"
SAME_BRAIN_SHORT_TTL_DAYS = 30
SAME_BRAIN_TOGETHER_TTL_DAYS = 2
SAME_BRAIN_SHORT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

_SAME_BRAIN_PUBLIC_EVENTS = {
    "challenge_accepted",
    "rematch_requested",
    "home_view",
    "return_visit",
    "start",
    "challenge_created",
    "challenge_shared",
    "beat_chain_shared",
    "custom_created",
    "challenge_opened",
    "result_completed",
    "result_shared",
    "response_submitted",
    "creator_result_opened",
    "daily_crowd_viewed",
    "together_created",
    "together_joined",
    "together_completed",
    "together_opened",
    "together_first_finished",
    "question_seen",
    "question_answered",
    "question_abandoned",
    "question_flagged",
    "plus_trial_started",
    "plus_upgrade_clicked",
    "rematch_started",
}


def _same_brain_public_csrf() -> str:
    token = str(session.get("_csrf_token") or "")
    if not token:
        token = secrets.token_urlsafe(32)
        session["_csrf_token"] = token
    return token


def _same_brain_public_challenge_payload(raw) -> dict | None:
    if not isinstance(raw, dict):
        return None
    try:
        version = int(raw.get("v") or 0)
    except (TypeError, ValueError):
        return None
    name = " ".join(str(raw.get("n") or "").split()).strip()[:20]
    qids = raw.get("q")
    answers = raw.get("a")
    if version != 1 or not name or not isinstance(qids, list) or not isinstance(answers, list):
        return None
    if len(qids) not in {5, 10} or len(answers) != len(qids):
        return None
    clean_qids = [str(q or "").strip()[:40] for q in qids]
    if any(not q for q in clean_qids) or len(set(clean_qids)) != len(clean_qids):
        return None
    clean_answers = []
    for value in answers:
        try:
            answer = int(value)
        except (TypeError, ValueError):
            return None
        if answer < 0 or answer > 3:
            return None
        clean_answers.append(answer)

    clean = {
        "v": 1,
        "n": name,
        "q": clean_qids,
        "a": clean_answers,
        "p": str(raw.get("p") or "shared").strip().lower()[:24],
    }
    audience = str(raw.get("u") or "everyone").strip().lower()
    if audience not in {"kids", "tween", "mixed", "everyone"}:
        audience = "everyone"
    clean["u"] = audience
    if bool(raw.get("rm")):
        clean["rm"] = True
    referral = re.sub(r"[^A-Z0-9]", "", str(raw.get("r") or "").upper())[:12]
    if referral:
        clean["r"] = referral
    daily_label = " ".join(str(raw.get("d") or "").split()).strip()[:40]
    if daily_label:
        clean["d"] = daily_label
    daily_key = str(raw.get("dk") or "").strip()[:10]
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", daily_key):
        clean["dk"] = daily_key

    custom = raw.get("x")
    if custom is not None:
        if not isinstance(custom, list) or len(custom) > 10:
            return None
        clean_custom = []
        for item in custom:
            if not isinstance(item, dict):
                return None
            item_id = str(item.get("id") or "").strip()[:40]
            question = " ".join(str(item.get("q") or "").split()).strip()[:140]
            options = item.get("a")
            if not item_id or not question or not isinstance(options, list) or not (2 <= len(options) <= 4):
                return None
            clean_options = [" ".join(str(v or "").split()).strip()[:60] for v in options]
            if any(not value for value in clean_options):
                return None
            clean_custom.append({"id": item_id, "q": question, "a": clean_options})
        if clean_custom:
            clean["x"] = clean_custom

    history = raw.get("h")
    if history is not None:
        if not isinstance(history, dict):
            return None
        try:
            score = int(history.get("s"))
        except (TypeError, ValueError):
            return None
        if score < 0 or score > 100:
            return None
        clean["h"] = {
            "s": score,
            "a": " ".join(str(history.get("a") or "").split()).strip()[:20],
            "b": " ".join(str(history.get("b") or "").split()).strip()[:20],
        }
    return clean


def _same_brain_owner_id() -> str:
    email = str(session.get("user_email") or "").strip().lower()
    if not email:
        return ""
    return hashlib.sha256(email.encode("utf-8")).hexdigest()


def _same_brain_short_code() -> str:
    return "".join(secrets.choice(SAME_BRAIN_SHORT_CODE_ALPHABET) for _ in range(7))


@bp.post('/same-brain/challenge')
def same_brain_public_challenge_create():
    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400

    limit = check_rate_limit(
        "same_brain_public_challenge_create",
        get_client_ip(),
        limit=60,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429

    payload = _same_brain_public_challenge_payload(request.get_json(silent=True) or {})
    if payload is None:
        return jsonify({"error": "invalid"}), 400
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    ref = None
    code = ""
    for _ in range(10):
        code = _same_brain_short_code()
        ref = db.collection(SAME_BRAIN_SHORT_COLLECTION).document(code)
        try:
            if not ref.get().exists:
                break
        except Exception:
            return jsonify({"error": "storage_unavailable"}), 503
    if ref is None:
        return jsonify({"error": "storage_unavailable"}), 503
    try:
        if ref.get().exists:
            return jsonify({"error": "try_again"}), 503
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503

    now = datetime.now(timezone.utc)
    creator_key = secrets.token_urlsafe(18)
    creator_key_hash = hashlib.sha256(creator_key.encode("utf-8")).hexdigest()
    try:
        ref.create({
            "payload": payload,
            "creatorKeyHash": creator_key_hash,
            "ownerId": _same_brain_owner_id(),
            "responses": [],
            "createdAt": now,
            "expiresAt": now + timedelta(days=SAME_BRAIN_SHORT_TTL_DAYS),
        })
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    return jsonify({"ok": True, "code": code, "creatorKey": creator_key}), 201


@bp.get('/same-brain/challenge/<code>')
def same_brain_public_challenge_get(code: str):
    code = str(code or "").strip().upper()
    if len(code) != 7 or any(ch not in SAME_BRAIN_SHORT_CODE_ALPHABET for ch in code):
        return jsonify({"error": "not_found"}), 404
    limit = check_rate_limit(
        "same_brain_public_challenge_get",
        get_client_ip(),
        limit=600,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503
    try:
        snap = db.collection(SAME_BRAIN_SHORT_COLLECTION).document(code).get()
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if not snap.exists:
        return jsonify({"error": "not_found"}), 404
    data = snap.to_dict() or {}
    expires = data.get("expiresAt")
    if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
        return jsonify({"error": "expired"}), 410
    payload = _same_brain_public_challenge_payload(data.get("payload") or {})
    if payload is None:
        return jsonify({"error": "not_found"}), 404
    return jsonify({"ok": True, "challenge": payload})


def _same_brain_valid_code(code: str) -> str | None:
    code = str(code or "").strip().upper()
    if len(code) != 7 or any(ch not in SAME_BRAIN_SHORT_CODE_ALPHABET for ch in code):
        return None
    return code


def _same_brain_response_payload(raw, challenge: dict) -> dict | None:
    if not isinstance(raw, dict):
        return None
    name = " ".join(str(raw.get("name") or "").split()).strip()[:20]
    response_id = re.sub(r"[^A-Za-z0-9_-]", "", str(raw.get("responseId") or ""))[:64]
    answers = raw.get("answers")
    qids = list(challenge.get("q") or [])
    if not name or len(response_id) < 8 or not isinstance(answers, list) or len(answers) != len(qids):
        return None
    clean_answers = []
    for value in answers:
        try:
            answer = int(value)
        except (TypeError, ValueError):
            return None
        if answer < 0 or answer > 3:
            return None
        clean_answers.append(answer)
    creator_answers = list(challenge.get("a") or [])
    if len(creator_answers) != len(clean_answers):
        return None
    matches = sum(1 for a, b in zip(creator_answers, clean_answers) if int(a) == int(b))
    score = round(matches / len(clean_answers) * 100) if clean_answers else 0
    return {
        "id": response_id,
        "name": name,
        "answers": clean_answers,
        "score": score,
    }


@bp.post('/same-brain/challenge/<code>/response')
def same_brain_public_challenge_response(code: str):
    code = _same_brain_valid_code(code)
    if not code:
        return jsonify({"error": "not_found"}), 404

    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400

    limit = check_rate_limit(
        "same_brain_public_challenge_response",
        get_client_ip(),
        limit=120,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    ref = db.collection(SAME_BRAIN_SHORT_COLLECTION).document(code)
    transaction = db.transaction()

    @firestore.transactional
    def save_response(txn):
        snap = ref.get(transaction=txn)
        if not snap.exists:
            return "not_found", None
        data = snap.to_dict() or {}
        expires = data.get("expiresAt")
        if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
            return "expired", None
        challenge = _same_brain_public_challenge_payload(data.get("payload") or {})
        if challenge is None:
            return "not_found", None
        response = _same_brain_response_payload(request.get_json(silent=True) or {}, challenge)
        if response is None:
            return "invalid", None

        responses = list(data.get("responses") or [])
        existing_index = next((i for i, item in enumerate(responses) if str(item.get("id") or "") == response["id"]), None)
        stored = {
            **response,
            "completedAt": datetime.now(timezone.utc),
        }
        if existing_index is None:
            if len(responses) >= 100:
                responses = responses[-99:]
            responses.append(stored)
        else:
            responses[existing_index] = stored
        txn.update(ref, {"responses": responses})
        return "ok", response

    try:
        status, response = save_response(transaction)
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if status == "not_found":
        return jsonify({"error": "not_found"}), 404
    if status == "expired":
        return jsonify({"error": "expired"}), 410
    if status == "invalid":
        return jsonify({"error": "invalid"}), 400
    return jsonify({"ok": True, "score": response["score"]})


@bp.get('/same-brain/challenge/<code>/results')
def same_brain_public_challenge_results(code: str):
    code = _same_brain_valid_code(code)
    if not code:
        return jsonify({"error": "not_found"}), 404
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    limit = check_rate_limit(
        "same_brain_public_challenge_results",
        get_client_ip(),
        limit=600,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429

    try:
        snap = db.collection(SAME_BRAIN_SHORT_COLLECTION).document(code).get()
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if not snap.exists:
        return jsonify({"error": "not_found"}), 404
    data = snap.to_dict() or {}
    expires = data.get("expiresAt")
    if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
        return jsonify({"error": "expired"}), 410

    supplied = str(request.args.get("key") or "")
    stored_hash = str(data.get("creatorKeyHash") or "")
    supplied_hash = hashlib.sha256(supplied.encode("utf-8")).hexdigest() if supplied else ""
    key_ok = bool(stored_hash and supplied_hash and hmac.compare_digest(stored_hash, supplied_hash))
    owner_ok = bool(data.get("ownerId") and data.get("ownerId") == _same_brain_owner_id())
    if not key_ok and not owner_ok:
        return jsonify({"error": "forbidden"}), 403

    challenge = _same_brain_public_challenge_payload(data.get("payload") or {})
    if challenge is None:
        return jsonify({"error": "not_found"}), 404

    responses = []
    for raw in list(data.get("responses") or []):
        try:
            answers = [int(v) for v in list(raw.get("answers") or [])]
            if len(answers) != len(challenge.get("q") or []):
                continue
            responses.append({
                "id": str(raw.get("id") or "")[:64],
                "name": " ".join(str(raw.get("name") or "Friend").split()).strip()[:20] or "Friend",
                "answers": answers,
                "score": max(0, min(100, int(raw.get("score") or 0))),
            })
        except (TypeError, ValueError):
            continue

    return jsonify({
        "ok": True,
        "code": code,
        "challenge": challenge,
        "responses": responses,
        "responseCount": len(responses),
    })


def _same_brain_daily_date(value: str) -> str | None:
    value = str(value or "").strip()[:10]
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        return None
    try:
        parsed = datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        return None
    today = datetime.now(timezone.utc).date()
    if abs((parsed - today).days) > 2:
        return None
    return value




def _same_brain_together_code(code: str) -> str | None:
    code = str(code or "").strip().upper()
    if len(code) != 7 or any(ch not in SAME_BRAIN_SHORT_CODE_ALPHABET for ch in code):
        return None
    return code


def _same_brain_together_result(data: dict) -> dict:
    players = []
    for raw in list(data.get("players") or [])[:2]:
        if not isinstance(raw, dict):
            continue
        players.append({
            "id": str(raw.get("id") or ""),
            "name": " ".join(str(raw.get("name") or "").split()).strip()[:20],
            "answers": [int(v) for v in list(raw.get("answers") or [])[:5]],
        })
    result = {
        "ok": True,
        "code": str(data.get("code") or ""),
        "questionIds": list(data.get("questionIds") or [])[:5],
        "pack": str(data.get("pack") or "random")[:24],
        "audience": str(data.get("audience") or "everyone")[:16],
        "playerCount": len(players),
        "ready": len(players) == 2,
    }
    if len(players) == 2:
        matches = sum(1 for a, b in zip(players[0]["answers"], players[1]["answers"]) if a == b)
        result["score"] = round(matches / 5 * 100)
        result["players"] = players
        if data.get("rematchCode"):
            result["rematchCode"] = data["rematchCode"]
    return result


@bp.route('/same-brain/group', methods=['POST'])
@bp.route('/same-brain/group/<code>', methods=['GET'])
@bp.route('/same-brain/group/<code>/<action>', methods=['GET', 'POST'])
def same_brain_public_group(code=None, action=None):
    from faithsparks.views import lab_games
    if request.method == "POST":
        limit = check_rate_limit("same_brain_public_group", get_client_ip(), limit=60, window_seconds=3600)
        if not limit.allowed:
            return jsonify({"error": "rate_limited"}), 429
    if code is None and request.method == "POST":
        return lab_games.same_brain_group_create()
    if action is None and request.method == "GET":
        return lab_games.same_brain_group_get(code)
    if action == "join" and request.method == "POST":
        return lab_games.same_brain_group_join(code)
    if action == "results" and request.method == "GET":
        return lab_games.same_brain_group_results(code)
    return jsonify({"error": "not_found"}), 404


@bp.post('/same-brain/together')
def same_brain_public_together_create():
    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400
    limit = check_rate_limit(
        "same_brain_public_together_create",
        get_client_ip(),
        limit=60,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429
    raw = request.get_json(silent=True) or {}
    qids = raw.get("questionIds")
    if not isinstance(qids, list) or len(qids) != 5:
        return jsonify({"error": "invalid"}), 400
    clean_qids = [str(q or "").strip()[:40] for q in qids]
    if any(not q for q in clean_qids) or len(set(clean_qids)) != 5:
        return jsonify({"error": "invalid"}), 400
    audience = str(raw.get("audience") or "everyone").strip().lower()
    if audience not in {"kids", "tween", "mixed", "everyone"}:
        audience = "everyone"
    pack = str(raw.get("pack") or "random").strip().lower()[:24]
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    ref = None
    code = ""
    for _ in range(10):
        code = _same_brain_short_code()
        ref = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(code)
        try:
            if not ref.get().exists:
                break
        except Exception:
            return jsonify({"error": "storage_unavailable"}), 503
    else:
        return jsonify({"error": "try_again"}), 503
    if ref is None:
        return jsonify({"error": "storage_unavailable"}), 503
    now = datetime.now(timezone.utc)
    try:
        ref.create({
            "code": code,
            "questionIds": clean_qids,
            "pack": pack,
            "audience": audience,
            "players": [],
            "createdAt": now,
            "updatedAt": now,
            "expiresAt": now + timedelta(days=SAME_BRAIN_TOGETHER_TTL_DAYS),
        })
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    return jsonify({
        "ok": True,
        "code": code,
        "questionIds": clean_qids,
        "pack": pack,
        "audience": audience,
    }), 201


@bp.get('/same-brain/together/<code>')
def same_brain_public_together_get(code: str):
    code = _same_brain_together_code(code)
    if not code or not db:
        return jsonify({"error": "not_found"}), 404
    try:
        snap = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(code).get()
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if not snap.exists:
        return jsonify({"error": "not_found"}), 404
    data = snap.to_dict() or {}
    expires = data.get("expiresAt")
    if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
        return jsonify({"error": "expired"}), 410
    return jsonify({
        "ok": True,
        "code": code,
        "questionIds": list(data.get("questionIds") or [])[:5],
        "pack": str(data.get("pack") or "random")[:24],
        "audience": str(data.get("audience") or "everyone")[:16],
        "playerCount": min(len(list(data.get("players") or [])), 2),
    })


@bp.post('/same-brain/together/<code>/answer')
def same_brain_public_together_answer(code: str):
    code = _same_brain_together_code(code)
    if not code or not db:
        return jsonify({"error": "not_found"}), 404
    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400
    raw = request.get_json(silent=True) or {}
    name = " ".join(str(raw.get("name") or "").split()).strip()[:20]
    player_id = re.sub(r"[^A-Za-z0-9_-]", "", str(raw.get("playerId") or ""))[:64]
    answers = raw.get("answers")
    if not name or len(player_id) < 8 or not isinstance(answers, list) or len(answers) != 5:
        return jsonify({"error": "invalid"}), 400
    try:
        clean_answers = [int(v) for v in answers]
    except (TypeError, ValueError):
        return jsonify({"error": "invalid"}), 400
    if any(type(v) is not int for v in answers) or any(v < 0 or v > 3 for v in clean_answers):
        return jsonify({"error": "invalid"}), 400

    ref = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(code)
    transaction = db.transaction()

    @firestore.transactional
    def save_player(txn):
        snap = ref.get(transaction=txn)
        if not snap.exists:
            return "not_found", None
        data = snap.to_dict() or {}
        expires = data.get("expiresAt")
        if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
            return "expired", None
        players = list(data.get("players") or [])
        existing = next((i for i, p in enumerate(players) if str(p.get("id") or "") == player_id), None)
        stored = {
            "id": player_id,
            "name": name,
            "answers": clean_answers,
            "completedAt": datetime.now(timezone.utc),
        }
        if existing is None:
            if len(players) >= 2:
                return "full", data
            players.append(stored)
        else:
            # Retried submissions are idempotent; revealed answers cannot be changed.
            return "ok", data
        data["players"] = players
        data["updatedAt"] = datetime.now(timezone.utc)
        txn.update(ref, {"players": players, "updatedAt": data["updatedAt"]})
        return "ok", data

    try:
        status, data = save_player(transaction)
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if status == "not_found":
        return jsonify({"error": "not_found"}), 404
    if status == "expired":
        return jsonify({"error": "expired"}), 410
    if status == "full":
        return jsonify({"error": "full"}), 409
    return jsonify(_same_brain_together_result(data))


@bp.get('/same-brain/together/<code>/result')
def same_brain_public_together_result(code: str):
    code = _same_brain_together_code(code)
    if not code or not db:
        return jsonify({"error": "not_found"}), 404
    player_id = re.sub(r"[^A-Za-z0-9_-]", "", str(request.args.get("playerId") or ""))[:64]
    if len(player_id) < 8:
        return jsonify({"error": "forbidden"}), 403
    try:
        snap = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(code).get()
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    if not snap.exists:
        return jsonify({"error": "not_found"}), 404
    data = snap.to_dict() or {}
    expires = data.get("expiresAt")
    if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
        return jsonify({"error": "expired"}), 410
    players = list(data.get("players") or [])
    if not any(str(p.get("id") or "") == player_id for p in players if isinstance(p, dict)):
        return jsonify({"error": "forbidden"}), 403
    return jsonify(_same_brain_together_result(data))


@bp.post('/same-brain/together/<code>/rematch')
def same_brain_public_together_rematch(code):
    code = _same_brain_together_code(code)
    if not code or not db:
        return jsonify({"error": "not_found"}), 404
    token = request.headers.get("X-CSRF-Token") or ""
    if not token or not hmac.compare_digest(token, _same_brain_public_csrf()):
        return jsonify({"error": "csrf"}), 400
    raw = request.get_json(silent=True) or {}
    player_id = str(raw.get("playerId") or "")[:64]
    qids = raw.get("questionIds")
    if not isinstance(qids, list) or len(qids) != 5 or not all(isinstance(q, str) and 0 < len(q) <= 40 for q in qids) or len(set(qids)) != 5:
        return jsonify({"error": "invalid"}), 400
    ref = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(code)
    next_code = _same_brain_short_code()
    next_ref = db.collection(SAME_BRAIN_TOGETHER_COLLECTION).document(next_code)
    @firestore.transactional
    def rematch(txn):
        snap = ref.get(transaction=txn)
        data = snap.to_dict() or {}
        if not snap.exists:
            return "not_found", None
        expires = data.get("expiresAt")
        if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
            return "expired", None
        if not any(p.get("id") == player_id for p in data.get("players", [])):
            return "forbidden", None
        if len(data.get("players", [])) != 2:
            return "not_ready", None
        if data.get("rematchCode"):
            return "ok", data["rematchCode"]
        now = datetime.now(timezone.utc)
        txn.create(next_ref, {"code": next_code, "questionIds": qids, "pack": "random", "audience": data.get("audience", "everyone"), "players": [], "createdAt": now, "updatedAt": now, "expiresAt": now + timedelta(days=SAME_BRAIN_TOGETHER_TTL_DAYS)})
        txn.update(ref, {"rematchCode": next_code})
        return "ok", next_code
    try:
        status, next_code = rematch(db.transaction())
    except Exception:
        return jsonify({"error": "try_again"}), 503
    if status != "ok":
        return jsonify({"error": status}), {"not_found":404,"expired":410,"forbidden":403,"not_ready":409}[status]
    return jsonify({"ok": True, "code": next_code})


@bp.post('/same-brain/daily')
def same_brain_public_daily_submit():
    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400

    limit = check_rate_limit(
        "same_brain_public_daily_submit",
        get_client_ip(),
        limit=120,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429

    payload = request.get_json(silent=True) or {}
    date_key = _same_brain_daily_date(payload.get("date"))
    response_id = re.sub(r"[^A-Za-z0-9_-]", "", str(payload.get("responseId") or ""))[:64]
    qids = [str(v or "").strip()[:40] for v in (payload.get("questionIds") or [])]
    answers = payload.get("answers") or []
    if not date_key or len(response_id) < 8 or len(qids) != 5 or len(set(qids)) != 5 or len(answers) != 5:
        return jsonify({"error": "invalid"}), 400
    clean_answers = []
    for value in answers:
        try:
            answer = int(value)
        except (TypeError, ValueError):
            return jsonify({"error": "invalid"}), 400
        if answer < 0 or answer > 3:
            return jsonify({"error": "invalid"}), 400
        clean_answers.append(answer)
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    stats_ref = db.collection(SAME_BRAIN_DAILY_COLLECTION).document(date_key)
    response_ref = stats_ref.collection("responses").document(response_id)
    transaction = db.transaction()

    @firestore.transactional
    def record(txn):
        if response_ref.get(transaction=txn).exists:
            return True
        snap = stats_ref.get(transaction=txn)
        data = snap.to_dict() or {}
        questions = dict(data.get("questions") or {})
        for qid, answer in zip(qids, clean_answers):
            counts = list(questions.get(qid) or [0, 0, 0, 0])[:4]
            while len(counts) < 4:
                counts.append(0)
            counts[answer] = int(counts[answer] or 0) + 1
            questions[qid] = counts
        txn.set(
            stats_ref,
            {
                "players": int(data.get("players") or 0) + 1,
                "questions": questions,
                "updatedAt": firestore.SERVER_TIMESTAMP,
            },
            merge=True,
        )
        txn.set(response_ref, {"createdAt": firestore.SERVER_TIMESTAMP})
        return False

    try:
        duplicate = record(transaction)
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    return jsonify({"ok": True, "duplicate": duplicate})


@bp.get('/same-brain/daily/<date_key>')
def same_brain_public_daily_get(date_key: str):
    date_key = _same_brain_daily_date(date_key)
    qids = [str(v or "").strip()[:40] for v in (request.args.get("q") or "").split(",") if str(v or "").strip()]
    if not date_key or len(qids) != 5 or len(set(qids)) != 5:
        return jsonify({"error": "invalid"}), 400

    limit = check_rate_limit(
        "same_brain_public_daily_get",
        get_client_ip(),
        limit=600,
        window_seconds=60 * 60,
    )
    if not limit.allowed:
        return jsonify({"error": "rate_limited"}), 429
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503
    try:
        snap = db.collection(SAME_BRAIN_DAILY_COLLECTION).document(date_key).get()
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    data = snap.to_dict() or {} if snap.exists else {}
    questions = data.get("questions") if isinstance(data.get("questions"), dict) else {}
    return jsonify({
        "ok": True,
        "date": date_key,
        "players": min(sum(max(0, int(v or 0)) for v in list(questions.get(qid) or [0, 0, 0, 0])[:4]) for qid in qids),
        "questions": {qid: [max(0, int(v or 0)) for v in list(questions.get(qid) or [0, 0, 0, 0])[:4]] for qid in qids},
    })


@bp.get('/same-brain/my-challenges')
def same_brain_public_my_challenges():
    owner_id = _same_brain_owner_id()
    if not owner_id:
        return jsonify({"error": "signin_required"}), 401
    if not db:
        return jsonify({"error": "storage_unavailable"}), 503

    rows = []
    try:
        query = db.collection(SAME_BRAIN_SHORT_COLLECTION).where("ownerId", "==", owner_id).limit(30)
        for snap in query.stream():
            data = snap.to_dict() or {}
            expires = data.get("expiresAt")
            if expires and getattr(expires, "tzinfo", None) and expires < datetime.now(timezone.utc):
                continue
            payload = _same_brain_public_challenge_payload(data.get("payload") or {})
            if not payload:
                continue
            responses = [r for r in (data.get("responses") or []) if isinstance(r, dict)]
            rows.append({
                "code": snap.id,
                "name": payload.get("n") or "You",
                "pack": payload.get("p") or "shared",
                "dailyLabel": payload.get("d") or "",
                "responseCount": len(responses),
                "createdAt": getattr(data.get("createdAt"), "timestamp", lambda: 0)(),
            })
    except Exception:
        return jsonify({"error": "storage_unavailable"}), 503
    rows.sort(key=lambda item: item.get("createdAt") or 0, reverse=True)
    return jsonify({"ok": True, "challenges": rows[:20]})


def _same_brain_font(size: int, bold: bool = False):
    names = ["DejaVuSans-Bold.ttf", "DejaVuSans.ttf"] if bold else ["DejaVuSans.ttf", "DejaVuSans-Bold.ttf"]
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except Exception:
            continue
    return ImageFont.load_default()


@bp.get('/same-brain/og.png')
def same_brain_og_image():
    image = Image.new("RGB", (1200, 630), "#211936")
    draw = ImageDraw.Draw(image)
    for y in range(630):
        t = y / 629
        r = int(33 + (111 - 33) * t)
        g = int(25 + (75 - 25) * t)
        b = int(54 + (216 - 54) * t)
        draw.line((0, y, 1200, y), fill=(r, g, b))
    draw.ellipse((890, 70, 1130, 310), fill=(92, 72, 148))
    draw.ellipse((1010, 360, 1180, 530), fill=(98, 76, 154))
    title_font = _same_brain_font(92, True)
    sub_font = _same_brain_font(42, False)
    tiny_font = _same_brain_font(30, True)
    draw.text((90, 120), "SAME BRAIN?", font=title_font, fill="white")
    draw.text((90, 255), "Think you know each other?", font=sub_font, fill="#efe9ff")
    draw.rounded_rectangle((90, 360, 570, 455), radius=44, fill="#ffffff")
    draw.text((135, 385), "5 questions. 1 friend. Go.", font=tiny_font, fill="#5c3fbc")
    draw.text((90, 535), "faithsparksprintables.com/same-brain", font=_same_brain_font(25, False), fill="#ded4ff")
    output = BytesIO()
    image.save(output, format="PNG", optimize=True)
    output.seek(0)
    response = send_file(output, mimetype="image/png", max_age=86400)
    response.headers["Cache-Control"] = "public, max-age=86400"
    return response


@bp.get('/same-brain')
def same_brain_public():
    # Challenge URLs can contain custom questions, but are intentionally capped
    # so malformed links cannot turn this lightweight public route into a large
    # request/parser surface.
    if len(request.query_string or b"") > 8000:
        return Response("That Same Brain challenge link is too large.", 414, mimetype="text/plain")

    if not _SAME_BRAIN_FILE.is_file():
        abort(404)

    html = _SAME_BRAIN_FILE.read_text(encoding="utf-8")
    is_challenge_page = bool(request.args.get("c") or request.args.get("s") or request.args.get("g"))
    if not is_challenge_page:
        html = html.replace('<meta name="robots" content="noindex,nofollow">', '<meta name="robots" content="index,follow">', 1)
    preview_name = ""
    preview_code = _same_brain_valid_code(request.args.get("s") or "")
    if preview_code and db:
        try:
            preview_snap = db.collection(SAME_BRAIN_SHORT_COLLECTION).document(preview_code).get()
            preview_data = preview_snap.to_dict() or {} if preview_snap.exists else {}
            preview_payload = _same_brain_public_challenge_payload(preview_data.get("payload") or {})
            if preview_payload:
                preview_name = preview_payload.get("n") or ""
        except Exception:
            preview_name = ""
    if "</head>" in html:
        safe_name = str(preview_name).replace("&", "&amp;").replace("<", "&lt;").replace('"', "&quot;") if preview_name else ""
        preview_title = (safe_name + " challenged you — Same Brain?") if safe_name else "Same Brain? — Play Today’s 5"
        image_url = request.url_root.rstrip("/") + "/same-brain/og.png"
        canonical_url = request.url_root.rstrip("/") + "/same-brain"
        social_meta = (
            '<meta name="description" content="Same Brain? A quick family game: answer 5 questions and see how often your brains match. Free, no sign-in needed.">'
            '<link rel="canonical" href="' + canonical_url + '">'
            '<meta property="og:title" content="' + preview_title + '">'
            '<meta property="og:description" content="Answer 5 quick questions and see how often your brains match.">'
            '<meta property="og:type" content="website">'
            '<meta property="og:image" content="' + image_url + '">'
            '<meta property="og:image:width" content="1200">'
            '<meta property="og:image:height" content="630">'
            '<meta name="twitter:card" content="summary_large_image">'
            '<meta name="twitter:title" content="' + preview_title + '">'
            '<meta name="twitter:description" content="Answer 5 quick questions and see how often your brains match.">'
            '<meta name="twitter:image" content="' + image_url + '">'
        )
        html = html.replace("</head>", social_meta + "</head>", 1)
    bootstrap = (
        "<style>"
        ".shop{display:none!important}"
        ".labs,.topbar a[href='/labs/games']{display:none!important}"
        "</style>"
        "<script>"
        "window.__SAME_BRAIN_PUBLIC__=true;"
        "window.__GAMES_SYNC_CONFIG__="
        + json.dumps({"csrfToken": _same_brain_public_csrf()}).replace("<", "\\u003c")
        + ";"
        "</script>"
    )
    if "</head>" in html:
        html = html.replace("</head>", bootstrap + "</head>", 1)
    else:
        html = bootstrap + html

    # Public sharing should feel standalone rather than like a Labs escape
    # hatch. Keep the development route untouched for signed-in testing.
    html = html.replace(
        "<title>Same Brain? | Faith Sparks Labs</title>",
        "<title>Same Brain? — Play Today’s 5</title>",
        1,
    )

    response = make_response(html)
    response.mimetype = "text/html"
    response.headers["Cache-Control"] = "no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Content-Type-Options"] = "nosniff"
    # Challenge query strings contain nicknames/answers and should never land
    # in search results. The clean landing page may be indexed.
    if request.args.get("c") or request.args.get("s") or request.args.get("g") or request.args.get("t"):
        response.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive"
    return response


@bp.post('/same-brain/analytics')
def same_brain_public_analytics():
    payload = request.get_json(silent=True) or {}
    event = str(payload.get("event") or "").strip()
    pack = str(payload.get("pack") or "unknown").strip().lower()[:24]
    run_id = re.sub(r"[^A-Za-z0-9_-]", "", str(payload.get("runId") or ""))[:64]
    audience = str(payload.get("audience") or "everyone").strip().lower()
    if audience not in {"kids", "tween", "mixed", "everyone"}:
        audience = "everyone"
    question_id = re.sub(r"[^A-Za-z0-9_-]", "", str(payload.get("questionId") or ""))[:64]
    source_code = re.sub(r"[^A-Z0-9]", "", str(payload.get("sourceCode") or "").upper())[:12]
    try:
        elapsed_ms = max(0, min(120000, int(payload.get("elapsedMs") or 0)))
    except (TypeError, ValueError):
        elapsed_ms = 0
    if event not in _SAME_BRAIN_PUBLIC_EVENTS:
        return jsonify({"error": "unknown_event"}), 400

    sent_token = request.headers.get("X-CSRF-Token") or ""
    expected_token = _same_brain_public_csrf()
    if not sent_token or not hmac.compare_digest(str(sent_token), str(expected_token)):
        return jsonify({"error": "csrf"}), 400

    # Public analytics is deliberately aggregate-only. Rate limit per IP so a
    # shared link cannot be used as a cheap write-amplification endpoint.
    limit = check_rate_limit(
        "same_brain_public_analytics",
        get_client_ip(),
        limit=120,
        window_seconds=60 * 60,
        local_only=True,  # a Firestore-backed limit would double this endpoint's writes
    )
    if not limit.allowed:
        return jsonify({"ok": True, "rate_limited": True})

    detail_key = question_id or source_code or ""
    dedupe_key = f"sb_public_metric:{run_id or 'legacy'}:{event}:{pack}:{detail_key}"
    if session.get(dedupe_key):
        return jsonify({"ok": True, "duplicate": True})

    try:
        if db:
            shard_ref(db, "same_brain_public_funnel").set(
                {
                    "total": firestore.Increment(1),
                    "events": {event: firestore.Increment(1)},
                    "packs": {pack: firestore.Increment(1)},
                    "audiences": {audience: firestore.Increment(1)},
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                },
                merge=True,
            )
            if run_id:
                run_update = {
                    "events": {event: True},
                    "pack": pack,
                    "audience": audience,
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                }
                if source_code:
                    run_update["sourceCode"] = source_code
                db.collection("same_brain_public_runs").document(run_id).set(run_update, merge=True)
            if question_id and event in {"question_seen", "question_answered", "question_abandoned", "question_flagged"}:
                update = {
                    event: firestore.Increment(1),
                    "audiences": {audience: firestore.Increment(1)},
                    "updatedAt": firestore.SERVER_TIMESTAMP,
                }
                if elapsed_ms and event in {"question_answered", "question_abandoned"}:
                    update["elapsedMsTotal"] = firestore.Increment(elapsed_ms)
                    update["elapsedSamples"] = firestore.Increment(1)
                db.collection("same_brain_question_stats").document(question_id).set(update, merge=True)
    except Exception:
        # Analytics can never be allowed to break the game.
        pass

    # Bound the signed session cookie during long replay sessions.
    old_keys = [key for key in session if key.startswith("sb_public_metric:")]
    for key in old_keys[:-63]:
        session.pop(key, None)
    session[dedupe_key] = True
    return jsonify({"ok": True})


@bp.route('/lesson-pack', methods=['GET', 'POST'])
@generation_guard(lambda: db)
def lesson_pack():
    if request.method == 'GET':
        available_versions = available_lesson_pack_versions()
        version_prefill = (request.args.get('version') or 'web').strip().lower()
        age_prefill = (request.args.get('age') or '6-8').strip()
        mode_prefill = (request.args.get('mode') or 'family').strip().lower()
        try:
            minutes_prefill = int(request.args.get('minutes') or 40)
        except (TypeError, ValueError):
            minutes_prefill = 40
        if version_prefill not in selectable_lesson_pack_versions():
            version_prefill = 'web'
        if age_prefill not in LESSON_PACK_AGE_PROFILES:
            age_prefill = '6-8'
        if mode_prefill not in LESSON_PACK_MODES:
            mode_prefill = 'house-church'
        if minutes_prefill not in LESSON_PACK_SESSION_MINUTES:
            minutes_prefill = 40
        return render_template(
            'lesson_pack.html',
            verse_prefill=(request.args.get('verse') or '').strip(),
            version_prefill=version_prefill,
            age_prefill=age_prefill,
            cursive_prefill=(request.args.get('cursive') or '').strip().lower() in {'1', 'true', 'yes', 'on'},
            mode_prefill=mode_prefill,
            minutes_prefill=minutes_prefill,
            coloring_prefill=(request.args.get('coloring') or '').strip().lower() in {'1', 'true', 'yes', 'on'},
            lesson_pack_modes=LESSON_PACK_MODES,
            available_versions=available_versions,
            selectable_versions=selectable_lesson_pack_versions(),
            selection_fields=list(request.args),
            selection_from_url=any(key in request.args for key in ('verse', 'version', 'age', 'cursive', 'mode', 'minutes', 'coloring')),
            lesson_pack_signed_in=_is_signed_in(),
            proverb_of_day=get_proverb_of_day(),
            description="Build a low-prep, all-age house church gathering pack from one verified Bible passage.",
            og_description="A fast house church lesson pack with a gathering plan, worksheet, word search, and optional coloring page.",
        )

    verse_input = (request.form.get('verse') or '').strip()
    version = (request.form.get('version') or 'web').strip().lower()
    age_bracket = (request.form.get('age_bracket') or '6-8').strip()
    use_cursive = (request.form.get('use_cursive') or '').lower() in {'1', 'true', 'yes', 'on'}
    lesson_mode = (request.form.get('lesson_mode') or 'house-church').strip().lower()
    include_coloring = (request.form.get('include_coloring') or '').lower() in {'1', 'true', 'yes', 'on'}
    try:
        session_minutes = int(request.form.get('session_minutes') or 40)
    except (TypeError, ValueError):
        session_minutes = 40

    def builder_url(**overrides):
        values = {
            "verse": verse_input,
            "version": version,
            "age": age_bracket,
            "mode": lesson_mode,
            "minutes": session_minutes,
            "cursive": "1" if use_cursive else None,
            "coloring": "1" if include_coloring else None,
        }
        values.update(overrides)
        return url_for('public.lesson_pack', **values)
    if not verse_input:
        flash('Please enter a verse reference.', 'warning')
        return redirect(url_for('public.lesson_pack'))
    if (
        version not in selectable_lesson_pack_versions()
        or age_bracket not in LESSON_PACK_AGE_PROFILES
        or lesson_mode not in LESSON_PACK_MODES
        or session_minutes not in LESSON_PACK_SESSION_MINUTES
    ):
        flash("Choose one of the available formats, lengths, versions, and age ranges.", "warning")
        return redirect(builder_url(version='web', age='6-8', mode='house-church', minutes=40))
    if (
        _too_long(verse_input, MAX_LESSON_PACK_VERSE_LEN)
        or _too_long(version, MAX_LESSON_PACK_VERSION_LEN)
        or _too_long(age_bracket, MAX_LESSON_PACK_AGE_LEN)
    ):
        flash("Please shorten the lesson pack details and try again.", "warning")
        return redirect(url_for('public.lesson_pack'))
    if not _is_signed_in():
        next_url = builder_url()
        return _require_login(next_url)

    user_key = session.get("user_email") or get_client_ip()
    ip_key = get_client_ip()
    user_limit = check_rate_limit("lesson_pack:user", user_key, limit=6, window_seconds=60 * 60)
    ip_limit = check_rate_limit("lesson_pack:ip", ip_key, limit=18, window_seconds=60 * 60)
    if not user_limit.allowed or not ip_limit.allowed:
        flash("You've made several lesson packs recently. Please wait a bit before creating another.", "warning")
        return redirect(url_for('public.lesson_pack'))

    try:
        result = create_lesson_pack(
            user_email=session.get('user_email'),
            verse_input=verse_input,
            version=version,
            age_bracket=age_bracket,
            use_cursive=use_cursive,
            lesson_mode=lesson_mode,
            session_minutes=session_minutes,
            include_coloring=include_coloring,
        )
    except ValueError as exc:
        flash(str(exc) or "We couldn't build that lesson pack.", 'warning')
        return redirect(builder_url())
    except Exception as exc:
        try:
            current_app.logger.exception("[%s] lesson pack creation failed: %s", getattr(g, "req_id", ""), exc)
        except Exception:
            pass
        if "could not be saved reliably" in str(exc).lower():
            flash("Your pages were built, but we could not save them reliably. Please try again.", 'warning')
        else:
            flash("We couldn't create that lesson pack yet. Please check the verse and try again.", 'warning')
        return redirect(builder_url())

    _remember_lesson_pack_slug(result['slug'])
    return redirect(url_for('public.lesson_pack_result', slug=result['slug']))


@bp.route('/lesson-pack/result/<slug>')
def lesson_pack_result(slug):
    if not _is_signed_in():
        return _require_login()
    # Sanitize slug: only allow safe filesystem characters.
    if not _valid_lesson_pack_slug(slug):
        abort(404)
    owned = _owned_lesson_pack(slug)
    if not owned:
        abort(404)
    if not _lesson_pack_artifact_available(owned, slug):
        flash('That pack is no longer available. Build a new one below.', 'warning')
        return redirect(url_for('public.lesson_pack'))
    manifest = _lesson_pack_local_manifest(slug)
    title = owned.get('title') or manifest.get('title') or slug.replace('-lesson-pack-', ': ').replace('-', ' ').title()
    details = _lesson_pack_result_details(owned, slug)
    return render_template(
        'lesson_pack_result.html',
        slug=slug,
        title=title,
        verse=owned.get('verse') or manifest.get('verse') or '',
        version=str(owned.get('version') or manifest.get('version') or 'web').lower(),
        age_bracket=owned.get('age_bracket') or manifest.get('ageBracket') or '6-8',
        use_cursive=bool(owned.get('use_cursive') if owned.get('use_cursive') is not None else manifest.get('useCursive')),
        noindex=True,
        **details,
    )


@bp.route('/lesson-pack/download/<slug>')
def lesson_pack_download(slug):
    if not _is_signed_in():
        return _require_login()
    if not _valid_lesson_pack_slug(slug):
        abort(404)
    owned = _owned_lesson_pack(slug)
    if not owned:
        abort(404)
    pdf_path, zip_path = _lesson_pack_local_paths(slug)
    if pdf_path.exists():
        return send_file(
            pdf_path,
            as_attachment=request.args.get("preview") != "1",
            download_name=f'{slug}.pdf',
            mimetype='application/pdf',
        )
    if zip_path.exists():
        return send_file(
            zip_path,
            as_attachment=True,
            download_name=f'{slug}.zip',
            mimetype='application/zip',
        )
    pdf_storage_path, zip_storage_path = _lesson_pack_storage_paths(owned, slug)
    signed_pdf = signed_url_for_path(pdf_storage_path) if pdf_storage_path else None
    if signed_pdf:
        return redirect(signed_pdf)
    signed_zip = signed_url_for_path(zip_storage_path) if zip_storage_path else None
    if signed_zip:
        return redirect(signed_zip)
    flash('That pack is no longer available. Build it again below.', 'warning')
    return redirect(url_for('public.lesson_pack'))


@bp.route('/scripture-attribution')
def scripture_attribution():
    return render_template('scripture_attribution.html')


@bp.route('/healthz', methods=['GET', 'HEAD'])
def healthz():
    return Response("ok", 200, {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
    })


def _get_game_of_week():
    try:
        items = get_collections(show_all=False)
        games = [c for c in items if (c.get("kind") or "bundle") == "game"]
        games.sort(key=lambda c: (int(c.get("order") or 9999), c.get("title", "")))
        return games[0] if games else None
    except Exception:
        return None

# The standalone Labs share the same bounded, cached OpenAI narration service.
@bp.get('/labs/voice/session')
def learning_voice_session():
    from faithsparks.services.lab_voice import voice_session
    return voice_session()

@bp.post('/labs/voice/tts')
def learning_voice_tts():
    from faithsparks.services.lab_voice import speak
    return speak()

@bp.get('/labs/learningadventure')
@bp.get('/labs/learningadventure/')
def learning_adventure():
    email = str(session.get("user_email") or "").strip().casefold()
    admins = {value.strip().casefold() for value in os.getenv("ADMIN_EMAILS", "").split(",") if value.strip()}
    return render_template("learning_adventure.html", adventures=learning_adventures(), noindex=True, is_learning_admin=bool(google.authorized and email and email in admins))

@bp.get('/settings')
def settings():
    return render_template('settings.html')


@bp.get("/labs/family")
def labs_family():
    """Parent-facing learner profile manager for the signed-in family account."""
    email = str(session.get("user_email") or "").strip().casefold()
    admins = {value.strip().casefold() for value in os.getenv("ADMIN_EMAILS", "").split(",") if value.strip()}
    return render_template(
        "labs_family.html",
        is_learning_admin=bool(google.authorized and email and email in admins),
        noindex=True,
    )


@bp.get("/labs/admin")
def labs_admin():
    """Learning-site administration hub; hosting secrets stay in Render."""
    _light_lab_admin_email()
    return render_template("labs_admin.html", noindex=True)


@bp.route("/labs/account-state", methods=["GET", "PUT"])
def labs_account_state():
    """Sync account-scoped Labs localStorage values through Firestore."""
    email = str(session.get("user_email") or "").strip().casefold()
    if not email or not google.authorized:
        return jsonify(error="Sign in to sync family learning data."), 401
    owner = str(getattr(g, "labs_owner", "") or "")
    if not owner:
        return jsonify(error="Account sync is unavailable for this request."), 409

    if request.method == "GET":
        if not db:
            return jsonify(error="Cloud sync is temporarily unavailable."), 503
        token = session.setdefault("_csrf_token", secrets.token_urlsafe(32))
        try:
            rows = (
                db.collection("users").document(email)
                .collection("learning_state").limit(250).stream()
            )
            items = []
            for snap in rows:
                row = snap.to_dict() or {}
                key = row.get("key")
                if isinstance(key, str) and row.get("deleted") is True:
                    items.append({"key": key, "deleted": True, "modifiedAt": int(row.get("modifiedAt") or 0)})
                elif isinstance(key, str) and isinstance(row.get("value"), str):
                    items.append({"key": key, "value": row["value"], "modifiedAt": int(row.get("modifiedAt") or 0)})
            return jsonify(owner=owner, csrf=token, items=items)
        except Exception:
            current_app.logger.exception("Learning account state could not be read")
            return jsonify(error="Cloud sync is temporarily unavailable."), 503

    if request.headers.get("Sec-Fetch-Site") == "cross-site":
        return jsonify(error="Cross-site sync requests are not allowed."), 403
    if not hmac.compare_digest(owner, request.headers.get("X-Labs-Owner", "")):
        return jsonify(error="Your account changed. Reload the page to continue."), 409
    expected = str(session.get("_csrf_token") or "")
    sent = request.headers.get("X-CSRF-Token", "")
    if not expected or not sent or not hmac.compare_digest(expected, sent):
        return jsonify(error="Refresh the page and try again."), 400
    if not db:
        return jsonify(error="Cloud sync is temporarily unavailable."), 503
    if request.content_length is None or request.content_length > 900_000:
        return jsonify(error="The learning save is too large to sync."), 413

    payload = request.get_json(silent=True)
    updates = payload.get("items") if isinstance(payload, dict) else None
    if not isinstance(updates, list) or len(updates) > 100:
        return jsonify(error="Invalid learning save."), 400
    now_ms = int(datetime.now(timezone.utc).timestamp() * 1000)
    clean = []
    total_bytes = 0
    for item in updates:
        if not isinstance(item, dict):
            return jsonify(error="Invalid learning save."), 400
        key = item.get("key")
        if not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,180}", key) or key == "faithsparks.labs.syncmeta.v1":
            return jsonify(error="Invalid learning save key."), 400
        modified = item.get("modifiedAt")
        try:
            modified = max(0, min(int(modified), now_ms + 300_000))
        except (TypeError, ValueError, OverflowError):
            modified = now_ms
        deleted = item.get("deleted") is True
        value = item.get("value", "")
        if not deleted and (not isinstance(value, str) or len(value.encode("utf-8")) > 120_000):
            return jsonify(error="A learning save is too large to sync."), 413
        total_bytes += len(key.encode("utf-8")) + (0 if deleted else len(value.encode("utf-8")))
        if total_bytes > 800_000:
            return jsonify(error="The learning save is too large to sync."), 413
        clean.append({"key": key, "value": value, "deleted": deleted, "modifiedAt": modified})

    try:
        result = check_rate_limit("labs_account_state", email, limit=30, window_seconds=60, fail_closed=True)
        if not result.allowed:
            response = jsonify(error="Sync is busy. Your game is still saved on this device.")
            response.headers["Retry-After"] = str(result.retry_after)
            return response, 429
        batch = db.batch()
        collection = db.collection("users").document(email).collection("learning_state")
        for item in clean:
            doc_id = hashlib.sha256(item["key"].encode("utf-8")).hexdigest()
            ref = collection.document(doc_id)
            current = ref.get()
            old = current.to_dict() or {} if current.exists else {}
            if item["modifiedAt"] <= int(old.get("modifiedAt") or 0):
                continue
            row = {"key": item["key"], "deleted": item["deleted"], "modifiedAt": item["modifiedAt"]}
            if not item["deleted"]:
                row["value"] = item["value"]
            batch.set(ref, row)
        if clean:
            batch.commit()
        return jsonify(ok=True)
    except Exception:
        current_app.logger.exception("Learning account state could not be saved")
        return jsonify(error="Cloud sync is temporarily unavailable."), 503


@bp.get('/labs/learningadventure/latin')
def learning_adventure_latin():
    from faithsparks.views.latin_quest import page
    return page()


# Light Lab stays entirely outside public navigation and is available only to
# explicit ADMIN_EMAILS users. Never place its UI or data under /static/.
def _learning_admin_email():
    email = str(session.get("user_email") or "").strip().casefold()
    admins = {value.strip().casefold() for value in os.getenv("ADMIN_EMAILS", "").split(",") if value.strip()}
    return email if email and email in admins and google.authorized else None


def _light_lab_admin_email():
    email = _learning_admin_email()
    if not email:
        abort(404)
    return email


def _light_lab_response(response):
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@bp.get("/labs/learningadventure/history")
@bp.get("/labs/soar-through-history")
def soar_through_history():
    _light_lab_admin_email()
    bank = Path(__file__).resolve().parents[1] / "content/history/periods.json"
    periods = json.loads(bank.read_text(encoding="utf-8"))
    return _light_lab_response(make_response(render_template("labs_history.html", periods=periods)))


@bp.get("/labs/soar-through-history/everett.webp")
def history_everett():
    _light_lab_admin_email()
    artwork = Path(__file__).resolve().parents[1] / "content/history/everett.webp"
    return _light_lab_response(send_file(artwork, mimetype="image/webp"))


@bp.get("/labs/light-lab/<scene>.webp")
def light_lab_art(scene):
    _light_lab_admin_email()
    if scene not in {"opening", "welcome", "complete", "guides",
                     "thea", "mateo", "everett", "bonnie", "rowdy", "millie", "workshop",
                     "gospel-eden", "gospel-fall", "gospel-cup", "gospel-cross",
                     "gospel-risen", "gospel-gift", "gospel-embrace"}:
        abort(404)
    artwork = Path(__file__).resolve().parents[1] / "content" / "light_lab" / f"{scene}.webp"
    return _light_lab_response(send_file(artwork, mimetype="image/webp"))


# Keep the translation tied to its source. Never substitute the copywork AI fallback.
_LIGHT_LAB_DISCUSSION = {
    "Psalm 119:105": (
        "What can you see when you hold a lamp near your feet?",
        "What choice could God’s Word help our family make this week?",
    ),
    "Genesis 1:3": (
        "What happened when God spoke?",
        "What part of God’s creation would you like to thank him for today?",
    ),
    "Psalm 119:130": (
        "How can learning the meaning of a verse be like turning on a light?",
        "Which part of the Bible could we explore together?",
    ),
    "Psalm 56:3": (
        "What does the writer choose to do when fear comes?",
        "What could you tell God when you feel scared?",
    ),
    "Psalm 119:11": (
        "Why does the writer treasure God’s Word in his heart?",
        "Which verse could help us when we are tempted to do wrong?",
    ),
    "Matthew 5:14": (
        "Why is a city on a hill hard to hide?",
        "How might a newcomer see Jesus’ love in the way we welcome them?",
    ),
    "Psalm 19:1": (
        "What do the skies tell us about God?",
        "What did you notice in the sky today that made you wonder about its Creator?",
    ),
    "Proverbs 3:5": (
        "What does it mean to trust the Lord with your whole heart?",
        "When has it been hard to trust God without knowing what would happen next?",
    ),
    "Proverbs 3:6": (
        "What does this verse say God will do?",
        "How could we seek God’s will before making plans together?",
    ),
    "Psalm 119:18": (
        "What does the writer ask God to help him see?",
        "What could we pray together before we read the Bible?",
    ),
    "Matthew 5:16": (
        "Who does Jesus want people to praise when they see our good deeds?",
        "What could you do today that points someone to God?",
    ),
    "John 8:12": (
        "How does Jesus describe himself?",
        "What would following Jesus look like during a disagreement at home?",
    ),
    "1 Corinthians 16:14": (
        "Which part of your day is hardest to do with love?",
        "Who could you invite to play at recess?",
    ),
    "Proverbs 15:1": (
        "How can the way we answer change a conversation?",
        "What could you say when a friend is upset?",
    ),
    "James 1:19": (
        "What does James tell us to be quick to do and slow to do?",
        "How can you make room for a friend to talk?",
    ),
    "Galatians 6:2": (
        "What kinds of burdens might someone carry that we cannot see?",
        "How could you help a tired neighbor?",
    ),
    "James 1:5": (
        "Who can you ask for wisdom?",
        "What decision could we pray about together?",
    ),
    "Psalm 31:24": (
        "Where does the writer put his hope?",
        "When could someone in our family use encouragement?",
    ),
    "Romans 12:12": (
        "What does this verse tell us to do when life is hard?",
        "Who can we keep praying for together?",
    ),
    "James 1:3": (
        "What can grow when our faith is tested?",
        "When have you kept trying even though something was hard?",
    ),
    "Galatians 6:9": (
        "What does a farmer have to wait for after planting seeds?",
        "What good thing can we keep doing even if nobody notices?",
    ),
    "Hebrews 11:1": (
        "What does this verse say about the things we cannot see?",
        "What promise of God gives us hope today?",
    ),
    "1 John 4:19": (
        "Who loved us first?",
        "How can we share that love with a neighbor?",
    ),
    "Ephesians 4:32": (
        "How has God shown us forgiveness through Christ?",
        "What would a kind response sound like after a disagreement?",
    ),
    "Colossians 3:13": (
        "Whose forgiveness does this verse ask us to remember?",
        "How could we show patience when someone makes a mistake?",
    ),
    "1 John 1:9": (
        "What does God promise when we confess our sins?",
        "How can we be honest with God when we have done something wrong?",
    ),
    "John 14:27": (
        "What gift does Jesus leave with his followers?",
        "When could remembering his words help you face a fear?",
    ),
    "Matthew 5:9": (
        "Who does Jesus say will be called children of God?",
        "What could we do to help two friends make peace?",
    ),
    "Psalm 27:14": (
        "What instruction appears twice in this verse?",
        "Why might waiting for the Lord take courage?",
    ),
    "Psalm 100:5": (
        "How long does God’s love last?",
        "What story of God’s faithfulness could we share with someone younger?",
    ),
    "Lamentations 3:23": (
        "What begins afresh each morning?",
        "How could we remember God’s mercy when we wake up tomorrow?",
    ),
    "Psalm 100:4": (
        "How does the writer invite us to come before God?",
        "What can we praise God for together today?",
    ),
    "1 Thessalonians 5:18": (
        "When does this verse tell us to be thankful?",
        "What can we thank God for even on a difficult day?",
    ),
    "Proverbs 2:6": (
        "Where do knowledge and understanding come from?",
        "What choice could we ask God to help us make today?",
    ),
    "Psalm 107:1": (
        "What reasons does this verse give for thanking God?",
        "When have you noticed God’s love this week?",
    ),
    "Psalm 118:24": (
        "Who made the day we have today?",
        "What small thing brought you joy today?",
    ),
    "Ephesians 5:20": (
        "Whom does Paul tell us to thank, and in whose name?",
        "What everyday gift do we sometimes forget to thank God for?",
    ),
    "Romans 15:13": (
        "Where does our hope come from?",
        "How could we pray this verse for someone who feels discouraged?",
    ),
    "Psalm 62:5": (
        "Why can the writer wait quietly before God?",
        "What might it look like to wait quietly with God today?",
    ),
    "Psalm 130:5": (
        "What does the writer put his hope in?",
        "Which words from the Bible do you remember when you feel unsure?",
    ),
    "Philippians 4:7": (
        "What two things does God’s peace guard?",
        "What worry could we bring to God in prayer together?",
    ),
    "Isaiah 26:3": (
        "What do people who trust God keep their thoughts on?",
        "What could help you remember God when your thoughts start racing?",
    ),
    "Romans 12:18": (
        "What part of making peace is up to us?",
        "What is one peaceful thing you could say during a disagreement?",
    ),
    "2 Corinthians 5:7": (
        "What two ways of living does Paul compare?",
        "When have you needed to trust God before you knew how things would turn out?",
    ),
    "Psalm 33:4": (
        "What does this verse tell us about the Lord’s words?",
        "Which promise from God would you like to remember this week?",
    ),
    "Hebrews 10:23": (
        "Why can we hold tightly to our hope?",
        "What could you tell a friend who is having a hard time waiting on God?",
    ),
    "1 Thessalonians 5:24": (
        "What does this verse say about the one who calls us?",
        "How is relying on God different from trying to do everything alone?",
    ),
    "Luke 6:31": (
        "How does Jesus tell us to decide how to treat others?",
        "If you were new to a group, how would you want someone to welcome you?",
    ),
    "Colossians 3:12": (
        "What qualities are we invited to put on like clothes?",
        "Which one could you put into practice at home today?",
    ),
    "Hebrews 13:16": (
        "What kinds of sacrifices please God?",
        "What could we share with someone who needs it?",
    ),
    "Proverbs 16:32": (
        "What does the writer value more than power?",
        "When might it take strength to pause instead of acting right away?",
    ),
    "Psalm 40:1": (
        "How did the Lord respond to the writer’s cry?",
        "What can we keep talking to God about while we wait?",
    ),
    "Ephesians 4:2": (
        "What does love help us do when people make mistakes?",
        "How could you help someone who needs another try?",
    ),
    "Joshua 1:9": (
        "What reason did God give Joshua for being courageous?",
        "What new place or task could we pray about together?",
    ),
    "Isaiah 41:10": (
        "What does God promise to do for his people when they are afraid?",
        "Which words in this verse would you like to remember on a hard day?",
    ),
    "Psalm 46:1": (
        "What do you picture when you hear the word refuge?",
        "How can we turn to God when we need help?",
    ),
    "Philippians 4:13": (
        "Who gives Paul strength when he has a lot or very little?",
        "When have you needed Christ’s help to be content?",
    ),
    "2 Thessalonians 3:13": (
        "What does Paul tell us to keep doing?",
        "What good thing could our family keep doing even if no one thanks us?",
    ),
    "Hebrews 12:1": (
        "What does the writer say can trip us up as we run our race?",
        "What might help us keep following Jesus when we feel like giving up?",
    ),
    "John 13:34": (
        "Whose love shows us how to love each other?",
        "What is one way Jesus showed love that we could copy today?",
    ),
    "Psalm 86:5": (
        "What does this verse tell us about the Lord’s readiness to forgive?",
        "What makes it easier to ask God for help after a mistake?",
    ),
    "Luke 6:37": (
        "What does Jesus tell us to do instead of condemning others?",
        "How could you show forgiveness while still asking for help with a hurt?",
    ),
    "Psalm 103:12": (
        "What picture does this verse give us of how far God removes our sins?",
        "What does that picture help you understand about God’s forgiveness?",
    ),
    "Proverbs 12:22": (
        "What brings the Lord delight?",
        "When might telling the truth take courage?",
    ),
    "Psalm 34:13": (
        "What two ways of using words does this verse warn against?",
        "How could we stop a rumor instead of passing it along?",
    ),
    "Ephesians 4:25": (
        "Why does Paul say we should tell the truth to each other?",
        "How can we tell the truth kindly when we make a mistake?",
    ),
    "Proverbs 10:9": (
        "What do you think it means to walk with integrity?",
        "What honest choice could you make even if no one was watching?",
    ),
    "Zechariah 8:16": (
        "How are truth, fairness, and peace connected in this verse?",
        "How could you be fair when two friends tell different stories?",
    ),
    "Philippians 4:4": (
        "Who is the source of joy in this verse?",
        "What could help us remember the Lord’s goodness on a sad day?",
    ),
    "Psalm 16:11": (
        "Where does the writer find joy?",
        "When do you especially enjoy spending time with God?",
    ),
    "Psalm 37:5": (
        "What does the writer invite us to put in the Lord’s hands?",
        "Which plan could we bring to God in prayer today?",
    ),
    "Proverbs 25:28": (
        "How did walls help protect a city?",
        "How could stopping to think before speaking protect a friendship?",
    ),
    "2 Timothy 1:7": (
        "What three gifts does Paul name in this verse?",
        "How could love and self-discipline help you respond when you feel afraid?",
    ),
    "Colossians 3:23": (
        "Who does Paul ask us to think about as we work?",
        "How might that change the way you do a chore no one sees?",
    ),
    "Proverbs 14:23": (
        "What is the difference between talking about work and doing it?",
        "What small step could we take on a job we keep putting off?",
    ),
    "1 Timothy 4:8": (
        "What two kinds of training does this verse compare?",
        "What could we practice each day to grow closer to God?",
    ),
    "John 14:15": (
        "How does Jesus say we can show our love for him?",
        "Which command of Jesus could we put into practice together?",
    ),
    "James 1:22": (
        "Why is listening to God’s Word only the beginning?",
        "What is one thing we can do because of a verse we learned?",
    ),
    "Ephesians 6:1": (
        "What reason does Paul give children for obeying their parents?",
        "What is one helpful family instruction you can follow today?",
    ),
    "Psalm 119:9": (
        "Where does this verse tell young people to look for guidance?",
        "Which verse could help you make a good choice this week?",
    ),
}
_LIGHT_LAB_REFERENCES = tuple(_LIGHT_LAB_DISCUSSION)

# Private preview only. Full NLT verses checked against Bible Gateway (NLT),
# excluding section headings, verse numbers and footnotes. Confirm publisher
# permission or replace this edition before any public release.
_LIGHT_LAB_NLT = {
    "Psalm 119:105": "Your word is a lamp to guide my feet and a light for my path.",
    "Genesis 1:3": "Then God said, “Let there be light,” and there was light.",
    "Psalm 119:130": "The teaching of your word gives light, so even the simple can understand.",
    "Psalm 56:3": "But when I am afraid, I will put my trust in you.",
    "Psalm 119:11": "I have hidden your word in my heart, that I might not sin against you.",
    "Matthew 5:14": "“You are the light of the world—like a city on a hilltop that cannot be hidden.",
    "Psalm 19:1": "The heavens proclaim the glory of God. The skies display his craftsmanship.",
    "Proverbs 3:5": "Trust in the LORD with all your heart; do not depend on your own understanding.",
    "Proverbs 3:6": "Seek his will in all you do, and he will show you which path to take.",
    "Psalm 119:18": "Open my eyes to see the wonderful truths in your instructions.",
    "Matthew 5:16": "In the same way, let your good deeds shine out for all to see, so that everyone will praise your heavenly Father.",
    "John 8:12": "Jesus spoke to the people once more and said, “I am the light of the world. If you follow me, you won’t have to walk in darkness, because you will have the light that leads to life.”",
    "1 Corinthians 16:14": "And do everything with love.",
    "Proverbs 15:1": "A gentle answer deflects anger, but harsh words make tempers flare.",
    "James 1:19": "Understand this, my dear brothers and sisters: You must all be quick to listen, slow to speak, and slow to get angry.",
    "Galatians 6:2": "Share each other’s burdens, and in this way obey the law of Christ.",
    "James 1:5": "If you need wisdom, ask our generous God, and he will give it to you. He will not rebuke you for asking.",
    "Psalm 31:24": "So be strong and courageous, all you who put your hope in the LORD!",
    "Romans 12:12": "Rejoice in our confident hope. Be patient in trouble, and keep on praying.",
    "James 1:3": "For you know that when your faith is tested, your endurance has a chance to grow.",
    "Galatians 6:9": "So let’s not get tired of doing what is good. At just the right time we will reap a harvest of blessing if we don’t give up.",
    "Hebrews 11:1": "Faith shows the reality of what we hope for; it is the evidence of things we cannot see.",
    "1 John 4:19": "We love each other because he loved us first.",
    "Ephesians 4:32": "Instead, be kind to each other, tenderhearted, forgiving one another, just as God through Christ has forgiven you.",
    "Colossians 3:13": "Make allowance for each other’s faults, and forgive anyone who offends you. Remember, the Lord forgave you, so you must forgive others.",
    "1 John 1:9": "But if we confess our sins to him, he is faithful and just to forgive us our sins and to cleanse us from all wickedness.",
    "John 14:27": "“I am leaving you with a gift—peace of mind and heart. And the peace I give is a gift the world cannot give. So don’t be troubled or afraid.",
    "Matthew 5:9": "God blesses those who work for peace, for they will be called the children of God.",
    "Psalm 27:14": "Wait patiently for the LORD. Be brave and courageous. Yes, wait patiently for the LORD.",
    "Psalm 100:5": "For the LORD is good. His unfailing love continues forever, and his faithfulness continues to each generation.",
    "Lamentations 3:23": "Great is his faithfulness; his mercies begin afresh each morning.",
    "Psalm 100:4": "Enter his gates with thanksgiving; go into his courts with praise. Give thanks to him and praise his name.",
    "1 Thessalonians 5:18": "Be thankful in all circumstances, for this is God’s will for you who belong to Christ Jesus.",
    "Proverbs 2:6": "For the LORD grants wisdom! From his mouth come knowledge and understanding.",
    "Psalm 107:1": "Give thanks to the LORD, for he is good! His faithful love endures forever.",
    "Psalm 118:24": "This is the day the LORD has made. We will rejoice and be glad in it.",
    "Ephesians 5:20": "And give thanks for everything to God the Father in the name of our Lord Jesus Christ.",
    "Romans 15:13": "I pray that God, the source of hope, will fill you completely with joy and peace because you trust in him. Then you will overflow with confident hope through the power of the Holy Spirit.",
    "Psalm 62:5": "Let all that I am wait quietly before God, for my hope is in him.",
    "Psalm 130:5": "I am counting on the LORD; yes, I am counting on him. I have put my hope in his word.",
    "Philippians 4:7": "Then you will experience God’s peace, which exceeds anything we can understand. His peace will guard your hearts and minds as you live in Christ Jesus.",
    "Isaiah 26:3": "You will keep in perfect peace all who trust in you, all whose thoughts are fixed on you!",
    "Romans 12:18": "Do all that you can to live in peace with everyone.",
    "2 Corinthians 5:7": "For we live by believing and not by seeing.",
    "Psalm 33:4": "For the word of the LORD holds true, and we can trust everything he does.",
    "Hebrews 10:23": "Let us hold tightly without wavering to the hope we affirm, for God can be trusted to keep his promise.",
    "1 Thessalonians 5:24": "God will make this happen, for he who calls you is faithful.",
    "Luke 6:31": "Do to others as you would like them to do to you.",
    "Colossians 3:12": "Since God chose you to be the holy people he loves, you must clothe yourselves with tenderhearted mercy, kindness, humility, gentleness, and patience.",
    "Hebrews 13:16": "And don’t forget to do good and to share with those in need. These are the sacrifices that please God.",
    "Proverbs 16:32": "Better to be patient than powerful; better to have self-control than to conquer a city.",
    "Psalm 40:1": "I waited patiently for the LORD to help me, and he turned to me and heard my cry.",
    "Ephesians 4:2": "Always be humble and gentle. Be patient with each other, making allowance for each other’s faults because of your love.",
    "Joshua 1:9": "This is my command—be strong and courageous! Do not be afraid or discouraged. For the LORD your God is with you wherever you go.”",
    "Isaiah 41:10": "Don’t be afraid, for I am with you. Don’t be discouraged, for I am your God. I will strengthen you and help you. I will hold you up with my victorious right hand.",
    "Psalm 46:1": "God is our refuge and strength, always ready to help in times of trouble.",
    "Philippians 4:13": "For I can do everything through Christ, who gives me strength.",
    "2 Thessalonians 3:13": "As for the rest of you, dear brothers and sisters, never get tired of doing good.",
    "Hebrews 12:1": "Therefore, since we are surrounded by such a huge crowd of witnesses to the life of faith, let us strip off every weight that slows us down, especially the sin that so easily trips us up. And let us run with endurance the race God has set before us.",
    "John 13:34": "So now I am giving you a new commandment: Love each other. Just as I have loved you, you should love each other.",
    "Psalm 86:5": "O Lord, you are so good, so ready to forgive, so full of unfailing love for all who ask for your help.",
    "Luke 6:37": "“Do not judge others, and you will not be judged. Do not condemn others, or it will all come back against you. Forgive others, and you will be forgiven.",
    "Psalm 103:12": "He has removed our sins as far from us as the east is from the west.",
    "Proverbs 12:22": "The LORD detests lying lips, but he delights in those who tell the truth.",
    "Psalm 34:13": "Then keep your tongue from speaking evil and your lips from telling lies!",
    "Ephesians 4:25": "So stop telling lies. Let us tell our neighbors the truth, for we are all parts of the same body.",
    "Proverbs 10:9": "People with integrity walk safely, but those who follow crooked paths will be exposed.",
    "Zechariah 8:16": "But this is what you must do: Tell the truth to each other. Render verdicts in your courts that are just and that lead to peace.",
    "Philippians 4:4": "Always be full of joy in the Lord. I say it again—rejoice!",
    "Psalm 16:11": "You will show me the way of life, granting me the joy of your presence and the pleasures of living with you forever.",
    "Psalm 37:5": "Commit everything you do to the LORD. Trust him, and he will help you.",
    "Proverbs 25:28": "A person without self-control is like a city with broken-down walls.",
    "2 Timothy 1:7": "For God has not given us a spirit of fear and timidity, but of power, love, and self-discipline.",
    "Colossians 3:23": "Work willingly at whatever you do, as though you were working for the Lord rather than for people.",
    "Proverbs 14:23": "Work brings profit, but mere talk leads to poverty!",
    "1 Timothy 4:8": "“Physical training is good, but training for godliness is much better, promising benefits in this life and in the life to come.”",
    "John 14:15": "“If you love me, obey my commandments.",
    "James 1:22": "But don’t just listen to God’s word. You must do what it says. Otherwise, you are only fooling yourselves.",
    "Ephesians 6:1": "Children, obey your parents because you belong to the Lord, for this is the right thing to do.",
    "Psalm 119:9": "How can a young person stay pure? By obeying your word.",
}


def _light_lab_proof(label, text):
    # Bind saved provider passages to both the reference and the original wording.
    from itsdangerous import Signer
    signer = Signer(current_app.secret_key, salt="light-lab-nlt-v1")
    return signer.get_signature(json.dumps([label, text]).encode()).decode()


def _light_lab_verified(verse):
    label, text = verse["reference"], verse["text"]
    if not label.endswith(" (NLT)"):
        return False
    reference = label[:-6]
    if reference in _LIGHT_LAB_NLT:
        return text == _LIGHT_LAB_NLT[reference]
    proof = verse.get("nltProof")
    return (isinstance(proof, str) and proof.isascii()
            and hmac.compare_digest(proof, _light_lab_proof(label, text)))


@bp.get("/labs/light-lab/nlt/lookup")
def light_lab_lookup():
    _light_lab_admin_email()
    from faithsparks.services.scripture import fetch_verse_text

    ref = " ".join(request.args.get("ref", "").split())
    ref = re.sub(r"\s*\(NLT\)$", "", ref, flags=re.I)
    if not re.fullmatch(r"(?:[1-3] )?[a-zA-Z ]{2,35} [1-9]\d{0,2}:[1-9]\d{0,2}", ref):
        return _light_lab_response(make_response(jsonify(error="Enter a single verse, like John 3:16."), 400))
    ref = next((r for r in _LIGHT_LAB_REFERENCES if r.lower() == ref.lower()), ref)
    text = _LIGHT_LAB_NLT.get(ref) or fetch_verse_text(ref, "nlt")
    if not text or len(text) > 1800 or len(text.split()) < 3:
        return _light_lab_response(make_response(jsonify(
            error="NLT text unavailable for this reference. Check it or choose a verse from a topic."), 503))
    label = f"{ref} (NLT)"
    return _light_lab_response(jsonify(reference=label, text=text, nltProof=_light_lab_proof(label, text)))


@bp.get("/labs/light-lab/nlt/<int:index>")
def light_lab_nlt(index):
    _light_lab_admin_email()
    if index >= len(_LIGHT_LAB_REFERENCES):
        abort(404)
    from faithsparks.services.scripture import fetch_verse_text

    reference = _LIGHT_LAB_REFERENCES[index]
    text = fetch_verse_text(reference, "nlt")
    if not text:
        return _light_lab_response(make_response(jsonify(error="NLT passage unavailable"), 503))
    return _light_lab_response(jsonify(reference=reference, text=text))


@bp.get("/labs/light-lab")
def light_lab_page():
    _light_lab_admin_email()
    return _light_lab_response(make_response(render_template(
        "labs_light_lab.html",
        references=_LIGHT_LAB_REFERENCES,
        discussion=_LIGHT_LAB_DISCUSSION,
        passages=_LIGHT_LAB_NLT,
    )))


@bp.route("/labs/light-lab/state", methods=["GET", "POST"])
def light_lab_state():
    email = _light_lab_admin_email()
    client = db()
    if client is None:
        return _light_lab_response(make_response(jsonify({"error": "Saved progress is temporarily unavailable."}), 503))
    # State lives in the admin's account, not an anonymous localStorage profile.
    ref = client.collection("users").document(email).collection("light_lab").document("state")
    if request.method == "GET":
        try:
            snap = ref.get()
            state = (snap.to_dict() or {}).get("state") if snap.exists else None
            if not isinstance(state, dict):
                state = {"verses": [], "players": [], "progress": {}, "goal": 12}
            verified = [v["id"] for v in state.get("verses", []) if _light_lab_verified(v)]
            return _light_lab_response(make_response(jsonify(state=state, verified=verified)))
        except Exception:
            current_app.logger.exception("Light Lab state read failed")
            return _light_lab_response(make_response(jsonify({"error": "Could not load your memory log."}), 503))

    # All writes require the same session's CSRF token, even for administrators.
    token = request.headers.get("X-CSRF-Token", "")
    expected = session.get("_csrf_token", "")
    if (request.headers.get("Sec-Fetch-Site") == "cross-site"
            or not token or not expected or not hmac.compare_digest(token, expected)):
        abort(403)
    # A completed 80-verse library for two learners exceeds 100 KB before
    # spaced reviews. Leave room for reviews while bounding the Firestore document.
    if request.content_length is None or request.content_length > 400_000:
        return _light_lab_response(make_response(jsonify({"error": "Save is too large."}), 413))
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) != {"state"} or not isinstance(payload.get("state"), dict):
        return _light_lab_response(make_response(jsonify({"error": "Invalid memory log."}), 400))
    state = payload["state"]
    verses, players, progress = state.get("verses"), state.get("players"), state.get("progress")
    if not (isinstance(verses, list) and len(verses) <= 100
            and isinstance(players, list) and len(players) <= 12
            and isinstance(progress, dict) and len(progress) <= 12
            and isinstance(state.get("goal"), int) and 1 <= state["goal"] <= 100):
        return _light_lab_response(make_response(jsonify({"error": "Invalid memory log shape."}), 400))
    ids = set()
    for verse in verses:
        if not isinstance(verse, dict):
            abort(400)
        vid, reference, passage = verse.get("id"), verse.get("reference"), verse.get("text")
        if not (isinstance(vid, str) and re.fullmatch(r"[a-zA-Z0-9-]{1,64}", vid)
                and isinstance(reference, str) and 1 <= len(reference.strip()) <= 100
                and isinstance(passage, str) and 1 <= len(passage.strip()) <= 1800
                and vid not in ids):
            abort(400)
        ids.add(vid)
    player_ids = set()
    for player in players:
        if not (isinstance(player, dict) and isinstance(player.get("id"), str)
                and re.fullmatch(r"[a-zA-Z0-9-]{1,64}", player["id"])
                and isinstance(player.get("name"), str) and 1 <= len(player["name"].strip()) <= 40
                and player["id"] not in player_ids):
            abort(400)
        player_ids.add(player["id"])
    if set(progress) - player_ids:
        abort(400)
    for pid, records in progress.items():
        if not isinstance(records, dict) or set(records) - ids:
            abort(400)
        for record in records.values():
            if not (isinstance(record, dict)
                    and isinstance(record.get("attempts", 0), int)
                    and isinstance(record.get("correct", 0), int)
                    and isinstance(record.get("mastered", False), bool)
                    and isinstance(record.get("history", []), list)
                    and len(record.get("history", [])) <= 120):
                abort(400)
    try:
        ref.set({"state": state, "updated_at": firestore.SERVER_TIMESTAMP}, merge=True)
        return _light_lab_response(make_response(jsonify({"ok": True})))
    except Exception:
        current_app.logger.exception("Light Lab state save failed")
        return _light_lab_response(make_response(jsonify({"error": "Could not save your memory log."}), 503))


from faithsparks.views.chess_coach import add_routes as add_chess_coach_routes

add_chess_coach_routes(bp)
