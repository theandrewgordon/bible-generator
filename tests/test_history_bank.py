"""Check the private Soar Through History curriculum."""
import json
from pathlib import Path
from urllib.parse import urlsplit


def test_history_periods_and_questions():
    bank = Path(__file__).resolve().parents[1] / "faithsparks/content/history/periods.json"
    periods = json.loads(bank.read_text(encoding="utf-8"))
    assert len({period["dates"] for period in periods}) == len(periods) == 11
    answers = set()
    for period in periods:
        assert period["name"].strip()
        assert len(period["questions"]) == 50
        for question in period["questions"]:
            answer = question["answer"]
            assert answer.casefold() not in answers
            answers.add(answer.casefold())
            assert question["kind"].strip()
            assert question["explanation"].strip()
            references = question["references"]
            assert isinstance(references, list) and references, answer
            assert len(references) == len(set(references)), answer
            for reference in references:
                link = urlsplit(reference)
                assert link.scheme == "https" and link.hostname and link.path.strip("/"), answer
                assert not link.username and not link.password, answer
                assert not any(c.isspace() for c in reference), answer
            for items in (question["clues"], [answer, *question["alternatives"]]):
                assert len(items) == len({s.strip().casefold() for s in items if s.strip()}) == 3


def test_history_clues_are_distinct_and_do_not_name_answers():
    import re
    import unicodedata

    def tokens(text):
        plain = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
        return tuple(re.findall(r"[a-z0-9]+", plain.casefold()))

    # Common category words can occur naturally in a clue. Distinctive
    # names and years unique to the correct option should stay hidden.
    common = set("the with from and that for of or act at in on by to a an is one "
                 "this her his was he i who law war us american national united "
                 "states order federal first battle".split())
    bank = Path(__file__).resolve().parents[1] / "faithsparks/content/history/periods.json"
    seen = {}
    for era in json.loads(bank.read_text(encoding="utf-8")):
        for q in era["questions"]:
            answer = q["answer"]
            distinctive = set(tokens(answer)) - common - set(tokens(" ".join(q["alternatives"])))
            for clue in q["clues"]:
                words = tokens(clue)
                assert words not in seen, (answer, seen.get(words), clue)
                seen[words] = answer
                phrase = " ".join(words)
                for choice in [answer, *q["alternatives"]]:
                    assert f" {' '.join(tokens(choice))} " not in f" {phrase} ", (choice, clue)
                leaks = {w for w in distinctive.intersection(words) if len(w) > 1}
                assert not leaks, (answer, clue, leaks)
