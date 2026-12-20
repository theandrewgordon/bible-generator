"""Living room game show. Controller transitions and private entries share the room lock."""

import json
import secrets
import time
from collections import Counter
from random import SystemRandom
from . import family_stage as stage, family_trails as trails

rng = SystemRandom()
MODES = ("live", "quicklive", "inklive", "questlive", "rivals")
DRAW = "telephone duet blind fade flip prank five mystery finish portrait".split()
FLOOR = "spy olympics meld bomb forbidden reverse build quote".split()
TITLES = dict(
    zip(
        DRAW + FLOOR + ["quest", "rush"],
        [
            "Drawing telephone",
            "Two artists",
            "Blind artist",
            "Vanishing ink",
            "Upside down",
            "Doodle ambush",
            "Five lines only",
            "Mystery artist",
            "Finish my drawing",
            "Speed portraits",
            "Secret impostor",
            "Living room Olympics",
            "Family mind meld",
            "Pass the spark",
            "Forbidden words",
            "Reverse charades",
            "Build it together",
            "Who said that?",
            "Story challenge",
            "Lightning gauntlet",
        ],
    )
)
MISSIONS = [
    "Get someone to say elephant.",
    "Start a round of applause.",
    "Get someone to copy your pose.",
    "Make a teammate laugh with no words.",
    "Help someone else get a correct answer.",
    "Get someone to give a thumbs up.",
    "Sneak a robot dance into a turn.",
    "Make someone ask what you are doing.",
]
TWISTS = [
    "Whisper only",
    "Move in slow motion",
    "Talk like robots",
    "Use your other hand",
    "Celebrate every guess",
    "Play as a pair",
    "Everyone must freeze when the captain claps",
]
POWERS = [
    "Extra time",
    "Recruit",
    "Swap artist",
    "Double down",
    "Shield",
    "Switch",
    "Hint",
]
QUESTS = {
    "ark": ("pairs", "Find all three animal pairs.", "🐘 🦒 🐢"),
    "exodus": ("path", "Follow the dry path across the sea.", "🌊 🦶"),
    "david": ("aim", "Stop the stone inside the gold zone.", "🪨"),
    "jesus": ("share", "Share five loaves and two fish across the baskets.", "🍞 🐟"),
    "paul": ("path", "Steer the boat through the rocks.", "🪨 ⛵"),
    "jonah": ("path", "Guide Jonah to the shore.", "🌊 🐋"),
    "daniel": (
        "quiet",
        "Take five steps while the lions sleep. Freeze when they wake!",
        "🦁",
    ),
    "samaritan": (
        "order",
        "Choose what helps next.",
        "Wrap wounds|Give a ride|Find an inn",
    ),
    "ruth": ("pairs", "Gather matching bundles.", "🌾 🌿 🧺"),
    "joseph": ("share", "Fill the storehouses before the famine.", "🌾 🌽"),
    "joshua": ("quiet", "March when the trumpet rests.", "📯"),
    "creation": ("order", "Put these moments in order.", "Light|Plants|Sea creatures"),
    "esther": ("order", "Follow Esther’s story.", "Fast|Visit the king|Hold a feast"),
    "christmas": ("path", "Guide the visitors towards the star.", "🌙 ⭐"),
    "easter": (
        "order",
        "Follow the news of the empty tomb.",
        "Visit the tomb|See the stone moved|Tell the disciples",
    ),
}
# The existing verse and story come from family_trails. These are play prompts.
STOPS = {
    "ark": [
        QUESTS["ark"],
        ("path", "Steer the ark through the waves.", "🌊 ⛵"),
        (
            "order",
            "Recall the signs of a fresh start.",
            "Bird released|Leaf returns|Rainbow",
        ),
    ],
    "exodus": [
        ("pairs", "Match three pairs from the wilderness.", "🐑 🔥 🐍"),
        QUESTS["exodus"],
        ("share", "Share out the daily gifts.", "🍞 💧"),
    ],
    "david": [
        ("pairs", "Round up the sheep and match the shepherd’s things.", "🐑 🪨 🎵"),
        QUESTS["david"],
        ("order", "Rebuild a friendship.", "Meet|Make a promise|Keep the promise"),
    ],
    "jesus": [
        ("pairs", "Match three pairs from the lake.", "⛵ 🐟 💧"),
        QUESTS["jesus"],
        ("path", "Steer through the storm.", "🌊 ⛵"),
    ],
    "christmas": [
        (
            "order",
            "Follow the good news.",
            "Angel visits Mary|Journey to Bethlehem|Baby is born",
        ),
        ("pairs", "Match what the shepherds saw.", "🐑 ⭐ 👼"),
        QUESTS["christmas"],
    ],
    "easter": [
        ("path", "Follow the road into Jerusalem.", "🌴 🫏"),
        ("share", "Share a meal at the table.", "🍞 🍇"),
        QUESTS["easter"],
    ],
    "paul": [
        ("pairs", "Match the travellers’ things.", "🩴 🎒 📜"),
        QUESTS["paul"],
        ("order", "Deliver a letter.", "Write|Send|Read aloud"),
    ],
    "jonah": [
        QUESTS["jonah"],
        ("quiet", "Take five quiet breaths with Jonah. Tap on gold.", "🐋"),
        (
            "order",
            "Recall what happened.",
            "Jonah warns the city|People turn back|God shows mercy",
        ),
    ],
    "esther": [
        ("pairs", "Match the palace treasures.", "👑 💍 📜"),
        ("path", "Find a path to the royal court.", "🏰 👑"),
        QUESTS["esther"],
    ],
    "daniel": [
        ("share", "Share food at the table.", "🥕 💧"),
        ("pairs", "Match pairs in Daniel’s room.", "🪟 📜 🪔"),
        QUESTS["daniel"],
    ],
    "joseph": [
        ("pairs", "Find matching dream symbols.", "🌾 ⭐ 🌙"),
        QUESTS["joseph"],
        ("path", "Bring the family together.", "🏜️ 🐪"),
    ],
    "joshua": [
        ("path", "Guide the people to the river.", "🏜️ 👣"),
        ("pairs", "Match three pairs of memorial stones.", "🪨 ⚪ 🟤"),
        QUESTS["joshua"],
    ],
    "ruth": [
        ("path", "Walk with Naomi.", "🌾 👣"),
        QUESTS["ruth"],
        ("share", "Share the harvest with your family.", "🌾 🍞"),
    ],
    "creation": [
        ("pairs", "Find the lights in the sky.", "⭐ 🌙 ☀️"),
        ("path", "Guide the fish through the sea.", "🌊 🐟"),
        QUESTS["creation"],
    ],
    "samaritan": [
        ("path", "Follow the road to Jericho.", "🪨 👣"),
        ("pairs", "Find supplies to help the traveller.", "🩹 🫙 🫏"),
        QUESTS["samaritan"],
    ],
}
FORBIDDEN = [
    "ark animals flood boat rain",
    "sea staff egypt water river",
    "giant stone sling king shepherd",
    "fish bread loaves baskets feed",
    "baby star manger gifts Bethlehem",
    "tomb stone risen cross garden",
    "ship storm sea island snake",
    "fish whale sea boat storm",
    "queen king feast crown palace",
    "lion den pray king window",
    "coat dreams brothers grain Egypt",
    "wall march trumpet city fall",
    "grain field Naomi family harvest",
    "light world day animals sky",
    "road donkey help inn hurt",
]


