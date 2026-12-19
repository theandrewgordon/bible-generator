"""Cooperative rules for new Family Game Night rooms."""

# Scene props double as prompts for the closing retelling.
STORIES = {
    "ark": (
        "pairs",
        "Noah",
        "Build the ark together|Welcome the animals in pairs|Trace the rainbow promise",
    ),
    "exodus": (
        "path",
        "Moses",
        "Raise the staff|Walk between walls of water|Follow the cloud",
    ),
    "david": (
        "search",
        "David",
        "Guard the sheep|Choose five stones|Make a promise to a friend",
    ),
    "jesus": (
        "baskets",
        "Jesus",
        "Cast a fishing net|Share the loaves and fish|Calm the waves",
    ),
    "christmas": (
        "path",
        "Mary",
        "Rock the newborn baby|Welcome the shepherds|Receive the visitors’ gifts",
    ),
    "easter": (
        "path",
        "Jesus",
        "Wave palm branches|Break bread together|Run to share the news",
    ),
    "paul": (
        "path",
        "Paul",
        "Follow the bright light|Sail through the storm|Write to friends",
    ),
    "jonah": (
        "path",
        "Jonah",
        "Board a boat|Pray inside the fish|Bring a message to Nineveh",
    ),
    "esther": (
        "path",
        "Esther",
        "Put on a crown|Approach the king|Speak up for your people",
    ),
    "daniel": (
        "locks",
        "Daniel",
        "Choose food at the palace|Open the window to pray|Greet the king at dawn",
    ),
    "joseph": ("pairs", "Joseph", "Tell a dream|Store grain in Egypt|Feed the family"),
    "joshua": (
        "path",
        "Joshua",
        "Cross the river|Stack the memorial stones|Sound the trumpets",
    ),
    "ruth": ("path", "Ruth", "Walk beside Naomi|Gather grain|Welcome a new baby"),
    "creation": (
        "path",
        "God",
        "Call forth light|Fill the sea and sky|Rest on day seven",
    ),
    "samaritan": (
        "path",
        "A kind traveler",
        "Notice the hurt man|Bandage his wounds|Bring him to shelter",
    ),
    "": ("search", "Our family", "Join the journey|Help a friend|Celebrate together"),
}


def schedule(room, rng, modes):
    likes = room["interests"]
    n = len(likes)
    plan = []
    for lap in range(room["laps"]):
        for i, like in enumerate(likes):
            used = plan[i::n]
            choices = [m for m in modes if m not in used]
            if lap == min(1, room["laps"] - 1) and not set(used) & {"act", "draw"}:
                choices = [m for m in choices if m in ("act", "draw")]
            rng.shuffle(choices)
            plan.append(
                min(
                    choices,
                    key=lambda m: (
                        m != like,
                        m in plan[-1:],
                        plan[lap * n :].count(m),
                        plan.count(m),
                    ),
                )
            )
    return plan + ["guess"]


def reset(room):
    room["until"] = None
    room.update(selected=[], feedback="", ballot=[], sentences=[], miss=None)


def collect(room, index, targets):
    mode = STORIES[room["trail"]][0]
    found = room["found"]
    tiles = room["tiles"]
    if len(found) >= len(targets):
        raise ValueError("The search is over.")
    goal = targets[len(found)]
    room.update(miss=None, feedback="")
    if (
        mode == "locks"
        and index != [k for k, t in enumerate(tiles) if t == 25][len(found)]
    ):
        room.update(miss=index, feedback="Check the next digit")
        return
    if mode == "pairs" and len(found) % 2 == 0:
        if tiles[index] in targets:
            found.append(index)
            return
    elif (
        mode == "search"
        and tiles[index] in targets
        or tiles[index] == (tiles[found[-1]] if mode == "pairs" else goal)
    ):
        found.append(index)
        return
    room.update(miss=index, feedback="Try another picture together")
    if mode == "pairs" and len(found) % 2:
        found.pop()


def public(room):
    i = room["round_index"]
    mode, hero, beats = STORIES[room["trail"]]
    n = len(room["levels"])
    scenes = beats.split("|")
    step = min(2, 3 * i // (len(room["rounds"]) - 1))
    votes = room["ballot"]
    return {
        "until": room["until"],
        "voyage": True,
        "board": mode,
        "hero": hero,
        "scenes": scenes if room["phase"] == "finished" else [],
        "scene": scenes[step] if room["phase"] == "reveal" else "",
        "partner": room["partners"][i % n] if i < len(room["rounds"]) - 1 else -1,
        "selected": room["selected"],
        "feedback": room["feedback"],
        "miss": room["miss"],
        "poll": [votes.count(0), votes.count(1)] if len(votes) == n else None,
        "sentences": room["sentences"],
        "art": room["map_art"][step],
    }


def arrange(room, value, activity):
    n = len(room["levels"])
    kind = activity and activity["kind"]
    finale = (
        room["phase"] == "prepare"
        and room["round_index"] == len(room["rounds"]) - 1
        and room["challenge_step"] in (1, 2)
    )
    if not finale and kind not in ("memory", "lineup", "encore"):
        raise ValueError("Wait for an ordering game.")
    size = n if kind in ("memory", "lineup") else 3
    chosen = room["selected"]
    if type(value) != int or value not in range(size):
        raise ValueError("Choose a tile.")
    room["feedback"] = ""
    if value in chosen:
        chosen.remove(value)
    elif len(chosen) < (size if kind == "lineup" else 3):
        chosen.append(value)
