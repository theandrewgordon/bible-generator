"""Coaching text grounded in a server-validated chess line."""
import base64
import json
import os
import re

from flask import current_app
from openai import OpenAI

from faithsparks.services.ai_budget import ai_budget_ok
from faithsparks.services.chess_coach_rooms import _gate, validate
from faithsparks.services.chess_coach_voice import _make_clip


def explain_move(payload):
    _gate("chess_coach_explain", 10)
    facts = validate(payload.get("moves"), payload.get("line"))
    if not os.getenv("OPENAI_API_KEY") or not ai_budget_ok("chess_coach_explain", 1):
        return {}
    try:
        with OpenAI(timeout=7, max_retries=0) as client:
            result = client.responses.create(
                model=os.getenv("CHESS_COACH_TEXT_MODEL", "gpt-4o-mini"),
                store=False,
                instructions=("Use the verified chess facts to suggest one thinking habit for another "
                              "position like this. Write one short plain-text sentence. Avoid square "
                              "coordinates, ratings, outcomes, and claims about other moves."),
                input=json.dumps(facts),
                max_output_tokens=100,
            )
        text = " ".join(result.output_text.split())
        if not 1 <= len(text) <= 200 or re.search(r"\b[a-h][1-8]\b|[<>\[\]]", text, re.I):
            return {}
    except Exception:
        current_app.logger.warning("Chess Coach explanation unavailable")
        return {}
    audio = None
    if os.getenv("LAB_VOICE_DISABLED", "").lower() not in {"1", "true", "yes", "on"} and ai_budget_ok("learning_labs_tts", 3):
        try:
            clip = _make_clip(text)
            if clip:
                audio = base64.b64encode(clip).decode()
        except Exception:
            current_app.logger.warning("Chess Coach explanation audio unavailable")
    return {"text": text, "audio": audio}
