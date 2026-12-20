"""Synchronized family activities. Keep unanswered cards out of the public itinerary."""

import re
import time

from . import family_stage as stage
from . import family_trails as trails
from . import family_voyage as voyage

# A mission, a decision with two distractors, an all-family action and a reflection.
MISSIONS = {
    "ark": (
        "Gather the animals",
        "What did the dove bring back?",
        "A leaf",
        "A crown",
        "A net",
        "Pair up like animals. Give each pair a sound.",
        "What helps us trust a promise?",
    ),
    "exodus": (
        "Cross the sea",
        "Who led the people out of Egypt?",
        "Moses",
        "Joseph",
        "Paul",
        "Make two walls of water with your arms. Take turns crossing or pointing through.",
        "When have you needed courage?",
    ),
    "david": (
        "Collect five smooth stones",
        "What did David carry against Goliath?",
        "A sling",
        "A spear",
        "A chariot",
        "Count five imaginary stones together. Pass each one around the circle.",
        "Who helps you face something big?",
    ),
    "jesus": (
        "Gather the baskets",
        "What did Jesus share with the crowd?",
        "Bread and fish",
        "Honey and milk",
        "Apples and dates",
        "Pass a pretend basket. Each person adds something to share.",
        "What could we share this week?",
    ),
    "christmas": (
        "Follow the star",
        "Where did Mary lay Jesus?",
        "A manger",
        "A boat",
        "A throne",
        "Build a stable with your hands. Add one Christmas sound each.",
        "How can we welcome someone?",
    ),
    "easter": (
        "Bring the good news",
        "What did the visitors find rolled away?",
        "A stone",
        "A cart",
        "A scroll",
        "Make a sunrise with your arms. Pass a joyful message along.",
        "What gives you hope?",
    ),
    "paul": (
        "Chart the voyage",
        "What happened on the road to Damascus?",
        "A light flashed",
        "A sea parted",
        "A giant fell",
        "Draw a route in the air. Each traveler adds a stop.",
        "How can friends help on a hard journey?",
    ),
    "jonah": (
        "Sail to a second chance",
        "Where was Jonah sent?",
        "Nineveh",
        "Rome",
        "Bethlehem",
        "Make a storm with your hands, then calm it together.",
        "When did you need another chance?",
    ),
    "esther": (
        "Enter the royal court",
        "Whom did Esther approach to help her people?",
        "The king",
        "A fisherman",
        "A shepherd",
        "Pass an imaginary crown. Say one brave word each.",
        "Who could we speak up for?",
    ),
    "daniel": (
        "Open the lions’ den",
        "What did Daniel keep doing?",
        "Praying",
        "Building an ark",
        "Fishing",
        "Roar together. Let one person signal for silence.",
        "How can we remember to pray?",
    ),
    "joseph": (
        "Fill the storehouses",
        "What did Joseph store for the famine?",
        "Grain",
        "Oil lamps",
        "Stones",
        "Pass imaginary bags of grain down a line.",
        "Who might need our help?",
    ),
    "joshua": (
        "Cross the Jordan",
        "What did the people collect as a memorial?",
        "Stones",
        "Flowers",
        "Trumpets",
        "Stack imaginary stones. Each person adds a memory.",
        "What do we want to remember?",
    ),
    "ruth": (
        "Gather the harvest",
        "Who stayed with Naomi?",
        "Ruth",
        "Esther",
        "Mary",
        "Pretend to gather grain and give it to the next person.",
        "How can we stay close to someone who feels alone?",
    ),
    "creation": (
        "Light up creation",
        "What did God call the light?",
        "Day",
        "Night",
        "Winter",
        "Start curled up or close your hands. Open together like a sunrise.",
        "What part of creation do you love?",
    ),
    "samaritan": (
        "Help a neighbor",
        "Who stopped to care for the hurt traveler?",
        "A Samaritan",
        "A priest",
        "A Levite",
        "Pass a pretend bandage. Each person names one way to help.",
        "Who is a neighbor we could help?",
    ),
    "": (
        "Bring the stories home",
        "Who built the ark?",
        "Noah",
        "David",
        "Peter",
        "Each person poses as a character from tonight.",
        "Which story would you tell a friend?",
    ),
}
ACTIVITIES = ("sketch", "freeze", "choose", "sounds", "find", "build")
STUDIO = (
    "telephone",
    "mirror",
    "combine",
    "detective",
    "back",
    "relay",
    "doodle",
    "finish",
    "paper",
    "line",
    "trio",
    "mystery",
)
AWARDS = ("Funniest", "Creative", "Surprising", "Teamwork")

