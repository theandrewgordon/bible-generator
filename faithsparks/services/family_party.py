"""Cooperative games. Keep the deal and all replacement cards on the server."""

import random
from functools import lru_cache

from . import family_adventure as adventure
from . import family_journey as journey
from . import family_stage as stage
from . import family_trails as trails
from . import family_voyage as voyage
from .game_content import CONTENT_PATH, canonical_answer, load_family_game_content

LEVELS = ("little", "kids", "family", "expert")
GOALS = {"gentle": 45, "classic": 60, "stretch": 85}
MODES = ("act", "draw", "clue", "guess")
ALIASES = {
    "Donkey": "Burro",
    "Cup": "Mug",
    "Pitcher": "Jug",
    "Bucket": "Pail",
    "Rabbit": "Bunny",
    "Boat": "Rowboat",
    "Staff": "Walking stick",
    "Bread": "Loaf",
    "Baby": "Infant",
    "Letter": "Mail",
    "Gift": "Present",
    "Lamp": "Oil light",
    "Hug": "Embrace",
    "Road": "Path",
    "Coat": "Jacket",
    "Oar": "Paddle",
    "Neighbor": "Neighbour",
    "The lost sheep": "Missing sheep",
    "The Prodigal Son": "The lost son",
    "Jonah and the big fish": "Jonah and the whale",
    "Feeding the five thousand": "Loaves and fishes",
    "The Good Samaritan": "Helpful Samaritan",
    "Moses parting the sea": "Parting the Red Sea",
    "Jesus calming the storm": "Jesus stills the storm",
    "The empty tomb": "Resurrection morning",
    "Pentecost": "Coming of the Holy Spirit",
}


@lru_cache(maxsize=1)
def pictures():
    deck = []
    for line in (
        CONTENT_PATH.with_name("family_picture_cards.txt")
        .read_text(encoding="utf8")
        .splitlines()
    ):
        if line.startswith("#") or not line:
            continue
        if line.startswith("@"):
            theme = line[1:]
            continue
        answer, motion, detail, last, banned = line.split("|")
        simple = len(answer.split()) == 1 and len(answer) <= 8
        deck.append(
            {
                "id": "picture-" + canonical_answer(answer).replace(" ", "-"),
                "answer": answer,
                "category_label": theme,
                "difficulty": "easy" if simple else "medium",
                "instructions": {
                    "act": f"Without words, {motion}.",
                    "draw": f"Sketch {detail}.",
                    "clue": f"Describe it without naming it. Think of how you could {motion}.",
                    "guess": "Agree on an answer before checking.",
                },
                "progressive_clues": [
                    theme,
                    "Imagine this shape: " + detail + ".",
                    "Try this motion: " + motion + ".",
                    last + ".",
                ],
                "forbidden_words": banned.split(),
            }
        )
    return deck


def candidates(free):
    data = load_family_game_content()
    allowed = set(data["free_sampler_ids"])
    for p in data["records"]:
        if p["status"] == "published" and (not free or p["id"] in allowed):
            yield p
    for i, p in enumerate(pictures()):
        if not free or i % 10 < 3 or p["category_label"].startswith("Story play"):
            yield p


def activity_level(p, mode):
    difficulty = p["difficulty"]
    if mode == "clue" and len(p["forbidden_words"]) >= 5 and difficulty == "easy":
        difficulty = "medium"
    if mode == "draw" and len(p["answer"].split()) > 4 and difficulty == "easy":
        difficulty = "medium"
    if mode == "guess" and p.get("familiarity") == "discovery":
        difficulty = "hard"
    return difficulty