def start(r):
    n = len(r["levels"])
    pack = r["live_pack"]
    playlist = r["live_mode"]
    prev = r.get("live", {})
    count = n * (1 if playlist == "quicklive" else r["laps"])
    team = [int(i not in r["adults"]) for i in range(n)]
    order = list(range(n))
    rng.shuffle(order)
    if playlist == "rivals":
        # Alternate sides until one runs out, preserving equal turns for each player.
        groups = [[i for i in order if team[i] == side] for side in range(2)]
        order = [g[k] for k in range(n) for g in groups if k < len(g)]
    previous = prev.get("history", [])
    if previous and order[0] == previous[0]["captain"]:
        order = order[1:] + order[:1]
    z = {
        "id": secrets.token_hex(6),
        "mode": playlist,
        "n": n,
        "count": count,
        "order": order,
        "team": team,
        "scores": [0] * n,
        "missions": rng.sample(MISSIONS, n),
        "claimed": [],
        "history": [],
        "spent": {"0": [], "1": []},
        "trail": r["trail"] or rng.choice(list(QUESTS)),
        "round": 0,
        "phase": "intro",
        "week": pack["week"],
        "source": pack["source"],
        "last_open": previous[0]["kind"] if previous else None,
        "deck": rng.sample(range(18), 18),
        "series": prev.get("series", [0, 0]),
        "auto": r["auto_next"],
        "doors": rng.sample(["five", "reverse", "rush"], 3),
        "entries": {},
        "paused": 0,
        "end": 0,
    }
    if previous and z["deck"][0] == prev["deck"][0]:
        z["deck"].reverse()
    if (
        previous
        and playlist == "questlive"
        and not r["trail"]
        and z["trail"] == prev["trail"]
    ):
        z["trail"] = rng.choice([key for key in QUESTS if key != z["trail"]])
    r.update(live=z, phase="prepare")
    r["revision"] += 1


