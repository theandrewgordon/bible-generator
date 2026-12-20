"""Family stage. The room owns the deck, answers and private controller ballots."""

import secrets
import time

from . import family_trails as trails

# Character, first-person clue, pictogram, unlikely prop, two true details and a fib.
CARDS = {
    "ark": (
        "Noah",
        "I built an ark before the flood.",
        "🌧️ 🛶 🌈",
        "Rocket",
        "A dove flew out",
        "The ark floated",
        "The ark had a motor",
    ),
    "exodus": (
        "Moses",
        "I raised my staff as people crossed the sea.",
        "🦯 🌊 🏜️",
        "Submarine",
        "People crossed on dry ground",
        "A cloud guided them",
        "They bought ferry tickets",
    ),
    "david": (
        "David",
        "I guarded sheep and faced a giant.",
        "🐑 🪨 🛡️",
        "Laser sword",
        "I used a sling",
        "I chose five stones",
        "I wore Saul’s armor into battle",
    ),
    "jesus": (
        "Jesus",
        "I fed a crowd with a little lunch.",
        "🍞 🐟 🧺",
        "Pizza truck",
        "There were five loaves",
        "There were two fish",
        "Nobody had leftovers",
    ),
    "christmas": (
        "Mary",
        "I laid my baby in a manger.",
        "⭐ 👶 🐑",
        "Electric crib",
        "Shepherds visited",
        "Angels shared good news",
        "The baby slept in a palace",
    ),
    "easter": (
        "Mary Magdalene",
        "I found the stone moved away from the tomb.",
        "🪨 🌅 ✨",
        "Alarm clock",
        "It was early",
        "The stone had moved",
        "The tomb was still sealed",
    ),
    "paul": (
        "Paul",
        "I wrote letters to churches and survived a shipwreck.",
        "✉️ ⛵ 🌊",
        "Life raft with a motor",
        "The ship broke apart",
        "Everyone reached land",
        "The storm missed the ship",
    ),
    "jonah": (
        "Jonah",
        "I prayed from inside a great fish.",
        "⛵ 🐟 🙏",
        "Scuba tank",
        "There was a storm",
        "I went to Nineveh",
        "I stayed in the fish for a year",
    ),
    "esther": (
        "Esther",
        "I risked my life by approaching the king.",
        "👑 🚪 🍽️",
        "Microphone",
        "I was queen",
        "I invited the king to dinner",
        "I was a shepherd",
    ),
    "daniel": (
        "Daniel",
        "I kept praying even when it was forbidden.",
        "🪟 🙏 🦁",
        "Zookeeper’s jeep",
        "I prayed by a window",
        "God sent an angel",
        "The den was full of bears",
    ),
    "joseph": (
        "Joseph",
        "I helped Egypt store grain for hungry years.",
        "🌾 💭 🏺",
        "Combine harvester",
        "I explained dreams",
        "I served in Egypt",
        "I threw away the grain",
    ),
    "joshua": (
        "Joshua",
        "I led the people around Jericho.",
        "🚶 🎺 🧱",
        "Bulldozer",
        "Priests blew trumpets",
        "The people marched",
        "The walls grew taller",
    ),
    "ruth": (
        "Ruth",
        "I stayed with Naomi and gathered grain.",
        "👣 🌾 🤝",
        "Tractor",
        "I went to Bethlehem",
        "I met Boaz",
        "I abandoned Naomi",
    ),
    "creation": (
        "The first human",
        "God made me and placed me in a garden.",
        "☀️ 🌱 🐦",
        "Street lamp",
        "God made the light",
        "God made the animals",
        "God rested on day two",
    ),
    "samaritan": (
        "The Samaritan",
        "I helped a hurt traveler reach an inn.",
        "🩹 🫏 🪙",
        "Ambulance",
        "I bandaged wounds",
        "I paid the innkeeper",
        "I left without helping",
    ),
}
GAMES = (
    "emoji",
    "who",
    "blunder",
    "zoom",
    "missing",
    "sounds",
    "fib",
    "scramble",
    "survey",
    "hunt",
    "freeze",
    "buzzer",
)
TITLES = (
    "Bible emoji",
    "Who am I?",
    "Bible blunders",
    "Zoom out",
    "What’s missing?",
    "Sound it out",
    "Find the fib",
    "Story scramble",
    "Family survey",
    "Treasure hunt",
    "Freeze frame",
    "Beat the buzzer",
)
SOUNDS = {43: "Drum", 40: "Trumpet", 41: "Harp", 2: "Rain", 11: "Wind"}
STEPS = {
    "ark": "Build the deck|Board the animals|Launch the ark",
    "exodus": "Raise the staff|Part the waves|Cross on dry ground",
    "david": "Choose a stone|Wind the sling|Aim for the shield",
    "jesus": "Break the bread|Share the fish|Gather leftovers",
    "christmas": "Follow the star|Reach Bethlehem|Present the gift",
    "easter": "Roll the stone|Look inside|Share the news",
    "paul": "Set the sail|Steer past rocks|Reach shore",
    "jonah": "Ride the waves|Pray in the fish|Swim to shore",
    "esther": "Enter the court|Approach the throne|Invite the king",
    "daniel": "Open the window|Pray together|Quiet the lions",
    "joseph": "Read the dream|Fill the storehouse|Give out grain",
    "joshua": "March together|Blow trumpets|Shout together",
    "ruth": "Gather stalks|Tie the bundle|Carry it home",
    "creation": "Light the sky|Grow the trees|Fill the ocean",
    "samaritan": "Wrap the wound|Help onto the donkey|Pay the innkeeper",
}


