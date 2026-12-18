"""Canonical Faith Sparks product map.

Keep public navigation, maturity labels, and product ownership in one place so
experiments cannot quietly become top-level products without an explicit move.
"""

from __future__ import annotations


MISSION = (
    "Help families and small churches live their faith together—with less prep, "
    "less friction, and more meaningful shared time."
)

PRIMARY_NAVIGATION = (
    {"id": "prepare", "label": "Prepare", "path": "/prepare", "prefixes": ("/prepare", "/lesson-pack", "/generate", "/browse")},
    {"id": "worship", "label": "Worship", "path": "/worship", "prefixes": ("/worship",)},
    {"id": "play", "label": "Play", "path": "/play", "prefixes": ("/play", "/games", "/family-game-night", "/family-bible-bee", "/group-games", "/church-games")},
    {"id": "library", "label": "My Library", "path": "/prints", "prefixes": ("/prints",)},
    {"id": "labs", "label": "Labs", "path": "/labs", "prefixes": ("/labs",)},
)

PRINTABLES_NAVIGATION = (
    {"id": "prepare", "label": "Prepare", "path": "/prepare", "prefixes": ("/prepare", "/lesson-pack", "/generate")},
    {"id": "resources", "label": "Printables", "path": "/browse", "prefixes": ("/browse", "/games")},
    {"id": "worship", "label": "Worship", "path": "/worship", "prefixes": ("/worship",)},
    {"id": "library", "label": "My Library", "path": "/prints", "prefixes": ("/prints",)},
    {"id": "learning", "label": "Learning Games", "path": "https://faithsparkslearning.com", "prefixes": ()},
)

LEARNING_NAVIGATION = (
    {"id": "learning", "label": "Learning Games", "path": "/labs/learningadventure", "prefixes": ("/labs/learningadventure",)},
    {"id": "play", "label": "Bible Games", "path": "/play", "prefixes": ("/play", "/family-game-night", "/family-bible-bee")},
    {"id": "library", "label": "My Library", "path": "/prints", "prefixes": ("/prints",)},
    {"id": "printables", "label": "Printables", "path": "https://faithsparksprintables.com", "prefixes": ()},
)


def navigation_for_site(site_kind: str) -> tuple[dict, ...]:
    """Return the focused header navigation for the requested product domain."""
    return LEARNING_NAVIGATION if site_kind == "learning" else PRINTABLES_NAVIGATION


