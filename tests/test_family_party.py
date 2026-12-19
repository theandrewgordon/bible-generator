from collections import Counter

import pytest
from test_act_it_out import _create_family_room, _prime, app
from test_game_show import command, play, setup_game, state

from faithsparks.services import family_party as party
from faithsparks.services.game_content import canonical_answer, load_family_game_content
from faithsparks.views import act_it_out as game


def test_editorial_rules():
    for p in load_family_game_content()["records"]:
        if "clue" in p["modes"]:
            assert p["instructions"]["clue"].startswith("Describe")
    for mode in party.MODES:
        assert (
            len(
                {
                    canonical_answer(p["answer"])
                    for p in party.candidates(False)
                    if mode in p["instructions"]
                }
            )
            >= 250
        )
    for p in party.pictures():
        assert len(set(p["progressive_clues"])) == 4
        assert len(set(p["forbidden_words"])) >= 3
        for clue in p["progressive_clues"]:
            assert (
                f" {canonical_answer(p['answer'])} "
                not in f" {canonical_answer(clue)} "
            ), (p["answer"], clue)


@pytest.mark.parametrize("size", [4, 5, 6])
@pytest.mark.parametrize("laps", [1, 2, 3])
def test_deals(size, laps):
    for seed in range(12):
        room = {
            "code": str(seed),
            "levels": [party.LEVELS[seed % 4]] * size,
            "laps": laps,
            "free_sampler": laps < 3,
            "target": "classic",
        }
        party.deal(room, set())
        cards = room["rounds"]
        assert len(cards) == size * laps + 1
        assert cards[-1]["special"] == "finale" and cards[-1]["mode"] == "guess"
        assert (
            len({canonical_answer(p["answer"]) for p in cards + room["reserves"]})
            == 2 * size * laps + 1
        )
        for seat in range(size):
            assert len({p["mode"] for p in cards[seat:-1:size]}) == laps
        if seed % 4 == 0:
            assert all(p["prompt_id"].startswith("picture-") for p in cards)


@pytest.mark.parametrize("size", [4, 5, 6])
def test_play_party(monkeypatch, size):
    code, c = setup_game(
        monkeypatch,
        quick_start="1",
        family_size=str(size),
        laps="2",
        level1="little",
        level2="expert",
    )
    phone = c["couch"]
    public = c["public"]
    play(code, phone, "start")
    leads = Counter()
    score = 0
    for i in range(size * 2 + 1):
        card = state(code, phone)
        if i == 0:
            command(code, public, "swap", status=403)
            first = game._get_room(code)["rounds"][i]
            command(code, phone, "swap")
            assert game._get_room(code)["rounds"][i]["answer"] != first["answer"]
            command(code, phone, "swap", status=409)
        if i == size:
            assert not card["party"]["can_swap"]
        if i < size * 2:
            leads[card["family"]["lead"]] += 1
        else:
            assert card["party"]["finale"]
        if card["round"]["mode"] != "guess":
            command(code, phone, "uncover")
            assert "secret_prompt" not in state(code, public)["viewer"]
        play(code, phone, "ready")
        active = state(code, phone)
        assert active["party"]["streak"] == i
        score += active["round"]["points_available"]
        play(code, phone, "correct")
        if i == 0:
            command(code, phone, "kindness")
            command(code, phone, "kindness", status=409)
            score += 25
        assert state(code, public)["family_score"] == score
        play(code, phone, "next")
    assert set(leads.values()) == {2} and len(leads) == size
    assert len(state(code, phone)["show"]["awards"]) == size
    play(code, phone, "play-again")
    again = state(code, phone)
    assert (
        again["party"]["can_swap"]
        and again["family_score"] == 0
        and not again["party"]["kindness"]
    )


def test_rescue_and_streak():
    room = {
        "rounds": [{"mode": "guess", "special": "finale"}],
        "round_index": 0,
        "family_goal": 500,
        "round_results": [{"points": 300}],
        "kindness": False,
        "normal_time": 45,
        "streak": 0,
        "clue_index": 3,
    }
    party.prepare(room)
    assert room["rounds"][0]["special"] == "rescue"
    assert party.points(room) == 200
    room["rounds"][0] = {"mode": "draw", "special": "speed"}
    party.prepare(room)
    assert room["timer_seconds"] == 20
    room["streak"] = 2
    assert party.points(room) == 125


def test_free_choices(monkeypatch):
    monkeypatch.setattr(game, "get_user_doc", lambda _: {})
    monkeypatch.setattr(game, "db", lambda: None)
    host = app.test_client()
    _prime(host, "guest@example.test")
    params = {
        "quick_start": "1",
        "control_mode": "couch",
        "family_size": "6",
        "laps": "2",
    }
    for invalid, expected in [
        ({"laps": "3"}, 403),
        ({"level1": "invalid"}, 400),
        ({"target": "invalid"}, 400),
    ]:
        assert (
            _create_family_room(host, **(params | invalid))[0].status_code == expected
        )
    _, code = _create_family_room(host, **params)
    room = game._get_room(code)
    assert room["free_sampler"] and len(room["rounds"]) == 13
    allowed = {p["id"] for p in party.candidates(True)}
    assert all(
        card["prompt_id"] in allowed for card in room["rounds"] + room["reserves"]
    )
