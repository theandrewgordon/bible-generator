"""Stage games, controller isolation, replay boundaries and account copies."""

import time

import pytest
from test_act_it_out import _post, _prime, app
from test_game_show import setup_game

from faithsparks.services import family_party as party
from faithsparks.services import family_stage as stage
from faithsparks.services import family_trails as trails
from faithsparks.views import act_it_out as game


def room_for(topic="ark", challenge="emoji", n=6):
    r = {
        "code": "PLAY",
        "journey": True,
        "voyage": True,
        "festival": True,
        "free_sampler": False,
        "studio": False,
        "trail": topic,
        "levels": ["family"] * n,
        "laps": 2,
        "target": "classic",
        "fun": False,
        "interests": [""] * n,
        "partners": [-1] * n,
        "normal_time": 45,
    }
    stage.configure(r, {"arcade": challenge, "playlist": "arcade", "device": "each"})
    party.deal(r, set())
    return r


@pytest.mark.parametrize("topic", stage.MISSIONS)
def test_story_game(topic):
    assert set(stage.CARDS) == set(stage.MISSIONS) == set(trails.TRAILS)
    r = room_for(topic)
    r.update(
        phase="prepare",
        round_index=len(r["rounds"]) - 1,
        challenge_step=0,
        round_results=[],
        kindness=False,
    )
    stage.prepare(r)
    stage.move(r, "open")
    p = stage.episode(r)
    title, _, seq, _ = stage.MISSIONS[topic]
    assert len(p["images"]) == len(p["labels"])
    stage.move(r, next(x for x in p["images"] if x != seq[0]))
    assert stage.episode(r)["retry"]
    for step in seq:
        stage.move(r, step)
    assert stage.episode(r)["count"] == len(seq) and title in r["challenge_log"]
    with pytest.raises(ValueError):
        stage.move(r, 1)
    stage.move(r, "skip")
    assert not stage.episode(r)["open"]


@pytest.mark.parametrize("kind", stage.GAMES)
@pytest.mark.parametrize("size", [4, 5, 6])
def test_arcade(kind, size):
    r = room_for(challenge=kind, n=size)
    r.update(phase="reveal", round_index=2, round_step=0)
    p = stage.active(r)
    p["start"] = time.time() - 6
    assert p["game"] == kind
    for i in range(size):
        b = stage.public(r)["board"]
        assert len(b["choices"]) == 3 and not {"votes", "answer", "counts"} & set(b)
        stage.vote(r, i, i % 3)
        with pytest.raises(ValueError):
            stage.vote(r, i, 1)
    assert sum(stage.board(r, p)["counts"]) == size
    assert len(r["challenge_log"]) == 1
    stage.command(r, "tempo", "finish")
    assert len(r["rounds"]) == 4 and r["rounds"][-1]["mode"] == "guess"


def test_pad(monkeypatch):
    code, clients = setup_game(
        monkeypatch,
        quick_start="1",
        edition="stage",
        family_size="4",
        laps="2",
        device="each",
        playlist="arcade",
        arcade="who",
    )
    pad = app.test_client()
    _prime(pad)
    path = f"/family-game-night/pad/{code}"
    assert pad.get(path + "/0.png").status_code == 403
    assert clients["couch"].get(path + "/0.png").mimetype == "image/png"

    def scene(room):
        room.update(phase="reveal", round_index=2, round_step=0)
        room["plays"]["2"]["start"] = time.time()

    room = game._mutate_room(code, scene)[1]
    data = {"token": room["passes"][0], "album": room["album"], "round": 2}
    url = "/api" + path
    assert _post(pad, url, json={"token": "bad"}).status_code == 403
    assert _post(pad, url, json={**data, "round": 1, "vote": 1}).status_code == 409
    assert _post(pad, url, json={**data, "vote": 1}).json["board"]["voted"]
    assert _post(pad, url, json={**data, "vote": 2}).status_code == 409
    result = _post(pad, url, json={**data, "token": room["passes"][1]}).json
    assert "counts" not in result["board"] and not result["board"]["voted"]
    assert "passes" not in result


def test_backup():
    entry = {"id": "abc", "medal": 2, "date": 100, "answers": ["Apple"], "art": []}
    data = {"nights": [entry], "token": "discard me"}
    assert "token" not in stage.backup(data)
    for invalid in (
        {"nights": [entry] * 25},
        {"nights": [{**entry, "art": ["bad"]}]},
        {"nights": [], "x": "a" * 650001},
    ):
        with pytest.raises(ValueError):
            stage.backup(invalid)


def test_fill_limits():
    assert game._valid_ink([[9, 5, 20, 20]], fills=True)
    assert not game._valid_ink([[9, 2, 20, 20]])
    assert not game._valid_ink([[9, 5, 20, 20]] * 5, fills=True)


def test_account_isolation(monkeypatch):
    docs = {}

    class Ref:
        def __init__(self, path=()):
            self.path = path

        def collection(self, name):
            return Ref((*self.path, name))

        document = collection

        def get(self):
            return self

        def to_dict(self):
            return docs.get(self.path)

        def set(self, value):
            docs[self.path] = value

        def delete(self):
            docs.pop(self.path, None)

    monkeypatch.setattr(game, "db", Ref)
    c = app.test_client()
    path = "/api/family-game-night/club"
    assert c.get(path).status_code == 403
    _prime(c, "ada@example.test")
    assert _post(c, path, json={"nights": [], "name": "Cubs"}).status_code == 200
    assert c.get(path).json["name"] == "Cubs"
    other = app.test_client()
    _prime(other, "other@example.test")
    assert other.get(path).json == {}
    from test_act_it_out import CSRF

    assert c.delete(path, headers={"X-CSRF-Token": CSRF}).status_code == 200
    assert not docs
