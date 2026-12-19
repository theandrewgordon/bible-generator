"""Three story beats per route. Props are imaginative prompts, not verse quotations."""

TRAILS = {
    "ark": (
        "Noah’s voyage",
        [
            (
                "Build together",
                "Genesis 6:13–22",
                "Noah followed God’s instructions to build an ark.",
                "Boat Hammer Saw Builder Family Helping Door Tree",
            ),
            (
                "Ride the waves",
                "Genesis 7:7–24",
                "Noah’s family and the animals stayed safe as the waters rose.",
                "Rain Ocean Cloud Water Sheep Lion Bear",
            ),
            (
                "A fresh start",
                "Genesis 8:6–9:17",
                "A dove returned with a leaf. Later God set a sign of his promise in the clouds.",
                "Rainbow Dove Leaf Raven Mountain Tree Sun",
            ),
        ],
    ),
    "exodus": (
        "Out of Egypt",
        [
            (
                "The call",
                "Exodus 3:1–12",
                "God called Moses by name and promised to be with him.",
                "Mountain Sheep Shepherd Sandal Staff Listening Desert",
            ),
            (
                "A way through",
                "Exodus 14:13–31",
                "Moses stretched out his hand and the people crossed on dry ground.",
                "Ocean Wind Water Cloud Horse Soldier Road",
            ),
            (
                "Daily gifts",
                "Exodus 16:4–21",
                "In the wilderness God gave the people food to gather each morning.",
                "Bread Sunrise Sun Tent Family Basket Sharing",
            ),
        ],
    ),
    "david": (
        "David’s courage",
        [
            (
                "In the fields",
                "1 Samuel 16:11–23",
                "David cared for his flock and played music for Saul.",
                "Sheep Harp King Shepherd Grass Lion Bear",
            ),
            (
                "Face the giant",
                "1 Samuel 17:32–50",
                "David trusted God as he stepped forward with his sling.",
                "Rock Shield Helmet Valley Soldier Staff Mountain",
            ),
            (
                "Friends for life",
                "1 Samuel 18:1–4",
                "Jonathan made a promise of friendship and gave David his robe.",
                "Gift Friend Coat Hug Helping Smile Sharing",
            ),
        ],
    ),
    "jesus": (
        "Walking with Jesus",
        [
            (
                "By the lake",
                "Luke 5:1–11",
                "After an amazing catch, Simon and his friends followed Jesus.",
                "Fish Boat Fisherman Oar Water Ocean Listening",
            ),
            (
                "Enough for everyone",
                "John 6:5–13",
                "Jesus fed the crowd and the disciples gathered what was left.",
                "Bread Basket Grass Sharing Helping Family Mountain",
            ),
            (
                "Safe in the storm",
                "Mark 4:35–41",
                "The disciples were afraid. Jesus spoke and the lake became still.",
                "Wind Cloud Rain Lightning Sail Teacher Comforting Ocean",
            ),
        ],
    ),
    "christmas": (
        "Road to Bethlehem",
        [
            (
                "Good news",
                "Luke 1:26–38",
                "An angel told Mary that her son would be called Jesus.",
                "Baby Messenger Listening Family Door Welcoming Smile",
            ),
            (
                "A night in the fields",
                "Luke 2:8–20",
                "Shepherds hurried to see the child after hearing the angels.",
                "Sheep Moon Shepherd Stars Grass Choir Visiting",
            ),
            (
                "From the east",
                "Matthew 2:1–12",
                "Visitors followed a star and worshipped Jesus.",
                "Gift King Road Map Door Helping Camel",
            ),
        ],
    ),
    "easter": (
        "Easter morning",
        [
            (
                "Welcome the king",
                "John 12:12–16",
                "A crowd welcomed Jesus as he rode into Jerusalem.",
                "Donkey Tree King Gate Road Welcoming Leaf",
            ),
            (
                "Remember me",
                "Luke 22:14–20",
                "Jesus shared supper with his friends before he died on the cross.",
                "Bread Cup Table Sharing Friend Plate Helping",
            ),
            (
                "Wonderful news",
                "John 20:1–18",
                "Mary found the tomb open. Jesus was alive and called her by name.",
                "Sunrise Rock Garden Visiting Listening Smile Flower Sun",
            ),
        ],
    ),
    "paul": (
        "Journeys with Paul",
        [
            (
                "On the road",
                "Acts 9:1–19",
                "A light flashed around Saul. Later Ananias came to help him.",
                "Sun Road Helping Listening Visiting Friend Door",
            ),
            (
                "Across the sea",
                "Acts 27:13–44",
                "Paul encouraged everyone during a terrible storm. All reached land.",
                "Boat Wind Ocean Anchor Island Sail Water",
            ),
            (
                "Keep in touch",
                "Philippians 1:1–7",
                "Paul remembered his friends with joy and thanked God for them.",
                "Letter Gift Sharing Family Smile Comforting Welcoming",
            ),
        ],
    ),
}
# Stable numeric art identifiers keep solution text out of the live display payload.
ART = {
    word: i
    for i, word in enumerate(
        [
            "Boat",
            "Rain",
            "Rainbow",
            "Mountain",
            "Ocean",
            "Bread",
            "Sheep",
            "Rock",
            "Gift",
            "Fish",
            "Wind",
            "Baby",
            "Sunrise",
            "Sun",
            "Letter",
            "Cloud",
            "Moon",
            "Tree",
            "Donkey",
            "Stars",
            "Leaf",
            "Cup",
            "Water",
            "Shield",
        ],
        1,
    )
}
TWISTS = {
    "classic": "Free sketch",
    "relay": "Relay",
    "blind": "Invisible ink",
    "finish": "Finish my sketch",
    "trio": "Three colors",
    "line": "One line",
    "mystery": "Mystery ink",
}


