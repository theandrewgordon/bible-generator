"""Exercise the same account-bound handler for modern and legacy requests."""
from unittest.mock import Mock, call

from flask import Flask
import pytest

from faithsparks.views import worksheets


@pytest.fixture
def library(monkeypatch):
    app = Flask(__name__)
    app.add_url_rule("/prints", endpoint="prints", view_func=lambda: "Library")
    app.add_url_rule("/favorite/<filename>", view_func=worksheets.toggle_favorite, methods=["POST"])
    monkeypatch.setattr(worksheets, "db", object())
    owned = Mock()
    monkeypatch.setattr(worksheets, "_worksheet_doc_for_user", owned)
    return app.test_client(), owned


def test_replayed_request_keeps_the_same_value(library):
    client, owned = library
    for desired in [True, True, False]:
        response = client.post("/favorite/psalm.pdf", json={"favorite": desired})
        assert response.get_json() == {"ok": True, "favorite": desired}
    assert owned.call_args_list == [call("psalm.pdf")] * 3
    assert owned.return_value.reference.update.call_args_list == [
        call({"favorite": True}), call({"favorite": True}), call({"favorite": False})
    ]


def test_invalid_and_unowned_saves_never_confirm(library):
    client, owned = library
    for payload in [{}, {"favorite": "false"}, {"favorite": 1}, []]:
        assert client.post("/favorite/file.pdf", json=payload).status_code == 400
    owned.assert_not_called()
    owned.return_value = None
    response = client.post("/favorite/file.pdf", json={"favorite": True})
    assert response.status_code == 404
    assert response.get_json()["ok"] is False


def test_legacy_client_still_toggles_and_redirects(library):
    client, owned = library
    owned.return_value.to_dict.return_value = {"favorite": True}
    response = client.post("/favorite/file.pdf")
    owned.return_value.reference.update.assert_called_once_with({"favorite": False})
    assert response.status_code == 302 and response.location == "/prints"
