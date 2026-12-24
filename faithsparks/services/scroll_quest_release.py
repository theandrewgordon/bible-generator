"""Shared facts from the verified browser release, independent of Flask views."""
from functools import lru_cache
import json
from pathlib import Path

BUNDLE = Path(__file__).resolve().parents[1] / 'content' / 'scroll_quest'


@lru_cache(maxsize=1)
def release_manifest():
    return json.loads((BUNDLE / 'release-manifest.json').read_text(encoding='utf-8'))


def story_intro():
    # Keep the public sites available even if a local build lacks the game.
    try:
        count = release_manifest()['levels']
    except (OSError, ValueError, KeyError, TypeError):
        return 'Explore Bible stories across eight worlds'
    return f'Explore {count} Bible-story chapters across eight worlds'