def totals(z):
    return [
        sum(v for i, v in enumerate(z["scores"]) if z["team"][i] == t) for t in (0, 1)
    ]


def direct(z, forced=None):
    history = z["history"]
    last = history[-3:]
    modes = [h["kind"] for h in history]
    games = DRAW if z["mode"] == "inklive" else FLOOR + DRAW
    fresh = [g for g in games if g not in modes[-min(len(games) - 1, 10) :]]
    if not history and z["last_open"] in fresh:
        fresh.remove(z["last_open"])
    if "quote" in fresh and not any(h.get("words") for h in history):
        fresh.remove("quote")
    if forced:
        return forced, "Final showdown"
    if z["mode"] == "questlive" and len(history) in (
        0,
        z["count"] // 3,
        2 * z["count"] // 3,
    ):
        return "quest", "Next story stop"
    if z["mode"] != "inklive":
        if (
            len(last) >= 2
            and all(not h["points"] for h in last[-2:])
            and "reverse" in fresh
        ):
            return "reverse", "Team rescue · everyone helps"
        if (
            len(last) == 3
            and all(h["points"] and h["seconds"] < 18 for h in last)
            and "rush" not in modes[-4:]
        ):
            return "rush", "Three fast wins · lightning round"
        if (
            len(last) >= 2
            and all(h["seconds"] > 35 for h in last[-2:])
            and "olympics" in fresh
        ):
            return "olympics", "Time to move"
        if not history:
            return (
                rng.choice(
                    [g for g in ("meld", "reverse", "olympics", "five") if g in fresh]
                ),
                "Warm up together",
            )
        if len(history) == 1 and modes[0] == "meld":
            return "quote", "Recognise that answer?"
        if len(history) >= 2 and not any(g in DRAW for g in modes[-2:]):
            fresh = [g for g in fresh if g in DRAW] or fresh
        elif modes[-1] in DRAW:
            fresh = [g for g in fresh if g in FLOOR] or fresh
    return rng.choice(fresh), "New challenge"