def configure(room, form):
    playlist = form.get("playlist", "mix")
    if playlist not in (
        "mix",
        "studio",
        "arcade",
        "versus",
        "shuffle",
        "silly",
        "adventure",
    ):
        playlist = "mix"
    n = len(room["levels"])
    room.update(
        stage=True,
        playlist=playlist,
        devices=form.get("device") == "each",
        adults=[i for i in range(n) if form.get(f"adult{i + 1}") == "on"] or [0, 1],
        favorite=form.get("arcade") if form.get("arcade") in GAMES else "",
        passes=[secrets.token_urlsafe(18) for _ in range(n)],
    )
    if len(room["adults"]) == n:
        room["adults"] = [0, 1]
    room["hats"] = [
        form.get(f"hat{i + 1}")
        if form.get(f"hat{i + 1}") in ("👑", "🎩", "🎀", "🧢", "🌼", "⭐")
        else ""
        for i in range(n)
    ]
    if playlist == "adventure" and not room["trail"]:
        room["trail"] = secrets.choice(list(CARDS))


def deal(room, rng):
    pool = list(GAMES)
    rng.shuffle(pool)
    if room["playlist"] == "silly":
        starters = ["freeze", "sounds", "blunder", "hunt"]
        rng.shuffle(starters)
        pool = starters + [k for k in pool if k not in starters]
    if room.get("favorite"):
        pool.remove(room["favorite"])
        pool.insert(0, room["favorite"])
    room.update(
        tempo="steady",
        plays={},
        tally=[0] * len(room["levels"]),
        challenge_log=[],
        trail_step=0,
    )
    if room["trail"] == "":
        room["playlist"] = (
            "mix" if room["playlist"] == "adventure" else room["playlist"]
        )
    topics = list(CARDS)
    rng.shuffle(topics)
    if room["trail"]:
        topics.remove(room["trail"])
        topics.insert(0, room["trail"])
    for i, card in enumerate(room["rounds"][:-1]):
        if room["studio"] and i % 13 == 7:
            card["special"] = "sprint"
        if room["playlist"] == "silly":
            card["special"] = rng.choice(
                {
                    "draw": ["combine", "back", "doodle"],
                    "act": ["sculpture", "orchestra", "director"],
                    "clue": ["chain", "story"],
                    "guess": ["vote"],
                }[card["mode"]]
            )
        if i % 3 != 2:
            continue
        m = i // 3
        if room["playlist"] == "studio":
            continue
        if (
            room["playlist"] == "mix"
            and not room.get("favorite")
            and not room["devices"]
            and (m % 2 or card["circle"] in ("lineup", "memory"))
        ):
            continue
        if card.get("special") in ("memory", "lineup"):
            card["special"] = "vote"
        topic = room["trail"] if m == 0 and room["trail"] else topics[m]
        answers = [topic] + rng.sample([k for k in CARDS if k != topic], 2)
        rng.shuffle(answers)
        pics = rng.sample(list(trails.ART.values()), 4)
        order = rng.sample(range(3), 3)
        if order == [0, 1, 2]:
            order.reverse()
        room["plays"][str(i)] = {
            "game": pool[m],
            "topic": topic,
            "answers": answers,
            "pics": pics,
            "order": order,
            "sound": rng.choice(list(SOUNDS)),
            "votes": {},
            "closed": False,
        }
        card["circle"] = "arcade"


