import time
from pathlib import Path
from xml.etree import ElementTree

import pytest
from test_game_show import command, play, setup_game, state

from faithsparks.services import family_party as party
from faithsparks.services import family_trails as trails
from faithsparks.views import act_it_out as game


@pytest.mark.parametrize("trail", trails.TRAILS)
@pytest.mark.parametrize("size", [4, 5, 6])
def test_route(trail, size):
    for laps in range(1, 4):
        room = {
            "code": f"{trail}{size}",
            "levels": ["family"] * size,
            "laps": laps,
            "free_sampler": laps < 3,
            "target": "classic",
            "trail": trail,
        }
        party.deal(room, set())
        cards = room["rounds"]
        assert {trails.chapter(room, i)["step"] for i in range(len(cards))} == {1, 2, 3}
        assert all(c["answer"] in trails.ART for c in cards if c["mode"] == "guess")
        assert (
            len({c["answer"] for c in cards + room["reserves"]}) == 2 * laps * size + 1
        )
        for i, card in enumerate(cards):
            room.update(round_index=i, phase="prepare")
            assert not trails.scene(room)["art"]
            room.update(phase="round")
            assert not trails.scene(room)["beat"]
            if card["mode"] != "guess":
                assert not trails.scene(room)["art"]
        room.update(phase="reveal")
        assert trails.TRAILS[trail][1][2][1] in trails.scene(room)["beat"]


def test_art_and_props():
    answers = {p["answer"] for p in party.pictures()}
    for _, chapters in trails.TRAILS.values():
        for _, _, _, words in chapters:
            assert set(words.split()) <= answers
            assert set(words.split()) & trails.ART.keys()
    for word, key in trails.ART.items():
        assert word in answers
        assert (
            ElementTree.parse(
                Path(__file__).parents[1] / f"static/adventure/panel-{key}.svg"
            )
            .getroot()
            .get("viewBox")
            == "0 0 320 200"
        )


def test_drawing_and_reconnection(monkeypatch):
    code, clients = setup_game(
        monkeypatch, quick_start="1", family_size="4", laps="1", trail="ark"
    )
    phone = clients["couch"]
    play(code, phone, "start")

    def draw_first(room):
        idx = next(i for i, c in enumerate(room["rounds"]) if c["mode"] == "draw")
        room["rounds"][0], room["rounds"][idx] = room["rounds"][idx], room["rounds"][0]

    game._mutate_room(code, draw_first)
    command(code, clients["public"], "twist", "blind", status=403)
    command(code, phone, "twist", "invalid", status=409)
    for twist in trails.TWISTS:
        command(code, phone, "twist", twist)
        assert state(code, phone)["party"]["special"] == (
            None if twist == "classic" else twist
        )
    command(code, phone, "uncover")
    command(code, phone, "twist", "relay", status=409)
    play(code, phone, "ready")
    turn = state(code, phone)["round"]["turn"]
    game._mutate_room(code, lambda r: r.update(phone_check=time.time() - 14))
    tv = (
        clients["public"]
        .get(
            f"/api/group-games/act-it-out/rooms/{code}",
            headers={"X-Family-Display": "1"},
        )
        .get_json()
    )
    assert tv["phase"] == "paused" and tv["party"]["disconnected"]
    assert not tv["viewer"].get("secret_prompt")
    command(code, phone, "resume")
    assert state(code, phone)["round"]["turn"] == turn
    assert not state(code, phone)["party"]["disconnected"]


def test_adaptive_pace():
    room = {
        "levels": ["family"],
        "round_index": 2,
        "round_results": [{"outcome": "pass"}] * 2,
        "rounds": [{}] * 3,
        "reserves": [{}] * 3,
        "timer_seconds": 45,
    }
    trails.pace(room)
    assert room["timer_seconds"] == 60
    room.update(
        timer_seconds=45, round_results=[{"outcome": "correct", "seconds": 5}] * 2
    )
    trails.pace(room)
    assert room["timer_seconds"] == 40
    room.update(adaptive=False, timer_seconds=45)
    trails.pace(room)
    assert room["timer_seconds"] == 45


def test_seat_votes(monkeypatch):
    code, clients = setup_game(monkeypatch, quick_start="1", family_size="4", laps="1")
    phone = clients["couch"]
    play(code, phone, "start")
    if state(code, phone)["round"]["mode"] != "guess":
        command(code, phone, "uncover")
    play(code, phone, "ready")
    play(code, phone, "correct")

    def finish(r):
        r["round_results"][0].update(mode="draw", has_art=True)
        game._finish_room(r)

    game._mutate_room(code, finish)
    for seat in range(4):
        command(code, phone, "vote", "1", category="art", seat=seat)
        command(code, phone, "vote", "1", category="art", seat=seat, status=409)
    assert state(code, phone)["show"]["votes"] == 4