def deal(r, forced=None, swap=None):
    z = r["live"]
    i = len(z["history"])
    if i == z["count"] and not forced:
        z.update(phase="doors", end=0, entries={})
        return
    kind, reason = (swap, "Challenge swapped") if swap else direct(z, forced)
    n = z["n"]
    if i and i % n == 0 and not swap and not forced and z["mode"] != "rivals":
        z["order"] = z["order"][1:] + z["order"][:1]
    captain = z["order"][i % n] if not forced else z["scores"].index(min(z["scores"]))
    row = r["live_pack"]["rows"][z["deck"][i % 18]]
    topic = rng.choice(list(stage.CARDS))
    secret = row["who"] + " " + row["act"]
    if kind in ("spy", "forbidden"):
        secret = stage.CARDS[topic][0]
    if kind == "olympics":
        secret = row["prop"] + " " + row["place"]
    if kind == "bomb":
        secret = [
            "animals",
            "foods",
            "Bible characters",
            "things with wheels",
            "things in a kitchen",
        ][i % 5]
    if kind == "portrait":
        secret = r["family_names"][(captain + 1) % n]
    if kind == "build":
        secret = rng.choice(
            [
                "Two books with a cup bridge",
                "Three cushions in a pyramid",
                "A fork and two spoons making a face",
                "A tower of cups with a sock on top",
            ]
        )
    if forced and z["history"]:
        recalled = rng.choice(
            [h for h in z["history"] if h.get("art") or h.get("words")] or z["history"]
        )
        secret = recalled["answer"][:65]
        if recalled.get("words"):
            secret = rng.choice(list(recalled["words"].values()))
        z["callback"] = recalled["art"]
    words = [(int(s), v) for h in z["history"] for s, v in h.get("words", {}).items()]
    author, quote = rng.choice(words) if words else (0, "")
    side = z["team"][captain]
    bonus = z["mode"] == "rivals" and totals(z)[side] + 100 < totals(z)[1 - side]
    z.update(
        phase="brief",
        round=i,
        kind=kind,
        captain=captain,
        reason=reason,
        secret=secret,
        quote=quote,
        author=author,
        spy=rng.randrange(n),
        line=row["line"],
        prop=row["prop"],
        place=row["place"],
        twist=rng.choice(TWISTS) if i and rng.random() < 0.45 else "",
        taboo=FORBIDDEN[list(stage.CARDS).index(topic)],
        entries={},
        stake=3 if forced else 2 if bonus else 1,
        end=0,
        final=bool(forced),
        hint="",
        art="",
        powers=[],
        tick=secrets.token_hex(6),
    )
    if kind == "quest":
        step = sum(h["kind"] == "quest" for h in z["history"])
        z["stop"] = step
        z["secret"] = trails.TRAILS[z["trail"]][1][step][0]
    z.update(
        shown=[], original="", guess="", gallery=rng.sample(range(n), n), reactions={}
    )
    if (
        not forced
        and kind in DRAW
        and kind != "portrait"
        and r["levels"][captain] in ("little", "kids")
    ):
        z["secret"] = row["who"]


def ink(value):
    if not isinstance(value, str) or len(value) > 4900:
        return False
    try:
        lines = json.loads(value)
        return (
            isinstance(lines, list)
            and 0 < len(lines) <= 60
            and all(
                isinstance(line, list)
                and 3 <= len(line) <= 801
                and len(line) % 2 == 1
                and all(type(x) is int and 0 <= x <= 600 for x in line)
                and line[0] < 6
                for line in lines
            )
        )
    except (ValueError, RecursionError):
        return False


def submit(z, seat, value):
    key = str(seat)
    if (
        z["phase"] != "play"
        or z["paused"]
        or key in z["entries"]
        or type(seat) != int
        or seat not in range(z["n"])
    ):
        raise ValueError("That turn is closed.")
    kind = z["kind"]
    if kind == "mystery":
        ok = ink(value)
    elif kind in ("spy", "quote"):
        ok = type(value) is int and value in range(z["n"])
    elif kind == "meld":
        ok = (
            isinstance(value, str)
            and 0 < len(value.strip()) <= 32
            and value.isprintable()
        )
        if ok:
            value = value.strip()
    else:
        ok = value in ("cheer", "time", "guess")
    if not ok:
        raise ValueError("Try a shorter answer or drawing.")
    if kind == "spy" and not z["voting"]:
        raise ValueError("Give your clues first.")
    z["entries"][key] = value
    if kind not in ("spy", "quote", "mystery", "meld"):
        z["reactions"][key] = value
    if (
        value == "time"
        and kind not in ("meld", "mystery")
        and z["end"]
        and "save" not in z["powers"]
    ):
        z["end"] += 5
        z["powers"].append("save")