def prepare(room):
    i = room["round_index"]
    scene = room["plays"].get(str(i))
    if scene:
        scene.update(start=None, votes={}, closed=False)
    if i == len(room["rounds"]) - 1:
        room["trail_step"] = 0
        room.update(episode_open=room["playlist"] == "adventure", episode_retry=False)
        return
    previous = room.get("round_results", [])
    if room.get("adaptive", True) and len(previous) >= 3:
        last = previous[-3:]
        if all(r["outcome"] != "correct" for r in last):
            room["buddy"] = True
            room["pace_note"] = "Team rescue · Invite a buddy and take your time"
            room["timer_seconds"] = max(room["timer_seconds"], 80)
        if (
            scene
            and all(r.get("seconds", 0) > 35 for r in last)
            and not room["favorite"]
        ):
            scene["game"] = "freeze"
    if (
        room["tempo"] == "calm"
        and scene
        and scene["game"] in ("sounds", "buzzer", "hunt")
    ):
        scene["game"] = "survey"
    if room["tempo"] == "quick":
        room["timer_seconds"] = max(25, room["timer_seconds"] - 10)
    if room["tempo"] == "calm" or room.get("rescue_turn"):
        room["timer_seconds"] = max(75, room["timer_seconds"])
    card = room["rounds"][i]
    if room["playlist"] == "versus" and i % len(room["levels"]) not in room["adults"]:
        room["timer_seconds"] = max(75, room["timer_seconds"])
    if room["tempo"] == "calm" and card.get("circle") in ("freeze", "find", "sounds"):
        card["circle"] = "sketch"


def question(p):
    key = p["topic"]
    _, clue, emoji, odd, a, b, fib = CARDS[key]
    games = p["game"]
    order = p["order"]
    pics = p["pics"]
    answers = p["answers"]
    names = {v: k for k, v in trails.ART.items()}
    targets = [names[x] for x in pics[:3]]
    scenes = trails.TRAILS[key][1]
    opts = [trails.TRAILS[x][0] for x in answers]
    correct = answers.index(key)
    prompt = emoji
    if games == "who":
        prompt = clue
        opts = [CARDS[x][0] for x in answers]
    elif games in ("fib", "blunder"):
        prompt = trails.TRAILS[key][0] + " · Which detail is invented?"
        facts = [a, b, fib] if games == "fib" else [a, b, odd]
        opts = [facts[x] for x in order]
        correct = order.index(2)
    elif games in ("missing", "zoom", "buzzer"):
        prompt = {
            "missing": "Remember the objects. What disappears?",
            "zoom": "Name the hidden picture.",
            "buzzer": "Find the matching word before the bell!",
        }[games]
        opts = targets
        correct = order[0]
    elif games == "sounds":
        prompt = "Listen. Which sound did you hear?"
        sounds = list(SOUNDS)
        opts = [
            SOUNDS[sounds[(sounds.index(p["sound"]) + j) % len(sounds)]] for j in order
        ]
        correct = order.index(0)
    elif games == "scramble":
        prompt = "Which scene happened first?"
        opts = [scenes[j][0] for j in order]
        correct = order.index(0)
    elif games in ("survey", "hunt", "freeze"):
        prompt = {
            "survey": "Which would you take on a long journey?",
            "hunt": "Point to something nearby with this shape.",
            "freeze": "Make a statue together. Choose your pose.",
        }[games]
        opts = targets
        correct = None
    return prompt, opts, correct


def active(room):
    if room["phase"] != "reveal" or room["round_step"] != 0:
        return None
    return room["plays"].get(str(room["round_index"]))


def board(room, p, seat=None):
    prompt, opts, right = question(p)
    votes = p["votes"]
    done = p["closed"]
    game = p["game"]
    now = time.time()
    seconds = max(0, now - (p["start"] or now))
    pics = p["pics"][:3]
    data = {
        "game": game,
        "title": TITLES[GAMES.index(game)],
        "prompt": prompt,
        "choices": opts,
        "closed": done,
        "cast": list(map(int, votes)),
        "start": p["start"],
    }
    if game == "missing":
        data["pictures"] = [
            x if done or seconds < 4 or i != right else 0 for i, x in enumerate(pics)
        ]
        if seconds < 4 and not done:
            data["choices"] = []
    elif game in ("zoom", "buzzer"):
        data["pictures"] = [pics[right]]
    elif game == "sounds":
        data["sound"] = p["sound"]
    elif game in ("hunt", "freeze", "survey"):
        data["pictures"] = pics
    if done:
        data.update(
            answer=right, counts=[list(votes.values()).count(i) for i in range(3)]
        )
    if seat is not None:
        data["voted"] = str(seat) in votes
    return data


