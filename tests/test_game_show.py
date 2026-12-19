from collections import Counter
from copy import deepcopy

import pytest
from test_act_it_out import CSRF, PNG_1X1, _create_family_room, _post, _prime, app

from faithsparks.services import game_show as show
from faithsparks.views import act_it_out as game


def setup_game(
    monkeypatch,
    mode="couch",
    length=15,
    game_mode="act",
    style="competitive",
    **options,
):
    monkeypatch.setattr(
        game, "get_user_doc", lambda _: {"purchases": {"family_game_night": True}}
    )
    monkeypatch.setattr(game, "db", lambda: None)
    host = app.test_client()
    _prime(host, "show@example.test")
    _, code = _create_family_room(
        host,
        control_mode=mode,
        game_mode=game_mode,
        round_count=str(length),
        scoring_style=style,
        **options,
    )
    with host.session_transaction() as sess:
        tokens = sess["family_game_pairing_tokens"][code]
    clients = {"owner": host, "public": app.test_client()}
    _prime(clients["public"])
    for role, token in tokens.items():
        phone = app.test_client()
        _prime(phone)
        assert (
            _post(
                phone,
                f"/family-game-night/controller/{code}",
                data={"csrf_token": CSRF, "pairing_token": token},
            ).status_code
            == 302
        )
        clients[role] = phone
    return code, clients


def state(code, client):
    return client.get(f"/api/group-games/act-it-out/rooms/{code}").get_json()


def play(code, client, action, status=200):
    result = _post(
        client, f"/api/group-games/act-it-out/rooms/{code}/{action}", json={}
    )
    assert result.status_code == status, result.data[:250]


def command(code, client, action, value=None, status=200, **extra):
    payload = {
        "key": state(code, client)["show"]["key"],
        "action": action,
        "value": value,
        **extra,
    }
    response = _post(client, f"/api/family-game-night/rooms/{code}/show", json=payload)
    assert response.status_code == status, response.data[:250]