def finish(r, win):
    z = r["live"]
    kind = z["kind"]
    entries = z["entries"]
    answer = z["secret"]
    seats = [z["captain"]] if win else []
    if kind in ("spy", "quote"):
        idx = z["spy" if kind == "spy" else "author"]
        answer = r["family_names"][idx] + (
            " · " + answer if kind == "spy" else " · " + z["quote"]
        )
        seats = [
            int(k)
            for k, v in entries.items()
            if v == idx and not (kind == "spy" and int(k) == idx)
        ]
        if (
            kind == "spy"
            and entries
            and len(seats) * 2 < len(entries)
            and str(idx) in entries
        ):
            seats.append(idx)
    if kind == "meld":
        counts = Counter(v.casefold() for v in entries.values())
        seats = [int(k) for k, v in entries.items() if counts[v.casefold()] > 1]
        answer = " · ".join(dict.fromkeys(entries.values())) or "No matches"
    if kind == "mystery":
        seats = list(map(int, entries))
    if not win:
        seats = []
    for seat in set(seats):
        z["scores"][seat] += 100 * z["stake"]
    moment = dict(
        kind=kind,
        answer=answer,
        points=100 * z["stake"] * len(set(seats)),
        captain=z["captain"],
        seconds=max(0, int(time.time() - z["began"])),
        art=z["art"],
    )
    if kind == "telephone":
        moment.update(original=z["original"], guess=z["guess"])
    if kind == "mystery":
        moment["gallery"] = dict(entries)
    if kind == "meld" and win:
        moment["words"] = entries.copy()
    if z["stake"] == 2 and "Double down" not in z["powers"] and win:
        moment["comeback"] = True
    if kind == "mystery" and entries:
        moment["art"] = next(iter(entries.values()))
    z["history"].append(moment)
    z.update(
        phase="reveal",
        end=(
            time.time() + 4
            if z["auto"] and kind not in ("mystery", "meld", "telephone", "quest")
            else 0
        ),
    )


def powers(r):
    z = r["live"]
    used = z["spent"][str(z["team"][z["captain"]])]
    blocked = set(used)
    if z["final"]:
        blocked.add("Switch")
    if r["untimed"]:
        blocked.add("Extra time")
    if not z["twist"]:
        blocked.add("Shield")
    if z["kind"] not in DRAW:
        blocked.add("Swap artist")
    if z["kind"] not in DRAW + ["reverse", "build", "forbidden", "rush"]:
        blocked.add("Hint")
    if z["kind"] in ("meld", "quote", "mystery", "spy"):
        blocked.add("Double down")
    return [x for x in POWERS if x not in blocked]


def command(r, v):
    z = r["live"]
    phase = z["phase"]
    now = time.time()
    if not isinstance(v, dict):
        raise ValueError
    op = v.get("op")
    x = v.get("x")
    if op == "power" and phase == "brief" and x == "Switch" and z["final"]:
        raise ValueError("Finale locked.")
    if op == "pause" and phase in ("play", "reveal"):
        if z["paused"]:
            gap = now - z["paused"]
            if z["end"]:
                z["end"] += gap
            if phase == "play":
                z["began"] += gap
            z["paused"] = 0
        else:
            z["paused"] = now
    elif z["paused"]:
        raise ValueError("Resume first.")
    elif op == "next" and phase in ("intro", "reveal"):
        if phase == "reveal" and z["final"]:
            z.update(phase="awards", end=0)
            a, b = totals(z)
            if a != b:
                z["series"][int(b > a)] += 1
            r["phase"] = "finished"
        else:
            deal(r)
    elif op == "door" and phase == "doors" and type(x) == int and x in range(3):
        deal(r, z["doors"][x])
    elif op == "go" and phase == "brief":
        seconds = (
            rng.randint(16, 36)
            if z["kind"] == "bomb"
            else 20 if z["kind"] in ("portrait", "rush", "olympics") else 45
        )
        z.update(
            phase="play",
            voting=z["kind"] != "spy",
            began=now,
            end=(
                0
                if r["untimed"]
                else now + seconds + (15 if "Extra time" in z["powers"] else 0)
            ),
        )
    elif (
        op == "power"
        and phase == "brief"
        and z["mode"] == "rivals"
        and x in powers(r)
        and not z["powers"]
    ):
        spent = z["spent"][str(z["team"][z["captain"]])]
        spent.append(x)
        if x == "Switch" and not z["final"]:
            previous = z["kind"]
            deal(
                r,
                swap=rng.choice(
                    [g for g in DRAW + FLOOR if g not in (previous, "quote")]
                ),
            )

        elif x == "Shield":
            z["twist"] = ""
        elif x == "Double down":
            z["stake"] *= 2
        elif x == "Hint":
            z["hint"] = z["secret"].split()[-1][0].upper() + "…"
        z["powers"] = [x]
    elif op == "votes" and phase == "play" and z["kind"] == "spy" and not z["voting"]:
        z["voting"] = True
    elif (
        op == "telephone"
        and phase == "play"
        and z["kind"] == "telephone"
        and not z["original"]
        and z["art"]
        and isinstance(x, str)
        and x.isprintable()
        and 0 < len(x) <= 32
    ):
        z.update(original=z["art"], guess=x, art="")
    elif op == "enter" and phase == "play":
        submit(z, v.get("seat"), x)
    elif op == "ink" and phase == "play" and z["kind"] in DRAW and (x == "" or ink(x)):
        if z["kind"] == "five" and x and len(json.loads(x)) > 5:
            raise ValueError("Five lines only.")
        z["art"] = x
        return
    elif op == "score" and phase == "play" and type(x) == bool:
        if x and not z["voting"]:
            raise ValueError("Give clues before voting.")
        finish(r, x)
    elif op == "undo" and phase == "reveal":
        z.update(phase="play", scores=z["before"][:], end=0, shown=[])
        z["history"].pop()
    elif op == "doors" and phase == "reveal" and not z["final"]:
        z["count"] = len(z["history"])
        deal(r)
    elif (
        op == "artist"
        and phase == "reveal"
        and z["kind"] == "mystery"
        and type(x) == int
        and str(x) in z["entries"]
        and x not in z["shown"]
    ):
        z["shown"].append(x)
    elif (
        op == "claim"
        and phase == "awards"
        and type(x) == int
        and x in range(z["n"])
        and x not in z["claimed"]
    ):
        z["claimed"].append(x)
    elif op == "again" and phase == "awards":
        return start(r)
    else:
        raise ValueError("This turn has changed.")
    if op == "go":
        z["before"] = z["scores"][:]
    r["revision"] += 1


