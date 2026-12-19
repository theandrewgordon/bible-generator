"""Release 5 rules and controller boundaries."""

import pytest
from test_game_show import command, play, setup_game, state

from faithsparks.services import family_journey as journey
from faithsparks.services import family_party as party
from faithsparks.services import family_trails as trails
from faithsparks.views import act_it_out as game


@pytest.mark.parametrize("size", [4, 5, 6])
@pytest.mark.parametrize("studio", [False, True])
def test_missions(size, studio):
    assert set(journey.MISSIONS) == set(trails.TRAILS) | {""}
    for trail in journey.MISSIONS:
        room = {
            "code": "FIVE",
            "journey": True,
            "trail": trail,
            "levels": ["little", "family", "expert", "kids", "little", "family"][:size],
            "laps": 3,
            "target": "classic",
            "festival": True,
            "free_sampler": False,
            "studio": studio,
            "fun": False,
        }
        party.deal(room, set())
        regular = room["rounds"][:-1]
        assert all(
            regular[i].get("circle") in journey.ACTIVITIES
            for i in range(2, len(regular), 3)
        )
        assert regular[2]["circle"] == "sketch"
        assert all(sorted(c["cast"]) == list(range(size)) for c in regular)
        if studio:
            assert all(
                c["mode"] == "draw" and c["special"] in journey.STUDIO for c in regular
            )
        room.update(
            round_index=len(regular),
            round_results=[{"answer": c["answer"]} for c in regular],
            challenge_step=0,
            stars=0,
            phase="prepare",
        )
        mission = journey.MISSIONS[trail]
        assert mission[2] in journey.state(room)["options"]
        with pytest.raises(ValueError):
            journey.finale(room, mission[3])
        assert room["stars"] == 0
        with pytest.raises(ValueError):
            journey.finale(room, mission[2])
        for i, tile in enumerate(room["tiles"]):
            if tile in journey.HUNTS[trail][1]:
                journey.collect(room, i)
            with pytest.raises(ValueError):
                journey.collect(room, i)
        journey.finale(room, mission[2])
        with pytest.raises(ValueError):
            journey.finale(room, journey.state(room)["places"])
        journey.finale(room, journey.scene_names(room))
        journey.finale(room, journey.sequences(room))
        assert party.points(room) == 275


def start(monkeypatch, **args):
    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        family_size="4",
        edition="journey",
        laps="1",
        trail="ark",
        playlist="studio",
        clock="off",
        **args,
    )
    pad = clients["couch"]
    play(code, pad, "start")
    return code, pad, clients["public"]


def test_scores_once_and_stays_private(monkeypatch):
    code, pad, public = start(monkeypatch)
    command(code, public, "simplify", True, 403)
    command(code, pad, "uncover")
    assert "secret_prompt" not in state(code, public)["viewer"]
    command(code, pad, "simplify", True, 409)
    play(code, pad, "ready")
    play(code, pad, "correct")
    s = state(code, pad)
    assert s["party"]["advance"] is None
    assert s["party"]["journey"]["activity"]["kind"] == "telephone"
    command(code, public, "participate", "done", 403)
    command(code, pad, "participate", "done")
    command(code, pad, "participate", "done", 409)
    assert state(code, pad)["family_score"] == s["family_score"] + 25
    play(code, pad, "next")
    command(code, pad, "simplify", True)
    s = state(code, pad)
    assert s["party"]["journey"]["easy"] and not s["party"]["special"]
    assert s["timer_seconds"] >= 90


def test_no_score_chase_or_spoilers(monkeypatch):
    code, pad, _ = start(monkeypatch, scoring="fun")
    assert state(code, pad)["party"]["journey"]["fun"]
    command(code, pad, "uncover")
    play(code, pad, "ready")
    play(code, pad, "correct")
    command(code, pad, "participate", "done")
    assert state(code, pad)["family_score"] == 0
    room = game._get_room(code)
    room["rounds"][0]["answer"] = "ark"
    assert "ark" not in journey.intro(room, trails.chapter(room, 0)).lower()


@pytest.mark.parametrize("kind", ["story", "build", "sounds", "memory", "lineup"])
def test_shared_steps(kind):
    cast = [2, 0, 3, 1]
    card = {"special": kind, "cast": cast}
    if kind in ("build", "sounds"):
        card.update(special=None, circle=kind)
    r = {"player_id": "p", "points": 0}
    room = {
        "rounds": [card, {}],
        "levels": ["little"] * 4,
        "round_step": 0,
        "round_index": 0,
        "phase": "reveal",
        "players": {"p": {"score": 0}},
        "round_results": [r],
        "fun": False,
    }
    if kind in ("memory", "lineup"):
        with pytest.raises(ValueError):
            journey.control(room, "participate", [])
        journey.control(
            room, "participate", cast[:3] if kind == "memory" else [1, 3, 0, 2]
        )
    else:
        for i in range(4):
            assert journey.prompt(room)["turn"] == i
            journey.control(room, "participate", "done")
    assert not journey.prompt(room)
    assert r["points"] == 25


def test_close_finish_and_no_repeat_bonus():
    results = [
        {"player_id": "p", "answer": a, "points": 100, "outcome": "correct"}
        for a in ["Ark", "Sea", "Gate", "Cup", "Sky"]
    ]
    room = {
        "rounds": [{}] * 5,
        "round_index": 4,
        "levels": ["kids"] * 4,
        "round_step": 0,
        "phase": "reveal",
        "players": {"p": {"score": 500}},
        "round_results": results,
        "last_result": results[-1],
        "fun": False,
        "kindness": False,
        "marks": [200, 400, 525],
        "bonus_used": False,
    }
    assert journey.prompt(room)["kind"] == "encore"
    journey.control(room, "participate", ["Ark", "Sea", "Gate"])
    assert room["players"]["p"]["score"] == 550
    with pytest.raises(ValueError):
        journey.control(room, "participate", ["Ark", "Sea", "Gate"])
