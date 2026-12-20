from types import SimpleNamespace
from unittest.mock import MagicMock
from app import app
from faithsparks.services import bodybeat_coach as coach


def test_coach_accepts_only_aggregate_feedback(plus_visitor, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "test")
    monkeypatch.setattr(coach, "ai_budget_ok", lambda *_: True)
    monkeypatch.setattr(coach, "check_rate_limit", lambda *_, **__: SimpleNamespace(allowed=True))
    ai = MagicMock()
    create = ai.return_value.__enter__.return_value.responses.create
    create.return_value.output_text = "Good timing!"
    monkeypatch.setattr(coach, "OpenAI", ai)
    counts = dict(hits=7, successes=7, attempts=8, perfect=4, maxCombo=5)
    with app.test_client() as client:
        def send(values):
            return client.post("/labs/bodybeat/coach", headers={"X-CSRF-Token": "page-test-token"},
                               json={"action": "feedback", "counts": values})

        assert send(dict(counts, camera="private")).status_code == 400
        assert send(dict(counts, hits=True)).status_code == 400
        assert send(counts).json["summary"] == "Good timing!"
        assert create.call_count == 1
        assert create.call_args.kwargs["store"] is False
        assert "young dancer" in create.call_args.kwargs["instructions"]
