import time

import pytest
from test_game_show import command, play, setup_game, state

from faithsparks.services import family_adventure as adv
from faithsparks.services import family_party as party
from faithsparks.views import act_it_out as game


def table(monkeypatch, size=4):
    code, clients = setup_game(
        monkeypatch, quick_start="1", family_size=str(size), laps="2", ages="little"
    )
    phone = clients["couch"]
    play(code, phone, "start")
    return code, phone, clients["public"]


def start(code, phone):
    if state(code, phone)["round"]["mode"] != "guess":
        command(code, phone, "uncover")
    play(code, phone, "ready")


@pytest.mark.parametrize("size", [4, 5, 6])
def test_surprises_and_medals(size):
    patterns = set()
    for seed in range(30):
        room = {
            "code": str(seed),
            "levels": ["little"] * size,
            "laps": 2,
            "target": "classic",
            "free_sampler": seed % 2 == 0,
        }
        party.deal(room, set())
        regular = room["rounds"][:-1]
        pattern = [c["mode"] for c in regular]
        patterns.add(tuple(pattern))
        assert len({c["mode"] for c in regular if c.get("special")}) >= 3
        assert pattern[:-4] != pattern[4:]
        assert all(c["reference"] and c["story"] for c in room["rounds"])
        assert room["marks"][1] > size * 110
        room["round_results"] = [{"outcome": "correct"}] * len(regular)
        assert adv.medal(room, 9999) == 2
        room["round_results"].append({"outcome": "pass"})
        assert adv.medal(room, 9999) == 2
        room["round_results"][-1] = {"outcome": "correct"}
        assert adv.medal(room, room["marks"][2]) == 3
    assert len(patterns) > 12


def test_risk_time_undo_and_retry(monkeypatch):
    code, phone, public = table(monkeypatch)
    command(code, public, "power", "risk", status=403)
    command(code, phone, "power", "risk")
    command(code, phone, "power", "risk", status=409)
    start(code, phone)
    s = state(code, phone)
    assert s["timer_seconds"] == 22 and s["round"]["points_available"] == 200
    command(code, phone, "power", "time")
    assert state(code, phone)["round_deadline"] == s["round_deadline"] + 20
    command(code, phone, "power", "time", status=409)
    play(code, phone, "correct")
    assert state(code, public)["family_score"] == 200
    command(code, phone, "undo")
    s = state(code, public)
    assert (
        s["family_score"] == 0
        and s["party"]["streak"] == 0
        and not s["party"]["advance"]
    )
    command(code, phone, "undo", status=409)
    prior = s["last_result"]["answer"]
    command(code, phone, "power", "retry")
    assert state(code, phone)["phase"] == "prepare"
    assert game._get_room(code)["rounds"][0]["answer"] != prior
    assert "secret_prompt" not in state(code, phone)["viewer"]
    start(code, phone)
    play(code, phone, "pass")
    command(code, phone, "undo")
    assert state(code, phone)["family_score"] == 100


def test_automatic_and_manual_progress(monkeypatch):
    code, phone, public = table(monkeypatch)
    start(code, phone)
    play(code, phone, "correct")
    command(code, phone, "advance", status=409)
    command(code, public, "advance", status=403)
    command(code, phone, "hold")
    assert not state(code, phone)["party"]["advance"]
    command(code, phone, "auto", True)
    game._mutate_room(
        code, lambda r: r.update(advance_at=time.time() - 1, undo_until=time.time() - 1)
    )
    command(code, phone, "undo", status=409)
    command(code, phone, "advance")
    assert state(code, phone)["round_index"] == 1
    command(code, phone, "auto", False)
    start(code, phone)
    play(code, phone, "correct")
    assert not state(code, phone)["party"]["advance"]


def test_private_helper_and_free_hint(monkeypatch):
    code, phone, public = table(monkeypatch)
    used = set()
    for _ in range(4):
        start(code, phone)
        s = state(code, phone)
        if s["round"]["mode"] == "guess":
            command(code, phone, "power", "hint")
            a = state(code, phone)
            assert (
                len(a["round"]["clues"]) == 2
                and a["round"]["points_available"] == s["round"]["points_available"]
            )
            used.add("hint")
        elif "help" not in used:
            command(code, phone, "power", "help")
            assert state(code, phone)["viewer"]["helper_answer"]
            assert "helper_answer" not in state(code, public)["viewer"]
            command(code, phone, "hide-helper")
            assert "helper_answer" not in state(code, phone)["viewer"]
            used.add("help")
        play(code, phone, "correct")
        play(code, phone, "next")
    assert used == {"hint", "help"}


def test_switch_and_redeal_do_not_change_other_players(monkeypatch):
    code, phone, public = table(monkeypatch)
    cards = game._get_room(code)["rounds"]
    command(code, public, "change-mode", status=403)
    command(code, phone, "change-mode")
    switched = game._get_room(code)["rounds"]
    assert cards[0]["mode"] != switched[0]["mode"]
    assert switched[0]["mode"] != switched[4]["mode"]
    command(code, phone, "assist-level", "expert")
    after = game._get_room(code)["rounds"]
    for j in [1, 2, 3, 5, 6, 7, 8]:
        assert after[j] == cards[j]
    assert not state(code, phone)["family"]["opened"]
    start(code, phone)
    command(code, phone, "change-mode", status=409)
