import json
import re
from pathlib import Path
from types import SimpleNamespace

from flask import Flask

from faithsparks.views import public


def test_quill_admin_preview(monkeypatch):
    app = Flask(__name__, template_folder=str(Path(__file__).resolve().parents[1] / "templates"))
    app.secret_key = "quill-test"
    app.register_blueprint(public.bp)
    google = SimpleNamespace(authorized=False)
    monkeypatch.setattr(public, "google", google)
    monkeypatch.setenv("ADMIN_EMAILS", " Admin@example.test ")
    client = app.test_client()
    url = "/labs/admin?preview=quill"
    for email, authorized in [("", False), ("family@example.test", True), ("admin@example.test", False),
                              ("admin@example.test", True)]:
        google.authorized = authorized
        with client.session_transaction() as sess:
            sess["user_email"] = email
        with client.get(url) as response:
            if not authorized or email != "admin@example.test":
                assert response.status_code == 404
                assert b"Sentence Showdown" not in response.data
                continue
            assert response.status_code == 200
            assert b"Sentence Showdown" in response.data
            assert b"Word Discovery" in response.data
            assert b"Memory rhyme" in response.data
            assert b"I said the definition" in response.data
            assert b"Sing along" not in response.data
            assert b"<title>The World I Write</title>" in response.data
            assert b'alt="The World I Write"' in response.data
            assert b"crafting a love of writing" not in response.data
            assert response.data.count(b"data:image/webp;base64,") == 6
            assert response.data.count(b"data:image/avif;base64,") == 19
            assert b'content="noindex,nofollow,noarchive"' in response.data


def test_word_bank_rhymes_include_card_meanings():
    templates = Path(__file__).resolve().parents[1] / "templates"
    lesson = (templates / "quill_practice.html").read_text(encoding="utf-8")
    verses, _ = json.JSONDecoder().raw_decode(lesson.split("const verses = ", 1)[1])
    game = (templates / "quill_js.html").read_text(encoding="utf-8")
    deck = game.split("const deck = [", 1)[1].split("];", 1)[0]
    cards = [json.loads(row.strip().rstrip(",")) for row in deck.splitlines() if row.strip().startswith("[")]
    assert len(cards) == len(verses) == 100
    lines = [line.strip().casefold() for couplet in verses.values() for line in couplet]
    assert len(set(lines)) == 2 * len(cards)
    for word, meaning, *_ in cards:
        assert len(verses[word]) == 2
        rhyme = " ".join(verses[word]).casefold()
        assert re.search(rf"\b{re.escape(word)}\b", rhyme), word
        assert meaning.rstrip(".").casefold() in rhyme, word


def test_showdown_has_a_sentence_pair_for_every_card():
    game = (Path(__file__).resolve().parents[1] / "templates" / "quill_js.html").read_text(encoding="utf-8")
    deck = game.split("const deck = [", 1)[1].split("];", 1)[0]
    cards = [json.loads(row.strip().rstrip(",")) for row in deck.splitlines() if row.strip().startswith("[")]
    pairs, _ = json.JSONDecoder().raw_decode(game.split("const comparisons = ", 1)[1])
    assert set(pairs) == {card[0] for card in cards}
    for word, _, example, category in cards:
        plain, effect, *revision = pairs[word]
        assert category and effect and len(revision) <= 1
        target = re.compile(r"\b" + re.escape(word) + r"\b", re.I)
        assert not target.search(plain) and not target.search(effect), word
        assert target.search(revision[0] if revision else example), word


def test_showdown_rewrites_offer_a_fresh_prompt_per_word():
    game = (Path(__file__).resolve().parents[1] / "templates" / "quill_js.html").read_text(encoding="utf-8")
    pairs, _ = json.JSONDecoder().raw_decode(game.split("const comparisons = ", 1)[1])
    lines, _ = json.JSONDecoder().raw_decode(game.split("const rewriteLines = ", 1)[1])
    assert lines.keys() == pairs.keys()
    assert len(set(lines.values())) == len(lines)
    for word, line in lines.items():
        assert line and line != pairs[word][0]
        assert not re.search(r"\b" + re.escape(word) + r"\b", line, re.I), word


def test_paragraph_puzzle_has_distinct_choices_and_writing_prompts():
    templates = Path(__file__).resolve().parents[1] / "templates"
    game = (templates / "quill_paragraph.html").read_text(encoding="utf-8")
    puzzles, _ = json.JSONDecoder().raw_decode(game.split("const paragraphPuzzles = ", 1)[1])
    assert len({row[0] for row in puzzles}) == len(puzzles) >= 12
    for title, topic, first, second, closing, stray, extra, new_idea, prompt in puzzles:
        sentences = [topic, first, second, closing, stray, extra, new_idea]
        assert len(set(sentences)) == len(sentences), title
        assert all(s.endswith((".", "!")) for s in sentences), title
        assert "?" in prompt, title