def card_for(p, mode, slot, level):
    answer = p["answer"]
    difficulty = activity_level(p, mode)
    hint = ""
    if level in {"little", "kids"}:
        hint = {
            "act": "Try the biggest movement first. Ask your buddy to play the other part.",
            "draw": "Start with one big shape. Add one tiny detail at a time.",
            "clue": "Start with where it happens or what it does.",
            "guess": "Ask everyone for one idea before you check.",
        }[mode]
    return {
        "id": f"{p['id']}-{slot}",
        "prompt_id": p["id"],
        "mode": mode,
        "answer": answer,
        "theme": p["category_label"],
        "difficulty": difficulty,
        "book": p.get("book", ""),
        "reference": p.get("reference", ""),
        "instruction": p["instructions"][mode],
        "hint": hint,
        "aliases": p.get("answer_aliases")
        or ([ALIASES[answer]] if answer in ALIASES else []),
        "forbidden_words": p["forbidden_words"][
            : {"little": 1, "kids": 2}.get(level, 10)
        ]
        if mode == "clue"
        else [],
        "clues": p["progressive_clues"] if mode == "guess" else [],
        "choices": [],
    }


def deal(room, recent, hidden=()):
    if room.get("rounds"):
        last = [c["prompt_id"] for c in room["rounds"]]
        room["history"] = (room.get("history", []) + [last])[-5:]
    previous = room.get("history", [])
    age = {pid: len(previous) - i for i, game in enumerate(previous) for pid in game}
    levels = room["levels"]
    size = len(levels)
    count = room["laps"] * size
    rng = random.Random(f"{room['code']}-{room.get('completion_number', 0)}")
    deck = [p for p in candidates(room["free_sampler"]) if p["id"] not in hidden]
    rng.shuffle(deck)
    modes = list(MODES)
    rng.shuffle(modes)
    plan = (
        voyage.schedule(room, rng, modes)
        if room.get("voyage")
        else adventure.schedule(rng, size, room["laps"], modes)
    )
    if room.get("studio"):
        plan = ["draw"] * count + ["guess"]
    seen = set()
    used_stories = set()

    def pick(i, spare=False):
        beat = trails.chapter(room, i)
        mode = plan[i]
        level = levels[i % size] if i < count else min(levels, key=LEVELS.index)

        def rank(p):
            picture = p["id"].startswith("picture-")
            difficulty = activity_level(p, mode)
            easy = difficulty == "easy"
            linked = p["answer"] in adventure.links()
            priority = {
                "little": 0
                if picture and linked and easy
                else 1
                if picture and linked
                else 2
                if picture
                else 4,
                "kids": 0
                if easy and (linked or (not picture and p.get("reference")))
                else 1
                if picture
                else 3,
                "family": 0
                if not picture and difficulty != "hard"
                else 1
                if picture
                else 2,
                "expert": 0
                if not picture and difficulty == "hard"
                else 1
                if not picture and not easy
                else 2,
            }[level]
            return (
                mode == "guess" and not spare and p["answer"] not in trails.ART,
                bool(beat) and p["answer"] not in beat["words"],
                bool(previous) and i == count and p["id"] == previous[-1][-1],
                p["answer"] in room.get("club_recent", ()),
                p["id"] in age,
                -age.get(p["id"], 0),
                priority,
                p["id"] in recent,
                p.get("story_group", p["id"]) in used_stories,
            )

        options = [
            p
            for p in deck
            if mode in p["instructions"] and canonical_answer(p["answer"]) not in seen
        ]
        if not options:
            raise ValueError("Not enough different cards. Try a shorter game.")
        p = min(options, key=rank)
        seen.add(canonical_answer(p["answer"]))
        used_stories.add(p.get("story_group", p["id"]))
        card = card_for(p, mode, i, level)
        if trails.connect(card, beat, level):
            return card
        if p["id"].startswith("picture-") and p["answer"] in adventure.links():
            card["reference"], card["book"], card["story"] = adventure.links()[
                p["answer"]
            ]
            if level in ("little", "kids"):
                card["instruction"] += " " + card["story"]
        return card

    # Reserve illustrated clues before other activities can consume their props.
    order = sorted(range(count + 1), key=lambda i: (i != count, plan[i] != "guess"))
    selected = {i: pick(i) for i in order}
    rounds = [selected[i] for i in range(count + 1)]
    reserves = [pick(i, True) for i in range(count)]
    specials = {
        "act": ["orchestra", "sculpture"],
        "guess": ["memory", "lineup"],
    }
    for choices in specials.values():
        rng.shuffle(choices)
    # Prioritize one group activity per mode before individual twists.
    specials["draw"] = ["speed", "relay"]
    specials["clue"] = ["single", "story"]
    # Alternate which seats get a surprise on the next lap.
    for i in range(count):
        if (i % size + i // size) % 2 == 0:
            continue
        mode = plan[i]
        special = specials[mode].pop() if specials[mode] else "double"
        if levels[i % size] == "little" and special in ("speed", "reverse", "single"):
            special = "relay" if mode == "draw" else "story"
        rounds[i]["special"] = special
    rounds[-1]["special"] = "finale"
    room.update(
        rounds=rounds,
        reserves=reserves,
        round_count=count + 1,
        swapped=[],
        streak=0,
        kindness=False,
        family_goal=round(count * GOALS[room["target"]] / 25) * 25,
    )

    twists = ["finish", "trio", "mystery", "blind", "line"]
    if room.get("single"):
        twists.remove("blind")
    rng.shuffle(twists)
    for i, c in enumerate(rounds):
        if i and c["mode"] == "draw" and c.get("special") != "relay":
            c["special"] = (
                rng.choice(["finish", "trio", "mystery"])
                if levels[i % size] == "little"
                else (twists.pop() if twists else "trio")
            )
    if room.get("festival"):
        adventure.groups(room, rng)
    if room.get("journey"):
        journey.deal(room, rng)
        if room.get("stage"):
            stage.deal(room, rng)
    adventure.reset(room)


def prepare(room):
    i = room["round_index"]
    if room.get("journey"):
        room.update(easy=False, round_step=0)
        if room.get("voyage"):
            voyage.reset(room)
            room["buddy"] = (
                i < len(room["rounds"]) - 1
                and room["partners"][i % len(room["levels"])] >= 0
            )
    card = room["rounds"][i]
    special = card.get("special")
    room.update(
        risk=False, free_hint=False, helper_open=False, advance_at=None, undo_until=None
    )
    if special == "duo":
        room["buddy"] = True
    if special == "finale":
        gap = (
            room["family_goal"]
            - 25 * int(room["kindness"])
            - sum(r["points"] for r in room["round_results"])
        )
        if 0 < gap <= 200:
            card["special"] = "rescue"
    room["timer_seconds"] = 20 if special == "speed" else room["normal_time"]
    if room.get("voyage") and special == "telephone":
        room["timer_seconds"] = max(room["timer_seconds"], 20 * len(room["levels"]))
    if special == "relay":
        room["timer_seconds"] = max(
            room["timer_seconds"], 8 * (len(room["levels"]) - 1)
        )

    trails.pace(room)
    if room.get("journey") and i < len(room["reserves"]):
        level = room["levels"][i % len(room["levels"])]
        if level == "little":
            room["timer_seconds"] = max(75, room["timer_seconds"])
        elif level == "kids":
            room["timer_seconds"] = max(55, room["timer_seconds"])
    if room.get("festival"):
        room["rescue_turn"] = (
            i < len(room["reserves"])
            and i >= 2
            and all(r["outcome"] != "correct" for r in room["round_results"][-2:])
        )
        if i == len(room["reserves"]):
            room["timer_seconds"] = 45
            room.update(challenge_step=0, stars=0)
        if room.get("untimed"):
            room["pace_note"] = "Play at your own pace"
        if room.get("stage"):
            stage.prepare(room)


def swap(room):
    i = room["round_index"]
    seat = i % len(room["levels"])
    if i >= len(room["reserves"]) or seat in room["swapped"]:
        raise ValueError("No swap left this turn.")
    card = room["rounds"][i]
    room["swapped"].append(seat)
    room["rounds"][i] = {**room["reserves"][i], "special": card.get("special")}
    if room.get("journey"):
        for key in ("cast", "circle"):
            if key in card:
                room["rounds"][i][key] = card[key]
    room["card_open"] = False


def points(room):
    if room.get("fun"):
        return 0
    card = room["rounds"][room["round_index"]]
    special = card.get("special")
    if room.get("festival") and special in ("finale", "rescue"):
        return 200 + room.get("stars", 0) * 25
    if room.get("untimed") or room.get("easy"):
        return 150 if room.get("rescue_turn") else 100
    if special == "rescue":
        return 200
    base = (
        max(
            25,
            100
            - 25
            * max(0, room.get("clue_index", 0) - int(room.get("free_hint", False))),
        )
        if card["mode"] == "guess"
        else 100
    )
    if room.get("marks"):
        if special == "finale":
            return 200
        return (
            (base + (10 if room["streak"] >= 2 else 0)) * (2 if room.get("risk") else 1)
            + (25 if special == "double" else 0)
            + (50 if room.get("rescue_turn") else 0)
        )
    if special in ("double", "finale"):
        base *= 2
    if room["streak"] >= 2:
        base = base * 5 // 4
    return base


def public(room):
    i = room["round_index"]
    n = len(room["levels"])
    last = len(room["rounds"]) - 1
    return {
        **(adventure.public(room) if room.get("marks") else {}),
        "special": room["rounds"][i].get("special"),
        "assist": room["rounds"][i].get("hint", "")
        if room["rounds"][i]["mode"] == "guess"
        else "",
        "streak": room["streak"],
        "can_swap": i < last and i % n not in room["swapped"],
        "kindness": room["kindness"],
        "finale": i == last,
        "lap": min(i // n + 1, room["laps"]),
        "laps": room["laps"],
        "next_finale": i == last - 1,
        "halfway": i == last // 2,
    }


def adjust(room, level, change_mode=False):
    """Re-deal only the current seat's unseen turns in the existing modes."""
    i = room["round_index"]
    n = len(room["levels"])
    if i >= len(room["reserves"]):
        raise ValueError("The finale is shared.")
    seen = {canonical_answer(c["answer"]) for c in room["rounds"] + room["reserves"]}
    deck = [
        p
        for p in candidates(room["free_sampler"])
        if canonical_answer(p["answer"]) not in seen
    ]
    rng = random.Random(f"{room['code']}-{i}-{level}")
    rng.shuffle(deck)
    changes = []
    alternate = None
    if change_mode and room.get("studio"):
        raise ValueError("This is a drawing night.")
    if change_mode:
        used = {c["mode"] for c in room["rounds"][i % n : -1 : n]}
        alternate = next(m for m in MODES if m not in used)
    for slot in range(i, len(room["reserves"]), n):
        if change_mode and slot != i:
            break
        for source in ("rounds", "reserves"):
            old = room[source][slot]
            mode = alternate or old["mode"]
            choices = [
                p
                for p in deck
                if mode in p["instructions"]
                and canonical_answer(p["answer"]) not in seen
            ]
            if not choices:
                raise ValueError("No more cards at this level.")

            def rank(p, mode=mode):
                picture = p["id"].startswith("picture-")
                if level == "little":
                    return (not picture, p["answer"] not in adventure.links())
                return (
                    activity_level(p, mode)
                    != {"kids": "easy", "family": "medium", "expert": "hard"}[level],
                    picture,
                )

            beat = trails.chapter(room, slot)
            if room.get("festival") and beat:
                themed = [p for p in choices if p["answer"] in beat["words"]]
                choices = themed or choices
            p = min(choices, key=rank)
            seen.add(canonical_answer(p["answer"]))
            new = card_for(p, mode, slot, level)
            if (
                not trails.connect(new, trails.chapter(room, slot), level)
                and p["answer"] in adventure.links()
            ):
                new["reference"], new["book"], new["story"] = adventure.links()[
                    p["answer"]
                ]
            new["special"] = None if change_mode else old.get("special")
            if level == "little" and new["special"] in ("speed", "single"):
                new["special"] = "relay" if mode == "draw" else "story"
            for key in ("cast", "circle"):
                if key in old:
                    new[key] = old[key]
            if (
                room.get("voyage")
                and change_mode
                and new.get("circle") in ("memory", "lineup")
            ):
                new["circle"] = "freeze"
            changes.append((source, slot, new))
    for source, slot, new in changes:
        room[source][slot] = new
    room["levels"][i % n] = level
    room["card_open"] = False
    room["buddy"] = False
    room["clue_index"] = 0
    prepare(room)