def vote(room, seat, value):
    p = active(room)
    if (
        not p
        or p["closed"]
        or str(seat) in p["votes"]
        or type(value) != int
        or value not in range(3)
        or not board(room, p)["choices"]
    ):
        raise ValueError("Wait for your next choice.")
    p["votes"][str(seat)] = value
    room["revision"] += 1
    if len(p["votes"]) == len(room["levels"]):
        close(room, p)


def close(room, p):
    if p["closed"] or not p["votes"]:
        raise ValueError("Choose together first.")
    p["closed"] = True
    correct = question(p)[2]
    if correct is None:
        correct = max(range(3), key=lambda j: list(p["votes"].values()).count(j))
    for seat, v in p["votes"].items():
        if v == correct:
            room["tally"][int(seat)] += 1
    room["challenge_log"].append(TITLES[GAMES.index(p["game"])])


def command(room, action, value):
    if action == "scene":
        return move(room, value)
    p = active(room)
    if (
        action == "tempo"
        and room["phase"] in ("prepare", "reveal")
        and value in ("calm", "steady", "quick", "finish")
    ):
        if value != "finish":
            room["tempo"] = value
        if (
            value == "finish"
            and room["phase"] == "reveal"
            and room["round_index"] >= 2
            and room["round_index"] < len(room["rounds"]) - 1
        ):
            room["rounds"] = (
                room["rounds"][: room["round_index"] + 1] + room["rounds"][-1:]
            )
            room["reserves"] = room["reserves"][: room["round_index"] + 1]
            room["round_count"] = len(room["rounds"])
            factor = (room["round_count"] - 1) / (len(room["levels"]) * room["laps"])
            room["marks"] = [
                max(25, round(mark * factor / 25) * 25) for mark in room["marks"]
            ]
            room["family_goal"] = room["marks"][1]
            room["advance_at"] = None
        elif value == "finish":
            raise ValueError("Finish a few turns first.")
    elif action == "respond" and p:
        seat = next(
            (i for i in range(len(room["levels"])) if str(i) not in p["votes"]), -1
        )
        if seat < 0:
            raise ValueError("All votes are in.")
        return vote(room, seat, value)
    elif action == "together" and p:
        close(room, p)
    else:
        raise ValueError("This challenge is over.")
    room["revision"] += 1


