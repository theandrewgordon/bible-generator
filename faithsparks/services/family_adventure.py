"""Family adventure rules shared by the dealer, controller and display."""

import secrets
from collections import Counter
from functools import lru_cache
from itertools import permutations

from . import family_journey as journey
from . import family_trails as trails
from .game_content import load_family_game_content

AVATARS = ("lion", "owl", "fox", "turtle", "penguin", "bear", "rabbit", "panda")
POWERS = ("time", "hint", "risk", "retry", "help")
# Each picture keeps its simple answer. Story context appears only on reveal.
SCENES = {
    "noah-ark": (
        "Noah built the ark. After the flood, God gave a rainbow as a sign of his promise.",
        "Rainbow Rain Boat Dove",
    ),
    "daniel-lions": ("Daniel kept praying. God shut the lions’ mouths.", "Lion"),
    "feeding-5000": (
        "A boy shared his lunch. Jesus fed a crowd and there were leftovers.",
        "Bread Basket Fish",
    ),
    "calming-storm": (
        "Jesus spoke and the wind and waves grew calm.",
        "Wind Ocean Lightning",
    ),
    "lost-sheep": (
        "The shepherd searched until he found the missing sheep.",
        "Shepherd Sheep",
    ),
    "draw-creation": (
        "God filled the sky with lights and the earth with living things.",
        "Sun Moon Stars Grass Deer Eagle Rabbit Cow Goat Pig Horse Owl Butterfly Fox Wolf Bear Frog Ant Dog Mouse Leopard Hen Whale Flower Cloud Sparrow",
    ),
    "wise-builder": (
        "Jesus compared putting his words into practice to building on rock.",
        "Rock Builder",
    ),
    "draw-sower": (
        "In Jesus’ story, seed that landed in good soil grew into a crop.",
        "Seed Farmer Roots Thorns",
    ),
    "draw-garden-eden": (
        "God gave the first people a garden to look after.",
        "Garden Tree Fruit Leaf Snake River",
    ),
    "david-goliath": (
        "David went out to meet Goliath with a sling and stones.",
        "Soldier Helmet Shield",
    ),
    "draw-bethlehem": (
        "Shepherds came to see the baby lying in a manger.",
        "Baby Family",
    ),
    "good-samaritan": (
        "A traveler stopped to care for someone who was hurt. Jesus called that being a neighbor.",
        "Donkey Bandage Neighbor Helping",
    ),
    "draw-washing-feet": (
        "Jesus wrapped a towel around himself and washed his friends’ feet.",
        "Towel Water",
    ),
    "draw-last-supper": (
        "Jesus shared a meal with his friends and asked them to remember him.",
        "Cup Table",
    ),
    "draw-star": ("Visitors followed a star and brought gifts for Jesus.", "Gift King"),
    "draw-mount-sinai": ("Moses climbed Mount Sinai to meet with God.", "Mountain"),
    "draw-wedding-cana": ("At a wedding in Cana, Jesus turned water into wine.", "Jar"),
    "elijah-ravens": ("God sent ravens to bring Elijah food by a brook.", "Raven"),
    "draw-light-world": (
        "Jesus said to let our light shine so people can see good works.",
        "Lamp",
    ),
    "prodigal-son": (
        "A father ran to welcome home his returning son.",
        "Hug Welcoming Feast",
    ),
    "jericho": (
        "The people marched around Jericho before its walls fell.",
        "Wall Trumpet",
    ),
    "peter-fishing": ("Jesus invited fishermen to follow him.", "Fisherman"),
    "esther-brave": (
        "Esther bravely went before the king to help her people.",
        "Queen",
    ),
    "paul-letters": (
        "Paul wrote to encourage his friends even while he was a prisoner.",
        "Letter",
    ),
}


@lru_cache(maxsize=1)
def links():
    records = {p["id"]: p for p in load_family_game_content()["records"]}
    return {
        word: (records[key]["reference"], records[key]["book"], line)
        for key, (line, words) in SCENES.items()
        for word in words.split()
    }


