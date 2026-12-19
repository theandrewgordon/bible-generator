"""Family Game Night competition rules and public ceremony data."""

from collections import Counter

TEAMS = ("gold", "blue")
MASCOTS = ("Lion", "Dolphin", "Falcon", "Bear", "Fox", "Turtle", "Owl", "Tiger")
COLORS = ("Gold", "Blue", "Coral", "Mint", "Purple", "Rose")
SOUNDS = ("Brass", "Bells", "Arcade", "Harp")
ENTRANCES = ("Bounce", "Glide", "Spin", "Rise")
DEFAULTS = {
    "gold": {
        "mascot": "Lion",
        "color": "Gold",
        "sound": "Brass",
        "entrance": "Bounce",
        "motto": "",
    },
    "blue": {
        "mascot": "Dolphin",
        "color": "Blue",
        "sound": "Bells",
        "entrance": "Glide",
        "motto": "",
    },
}
# Answers and references never leave the server until both guesses are in.
QUESTIONS = (
    (
        "How many baskets of leftovers did the disciples gather after Jesus fed the 5,000?",
        12,
        "Matthew 14:20",
    ),
    ("How many smooth stones did David choose from the stream?", 5, "1 Samuel 17:40"),
    ("How many days and nights did rain fall during the flood?", 40, "Genesis 7:12"),
    ("How many people were saved through the water in Noah’s ark?", 8, "1 Peter 3:20"),
    (
        "How many fish did the disciples count in the net after Jesus rose?",
        153,
        "John 21:11",
    ),
    ("How many times did Naaman dip in the Jordan?", 7, "2 Kings 5:14"),
    (
        "How many years did Jacob serve for Rachel before his first wedding?",
        7,
        "Genesis 29:20–23",
    ),
    ("How old was Jesus when his parents found him in the temple?", 12, "Luke 2:42–46"),
    (
        "How many silver coins did Judas receive for betraying Jesus?",
        30,
        "Matthew 26:15",
    ),
    (
        "How many men remained with Gideon after the test at the water?",
        300,
        "Judges 7:7",
    ),
    ("How many years did Israel eat manna?", 40, "Exodus 16:35"),
    ("How many stone water jars stood at the wedding at Cana?", 6, "John 2:6"),
)


def competition(room):
    return (
        room.get("game_type") == "family_game_night"
        and room.get("team_mode")
        and room.get("scoring_style", "competitive") == "competitive"
    )