def public(room):
    p = active(room)
    groups = room["playlist"] in ("versus", "shuffle")
    n = len(room["levels"])
    k = room["round_index"] // n
    team = [i in room["adults"] for i in range(n)]
    if room["playlist"] == "shuffle":
        team = [(i + min(k, room["laps"] - 1)) % n < n // 2 for i in range(n)]
    earned = [x for x in room["tally"]]
    for idx, r in enumerate(room.get("round_results", [])[: len(room["rounds"]) - 1]):
        if r["outcome"] == "correct":
            earned[idx % n] += 1
    return {
        "hats": room["hats"],
        "episode": episode(room),
        "tempo": room["tempo"],
        "devices": room["devices"],
        "playlist": room["playlist"],
        "team": team if groups else [],
        "tally": earned,
        "log": room["challenge_log"],
        "board": board(room, p) if p else None,
        "steps": STEPS.get(room["trail"], "").split("|") if room["trail"] else [],
    }


def backup(data):
    import json

    if (
        not isinstance(data, dict)
        or not isinstance(data.get("nights"), list)
        or len(data["nights"]) > 24
    ):
        raise ValueError
    if len(json.dumps(data).encode()) > 650000:
        raise ValueError

    def text(value):
        if not isinstance(value, str):
            raise TypeError
        return value[:180]

    out = []
    for item in data["nights"]:
        if (
            not isinstance(item, dict)
            or type(item.get("date")) != int
            or not 0 <= item["date"] < 10**14
            or item.get("medal") not in range(4)
        ):
            raise ValueError
        entry = {
            key: text(item.get(key, ""))
            for key in ("id", "title", "trail", "favorite", "note")
        }
        entry.update(date=item["date"], medal=item["medal"])
        for key in ("answers", "badges", "modes", "art", "games"):
            values = item.get(key, [])
            if not isinstance(values, list) or len(values) > 25:
                raise ValueError
            if key == "art":
                if any(
                    not isinstance(x, str) or not x.startswith("data:image/png;base64,")
                    for x in values
                ):
                    raise ValueError
                entry[key] = values
            else:
                entry[key] = list(map(text, values))
        out.append(entry)
    return {
        "nights": out,
        "crest": text(data.get("crest", "")),
        "name": text(data.get("name", "")),
        "date": int(time.time() * 1000),
    }


# Each finale plays on a shared board. Instructions are paraphrases and actions.
MISSIONS = {
    "ark": (
        "Build the ark",
        "Choose a tool, build the boat, then bring the sheep aboard.",
        [37, 1, 7],
        ["Hammer", "Boat", "Sheep"],
    ),
    "exodus": (
        "Cross the sea",
        "Raise the staff and move both waves aside. Follow the cloud.",
        [35, 23, 23, 16],
        ["Staff", "Waves", "Cloud"],
    ),
    "david": (
        "Five stones",
        "Collect five stones together, then tap the shield.",
        [8] * 5 + [24],
        ["Stone", "Shield", "Harp"],
    ),
    "jesus": (
        "Lunch for a crowd",
        "Count five loaves and two fish, then serve a plate.",
        [6] * 5 + [10] * 2 + [39],
        ["Bread", "Fish", "Plate"],
    ),
    "christmas": (
        "Follow the star",
        "Follow three flashes of the star, find the baby and bring a gift.",
        [20] * 3 + [12, 9],
        ["Star", "Baby", "Gift"],
    ),
    "easter": (
        "Visit the garden",
        "Look for sunrise, roll the stone and run down the road.",
        [13, 8, 45],
        ["Sunrise", "Stone", "Road"],
    ),
    "paul": (
        "Storm crossing",
        "Steer the boat. Sail, ride two waves, sail again and deliver the letter.",
        [1, 5, 5, 1, 15],
        ["Boat", "Waves", "Letter"],
    ),
    "jonah": (
        "Through the deep",
        "Dive from the ship to the sea and into the fish. Retrace your path to the sea.",
        [1, 5, 10, 5],
        ["Ship", "Sea", "Fish"],
    ),
    "esther": (
        "Royal invitation",
        "Approach the king as queen. Invite him to two banquets.",
        [32, 31, 39, 39],
        ["Queen", "King", "Banquet"],
    ),
    "daniel": (
        "Prayer rhythm",
        "Open the window three times, face the lions and watch for dawn.",
        [30] * 3 + [25, 13],
        ["Window", "Lion", "Sunrise"],
    ),
    "joseph": (
        "Seven years",
        "Store seven measures of grain, fill a plate and offer a cup.",
        [6] * 7 + [39, 22],
        ["Store food", "Plate", "Cup"],
    ),
    "joshua": (
        "Around Jericho",
        "March seven beats, sound the trumpet and shout together.",
        [43] * 7 + [40, 31],
        ["March", "Trumpet", "Shout"],
    ),
    "ruth": (
        "Gather the harvest",
        "Gather two bundles, stop for water, gather two more, then share bread.",
        [34, 34, 23, 34, 34, 6],
        ["Gather", "Water", "Bread"],
    ),
    "creation": (
        "Make a world",
        "Bring light, grow a tree, light the sky, fill the sea, add a sheep and rest.",
        [14, 18, 17, 10, 7, 13],
        ["Light", "Tree", "Moon", "Fish", "Sheep", "Rest"],
    ),
    "samaritan": (
        "On the road",
        "Stop on the road. Help the traveler onto the donkey. Give the innkeeper two coins.",
        [45, 19, 33, 33],
        ["Stop", "Donkey", "Coin"],
    ),
}


def episode(room):
    if (
        room["phase"] != "prepare"
        or room["round_index"] != len(room["rounds"]) - 1
        or room.get("challenge_step")
        or not room["trail"]
    ):
        return None
    title, hint, sequence, labels = MISSIONS[room["trail"]]
    count = room["trail_step"]
    images = list(dict.fromkeys(sequence))
    if len(images) < len(labels):
        images.append(41)
    return {
        "title": title,
        "hint": hint,
        "count": count,
        "total": len(sequence),
        "images": images,
        "labels": labels,
        "open": room.get("episode_open", False),
        "retry": room.get("episode_retry", False),
    }


def move(room, value):
    scene = episode(room)
    if not scene:
        raise ValueError("This scene has finished.")
    if value == "open":
        room.update(episode_open=True)
    elif value == "skip":
        room.update(episode_open=False, episode_retry=False)
    elif (
        scene["open"]
        and type(value) == int
        and value in scene["images"]
        and scene["count"] < scene["total"]
    ):
        sequence = MISSIONS[room["trail"]][2]
        if sequence[room["trail_step"]] == value:
            room["trail_step"] += 1
            room["episode_retry"] = False
            if room["trail_step"] == len(sequence):
                room["challenge_log"].append(scene["title"])
        else:
            room["episode_retry"] = True
    else:
        raise ValueError("Choose a picture.")
    room["revision"] += 1