@pytest.mark.parametrize("mode", ["couch", "team_auto"])
@pytest.mark.parametrize("length", [10, 15, 20])
def test_equal_turns_sealed_guesses_overtime_and_rematch(monkeypatch, mode, length):
    code, clients = setup_game(monkeypatch, mode, length)
    remote = clients.get("couch") or clients["gold"]
    other = clients.get("couch") or clients["blue"]
    public = clients["public"]
    play(code, remote, "start")
    turns = []
    for i in range(length // 2 * 2):
        turns.append(state(code, public)["active_team_id"])
        actor, judge = (other, remote) if i % 2 else (remote, other)
        play(code, actor, "ready")
        play(code, judge, "pass")
        play(code, judge, "next")
    assert turns == ["gold", "blue"] * (length // 2)
    s = state(code, public)
    assert s["phase"] == "duel" and not s["round"]
    assert s["show"]["duel"]["sudden"] == (length % 2 == 0)
    command(code, public, "lock", 1, 403, team="gold")
    if mode == "team_auto":
        command(code, remote, "lock", 1, 403, team="blue")
    command(code, remote, "lock", True, 409, team="gold")
    command(code, remote, "lock", 19, team="gold")
    command(code, remote, "lock", 10, 409, team="gold")
    for client in clients.values():
        d = state(code, client)["show"]["duel"]
        assert d["locked"] == ["gold"] and "guesses" not in d and "answer" not in d
    command(code, other, "lock", 19, team="blue")
    command(code, remote, "duel-next")
    d = state(code, public)["show"]["duel"]
    assert d["sudden"] and not d["locked"]
    assert d["question"] != s["show"]["duel"]["question"]
    command(code, remote, "lock", 1, team="gold")
    command(code, other, "lock", 9999, team="blue")
    assert state(code, public)["show"]["duel"]["winner"] == "gold"
    command(code, remote, "duel-next")
    finished = state(code, public)
    assert finished["phase"] == "finished"
    assert [t["score"] for t in finished["teams"]] == [100, 0]
    command(code, remote, "vote", "blue", category="spirit")
    play(code, remote, "play-again")
    assert not state(code, remote)["show"]["ballots"]
    play(code, remote, "start")
    assert state(code, public)["active_team_id"] == "blue"


def test_coop_gets_all_fifteen_cards(monkeypatch):
    code, c = setup_game(monkeypatch, style="cooperative")
    p = c["couch"]
    play(code, p, "start")
    for _ in range(15):
        play(code, p, "ready")
        play(code, p, "pass")
        play(code, p, "next")
    assert state(code, p)["phase"] == "finished"


def test_team_customization_remote_pause_resume_and_votes(monkeypatch):
    code, c = setup_game(monkeypatch, "team_auto", 10, "draw")
    gold, blue, public = c["gold"], c["blue"], c["public"]
    settings = {
        "gold": "Mighty Foxes",
        "blue": "Eagles",
        "styles": deepcopy(show.DEFAULTS),
    }
    url = f"/api/family-game-night/rooms/{code}/teams/names"
    assert _post(blue, url, json=settings).status_code == 403
    settings["styles"]["gold"].update(
        color="Blue", mascot="Fox", sound="Harp", entrance="Rise"
    )
    assert _post(gold, url, json=settings).status_code == 400
    settings["styles"]["gold"].update(color="Coral", motto="All together!")
    assert _post(gold, url, json=settings).status_code == 200
    assert state(code, public)["show"]["styles"] == settings["styles"]
    for key in ["effects", "motion", "music"]:
        command(code, public, key, True, 403)
        command(code, blue, key, True, 403)
        command(code, gold, key, True)
    command(code, gold, "qr", True, 409)
    play(code, gold, "start")
    play(code, gold, "ready")
    play(code, gold, "start", 409)
    old = state(code, gold)
    assert (
        _post(
            gold,
            f"/api/group-games/act-it-out/rooms/{code}/drawing",
            json={"drawing": PNG_1X1},
        ).status_code
        == 200
    )
    command(code, gold, "pause")
    assert not state(code, public)["round_deadline"]
    play(code, blue, "correct", 409)
    command(code, gold, "resume")
    assert state(code, gold)["round"]["turn"] == old["round"]["turn"]
    assert state(code, gold)["round"]["drawing"] == PNG_1X1
    command(code, gold, "pause", status=409, key=old["show"]["key"] + "x")
    play(code, blue, "correct")
    command(code, gold, "spoken", "<bad>", 409)
    command(code, gold, "spoken", "Space potato")
    command(code, public, "vote", "Space potato", 403, category="fun0")
    command(code, blue, "vote", "Space potato", category="fun0")
    assert state(code, public)["show"]["funny"] == ["Space potato"]
    command(code, gold, "replay")
    play(code, gold, "end")
    command(code, gold, "vote", "99", 409, category="art")
    command(code, blue, "vote", "1", category="art")
    command(code, blue, "vote", "gold", category="spirit")
    command(code, blue, "vote", "blue", category="spirit")
    command(code, gold, "page", "masterpiece")
    command(code, gold, "page", 0)
    awards = {a["title"]: a["who"] for a in state(code, public)["show"]["awards"]}
    assert awards["Team Spirit"] == "Eagles"
    assert awards["Funniest Guess"] == "Space potato"
    assert awards["Master Artist"] == "Mighty Foxes"
    assert "Masterpiece of the Night" in awards
    assert "ballots" not in game._public_room(game._get_room(code), code)


def test_balance_does_not_change_deck_or_create_three_in_a_row():
    deck = [
        {"id": i, "mode": ("draw", "act")[i % 2], "difficulty": ("easy", "hard")[i % 2]}
        for i in range(20)
    ]
    show.balance(deck)
    assert sorted(c["id"] for c in deck) == list(range(20))
    assert Counter(c["difficulty"] for c in deck[::2]) == Counter(
        c["difficulty"] for c in deck[1::2]
    )
    assert all(len({c["mode"] for c in deck[i : i + 3]}) > 1 for i in range(18))


def test_hosted_guesses_private_until_reveal_and_one_team_credit(monkeypatch):
    code, c = setup_game(monkeypatch, "hosted", 10, "draw")
    host = c["host"]
    public = c["public"]
    command(code, host, "qr", False)
    assert state(code, public)["show"]["tv"]["qr"] is False
    phones = {}
    for n in range(5):
        player = app.test_client()
        _prime(player)
        joined = _post(
            player,
            f"/group-games/act-it-out/join/{code}",
            data={"csrf_token": CSRF, "player_name": f"Guest {n}"},
        )
        assert joined.status_code == 302
        phones[state(code, player)["viewer"]["player_id"]] = player
    play(code, host, "start")
    api = f"/api/group-games/act-it-out/rooms/{code}"
    s = state(code, host)
    answer = s["viewer"]["secret_prompt"]["answer"]
    wrong = next(x for x in s["round"]["choices"] if x != answer)
    guessers = [p for k, p in phones.items() if k != s["active_player_id"]]
    for i, phone in enumerate(guessers):
        response = _post(
            phone, api + "/guess", json={"choice": wrong if i == 3 else answer}
        )
        assert response.status_code == 200
        view = state(code, public)
        assert view["round"]["answer"] is None and not view["last_result"]
        assert all(t["score"] == 0 for t in view["teams"])
    play(code, host, "pass")
    revealed = state(code, public)
    assert [t["score"] for t in revealed["teams"]] == [100, 100]
    assert revealed["last_result"]["wrong"] == [wrong]
    assert Counter(revealed["last_result"]["guesses"]) == Counter({answer: 3, wrong: 1})
    command(code, guessers[0], "vote", answer, 409, category="fun0")
    command(code, guessers[0], "vote", wrong, category="fun0")
    assert state(code, public)["show"]["funny"] == [wrong]
    play(code, host, "next")
    assert not state(code, public)["last_result"]
    play(code, host, "end")
    assert "Funniest Guess" in {
        a["title"] for a in state(code, public)["show"]["awards"]
    }


def test_award_metrics_and_comeback():
    room = {
        "team_mode": True,
        "game_type": "family_game_night",
        "players": {},
        "round_results": [],
    }
    teams = [
        {"id": "gold", "name": "Lions", "score": 300},
        {"id": "blue", "name": "Dolphins", "score": 100},
    ]
    for team, mode, seconds in [
        ("blue", "guess", 4),
        ("gold", "act", 9),
        ("gold", "act", 6),
        ("gold", "guess", 5),
    ]:
        room["round_results"].append(
            {
                "team_id": team,
                "mode": mode,
                "seconds": seconds,
                "points": 100,
                "outcome": "correct",
                "reference": "Mark 1",
                "clues_used": 1 if team == "gold" else 2,
            }
        )
    awards = {a["title"]: a for a in show.awards(room, teams)}
    assert awards["Comeback Champion"]["who"] == "Lions"
    assert awards["Drama Champion"]["detail"].endswith("2")
    assert awards["Bible Detective"]["who"] == "Lions"
    assert awards["Scripture Star"]["who"] == "Lions"
    assert awards["Lightning Round"]["who"] == "Dolphins"


@pytest.mark.parametrize("size", [4, 5, 6])
def test_family_rotation(monkeypatch, size):
    code, clients = setup_game(
        monkeypatch, quick_start="1", family_size=str(size), seat1="Sam"
    )
    phone, tv = clients["couch"], clients["public"]
    assert "secret_prompt" not in state(code, phone)["viewer"]
    play(code, phone, "start")
    order = ["Sam"] + [f"Player {i}" for i in range(2, size + 1)]
    for i in range(10):
        card = state(code, phone)
        assert card["phase"] == "prepare"
        assert card["family"]["lead"] == order[i % size]
        assert not card["round_deadline"]
        assert "secret_prompt" not in card["viewer"]
        guess = card["round"]["mode"] == "guess"
        if not guess:
            play(code, phone, "ready", 409)
            command(code, tv, "uncover", status=403)
            command(code, phone, "buddy")
            assert state(code, tv)["family"]["buddy"] == order[(i - 1) % size]
            assert "secret_prompt" not in state(code, tv)["viewer"]
            assert state(code, phone)["viewer"]["secret_prompt"]["answer"]
        play(code, phone, "ready")
        assert "secret_prompt" not in state(code, phone)["viewer"]
        if guess:
            play(code, phone, "show-answer")
            assert state(code, phone)["viewer"]["secret_prompt"]["answer"]
        display = phone.get(
            f"/api/group-games/act-it-out/rooms/{code}",
            headers={"X-Family-Display": "1"},
        ).get_json()
        assert "secret_prompt" not in display["viewer"]
        play(code, phone, "correct")
        assert state(code, tv)["family_score"] == (i + 1) * 100
        play(code, phone, "next")
    end = state(code, tv)
    assert end["phase"] == "finished" and end["family_goal"] == 600
    assert [a["who"] for a in end["show"]["awards"]] == order
    command(code, phone, "page", size - 1)
    play(code, phone, "play-again")
    assert state(code, phone)["family"]["lead"] == order[10 % size]


def test_family_sampler(monkeypatch):
    monkeypatch.setattr(game, "get_user_doc", lambda _: {})
    monkeypatch.setattr(game, "db", lambda: None)
    host = app.test_client()
    _prime(host, "sampler@example.test")
    for invalid in [
        {"family_size": "7"},
        {"seat1": "Sam", "seat2": "sam"},
        {"seat1": "<script>"},
    ]:
        params = {
            "quick_start": "1",
            "control_mode": "couch",
            "family_size": "5",
            "pace": "relaxed",
        }
        assert _create_family_room(host, **(params | invalid))[0].status_code == 400
    _, code = _create_family_room(host, **params)
    room = game._get_room(code)
    assert room["free_sampler"] and room["timer_seconds"] == 75
    assert len(room["rounds"]) == 10


def test_activity_rotation_breaks_four_seat_cycle():
    modes = ["act", "draw", "guess", "clue"] * 2
    room = {"family_names": list("ABCD"), "rounds": [{"mode": m} for m in modes]}
    show.family_order(room)
    dealt = [card["mode"] for card in room["rounds"]]
    assert Counter(dealt) == Counter(modes)
    assert all(dealt[i] != dealt[i + 4] for i in range(4))
