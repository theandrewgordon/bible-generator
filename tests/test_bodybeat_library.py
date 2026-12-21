from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from threading import Lock
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from app import app
from faithsparks.services import bodybeat_library as lib

VIDEO = "a1234567890"
TAPS = {"source":"tap", "beats":[120+i*500 for i in range(8)]}


class Store:
    def __init__(self):
        self.docs = {}

    def collection(self, name):
        return SimpleNamespace(document=lambda k: Ref(self, (name, k)))

    def set(self, ref, value):
        self.docs[ref.key] = deepcopy(value)

    def update(self, ref, patch):
        self.docs[ref.key].update(patch)


class Ref:
    def __init__(self, store, key):
        self.store, self.key = store, key

    def get(self, transaction=None):
        return SimpleNamespace(to_dict=lambda: deepcopy(self.store.docs.get(self.key)))


@pytest.fixture
def library(monkeypatch):
    store = Store()
    lock = Lock()

    def atomic(fn):
        with lock:
            return fn(store)

    monkeypatch.setattr(lib, "db", store)
    monkeypatch.setattr(lib, "atomic", atomic)
    monkeypatch.setenv("OPENAI_API_KEY", "test")
    monkeypatch.setenv("BODYBEAT_MONTHLY_GENERATIONS", "2")
    monkeypatch.setattr(lib, "check_rate_limit", lambda *a, **k: SimpleNamespace(allowed=True))
    monkeypatch.setattr(lib, "ai_budget_ok", lambda *a: True)
    monkeypatch.setattr(lib, "OpenAI", MagicMock())
    ai = MagicMock(return_value={"moves":["reach_left","reach_right","reach_up","freeze"]})
    monkeypatch.setattr(lib, "_make_draft", ai)
    return store, ai


def send(client, action, video=VIDEO, **kwargs):
    return client.post("/labs/bodybeat/coach", headers={"X-CSRF-Token":"page-test-token"},
                       json={"action":action, "videoId":video, **kwargs})


def test_cross_device_cache_and_privacy(plus_visitor, library, monkeypatch):
    store, ai = library
    with app.test_client() as first:
        assert send(first, "mapLookup").json["map"] is None
        assert send(first, "mapShare", **TAPS).json["map"]["bpm"] == 120
        result = send(first, "mapDance").json["map"]
        assert result["moves"] and "lease" not in result and "author" not in result
        assert send(first, "mapPlay", revision=1).json["map"]["plays"] == 1
        assert send(first, "mapPlay", revision=1).json["map"]["plays"] == 1
    with app.test_client() as second:
        assert send(second, "mapLookup").json["map"]["moves"] == result["moves"]
        assert send(second, "mapDance").json["map"]["moves"] == result["moves"]
        assert ai.call_count == 1
        monkeypatch.setenv("BODYBEAT_PUBLIC_SONGS", "{}")
        assert send(second, "mapLibrary").json["songs"] == []
        monkeypatch.setenv("BODYBEAT_PUBLIC_SONGS", '{"a1234567890":"Pick"}')
        assert send(second, "mapLibrary").json["songs"][0]["title"] == "Pick"
        assert send(second, "mapShare", video="../oops", **TAPS).status_code == 400
        assert send(second, "mapShare", beats=[0]*8, source="tap").status_code == 400
        assert send(second, "mapRate", accurate=1).status_code == 400
        assert "member@example.test" not in str(store.docs)


def test_duplicate_generation_and_monthly_limit(library, monkeypatch):
    store, ai = library
    monkeypatch.setenv("BODYBEAT_MONTHLY_GENERATIONS", "1")
    ref = store.collection(lib.COLLECTION).document(VIDEO)
    store.set(ref, lib.clean_times(TAPS))
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(lambda n: lib.generate(ref, str(n)), range(24)))
    other = store.collection(lib.COLLECTION).document("b1234567890")
    store.set(other, lib.clean_times(TAPS))
    assert not lib.generate(other, "another").get("moves")
    assert ai.call_count == 1


def test_no_repurchase_after_timing_correction():
    original = lib.clean_times(TAPS)
    changed = lib.clean_times({"source":"tap","beats":[i*600 for i in range(8)]})
    doc = lib.contribute({}, original, "a", 1)
    doc["moves"] = ["freeze"]
    lib.contribute(doc, original, "b", 2)
    assert doc["verified"]
    lib.contribute(doc, changed, "c", 3)
    lib.contribute(doc, changed, "c", 4)
    assert doc["bpm"] == 120
    lib.contribute(doc, changed, "d", 5)
    assert doc["bpm"] == 100 and doc["revision"] == 2 and doc["moves"] == ["freeze"]


def test_matching_file_sections_and_drift():
    sample = lib.clean_times(dict(source="file", beats=[500*i+i*i//10 for i in range(32)],
                                  energy=[25, 95, 40, 60]))
    assert sample["sections"] == ["intro","chorus","bridge","finale"]
    assert sample["beats"][-1] == 15596


def test_daily_pack_reused_without_player_input(plus_visitor, library, monkeypatch):
    store, ai = library
    generate = MagicMock(return_value=["star", "heart", "reach_left", "bolt_left"]*3)
    monkeypatch.setattr(lib, "party_mix", generate)
    with app.test_client() as a, app.test_client() as b:
        first = send(a, "partyPack").json
        second = send(b, "partyPack").json
        assert first == second and len(first["moves"]) == 12
    assert generate.call_count == 1
    assert generate.call_args.args[1] == first["date"]
    assert not ai.called


def test_bad_pack_does_not_repeat_paid_request(plus_visitor, library, monkeypatch):
    generate = MagicMock(side_effect=ValueError("invalid output"))
    monkeypatch.setattr(lib, "party_mix", generate)
    with app.test_client() as a:
        assert send(a, "partyPack").status_code == 400
        assert send(a, "partyPack").json["moves"] is None
    assert generate.call_count == 1


def test_phone_single_use_and_expiry(plus_visitor, library, monkeypatch):
    with app.test_client() as client:
        pair = send(client, "songPair").json
        assert pair["png"].startswith("iVBOR")
        token = pair["token"]
        assert send(client, "songRead", token=token).json == {}
        assert send(client, "songSend", video="../bad", token=token).status_code == 400
        assert send(client, "songSend", token="x"*32).status_code == 410
        assert send(client, "songSend", token=token, title="Race").json == {"sent": True}
        assert send(client, "songSend", token=token).status_code == 410
        assert send(client, "songRead", token=token).json == {"videoId": VIDEO, "title": "Race"}
        assert send(client, "songRead", token=token).status_code == 410
        assert VIDEO not in str(library[0].docs)
        token = send(client, "songPair").json["token"]
        monkeypatch.setattr(lib, "time", SimpleNamespace(time=lambda: 9999999999))
        assert send(client, "songSend", token=token).status_code == 410