def schedule(rng, size, laps, modes):
    """Search short balanced laps, preferring variety at surprise seats."""
    choices = list(permutations(modes))

    def candidate():
        plan = []
        for lap in range(laps):
            legal = [
                p
                for p in choices
                if all(p[i] not in plan[i::size] for i in range(4))
                and (not plan or p[0] != plan[-1])
            ]
            if not legal:
                return []
            p = rng.choice(legal)
            plan.extend(p)
            for seat in range(4, size):
                extra = [
                    m for m in modes if m != plan[-1] and m not in plan[seat::size]
                ]
                if not extra:
                    return []
                plan.append(rng.choice(extra))
        return plan

    def quality(plan):
        if not plan or plan[-1] == "guess":
            return (-1,)
        specials = {m for i, m in enumerate(plan) if (i % size + i // size) % 2}
        return (
            plan[4:] != plan[:-4],
            len(specials),
            -max(Counter(plan).values()),
            sum(a != b for a, b in zip(plan, plan[4:])),
        )

    best = max((candidate() for _ in range(36)), key=quality)
    if not best or best[-1] == "guess":
        # A nonrepeating cyclic deal is always available for three laps.
        shift = -1 if size == 6 else 1
        best = [modes[(i % size + shift * (i // size)) % 4] for i in range(size * laps)]
        if best[-1] == "guess":
            best = [
                "act" if m == "guess" else "guess" if m == "act" else m for m in best
            ]
    return best + ["guess"]


def reset(room):
    n = len(room["rounds"]) - 1
    # A strong first lap earns progress. Gold always requires a solved finale.
    factor = {"gentle": 0.85, "classic": 1, "stretch": 1.1}[room["target"]]
    if room.get("festival") and room["target"] == "classic":
        factor -= (
            0.12
            * sum(level in ("little", "kids") for level in room["levels"])
            / len(room["levels"])
        )
    marks = [
        round((n * rate + extra) * factor / 25) * 25
        for rate, extra in [(45, 0), (75, 75), (95, 150)]
    ]
    room.update(
        marks=marks,
        family_goal=marks[1],
        spent=[],
        revision=0,
        auto_next=room.get("auto_next", True),
    )
    room.pop("advance_at", None)
    room.pop("undo_until", None)


def medal(room, score):
    bronze, silver, gold = room["marks"]
    results = room["round_results"]
    won = len(results) == len(room["rounds"]) and results[-1]["outcome"] == "correct"
    return (
        3
        if score >= gold and won
        else 2
        if score >= silver
        else 1
        if score >= bronze
        else 0
    )


def public(room):
    i = room["round_index"]
    score = sum(r["points"] for r in room["round_results"]) + 25 * int(room["kindness"])
    return {
        **trails.scene(room),
        **(festival_state(room) if room.get("festival") else {}),
        "single": room.get("single", False),
        "marks": room["marks"],
        "medal": medal(room, score),
        "avatars": room.get("avatars", list(AVATARS[: len(room["levels"])])),
        "spent": room["spent"],
        "auto": room["auto_next"],
        "advance": room.get("advance_at"),
        "undo": room.get("undo_until"),
        "risk": room.get("risk", False),
        "free_hint": room.get("free_hint", False),
        "retry": i < len(room["reserves"])
        and i % len(room["levels"]) not in room["swapped"],
    }


def reveal(room, result, now):
    result["story"] = room["rounds"][room["round_index"]].get("story", "")
    if room.get("stage"):
        play = room["plays"].get(str(room["round_index"]))
        if play:
            play["start"] = now
    room["undo_until"] = now + 12
    room["advance_at"] = now + 5 if room["auto_next"] else None
    if room.get("journey") and (
        list(journey.tasks(room)) or room["round_index"] == len(room["rounds"]) - 1
    ):
        room["advance_at"] = None


def correct_result(room):
    """Replace a verdict after reveal without reopening an exposed card."""
    r = room["round_results"][-1]
    player = room["players"].get(r["player_id"])
    if not player:
        raise ValueError("Pair your controller first.")
    correct = r["outcome"] != "correct"
    player["score"] -= r["points"]
    room["streak"] = room["before_streak"]
    from .family_party import points

    award = points(room) if correct else support(room)
    player["score"] += award
    r.update(
        points=award,
        outcome="correct" if correct else "pass",
        score_reason=f"Corrected · +{award}",
    )
    room.update(
        streak=room["streak"] + 1 if correct else 0,
        last_result=r,
        advance_at=None,
        undo_until=None,
    )


def control(room, action, value, now):
    phase = room["phase"]
    i = room["round_index"]
    card = room["rounds"][i]
    if (
        action == "stage"
        and room.get("festival")
        and phase == "prepare"
        and i == len(room["rounds"]) - 1
        and room["challenge_step"] < 3
    ):
        if room.get("journey"):
            return journey.finale(room, value)
        step = room["challenge_step"]
        if value != "skip":
            if step == 2:
                if value != [
                    room["round_results"][j]["answer"]
                    for j in (0, len(room["round_results"]) // 2, -1)
                ]:
                    raise ValueError("Try again, starting with the earliest card.")
            elif value != "done":
                raise ValueError("Choose done or skip.")
            room["stars"] += 1
        room["challenge_step"] += 1
    elif action == "adaptive" and type(value) is bool:
        room["adaptive"] = value
    elif (
        action == "twist"
        and phase == "prepare"
        and not room.get("card_open")
        and not room.get("risk")
        and card["mode"] == "draw"
        and isinstance(value, str)
        and (
            value in trails.TWISTS
            or (room.get("stage") and value == "sprint")
            or (room.get("voyage") and value == "mural")
            or (room.get("journey") and value in journey.STUDIO)
        )
        and not (room.get("single") and value == "blind")
    ):
        from .family_party import prepare

        card["special"] = None if value == "classic" else value
        prepare(room)
    elif action == "hold" and phase == "reveal":
        room["advance_at"] = None
    elif action == "auto" and type(value) is bool:
        room["auto_next"] = value
        if phase == "reveal" and not (room.get("journey") and journey.prompt(room)):
            room["advance_at"] = now + 5 if value else None
    elif action == "undo" and phase == "reveal" and now < (room.get("undo_until") or 0):
        correct_result(room)
    elif action == "power" and value in POWERS and value not in room["spent"]:
        if room.get("festival") and phase == "round" and room["round_started_at"] > now:
            raise ValueError("Wait for the countdown.")
        if room.get("fun") and value == "risk":
            raise ValueError("Just for fun has no score.")
        if room.get("untimed") and value in ("time", "risk", "hint"):
            raise ValueError("Play at your own pace.")
        live = phase == "round" and (
            room.get("untimed") or room.get("round_deadline", 0) > now
        )
        if value == "time" and live:
            room["round_deadline"] += 20
            room["timer_seconds"] += 20
        elif (
            value == "hint"
            and live
            and card["mode"] == "guess"
            and not room.get("judge_answer_revealed")
            and room["clue_index"] + 1 < len(card["clues"])
        ):
            room["clue_index"] += 1
            room["free_hint"] = True
        elif (
            value == "risk"
            and phase == "prepare"
            and not room.get("card_open")
            and i < len(room["reserves"])
        ):
            room["risk"] = True
            room["timer_seconds"] = max(10, room["timer_seconds"] // 2)
        elif (
            value == "help"
            and live
            and card["mode"] != "guess"
            and not room.get("buddy")
        ):
            room["buddy"] = True
            room["helper_open"] = True
        elif (
            value == "retry"
            and phase == "reveal"
            and public(room)["retry"]
            and room["last_result"]["outcome"] != "correct"
        ):
            previous = room["round_results"].pop()
            room["players"][previous["player_id"]]["score"] -= previous["points"]
            room["streak"] = room["before_streak"]
            room.pop("last_result", None)
        else:
            raise ValueError("Choose an available power.")
        room["spent"].append(value)
    elif action == "hide-helper" and phase == "round":
        room["helper_open"] = False
    else:
        raise ValueError("That control has expired.")


def recap(room):
    """Use scored turns only, including corrected verdicts and early finishes."""
    results = room["round_results"]
    streak = longest = solved = 0
    for item in results:
        correct = item["outcome"] == "correct"
        solved += int(correct)
        streak = streak + 1 if correct else 0
        longest = max(longest, streak)
    finale = len(results) == len(room["rounds"])
    regular = results[:-1] if finale else results
    highlight = max(regular, key=lambda item: item["points"], default=None)
    return {
        "solved": solved,
        "played": len(results),
        "longest": longest,
        "finale": finale and results[-1]["outcome"] == "correct",
        "highlight": {
            k: highlight[k] for k in ("answer", "mode", "points", "round_index")
        }
        if highlight
        else None,
        "reference": next(
            (r["reference"] for r in reversed(results) if r.get("reference")), ""
        ),
    }


def groups(room, rng):
    """Keep a cooperative task in every three-turn window."""
    cards = room["rounds"][:-1]
    variants = {
        "draw": ["relay", "finish"],
        "clue": ["chain", "story"],
        "act": ["sculpture", "orchestra", "director"],
        "guess": ["memory", "lineup", "vote"],
    }
    gap = 0
    for i, c in enumerate(cards):
        mode = c["mode"]
        if room.get("studio"):
            c["special"] = ("doodle", "relay", "trio", "finish", "line", "mystery")[
                i % 6
            ]
        if c.get("special") not in variants[mode]:
            gap += 1
            if gap < 3:
                continue
            c["special"] = rng.choice(variants[mode])
        gap = 0
    room["puzzle_order"] = rng.choice(list(permutations(range(3)))[1:])
    room["album"] = secrets.token_hex(8)
    room["map_art"] = []
    hidden = {card["answer"] for card in room["rounds"] + room["reserves"]}
    for step in range(3):
        beat = trails.chapter(room, (step * len(cards) + 2) // 3)
        words = beat["words"] if beat else list(trails.ART)
        options = [w for w in words if w in trails.ART and w not in hidden]
        if not options:
            options = [w for w in trails.ART if w not in hidden]
        word = rng.choice(options)
        room["map_art"].append(trails.ART[word])
        hidden.add(word)


def challenge(room):
    # The shared puzzle uses only already-revealed answers.
    results = room["round_results"]
    indices = [0, len(results) // 2, len(results) - 1]
    choices = [results[i]["answer"] for i in indices]
    return {
        "step": room["challenge_step"],
        "stars": room["stars"],
        "choices": [choices[i] for i in room["puzzle_order"]],
        "act": choices[0],
        "draw": choices[1],
    }


def festival_state(room):
    i = room["round_index"]
    last = len(room["rounds"]) - 1
    beat = trails.chapter(room, i)
    route = trails.TRAILS.get(room.get("trail"))
    return {
        **({"journey": journey.state(room)} if room.get("journey") else {}),
        "festival": True,
        "album": room["album"],
        "studio": room.get("studio", False),
        "untimed": room.get("untimed", False),
        "recovery": room.get("rescue_turn", False),
        "stars": room.get("stars", 0) if i == last else 0,
        "challenge": challenge(room)
        if i == last and room["phase"] == "prepare"
        else None,
        "map": [b[0] for b in route[1]]
        if route
        else ["Gather", "Explore", "Celebrate"],
        "map_art": room["map_art"],
        "chapter": min(2, 3 * i // last),
        "intro": (journey.intro(room, beat) if room.get("journey") else beat["text"])
        if beat
        and room["phase"] == "prepare"
        and (not i or trails.chapter(room, i - 1)["step"] != beat["step"])
        else "",
        "started": room.get("round_started_at") if room["phase"] == "round" else None,
    }


def support(room):
    if not room.get("festival") or room.get("fun"):
        return 0
    if room["round_index"] == len(room["rounds"]) - 1:
        return 25 * room.get("stars", 0)
    if room.get("untimed"):
        return 0
    return (
        25
        if room.get("buddy")
        or room.get("clue_index", 0) >= 2
        or room.get("rescue_turn")
        else 0
    )