def balance(rounds):
    """Try both orientations of each pair. Preserve the deck and avoid mode runs."""
    n = len(rounds) // 2
    weights = {"easy": 0, "medium": 1, "hard": 2}
    best = None
    if n > 10:
        return
    for mask in range(1 << n):
        order = [i ^ ((mask >> (i // 2)) & 1) for i in range(n * 2)]
        cards = [rounds[i] for i in order]
        if any(
            a["mode"] == b["mode"] == c["mode"]
            for a, b, c in zip(cards, cards[1:], cards[2:])
        ):
            continue
        modes = Counter()
        difficulty = known = 0
        for i, card in enumerate(cards):
            side = 1 if i % 2 else -1
            modes[card["mode"]] += side
            difficulty += side * weights.get(card.get("difficulty"), 1)
            known += side * {"famous": 0, "known": 1, "discovery": 2}.get(
                card.get("familiarity"), 1
            )
        cost = (
            abs(difficulty) * 3 + abs(known) + sum(map(abs, modes.values())),
            mask.bit_count(),
        )
        if best is None or cost < best[0]:
            best = cost, cards
    if best:
        rounds[: 2 * n] = best[1]


def duel(room, sudden):
    number = room.get("duel_count", 0)
    idx = (
        int(room["created_at"]) + number + room.get("completion_number", 0) * 3
    ) % len(QUESTIONS)
    room.update(
        phase="duel",
        duel_count=number + 1,
        duel={"index": idx, "sudden": sudden, "guesses": {}},
        active_team_id=None,
        active_player_id=None,
        round_index=len(room["rounds"]) - 1,
    )
    for key in (
        "last_result",
        "drawing_data",
        "round_deadline",
        "draw_answers",
        "round_started_at",
    ):
        room.pop(key, None)


def lock(room, team, value):
    duel_data = room["duel"]
    guesses = duel_data["guesses"]
    if (
        team not in TEAMS
        or team in guesses
        or type(value) is not int
        or not 0 <= value <= 9999
    ):
        raise ValueError("Enter one whole number from 0 to 9999 per team.")
    guesses[team] = value
    if len(guesses) < 2:
        return
    _, answer, ref = QUESTIONS[duel_data["index"]]
    a, b = (abs(guesses[t] - answer) for t in TEAMS)
    winner = "gold" if a < b else "blue" if b < a else None
    duel_data.update(winner=winner, answer=answer, reference=ref)
    if winner:
        room["team_score_adjustments"][winner] += 100
    room["round_results"].append(
        {
            "mode": "duel",
            "answer": str(answer),
            "reference": ref,
            "team_id": winner,
            "points": 100 if winner else 0,
            "outcome": "correct" if winner else "tie",
            "round_index": room["round_index"],
        }
    )


def public_duel(room):
    item = room.get("duel")
    if not item or room["phase"] != "duel":
        return None
    data = {
        "question": QUESTIONS[item["index"]][0],
        "sudden": item["sudden"],
        "locked": list(item["guesses"]),
    }
    if "answer" in item:
        data.update({k: item[k] for k in ("answer", "winner", "reference", "guesses")})
    return data


def favorite(room, category):
    counts = Counter(room.get("ballots", {}).get(category, {}).values())
    return sorted(k for k, v in counts.items() if v == max(counts.values()))


def drawings(room):
    return [
        {"round": r["round_index"] + 1, "answer": r["answer"]}
        for r in room.get("round_results", [])
        if r.get("mode") == "draw" and r.get("has_art") and r["outcome"] != "skipped"
    ]


def awards(room, teams):
    """Award measured achievements only. Shared phones earn team awards."""
    if room.get("family_names"):
        return family_awards(room) or [
            {
                "title": "Game Night Crew",
                "who": "Everyone",
                "detail": "Thanks for playing together!",
            }
        ]
    names = {t["id"]: t["name"] for t in teams}
    players = {
        k: p["name"] for k, p in room["players"].items() if not p.get("controller_role")
    }
    if not room.get("team_mode"):
        names = players
    cards = []

    def award(title, who, detail):
        if who:
            cards.append({"title": title, "who": who, "detail": detail})

    streak = Counter()
    best = Counter()
    fastest = {}
    art = Counter()
    clues = {}
    scripture = Counter()
    totals = Counter()
    deficit = Counter()
    for r in room.get("round_results", []):
        key = r.get("team_id" if room.get("team_mode") else "player_id")
        if key not in names or r.get("outcome") == "skipped":
            continue
        mode = r["mode"]
        success = r["outcome"] == "correct" or r.get("correct_guesses", 0) > 0
        totals.update(r.get("team_gains", {key: r.get("points", 0)}))
        for k in names:
            deficit[k] = max(deficit[k], max(totals.values()) - totals[k])
        if mode == "act":
            streak[key] = streak[key] + 1 if success else 0
            best[key] = max(best[key], streak[key])
        if not success:
            continue
        if mode == "draw":
            art[key] += max(1, r.get("correct_guesses", 0))
        if mode == "guess":
            clues[key] = min(clues.get(key, 99), r.get("clues_used", 1))
        if r.get("reference"):
            scripture[key] += 1
        if r.get("seconds"):
            fastest[key] = min(fastest.get(key, 9999), r["seconds"])

    def leaders(title, values, detail, choose=max):
        if values:
            value = choose(values.values())
            if value:
                award(
                    title,
                    " & ".join(names[k] for k, v in values.items() if v == value),
                    detail.format(value),
                )

    leaders("Master Artist", art, "Successful guesses · {}")
    leaders("Drama Champion", best, "Acting streak · {}")
    leaders("Bible Detective", clues, "Fewest clues · {}", min)
    leaders("Lightning Round", fastest, "Fastest correct call · {}s", min)
    leaders("Scripture Star", scripture, "Bible cards solved · {}")
    if competition(room):
        comeback = {
            t["id"]: deficit[t["id"]]
            for t in teams
            if all(t["score"] > o["score"] for o in teams if o != t)
        }
        leaders("Comeback Champion", comeback, "Came back from {} points down")
    spirit = favorite(room, "spirit")
    award(
        "Team Spirit",
        " & ".join(names[k] for k in spirit if k in names),
        "Chosen by the family",
    )
    for d in drawings(room):
        if str(d["round"]) in favorite(room, "art"):
            award(
                "Masterpiece of the Night",
                d["answer"],
                f"Round {d['round']} · Family vote",
            )
    for r in room.get("round_results", []):
        if r.get("mode") != "draw":
            continue
        for choice in favorite(room, "fun" + str(r.get("round_index", -1))):
            award("Funniest Guess", choice, "The answer was " + r["answer"])
    if not cards:
        award("Game Night Crew", "Everyone", "Thanks for playing together!")
    return cards


def family_order(room):
    """Avoid repeating a child's activity when a mixed deck cycles with the seats."""
    seats = room["family_names"]
    remaining = list(room["rounds"])
    dealt = []
    used = Counter()
    while remaining:
        seat = len(dealt) % len(seats)
        previous = dealt[-1]["mode"] if dealt else None

        def cost(card, seat=seat, previous=previous):
            mode = card["mode"]
            return (used[seat, mode], mode == previous)

        card = min(remaining, key=cost)
        remaining.remove(card)
        used[seat, card["mode"]] += 1
        dealt.append(card)
    room["rounds"] = dealt


def family_turn(room):
    names = room["family_names"]
    index = room["round_index"]
    start = room.get("family_start", 0)
    order = names[start:] + names[:start]
    seat = index % len(order)
    buddy = room["partners"][seat] if room.get("voyage") else -1
    if buddy < 0:
        buddy = seat - 1
    return {
        "order": order,
        "lead": order[seat],
        "next": order[(seat + 1) % len(order)]
        if index + 1 < len(room["rounds"])
        else None,
        "buddy": order[buddy] if room.get("buddy") else None,
        "opened": bool(room.get("card_open")),
    }


def family_awards(room):
    order = family_turn(room)["order"]
    roles = {
        "act": "Actor",
        "clue": "Word wizard",
        "draw": "Artist",
        "guess": "Clue captain",
    }
    cards = []
    for seat, name in enumerate(order):
        regular = len(room["rounds"]) - int(bool(room.get("laps")))
        turns = room["round_results"][seat : regular : len(order)]
        if turns:
            cards.append(
                {
                    "title": roles[turns[0]["mode"]],
                    "who": name,
                    "detail": "Led " + " · ".join(t["answer"] for t in turns),
                }
            )
    return cards