PRODUCTS = (
    {
        "id": "gathering-builder", "name": "Gathering Builder", "area": "prepare",
        "maturity": "core", "path": "/lesson-pack", "accent": "teal",
        "description": "Turn one Bible passage into a ready-to-lead, all-age house-church gathering.",
    },
    {
        "id": "copywork", "name": "Copywork", "area": "prepare",
        "maturity": "core", "path": "/generate", "accent": "blue",
        "description": "Make a clean, age-aware Scripture worksheet in seconds.",
    },
    {
        "id": "bundles", "name": "Browse Resources", "area": "prepare",
        "maturity": "core", "path": "/browse", "accent": "gold",
        "description": "Browse ready-to-print Bible activities and reusable bundles.",
    },
    {
        "id": "verse-of-the-week", "name": "Verse of the Week", "area": "prepare",
        "maturity": "core", "path": "/verse-of-the-week", "accent": "forest",
        "description": "Keep one passage visible with a simple weekly Scripture rhythm.",
    },
    {
        "id": "worship", "name": "Worship", "area": "worship",
        "maturity": "core", "path": "/worship", "accent": "purple",
        "description": "Build a service, present lyrics, share a stage view, and export when needed.",
    },
    {
        "id": "family-game-night", "name": "Family Game Night", "area": "play",
        "maturity": "core", "path": "/family-game-night", "accent": "gold",
        "description": "Low-prep, room-friendly play for families and small gatherings.",
        "offer_line": "Free try · $19 unlock",
        "primary_cta": "Play free",
        "primary_path": "/family-game-night",
        "secondary_cta": "Unlock Complete · $19",
        "secondary_path": "/family-game-night#complete-game",
    },
    {
        "id": "bible-bee", "name": "Family Bible Bee", "area": "play",
        "maturity": "core", "path": "/family-bible-bee", "accent": "blue",
        "description": "Host a friendly Scripture quiz with phones as controllers.",
    },
    {
        "id": "printable-games", "name": "Printable Games", "area": "play",
        "maturity": "core", "path": "/games", "accent": "teal",
        "description": "Print-and-play Bible games for the table, co-op, or church room.",
    },
    {
        "id": "learning-adventure", "name": "Learning Adventure", "area": "labs",
        "maturity": "beta", "path": "/labs/learningadventure", "accent": "blue",
        "description": "Grammar, Math, Latin, and Geography practice in one place.",
    },
    {
        "id": "weekflow", "name": "WeekFlow", "area": "labs",
        "maturity": "beta", "path": "/labs/weekflow", "accent": "forest",
        "description": "Explore a calmer shared rhythm for family schedules and weekly logistics.",
    },
    {
        "id": "reading-quest", "name": "Reading Quest", "area": "labs",
        "hidden": True,  # Paused; retain the prototype for future review.
        "maturity": "sandbox", "path": "/labs/reading-quest", "accent": "forest",
        "description": "Practice phonics, spelling, and decoding in a gentle word adventure.",
    },
    {
        "id": "latin-quest", "group": "learning", "name": "Latin Quest", "area": "labs",
        "maturity": "sandbox", "path": "/labs/learningadventure/latin", "accent": "forest",
        "description": "The Word Notebook: translate, listen, or flip flashcards across 191 original Latin practice cards, with individual progress and gentle review.",
    },
    {
        "id": "math-fact-rally", "group": "learning", "name": "Math Fact Adventure", "area": "labs",
        "maturity": "sandbox", "path": "/labs/learningadventure/math", "accent": "blue",
        "description": "The Discovery Journal: solve number sentences, missing-number puzzles, or story problems across five stages, with verbal, typed, and choice answers.",
    },
    {
        "id": "grammar-grove", "group": "learning", "name": "Grammar Grove: The Sentence Workshop", "area": "labs",
        "maturity": "sandbox", "path": "/labs/learningadventure/grammar", "accent": "forest",
        "description": "Explore English grammar in a watercolor-inspired garden: identify parts of speech, build traditional sentence diagrams, and create sentences with solo or two-player play.",
    },
    {
        "id": "geo-detectives", "group": "learning", "name": "Geo You Know", "area": "labs",
        "maturity": "sandbox", "path": "/labs/learningadventure/geo", "accent": "gold",
        "description": "The Field Atlas: solve 125 landscape mysteries and explore 55 comparisons, with automatic two-team scoring and watercolor scenes.",
    },
    {
        "id": "bodybeat", "name": "BodyBeat", "area": "labs",
        "maturity": "sandbox", "path": "/labs/bodybeat", "accent": "gold",
        "description": "Reach for targets, dodge obstacles, and freeze to the beat in a camera-controlled rhythm game for one or two players.",
    },
    {
        "id": "chess-coach", "name": "Chess Coach", "area": "labs",
        "maturity": "sandbox", "path": "/labs/chess-coach", "accent": "forest",
        "description": "Play chess on your own board or on screen, with camera move checks, spoken replies, and hints.",
    },
    {
        "id": "scroll-quest", "name": "Scroll Quest", "area": "labs",
        "maturity": "beta", "path": "/labs/scroll-quest", "accent": "gold",
        "description": "Explore 54 Bible-story chapters across eight worlds in a 3D adventure for solo or local family play.",
    },
    {
        "id": "games-lab", "name": "Games Lab", "area": "labs",
        "maturity": "sandbox", "path": "/labs/games", "accent": "gold",
        "description": "Try small interactive game prototypes for families while we refine the controls, levels, and play flow.",
    },
    {
        "id": "same-brain", "name": "Same Brain?", "area": "labs",
        "maturity": "sandbox", "path": "/same-brain", "accent": "purple",
        "description": "Answer five weird questions, challenge a friend, and see how often your brains make the same choice.",
    },
    {
        "id": "coloring-studio", "name": "Coloring Studio", "area": "labs",
        "maturity": "experiment", "path": "/lesson-pack?coloring=1", "accent": "rose",
        "description": "Try optional generated coloring art inside a gathering pack.",
    },
)

