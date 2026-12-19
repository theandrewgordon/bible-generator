"""Cooperative games. Keep the deal and all replacement cards on the server."""

import random
from functools import lru_cache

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
        if not free or i % 10 < 3:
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
    levels = room["levels"]
    size = len(levels)
    count = room["laps"] * size
    rng = random.Random(f"{room['code']}-{room.get('completion_number', 0)}")
    deck = [p for p in candidates(room["free_sampler"]) if p["id"] not in hidden]
    rng.shuffle(deck)
    modes = list(MODES)
    rng.shuffle(modes)
    # Shift activities between laps and avoid repeats at the six-seat boundary.
    shift = -1 if size == 6 else 1
    plan = [modes[(i % size + shift * (i // size)) % 4] for i in range(count)] + [
        "guess"
    ]
    if plan[-2] == "guess":
        plan = [modes[(modes.index(m) + 1) % 4] for m in plan[:-1]] + ["guess"]
    seen = set()
    used_stories = set()

    def pick(i):
        mode = plan[i]
        level = levels[i % size] if i < count else min(levels, key=LEVELS.index)

        def rank(p):
            picture = p["id"].startswith("picture-")
            difficulty = activity_level(p, mode)
            easy = difficulty == "easy"
            priority = {
                "little": 0 if picture and easy else 1 if picture else 2 if easy else 4,
                "kids": 0 if easy and not picture else 1 if picture else 3,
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
        return card_for(p, mode, i, level)

    rounds = [pick(i) for i in range(count + 1)]
    reserves = [pick(i) for i in range(count)]
    specials = {
        "act": ["duo", "freeze"],
        "draw": ["reverse", "speed"],
        "clue": ["single"],
        "guess": ["double"],
    }
    for choices in specials.values():
        rng.shuffle(choices)
    # Alternate which seats get a surprise on the next lap.
    for i in range(count):
        if (i % size + i // size) % 2 == 0:
            continue
        mode = plan[i]
        special = specials[mode].pop() if specials[mode] else "double"
        if levels[i % size] == "little" and special in ("speed", "reverse", "single"):
            special = "double"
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


def prepare(room):
    i = room["round_index"]
    card = room["rounds"][i]
    special = card.get("special")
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


def swap(room):
    i = room["round_index"]
    seat = i % len(room["levels"])
    if i >= len(room["reserves"]) or seat in room["swapped"]:
        raise ValueError("No swap left this turn.")
    card = room["rounds"][i]
    room["swapped"].append(seat)
    room["rounds"][i] = {**room["reserves"][i], "special": card.get("special")}
    room["card_open"] = False


def points(room):
    card = room["rounds"][room["round_index"]]
    special = card.get("special")
    if special == "rescue":
        return 200
    base = (
        max(25, 100 - 25 * room.get("clue_index", 0))
        if card["mode"] == "guess"
        else 100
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
