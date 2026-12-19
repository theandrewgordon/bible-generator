"""Check the private Soar Through History curriculum."""
import json
from pathlib import Path


def test_history_periods_and_questions():
    bank = Path(__file__).resolve().parents[1] / "faithsparks/content/history/periods.json"
    periods = json.loads(bank.read_text(encoding="utf-8"))
    assert len({period["dates"] for period in periods}) == len(periods) >= 11
    answers = set()
    for period in periods:
        assert period["name"].strip()
        assert len(period["questions"]) >= 10
        assert len(period["questions"]) % 5 == 0
        for question in period["questions"]:
            answer = question["answer"]
            assert answer not in answers
            answers.add(answer)
            assert question["kind"].strip()
            assert question["explanation"].strip()
            for items in (question["clues"], [answer, *question["alternatives"]]):
                assert len(items) == len({s.strip().casefold() for s in items if s.strip()}) == 3