# Each hunt uses existing illustrated panels. The same tiles appear on both screens.
HUNTS = {
    "ark": ("Bring aboard two sheep and two lions", [7, 7, 25, 25], [37, 1]),
    "exodus": ("Find the staff, the water and the cloud", [35, 23, 16], [32, 19, 25]),
    "david": ("Collect five smooth stones", [8] * 5, [24]),
    "jesus": ("Gather three loaves and two fish", [6, 6, 6, 10, 10], [8]),
    "christmas": (
        "Follow the star to the baby and bring a gift",
        [20, 12, 9],
        [7, 27, 1],
    ),
    "easter": ("Find the stone, sunrise and open door", [8, 13, 29], [25, 7, 36]),
    "paul": ("Pack a letter, a cup and a boat", [15, 22, 1], [25, 29, 24]),
    "jonah": ("Find the boat, the ocean and the fish", [1, 5, 10], [8, 14, 24]),
    "esther": ("Find the king, queen and door", [31, 32, 29], [24, 8, 12]),
    "daniel": ("Find three lions to open the den", [25, 25, 25], [7, 26, 28]),
    "joseph": ("Collect two plates and two cups", [39, 39, 22, 22], [8, 25]),
    "joshua": ("Find the river, stone and trumpet", [36, 8, 40], [15, 26, 31]),
    "ruth": ("Gather bread, water and a flower", [6, 23, 34], [35, 24, 37]),
    "creation": ("Light the sky with sun, moon and stars", [14, 17, 20], [27, 8, 22]),
    "samaritan": ("Find the donkey, coins and water", [19, 33, 23], [17, 15, 24]),
    "": ("Find a boat, a sling stone and a lion", [1, 8, 25], [22, 19, 34]),
}


def collect(room, index):
    if (
        room["phase"] != "prepare"
        or room["round_index"] != len(room["rounds"]) - 1
        or room["challenge_step"] != 0
    ):
        raise ValueError("The search is over.")
    if (
        type(index) is not int
        or index not in range(len(room["tiles"]))
        or index in room["found"]
    ):
        raise ValueError("Pick a new picture.")
    if room.get("voyage"):
        return voyage.collect(room, index, HUNTS[room["trail"]][1])
    if room["tiles"][index] not in HUNTS[room["trail"]][1]:
        raise ValueError("Keep looking together. Try a different picture.")
    room["found"].append(index)