def chapter(room, i):
    route = TRAILS.get(room.get("trail"))
    if not route:
        return None
    step = min(2, 3 * i // (room["laps"] * len(room["levels"])))
    title, ref, text, words = route[1][step]
    return {
        "name": route[0],
        "step": step + 1,
        "title": title,
        "reference": ref,
        "text": text,
        "words": words.split(),
    }


def connect(card, beat, level):
    """Keep the story and reference together, even for a prop shared by two routes."""
    if not beat or card["answer"] not in beat["words"]:
        return False
    card.update(
        book=beat["reference"].rsplit(" ", 1)[0],
        reference=beat["reference"],
        story={
            "draw": "Which detail helped you recognize the sketch?",
            "guess": "Where would you put this in our story picture?",
            "act": "Can everyone copy the best movement?",
            "clue": "What other clue could you have given?",
        }[card["mode"]],
    )
    if card["mode"] == "guess":
        card["clues"] = [beat["title"] + " · " + card["clues"][0], *card["clues"][1:]]
    if level in ("little", "kids") and card["mode"] != "guess":
        card["instruction"] += " " + beat["text"]
    return True


def scene(room):
    i = room["round_index"]
    card = room["rounds"][i]
    beat = chapter(room, i)
    reveal = room["phase"] == "reveal"
    art = (
        ART.get(card["answer"])
        if reveal or (room["phase"] == "round" and card["mode"] == "guess")
        else None
    )
    return {
        "art": art,
        "route": beat and {k: beat[k] for k in ("name", "step", "title")},
        "beat": beat["text"] + " · " + beat["reference"]
        if beat
        and reveal
        and (
            i == len(room["rounds"]) - 1 or chapter(room, i + 1)["step"] != beat["step"]
        )
        else None,
        "adaptive": room.get("adaptive", True),
        "pace_note": room.get("pace_note", ""),
        "disconnected": room.get("phone_lost", False),
    }


def pace(room):
    room["pace_note"] = ""
    recent = room.get("round_results", [])[-2:]
    if (
        not room.get("adaptive", True)
        or len(recent) < 2
        or room["round_index"] >= len(room.get("reserves", []))
    ):
        return
    if all(r["outcome"] != "correct" for r in recent):
        room["timer_seconds"] += 15
        room["pace_note"] = "Breathing room · +15s"
    elif (
        all(r["outcome"] == "correct" and r.get("seconds", 99) < 10 for r in recent)
        and room["timer_seconds"] >= 35
        and room["levels"][room["round_index"] % len(room["levels"])]
        not in ("little", "kids")
        and room["rounds"][room["round_index"]].get("special") != "relay"
    ):
        room["timer_seconds"] -= 5
        room["pace_note"] = "Speed challenge · −5s"
