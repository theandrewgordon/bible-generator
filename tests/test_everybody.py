from test_game_show import command, play, setup_game, state

from faithsparks.services import family_party as party
from faithsparks.services import family_trails as trails
from faithsparks.views import act_it_out as game


def test_adventures_and_rematches():
    assert len(trails.TRAILS) >= 15
    cooperative = {
        "relay",
        "finish",
        "chain",
        "story",
        "sculpture",
        "orchestra",
        "director",
        "memory",
        "lineup",
        "vote",
    }
    for route in trails.TRAILS:
        for n in (4, 5, 6):
            room = {
                "code": route,
                "trail": route,
                "levels": ["little"] * n,
                "laps": 2,
                "target": "classic",
                "free_sampler": n != 5,
                "festival": True,
            }
            previous = None
            for count in range(7):
                room["completion_number"] = count
                party.deal(room, set())
                cards = room["rounds"][:-1]
                assert all(
                    any(c.get("special") in cooperative for c in cards[i : i + 3])
                    for i in range(len(cards) - 2)
                )
                finale = room["rounds"][-1]["prompt_id"]
                assert finale != previous
                previous = finale
                assert len(room.get("history", [])) == min(count, 5)


def create(monkeypatch, **kw):
    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        family_size="4",
        laps="2",
        edition="together",
        playlist="studio",
        **kw,
    )
    pad = clients["couch"]
    play(code, pad, "start")
    return code, pad, clients["public"]


def test_intro(monkeypatch):
    code, pad, _ = create(monkeypatch)
    command(code, pad, "uncover")
    play(code, pad, "ready")
    play(code, pad, "correct", 409)
    command(code, pad, "power", "help", 409)


def test_studio_without_clock(monkeypatch):
    code, pad, public = create(monkeypatch, clock="off")
    answers = []
    for i in range(8):
        assert state(code, pad)["round"]["mode"] == "draw"
        command(code, pad, "uncover")
        play(code, pad, "ready")
        if i == 0:
            command(code, pad, "pause")
            command(code, pad, "resume")
            assert not state(code, pad)["round_deadline"]
        play(code, pad, "correct")
        answers.append(game._get_room(code)["last_result"]["answer"])
        play(code, pad, "next")
    play(code, pad, "ready", 409)
    command(code, public, "stage", "done", 403)
    command(code, pad, "stage", "done")
    command(code, pad, "stage", "done")
    command(code, pad, "stage", [], 409)
    command(code, pad, "stage", [answers[j] for j in (0, 4, -1)])
    play(code, pad, "ready")
    play(code, pad, "correct")
    assert state(code, pad)["last_result"]["points"] == 275


def test_retry_rolls_back_team_effort(monkeypatch):
    monkeypatch.setattr(game, "ROUND_INTRO_SECONDS", 0)
    code, pad, _ = create(monkeypatch)
    command(code, pad, "uncover")
    play(code, pad, "ready")
    command(code, pad, "power", "help")
    play(code, pad, "pass")
    result = game._get_room(code)["last_result"]
    assert result["points"] == 25
    command(code, pad, "power", "retry")
    room = game._get_room(code)
    assert not room["round_results"]
    assert room["players"][result["player_id"]]["score"] == 0