def view(r, host=False, seat=None):
    z = r["live"]
    phase = z["phase"]
    d = {
        k: z[k]
        for k in (
            "id",
            "mode",
            "round",
            "count",
            "phase",
            "team",
            "scores",
            "trail",
            "week",
            "source",
            "paused",
            "end",
            "series",
            "claimed",
        )
    }
    d.update(
        names=r["family_names"],
        avatars=r["avatars"],
        fun=r["fun"],
        devices=r["devices"],
        single=r["single"],
        totals=totals(z),
    )
    if phase == "intro":
        row = r["live_pack"]["rows"][0]
        d["weekly"] = (
            "Mime "
            + row["who"]
            + " "
            + row["act"]
            + " "
            + row["place"]
            + ". Can the others guess?"
        )
    if seat is not None:
        d.update(
            seat=seat, mission=z["missions"][seat], submitted=str(seat) in z["entries"]
        )
    if host or phase == "awards":
        d["missions"] = z["missions"]
    if phase == "awards":
        d["history"] = z["history"]
    if phase not in ("brief", "play", "reveal"):
        return d
    d.update(
        {
            k: z[k]
            for k in (
                "kind",
                "captain",
                "reason",
                "line",
                "prop",
                "place",
                "twist",
                "stake",
                "final",
                "hint",
                "powers",
                "tick",
            )
        }
    )
    d.update(title=TITLES[z["kind"]], cast=list(map(int, z["entries"])))
    if host:
        d["available"] = powers(r)
    if z["kind"] == "quote":
        d["quote"] = z["quote"]
    if z["kind"] == "quest":
        beat = trails.TRAILS[z["trail"]][1][z["stop"]]
        d["stop"] = z["stop"] + 1
        d.update(quest=STOPS[z["trail"]][z["stop"]], verse=beat[1], story=beat[2])
    if phase == "play":
        d.update(voting=z["voting"], reactions=z["reactions"])
        if host:
            d.update(
                secret=z["secret"] if not z["guess"] else "",
                spy=z["spy"],
                taboo=z["taboo"],
                guess=z["guess"],
            )
        if z["kind"] == "spy" and seat is not None:
            d["identity"] = (
                "Blend in! You are the impostor." if seat == z["spy"] else z["secret"]
            )
        if z["kind"] == "mystery":
            d["subject"] = z["secret"]
        if z["kind"] in DRAW and z["kind"] != "mystery":
            d["art"] = z["art"]
    if phase == "reveal":
        if z["final"]:
            d["callback"] = z.get("callback", "")
        d.update(
            shown=z["shown"],
            moment=z["history"][-1],
            entries=z["entries"],
            gallery=z["gallery"],
        )
    return d
