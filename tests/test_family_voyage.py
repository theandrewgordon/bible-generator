import pytest

from faithsparks.services import family_journey as journey
from faithsparks.services import family_party as party
from faithsparks.services import family_voyage as voyage


@pytest.mark.parametrize("size", [4, 5, 6])
@pytest.mark.parametrize("laps", [1, 2, 3])
def test_routes(size, laps):
    for trail in journey.MISSIONS:
        room = {
            "code": "VOYAGE",
            "journey": True,
            "voyage": True,
            "trail": trail,
            "levels": ["family"] * size,
            "laps": laps,
            "target": "classic",
            "festival": True,
            "free_sampler": False,
            "studio": False,
            "fun": False,
            "interests": ["draw", "act", "guess", "clue", "", ""][:size],
            "partners": [-1] * size,
        }
        party.deal(room, set())
        cards = room["rounds"][:-1]
        for i in range(size):
            assert any(c["mode"] in ("act", "draw") for c in cards[i::size])
        for i in range(len(cards)):
            room.update(round_index=i, phase="reveal")
            assert len(list(journey.tasks(room))) == int(i % 3 == 2)
        room.update(
            round_index=len(cards),
            round_results=[{"answer": c["answer"], "mode": c["mode"]} for c in cards],
            challenge_step=0,
            stars=0,
            phase="prepare",
        )
        targets = journey.HUNTS[trail][1]
        assert journey.state(room)["scenes"] == []
        for t in targets:
            index = next(
                i
                for i, v in enumerate(room["tiles"])
                if t == v and i not in room["found"]
            )
            journey.collect(room, index)
            with pytest.raises(ValueError):
                journey.collect(room, index)
        journey.finale(room, journey.MISSIONS[trail][2])
        journey.control(room, "arrange", 2)
        assert journey.state(room)["selected"] == [2]
        journey.finale(room, [])
        assert room["feedback"] and not room["selected"]
        journey.finale(room, journey.scene_names(room))
        journey.finale(room, journey.sequences(room))
        room["phase"] = "finished"
        assert len(journey.state(room)["scenes"]) == 3
        assert room["stars"] == 3 and not room["feedback"]


def test_secret_ballot():
    room = {
        "easy": False,
        "voyage": True,
        "phase": "reveal",
        "round_index": 0,
        "rounds": [{"circle": "choose"}, {}],
        "trail": "ark",
        "levels": ["family"] * 4,
        "partners": [-1] * 4,
        "round_step": 0,
        "map_art": [1, 2, 3],
        "fun": True,
    }
    voyage.reset(room)
    for i in range(4):
        assert journey.state(room)["poll"] is None
        journey.control(room, "participate", i % 2)
    assert journey.state(room)["poll"] == [2, 2]


def test_preferences_and_controller_boundary(monkeypatch):
    from test_game_show import command, play, setup_game, state

    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        edition="voyage",
        family_size="4",
        laps="2",
        trail="ark",
        interest1="draw",
        partner1="2",
        seat3="Grace",
    )
    phone, tv = clients["couch"], clients["public"]
    play(code, phone, "start")
    assert state(code, tv)["family"]["buddy"] == "Grace"
    assert state(code, phone)["round"]["mode"] == "draw"
    command(code, tv, "arrange", 1, status=403)
    command(code, tv, "countdown", True, status=403)
    command(code, phone, "uncover")
    assert "secret_prompt" not in state(code, tv)["viewer"]


@pytest.mark.parametrize("kind", ["memory", "lineup"])
def test_recover_order(kind):
    room = {
        "phase": "reveal",
        "voyage": True,
        "round_index": 0,
        "rounds": [{"circle": kind, "cast": [2, 0, 3, 1]}, {}],
        "levels": ["family"] * 4,
        "round_step": 0,
        "fun": True,
    }
    voyage.reset(room)
    for index in (0, 1, 2):
        journey.control(room, "arrange", index)
    journey.control(room, "participate", [0, 1, 2])
    assert room["feedback"] and not room["selected"] and room["round_step"] == 0
    with pytest.raises(ValueError):
        journey.control(room, "arrange", 4)
    for index in [0, 0, 2]:
        journey.control(room, "arrange", index)
    assert room["selected"] == [2]
    journey.control(
        room, "participate", [2, 0, 3] if kind == "memory" else [1, 3, 0, 2]
    )
    assert not journey.prompt(room)
