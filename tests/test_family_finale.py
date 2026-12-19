import pytest
from test_act_it_out import _create_family_room, _prime, app
from test_game_show import command, play, state

from faithsparks.views import act_it_out as game


def single(monkeypatch, size):
    monkeypatch.setattr(
        game, "get_user_doc", lambda _: {"purchases": {"family_game_night": True}}
    )
    monkeypatch.setattr(game, "db", lambda: None)
    phone = app.test_client()
    _prime(phone, "family@example.test")
    response, code = _create_family_room(
        phone,
        quick_start="1",
        family_size=str(size),
        control_mode="couch",
        device="single",
        laps="1",
    )
    assert response.location.endswith("/play/" + code)
    return phone, code


@pytest.mark.parametrize("size", [4, 5, 6])
def test_single(monkeypatch, size):
    phone, code = single(monkeypatch, size)
    public = app.test_client()
    _prime(public)
    s = state(code, phone)
    assert s["viewer"]["controller_role"] == "couch" and s["party"]["single"]
    assert not s["viewer"]["pairing_tokens"]
    assert not state(code, public)["viewer"]["can_control"]
    play(code, public, "start", 403)
    command(code, phone, "page", "encore", 409)
    play(code, phone, "start")
    for i in range(size + 1):
        s = state(code, phone)
        assert "recap" not in s["show"]
        assert "secret_prompt" not in s["viewer"]
        if s["round"]["mode"] == "draw":
            assert s["party"]["special"] != "blind"
            command(code, phone, "twist", "blind", 409)
        if s["round"]["mode"] != "guess":
            command(code, phone, "uncover")
            assert "secret_prompt" in state(code, phone)["viewer"]
            assert "secret_prompt" not in state(code, public)["viewer"]
        play(code, phone, "ready")
        play(code, phone, "pass" if i == 1 else "correct")
        if i == 1:
            command(code, phone, "undo")
        play(code, phone, "next")
    s = state(code, phone)
    r = s["show"]["recap"]
    assert r["played"] == r["solved"] == r["longest"] == size + 1
    assert r["finale"] and r["highlight"]["round_index"] < size
    command(code, public, "page", "encore", 403)
    command(code, phone, "page", "encore")
    assert state(code, phone)["show"]["tv"]["started"] > 0
    command(code, phone, "page", "podium")
