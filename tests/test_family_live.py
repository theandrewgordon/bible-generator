from unittest.mock import MagicMock
import pytest
from test_family_stage import room_for
from test_game_show import setup_game
from test_act_it_out import _post
from faithsparks.services import family_live as live, family_writers as writers
from faithsparks.views import act_it_out as game


def room(mode="live", n=5):
    r = room_for(n=n)
    r.update(
        single=True,
        auto_next=True,
        untimed=False,
        live_mode=mode,
        live_pack=writers.weekly(lambda: None),
        family_names=[str(i) for i in range(n)],
        avatars=["fox"] * n,
    )
    live.start(r)
    return r


@pytest.mark.parametrize("mode", live.MODES)
@pytest.mark.parametrize("n", [4, 5, 6])
def test_whole_show(mode, n):
    r = room(mode, n)

    def cmd(op, x=None):
        live.command(r, dict(op=op, x=x))

    z = r["live"]
    for i in range(z["count"] + 1):
        cmd("next")
        if i == z["count"]:
            cmd("door", 0)
        if i == 0 and mode == "rivals":
            cmd("power", "Extra time")
        cmd("go")
        if z["kind"] == "spy":
            cmd("votes")
        assert "secret" not in live.view(r)
        assert "secret" in live.view(r, host=True)
        cmd("pause")
        with pytest.raises(ValueError):
            cmd("score", True)
        cmd("pause")
        for j in range(n):
            v = {"spy": 0, "quote": 0, "meld": "duck", "mystery": "[[1,3,4]]"}.get(
                z["kind"], "cheer"
            )
            live.submit(z, j, v)
            with pytest.raises(ValueError):
                live.submit(z, j, v)
            assert "entries" not in live.view(r, seat=j)
        cmd("score", True)
        scores = z["scores"][:]
        cmd("undo")
        cmd("score", True)
        assert scores == z["scores"]
    cmd("next")
    assert z["phase"] == "awards"
    cmd("again")
    assert r["live"]["id"] != z["id"]


def test_pack(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "fake")
    db = MagicMock()
    ref = db().collection().document()
    ref.get.return_value.exists = False
    rows = [[i, 0, 0, 0, 0] for i in range(18)]
    compose = MagicMock(return_value=rows)
    monkeypatch.setattr(writers, "compose", compose)
    a = writers.weekly(db)
    ref.get.return_value.exists = True
    ref.get.return_value.to_dict.return_value = ref.update.call_args.args[0]
    assert writers.weekly(db) == a and a["source"] == "openai"
    compose.assert_called_once()
    ref.get.side_effect = RuntimeError
    assert writers.weekly(db)["source"] == "house"
    assert not writers.valid([[0] * 5] * 18)


def test_roundtrip(monkeypatch):
    code, c = setup_game(
        monkeypatch,
        quick_start="1",
        edition="stage",
        playlist="live",
        device="each",
        family_size="6",
        laps="1",
    )
    path = "/api/group-games/act-it-out/rooms/" + code
    assert _post(c["couch"], path + "/start", json={}).status_code == 200
    for op in ("next", "go", "score", "next"):
        state = c["couch"].get(path).get_json()
        assert state["live"]
        assert (
            "missions"
            not in c["owner"]
            .get(path, headers={"X-Family-Display": "1"})
            .get_json()["live"]
        )
        assert "live" not in c["public"].get(path).get_json()
        payload = dict(
            action="live", key=state["show"]["key"], value=dict(op=op, x=True)
        )
        url = "/api/family-game-night/rooms/" + code + "/show"
        assert _post(c["couch"], url, json=payload).status_code == 200
        assert _post(c["couch"], url, json=payload).status_code == 409


@pytest.mark.parametrize("route", live.STOPS)
def test_story_progress(route):
    r = room("questlive", 4)
    z = r["live"]
    z["trail"] = route
    stops = []
    for i in range(8):
        live.command(r, dict(op="next"))
        live.command(r, dict(op="go"))
        view = live.view(r)
        if z["kind"] == "quest":
            stops.append(view["quest"][0])
            assert view["verse"] and view["story"]
        live.command(r, dict(op="score", x=False))
    assert len(set(stops)) == 3


def test_impostor_and_redraw():
    r = room()
    z = r["live"]
    live.deal(r, swap="spy")
    live.command(r, dict(op="go"))
    assert sum(live.view(r, seat=i)["identity"] == z["secret"] for i in range(5)) == 4
    with pytest.raises(ValueError):
        live.submit(z, 0, 1)
    live.command(r, dict(op="votes"))
    live.submit(z, 0, 1)
    live.command(r, dict(op="score", x=True))
    live.deal(r, swap="telephone")
    live.command(r, dict(op="go"))
    live.command(r, dict(op="ink", x="[[3,40,50,80,100]]"))
    live.command(r, dict(op="telephone", x="A dog"))
    assert live.view(r, host=True)["secret"] == ""
    assert not live.view(r)["art"]
    assert "guess" not in live.view(r)
    live.command(r, dict(op="ink", x="[[1,20,40]]"))
    live.command(r, dict(op="score", x=True))
    assert live.view(r)["moment"]["guess"] == "A dog"
    assert live.view(r)["moment"]["original"] == "[[3,40,50,80,100]]"


def test_repeat_and_fairness():
    for mode in live.MODES:
        r = room(mode, 6)
        last = None
        for _ in range(45):
            z = r["live"]
            for i in range(z["count"]):
                live.command(r, dict(op="next"))
                if i == 0 and last:
                    assert z["captain"] != last[0]
                    if mode != "questlive":
                        assert z["kind"] != last[1]
                live.command(r, dict(op="go"))
                if z["kind"] == "spy":
                    live.command(r, dict(op="votes"))
                live.command(r, dict(op="score", x=True))
            first = z["history"][0]
            last = (first["captain"], first["kind"])
            assert len(set(h["captain"] for h in z["history"][:6])) == 6
            live.command(r, dict(op="next"))
            live.command(r, dict(op="door", x=0))
            live.command(r, dict(op="go"))
            live.command(r, dict(op="score", x=True))
            live.command(r, dict(op="next"))
            live.command(r, dict(op="again"))


def test_no_unapproved_pack_content_or_repeat_spend(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "fake")
    db = MagicMock()
    ref = db().collection().document()
    ref.get.return_value.exists = False
    compose = MagicMock(side_effect=TimeoutError)
    monkeypatch.setattr(writers, "compose", compose)
    assert writers.weekly(db)["source"] == "house"
    ref.get.return_value.exists = True
    ref.get.return_value.to_dict.return_value = {"state": "reserved"}
    assert writers.weekly(db)["source"] == "house"
    compose.assert_called_once()
    assert not writers.valid([[i, 0, 0, 0, "free text"] for i in range(18)])
    assert not writers.valid([[i, 0, 0, 0, -1] for i in range(18)])


def test_private_sketch():
    r = room()
    live.deal(r, swap="mystery")
    live.command(r, dict(op="go"))
    z = r["live"]
    for bad in ("<script>", "[[1,-1,7]]", "[[9,2,6]]", "[[false,2,8]]", "x" * 5000):
        with pytest.raises(ValueError):
            live.submit(z, 1, bad)
    live.submit(z, 1, "[[2,40,50]]")
    assert "[[2,40,50]]" not in str(live.view(r))
    live.command(r, dict(op="score", x=True))
    live.command(r, dict(op="artist", x=1))
    assert live.view(r)["shown"] == [1]