MATURITY = {
    "core": "Dependable and supported",
    "beta": "Useful now; still being refined",
    "experiment": "Testing the idea and workflow",
    "sandbox": "Small prototype; may change or disappear",
}

AUDIENCE_PRODUCT_IDS = {
    "families": (
        "copywork", "gathering-builder", "verse-of-the-week",
        "family-game-night", "printable-games",
    ),
    "churches": (
        "gathering-builder", "worship", "family-game-night",
        "bible-bee", "printable-games",
    ),
}

AUDIENCE_DESCRIPTIONS = {
    "families": {
        "gathering-builder": "Turn one passage into a five-day family rhythm for reading, conversation, practice, and prayer.",
        "family-game-night": "Bring everyone together with a Bible-centered game that starts quickly.",
        "printable-games": "Keep a few print-and-play Bible activities ready for slow afternoons or co-op days.",
    },
    "churches": {
        "gathering-builder": "Build a ready-to-lead, all-age house-church gathering from one Bible passage.",
        "family-game-night": "Use low-prep participation to help a small gathering relax and connect.",
        "bible-bee": "Host an inclusive Scripture challenge using the phones already in the room.",
        "printable-games": "Keep table activities ready for children, mixed ages, or an informal gathering.",
    },
}

AUDIENCE_PATHS = {
    "families": {"gathering-builder": "/lesson-pack?mode=family"},
    "churches": {"gathering-builder": "/lesson-pack?mode=house-church"},
}


def product_is_available(product_id: str) -> bool:
    return any(product["id"] == product_id and not product.get("hidden", False) for product in PRODUCTS)


def products_for(area: str) -> tuple[dict, ...]:
    return tuple(product for product in PRODUCTS if product["area"] == area and not product.get("hidden", False))


def products_for_audience(audience: str) -> tuple[dict, ...]:
    product_by_id = {product["id"]: product for product in PRODUCTS}
    overrides = AUDIENCE_DESCRIPTIONS.get(audience, {})
    path_overrides = AUDIENCE_PATHS.get(audience, {})
    return tuple(
        {
            **product_by_id[product_id],
            "description": overrides.get(
                product_id, product_by_id[product_id]["description"]
            ),
            "path": path_overrides.get(product_id, product_by_id[product_id]["path"]),
        }
        for product_id in AUDIENCE_PRODUCT_IDS.get(audience, ())
        if product_id in product_by_id
    )

LEARNING_DETAILS = {
    "grammar-grove": {"admin_only": True, "subject": "Grammar", "level": "Words through sentence diagrams", "description": "Practice parts of speech, sentence building, and sentence diagrams."},
    "math-fact-rally": {"subject": "Math", "level": "Five skill stages; choose by readiness", "description": "Practice number sentences, missing numbers, or story problems at your learner’s level."},
    "latin-quest": {"subject": "Latin", "level": "Beginning vocabulary and translation", "description": "Build vocabulary, translate, listen, or review flashcards."},
    "geo-detectives": {"admin_only": True, "subject": "Geography", "level": "Maps, capitals, and landscape clues", "description": "Explore places and landscape mysteries at your learner’s pace."},
}


def learning_adventures():
    products = {product["id"]: product for product in PRODUCTS}
    return tuple(
        {**products[product_id], **details, "primary_cta": "Open " + details["subject"]}
        for product_id, details in LEARNING_DETAILS.items()
    )
