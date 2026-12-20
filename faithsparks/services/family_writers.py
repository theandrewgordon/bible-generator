"""A shared weekly writers' room. Only curated phrases can reach a family."""

import json
import os
import random
from datetime import datetime, timezone

from google.api_core.exceptions import AlreadyExists

CAST = "a penguin|a librarian|a superhero|a giraffe|a robot|a grandpa|a pineapple|a detective|an astronaut|a goalkeeper|a pigeon|a hamster|a ninja|a sloth|a dinosaur|a pirate|a toddler|a magician|a llama|a chef".split(
    "|"
)
MOVES = "trying to sneeze quietly|riding a tiny bicycle|escaping a bubble|auditioning for a musical|tasting a lemon|losing a dance battle|walking on jelly|sneaking past a sleeping cat|conducting a choir|opening a stubborn jar|posing for a school photo|chasing a runaway wig|doing ballet|walking into a spider web|playing air guitar|learning to fly|hiding a birthday cake|winning a medal|stuck in a sock|catching invisible popcorn".split(
    "|"
)
PROPS = "a rubber duck|a banana|a traffic cone|a squeaky shoe|a potato|a marshmallow|a toilet roll|a teapot|a kazoo|a pancake|a trampoline|a giant hat|a feather|a spaghetti wig|a jellyfish|a pizza".split(
    "|"
)
PLACES = "on the moon|in a submarine|at a wedding|inside a volcano|in a library|on a trampoline|at a talent show|on a roller coaster|in a snowstorm|on a pirate ship|at a royal dinner|at the zoo".split(
    "|"
)
LINES = "Plot twist!|Here comes trouble!|You asked for this!|The judges are confused!|Who put you in charge?|Make it weird!|Ready for chaos?|A perfectly normal evening…".split(
    "|"
)
BANK = [CAST, MOVES, PROPS, PLACES, LINES]


def valid(rows):
    return (
        isinstance(rows, list)
        and len(rows) == 18
        and all(
            isinstance(r, list)
            and len(r) == 5
            and all(type(v) is int and 0 <= v < len(bank) for v, bank in zip(r, BANK))
            for r in rows
        )
        and len({tuple(r[:2]) for r in rows}) == 18
    )


def compose(week):
    from openai import OpenAI

    prompt = (
        "You write physical comedy for an 11-year-old and their grandparents. "
        "Design 18 distinct playable scenes. Pair a character with a surprising but drawable action, "
        "a prop that makes it funnier, a contrasting place and a host line. Vary easy and absurd. "
        "Return ONLY a JSON array of 18 rows, each five zero-based integer indices into these lists. "
        f"Theme seed {week}. " + json.dumps(BANK)
    )
    with OpenAI(timeout=4, max_retries=0) as client:
        result = client.responses.create(
            model="gpt-4.1-mini", input=prompt, store=False, max_output_tokens=650
        )
    rows = json.loads(result.output_text)
    if not valid(rows):
        raise ValueError("Invalid comedy pack")
    return rows


def weekly(db):
    week = datetime.now(timezone.utc).strftime("%G-W%V")
    rng = random.Random(week)
    rows = [[rng.randrange(len(bank)) for bank in BANK] for _ in range(18)]
    source = "house"
    if os.getenv("OPENAI_API_KEY") and os.getenv(
        "FAMILY_SHOW_AI", "on"
    ).lower() not in ("0", "off", "false"):
        try:
            # Atomic claim before spending. Failed weeks stay on the built-in pack.
            ref = db().collection("family_show_packs").document(week)
            snap = ref.get()
            if snap.exists:
                candidate = json.loads(snap.to_dict().get("pack", "null"))
            else:
                ref.create({"state": "reserved"})
                candidate = compose(week)
                ref.update({"state": "ready", "pack": json.dumps(candidate)})
            if valid(candidate):
                rows, source = candidate, "openai"
        except AlreadyExists:
            pass
        except Exception:
            import logging

            logging.getLogger(__name__).warning(
                "Using built-in family show pack for %s", week
            )
    return {
        "week": week,
        "source": source,
        "rows": [
            dict(
                zip(
                    ("who", "act", "prop", "place", "line"),
                    (bank[v] for bank, v in zip(BANK, row)),
                )
            )
            for row in rows
        ],
    }