def deal(room, rng):
    n = len(room["levels"])
    regular = room["rounds"][:-1]
    tasks = list(ACTIVITIES)
    rng.shuffle(tasks)
    # Everyone gets a creative turn even in a short game without paper.
    if room.get("voyage"):
        voyage.reset(room)
    else:
        tasks.remove("sketch")
        tasks.insert(0, "sketch")
    for i, card in enumerate(regular):
        if room.get("studio"):
            studio = (
                (*STUDIO[:4], "mural", *STUDIO[4:]) if room.get("voyage") else STUDIO
            )
            card["special"] = studio[i % len(studio)]
        if i % 3 == 2:
            card["circle"] = tasks[(i // 3) % len(tasks)]
            if card.get("special") == "story" and card["circle"] in ("build", "sounds"):
                card["special"] = "chain"
        if room.get("voyage"):
            if card["mode"] == "guess" and i % 3 == 2:
                card["special"] = ("memory", "lineup")[(i // 3) % 2]
            if card.get("special") in ("memory", "lineup"):
                if i % 3 == 2:
                    card["circle"] = card["special"]
                else:
                    card["special"] = "vote"
            if room["laps"] == 1 and card.get("circle") in ("build", "sounds"):
                card["circle"] = "freeze"
        order = list(range(n))
        rng.shuffle(order)
        card["cast"] = order
    _, targets, extras = HUNTS[room["trail"]]
    room["tiles"] = targets + extras
    rng.shuffle(room["tiles"])
    room["found"] = []
    mission = MISSIONS[room["trail"]]
    options = list(mission[2:5])
    rng.shuffle(options)
    room.update(
        options=options, art_tags={}, round_step=0, bonus_used=False, easy=False
    )


def scene_names(room):
    route = trails.TRAILS.get(room["trail"])
    return (
        [beat[0] for beat in route[1]] if route else ["Gather", "Explore", "Celebrate"]
    )


def sequences(room):
    results = room["round_results"]
    return [results[j]["answer"] for j in (0, len(results) // 2, -1)]


def finale(room, value):
    step = room["challenge_step"]
    if value != "skip":
        if step == 0 and len(room["found"]) < len(HUNTS[room["trail"]][1]):
            raise ValueError("Find the pictures together first.")
        expected = (MISSIONS[room["trail"]][2], scene_names(room), sequences(room))[
            step
        ]
        if value != expected:
            if room.get("voyage"):
                room.update(selected=[], feedback="Try another answer together")
                return
            raise ValueError("Try another answer together, or skip this star.")
        room["stars"] += 1
    if room.get("voyage"):
        voyage.reset(room)
    room["challenge_step"] += 1


def tasks(room):
    card = room["rounds"][room["round_index"]]
    if room.get("voyage"):
        if card.get("circle"):
            yield card["circle"]
        return
    special = card.get("special")
    if special in (
        "memory",
        "lineup",
        "story",
        "orchestra",
        "relay",
        "finish",
        "sculpture",
        "telephone",
        "mirror",
        "back",
        "combine",
        "detective",
        "paper",
        "director",
        "chain",
        "vote",
    ):
        yield special
    if card.get("circle") and not (card["circle"] == "build" and special == "story"):
        yield card["circle"]


def prompt(room):
    if room["phase"] != "reveal":
        return None
    if room["round_index"] == len(room["rounds"]) - 1:
        if room["bonus_used"] or room["fun"]:
            return None
        total = sum(r["points"] for r in room["round_results"]) + 25 * int(
            room["kindness"]
        )
        if any(
            0 < m - total <= 50
            and (i < 2 or room["last_result"]["outcome"] == "correct")
            for i, m in enumerate(room["marks"])
        ):
            return {"kind": "encore", "turn": 0}
        return None
    step = room["round_step"]
    n = len(room["levels"])
    for task in tasks(room):
        count = (
            n
            if (room.get("voyage") and task == "choose")
            or task in ("story", "build", "sounds")
            else 1
        )
        if step < count:
            return {"kind": task, "turn": step}
        step -= count
    return None


def control(room, action, value):
    i = room["round_index"]
    if action == "arrange":
        if not room.get("voyage"):
            raise ValueError("Choose on the phone.")
        return voyage.arrange(room, value, prompt(room))
    if action == "collect":
        return collect(room, value)
    if action == "simplify":
        if (
            room["phase"] != "prepare"
            or i == len(room["rounds"]) - 1
            or room.get("card_open")
            or room.get("risk")
        ):
            raise ValueError("Choose help before opening the card.")
        room["easy"] = True
        room["timer_seconds"] = max(90, room["timer_seconds"])
        card = room["rounds"][i]
        if room.get("voyage") and card.get("circle") in ("memory", "lineup"):
            card["circle"] = "freeze"
        card["special"] = None
        card["forbidden_words"] = card.get("forbidden_words", [])[:1]
        card["instruction"] = {
            "draw": "Start with one big shape. Add one detail. A helper can draw with you.",
            "clue": "Describe its shape, action or use. Keep the answer secret.",
            "act": "Show one big movement. Let a helper copy you.",
            "guess": "Look at the picture together.",
        }[card["mode"]]
        return
    task = prompt(room)
    if not task:
        raise ValueError("This activity has finished.")
    kind = task["kind"]
    if kind == "arcade" and value != "skip" and not stage.active(room)["closed"]:
        raise ValueError("Let everyone choose first.")
    if action == "countdown":
        durations = {"freeze": 6, "find": 15, "sketch": 20}
        if not room.get("voyage") or kind not in durations:
            raise ValueError("Choose a timed activity.")
        room["until"] = time.time() + durations[kind]
        return
    if value != "skip":
        cast = room["rounds"][i].get("cast", [])
        expected = "done"
        if kind == "memory":
            expected = cast[:3]
        if kind == "lineup":
            expected = [cast.index(j) for j in range(len(cast))]
        if kind == "encore":
            expected = [room["round_results"][j]["answer"] for j in (0, 1, 2)]
        if room.get("voyage"):
            if kind == "choose" and type(value) == int and value in (0, 1):
                room["ballot"].append(value)
                expected = value
            elif kind == "choose":
                raise ValueError("Choose a side.")
            if kind == "build" and isinstance(value, str) and value.strip():
                room["sentences"].append(value.strip()[:80])
                expected = value
            room.update(selected=[], feedback="")
            if value != expected:
                room["feedback"] = "Try the order again together"
                return
        if value != expected:
            raise ValueError("Try the order again together.")
    if kind == "encore":
        room["bonus_used"] = True
    room["round_step"] += 1
    if value == "skip":
        while (pending := prompt(room)) and pending["kind"] == kind:
            room["round_step"] += 1
    elif kind == "encore" or (not prompt(room) and not room["fun"]):
        result = room["round_results"][-1]
        points = 50 if kind == "encore" else 25
        result["points"] += points
        result["score_reason"] = (
            f"Card +{result['points'] - points} · Teamwork +{points}"
            if room.get("voyage")
            else f"Teamwork included · +{result['points']}"
        )
        room["last_result"] = result
        room["players"][result["player_id"]]["score"] += points
    room["undo_until"] = None
    room["advance_at"] = None


def state(room):
    i = room["round_index"]
    card = room["rounds"][i]
    key = room["trail"]
    mission = MISSIONS[key]
    route = trails.TRAILS.get(key)
    phase = room["phase"]
    final = i == len(room["rounds"]) - 1
    activity = prompt(room)
    scenes = scene_names(room)
    result = {
        "trail": key,
        "fun": room["fun"],
        "easy": room["easy"],
        "level": room["levels"][i % len(room["levels"])],
        "cast": card.get("cast", []),
        "activity": activity,
        "mission": mission[0],
        "circle": card.get("circle"),
    }
    if room.get("voyage"):
        result.update(voyage.public(room))
    if room.get("stage"):
        result["stage"] = stage.public(room)
    if final and phase == "prepare":
        text, targets, _ = HUNTS[key]
        if room["challenge_step"] == 0 and len(room["found"]) < len(targets):
            if room.get("voyage"):
                mode = result["board"]
                if mode == "path":
                    goal = next(
                        w
                        for w, t in trails.ART.items()
                        if t == targets[len(room["found"])]
                    )
                    text = f"Stop {len(room['found']) + 1} · Find {goal}"
                if mode == "pairs":
                    text = "Choose two matching pictures at a time"
                if mode == "baskets":
                    text = "Fill the bread basket first · Three loaves, then two fish"
                if mode == "locks":
                    digits = [
                        str(k + 1) for k, tile in enumerate(room["tiles"]) if tile == 25
                    ]
                    text = (
                        "Lion code · "
                        + " ".join(digits)
                        + " · Tap the numbers in order"
                    )
            result["hunt"] = {
                "tiles": room["tiles"],
                "found": room["found"],
                "text": text,
                "total": len(targets),
                "labels": [
                    next(word for word, num in trails.ART.items() if num == t)
                    for t in room["tiles"]
                ],
            }
        result.update(
            question=mission[1],
            options=room["options"],
            action=mission[5],
            places=[scenes[j] for j in room["puzzle_order"]],
        )
    if activity and activity["kind"] == "encore":
        result["bonus"] = [
            room["round_results"][j]["answer"] for j in room["puzzle_order"]
        ]
    if phase == "finished":
        result.update(
            reflect=mission[6],
            chapters=[b[2] + " · " + b[1] for b in route[1]] if route else [],
            memories=[r["answer"] for r in room["round_results"]],
            tags=room["art_tags"]
            if len(room["art_tags"]) == len(room["levels"])
            else {},
            played=[r["mode"] for r in room["round_results"]],
        )
    return result


def intro(room, beat):
    text = beat["text"]
    answer = room["rounds"][room["round_index"]]["answer"]
    if re.search(r"\b" + re.escape(answer) + r"\b", text, re.IGNORECASE):
        return "Imagine this scene together. What might happen next?"
    return text
