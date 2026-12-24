# test08-28-2025
from flask import Flask, Response, render_template, request, send_file, send_from_directory, redirect, url_for, session, flash, jsonify, g, after_this_request, has_request_context
from flask_dance.contrib.google import make_google_blueprint, google
from flask_dance.consumer import OAuth2ConsumerBlueprint
from flask_dance.consumer.storage import BaseStorage
from cryptography.fernet import Fernet, InvalidToken
from datetime import datetime

import os, json, re, traceback, hashlib, hmac, base64, csv, secrets
import logging
import mimetypes
import sys
import uuid
import socket
import ipaddress
import shutil
from html.parser import HTMLParser
from urllib.parse import urlparse, urljoin, urlunparse
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler
from zipfile import ZipFile
import threading
from io import BytesIO, StringIO
from datetime import datetime, timedelta, timezone
from firebase_admin import firestore
from werkzeug.utils import secure_filename
from werkzeug.middleware.proxy_fix import ProxyFix
from itsdangerous import BadData, URLSafeTimedSerializer
import time
import pathlib
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.dml.color import RGBColor
from verse_helpers import (
    request_verse_data,
    parse_and_clean_json,
    save_json_to_file,
    normalize_reference_title,
    normalize_verse_data,
    preserve_letter_suffix,
)
from build_pdf import generate_pdf
from PIL import Image, ImageDraw, ImageFont, ImageOps
from faithsparks.products import MISSION, PRIMARY_NAVIGATION, navigation_for_site
try:
    import markdown2  # type: ignore
except Exception:
    markdown2 = None

# Extracted services/utilities
from faithsparks.services.ai_budget import UNITS, ai_budget_ok
from faithsparks.services.firestore import (
    db,
    firebase_init_diagnostic,
    init_firebase,
    validate_firebase_credentials,
)
from faithsparks.services.storage import (
    delete_storage_path,
    delete_storage_prefix,
    download_from_storage,
    signed_url_for_path,
    upload_to_storage,
    upload_to_storage_checked,
)
from faithsparks.services.chords import (
    chart_has_chords,
    clean_pasted_chord_chart,
    normalize_key,
    parse_chord_chart,
    transpose_chart,
)
from faithsparks.services.worship_presentations import (
    MAX_PRESENTATION_BYTES,
    MAX_SERMON_NOTES_CHARS,
    WorshipPresentationDependencyError,
    WorshipPresentationError,
    extract_pptx_speaker_notes,
    presentation_conversion_capabilities,
    render_presentation,
    suggest_sermon_highlights,
)
from faithsparks.services.collections import get_collections, get_collection_meta, get_collection_verses, COLLECTIONS
from faithsparks.services.scripture import TRANSLATIONS as SCRIPTURE_TRANSLATIONS, translation_options as scripture_translation_options, available_translation_ids, copywork_translation_ids
from faithsparks.services.usage import _month_key, _get_user_plan, _get_usage, _quota_for_plan, _update_usage, _get_free_slugs
from faithsparks.services.users import get_user_doc, has_active_plus
from faithsparks.services.themes import THEMES, get_theme_vars, list_all_themes, get_theme_selection
from faithsparks.services.stripe_svc import (
    stripe, STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY,
    STRIPE_PRICE_FAMILY, STRIPE_PRICE_CLASSROOM,
    STRIPE_PRICE_FAMILY_MONTHLY, STRIPE_PRICE_FAMILY_ANNUAL,
    STRIPE_PRICE_CLASSROOM_MONTHLY, STRIPE_PRICE_CLASSROOM_ANNUAL,
    STRIPE_WEBHOOK_SECRET, resolve_price_id as _resolve_price_id
)
from faithsparks.util.slug import normalize_slug
from faithsparks.services import analytics as analytics_svc
from faithsparks.services.rate_limit import check_rate_limit
from faithsparks.services.weekflow_calendar import (
    CALENDAR_READONLY_SCOPE,
    EncryptedFirestoreCalendarTokenStorage,
    calendar_oauth_configured,
)
from faithsparks.util.request_utils import get_client_ip, get_request_payload, log_request_summary
from faithsparks.views.worksheets import MAX_WORKSHEETS_PER_REQUEST

# Pre-made worksheet packs sold elsewhere and unlocked with a product password.
# The files live in private_bundles/ (never under static/, which is public) and
# are served only by download_file_pack after an unlock or a recorded purchase.
# Passwords: PACK_PASSWORDS="esv_print=pass1,mega_bundle=pass2,..." overrides
# the original password for that pack (the originals are in public history).
PACK_CATALOG = {
    "esv_print": {"name": "ESV Print Handwriting (30 Worksheets)", "filename": "30_Pack_ESV.pdf",
                  "default_password": "sparks-esv-print"},
    "esv_cursive": {"name": "ESV Cursive Handwriting (30 Worksheets)", "filename": "30_Pack_ESV_Cursive.pdf",
                    "default_password": "sparks-esv-cursive"},
    "kjv_print": {"name": "KJV Print Handwriting (30 Worksheets)", "filename": "30_Pack_KJV.pdf",
                  "default_password": "sparks-kjv-print"},
    "kjv_cursive": {"name": "KJV Cursive Handwriting (30 Worksheets)", "filename": "30_Pack_KJV_Cursive.pdf",
                    "default_password": "sparks-kjv-cursive"},
    "mega_bundle": {"name": "Mega Bundle – All 4 Packs (120 Worksheets)", "filename": "30_Pack_MegaPack.zip",
                    "default_password": "sparks-mega-bundle"},
}
PACK_BUNDLES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "private_bundles")


def _pack_passwords() -> dict[str, str]:
    """Current password -> pack id (env overrides replace the original password)."""
    overrides = {}
    for item in os.getenv("PACK_PASSWORDS", "").split(","):
        pack_id, _, password = item.partition("=")
        if pack_id.strip() in PACK_CATALOG and password.strip():
            overrides[pack_id.strip()] = password.strip().lower()
    return {
        overrides.get(pack_id, meta["default_password"]): pack_id
        for pack_id, meta in PACK_CATALOG.items()
    }


_CONFIG_CACHE: dict[str, dict] = {}
_CONFIG_TTL_SECS = 60
CLEANUP_INTERVAL_S = 60 * 60
CLEANUP_MAX_AGE_S = 7 * 24 * 60 * 60
_LAST_CLEANUP: float = 0.0
try:
    SLOW_REQUEST_LOG_MS = max(0.0, float(os.getenv("SLOW_REQUEST_LOG_MS", "1500")))
except ValueError:
    SLOW_REQUEST_LOG_MS = 1500.0

def _get_cached_config(doc_id: str) -> dict | None:
    """Cache repeated config reads for a short TTL."""
    now = time.time()
    entry = _CONFIG_CACHE.get(doc_id)
    if entry and now - entry.get("ts", 0) < _CONFIG_TTL_SECS:
        return entry["data"]
    if not db:
        return {}
    try:
        snap = db.collection("config").document(doc_id).get()
        data = snap.to_dict() if snap.exists else {}
    except Exception:
        data = {}
    _CONFIG_CACHE[doc_id] = {"data": data, "ts": now}
    return data

def _refresh_owned_packs(email: str | None) -> set[str]:
    """Cache the list of user-owned packs in session to avoid repeated reads."""
    if not (db and email):
        session.pop("user_owned_packs", None)
        return set()
    try:
        docs = db.collection("users").document(email).collection("purchases").stream()
        packs = {doc.id for doc in docs}
    except Exception:
        packs = set()
    session["user_owned_packs"] = list(packs)
    return packs

def _should_fetch_usage(path: str) -> bool:
    """Only refresh usage info for high-traffic pages."""
    if not path:
        return False
    for prefix in ("/generate", "/browse", "/prints", "/history", "/plus", "/games"):
        if path.startswith(prefix):
            return True
    return False


_LATENCY_CRITICAL_PREFIXES = (
    "/worship/live/",
    "/labs/weekflow/homeschool",
    "/labs/weekflow/household",
    "/labs/weekflow/meals",
    "/labs/weekflow/medical",
    "/labs/weekflow/kids",
    "/labs/weekflow/schedule",
    "/labs/weekflow/today",
    "/labs/weekflow/travel",
    "/family-bible-bee/",
    "/family-game-night/",
    "/group-games/",
    "/church-games/",
    "/api/family-bible-bee/",
    "/api/family-game-night/rooms/",
    "/api/group-games/",
    "/api/church-games/",
)


def _is_latency_critical_path(path: str) -> bool:
    return bool(path and path.startswith(_LATENCY_CRITICAL_PREFIXES))

def _cleanup_output_dirs():
    global _LAST_CLEANUP
    now = time.time()
    if now - _LAST_CLEANUP < CLEANUP_INTERVAL_S:
        return
    _LAST_CLEANUP = now
    dirs = ["output", "output/thumbs", "output/packs"]
    cutoff = now - CLEANUP_MAX_AGE_S
    for base in dirs:
        path = pathlib.Path(base)
        if not path.exists():
            continue
        for child in path.iterdir():
            try:
                if child.is_dir():
                    continue
                if child.stat().st_mtime < cutoff:
                    child.unlink()
            except Exception:
                continue
    # Lesson packs are directory bundles rather than loose files. Keep recent
    # local fallbacks, but remove stale bundles after the same retention window;
    # durable production copies live in private object storage.
    lesson_pack_root = pathlib.Path("output") / "lesson_packs"
    if lesson_pack_root.exists():
        try:
            resolved_root = lesson_pack_root.resolve()
            for child in lesson_pack_root.iterdir():
                try:
                    resolved_child = child.resolve()
                    if (
                        child.is_dir()
                        and resolved_child.parent == resolved_root
                        and child.stat().st_mtime < cutoff
                    ):
                        shutil.rmtree(child)
                except Exception:
                    continue
        except Exception:
            pass
# --- App Setup ---
# --- Environment / config flags (MUST be defined before use) ---
# Render sets RENDER=true on every service. A missing APP_ENV there must never
# boot production in dev mode (dev secret key, insecure cookies, local fallbacks).
if os.getenv("RENDER") and not os.getenv("APP_ENV"):
    os.environ["APP_ENV"] = "production"
APP_ENV = os.getenv("APP_ENV", "dev").lower()
PRINTABLES_DOMAIN = (os.getenv("PRINTABLES_DOMAIN") or os.getenv("PRIMARY_DOMAIN") or "faithsparksprintables.com").strip().lower()
LEARNING_DOMAIN = os.getenv("LEARNING_DOMAIN", "faithsparkslearning.com").strip().lower()
PRIMARY_DOMAIN = PRINTABLES_DOMAIN


def _clean_domain(value: str) -> str:
    return value.strip().lower().removeprefix("https://").removeprefix("http://").strip("/").removeprefix("www.")


PRINTABLES_DOMAIN = _clean_domain(PRINTABLES_DOMAIN)
LEARNING_DOMAIN = _clean_domain(LEARNING_DOMAIN)
PRIMARY_DOMAIN = PRINTABLES_DOMAIN
_LEARNING_ROUTE_PREFIXES = (
    "/play", "/family-game-night", "/family-bible-bee", "/group-games",
    "/church-games", "/labs/learningadventure", "/labs/latin-quest", "/labs/scroll-quest",
    "/labs/chess-coach", "/labs/bodybeat", "/labs/games", "/same-brain",
)
_PRINTABLES_ROUTE_PREFIXES = (
    "/prepare", "/lesson-pack", "/generate", "/browse", "/games", "/worship",
    "/prints", "/verse-of-the-week", "/families", "/churches", "/start-here",
    "/labs/weekflow", "/plus", "/about", "/terms", "/privacy", "/copyright",
)


def _matches_path_prefix(path: str, prefixes: tuple[str, ...]) -> bool:
    return any(path == prefix or path.startswith(prefix + "/") for prefix in prefixes)


def _site_kind_for_host(host: str) -> str:
    hostname = (host or "").split(":", 1)[0].strip().lower().removeprefix("www.")
    return "learning" if hostname == LEARNING_DOMAIN else "printables"


def _domain_for_site(site_kind: str) -> str:
    return LEARNING_DOMAIN if site_kind == "learning" else PRINTABLES_DOMAIN


def _site_kind_for_path(path: str) -> str | None:
    if _matches_path_prefix(path or "/", _LEARNING_ROUTE_PREFIXES):
        return "learning"
    if _matches_path_prefix(path or "/", _PRINTABLES_ROUTE_PREFIXES):
        return "printables"
    return None

def _is_local_storage_allowed() -> bool:
    """Return True if local storage fallback is allowed (development-only by default)."""
    if os.getenv("USE_LOCAL_STORAGE", "").lower() in {"1", "true", "yes"}:
        return True
    return APP_ENV not in {"prod", "production"}

def _compute_static_version() -> str:
    """Cache-bust token for static assets. Changes whenever the deploy (or the
    static files) change, so returning visitors don't get stale CSS/JS."""
    explicit = os.getenv("RENDER_GIT_COMMIT") or os.getenv("STATIC_VERSION")
    if explicit:
        return explicit[:12]
    latest = 0.0
    for rel in (
        "static/theme.css",
        "static/product-journeys.css",
        "static/js/tool-controls.js",
        "static/dist/learning-home/learning-home.js",
        "static/darkmode.js",
        "static/admin.css",
        "static/bible_bee.css",
        "static/bible_bee.js",
        "static/dist/browse/browse.js",
        "static/dist/browse/browse.css",
        "static/dist/gathering/gathering.js",
        "static/dist/gathering/gathering.css",
        "static/dist/worksheet/worksheet.js",
        "static/dist/worksheet/worksheet.css",
        "static/dist/history/history.js",
        "static/dist/history/history.css",
        "static/dist/games/games.js",
        "static/dist/games/games.css",
        "static/dist/worship/worship.js",
        "static/dist/worship/worship.css",
        "static/dist/song-editor/song-editor.js",
        "static/dist/song-editor/song-editor.css",
        "static/dist/deck-review/deck-review.js",
        "static/dist/deck-review/deck-review.css",
        "static/dist/presentation-review/presentation-review.js",
        "static/dist/presentation-review/presentation-review.css",
        "static/dist/presentation-upload/presentation-upload.js",
        "static/dist/presentation-upload/presentation-upload.css",
        "static/dist/live-follow/live-follow.js",
        "static/dist/live-follow/live-follow.css",
        "static/dist/live-remote/live-remote.js",
        "static/dist/live-remote/live-remote.css",
        "static/dist/live-setup/live-setup.js",
        "static/dist/live-setup/live-setup.css",
    ):
        try:
            latest = max(latest, os.path.getmtime(rel))
        except OSError:
            pass
    return str(int(latest)) if latest else "1"

STATIC_VERSION = _compute_static_version()

# How long the navbar may serve is_pro/plan from the session cache before
# re-reading Firestore. Short enough that plan changes show up quickly.
_USER_FLAGS_TTL = 120.0  # seconds

# --- App Setup ---
from faithsparks.services.error_reporting import init_error_reporting  # noqa: E402

init_error_reporting(APP_ENV)
# Slim production images can lack a system MIME entry for Learning artwork.
mimetypes.add_type("image/webp", ".webp")
app = Flask(__name__)

# Fail fast in production if secret or required cloud storage config is missing
if APP_ENV in {"prod", "production"}:
    if not os.getenv("FLASK_SECRET_KEY"):
        raise RuntimeError("FLASK_SECRET_KEY must be set in production")
    if not os.getenv("FIREBASE_CREDS_JSON"):
        raise RuntimeError("FIREBASE_CREDS_JSON must be set in production to configure Firestore")
    try:
        validate_firebase_credentials()
    except Exception as exc:
        raise RuntimeError("FIREBASE_CREDS_JSON is invalid") from exc

app.secret_key = os.getenv("FLASK_SECRET_KEY", "dev-only-secret")


# Structured logging to stdout for easier aggregation
handler = logging.StreamHandler(sys.stdout)
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
if not app.logger.handlers:
    app.logger.addHandler(handler)
app.logger.setLevel(logging.INFO)
app.logger.propagate = False
if APP_ENV in {"prod", "production"}:
    app.logger.info("Firestore credentials validated; client initialization deferred to worker")


# Always prefer https URLs when generating links
app.config.update(PREFERRED_URL_SCHEME="https")

# Hard cap on any request body (largest legit upload: 25 MB presentation).
# Enforced by Werkzeug before CSRF or route code parses the form, including
# chunked uploads that send no Content-Length.
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024

# Only pin cookies to the apex domain in production
if APP_ENV in {"prod", "production"}:
    # Cookies cannot span the two unrelated domains. A fresh host-only cookie
    # name avoids collisions with the old .faithsparksprintables.com cookie.
    app.config["SESSION_COOKIE_DOMAIN"] = None
    app.config["SESSION_COOKIE_NAME"] = os.getenv("SESSION_COOKIE_NAME", "faithsparks_session_v2")

# Respect proxy headers (Render/Cloudflare) when enabled
enable_proxy_fix = os.getenv(
    "ENABLE_PROXY_FIX",
    "1" if APP_ENV in {"prod", "production"} else "0",
).lower() in {"1", "true", "yes"}
if enable_proxy_fix:
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)

@app.after_request
def cache_versioned_vendor_assets(response):
    """Vendor files carry their version in the filename, so they never change."""
    if _is_labs_path(request.path):
        return response
    if request.path.startswith("/static/vendor/") and response.status_code == 200 and re.search(r"-\d+\.\d+\.\d+", request.path):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif request.path.startswith("/static/dist/shared/") and response.status_code in (200, 304) and re.search(r"-[A-Za-z0-9_-]{8}\.js$", request.path):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif request.path.startswith("/static/worship/backgrounds/") and response.status_code in (200, 304):
        # Slide backgrounds rarely change: cache a week so song changes paint instantly
        # instead of re-checking the server on church Wi-Fi.
        response.headers["Cache-Control"] = "public, max-age=604800"
    elif request.path.startswith("/static/") and response.status_code in (200, 304):
        if request.args.get("v") == STATIC_VERSION:
            # ?v={{ static_v }} changes on every deploy (git commit), so these bytes
            # never change. Hand-numbered ?v=7 URLs keep revalidating (safer).
            response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        elif request.path.startswith("/static/bible_bee_avatars/"):
            response.headers["Cache-Control"] = "public, max-age=2592000"  # renamed when changed
        elif request.path.lower().endswith((".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".ico", ".mp4")):
            response.headers["Cache-Control"] = "public, max-age=86400"
    return response


@app.get("/.well-known/assetlinks.json")
def learning_android_links():
    if g.site_kind != "learning":
        abort(404)
    return jsonify([{
        "relation": ["delegate_permission/common.handle_all_urls"],
        "target": {
            "namespace": "android_app",
            "package_name": "learning.faithsparks.app",
            "sha256_cert_fingerprints": [
                "17:A5:EE:22:C0:FF:96:E5:53:34:28:4F:49:BC:62:B8:FB:3C:63:6A:C3:0E:FD:FB:B0:C1:F4:72:39:98:46:CF"
            ],
        },
    }])


@app.get("/family-mode.webmanifest")
def family_mode_manifest():
    if g.site_kind != "learning":
        abort(404)
    response = jsonify(
        name="Faith Sparks Family", short_name="Faith Sparks",
        id="/family-mode", start_url="/family-mode", scope="/",
        display="standalone", background_color="#faf6eb", theme_color="#163e35",
        icons=[dict(src=f"/static/learning-book-{size}.png", sizes=f"{size}x{size}", type="image/png")
               for size in (192, 512)],
    )
    response.mimetype = "application/manifest+json"
    return response


@app.route('/manifest.webmanifest')
def pwa_manifest():
    """Serve the PWA manifest with minimal caching for quick updates."""
    filename = 'learning.webmanifest' if g.site_kind == 'learning' else 'manifest.webmanifest'
    response = send_from_directory('static', filename)
    response.headers['Cache-Control'] = 'no-cache'
    response.headers['Content-Type'] = 'application/manifest+json'
    return response

@app.route('/service-worker.js')
def service_worker():
    """Serve the service worker from the app root, with its cache tied to this deploy."""
    with open(os.path.join(app.root_path, 'static', 'service-worker.js'), encoding='utf-8') as fh:
        body = fh.read().replace('__STATIC_VERSION__', STATIC_VERSION)
    response = Response(body, mimetype='text/javascript')
    response.headers['Cache-Control'] = 'no-cache'
    return response


@app.route('/offline')
def offline_page():
    """Standalone page the service worker shows when a page can't load at all.
    No user data on it, so a cached copy is safe on shared devices."""
    response = app.make_response(render_template('offline.html'))
    response.headers['Cache-Control'] = 'public, max-age=86400'
    return response


@app.route('/favicon.ico')
def favicon():
    """Serve the browser-default favicon path without a noisy 404."""
    filename = 'learning-book.ico' if g.site_kind == 'learning' else 'favicon.ico'
    response = send_from_directory('static', filename)
    response.headers['Cache-Control'] = 'public, max-age=86400'
    return response


@app.route('/robots.txt')
def robots_txt():
    body = "\n".join(
        [
            "User-agent: *",
            "Allow: /",
            "Disallow: /worship/live/",
            f"Sitemap: {request.url_root.rstrip('/')}/sitemap.xml",
            "",
        ]
    )
    return Response(body, mimetype="text/plain")


@app.route('/sitemap.xml')
def sitemap_xml():
    """Small, explicit sitemap; private workspaces and Labs stay out."""
    # Only pages a signed-out visitor (and a crawler) can actually open.
    site_kind = _site_kind_for_host(request.host)
    if site_kind == "learning":
        paths = ["/", "/family-game-night", "/family-bible-bee"]
    else:
        paths = [
            "/", "/about", "/start-here", "/families", "/churches", "/prepare", "/lesson-pack",
            "/generate", "/browse", "/verse-of-the-week",
            "/plus", "/terms", "/privacy", "/copyright",
        ]
        try:  # public collection pages (the same list /browse shows visitors)
            paths += [f"/browse/{c['slug']}" for c in get_collections(show_all=False)
                      if c.get("slug") and (c.get("kind") or "bundle") != "game"]  # games redirect
        except Exception:
            app.logger.warning("sitemap: collections unavailable", exc_info=True)
    origin = request.url_root.rstrip("/")
    urls = "".join(f"<url><loc>{origin}{path}</loc></url>" for path in paths)
    return Response(
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f"{urls}</urlset>",
        mimetype="application/xml",
    )

@app.route("/speeddie")
@app.route("/speeddie/")
def speeddie_app():
    return send_from_directory("speeddie", "index.html")


@app.route("/speeddie/<path:filename>")
def speeddie_static(filename):
    return send_from_directory("speeddie", filename)

@app.route("/verse-of-the-week")
def verse_of_the_week():
    """Weekly memory verse + one-click worksheet — a reason to return each week."""
    from faithsparks.util.verse_of_week import get_verse_of_week
    votw = get_verse_of_week()
    preview = None
    try:
        from faithsparks.services.scripture import fetch_verse_text
        preview = fetch_verse_text(votw["reference"], "web")  # public-domain, safe to display
    except Exception:
        preview = None
    return render_template("verse_of_week.html", votw=votw, preview=preview)


# Jinja filter for Markdown
def _md(text: str) -> str:
    try:
        if not text:
            return ""
        if markdown2:
            return markdown2.markdown(text)
        return text
    except Exception:
        return text

app.jinja_env.filters["markdown"] = _md


def _ink_filter(color, *backgrounds, minimum=4.5):
    from faithsparks.services.themes import ink
    return ink(str(color or ""), *[str(b) for b in backgrounds if b], minimum=minimum)


app.jinja_env.filters["ink"] = _ink_filter
app.jinja_env.globals["ink"] = _ink_filter


def _mix_global(a, b, amount=0.18):
    from faithsparks.services.themes import mix
    return mix(str(a or ""), str(b or ""), float(amount))


app.jinja_env.globals["mix"] = _mix_global

# The Meta Pixel loads only on these marketing and checkout pages: never where
# children play (games, Labs), and never on WeekFlow, worship or account pages.
META_PIXEL_ENDPOINTS = frozenset({
    "public.index", "public.about", "public.start_here", "public.prepare",
    "browse", "browse_detail", "plus_pricing", "plus_success", "buy_success",
    "family_game_night_success", "verse_of_the_week", "worship_getting_started",
})
app.jinja_env.globals["META_PIXEL_ENDPOINTS"] = META_PIXEL_ENDPOINTS

# Recommended cookie settings (don't break localhost/dev)
app.config["SESSION_COOKIE_SECURE"] = (APP_ENV in {"prod", "production"})
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


# Helpful OAuth env flags (no-op if already set)
os.environ.setdefault("OAUTHLIB_RELAX_TOKEN_SCOPE", "1")
# Do NOT set OAUTHLIB_INSECURE_TRANSPORT to 1 in production

# --- Google Auth ---
_GOOGLE_SIGNIN_TOKEN_COLLECTION = "google_signin_tokens"
_GOOGLE_SIGNIN_TOKEN_SESSION_KEY = "_google_signin_token_ref"
_GOOGLE_SIGNIN_TOKEN_CACHE: dict[str, tuple[float, dict]] = {}
_GOOGLE_SIGNIN_TOKEN_CACHE_TTL = 300


def _google_signin_token_fernet() -> Fernet:
    material = hashlib.sha256(f"faithsparks-google-signin:{app.secret_key}".encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(material))


def _cache_google_signin_token(handle: str, token: dict) -> None:
    if len(_GOOGLE_SIGNIN_TOKEN_CACHE) >= 1024:
        oldest = sorted(_GOOGLE_SIGNIN_TOKEN_CACHE.items(), key=lambda item: item[1][0])[:256]
        for stale_handle, _entry in oldest:
            _GOOGLE_SIGNIN_TOKEN_CACHE.pop(stale_handle, None)
    _GOOGLE_SIGNIN_TOKEN_CACHE[handle] = (time.time(), dict(token))


class EncryptedFirestoreGoogleTokenStorage(BaseStorage):
    """Keep ordinary Google sign-in grants out of Flask's cookie session."""

    @staticmethod
    def _legacy_key(blueprint) -> str:
        return f"{getattr(blueprint, 'name', 'google')}_oauth_token"

    def get(self, blueprint):
        legacy_key = self._legacy_key(blueprint)
        legacy = session.get(legacy_key)
        if isinstance(legacy, dict) and legacy.get("access_token"):
            if db:
                try:
                    self.set(blueprint, legacy)
                except Exception:
                    app.logger.warning("Could not migrate Google sign-in token out of cookie", exc_info=True)
            return legacy

        handle = str(session.get(_GOOGLE_SIGNIN_TOKEN_SESSION_KEY) or "").strip()
        if not handle or not db:
            return None
        cached = _GOOGLE_SIGNIN_TOKEN_CACHE.get(handle)
        if cached and time.time() - cached[0] <= _GOOGLE_SIGNIN_TOKEN_CACHE_TTL:
            return dict(cached[1])
        try:
            snapshot = db.collection(_GOOGLE_SIGNIN_TOKEN_COLLECTION).document(handle).get()
            if not snapshot.exists:
                return None
            encrypted = str((snapshot.to_dict() or {}).get("encryptedToken") or "")
            if not encrypted:
                return None
            token = json.loads(_google_signin_token_fernet().decrypt(encrypted.encode("utf-8")))
            if not isinstance(token, dict) or not token.get("access_token"):
                return None
            _cache_google_signin_token(handle, token)
            return token
        except (InvalidToken, json.JSONDecodeError, TypeError, ValueError):
            app.logger.warning("Saved Google sign-in token could not be decoded")
            return None
        except Exception:
            app.logger.warning("Saved Google sign-in token could not be loaded", exc_info=True)
            return None

    def set(self, blueprint, token):
        if not isinstance(token, dict) or not token.get("access_token"):
            raise ValueError("Google returned an invalid sign-in token")
        legacy_key = self._legacy_key(blueprint)
        if not db:
            session[legacy_key] = token
            return
        handle = str(session.get(_GOOGLE_SIGNIN_TOKEN_SESSION_KEY) or "").strip() or secrets.token_urlsafe(24)
        normalized = json.loads(json.dumps(token, default=str))
        encrypted = _google_signin_token_fernet().encrypt(
            json.dumps(normalized, separators=(",", ":"), sort_keys=True).encode("utf-8")
        )
        db.collection(_GOOGLE_SIGNIN_TOKEN_COLLECTION).document(handle).set({
            "encryptedToken": encrypted.decode("utf-8"),
            "updatedAt": firestore.SERVER_TIMESTAMP,
            "expireAt": datetime.now(timezone.utc) + timedelta(days=90),
        })
        session[_GOOGLE_SIGNIN_TOKEN_SESSION_KEY] = handle
        session.pop(legacy_key, None)
        _cache_google_signin_token(handle, normalized)

    def delete(self, blueprint):
        handle = str(session.get(_GOOGLE_SIGNIN_TOKEN_SESSION_KEY) or "").strip()
        if handle and db:
            try:
                db.collection(_GOOGLE_SIGNIN_TOKEN_COLLECTION).document(handle).delete()
            except Exception:
                app.logger.warning("Saved Google sign-in token could not be deleted", exc_info=True)
        _GOOGLE_SIGNIN_TOKEN_CACHE.pop(handle, None)
        session.pop(_GOOGLE_SIGNIN_TOKEN_SESSION_KEY, None)
        session.pop(self._legacy_key(blueprint), None)


google_signin_token_storage = EncryptedFirestoreGoogleTokenStorage()
google_bp = make_google_blueprint(
    client_id=os.environ.get("GOOGLE_OAUTH_CLIENT_ID"),
    client_secret=os.environ.get("GOOGLE_OAUTH_CLIENT_SECRET"),
    redirect_to="oauth_finish",                    # <— was "index"
    scope=["openid", "https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"],
    storage=google_signin_token_storage,
)
app.register_blueprint(google_bp, url_prefix="/login")

# Calendar access is a separate, optional grant. Unlike the ordinary sign-in
# token, this more sensitive token is encrypted in Firestore and never stored in
# the browser session cookie.
weekflow_calendar_google_bp = OAuth2ConsumerBlueprint(
    "weekflow_google_calendar",
    __name__,
    client_id=os.environ.get("GOOGLE_OAUTH_CLIENT_ID"),
    client_secret=os.environ.get("GOOGLE_OAUTH_CLIENT_SECRET"),
    scope=[
        "openid",
        "https://www.googleapis.com/auth/userinfo.email",
        CALENDAR_READONLY_SCOPE,
    ],
    base_url="https://www.googleapis.com/",
    authorization_url="https://accounts.google.com/o/oauth2/auth",
    token_url="https://accounts.google.com/o/oauth2/token",
    auto_refresh_url="https://accounts.google.com/o/oauth2/token",
    auto_refresh_kwargs={
        "client_id": os.environ.get("GOOGLE_OAUTH_CLIENT_ID"),
        "client_secret": os.environ.get("GOOGLE_OAUTH_CLIENT_SECRET"),
    },
    authorization_url_params={
        "access_type": "offline",
        "include_granted_scopes": "true",
        "prompt": "consent select_account",
    },
    redirect_to="weekflow.calendar_oauth_finish",
    storage=EncryptedFirestoreCalendarTokenStorage(),
    use_pkce=True,
)


@weekflow_calendar_google_bp.before_app_request
def expose_weekflow_calendar_session():
    g.weekflow_calendar_google = weekflow_calendar_google_bp.session


@weekflow_calendar_google_bp.before_request
def protect_weekflow_calendar_oauth():
    if not session.get("user_email"):
        destination = url_for("weekflow_google_calendar.login")
        return redirect(url_for("start_google_login", next=destination))
    if not calendar_oauth_configured():
        return "Google Calendar connection is not configured.", 503


app.register_blueprint(weekflow_calendar_google_bp, url_prefix="/connect")

@app.before_request
def add_request_id():
    if not getattr(g, "req_id", None):
        g.req_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
    g.request_started_at = time.perf_counter()

@app.before_request
def cleanup_old_outputs():
    # Never make a presenter poll or in-room game action pay for maintenance.
    if _is_latency_critical_path(request.path or ""):
        return
    _cleanup_output_dirs()

def _can_access_library():
    """Keep personal libraries on Printables, restrict Learning to authenticated admins."""
    return getattr(g, "site_kind", None) != "learning" or (
        is_admin_email(session.get("user_email")) and google.authorized
    )


@app.before_request
def force_primary_domain():
    host = request.host.split(":", 1)[0].strip().lower()
    site_kind = _site_kind_for_host(host)
    g.site_kind = site_kind

    # Check before the production redirect to the Printables domain.
    if _matches_path_prefix(request.path, ("/prints", "/library", "/history")) and not _can_access_library():
        abort(404)

    if APP_ENV not in {"prod", "production"}:
        return

    known_hosts = {
        PRINTABLES_DOMAIN, f"www.{PRINTABLES_DOMAIN}",
        LEARNING_DOMAIN, f"www.{LEARNING_DOMAIN}",
    }
    parsed = urlparse(request.url)
    if host not in known_hosts:
        target = parsed._replace(scheme="https", netloc=PRINTABLES_DOMAIN)
        return redirect(urlunparse(target), code=301)

    if host.startswith("www."):
        target = parsed._replace(scheme="https", netloc=host[4:])
        return redirect(urlunparse(target), code=301)

    route_site = _site_kind_for_path(request.path)
    if route_site and route_site != site_kind:
        target = parsed._replace(scheme="https", netloc=_domain_for_site(route_site))
        return redirect(urlunparse(target), code=301)

def is_safe_url(target: str) -> bool:
    if not target:
        return False
    ref = urlparse(request.host_url)
    test = urlparse(urljoin(request.host_url, target))
    return (test.scheme in ("http", "https")) and (ref.netloc == test.netloc)

def _drop_stale_google_signin(reason: str) -> None:
    """Never leave someone half signed in (Google token kept, name and email gone).

    That state shows the wrong worship library and refuses edits instead of
    asking them to sign in. Deleting the stale token turns it into a normal
    signed-out visit; Google remembers the account, so signing in is one click.
    """
    app.logger.warning("auth: signed out stale Google token path=%s reason=%s", request.path, reason)
    try:
        del google_bp.token
    except Exception:
        google_signin_token_storage.delete(google_bp)
    for key in ("user_info", "user_email", "user_owned_packs"):
        session.pop(key, None)


@app.before_request
def load_user_info():
    # When Flask-Dance blueprint handles /login/google*, capture ?next=...
    if request.blueprint == "google" or request.path.startswith("/login/google"):
        nxt = request.args.get("next")
        if nxt and is_safe_url(nxt):
            session["post_login_next"] = nxt
        return  # don't do user_info fetch mid-dance

    if google.authorized:
        if "user_info" not in session:
            try:
                resp = google.get("/oauth2/v1/userinfo")
                if not resp.ok:
                    app.logger.warning("auth: userinfo refresh failed path=%s status=%s", request.path, resp.status_code)
                    if resp.status_code in {400, 401, 403}:
                        _drop_stale_google_signin("userinfo_rejected")
                if resp.ok:
                    raw_google_info = resp.json()
                    google_info = raw_google_info if isinstance(raw_google_info, dict) else {}
                    if google_info.get("verified_email") is False:
                        # Access (and admin) is granted by email: never trust an unverified one.
                        google_signin_token_storage.delete(google_bp)
                        session.clear()
                        flash("Please verify your Google account's email address, then sign in again.", "warning")
                        return redirect(url_for("public.index") if "public.index" in app.view_functions else "/")
                    session["user_info"] = {
                        key: google_info.get(key)
                        for key in ("email", "name", "picture")
                        if google_info.get(key)
                    }
                    session["user_email"] = session["user_info"].get("email")
                    session["clear_storage"] = True
                    _refresh_owned_packs(session["user_email"])
            except Exception as exc:
                # Token expired or revoked — clear session so user is prompted to re-auth
                app.logger.warning("auth: dropped identity path=%s reason=userinfo_error", request.path, exc_info=True)
                if type(exc).__name__ in {"TokenExpiredError", "InvalidGrantError", "InvalidTokenError"}:
                    _drop_stale_google_signin("token_expired")
                session.pop("user_info", None)
                session.pop("user_email", None)
                session.pop("user_owned_packs", None)
        elif not session.get("user_owned_packs"):
            _refresh_owned_packs(session.get("user_email"))
        elif isinstance(session.get("user_info"), dict):
            # Older cookies may still contain Google's full userinfo response.
            session["user_info"] = {
                key: session["user_info"].get(key)
                for key in ("email", "name", "picture")
                if session["user_info"].get(key)
            }
    else:
        if session.get("user_email"):
            app.logger.warning(
                "auth: dropped identity path=%s reason=token_unavailable has_handle=%s",
                request.path, bool(session.get(_GOOGLE_SIGNIN_TOKEN_SESSION_KEY)),
            )
        session.pop("user_info", None)
        session.pop("user_email", None)
        session.pop("user_owned_packs", None)
        session.pop("_uc", None)


_LABS_OWNER_COOKIE = "faithsparks_labs_owner"


def _is_labs_path(path):
    return (
        path in {"/labs", "/same-brain"}
        or path.startswith(("/labs/", "/static/labs/", "/same-brain/"))
        or (path == "/lesson-pack" and request.method in {"GET", "HEAD"}
            and request.args.get("coloring", "").strip().lower() in {"1", "true", "yes", "on"})
    )


@app.before_request
def require_labs_access():
    if not _is_labs_path(request.path):
        return
    email = session.get("user_email") if google.authorized else None
    if not email:
        if request.method in ("GET", "HEAD") and not request.path.startswith("/static/"):
            return redirect(url_for("start_google_login", next=request.full_path.rstrip("?")))
        return "Sign in to access Faith Sparks Labs.", 401
    if not is_admin_email(email) and not has_active_plus(get_user_doc(email)):
        if request.method in {"GET", "HEAD"} and not request.path.startswith("/static/"):
            return render_template("labs_access.html", continue_path=request.full_path.rstrip("?")), 403
        return "Faith Sparks Labs requires an active Plus membership.", 403
    secret = app.secret_key
    if isinstance(secret, str):
        secret = secret.encode("utf-8")
    g.labs_owner = hmac.new(secret, ("faithsparks-labs:" + email.casefold()).encode("utf-8"), hashlib.sha256).hexdigest()


@app.after_request
def protect_labs_response(response):
    if not _is_labs_path(request.path):
        return response
    response.headers["Cache-Control"] = "private, no-store"
    response.vary.add("Cookie")
    owner = getattr(g, "labs_owner", None)
    previous = request.cookies.get(_LABS_OWNER_COOKIE)
    if owner and owner != previous:
        response.set_cookie(_LABS_OWNER_COOKIE, owner, secure=request.is_secure or APP_ENV in {"prod", "production"}, samesite="Lax")
    elif not owner and previous:
        response.delete_cookie(_LABS_OWNER_COOKIE)
    return response


_COOKIE_SESSION_SOFT_LIMIT = 3400
_COOKIE_SESSION_PRUNE_KEYS = (
    "bible_bee_recent_references",
    "family_game_night_recent_prompt_ids",
    "family_game_night_hidden_prompt_ids",
    "family_game_night_favorite_prompt_ids",
    "bible_bee_host_rooms",
    "act_it_out_host_rooms",
    "invite",
    "promo",
    "plan",
    "interval",
    "utm",
    "referrer",
    "clear_storage",
    "unlocked_pack_id",
    # Capability maps are pruned only if lighter history state was insufficient.
    "family_game_pairing_tokens",
    "bible_bee_pairing_tokens",
    "family_game_controller_roles",
    "act_it_out_host_keys",
)


def _signed_session_size() -> int:
    try:
        serializer = app.session_interface.get_signing_serializer(app)
        return len(serializer.dumps(dict(session))) if serializer else 0
    except Exception:
        return 0


def _compact_cookie_session() -> tuple[int, int, list[str]]:
    """Keep Flask's signed cookie below browser limits without losing auth."""
    before = _signed_session_size()
    if before <= _COOKIE_SESSION_SOFT_LIMIT:
        return before, before, []
    removed: list[str] = []
    flashes = session.get("_flashes")
    if isinstance(flashes, list) and flashes:
        compact_flashes = []
        for category, message in flashes[-3:]:
            compact_flashes.append((str(category)[:30], str(message)[:500]))
        session["_flashes"] = compact_flashes
    for key in _COOKIE_SESSION_PRUNE_KEYS:
        if _signed_session_size() <= _COOKIE_SESSION_SOFT_LIMIT:
            break
        if key in session:
            session.pop(key, None)
            removed.append(key)
    return before, _signed_session_size(), removed


@app.after_request
def clear_worship_caches_after_write(response):
    """Any worship change (songs, services, members, churches) clears the Plan page caches.

    Live remote taps are excluded: they never change the library and must stay fast.
    """
    path = request.path or ""
    if request.method == "POST" and path.startswith("/worship") and not path.startswith("/worship/live/"):
        _clear_all_worship_caches()
    return response


@app.after_request
def compact_oversized_cookie_session(response):
    before, after, removed = _compact_cookie_session()
    if removed:
        app.logger.info("Compacted cookie session from %d to %d bytes; removed=%s", before, after, removed)
    elif after > _COOKIE_SESSION_SOFT_LIMIT:
        app.logger.warning("Cookie session remains large after safe compaction: %d bytes", after)
    return response


# -----------------------------
# CSRF (lightweight, no Flask-WTF)
# -----------------------------
from flask import abort

CSRF_SESSION_KEY = "_csrf_token"
CSRF_HEADER_NAME = "X-CSRF-Token"
CSRF_ALT_HEADER_NAME = "X-CSRFToken"
CSRF_FORM_FIELD = "csrf_token"

def _get_csrf_token() -> str:
    """Return (and create if missing) a session-bound CSRF token."""
    tok = session.get(CSRF_SESSION_KEY)
    if not tok:
        tok = secrets.token_urlsafe(32)
        session[CSRF_SESSION_KEY] = tok
    return tok

def _constant_time_eq(a: str, b: str) -> bool:
    try:
        return secrets.compare_digest(a or "", b or "")
    except Exception:
        return False

# Routes/endpoints to skip CSRF checks (webhooks + OAuth + static)
_CSRF_EXEMPT_PREFIXES = (
    "/stripe/webhook",
    "/login/google",     # flask-dance endpoints under this prefix
    "/oauth",            # your /oauth/finish etc
    "/static/",
    "/service-worker.js",
    "/manifest.webmanifest",
)
_CSRF_CAPABILITY_POST_PREFIXES = (
    "/family-game-night/controller/",
    "/family-bible-bee/controller/",
    "/worship/live/exchange/",
    "/worship/live/control/",
    "/worship/live/display/",
)

@app.before_request
def csrf_protect():
    """Validate CSRF token on mutating requests."""
    if request.method in ("GET", "HEAD", "OPTIONS", "TRACE"):
        return

    path = request.path or ""
    for p in _CSRF_EXEMPT_PREFIXES:
        if path.startswith(p):
            return
    # Pairing is authorized by a high-entropy, expiring, single-use capability
    # token. Some mobile QR/browser handoffs lose the session cookie created by
    # the GET before submitting the form, so session-bound CSRF is unreliable
    # for these two narrowly scoped endpoints.
    if request.method == "POST" and any(path.startswith(p) for p in _CSRF_CAPABILITY_POST_PREFIXES):
        return

    # Accept token from header (AJAX/fetch) or form field
    sent = (
        request.headers.get(CSRF_HEADER_NAME)
        or request.headers.get(CSRF_ALT_HEADER_NAME)
        or request.form.get(CSRF_FORM_FIELD)
    )

    expected = session.get(CSRF_SESSION_KEY)

    if not expected:
        # session missing token -> force creation and fail this request
        _get_csrf_token()
        abort(403)

    if not _constant_time_eq(sent, expected):
        abort(403)

from faithsparks.views.speeddie_online import create_blueprint as create_speeddie_blueprint
app.register_blueprint(create_speeddie_blueprint(_get_csrf_token))


@app.context_processor
def inject_csrf():
    """Expose csrf_token() helper to all templates."""
    return {"csrf_token": _get_csrf_token}


@app.before_request
def track_visit():
    if request.method not in ("GET", "HEAD"):
        return
    endpoint = request.endpoint or ""
    path = request.path or ""
    if endpoint == "static" or path.startswith("/static/") or _is_latency_critical_path(path):
        return
    try:
        ip = get_client_ip()
        ua = request.headers.get("User-Agent", "")
        analytics_svc.record_visit(ip, ua)
    except Exception:
        app.logger.debug("Failed to record visit", exc_info=True)


@app.after_request
def add_security_headers(resp):
    """Every page: no framing by other sites (clickjacking), no MIME sniffing,
    and HTTPS-only in production."""
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    csp = resp.headers.get("Content-Security-Policy", "")
    if "frame-ancestors" not in csp:
        resp.headers["Content-Security-Policy"] = (csp + "; " if csp else "") + "frame-ancestors 'self'"
    if APP_ENV in {"prod", "production"}:
        resp.headers.setdefault("Strict-Transport-Security", "max-age=31536000")
    return resp


@app.after_request
def add_correlation_headers(resp):
    req_id = getattr(g, "req_id", None)
    if req_id:
        resp.headers["X-Request-ID"] = req_id
    started_at = getattr(g, "request_started_at", None)
    if started_at is not None:
        duration_ms = max(0.0, (time.perf_counter() - started_at) * 1000)
        resp.headers["Server-Timing"] = f"app;dur={duration_ms:.1f}"
        if duration_ms >= SLOW_REQUEST_LOG_MS:
            app.logger.warning(
                "Slow request id=%s method=%s path=%s duration_ms=%.1f status=%s",
                req_id, request.method, request.path, duration_ms, resp.status_code,
            )
    if (request.path or "").startswith("/worship/live/"):
        # Live links carry short-lived capabilities and must never be cached,
        # indexed, previewed, or leaked through a referrer on any response path.
        resp.headers["Cache-Control"] = "private, no-store"
        resp.headers["Pragma"] = "no-cache"
        resp.headers["Expires"] = "0"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive, nosnippet"
    elif (request.path or "").startswith((
        "/labs/weekflow/calendar",
        "/labs/weekflow/homeschool",
        "/labs/weekflow/household",
        "/labs/weekflow/meals",
        "/labs/weekflow/medical",
        "/labs/weekflow/kids",
        "/labs/weekflow/schedule",
        "/labs/weekflow/today",
        "/labs/weekflow/travel",
        "/connect/weekflow_google_calendar",
        "/lesson-pack/result/",
        "/lesson-pack/download/",
    )):
        # Calendar views and owned lesson-pack artifacts are private data. They
        # must not enter browser, CDN, or intermediary caches.
        resp.headers["Cache-Control"] = "private, no-store"
        resp.headers["Pragma"] = "no-cache"
        resp.headers["Expires"] = "0"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive, nosnippet"
    elif (request.path or "").startswith(("/labs", "/speeddie")):
        resp.headers["X-Robots-Tag"] = "noindex, nofollow"
    elif (request.path or "").startswith("/worship"):
        # Worship pages can contain private church material or short-lived
        # capability links. Keep every response out of caches, search indexes,
        # previews, and outbound referrers—not only the live-control routes.
        resp.headers["Cache-Control"] = "private, no-store"
        resp.headers["Pragma"] = "no-cache"
        resp.headers["Expires"] = "0"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["X-Robots-Tag"] = "noindex, nofollow, noarchive, nosnippet"
    return resp


app.teardown_appcontext(analytics_svc.close_db)

# quotas and usage moved to yourapp.services.usage

# --- Helpers ---
def login_required(func):
    from functools import wraps
    @wraps(func)
    def wrapper(*args, **kwargs):
        if not google.authorized:
            # keep path + query (e.g., /generate?v=John%203:16%20(ESV))
            next_url = request.full_path.rstrip("?") if request.query_string else request.path
            return redirect(url_for("google.login", next=next_url))
        return func(*args, **kwargs)
    return wrapper

def admin_required(func):
    from functools import wraps
    @wraps(func)
    def wrapper(*args, **kwargs):
        if not google.authorized:
            next_url = request.full_path.rstrip("?") if request.query_string else request.path
            return redirect(url_for("google.login", next=next_url))
        email = session.get('user_email')
        if not is_admin_email(email):
            return "Forbidden", 403
        return func(*args, **kwargs)
    return wrapper

def is_public_browse_enabled() -> bool:
    return os.getenv('PUBLIC_BROWSE', '0') in ('1','true','True','yes','on')

def _fmt_dt(ts):
    try:
        return ts.strftime('%Y-%m-%d %H:%M') if ts else None
    except Exception:
        try:
            # Fallback to string
            return str(ts)
        except Exception:
            return None


def get_pack_by_password(raw_password: str):
    """Normalize and resolve a pack from a user-entered password."""
    if not raw_password:
        return None
    entered = raw_password.strip().lower()
    for password, pack_id in _pack_passwords().items():
        if hmac.compare_digest(entered.encode(), password.encode()):
            return get_pack_by_id(pack_id)
    return None


def get_pack_by_id(pack_id: str):
    """Return pack metadata by its id."""
    meta = PACK_CATALOG.get(pack_id or "")
    if not meta:
        return None
    return {"id": pack_id, "name": meta["name"], "filename": meta["filename"]}


def _user_has_pack(user_email: str | None, pack_id: str) -> bool:
    if not (user_email and pack_id):
        return False
    owned = set(session.get("user_owned_packs") or [])
    if pack_id in owned:
        return True
    if not db:
        return False
    try:
        doc = (
            db.collection("users")
            .document(user_email)
            .collection("purchases")
            .document(pack_id)
            .get()
        )
        exists = doc.exists
        if exists:
            owned.add(pack_id)
            session["user_owned_packs"] = list(owned)
        return exists
    except Exception:
        return False


# --- Downloads portal ---
@app.route("/downloads", methods=["GET", "POST"])
def downloads():
    """
    Password-gated portal for pre-made worksheet packs.
    """
    error = None
    pack = None

    if request.method == "POST":
        password = request.form.get("password", "")
        pack = get_pack_by_password(password)
        if not pack:
            error = "That password doesn’t match any product. Please double-check and try again."
        else:
            session["unlocked_pack_id"] = pack["id"]
            flash(f"Unlocked {pack['name']}.", "success")

    if not pack:
        unlocked = session.get("unlocked_pack_id")
        if unlocked:
            pack = get_pack_by_id(unlocked)

    user_email = session.get("user_email")

    return render_template("downloads.html", error=error, pack=pack, user_email=user_email)


@app.route("/downloads/file/<pack_id>")
def download_file_pack(pack_id):
    """
    Serve the actual bundle for the unlocked pack.
    """
    unlocked_id = session.get("unlocked_pack_id")
    user_email = session.get("user_email")
    if not ((unlocked_id and unlocked_id == pack_id) or _user_has_pack(user_email, pack_id)):
        flash("Please enter your product password first.")
        return redirect(url_for("downloads"))
    if not unlocked_id and _user_has_pack(user_email, pack_id):
        session["unlocked_pack_id"] = pack_id

    pack = get_pack_by_id(pack_id)
    if not pack:
        flash("We couldn’t find that product.")
        return redirect(url_for("downloads"))

    bundles_dir = PACK_BUNDLES_DIR
    filename = pack["filename"]
    file_path = os.path.join(bundles_dir, filename)

    if not os.path.exists(file_path):
        app.logger.warning("Bundle missing on disk: %s", file_path)
        flash("We couldn’t find your download file. Please contact support.")
        return redirect(url_for("downloads"))

    return send_from_directory(
        bundles_dir,
        filename,
        as_attachment=True,
        download_name=filename,
    )


@app.route("/downloads/claim", methods=["POST"])
@login_required
def claim_pack():
    """
    Save the unlocked pack to the signed-in user's library.
    """
    user_email = session.get("user_email")
    pack_id = request.form.get("pack_id")
    if not pack_id:
        flash("We couldn’t tell which pack to save.")
        return redirect(url_for("downloads"))

    pack_meta = get_pack_by_id(pack_id)
    if not pack_meta:
        flash("That pack doesn’t exist.")
        return redirect(url_for("downloads"))

    try:
        doc_ref = (
            db.collection("users")
            .document(user_email)
            .collection("purchases")
            .document(pack_id)
        )
        doc_ref.set(
            {
                "pack_id": pack_id,
                "name": pack_meta["name"],
                "filename": pack_meta["filename"],
                "created_at": firestore.SERVER_TIMESTAMP,
                "source": "downloads_portal",
            },
            merge=True,
        )
        flash("Pack saved to your Faith Sparks Library! You can access it anytime from your account.")
        owned = set(session.get("user_owned_packs") or [])
        owned.add(pack_id)
        session["user_owned_packs"] = list(owned)
    except Exception as e:
        app.logger.exception("Failed to save pack to library: %s", e)
        flash("We couldn’t save this to your library. Please try again.")

    return redirect(url_for("downloads"))


@app.route("/downloads/restore/<pack_id>")
@login_required
def restore_pack(pack_id):
    """
    Restore an owned pack from Library, set session unlock, and bounce to portal.
    """
    user_email = session.get("user_email")
    if not _user_has_pack(user_email, pack_id):
        flash("That pack is not in your library yet.")
        return redirect(url_for("prints"))
    session["unlocked_pack_id"] = pack_id
    flash("Pack ready to download.")
    return redirect(url_for("downloads"))

# normalize_slug moved to yourapp.util.slug

def extract_version_from_text(text, fallback_version):
    norm_fallback = (fallback_version or "esv").lower().strip()
    fallback_version = "esv" if norm_fallback in ("", "auto") else norm_fallback
    match = re.search(r'\(([A-Za-z0-9]{2,12})\)\s*$', text.strip())
    if match:
        version = match.group(1).lower()
        verse = text[:match.start()].strip()
    else:
        version = fallback_version
        verse = text.strip()
    return version, normalize_reference_title(verse)


def _boolish(value, default=False):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.lower().strip() in {"1", "true", "yes", "on"}
    return bool(value) if value is not None else default


SONGS_DIR = os.path.join(app.root_path, "songs")  # kept for local fallback

# --- Worship song persistence helpers ---
_WORSHIP_COLLECTION = "worship_songs"
_WORSHIP_SETLIST_COLLECTION = "worship_setlists"
_WORSHIP_MEDIA_COLLECTION = "worship_media"
_WORSHIP_LIVE_COLLECTION = "worship_live_sessions"
_WORSHIP_SCOPE_COLLECTION = "worship_scopes"
_WORSHIP_CHURCH_COLLECTION = "worship_churches"
_DEFAULT_WORSHIP_SCOPE = "default"
_worship_seeded = False
# Per-scope cache: {scope_id: {"data": list[dict], "ts": float}}
_worship_songs_cache: dict[str, dict] = {}
_WORSHIP_CACHE_TTL = 10.0  # seconds when several workers each keep their own copy
_WORSHIP_SINGLE_PROCESS_CACHE_TTL = 300.0  # one worker: every write clears it, so it can't go stale
_worship_page_cache: dict[tuple, tuple[float, object]] = {}


def _worship_cache_ttl() -> float:
    """Long cache only when one process serves everything (render.yaml: WEB_CONCURRENCY=1)."""
    if os.getenv("WEB_CONCURRENCY", "").strip() == "1":
        return _WORSHIP_SINGLE_PROCESS_CACHE_TTL
    return _WORSHIP_CACHE_TTL


def _worship_cached(kind: str, key: str, loader):
    """Per-process read cache for the Plan page. Returns a copy so callers can't mutate it."""
    import copy

    now = time.monotonic()
    entry = _worship_page_cache.get((kind, key))
    if entry and now - entry[0] < _worship_cache_ttl():
        return copy.deepcopy(entry[1])
    value = loader()
    _worship_page_cache[(kind, key)] = (now, value)
    return copy.deepcopy(value)


def _clear_all_worship_caches() -> None:
    global _worship_songs_cache
    _worship_songs_cache = {}
    _worship_page_cache.clear()
_WORSHIP_MOBILE_TOKEN_TTL = 24 * 60 * 60
_WORSHIP_MOBILE_TOKEN_SALT = "worship-mobile-v1"
_WORSHIP_MUSICIAN_TOKEN_TTL = 8 * 60 * 60
_WORSHIP_MUSICIAN_TOKEN_SALT = "worship-musician-v1"
_WORSHIP_LIVE_TOKEN_TTL = 12 * 60 * 60
_WORSHIP_LIVE_TOKEN_SALT = "worship-live-v1"
_WORSHIP_LIVE_VIEW_COOKIE = "fs_worship_live_view"
_WORSHIP_LIVE_CONTROL_COOKIE = "fs_worship_live_control"
_WORSHIP_LIVE_STAGE_COOKIE = "fs_worship_live_stage"
_WORSHIP_LIVE_FOLLOW_COOKIE = "fs_worship_live_follow"
_WORSHIP_LIVE_ROLES = frozenset({"view", "control", "stage", "follow"})
# Follow-along phones share one state read per worker per second, so a room
# full of phones costs about the same Firestore reads as a single screen.
_WORSHIP_LIVE_FOLLOW_CACHE_SECONDS = 1.0
_worship_live_state_cache: dict[tuple[str, str], tuple[float, dict]] = {}
_WORSHIP_LIVE_ACTIVE_SESSION_KEY = "worship_live_active"
_WORSHIP_DECK_REVIEW_SESSION_KEY = "worship_deck_reviewed"
_WORSHIP_DECK_REVIEW_TTL = 7 * 24 * 60 * 60
_LEGAL_TERMS_VERSION = "2026-08-21"
_WORSHIP_LIVE_AUTOMATED_UA_MARKERS = (
    "google-read-aloud",
    "googlebot",
    "bingbot",
    "duckduckbot",
    "baiduspider",
    "yandexbot",
    "facebookexternalhit",
    "twitterbot",
    "slackbot",
    "discordbot",
    "linkedinbot",
)
_worship_live_memory: dict[tuple[str, str], dict] = {}
_worship_live_lock = threading.Lock()


def _current_worship_scope() -> str:
    raw = None
    if has_request_context():
        raw = session.get("worship_church_id") or session.get("worship_scope")
        if raw:
            candidate = _slugify_worship_token(str(raw))
            must_verify = bool(db and session.get("user_email")) or APP_ENV in {"prod", "production"}
            if candidate != _DEFAULT_WORSHIP_SCOPE and must_verify and not _user_can_access_worship_church(candidate):
                session.pop("worship_church_id", None)
                session.pop("worship_scope", None)
                raw = None
        if not raw and db and session.get("user_email"):
            try:
                user_doc = db.collection("users").document(session["user_email"]).get()
                data = user_doc.to_dict() if user_doc.exists else {}
                candidate = data.get("worshipChurchId")
                if candidate and _user_can_access_worship_church(candidate):
                    raw = candidate
                    session["worship_church_id"] = candidate
            except Exception:
                raw = None
    raw = raw or os.getenv("WORSHIP_SCOPE_ID") or _DEFAULT_WORSHIP_SCOPE
    scope = _slugify_worship_token(str(raw))
    return scope or _DEFAULT_WORSHIP_SCOPE


def _worship_scope_changed_response():
    """Reject stale worship tabs before they resolve items in the wrong library."""
    expected = _slugify_worship_token(request.form.get("worship_scope", "").strip())
    if expected and expected != _current_worship_scope():
        return jsonify({
            "ok": False,
            "error": "Your worship library session changed. Refresh the page and sign in again.",
        }), 409
    return None


def _normalize_worship_invite_code(value: str) -> str:
    return re.sub(r"[^A-Z0-9]+", "", str(value or "").upper())[:40]


def _make_worship_invite_code(name: str) -> str:
    prefix = re.sub(r"[^A-Z0-9]+", "", str(name or "").upper())[:4] or "FS"
    return f"{prefix}{secrets.token_hex(16).upper()}"


def _user_can_access_worship_church(church_id: str) -> bool:
    if not (db and church_id and session.get("user_email")):
        return False
    try:
        member = (
            db.collection(_WORSHIP_CHURCH_COLLECTION)
            .document(_slugify_worship_token(church_id))
            .collection("members")
            .document(session["user_email"])
            .get()
        )
        return member.exists
    except Exception:
        return False


def _current_worship_role() -> str:
    """Return the signed-in user's effective role for the active library."""
    scope = _current_worship_scope()
    email = session.get("user_email")
    if not email:
        return "viewer"
    if scope == _DEFAULT_WORSHIP_SCOPE:
        if APP_ENV not in {"prod", "production"}:
            return "owner"
        return "owner" if is_admin_email(email) else "viewer"
    if not db:
        return "viewer"
    try:
        member = (
            db.collection(_WORSHIP_CHURCH_COLLECTION)
            .document(scope)
            .collection("members")
            .document(email)
            .get()
        )
        if not member.exists:
            return "viewer"
        return str((member.to_dict() or {}).get("role") or "viewer").strip().lower()
    except Exception:
        return "viewer"


def _worship_can_edit(*, owner_only: bool = False) -> bool:
    role = _current_worship_role()
    return role == "owner" if owner_only else role in {"owner", "editor", "member"}


_WORSHIP_SIMPLE_MODE_SESSION_KEY = "worship_simple_mode"


def _worship_simple_mode() -> bool:
    """Simple mode (default): pick songs and go live without review/validation gates."""
    cached = session.get(_WORSHIP_SIMPLE_MODE_SESSION_KEY)
    if isinstance(cached, bool):
        return cached
    enabled = True
    email = session.get("user_email")
    if db and email:
        try:
            snap = db.collection("users").document(email).get()
            stored = (snap.to_dict() or {}).get("worshipSimpleMode") if snap.exists else None
            if isinstance(stored, bool):
                enabled = stored
        except Exception as exc:
            app.logger.warning("worship simple mode read failed: %s", exc)
    session[_WORSHIP_SIMPLE_MODE_SESSION_KEY] = enabled
    return enabled


def worship_editor_required(func):
    from functools import wraps

    @wraps(func)
    def wrapper(*args, **kwargs):
        if not _worship_can_edit():
            abort(403)
        return func(*args, **kwargs)

    return wrapper


def worship_owner_required(func):
    from functools import wraps

    @wraps(func)
    def wrapper(*args, **kwargs):
        if not _worship_can_edit(owner_only=True):
            abort(403)
        return func(*args, **kwargs)

    return wrapper


def _has_current_legal_acceptance() -> bool:
    if session.get("legal_terms_version") == _LEGAL_TERMS_VERSION:
        return True
    if not (db and session.get("user_email")):
        return False
    if session.get("legal_terms_checked") == _LEGAL_TERMS_VERSION:
        return False  # already looked this session; don't re-read on every page load
    try:
        session["legal_terms_checked"] = _LEGAL_TERMS_VERSION
        snapshot = db.collection("users").document(session["user_email"]).get()
        data = snapshot.to_dict() if snapshot.exists else {}
        if data.get("legalTermsVersion") == _LEGAL_TERMS_VERSION:
            session["legal_terms_version"] = _LEGAL_TERMS_VERSION
            return True
    except Exception as exc:
        app.logger.warning("legal acceptance lookup failed: %s", exc)
    return False


@app.route("/legal/accept", methods=["POST"])
@login_required
def legal_accept():
    if not _boolish(request.form.get("accept_terms")):
        flash("Please accept the Terms and Privacy Policy to continue.", "warning")
        return redirect(url_for("worship"))
    accepted_at = _worship_timestamp()
    session["legal_terms_version"] = _LEGAL_TERMS_VERSION
    if db and session.get("user_email"):
        db.collection("users").document(session["user_email"]).set({
            "legalTermsVersion": _LEGAL_TERMS_VERSION,
            "legalTermsAcceptedAt": accepted_at,
        }, merge=True)
    target = request.form.get("next", "")
    flash("Terms accepted. Thank you.", "success")
    return redirect(target if target and is_safe_url(target) else url_for("worship"))


def _load_worship_churches() -> list[dict]:
    if not (db and session.get("user_email")):
        return []
    return _worship_cached("churches", str(session["user_email"]).casefold(), _load_worship_churches_uncached)


def _load_worship_churches_uncached() -> list[dict]:
    if not (db and session.get("user_email")):
        return []
    email = session["user_email"]
    memberships: list[dict] = []
    try:
        user_doc = db.collection("users").document(email).get()
        user_data = user_doc.to_dict() if user_doc.exists else {}
        church_ids = list(dict.fromkeys(user_data.get("worshipChurchIds") or []))
        if not church_ids:
            try:
                member_docs = db.collection_group("members").where(filter=firestore.FieldFilter("email", "==", email)).stream()
                for member_doc in member_docs:
                    church_ref = member_doc.reference.parent.parent
                    if church_ref:
                        church_ids.append(church_ref.id)
            except Exception:
                church_ids = []
            church_ids = list(dict.fromkeys(church_ids))
        for church_id in church_ids:
            church_ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(_slugify_worship_token(church_id))
            church_doc = church_ref.get()
            if not church_doc.exists:
                continue
            member_doc = church_ref.collection("members").document(email).get()
            if not member_doc.exists:
                continue
            church = church_doc.to_dict() or {}
            church_id = church.get("id") or church_doc.id
            memberships.append(
                {
                    "id": church_id,
                    "name": church.get("name") or church_id.replace("-", " ").title(),
                    "invite_code": church.get("invite_code") or church.get("inviteCode") or "",
                    "role": (member_doc.to_dict() or {}).get("role") or "member",
                }
            )
    except Exception as exc:
        app.logger.warning("_load_worship_churches error: %s", exc)
    memberships.sort(key=lambda item: item["name"].lower())
    return memberships


def _current_worship_church_context() -> dict:
    churches = _load_worship_churches()
    current_id = _current_worship_scope()
    current = next((church for church in churches if church["id"] == current_id), None)
    if not current:
        current = {"id": _DEFAULT_WORSHIP_SCOPE, "name": "Shared Library", "invite_code": "", "role": _current_worship_role()}
    return {"current": current, "churches": churches}


def _set_current_worship_church(church_id: str) -> None:
    church_id = _slugify_worship_token(church_id)
    session["worship_church_id"] = church_id
    if db and session.get("user_email"):
        update_data = {"worshipChurchId": church_id}
        if church_id != _DEFAULT_WORSHIP_SCOPE:
            update_data["worshipChurchIds"] = firestore.ArrayUnion([church_id])
        db.collection("users").document(session["user_email"]).set(update_data, merge=True)


def _worship_songs_ref_for_scope(scope: str, client=None):
    if client is None:
        client = db
    return client.collection(_WORSHIP_SCOPE_COLLECTION).document(scope).collection(_WORSHIP_COLLECTION)


def _worship_songs_ref(client=None):
    return _worship_songs_ref_for_scope(_current_worship_scope(), client)


def _legacy_worship_songs_ref(client=None):
    if client is None:
        client = db
    return client.collection(_WORSHIP_COLLECTION)


def _worship_setlists_ref_for_scope(scope: str):
    return db.collection(_WORSHIP_SCOPE_COLLECTION).document(scope).collection(_WORSHIP_SETLIST_COLLECTION)


def _worship_setlists_ref():
    return _worship_setlists_ref_for_scope(_current_worship_scope())


def _worship_media_ref_for_scope(scope: str):
    return db.collection(_WORSHIP_SCOPE_COLLECTION).document(scope).collection(_WORSHIP_MEDIA_COLLECTION)


def _worship_media_ref():
    return _worship_media_ref_for_scope(_current_worship_scope())


def _worship_live_ref_for_scope(scope: str):
    return db.collection(_WORSHIP_SCOPE_COLLECTION).document(scope).collection(_WORSHIP_LIVE_COLLECTION)


def _legacy_worship_setlists_ref():
    return db.collection(_WORSHIP_SETLIST_COLLECTION)


def _worship_song_refs_for_read(client=None):
    refs = [_worship_songs_ref(client)]
    if _current_worship_scope() == _DEFAULT_WORSHIP_SCOPE:
        refs.insert(0, _legacy_worship_songs_ref(client))
    return refs


def _worship_setlist_refs_for_read():
    refs = [_worship_setlists_ref()]
    if _current_worship_scope() == _DEFAULT_WORSHIP_SCOPE:
        refs.insert(0, _legacy_worship_setlists_ref())
    return refs


def _local_songs_dir() -> "Path":
    """Dev-only song store (no Firestore). Starts as a copy of the tracked seed
    files in songs/, so local edits never modify files under version control."""
    folder = Path(app.root_path) / "instance" / "worship-songs"
    if not folder.is_dir():
        folder.mkdir(parents=True, exist_ok=True)
        for seed in (Path(app.root_path) / "songs").glob("*.json"):
            shutil.copyfile(seed, folder / seed.name)
    return folder


# The default demo library (people who are not in a church yet) holds only
# public-domain material, so nothing licensed is shown to everyone.
_WORSHIP_DEMO_SONG_FILES = (
    "holy-holy-holy-demo.json",
    "come-thou-fount-demo.json",
    "amazing-grace-demo.json",
    "fairest-lord-jesus-demo.json",
    "psalm-23-kjv-demo.json",
)
# Earlier demo items: two copyrighted songs and an unlabelled ESV reading.
# Removed from the default demo library only, never from a church library.
_WORSHIP_RETIRED_DEMO_IDS = ("holy-forever", "lord-of-hosts", "matthew-26-last-supper")


def _load_worship_demo_songs() -> list[dict]:
    folder = Path(app.root_path) / "songs"
    songs = []
    for name in _WORSHIP_DEMO_SONG_FILES:
        try:
            data = json.loads((folder / name).read_text(encoding="utf-8"))
        except Exception as exc:
            app.logger.warning("Worship demo song skipped %s: %s", name, exc)
            continue
        data["id"] = data.get("id") or Path(name).stem
        songs.append(data)
    return songs


def _seed_worship_from_files() -> None:
    """Once per process: keep the default demo library equal to the public-domain demo set."""
    global _worship_seeded
    if _worship_seeded:
        return
    if not db or _current_worship_scope() != _DEFAULT_WORSHIP_SCOPE:
        return
    try:
        current_ref = _worship_songs_ref()
        changed = False
        for data in _load_worship_demo_songs():
            doc = current_ref.document(data["id"])
            snap = doc.get()
            if not snap.exists or (snap.to_dict() or {}) != data:
                doc.set(data)
                changed = True
                app.logger.info("Worship demo song synced: %s", data["id"])
        for ref in (current_ref, _legacy_worship_songs_ref()):
            for song_id in _WORSHIP_RETIRED_DEMO_IDS:
                doc = ref.document(song_id)
                if doc.get().exists:
                    doc.delete()
                    changed = True
                    app.logger.info("Retired worship demo song removed: %s", song_id)
        _worship_seeded = True
        if changed:
            _invalidate_worship_cache(_DEFAULT_WORSHIP_SCOPE)
    except Exception as exc:
        app.logger.warning("Worship demo sync failed: %s", exc)


def _invalidate_worship_cache(scope: str | None = None) -> None:
    """Drop the cached song list for one scope (default: the current one)."""
    global _worship_songs_cache
    _worship_page_cache.clear()
    if scope is None:
        try:
            scope = _current_worship_scope()
        except Exception:
            scope = None
    if scope is None:
        _worship_songs_cache = {}
    else:
        _worship_songs_cache.pop(scope, None)


def _worship_song_sort_key(song: dict) -> tuple[str, str, str]:
    normalized = normalize_worship_song(song)
    return (
        normalized.get("title", "").lower(),
        normalized.get("artist", "").lower(),
        normalized.get("version", "").lower(),
        normalized.get("id", "").lower(),
    )


def list_worship_songs(*, scope: str | None = None) -> list[dict]:
    """List all worship songs sorted by title. Cached for _WORSHIP_CACHE_TTL seconds."""
    import time
    now = time.monotonic()
    scope = _slugify_worship_token(scope) if scope is not None else _current_worship_scope()
    entry = _worship_songs_cache.get(scope)
    if entry and (now - entry["ts"]) < _worship_cache_ttl():
        return entry["data"]

    if db:
        try:
            by_id = {}
            refs = [_worship_songs_ref_for_scope(scope)]
            if scope == _DEFAULT_WORSHIP_SCOPE:
                refs.insert(0, _legacy_worship_songs_ref())
            for ref in refs:
                for doc in ref.order_by("title").stream():
                    data = doc.to_dict()
                    if data and data.get("id"):
                        by_id[data["id"]] = data
            results = list(by_id.values())
            results.sort(key=_worship_song_sort_key)
            _worship_songs_cache[scope] = {"data": results, "ts": now}
            return results
        except Exception as exc:
            app.logger.warning("list_worship_songs Firestore error: %s", exc)
            if not _is_local_storage_allowed():
                raise RuntimeError("Firestore query failed for list_worship_songs in production.") from exc
    if not _is_local_storage_allowed():
        raise RuntimeError("Firestore not available to list songs in production. Local fallback is disabled.")
    songs_folder = _local_songs_dir()
    songs = []
    if songs_folder.is_dir():
        for fp in sorted(songs_folder.glob("*.json")):
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    song = json.load(f)
                    if (song.get("worship_scope") or _DEFAULT_WORSHIP_SCOPE) == scope:
                        songs.append(song)
            except Exception:
                pass
    songs.sort(key=_worship_song_sort_key)
    _worship_songs_cache[scope] = {"data": songs, "ts": now}
    return songs


def get_worship_song(song_id: str) -> dict | None:
    """Load one song by id. Firestore first, file fallback."""
    firestore_client, _ = init_firebase()
    if firestore_client is not None:
        try:
            for ref in _worship_song_refs_for_read(firestore_client):
                doc = ref.document(song_id).get()
                if doc.exists:
                    return doc.to_dict()
        except Exception as exc:
            app.logger.warning("get_worship_song(%s) Firestore error: %s", song_id, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore read failed for song {song_id} in production.") from exc
        else:
            # A successful query with no matching document means the song is new;
            # it does not mean Firestore is unavailable.
            if not _is_local_storage_allowed():
                return None
    if not _is_local_storage_allowed():
        app.logger.error(
            "get_worship_song(%s) has no Firestore client in pid=%s: %s",
            song_id, os.getpid(), firebase_init_diagnostic(),
        )
        raise RuntimeError(f"Firestore not available to get song {song_id} in production. Local fallback is disabled.")
    fp = _local_songs_dir() / f"{song_id}.json"
    if fp.exists():
        try:
            with open(fp, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return None


def _canonical_part_key(name: str | None) -> str:
    raw = str(name or "").strip().lower()
    if not raw:
        return ""
    raw = raw.replace("&", "and")
    raw = re.sub(r"[^a-z0-9]+", "_", raw).strip("_")
    alias_map = {
        "prechorus": "pre_chorus",
        "pre_chorus_1": "pre_chorus1",
        "pre_chorus_2": "pre_chorus2",
        "refrain": "chorus",
        "verse_1": "verse1",
        "verse_2": "verse2",
        "verse_3": "verse3",
        "verse_4": "verse4",
        "chorus_1": "chorus",
        "chorus_2": "chorus2",
        "chorus_3": "chorus3",
        "bridge_1": "bridge1",
        "bridge_2": "bridge2",
        "tag_1": "tag1",
        "tag_2": "tag2",
        "ending": "outro",
    }
    if raw in alias_map:
        return alias_map[raw]
    numbered_match = re.match(r"^(verse|chorus|bridge|tag)_(\d+)$", raw)
    if numbered_match:
        return f"{numbered_match.group(1)}{numbered_match.group(2)}"
    return raw


_REUSABLE_LYRIC_SHEET_PART_PREFIXES = ("chorus", "pre_chorus", "bridge", "tag")
_WORSHIP_SERVICE_TYPES = {"welcome", "announcement", "photo"}
_WORSHIP_PRESENTATION_TYPE = "presentation"
_WORSHIP_VIDEO_TYPE = "video"
_WORSHIP_NON_SONG_TYPES = _WORSHIP_SERVICE_TYPES | {_WORSHIP_PRESENTATION_TYPE, _WORSHIP_VIDEO_TYPE}
_WORSHIP_RESOURCE_KINDS = {"pdf", "chordpro", "link", "audio", "video", "other"}
_WORSHIP_RESOURCE_SOURCES = {
    "church_created", "public_domain", "songselect", "worship_initiative", "worship_together", "publisher", "other"
}
_WORSHIP_KEY_CHOICES = (
    "C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb",
    "G", "G#", "Ab", "A", "A#", "Bb", "B",
)
_WORSHIP_CHART_KEYS = _WORSHIP_KEY_CHOICES + tuple(f"{key}m" for key in _WORSHIP_KEY_CHOICES)


def _safe_https_url(value: str) -> str:
    value = str(value or "").strip()[:2000]
    if not value:
        return ""
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
        return ""
    return value


def _build_imported_worship_chart_resource(song: dict, raw_chart: str, source_url: str = "") -> tuple[dict | None, dict]:
    """Turn an opted-in primary import into a cleaned musician chart resource."""
    cleanup = clean_pasted_chord_chart(raw_chart)
    chart_text = str(cleanup.get("chart") or raw_chart or "").strip()[:80_000]
    metadata = cleanup.get("metadata") if isinstance(cleanup.get("metadata"), dict) else {}
    if not chart_text or not chart_has_chords(chart_text):
        return None, metadata
    safe_source_url = _safe_https_url(source_url)
    hostname = (urlparse(safe_source_url).hostname or "").lower() if safe_source_url else ""
    raw_lower = str(raw_chart or "").lower()
    if "theworshipinitiative.com" in hostname or "the worship initiative" in raw_lower:
        source_type = "worship_initiative"
    elif "worshiptogether.com" in hostname or "worship together" in raw_lower:
        source_type = "worship_together"
    else:
        source_type = "other"
    digest = hashlib.sha256(chart_text.encode("utf-8")).hexdigest()
    normalized_song = normalize_worship_song(song)
    resource = {
        "id": f"imported-chart-{digest[:16]}",
        "kind": "chordpro",
        "title": f"{normalized_song.get('title') or 'Imported'} chord chart",
        "filename": "",
        "storage_path": "",
        "source_url": safe_source_url,
        "source_type": source_type,
        "license_note": "Imported with the song after church rights confirmation.",
        "key": normalize_key(metadata.get("key") or normalized_song.get("key") or ""),
        "capo": "",
        "arrangement": "",
        "mime_type": "text/plain; charset=utf-8",
        "size": len(chart_text.encode("utf-8")),
        "sha256": digest,
        "chart_text": chart_text,
        "bpm": str(metadata.get("bpm") or "")[:3],
        "time_signature": str(metadata.get("time_signature") or "")[:12],
        "writers": str(metadata.get("writers") or "")[:500],
        "themes": str(metadata.get("themes") or "")[:500],
        "scripture": str(metadata.get("scripture") or "")[:500],
        "created_at": _worship_timestamp(),
        "created_by": str(session.get("user_email") or ""),
    }
    return resource, metadata


def _youtube_video_id(value: str) -> str:
    """Extract only a canonical YouTube video id from supported HTTPS URLs or an id."""
    raw = str(value or "").strip()
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", raw):
        return raw
    parsed = urlparse(raw)
    if parsed.scheme != "https":
        return ""
    host = (parsed.hostname or "").lower().removeprefix("www.")
    candidate = ""
    if host == "youtu.be":
        candidate = parsed.path.strip("/").split("/", 1)[0]
    elif host in {"youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"}:
        if parsed.path == "/watch":
            from urllib.parse import parse_qs
            candidate = (parse_qs(parsed.query).get("v") or [""])[0]
        else:
            match = re.match(r"^/(?:embed|shorts|live)/([A-Za-z0-9_-]{11})(?:/|$)", parsed.path)
            candidate = match.group(1) if match else ""
    return candidate if re.fullmatch(r"[A-Za-z0-9_-]{11}", candidate or "") else ""


def _is_reusable_part(part_name: str) -> bool:
    return any(part_name == p or part_name.startswith(p) for p in _REUSABLE_LYRIC_SHEET_PART_PREFIXES)


def _worship_part_label(part_name: str) -> str:
    label = str(part_name or "").replace("_", " ")
    label = re.sub(r"([a-zA-Z])(\d+)", r"\1 \2", label)
    return label.title()


def _clean_worship_syllable_marks(line: str) -> str:
    """Repair known sung-word splits without changing ordinary compounds."""
    line = re.sub(r"\b(Je)\s*-\s*(sus)\b", r"\1\2", str(line), flags=re.I)

    def join_known_word(match):
        joined = re.sub(r"\s*-\s*", "", match.group(0))
        return joined if joined.lower() in {"hosanna", "highest", "into", "eternity", "hallelujah"} else match.group(0)

    line = re.sub(r"\b[A-Za-z]+(?:\s+-\s+[A-Za-z]+)+\b", join_known_word, line)
    for word in ("hosanna", "highest", "into", "eternity", "hallelujah"):
        pattern = r"\b" + r"\s*(?:-\s*)?".join(word) + r"\b"
        line = re.sub(pattern, lambda match: re.sub(r"[\s-]+", "", match.group(0)), line, flags=re.I)
    return line


def normalize_worship_song(song: dict) -> dict:
    normalized = dict(song or {})
    title = str(normalized.get("title") or "").strip()
    normalized["title"] = title
    normalized["artist"] = str(normalized.get("artist") or "").strip()
    normalized["version"] = str(normalized.get("version") or "").strip()
    normalized["key"] = str(normalized.get("key") or "").strip()
    normalized["type"] = str(normalized.get("type") or "song").strip() or "song"
    normalized["ccli_song_number"] = re.sub(r"[^0-9]", "", str(normalized.get("ccli_song_number") or ""))[:16]
    normalized["copyright_notice"] = re.sub(
        r"\s+", " ", str(normalized.get("copyright_notice") or "")
    ).strip()[:500]
    normalized["video_id"] = _youtube_video_id(normalized.get("video_id") or normalized.get("video_url") or "")
    normalized["video_url"] = (
        f"https://www.youtube.com/watch?v={normalized['video_id']}" if normalized["video_id"] else ""
    )
    normalized["video_title"] = str(normalized.get("video_title") or normalized.get("title") or "").strip()[:160]
    for field, maximum in (("video_start", 24 * 60 * 60), ("video_end", 24 * 60 * 60)):
        try:
            normalized[field] = max(0, min(maximum, int(normalized.get(field) or 0)))
        except (TypeError, ValueError):
            normalized[field] = 0
    if normalized["video_end"] and normalized["video_end"] <= normalized["video_start"]:
        normalized["video_end"] = 0
    normalized["background"] = str(normalized.get("background") or "").strip()
    normalized["service_lines"] = [
        str(line).strip()
        for line in (normalized.get("service_lines") if isinstance(normalized.get("service_lines"), list) else [])
        if str(line).strip()
    ]
    normalized["image_path"] = str(normalized.get("image_path") or "").strip()
    image_layout = str(normalized.get("image_layout") or "full").strip().lower()
    normalized["image_layout"] = image_layout if image_layout in {"full", "split"} else "full"
    presentation_slides = []
    seen_slide_ids: set[str] = set()
    raw_slides = normalized.get("presentation_slides") if isinstance(normalized.get("presentation_slides"), list) else []
    for index, raw_slide in enumerate(raw_slides[:100], 1):
        if not isinstance(raw_slide, dict):
            continue
        slide_id = re.sub(r"[^a-zA-Z0-9_-]+", "-", str(raw_slide.get("id") or f"slide-{index}")).strip("-")
        if not slide_id or slide_id in seen_slide_ids:
            slide_id = f"slide-{index}"
        seen_slide_ids.add(slide_id)
        image_path = str(raw_slide.get("image_path") or "").strip()
        if not image_path:
            continue
        try:
            source_number = int(raw_slide.get("source_number") or index)
        except (TypeError, ValueError):
            source_number = index
        presentation_slides.append({
            "id": slide_id,
            "image_path": image_path,
            "source_number": source_number,
            "hidden": _boolish(raw_slide.get("hidden"), False),
        })
    normalized["presentation_slides"] = presentation_slides
    normalized["original_path"] = str(normalized.get("original_path") or "").strip()
    normalized["original_filename"] = secure_filename(str(normalized.get("original_filename") or ""))
    normalized["presentation_storage_prefix"] = str(normalized.get("presentation_storage_prefix") or "").strip().strip("/")
    normalized["sermon_notes"] = str(normalized.get("sermon_notes") or "").strip()[:MAX_SERMON_NOTES_CHARS]
    highlight_position = str(normalized.get("highlight_position") or "after").strip().lower()
    normalized["highlight_position"] = highlight_position if highlight_position in {"before", "after"} else "after"
    highlights = []
    seen_highlight_ids: set[str] = set()
    raw_highlights = normalized.get("highlight_suggestions") if isinstance(normalized.get("highlight_suggestions"), list) else []
    for index, raw_highlight in enumerate(raw_highlights[:8], 1):
        if isinstance(raw_highlight, dict):
            text = re.sub(r"\s+", " ", str(raw_highlight.get("text") or "")).strip()
            highlight_id = re.sub(
                r"[^a-zA-Z0-9_-]+", "-", str(raw_highlight.get("id") or f"highlight-{index}")
            ).strip("-")
            enabled = _boolish(raw_highlight.get("enabled"), False)
        else:
            text = re.sub(r"\s+", " ", str(raw_highlight or "")).strip()
            highlight_id = f"highlight-{index}"
            enabled = False
        if not text:
            continue
        if not highlight_id or highlight_id in seen_highlight_ids:
            highlight_id = f"highlight-{index}"
        seen_highlight_ids.add(highlight_id)
        highlights.append({"id": highlight_id, "text": text[:240], "enabled": enabled})
    normalized["highlight_suggestions"] = highlights

    resources = []
    seen_resource_ids: set[str] = set()
    total_chart_chars = 0
    raw_resources = normalized.get("resources") if isinstance(normalized.get("resources"), list) else []
    for index, raw_resource in enumerate(raw_resources[:30], 1):
        if not isinstance(raw_resource, dict):
            continue
        resource_id = re.sub(
            r"[^a-zA-Z0-9_-]+", "-", str(raw_resource.get("id") or f"resource-{index}")
        ).strip("-")[:80]
        if not resource_id or resource_id in seen_resource_ids:
            resource_id = f"resource-{index}"
        seen_resource_ids.add(resource_id)
        kind = str(raw_resource.get("kind") or "other").strip().lower()
        kind = kind if kind in _WORSHIP_RESOURCE_KINDS else "other"
        source_type = str(raw_resource.get("source_type") or "other").strip().lower()
        source_type = source_type if source_type in _WORSHIP_RESOURCE_SOURCES else "other"
        chart_text = str(raw_resource.get("chart_text") or "")
        # Keep the complete song document below Firestore's 1 MiB limit even
        # when charts contain four-byte Unicode characters.
        remaining = max(0, 180_000 - total_chart_chars)
        chart_text = chart_text[: min(80_000, remaining)]
        total_chart_chars += len(chart_text)
        storage_path = str(raw_resource.get("storage_path") or "").strip()[:800]
        source_url = _safe_https_url(raw_resource.get("source_url") or "")
        if not (storage_path or source_url or chart_text):
            continue
        try:
            size = max(0, int(raw_resource.get("size") or 0))
        except (TypeError, ValueError):
            size = 0
        resources.append({
            "id": resource_id,
            "kind": kind,
            "title": str(raw_resource.get("title") or "Chord resource").strip()[:160],
            "filename": secure_filename(str(raw_resource.get("filename") or ""))[:180],
            "storage_path": storage_path,
            "source_url": source_url,
            "source_type": source_type,
            "license_note": re.sub(r"\s+", " ", str(raw_resource.get("license_note") or "")).strip()[:500],
            "key": normalize_key(raw_resource.get("key") or ""),
            "capo": str(raw_resource.get("capo") or "").strip()[:20],
            "arrangement": str(raw_resource.get("arrangement") or "").strip()[:120],
            "mime_type": str(raw_resource.get("mime_type") or "application/octet-stream").strip()[:120],
            "size": size,
            "sha256": re.sub(r"[^a-fA-F0-9]", "", str(raw_resource.get("sha256") or ""))[:64].lower(),
            "chart_text": chart_text,
            "has_chords": bool(chart_text and chart_has_chords(chart_text)),
            "bpm": re.sub(r"[^0-9]", "", str(raw_resource.get("bpm") or ""))[:3],
            "time_signature": re.sub(r"[^0-9/]", "", str(raw_resource.get("time_signature") or ""))[:12],
            "writers": re.sub(r"\s+", " ", str(raw_resource.get("writers") or "")).strip()[:500],
            "themes": re.sub(r"\s+", " ", str(raw_resource.get("themes") or "")).strip()[:500],
            "scripture": re.sub(r"\s+", " ", str(raw_resource.get("scripture") or "")).strip()[:500],
            "created_at": str(raw_resource.get("created_at") or "")[:64],
            "created_by": str(raw_resource.get("created_by") or "")[:254],
        })
    normalized["resources"] = resources
    song_id = str(normalized.get("id") or "").strip()
    if not song_id:
        song_id = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "untitled-song"
    normalized["id"] = song_id

    raw_parts = normalized.get("parts") if isinstance(normalized.get("parts"), dict) else {}
    parts: dict[str, list[str]] = {}
    for raw_name, raw_lines in raw_parts.items():
        part_name = _canonical_part_key(raw_name)
        if not part_name:
            continue
        if isinstance(raw_lines, list):
            cleaned_lines = [str(line).strip() for line in raw_lines if str(line).strip()]
        else:
            cleaned_lines = [str(raw_lines).strip()] if str(raw_lines).strip() else []
        # Chord sheets hyphenate this name to show sung syllables. Keep
        # ordinary compound words intact and preserve the source's casing.
        cleaned_lines = [
            _clean_worship_syllable_marks(line)
            for line in cleaned_lines
        ]
        if not cleaned_lines:
            continue
        if part_name in parts:
            existing = parts[part_name]
            if existing != cleaned_lines:
                merged = existing + [line for line in cleaned_lines if line not in existing]
                parts[part_name] = merged
        else:
            parts[part_name] = cleaned_lines

    raw_arrangement = normalized.get("arrangement") if isinstance(normalized.get("arrangement"), list) else []
    arrangement: list[str] = []
    for raw_part in raw_arrangement:
        part_name = _canonical_part_key(raw_part)
        if part_name and part_name in parts:
            arrangement.append(part_name)

    if not arrangement:
        arrangement = list(parts.keys())

    normalized["parts"] = parts
    normalized["arrangement"] = arrangement
    # Manual slide breaks live beside the lyrics, so the lyric sheet, chord charts and
    # validation keep reading clean parts. Out-of-range indices (lines edited elsewhere) drop.
    raw_breaks = normalized.get("slide_breaks") if isinstance(normalized.get("slide_breaks"), dict) else {}
    slide_breaks: dict[str, list[int]] = {}
    for raw_name, raw_indices in raw_breaks.items():
        part_name = _canonical_part_key(raw_name)
        if part_name not in parts or not isinstance(raw_indices, list):
            continue
        valid = set()
        for raw_index in raw_indices:
            try:
                index = int(raw_index)
            except (TypeError, ValueError):
                continue
            if 0 < index < len(parts[part_name]):
                valid.add(index)
        if valid:
            slide_breaks[part_name] = sorted(valid)
    normalized["slide_breaks"] = slide_breaks
    raw_sources = normalized.get("sources") if isinstance(normalized.get("sources"), dict) else {}
    normalized["sources"] = {
        key: str(raw_sources.get(key) or "").strip()
        for key in ("primary_url", "validation_url")
        if str(raw_sources.get(key) or "").strip()
    }
    if isinstance(normalized.get("validation"), dict):
        validation = dict(normalized["validation"])
        if validation.get("status") == "stale":
            # Old deployments retained obsolete comparison/proposal payloads
            # after a structural edit. Hide and discard those stale notes on
            # normalization so they cannot be mistaken for current findings.
            validation = {
                key: validation[key]
                for key in ("checked_at", "source_url", "source_fingerprint", "status", "summary")
                if validation.get(key)
            }
        normalized["validation"] = validation
    return normalized


def build_lyric_sheet_blocks(song: dict) -> list[dict]:
    normalized = normalize_worship_song(song)
    parts = normalized.get("parts", {}) or {}
    arrangement = normalized.get("arrangement", []) or []
    blocks: list[dict] = []
    seen_parts: set[str] = set()
    for part_name in arrangement:
        lines = parts.get(part_name, [])
        if not lines:
            continue
        repeated = part_name in seen_parts
        reference_only = repeated and _is_reusable_part(part_name)
        blocks.append(
            {
                "part": part_name,
                "label": _worship_part_label(part_name),
                "lines": [] if reference_only else list(lines),
                "reference_only": reference_only,
            }
        )
        seen_parts.add(part_name)
    return blocks


def save_worship_song(song: dict) -> None:
    """Persist a song. Firestore when available, local file fallback."""
    song = normalize_worship_song(song)
    song_id = song["id"]
    firestore_client, _ = init_firebase()
    if firestore_client is not None:
        try:
            song["worship_scope"] = _current_worship_scope()
            _worship_songs_ref(firestore_client).document(song_id).set(song)
            _invalidate_worship_cache()
            return
        except Exception as exc:
            app.logger.warning("save_worship_song(%s) Firestore error: %s", song_id, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore write failed for song {song_id} in production.") from exc
    if not _is_local_storage_allowed():
        app.logger.error(
            "save_worship_song(%s) has no Firestore client in pid=%s: %s",
            song_id, os.getpid(), firebase_init_diagnostic(),
        )
        raise RuntimeError(f"Firestore not available to save song {song_id} in production. Local fallback is disabled.")
    songs_folder = _local_songs_dir()
    with open(songs_folder / f"{song_id}.json", "w", encoding="utf-8") as f:
        json.dump(song, f, indent=2, ensure_ascii=False)
    _invalidate_worship_cache()


_WORSHIP_PENDING_COLLECTION = "worship_imports_pending"
_WORSHIP_DECK_HISTORY_COLLECTION = "worship_deck_history"
_WORSHIP_PENDING_TTL = timedelta(minutes=30)
_local_pending_worship_imports: dict[str, dict] = {}
_local_pending_worship_lock = threading.Lock()
_local_worship_deck_history: list[dict] = []


def _record_worship_deck_build(selected_items: list[dict]) -> dict:
    build_id = uuid.uuid4().hex
    built_at = datetime.now(timezone.utc).isoformat()
    record = {
        "id": build_id,
        "built_at": built_at,
        "built_by": str(session.get("user_email") or ""),
        "scope": _current_worship_scope(),
        "songs": [],
    }
    for item in selected_items:
        normalized = normalize_worship_song(item)
        validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
        review = normalized.get("review") if isinstance(normalized.get("review"), dict) else {}
        record["songs"].append({
            "id": normalized.get("id", ""),
            "title": normalized.get("title", ""),
            "artist": normalized.get("artist", ""),
            "version": normalized.get("version", ""),
            "fingerprint": _worship_structure_fingerprint(normalized),
            "validation_status": validation.get("status", "not_validated"),
            "review_status": review.get("status", "not_reviewed"),
        })
        normalized["last_deck_build"] = {
            "id": build_id,
            "built_at": built_at,
            "fingerprint": _worship_structure_fingerprint(normalized),
        }
        try:
            save_worship_song(normalized)
        except RuntimeError as exc:
            app.logger.warning("Could not attach deck history to song %s: %s", normalized.get("id"), exc)
    if db:
        try:
            db.collection(_WORSHIP_SCOPE_COLLECTION).document(_current_worship_scope()).collection(
                _WORSHIP_DECK_HISTORY_COLLECTION
            ).document(build_id).set(record)
        except Exception as exc:
            app.logger.warning("Worship deck history write failed: %s", exc)
    else:
        _local_worship_deck_history.insert(0, record)
        del _local_worship_deck_history[50:]
    return record


def _list_worship_deck_history() -> list[dict]:
    if db:
        try:
            docs = db.collection(_WORSHIP_SCOPE_COLLECTION).document(_current_worship_scope()).collection(
                _WORSHIP_DECK_HISTORY_COLLECTION
            ).order_by("built_at", direction=firestore.Query.DESCENDING).limit(25).stream()
            return [doc.to_dict() for doc in docs if doc.to_dict()]
        except Exception as exc:
            app.logger.warning("Worship deck history read failed: %s", exc)
    return list(_local_worship_deck_history[:25])


def _store_pending_worship_song(
    song: dict,
    used_fallback: bool,
    fallback_reason: str,
    primary_labeled: bool = False,
) -> str:
    token = secrets.token_urlsafe(24)
    payload = {
        "song": normalize_worship_song(song),
        "used_fallback": bool(used_fallback),
        "fallback_reason": str(fallback_reason or ""),
        "primary_labeled": bool(primary_labeled),
        "owner": str(session.get("user_email") or ""),
        "scope": _current_worship_scope(),
        "expires_at": datetime.now(timezone.utc) + _WORSHIP_PENDING_TTL,
    }
    if db:
        try:
            firestore_payload = dict(payload)
            firestore_payload["expireAt"] = firestore_payload.pop("expires_at")
            db.collection(_WORSHIP_PENDING_COLLECTION).document(token).set(firestore_payload)
            return token
        except Exception as exc:
            app.logger.warning("Pending worship import write failed: %s", exc)
            if not _is_local_storage_allowed():
                raise RuntimeError("Could not preserve the pending worship import.") from exc
    if not _is_local_storage_allowed():
        raise RuntimeError("Could not preserve the pending worship import.")
    with _local_pending_worship_lock:
        _local_pending_worship_imports[token] = payload
    return token


def _load_pending_worship_song(token: str) -> dict | None:
    token = str(token or "").strip()
    if not token:
        return None
    payload = None
    if db:
        try:
            doc = db.collection(_WORSHIP_PENDING_COLLECTION).document(token).get()
            payload = doc.to_dict() if doc.exists else None
        except Exception as exc:
            app.logger.warning("Pending worship import read failed: %s", exc)
            if not _is_local_storage_allowed():
                raise RuntimeError("Could not load the pending worship import.") from exc
    elif not _is_local_storage_allowed():
        raise RuntimeError("Could not load the pending worship import.")
    if payload is None and _is_local_storage_allowed():
        with _local_pending_worship_lock:
            payload = _local_pending_worship_imports.get(token)
    if not isinstance(payload, dict):
        return None
    if payload.get("owner") != str(session.get("user_email") or ""):
        return None
    if payload.get("scope") != _current_worship_scope():
        return None
    expires_at = payload.get("expireAt") or payload.get("expires_at")
    if isinstance(expires_at, datetime):
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
    if isinstance(expires_at, datetime) and expires_at < datetime.now(timezone.utc):
        _delete_pending_worship_song(token)
        return None
    return payload


def _delete_pending_worship_song(token: str) -> None:
    token = str(token or "").strip()
    if not token:
        return
    if db:
        try:
            db.collection(_WORSHIP_PENDING_COLLECTION).document(token).delete()
        except Exception as exc:
            app.logger.warning("Pending worship import cleanup failed: %s", exc)
    with _local_pending_worship_lock:
        _local_pending_worship_imports.pop(token, None)


def delete_worship_song(song_id: str) -> bool:
    """Delete a song from Firestore and local file if present. Returns True if anything was deleted."""
    existing_item = get_worship_song(song_id)
    if existing_item:
        _delete_worship_presentation_assets(existing_item)
        _delete_worship_resource_assets(existing_item)
    deleted = False
    if db:
        try:
            collection_refs = [_worship_songs_ref()]
            if _current_worship_scope() == _DEFAULT_WORSHIP_SCOPE:
                collection_refs.append(_legacy_worship_songs_ref())
            for collection_ref in collection_refs:
                ref = collection_ref.document(song_id)
                if ref.get().exists:
                    ref.delete()
                    deleted = True
                    continue
                for doc in collection_ref.stream():
                    data = doc.to_dict() or {}
                    if str(data.get("id") or "").strip() == song_id:
                        doc.reference.delete()
                        deleted = True
                        break
        except Exception as exc:
            app.logger.warning("delete_worship_song(%s) Firestore error: %s", song_id, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore delete failed for song {song_id} in production.") from exc
    if not _is_local_storage_allowed():
        if not db:
            raise RuntimeError(f"Firestore not available to delete song {song_id} in production. Local fallback is disabled.")
    if _is_local_storage_allowed():
        fp = _local_songs_dir() / f"{song_id}.json"
        if fp.exists():
            try:
                fp.unlink()
                deleted = True
            except Exception:
                pass
    if deleted:
        _invalidate_worship_cache()
    return deleted


def _delete_all_worship_library_data() -> dict:
    """Delete songs and saved setlists for the active worship scope."""
    deleted = {"songs": 0, "setlists": 0}
    if db:
        try:
            for collection_ref in _worship_song_refs_for_read():
                for doc in collection_ref.stream():
                    data = doc.to_dict() or {}
                    _delete_worship_presentation_assets(data)
                    _delete_worship_resource_assets(data)
                    doc.reference.delete()
                    deleted["songs"] += 1
            for collection_ref in _worship_setlist_refs_for_read():
                for doc in collection_ref.stream():
                    doc.reference.delete()
                    deleted["setlists"] += 1
        except Exception as exc:
            app.logger.warning("_delete_all_worship_library_data Firestore error: %s", exc)
            raise RuntimeError("Library cleanup failed. Please retry.") from exc
    if not db:
        for folder_name, key in (("songs", "songs"), ("setlists", "setlists")):
            folder = _local_songs_dir() if folder_name == "songs" else Path(app.root_path) / folder_name
            if not folder.is_dir():
                continue
            for fp in folder.glob("*.json"):
                try:
                    if folder_name == "songs":
                        with open(fp, "r", encoding="utf-8") as source:
                            stored_item = json.load(source)
                            _delete_worship_presentation_assets(stored_item)
                            _delete_worship_resource_assets(stored_item)
                    fp.unlink()
                    deleted[key] += 1
                except Exception as exc:
                    app.logger.warning("Could not delete %s: %s", fp, exc)
    if deleted["songs"] or deleted["setlists"]:
        _invalidate_worship_cache()
    return deleted


def _delete_worship_church_workspace(scope: str) -> dict:
    """Permanently remove one non-default church workspace and its private media."""
    scope = _slugify_worship_token(scope)
    if not db or not scope or scope == _DEFAULT_WORSHIP_SCOPE:
        raise ValueError("The shared default library cannot be deleted.")
    church_ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope)
    church_doc = church_ref.get()
    if not church_doc.exists:
        raise ValueError("That church workspace no longer exists.")
    counts = {"songs": 0, "setlists": 0, "media": 0, "live_sessions": 0, "members": 0, "storage_files": 0}
    counts["storage_files"] = delete_storage_prefix(f"worship-media/{scope}", strict=True)
    scope_ref = db.collection(_WORSHIP_SCOPE_COLLECTION).document(scope)
    for collection_name, count_key in (
        (_WORSHIP_COLLECTION, "songs"),
        (_WORSHIP_SETLIST_COLLECTION, "setlists"),
        (_WORSHIP_MEDIA_COLLECTION, "media"),
        (_WORSHIP_LIVE_COLLECTION, "live_sessions"),
    ):
        for doc in scope_ref.collection(collection_name).stream():
            if collection_name == _WORSHIP_COLLECTION:
                data = doc.to_dict() or {}
                _delete_worship_presentation_assets(data, scope=scope)
                _delete_worship_resource_assets(data, scope=scope)
            doc.reference.delete()
            counts[count_key] += 1
    for member_doc in church_ref.collection("members").stream():
        member = member_doc.to_dict() or {}
        email = str(member.get("email") or member_doc.id).strip()
        if email:
            user_ref = db.collection("users").document(email)
            user_snapshot = user_ref.get()
            user_data = user_snapshot.to_dict() if user_snapshot.exists else {}
            update = {"worshipChurchIds": firestore.ArrayRemove([scope])}
            if user_data.get("worshipChurchId") == scope:
                update["worshipChurchId"] = _DEFAULT_WORSHIP_SCOPE
            user_ref.set(update, merge=True)
        member_doc.reference.delete()
        counts["members"] += 1
    scope_ref.delete()
    church_ref.delete()
    _invalidate_worship_cache(scope)
    return counts


def _replace_song_in_worship_setlists(old_id: str, new_id: str) -> None:
    """Retain each setlist's order and notes when a duplicate is consolidated."""
    def replace(data):
        songs = data.get("songs") or []
        if old_id not in songs:
            return None
        notes = dict(data.get("notes") or {})
        old_note = notes.pop(old_id, "")
        if old_note:
            notes[new_id] = "\n".join(dict.fromkeys(filter(None, [notes.get(new_id, ""), old_note])))
        return {**data, "songs": [new_id if sid == old_id else sid for sid in songs], "notes": notes}

    if db:
        @firestore.transactional
        def update(txn):
            snapshots = [doc for ref in _worship_setlist_refs_for_read()
                         for doc in ref.stream(transaction=txn)]
            for doc in snapshots:
                updated = replace(doc.to_dict() or {})
                if updated is not None:
                    txn.set(doc.reference, updated)
        update(db.transaction())
    if _is_local_storage_allowed():
        for path in (Path(app.root_path) / "setlists").glob("*.json"):
            data = json.loads(path.read_text(encoding="utf-8"))
            if not _worship_setlist_visible_in_scope(data):
                continue
            updated = replace(data)
            if updated is not None:
                temporary = path.with_suffix(".tmp")
                temporary.write_text(json.dumps(updated, indent=2), encoding="utf-8")
                os.replace(temporary, path)


def _remove_song_from_worship_setlists(song_id: str) -> int:
    """Remove a deleted song id from saved setlists. Empty setlists are deleted."""
    changed = 0
    if db:
        try:
            for collection_ref in _worship_setlist_refs_for_read():
                for doc in collection_ref.stream():
                    data = doc.to_dict() or {}
                    songs = data.get("songs")
                    if not isinstance(songs, list) or song_id not in songs:
                        continue
                    notes = data.get("notes") if isinstance(data.get("notes"), dict) else {}
                    data["songs"] = [sid for sid in songs if sid != song_id]
                    data["notes"] = {sid: note for sid, note in notes.items() if sid != song_id}
                    if data["songs"]:
                        doc.reference.set(data)
                    else:
                        doc.reference.delete()
                    changed += 1
        except Exception as exc:
            app.logger.warning("_remove_song_from_worship_setlists(%s) Firestore error: %s", song_id, exc)

    setlists_dir = Path(app.root_path) / "setlists"
    if setlists_dir.is_dir():
        for fp in setlists_dir.glob("*.json"):
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    data = json.load(f)
                songs = data.get("songs")
                if not isinstance(songs, list) or song_id not in songs:
                    continue
                notes = data.get("notes") if isinstance(data.get("notes"), dict) else {}
                data["songs"] = [sid for sid in songs if sid != song_id]
                data["notes"] = {sid: note for sid, note in notes.items() if sid != song_id}
                if data["songs"]:
                    with open(fp, "w", encoding="utf-8") as f:
                        json.dump(data, f, indent=2)
                else:
                    fp.unlink()
                changed += 1
            except Exception as exc:
                app.logger.warning("_remove_song_from_worship_setlists(%s) file error: %s", song_id, exc)
    return changed


def _worship_wants_json_response() -> bool:
    return request.accept_mimetypes.best == "application/json" or request.headers.get("X-Requested-With") == "fetch"


def _worship_setlist_id(date_label: str, name: str = "") -> str:
    name_slug = _slugify_worship_token(name)
    return f"{date_label}-{name_slug}" if name_slug else date_label


def _worship_timestamp() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def _normalize_worship_setlist(data: dict, fallback_id: str = "") -> dict:
    date_label = str(data.get("date") or fallback_id[:10] or "").strip()
    songs = data.get("songs") if isinstance(data.get("songs"), list) else []
    notes = data.get("notes") if isinstance(data.get("notes"), dict) else {}
    name = str(data.get("name") or "").strip()
    setlist_id = str(data.get("id") or fallback_id or _worship_setlist_id(date_label, name)).strip()
    return {
        "id": setlist_id,
        "date": date_label,
        "name": name,
        "songs": songs,
        "notes": notes,
        "created_at": data.get("created_at") or data.get("createdAt") or "",
        "updated_at": data.get("updated_at") or data.get("updatedAt") or "",
        "created_by": data.get("created_by") or data.get("createdBy") or "",
        "updated_by": data.get("updated_by") or data.get("updatedBy") or "",
        "song_count": int(data.get("song_count") or len(songs)),
        "worship_scope": data.get("worship_scope") or data.get("worshipScope") or _current_worship_scope(),
    }


def _worship_setlist_visible_in_scope(data: dict) -> bool:
    scope = data.get("worship_scope") or data.get("worshipScope") or _DEFAULT_WORSHIP_SCOPE
    current = _current_worship_scope()
    return scope == current or (current == _DEFAULT_WORSHIP_SCOPE and scope in ("", _DEFAULT_WORSHIP_SCOPE))


def _valid_worship_setlist_id(setlist_id: str) -> bool:
    return bool(setlist_id) and ".." not in setlist_id and "/" not in setlist_id and "\\" not in setlist_id


def _get_worship_setlist(setlist_id: str) -> dict | None:
    if not _valid_worship_setlist_id(setlist_id):
        return None
    if db:
        try:
            for collection_ref in _worship_setlist_refs_for_read():
                doc = collection_ref.document(setlist_id).get()
                if doc.exists:
                    return _normalize_worship_setlist(doc.to_dict() or {}, doc.id)
        except Exception as exc:
            app.logger.warning("_get_worship_setlist(%s) Firestore error: %s", setlist_id, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore read failed for setlist {setlist_id} in production.") from exc
        else:
            if not _is_local_storage_allowed():
                return None
    if not _is_local_storage_allowed():
        raise RuntimeError(f"Firestore not available to get setlist {setlist_id} in production. Local fallback is disabled.")
    fp = Path(app.root_path) / "setlists" / f"{setlist_id}.json"
    if fp.exists():
        try:
            with open(fp, "r", encoding="utf-8") as f:
                data = json.load(f)
            if _worship_setlist_visible_in_scope(data):
                return _normalize_worship_setlist(data, fp.stem)
        except Exception:
            pass
    return None


def _get_worship_setlist_for_scope(setlist_id: str, scope: str) -> dict | None:
    """Load a setlist from an explicitly authorized scope without changing the session."""
    if not _valid_worship_setlist_id(setlist_id):
        return None
    scope = _slugify_worship_token(scope)
    if not scope:
        return None
    if db:
        refs = [_worship_setlists_ref_for_scope(scope)]
        if scope == _DEFAULT_WORSHIP_SCOPE:
            refs.insert(0, _legacy_worship_setlists_ref())
        try:
            for collection_ref in refs:
                doc = collection_ref.document(setlist_id).get()
                if doc.exists:
                    data = doc.to_dict() or {}
                    data["worship_scope"] = data.get("worship_scope") or scope
                    return _normalize_worship_setlist(data, doc.id)
        except Exception as exc:
            app.logger.warning("_get_worship_setlist_for_scope(%s, %s) error: %s", setlist_id, scope, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError("Worship setlist storage is temporarily unavailable.") from exc
    if _is_local_storage_allowed():
        fp = Path(app.root_path) / "setlists" / f"{setlist_id}.json"
        if fp.exists():
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    data = json.load(f)
                stored_scope = data.get("worship_scope") or _DEFAULT_WORSHIP_SCOPE
                if stored_scope == scope:
                    data["worship_scope"] = stored_scope
                    return _normalize_worship_setlist(data, fp.stem)
            except Exception:
                pass
    return None


def _get_worship_song_for_scope(song_id: str, scope: str) -> dict | None:
    """Load one exact song id from an explicitly authorized scope."""
    if not song_id or ".." in song_id or "/" in song_id or "\\" in song_id:
        return None
    scope = _slugify_worship_token(scope)
    if not scope:
        return None
    firestore_client, _ = init_firebase()
    if firestore_client is not None:
        refs = [_worship_songs_ref_for_scope(scope, firestore_client)]
        if scope == _DEFAULT_WORSHIP_SCOPE:
            refs.insert(0, _legacy_worship_songs_ref(firestore_client))
        try:
            for collection_ref in refs:
                doc = collection_ref.document(song_id).get()
                if doc.exists:
                    return doc.to_dict()
        except Exception as exc:
            app.logger.warning("_get_worship_song_for_scope(%s, %s) error: %s", song_id, scope, exc)
            if not _is_local_storage_allowed():
                raise RuntimeError("Worship song storage is temporarily unavailable.") from exc
    if _is_local_storage_allowed():
        fp = _local_songs_dir() / f"{song_id}.json"
        if fp.exists():
            try:
                with open(fp, "r", encoding="utf-8") as f:
                    data = json.load(f)
                stored_scope = data.get("worship_scope") or _DEFAULT_WORSHIP_SCOPE
                return data if stored_scope == scope else None
            except Exception:
                pass
    return None


def _resolve_worship_ids_for_scope(song_ids: list[str], scope: str) -> list[dict]:
    selected: list[dict] = []
    for song_id in list(dict.fromkeys(song_ids))[:100]:
        song = _get_worship_song_for_scope(str(song_id).strip(), scope)
        if song:
            selected.append(song)
    return selected


def _worship_mobile_serializer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(app.secret_key, salt=_WORSHIP_MOBILE_TOKEN_SALT)


def _make_worship_mobile_token(*, scope: str, song_ids: list[str] | None = None, setlist_id: str = "") -> str:
    payload = {
        "v": 1,
        "scope": _slugify_worship_token(scope) or _DEFAULT_WORSHIP_SCOPE,
        "song_ids": [str(song_id) for song_id in (song_ids or []) if str(song_id).strip()][:100],
        "setlist_id": str(setlist_id or "")[:160],
    }
    return _worship_mobile_serializer().dumps(payload)


def _load_worship_mobile_token(token: str) -> dict:
    payload = _worship_mobile_serializer().loads(token, max_age=_WORSHIP_MOBILE_TOKEN_TTL)
    if not isinstance(payload, dict) or payload.get("v") != 1:
        raise BadData("Unsupported worship mobile link")
    scope = _slugify_worship_token(payload.get("scope", ""))
    setlist_id = str(payload.get("setlist_id") or "")
    song_ids = payload.get("song_ids") if isinstance(payload.get("song_ids"), list) else []
    if not scope or (setlist_id and not _valid_worship_setlist_id(setlist_id)):
        raise BadData("Invalid worship mobile link")
    return {"scope": scope, "setlist_id": setlist_id, "song_ids": [str(song_id) for song_id in song_ids][:100]}


def _worship_mobile_url(selected_items: list[dict], *, setlist_id: str = "") -> str:
    token = _make_worship_mobile_token(
        scope=_current_worship_scope(),
        song_ids=[] if setlist_id else [item.get("id", "") for item in selected_items],
        setlist_id=setlist_id,
    )
    return url_for("worship_mobile", token=token, _external=True)


def _worship_musician_serializer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(app.secret_key, salt=_WORSHIP_MUSICIAN_TOKEN_SALT)


def _make_worship_musician_token(*, scope: str, song_ids: list[str], name: str = "") -> str:
    return _worship_musician_serializer().dumps({
        "v": 1,
        "scope": _slugify_worship_token(scope) or _DEFAULT_WORSHIP_SCOPE,
        "song_ids": [str(song_id) for song_id in song_ids if str(song_id).strip()][:100],
        "name": str(name or "Musician Packet")[:120],
    })


def _load_worship_musician_token(token: str) -> dict:
    payload = _worship_musician_serializer().loads(token, max_age=_WORSHIP_MUSICIAN_TOKEN_TTL)
    if not isinstance(payload, dict) or payload.get("v") != 1:
        raise BadData("Unsupported musician link")
    scope = _slugify_worship_token(payload.get("scope") or "")
    song_ids = payload.get("song_ids") if isinstance(payload.get("song_ids"), list) else []
    if not scope:
        raise BadData("Invalid musician link")
    return {
        "scope": scope,
        "song_ids": [str(song_id) for song_id in song_ids if str(song_id).strip()][:100],
        "name": str(payload.get("name") or "Musician Packet")[:120],
    }


def _make_worship_live_token(*, scope: str, session_id: str, role: str) -> str:
    if role not in _WORSHIP_LIVE_ROLES:
        raise ValueError("Invalid live worship role")
    return URLSafeTimedSerializer(app.secret_key, salt=_WORSHIP_LIVE_TOKEN_SALT).dumps(
        {"v": 1, "scope": _slugify_worship_token(scope), "session_id": session_id, "role": role}
    )


def _load_worship_live_token(token: str, *, required_role: str | None = None) -> dict:
    payload = URLSafeTimedSerializer(app.secret_key, salt=_WORSHIP_LIVE_TOKEN_SALT).loads(
        token, max_age=_WORSHIP_LIVE_TOKEN_TTL
    )
    if not isinstance(payload, dict) or payload.get("v") != 1:
        raise BadData("Unsupported live worship link")
    scope = _slugify_worship_token(payload.get("scope", ""))
    session_id = str(payload.get("session_id") or "")
    role = str(payload.get("role") or "")
    if (
        not scope
        or not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id)
        or role not in _WORSHIP_LIVE_ROLES
        or (required_role and role != required_role)
    ):
        raise BadData("Invalid live worship link")
    return {"scope": scope, "session_id": session_id, "role": role}


def _worship_live_log_id(session_id: str) -> str:
    """Return a stable, non-capability identifier for operational logs."""
    return hashlib.sha256(str(session_id or "").encode("utf-8", "ignore")).hexdigest()[:12]


def _is_worship_live_automated_client(user_agent: str | None = None) -> bool:
    if user_agent is None and has_request_context():
        user_agent = request.headers.get("User-Agent", "")
    normalized = str(user_agent or "").casefold()
    return any(marker in normalized for marker in _WORSHIP_LIVE_AUTOMATED_UA_MARKERS)


def _create_worship_live_session(data: dict) -> None:
    scope = data["scope"]
    session_id = data["id"]
    if db:
        _worship_live_ref_for_scope(scope).document(session_id).set(data)
        if _worship_live_hot():
            _remember_worship_live_state(scope, session_id, data)
        return
    if not _is_local_storage_allowed():
        raise RuntimeError("Live Worship requires shared session storage.")
    with _worship_live_lock:
        _worship_live_memory[(scope, session_id)] = dict(data)


# Everything a poll, remote tap, or link exchange needs. Excludes the large
# ``slides``/``notes`` payload so polling every ~second stays a few hundred bytes.
_WORSHIP_LIVE_STATE_FIELDS = (
    "id", "scope", "name", "slide_count", "current_index", "blank", "clear_words",
    "stage_message", "stage_timer_mode", "stage_timer_started_epoch", "stage_timer_duration",
    "video_action", "video_revision", "deck_revision", "revision", "created_by",
    "created_at", "updated_at", "expires_epoch", "display_ack",
    "audience_timer", "loop_seconds", "loop_started_epoch", "loop_indices",
    "practice", "last_added_count", "last_added_at",
)


def _worship_live_hot() -> bool:
    """Serve Live Worship state from this process's memory.

    Only safe when one process handles every request (WEB_CONCURRENCY=1): then
    each remote tap updates memory here and is written through to Firestore,
    so screens can poll fast without a Firestore read per poll. With several
    processes another worker could hold a stale copy, so it stays off.
    Override with WORSHIP_LIVE_HOT=1/0.
    """
    override = os.getenv("WORSHIP_LIVE_HOT", "").strip().lower()
    if override in {"1", "true", "yes"}:
        return True
    if override in {"0", "false", "no"}:
        return False
    return bool(db) and os.getenv("WEB_CONCURRENCY", "").strip() == "1"


def _worship_live_idle_poll_ms(default: int) -> int:
    """Idle poll interval for presenter/stage: fast when polls are free (hot)."""
    return 250 if _worship_live_hot() else int(default)


app.jinja_env.globals["live_idle_poll"] = _worship_live_idle_poll_ms


def _get_worship_live_session(
    scope: str, session_id: str, *, include_slides: bool = True, cache_seconds: float = 0.0
) -> dict | None:
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", str(session_id or "")):
        return None
    cache_key = (scope, session_id)
    if not include_slides and _worship_live_hot():
        cache_seconds = float("inf")  # memory is authoritative in a single process
    if cache_seconds and not include_slides:
        cached = _worship_live_state_cache.get(cache_key)
        if cached and time.monotonic() - cached[0] < cache_seconds:
            data = cached[1]
            return dict(data) if float(data.get("expires_epoch") or 0) > time.time() else None
    data = None
    if db:
        ref = _worship_live_ref_for_scope(scope).document(session_id)
        snap = ref.get() if include_slides else ref.get(field_paths=_WORSHIP_LIVE_STATE_FIELDS)
        data = snap.to_dict() if snap.exists else None
    elif _is_local_storage_allowed():
        with _worship_live_lock:
            stored = _worship_live_memory.get((scope, session_id))
            data = dict(stored) if stored else None
    if not data or float(data.get("expires_epoch") or 0) <= time.time():
        _worship_live_state_cache.pop(cache_key, None)
        if not db:
            with _worship_live_lock:
                _worship_live_memory.pop((scope, session_id), None)
        return None
    if not include_slides:
        _remember_worship_live_state(scope, session_id, data)
    return data


def _remember_worship_live_state(scope: str, session_id: str, data: dict) -> None:
    state = {key: value for key, value in data.items() if key not in {"slides", "notes"}}
    if len(_worship_live_state_cache) > 500:
        _worship_live_state_cache.clear()
    _worship_live_state_cache[(scope, session_id)] = (time.monotonic(), state)


def _active_worship_live_context() -> dict | None:
    """Return fresh recovery links for the current user's last live session."""
    pointer = session.get(_WORSHIP_LIVE_ACTIVE_SESSION_KEY)
    if not isinstance(pointer, dict):
        return None
    scope = _slugify_worship_token(pointer.get("scope", ""))
    session_id = str(pointer.get("session_id") or "")
    if scope != _current_worship_scope() or not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        session.pop(_WORSHIP_LIVE_ACTIVE_SESSION_KEY, None)
        return None
    live = _get_worship_live_session(scope, session_id, include_slides=False)
    user_email = str(session.get("user_email") or "").strip().casefold()
    if not live or not user_email or str(live.get("created_by") or "").strip().casefold() != user_email:
        session.pop(_WORSHIP_LIVE_ACTIVE_SESSION_KEY, None)
        return None
    view_token = _make_worship_live_token(scope=scope, session_id=session_id, role="view")
    control_token = _make_worship_live_token(scope=scope, session_id=session_id, role="control")
    return {
        "name": str(live.get("name") or "Live Worship"),
        "current_slide": int(live.get("current_index") or 0) + 1,
        "slide_count": int(live.get("slide_count") or 0),
        "setup_url": url_for("worship_live_setup", session_id=session_id, _external=True) + f"#control={control_token}",
        "presenter_url": (
            url_for("worship_live_presenter", session_id=session_id, _external=True)
            + f"#view={view_token}&control={control_token}"
        ),
        "remote_url": (
            url_for("worship_live_remote", session_id=session_id, _external=True)
            + f"#control={control_token}"
        ),
    }


def _delete_worship_live_session(scope: str, session_id: str) -> None:
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", str(session_id or "")):
        raise LookupError("Invalid live worship session")
    _worship_live_state_cache.pop((scope, session_id), None)
    if db:
        _worship_live_ref_for_scope(scope).document(session_id).delete()
        return
    if not _is_local_storage_allowed():
        raise RuntimeError("Live Worship requires shared session storage.")
    with _worship_live_lock:
        if _worship_live_memory.pop((scope, session_id), None) is None:
            raise LookupError("Live worship session expired")


def _normalize_worship_live_lines(value, *, max_lines: int) -> list[str]:
    raw_lines = value if isinstance(value, list) else str(value or "").splitlines()
    cleaned = []
    for raw_line in raw_lines:
        line = re.sub(r"[ \t]+", " ", str(raw_line or "")).strip()
        if line:
            cleaned.append(line[:220])
        if len(cleaned) >= max_lines:
            break
    return cleaned


_WORSHIP_LOOP_DEFAULT_SECONDS = 8
_WORSHIP_LOOP_NAV_ACTIONS = {"next", "previous", "first", "last", "index"}


def _worship_loop_slide(data: dict, now: float | None = None) -> int | None:
    """Slide the announcement loop is showing right now, or None when no loop runs.

    Every screen computes this from the same three fields and the clock, so a
    running loop costs no writes and stays in step without polling faster.
    """
    indices = [int(i) for i in (data.get("loop_indices") or []) if isinstance(i, (int, float))]
    seconds = int(data.get("loop_seconds") or 0)
    started = float(data.get("loop_started_epoch") or 0)
    if seconds <= 0 or not indices or started <= 0:
        return None
    elapsed = max(0.0, (time.time() if now is None else now) - started)
    return indices[int(elapsed // seconds) % len(indices)]


def _next_worship_live_state(
    data: dict,
    action: str,
    requested_index: int | None = None,
    *,
    message: str | None = None,
    duration: int | None = None,
    lines: list[str] | str | None = None,
    title: str | None = None,
    version: str | None = None,
    split_after: int | None = None,
    song_slides: list[dict] | None = None,
) -> dict:
    slides = [dict(slide) for slide in data.get("slides", []) if isinstance(slide, dict)]
    slide_count = max(1, len(slides) or int(data.get("slide_count") or 1))
    index = max(0, min(slide_count - 1, int(data.get("current_index") or 0)))
    blank = bool(data.get("blank"))
    clear_words = bool(data.get("clear_words"))
    stage_message = str(data.get("stage_message") or "")[:160]
    timer_mode = str(data.get("stage_timer_mode") or "")
    timer_started_epoch = float(data.get("stage_timer_started_epoch") or 0)
    timer_duration = max(0, int(data.get("stage_timer_duration") or 0))
    video_action = str(data.get("video_action") or "")
    video_revision = max(0, int(data.get("video_revision") or 0))
    deck_revision = max(0, int(data.get("deck_revision") or 0))
    audience_timer = bool(data.get("audience_timer"))
    loop_seconds = int(data.get("loop_seconds") or 0)
    loop_started_epoch = float(data.get("loop_started_epoch") or 0)
    loop_indices = [int(i) for i in (data.get("loop_indices") or []) if isinstance(i, (int, float))]
    looping_at = _worship_loop_slide(data)
    if looping_at is not None and action in _WORSHIP_LOOP_NAV_ACTIONS | {"loop_stop"}:
        # Taking control stops the loop where it is, so Next continues from what people see.
        index = max(0, min(slide_count - 1, looping_at))
        loop_seconds, loop_started_epoch, loop_indices = 0, 0.0, []
    if action == "loop_start":
        loop_indices = [
            i for i, slide in enumerate(slides)
            if slide.get("kind") == "service" and slide.get("type") != "scripture"
        ]
        if len(loop_indices) < 2:
            raise ValueError("Add at least two welcome or announcement slides to loop them.")
        loop_seconds = max(3, min(120, int(duration or _WORSHIP_LOOP_DEFAULT_SECONDS)))
        loop_started_epoch = time.time()
        index = loop_indices[0]
        blank = False
        clear_words = False
    elif action == "loop_stop":
        pass  # handled above
    elif action == "toggle_audience_timer":
        audience_timer = not audience_timer
    elif action == "next":
        index = min(slide_count - 1, index + 1)
    elif action == "previous":
        index = max(0, index - 1)
    elif action == "first":
        index = 0
    elif action == "last":
        index = slide_count - 1
    elif action == "index" and requested_index is not None:
        index = max(0, min(slide_count - 1, requested_index))
    elif action == "toggle_blank":
        blank = not blank
    elif action == "blank":
        blank = True
    elif action == "show":
        blank = False
    elif action == "toggle_clear":
        clear_words = not clear_words
    elif action == "clear_words":
        clear_words = True
    elif action == "show_words":
        clear_words = False
    elif action == "set_message":
        stage_message = re.sub(r"\s+", " ", str(message or "")).strip()[:160]
    elif action == "timer_countdown":
        timer_mode = "countdown"
        timer_started_epoch = time.time()
        timer_duration = max(1, min(60 * 60, int(duration or 300)))
    elif action == "timer_elapsed":
        timer_mode = "elapsed"
        timer_started_epoch = time.time()
        timer_duration = 0
    elif action == "timer_reset":
        timer_mode = ""
        timer_started_epoch = 0
        timer_duration = 0
    elif action in {"video_play", "video_pause", "video_restart", "video_mute", "video_unmute"}:
        video_action = action.removeprefix("video_")
        video_revision += 1
    elif action == "edit_slide":
        if requested_index is not None and requested_index != index:
            raise ValueError("The live slide changed. Refresh the remote before editing.")
        if not slides:
            raise ValueError("This live deck cannot be edited.")
        slide = dict(slides[index])
        if slide.get("kind") in {"presentation", "video", "divider"}:
            raise ValueError("Title, imported, and video slides cannot be edited live.")
        cleaned_lines = _normalize_worship_live_lines(lines, max_lines=12)
        if not cleaned_lines:
            raise ValueError("Enter at least one line for this slide.")
        slide["lines"] = cleaned_lines
        if title is not None and str(title).strip():
            slide["title"] = re.sub(r"\s+", " ", str(title)).strip()[:120]
        slide["visual_row_count"] = _worship_visual_row_count(cleaned_lines, slide.get("font_size", 48))
        slide["is_crowded"] = _worship_slide_is_crowded(cleaned_lines, slide.get("font_size", 48))
        slides[index] = slide
        deck_revision += 1
    elif action == "split_slide":
        if requested_index is not None and requested_index != index:
            raise ValueError("The live slide changed. Refresh the remote before splitting.")
        if not slides:
            raise ValueError("This live deck cannot be edited.")
        slide = dict(slides[index])
        source_lines = _normalize_worship_live_lines(slide.get("lines", []), max_lines=12)
        if slide.get("kind") in {"presentation", "video", "divider"} or len(source_lines) < 2:
            raise ValueError("This slide does not have enough editable lines to split.")
        point = int(split_after or 0)
        if point < 1 or point >= len(source_lines):
            raise ValueError("Choose a valid line to split after.")
        first, second = dict(slide), dict(slide)
        first["lines"], second["lines"] = source_lines[:point], source_lines[point:]
        for candidate in (first, second):
            candidate["visual_row_count"] = _worship_visual_row_count(candidate["lines"], candidate.get("font_size", 48))
            candidate["is_crowded"] = _worship_slide_is_crowded(candidate["lines"], candidate.get("font_size", 48))
        slides[index:index + 1] = [first, second]
        slide_count = len(slides)
        deck_revision += 1
    elif action == "insert_scripture":
        if requested_index is not None and requested_index != index:
            raise ValueError("The live slide changed. Refresh the remote before inserting Scripture.")
        cleaned_lines = _normalize_worship_live_lines(lines, max_lines=40)
        scripture_title = re.sub(r"\s+", " ", str(title or "Scripture")).strip()[:120] or "Scripture"
        scripture_version = re.sub(r"\s+", " ", str(version or "")).strip()[:24]
        if not cleaned_lines:
            raise ValueError("Paste Scripture text before inserting it.")
        chunks = list(chunk_lines(cleaned_lines))
        if not chunks:
            raise ValueError("The Scripture text could not be divided into slides.")
        scripture_id = f"live-scripture-{int(time.time() * 1000)}"
        inserted = []
        for number, chunk in enumerate(chunks, start=1):
            chunk_value = chunk.get("lines", [])
            inserted.append({
                "kind": "service", "id": scripture_id, "title": scripture_title,
                "version": scripture_version, "type": "scripture", "part_label": f"Reading {number}",
                "lines": chunk_value, "font_size": chunk.get("font_size", 48),
                "visual_row_count": _worship_visual_row_count(chunk_value, chunk.get("font_size", 48)),
                "is_crowded": _worship_slide_is_crowded(chunk_value, chunk.get("font_size", 48)),
                "background_url": "", "font_color": "#ffffff", "background_overlay": 0,
                "note": "Inserted during Live Worship",
            })
        slides[index + 1:index + 1] = inserted
        slide_count = len(slides)
        deck_revision += 1
    elif action == "add_song":
        new_slides = [dict(slide) for slide in (song_slides or [])]
        if not new_slides:
            raise ValueError("That song has no slides.")
        # Append after current slide so the leader can advance into it
        insert_at = index + 1
        slides[insert_at:insert_at] = new_slides
        slide_count = len(slides)
        deck_revision += 1
        data["last_added_count"] = len(new_slides)
        data["last_added_at"] = insert_at
    elif action == "undo_add_song":
        count = int(data.get("last_added_count") or 0)
        at = int(data.get("last_added_at") or 0)
        if count < 1 or at < 0 or at + count > len(slides):
            raise ValueError("Nothing recent to undo.")
        del slides[at:at + count]
        slide_count = len(slides)
        if index >= slide_count:
            index = max(0, slide_count - 1)
        elif index >= at:
            index = max(0, index - count) if index >= at + count else max(0, at - 1)
        deck_revision += 1
        data["last_added_count"] = 0
    else:
        raise ValueError("Unknown live worship action")
    if action in {"split_slide", "insert_scripture"}:
        data["last_added_count"] = 0  # Structural edits invalidate the remembered insertion range.
    if action in {"add_song", "undo_add_song", "split_slide", "insert_scripture"}:
        loop_seconds, loop_started_epoch, loop_indices = 0, 0, []
    if slides and len(json.dumps(slides, ensure_ascii=False)) > 750_000:
        raise ValueError("This edit would make the live deck too large.")
    return {
        **data,
        "slides": slides or data.get("slides", []),
        "slide_count": slide_count,
        "current_index": index,
        "blank": blank,
        "clear_words": clear_words,
        "stage_message": stage_message,
        "stage_timer_mode": timer_mode,
        "stage_timer_started_epoch": timer_started_epoch,
        "stage_timer_duration": timer_duration,
        "video_action": video_action,
        "video_revision": video_revision,
        "deck_revision": deck_revision,
        "audience_timer": audience_timer,
        "loop_seconds": loop_seconds,
        "loop_started_epoch": loop_started_epoch,
        "loop_indices": loop_indices,
        "revision": int(data.get("revision") or 0) + 1,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }


def _worship_live_state_write(updated: dict) -> dict:
    return {
        "current_index": updated["current_index"],
        "blank": updated["blank"],
        "clear_words": updated["clear_words"],
        "stage_message": updated["stage_message"],
        "stage_timer_mode": updated["stage_timer_mode"],
        "stage_timer_started_epoch": updated["stage_timer_started_epoch"],
        "stage_timer_duration": updated["stage_timer_duration"],
        "video_action": updated["video_action"],
        "video_revision": updated["video_revision"],
        "deck_revision": updated["deck_revision"],
        **_worship_live_extra_fields(updated),
        "revision": updated["revision"],
        "updated_at": firestore.SERVER_TIMESTAMP,
    }


def _worship_live_extra_fields(updated: dict) -> dict:
    return {
        "audience_timer": bool(updated.get("audience_timer")),
        "loop_seconds": int(updated.get("loop_seconds") or 0),
        "loop_started_epoch": float(updated.get("loop_started_epoch") or 0),
        "loop_indices": list(updated.get("loop_indices") or []),
        "last_added_count": int(updated.get("last_added_count") or 0),
        "last_added_at": int(updated.get("last_added_at") or 0),
    }


def _update_worship_live_session_hot(
    scope: str, session_id: str, ref, action: str, requested_index: int | None = None, *,
    message: str | None = None, duration: int | None = None,
) -> dict:
    """Navigation in hot mode: next state from memory, one Firestore write.

    The per-process lock serializes taps (what the transaction did), and the
    write-through keeps Firestore current for restarts and the deck pages.
    """
    with _worship_live_lock:
        cached = _worship_live_state_cache.get((scope, session_id))
        data = dict(cached[1]) if cached else None
        if data is None:
            snap = ref.get(field_paths=_WORSHIP_LIVE_STATE_FIELDS)
            data = snap.to_dict() if snap.exists else None
        if not data or float(data.get("expires_epoch") or 0) <= time.time():
            _worship_live_state_cache.pop((scope, session_id), None)
            raise LookupError("Live worship session expired")
        updated = _next_worship_live_state(data, action, requested_index, message=message, duration=duration)
        ref.set(_worship_live_state_write(updated), merge=True)
        _remember_worship_live_state(scope, session_id, updated)
        return dict(updated)


def _update_worship_live_session(
    scope: str,
    session_id: str,
    action: str,
    requested_index: int | None = None,
    *,
    message: str | None = None,
    duration: int | None = None,
    lines: list[str] | str | None = None,
    title: str | None = None,
    version: str | None = None,
    split_after: int | None = None,
    song_slides: list[dict] | None = None,
) -> dict:
    if db:
        ref = _worship_live_ref_for_scope(scope).document(session_id)
        deck_action = action in {"edit_slide", "split_slide", "insert_scripture", "add_song", "undo_add_song", "loop_start"}
        if _worship_live_hot() and not deck_action:
            return _update_worship_live_session_hot(
                scope, session_id, ref, action, requested_index,
                message=message, duration=duration,
            )
        transaction = db.transaction()

        @firestore.transactional
        def _update(txn):
            # Navigation only needs the small state fields; deck edits need the slides.
            snap = (
                ref.get(transaction=txn)
                if deck_action
                else ref.get(field_paths=_WORSHIP_LIVE_STATE_FIELDS, transaction=txn)
            )
            data = snap.to_dict() if snap.exists else None
            if not data or float(data.get("expires_epoch") or 0) <= time.time():
                raise LookupError("Live worship session expired")
            updated = _next_worship_live_state(
                data, action, requested_index, message=message, duration=duration,
                lines=lines, title=title, version=version, split_after=split_after, song_slides=song_slides,
            )
            fields = {
                "current_index": updated["current_index"],
                "blank": updated["blank"],
                "clear_words": updated["clear_words"],
                "stage_message": updated["stage_message"],
                "stage_timer_mode": updated["stage_timer_mode"],
                "stage_timer_started_epoch": updated["stage_timer_started_epoch"],
                "stage_timer_duration": updated["stage_timer_duration"],
                "video_action": updated["video_action"],
                "video_revision": updated["video_revision"],
                "deck_revision": updated["deck_revision"],
                **_worship_live_extra_fields(updated),
                "revision": updated["revision"],
                "updated_at": firestore.SERVER_TIMESTAMP,
            }
            if updated["deck_revision"] != int(data.get("deck_revision") or 0):
                fields["slides"] = updated["slides"]
                fields["slide_count"] = updated["slide_count"]
            txn.set(ref, fields, merge=True)
            return updated

        updated = _update(transaction)
        _remember_worship_live_state(scope, session_id, updated)
        return updated
    if not _is_local_storage_allowed():
        raise RuntimeError("Live Worship requires shared session storage.")
    with _worship_live_lock:
        data = _worship_live_memory.get((scope, session_id))
        if not data or float(data.get("expires_epoch") or 0) <= time.time():
            raise LookupError("Live worship session expired")
        updated = _next_worship_live_state(
            dict(data), action, requested_index, message=message, duration=duration,
            lines=lines, title=title, version=version, split_after=split_after, song_slides=song_slides,
        )
        _worship_live_memory[(scope, session_id)] = updated
        _remember_worship_live_state(scope, session_id, updated)
        return dict(updated)


def _public_worship_live_state(data: dict, *, include_stage: bool = False) -> dict:
    state = {
        "current_index": int(data.get("current_index") or 0),
        "blank": bool(data.get("blank")),
        "clear_words": bool(data.get("clear_words")),
        "slide_count": int(data.get("slide_count") or 0),
        "revision": int(data.get("revision") or 0),
        "updated_at": str(data.get("updated_at") or ""),
        "server_epoch": time.time(),
        "video_action": str(data.get("video_action") or ""),
        "video_revision": max(0, int(data.get("video_revision") or 0)),
        "deck_revision": max(0, int(data.get("deck_revision") or 0)),
        "audience_timer": bool(data.get("audience_timer")),
        "loop_seconds": int(data.get("loop_seconds") or 0),
        "loop_started_epoch": float(data.get("loop_started_epoch") or 0),
        "loop_indices": [int(i) for i in (data.get("loop_indices") or []) if isinstance(i, (int, float))],
    }
    if include_stage or state["audience_timer"]:
        # The audience screen gets the timer only when the leader chose to show it.
        state.update({
            "stage_timer_mode": str(data.get("stage_timer_mode") or ""),
            "stage_timer_started_epoch": float(data.get("stage_timer_started_epoch") or 0),
            "stage_timer_duration": max(0, int(data.get("stage_timer_duration") or 0)),
        })
    if include_stage:
        state.update({
            "display_ack": dict(data.get("display_ack") or {}),
            "stage_message": str(data.get("stage_message") or "")[:160],
            "stage_timer_mode": str(data.get("stage_timer_mode") or ""),
            "stage_timer_started_epoch": float(data.get("stage_timer_started_epoch") or 0),
            "stage_timer_duration": max(0, int(data.get("stage_timer_duration") or 0)),
        })
    return state


def _make_unique_worship_setlist_id(date_label: str, name: str, existing_id: str = "") -> str:
    base = _worship_setlist_id(date_label, name)
    candidate = base
    suffix = 2
    while candidate != existing_id and _get_worship_setlist(candidate):
        candidate = f"{base}-{suffix}"
        suffix += 1
    return candidate


def _persist_worship_setlist(data: dict, previous_id: str = "") -> bool:
    setlist_id = data["id"]
    existed = bool(_get_worship_setlist(setlist_id))
    if db:
        try:
            scoped_ref = _worship_setlists_ref().document(setlist_id)
            scoped_ref.set(data)
            if previous_id and previous_id != setlist_id:
                _worship_setlists_ref().document(previous_id).delete()
                if _current_worship_scope() == _DEFAULT_WORSHIP_SCOPE:
                    _legacy_worship_setlists_ref().document(previous_id).delete()
        except Exception as exc:
            app.logger.warning("_persist_worship_setlist Firestore error: %s", exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore save failed for setlist {setlist_id} in production.") from exc
    else:
        if not _is_local_storage_allowed():
            raise RuntimeError(f"Firestore not available to save setlist {setlist_id} in production. Local fallback is disabled.")

    if _is_local_storage_allowed():
        try:
            setlists_dir = Path(app.root_path) / "setlists"
            setlists_dir.mkdir(exist_ok=True)
            with open(setlists_dir / f"{setlist_id}.json", "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            if previous_id and previous_id != setlist_id:
                old_fp = setlists_dir / f"{previous_id}.json"
                if old_fp.exists():
                    old_fp.unlink()
        except Exception as exc:
            app.logger.warning("_persist_worship_setlist file error: %s", exc)
    return existed


def _delete_worship_setlist(setlist_id: str) -> bool:
    if not _valid_worship_setlist_id(setlist_id):
        return False
    deleted = False
    if db:
        try:
            ref = _worship_setlists_ref().document(setlist_id)
            if ref.get().exists:
                deleted = True
            ref.delete()
            if _current_worship_scope() == _DEFAULT_WORSHIP_SCOPE:
                legacy_ref = _legacy_worship_setlists_ref().document(setlist_id)
                if legacy_ref.get().exists:
                    deleted = True
                legacy_ref.delete()
        except Exception as exc:
            app.logger.warning("_delete_worship_setlist Firestore error: %s", exc)
            if not _is_local_storage_allowed():
                raise RuntimeError(f"Firestore delete failed for setlist {setlist_id} in production.") from exc
    else:
        if not _is_local_storage_allowed():
            raise RuntimeError(f"Firestore not available to delete setlist {setlist_id} in production. Local fallback is disabled.")

    if _is_local_storage_allowed():
        fp = Path(app.root_path) / "setlists" / f"{setlist_id}.json"
        if fp.exists():
            try:
                fp.unlink()
                deleted = True
            except Exception:
                pass
    return deleted


def _worship_local_today() -> str:
    """Today's date in the planner's time zone (``fs_tz`` cookie from the browser), else UTC.

    Render runs in UTC, so a Saturday-evening build in the US would otherwise be dated Sunday.
    """
    from zoneinfo import ZoneInfo

    tz_name = (request.cookies.get("fs_tz", "") if has_request_context() else "").strip()[:64]
    try:
        zone = ZoneInfo(tz_name) if re.fullmatch(r"[A-Za-z0-9_+\-/]{1,64}", tz_name) else timezone.utc
    except Exception:
        zone = timezone.utc
    return datetime.now(zone).date().isoformat()


def _touch_worship_songs_last_used(song_ids: list[str], date_label: str) -> None:
    """Record last use with a one-field update instead of rewriting each song."""
    firestore_client, _ = init_firebase()
    scope = _current_worship_scope()
    for song_id in dict.fromkeys(song_ids):
        if firestore_client is not None:
            try:
                _worship_songs_ref(firestore_client).document(song_id).update({"last_used": date_label})
            except Exception:
                # Legacy/unscoped song (or not yet copied into this scope): fall back to a full save.
                song = get_worship_song(song_id)
                if not song:
                    continue
                song["last_used"] = date_label
                save_worship_song(song)
                continue
            cached = _worship_songs_cache.get(scope)
            for song in (cached or {}).get("data", []):
                if song.get("id") == song_id:
                    song["last_used"] = date_label
            continue
        song = get_worship_song(song_id)
        if not song:
            continue
        song["last_used"] = date_label
        save_worship_song(song)


def _load_recent_setlists() -> list[dict]:
    """Return all setlists, newest first (cached; any worship POST clears it)."""
    return _worship_cached("setlists", _current_worship_scope(), _load_recent_setlists_uncached)


def _load_recent_setlists_uncached() -> list[dict]:
    """Return all setlists, newest first."""
    if db:
        try:
            by_id = {}
            for collection_ref in _worship_setlist_refs_for_read():
                for doc in collection_ref.stream():
                    data = doc.to_dict()
                    if data and data.get("date") and isinstance(data.get("songs"), list):
                        normalized = _normalize_worship_setlist(data, doc.id)
                        by_id[normalized["id"]] = normalized
            results = list(by_id.values())
            results.sort(key=lambda x: (x["date"], x["name"], x["id"]), reverse=True)
            return results
        except Exception as exc:
            app.logger.warning("_load_recent_setlists Firestore error: %s", exc)
    setlists_dir = Path(app.root_path) / "setlists"
    if not setlists_dir.is_dir():
        return []
    results = []
    for fp in sorted(setlists_dir.glob("*.json"), reverse=True):
        try:
            with open(fp, "r", encoding="utf-8") as f:
                data = json.load(f)
            if data.get("date") and isinstance(data.get("songs"), list) and _worship_setlist_visible_in_scope(data):
                results.append(_normalize_worship_setlist(data, fp.stem))
        except Exception:
            pass
    results.sort(key=lambda x: (x["date"], x["name"], x["id"]), reverse=True)
    return results


_CONTINUATION_STARTS = (
    "is ",
    "are ",
    "was ",
    "were ",
    "and ",
    "but ",
    "or ",
    "so ",
    "for ",
    "nor ",
    "yet ",
    "because ",
    "cause ",
    "'cause ",
    "inside ",
    "with ",
    "to ",
    "of ",
    "in ",
    "on ",
)


_CONTINUATION_END_WORDS = frozenset({"and", "or", "but", "so", "cause", "because", "to", "of", "in", "with", "like", "your", "my", "our", "the", "breaks"})


def _line_continues_to_next(line: str) -> bool:
    text = (line or "").strip().lower()
    if not text:
        return False
    if text.endswith((",", ";", ":", "-", "(", "...", "—")):
        return True
    # Whole-word match: "Savior", "again", and "sin" do not end in a conjunction.
    words = re.findall(r"[a-z']+", text)
    if re.search(r"\b\w+'s cause$", text):
        return False
    return bool(words) and words[-1] in _CONTINUATION_END_WORDS


def _line_starts_as_continuation(line: str) -> bool:
    text = (line or "").strip().lower()
    return any(text.startswith(prefix) for prefix in _CONTINUATION_STARTS)


def _is_phrase_boundary(line: str) -> bool:
    text = (line or "").strip()
    if not text:
        return False
    return text.endswith((".", "!", "?", ":", ";"))


def _join_required(prev_line: str, next_line: str) -> bool:
    return _line_continues_to_next(prev_line) or _line_starts_as_continuation(next_line)


def _is_strong_refrain_boundary(prev_line: str, next_line: str) -> bool:
    """Recognize a repeated refrain ending even when the next thought starts 'And'."""
    previous_words = _normalize_lyric_comparison_line(prev_line).split()
    next_text = _normalize_lyric_comparison_line(next_line)
    return (
        len(previous_words) >= 2
        and previous_words[-1] == previous_words[-2]
        and next_text.startswith(("and ", "but "))
    )




def _split_at_midpoint(lines: list[str]) -> tuple[list[str], list[str]]:
    """Split near midpoint, preferring phrase boundaries."""
    n = len(lines)
    mid = n // 2
    for offset in range(n):
        for sign in (0, 1, -1):
            idx = mid + sign * offset
            if idx <= 0 or idx >= n:
                continue
            if _is_strong_refrain_boundary(lines[idx - 1], lines[idx]):
                return lines[:idx], lines[idx:]
            if not _join_required(lines[idx - 1], lines[idx]):
                return lines[:idx], lines[idx:]
    return lines[:mid], lines[mid:]  # fallback: hard split


def _is_parallel_praise_conclusion(lines: list[str]) -> bool:
    """Keep a short Father/Son/Spirit doxology together on one slide."""
    if not 3 <= len(lines) <= 6:
        return False
    normalized = [_normalize_lyric_comparison_line(line) for line in lines[:3]]
    return (
        normalized[0].startswith("praise ")
        and normalized[1].startswith("praise ")
        and normalized[2].startswith("and praise ")
    )


def _is_causal_bridge_conclusion(lines: list[str]) -> bool:
    """Keep a short 'Because I know / He holds...' bridge resolution intact."""
    if not 2 <= len(lines) <= 6:
        return False
    normalized = [_normalize_lyric_comparison_line(line) for line in lines[:2]]
    return normalized[0].startswith("because i know") and normalized[1].startswith(("he ", "you ", "god "))


def _lyric_heuristic_width_units(text: str) -> float:
    """Rough em-width estimate; only used for characters outside the Arial metric table."""
    total = 0.0
    for char in text:
        if char == " ":
            total += 0.30
        elif char in "ilIjtfr.,'!:;|\"":
            total += 0.28
        elif char in "mwMW@%&":
            total += 0.88
        elif char.isupper():
            total += 0.66
        else:
            total += 0.54
    return total


def _lyric_width_units(text: str) -> float:
    """Bold Arial width in ems. Helvetica-Bold metrics (bundled with reportlab) match Arial Bold."""
    try:
        text.encode("cp1252")
        from reportlab.pdfbase.pdfmetrics import stringWidth
        return stringWidth(text, "Helvetica-Bold", 1)
    except Exception:
        return _lyric_heuristic_width_units(text)


def _lyric_font_size_for_width(lines: list[str], preferred_size: int) -> int:
    """Reduce type just enough to preserve authored lyric line breaks."""
    widest = max((_lyric_width_units(line) for line in lines), default=0.0)
    if not widest:
        return preferred_size
    # The 12.333in lyric box has ~874pt inside its default insets. Metrics are exact,
    # so keep only a small margin for renderer differences (PowerPoint/LibreOffice/Slides).
    width_limited = int(860 / (widest * 1.04))
    return max(32, min(preferred_size, width_limited))


def _part_text_to_lines_and_breaks(text: str) -> tuple[list[str], list[int]]:
    """Editor textarea -> (lyric lines, slide-break indices). A blank line means "new slide"."""
    lines: list[str] = []
    breaks: list[int] = []
    pending_break = False
    for raw in str(text or "").splitlines():
        line = raw.strip()
        if not line:
            pending_break = bool(lines)
            continue
        if pending_break:
            breaks.append(len(lines))
            pending_break = False
        lines.append(line)
    return lines, breaks


def _part_lines_with_breaks(lines: list[str], breaks: list[int] | None) -> list[str]:
    """Re-insert blank lines so chunk_lines() starts a new slide at each saved break."""
    if not breaks:
        return list(lines)
    break_set = set(breaks)
    out: list[str] = []
    for index, line in enumerate(lines):
        if index in break_set:
            out.append("")
        out.append(line)
    return out


def chunk_lines(lines: list[str]) -> list[dict]:
    """
    Lyric-aware chunking for PPTX slides.

    Rules:
      1. Blank lines are hard slide-break hints.
      2. Groups of ≤4 lines → one slide, font_size=48.
      3. A group of 5 lines → one slide, font_size=42.
      4. Groups of 6+ lines → split near midpoint (phrase-boundary-aware),
         recursively until ≤5 lines; font_size derived from final chunk size.
      5. Never splits mid-phrase (_join_required respected throughout).
    """
    groups: list[list[str]] = []
    current: list[str] = []
    for raw in lines:
        line = raw.strip() if isinstance(raw, str) else ""
        if not line:
            if current:
                groups.append(current)
                current = []
        else:
            current.append(line)
    if current:
        groups.append(current)

    def _chunks(grp: list[str]) -> list[list[str]]:
        if len(grp) <= 5:
            return [grp]
        # A six-line doxology comfortably fits at the existing 38pt fallback.
        # Prefer a slightly denser slide over separating Father, Son, and Spirit.
        for idx in range(max(1, len(grp) - 6), min(5, len(grp) - 2) + 1):
            tail = grp[idx:]
            if len(grp[:idx]) <= 5 and (
                _is_parallel_praise_conclusion(tail) or _is_causal_bridge_conclusion(tail)
            ):
                return _chunks(grp[:idx]) + [tail]
        left, right = _split_at_midpoint(grp)
        return _chunks(left) + _chunks(right)

    slides: list[dict] = []
    for group in groups:
        for chunk in _chunks(group):
            n = len(chunk)
            preferred_size = 48 if n <= 4 else 42 if n == 5 else 38
            font_size = _lyric_font_size_for_width(chunk, preferred_size)
            slides.append({"lines": chunk, "font_size": font_size})
    return slides


_TYPE_BG = {
    "song":      RGBColor(28, 28, 28),
    "scripture": RGBColor(10, 20, 55),
    "prayer":    RGBColor(10, 40, 20),
    "reading":   RGBColor(10, 40, 20),
}
_DEFAULT_BG = RGBColor(28, 28, 28)

_BG_DIR = pathlib.Path(__file__).parent / "static" / "worship" / "backgrounds"
_DEFAULT_BACKGROUNDS = {
    "song":      "deep-blue-abstract.png",
    "scripture": "parchment-texture.png",
    "prayer":    "dark-green-abstract.png",
    "reading":   "soft-clouds.png",
}
_FALLBACK_BG = "dark-gradient.png"
_SONG_AUTO_BACKGROUNDS = (
    "deep-blue-abstract.png",
    "forest-mist.png",
    "ocean-waves.png",
    "desert-wilderness.png",
    "stars-night.png",
    "mountain-silhouette.png",
    "sunrise-glow.png",
    "dark-green-abstract.png",
    "stone-texture.png",
    "dark-gradient.png",
)
_bg_config_cache: dict | None = None


def _load_bg_config() -> dict:
    global _bg_config_cache
    if _bg_config_cache is not None:
        return _bg_config_cache
    try:
        with open(_BG_DIR / "backgrounds.json", "r", encoding="utf-8") as f:
            _bg_config_cache = json.load(f)
    except Exception:
        _bg_config_cache = {}
    return _bg_config_cache


def _valid_worship_background(value: str | None) -> str:
    """Return an approved background filename, never a caller-controlled path."""
    filename = str(value or "").strip()
    return filename if filename in _load_bg_config() else ""


def _with_effective_worship_backgrounds(selected_items: list[dict]) -> list[dict]:
    """Choose stable, varied backgrounds for songs that are left on Auto."""
    normalized_items = [normalize_worship_song(item) for item in selected_items]
    pool = [name for name in _SONG_AUTO_BACKGROUNDS if _valid_worship_background(name)]
    if not pool:
        pool = [name for name in _load_bg_config() if _valid_worship_background(name)]
    set_signature = "|".join(
        f"{item.get('id', '')}:{item.get('type', '')}" for item in normalized_items
    )
    recent_song_backgrounds: list[str] = []
    prepared: list[dict] = []
    for index, item in enumerate(normalized_items):
        explicit = _valid_worship_background(item.get("background"))
        effective = explicit
        is_auto = False
        if item.get("type", "song") == "song" and not explicit and pool:
            is_auto = True
            seed = f"{set_signature}|{item.get('id', '')}|{index}"
            start = int(hashlib.sha256(seed.encode("utf-8")).hexdigest()[:12], 16) % len(pool)
            rotated = pool[start:] + pool[:start]
            recent = set(recent_song_backgrounds[-2:])
            effective = next((name for name in rotated if name not in recent), rotated[0])
        item["_effective_background"] = effective
        item["_background_is_auto"] = is_auto
        if item.get("type", "song") == "song" and effective:
            recent_song_backgrounds.append(effective)
        prepared.append(item)
    return prepared


def _resolve_bg(item_type: str, song_bg: str | None, *, still: bool = False) -> tuple:
    """Return (Path | None, config dict) for the best available background."""
    cfg = _load_bg_config()
    for filename in (song_bg, _DEFAULT_BACKGROUNDS.get(item_type), _FALLBACK_BG):
        filename = _valid_worship_background(filename)
        if not filename:
            continue
        entry = cfg.get(filename, {})
        stored_name = entry.get("poster") if still and entry.get("video") else entry.get("file") or filename
        if not stored_name:
            continue
        path = (_BG_DIR / stored_name).resolve()
        if path.parent == _BG_DIR.resolve() and path.is_file():
            defaults = {"font_color": [255, 255, 255], "overlay": False, "overlay_opacity": 0}
            return path, {**defaults, **entry}
    return None, {"font_color": [255, 255, 255], "overlay": False, "overlay_opacity": 0}


def _add_cover_picture(slide, img_path, left: float, top: float, width: float, height: float):
    """Place an image filling the box like CSS ``object-fit: cover`` (crop, never stretch)."""
    pic = slide.shapes.add_picture(str(img_path), Inches(left), Inches(top), Inches(width), Inches(height))
    with Image.open(img_path) as image:
        image_width, image_height = image.size
    if image_width and image_height:
        image_ratio = image_width / image_height
        box_ratio = width / height
        if image_ratio > box_ratio:
            trim = (1 - box_ratio / image_ratio) / 2
            pic.crop_left = pic.crop_right = trim
        elif image_ratio < box_ratio:
            trim = (1 - image_ratio / box_ratio) / 2
            pic.crop_top = pic.crop_bottom = trim
    return pic


def _apply_image_background(slide, img_path) -> None:
    """Add image as full-slide background, behind all other shapes."""
    pic = _add_cover_picture(slide, img_path, 0, 0, 13.333, 7.5)
    sp_tree = slide.shapes._spTree
    sp_tree.remove(pic._element)
    sp_tree.insert(2, pic._element)


def _add_overlay_rect(slide, left: float, top: float, width: float, height: float, opacity: float) -> None:
    """Add a semi-transparent black rectangle matching textbox bounds."""
    from lxml import etree
    from pptx.oxml.ns import qn
    rect = slide.shapes.add_shape(1, Inches(left), Inches(top), Inches(width), Inches(height))
    rect.fill.solid()
    rect.fill.fore_color.rgb = RGBColor(0, 0, 0)
    rect.line.fill.background()
    solidFill = rect.fill._xPr.find('.//' + qn('a:solidFill'))
    if solidFill is not None:
        srgbClr = solidFill.find(qn('a:srgbClr'))
        if srgbClr is not None:
            etree.SubElement(srgbClr, qn('a:alpha')).set('val', str(int(opacity * 100000)))


def apply_dark_background(slide, rgb: RGBColor = _DEFAULT_BG) -> None:
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = rgb


def add_centered_textbox(slide, text: str, top: float, height: float, font_size: int, bold: bool,
                          font_color: RGBColor = None, overlay: bool = False, overlay_opacity: float = 0.5,
                          left: float = 0.5, width: float = 12.333):
    if font_color is None:
        font_color = RGBColor(255, 255, 255)
    if overlay:
        _add_overlay_rect(slide, left, top, width, height, overlay_opacity)
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = box.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    # One paragraph per line: a raw newline inside <a:t> is not a valid
    # PowerPoint line break and renders misaligned in LibreOffice/Google Slides.
    for index, line in enumerate(str(text or "").split("\n")):
        p = tf.paragraphs[0] if index == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.CENTER
        run = p.add_run()
        run.text = line
        run.font.size = Pt(font_size)
        run.font.bold = bold
        run.font.name = "Arial"
        run.font.color.rgb = font_color
    return box


def add_link_footer(slide, label: str = "faithsparksprintables.com", url: str = "https://faithsparksprintables.com",
                    font_color: RGBColor | None = None, font_size: int = 9):
    height = 0.18 if font_size <= 9 else 0.32
    box = slide.shapes.add_textbox(Inches(0.4), Inches(7.2 - height), Inches(12.5), Inches(height))
    tf = box.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    run = p.add_run()
    run.text = label
    run.font.size = Pt(font_size)
    run.font.name = "Arial"
    run.font.color.rgb = font_color or RGBColor(235, 235, 235)
    # No hyperlink: PowerPoint/LibreOffice repaint links in the theme's dark
    # blue, which made the footer unreadable on dark backgrounds.
    return box


def _divider_title_font_size(title: str) -> int:
    """Shrink long titles so they stay inside the title band (max two rows)."""
    length = len(str(title or "").strip())
    if length <= 22:
        return 60
    if length <= 34:
        return 52
    if length <= 48:
        return 44
    return 36


def create_divider_slide(prs: Presentation, title: str, artist: str, key: str = "", item_type: str = "song",
                         song_bg: str = None, credit: str = ""):
    # ``key`` is accepted for callers but not projected: the key is for the band
    # (stage view, musician packet), not the congregation.
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    img_path, cfg = _resolve_bg(item_type, song_bg, still=True)
    if img_path:
        _apply_image_background(slide, img_path)
    else:
        apply_dark_background(slide, _TYPE_BG.get(item_type, _DEFAULT_BG))
    font_color = RGBColor(*cfg["font_color"])
    overlay = cfg.get("overlay", False)
    overlay_opacity = cfg.get("overlay_opacity", 0.5)
    title_size = _divider_title_font_size(title)
    add_centered_textbox(slide, title, top=1.15, height=2.75, font_size=title_size, bold=True,
                          font_color=font_color, overlay=overlay, overlay_opacity=overlay_opacity,
                          left=1.0, width=11.333)
    if artist:
        add_centered_textbox(slide, artist, top=4.05, height=0.85, font_size=26, bold=False,
                              font_color=font_color, overlay=overlay, overlay_opacity=overlay_opacity,
                              left=1.5, width=10.333)
    if credit:
        add_link_footer(slide, label=credit, font_color=font_color, font_size=12)
    else:
        add_link_footer(slide, font_color=font_color)
    return slide


def create_service_slide(prs: Presentation, item: dict, image_path: str | None = None):
    """Create one welcome, announcement, or photo slide."""
    normalized = normalize_worship_song(item)
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    layout = normalized.get("image_layout", "full")
    lines = normalized.get("service_lines", [])
    title = normalized.get("title", "")
    if image_path and layout == "full":
        _apply_image_background(slide, image_path)
        _add_overlay_rect(slide, 0, 0, 13.333, 7.5, 0.46)
        add_centered_textbox(slide, title, 1.65, 1.45, min(54, _divider_title_font_size(title)), True)
        if lines:
            add_centered_textbox(slide, "\n".join(lines), 3.25, 2.1, 30, False)
    elif image_path and layout == "split":
        apply_dark_background(slide)
        _add_cover_picture(slide, image_path, 0, 0, 7.0, 7.5)
        add_centered_textbox(slide, title, 1.35, 1.55, min(43, _divider_title_font_size(title) - 12), True, left=7.35, width=5.45)
        if lines:
            add_centered_textbox(slide, "\n".join(lines), 3.05, 2.5, 27, False, left=7.35, width=5.45)
    else:
        img_path, cfg = _resolve_bg(normalized.get("type", "announcement"), normalized.get("background"), still=True)
        if img_path:
            _apply_image_background(slide, img_path)
        else:
            apply_dark_background(slide, _TYPE_BG.get(normalized.get("type"), _DEFAULT_BG))
        font_color = RGBColor(*cfg["font_color"])
        add_centered_textbox(slide, title, 1.7, 1.5, min(56, _divider_title_font_size(title)), True, font_color=font_color)
        if lines:
            add_centered_textbox(slide, "\n".join(lines), 3.35, 2.2, 30, False, font_color=font_color)
    footer_color = font_color if not image_path else RGBColor(235, 235, 235)
    add_link_footer(slide, font_color=footer_color)
    return slide


def create_imported_presentation_slide(prs: Presentation, image_path: str):
    """Place one rendered source slide on the canvas without cropping it."""
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    apply_dark_background(slide, RGBColor(0, 0, 0))
    with Image.open(image_path) as image:
        image_width, image_height = image.size
    if not image_width or not image_height:
        raise ValueError("Imported slide image is empty.")
    canvas_width, canvas_height = 13.333, 7.5
    scale = min(canvas_width / image_width, canvas_height / image_height)
    width, height = image_width * scale, image_height * scale
    left, top = (canvas_width - width) / 2, (canvas_height - height) / 2
    slide.shapes.add_picture(str(image_path), Inches(left), Inches(top), Inches(width), Inches(height))
    return slide


def _add_part_label(slide, label: str, font_color: RGBColor) -> None:
    """Section name for the operator: PowerPoint/Keynote presenter notes, not the projected slide."""
    if not label:
        return
    slide.notes_slide.notes_text_frame.text = label.upper()


def add_worship_lyric_slides(prs: Presentation, normalized: dict, item_type: str = "song", song_bg: str | None = None) -> int:
    """Add a song's lyric slides to a PPTX deck; returns the number added.

    Live/Stage collapse adjacent repeats into one "x2 · hold" cue. A plain PowerPoint
    has no cue, so emit one slide per repeat: the clicker just works.
    """
    added = 0
    for part_name, slide in _iter_worship_lyric_chunks(normalized):
        label = _worship_part_label(part_name)
        repeats = max(1, int(slide.get("repeat_count", 1) or 1))
        for repeat_index in range(1, repeats + 1):
            create_content_slide(
                prs,
                slide["lines"],
                item_type,
                song_bg,
                font_size=slide.get("font_size", 48),
                part_label=f"{label} ({repeat_index} of {repeats})" if repeats > 1 else label,
            )
            added += 1
    return added


def create_content_slide(prs: Presentation, lines: list[str], item_type: str = "song", song_bg: str = None, font_size: int = 48, part_label: str = ""):
    slide = prs.slides.add_slide(prs.slide_layouts[6])
    img_path, cfg = _resolve_bg(item_type, song_bg, still=True)
    if img_path:
        _apply_image_background(slide, img_path)
    else:
        apply_dark_background(slide, _TYPE_BG.get(item_type, _DEFAULT_BG))
    font_color = RGBColor(*cfg["font_color"])
    overlay = cfg.get("overlay", False)
    overlay_opacity = cfg.get("overlay_opacity", 0.5)
    _add_part_label(slide, part_label, font_color)
    add_centered_textbox(slide, "\n".join(lines), top=1.25, height=5.0, font_size=font_size, bold=True,
                          font_color=font_color, overlay=overlay, overlay_opacity=overlay_opacity)
    return slide



os.makedirs("output", exist_ok=True)
os.makedirs("output/thumbs", exist_ok=True)
os.makedirs("output/packs", exist_ok=True)

# --- Theming ---
# theme helpers moved to yourapp.services.themes

@app.route("/login/google/start")
def start_google_login():
    nxt = request.args.get("next")
    # Default to /browse if missing/unsafe
    if not is_safe_url(nxt or ""):
        nxt = url_for("browse")
    session["post_login_next"] = nxt
    return redirect(url_for("google.login", next=nxt))

@app.route("/oauth/finish")
def oauth_finish():
    # by now google.authorized is True; @before_request already hydrated user_info
    nxt = session.pop("post_login_next", None) or request.args.get("next")

    email = session.get("user_email")
    if email:
        try:
            analytics_svc.record_login(email)
        except Exception:
            app.logger.debug("Failed to record login", exc_info=True)

    if nxt and is_safe_url(nxt):
        return redirect(nxt)

    # Safe fallback if public blueprint isn't available for any reason
    if "public.index" in app.view_functions:
        return redirect(url_for("public.index"))
    return redirect(url_for("browse"))


@app.route('/admin/theme/preview', methods=['POST'])
@admin_required
def admin_theme_preview():
    from faithsparks.views.admin.theme import admin_theme_preview as _impl
    return _impl()

    

"""Collections helpers moved to yourapp.services.collections"""

 

# storage helpers moved to yourapp.services.storage

# --- Routes ---

# Mount public routes blueprint
try:
    from faithsparks.views.public import bp as public_bp
    app.register_blueprint(public_bp)
except Exception:
    pass

# Family Bible Bee room-code game
try:
    from faithsparks.views.bible_bee import bp as bible_bee_bp
    app.register_blueprint(bible_bee_bp)
except Exception:
    app.logger.exception("Family Bible Bee routes could not be registered")

# Group game night room-code games
try:
    from faithsparks.views.act_it_out import bp as act_it_out_bp
    app.register_blueprint(act_it_out_bp)
except Exception:
    app.logger.exception("Act It Out routes could not be registered")

# WeekFlow is intentionally isolated as a demo-only Labs blueprint.
try:
    from faithsparks.views.weekflow import bp as weekflow_bp
    app.register_blueprint(weekflow_bp)
except Exception:
    app.logger.exception("WeekFlow Labs routes could not be registered")

# Latin Quest uses fixed curriculum audio and browser-local practice records.
try:
    from faithsparks.views.latin_quest import bp as latin_quest_bp
    app.register_blueprint(latin_quest_bp)
except Exception:
    app.logger.exception("Latin Quest Labs routes could not be registered")

@app.get("/labs/learningadventure/latin")
def learning_latin_quest_alias():
    """Preserve the Learning Adventure catalog URL while serving Latin Quest's canonical route."""
    return redirect(url_for("latin_quest.page"))

# Scroll Quest keeps its standalone release bundle behind the shared Labs gate.
from faithsparks.views.scroll_quest import bp as scroll_quest_bp
app.register_blueprint(scroll_quest_bp)

# Interactive browser-game prototypes live under the Labs namespace.
try:
    from faithsparks.views.lab_games import bp as lab_games_bp
    app.register_blueprint(lab_games_bp)
except Exception:
    app.logger.exception("Games Lab routes could not be registered")

@app.route("/logout", methods=["GET", "POST"])
def logout():
    if request.method != "POST":
        # A GET link (or an <img> on another site) must not sign people out.
        return redirect(url_for("public.index") if "public.index" in app.view_functions else url_for("browse"))
    google_signin_token_storage.delete(google_bp)
    session.clear()
    response = redirect(url_for("public.index") if "public.index" in app.view_functions else url_for("browse"))
    response.delete_cookie(_LABS_OWNER_COOKIE)
    return response


def _delete_user_worship_memberships(email: str) -> int:
    """Account deletion step: leave every church; hand over or delete owned ones."""
    if not db:
        return 0
    user_doc = db.collection("users").document(email).get()
    church_ids = list(dict.fromkeys((user_doc.to_dict() or {}).get("worshipChurchIds") or [])) if user_doc.exists else []
    try:
        for member_doc in db.collection_group("members").where(filter=firestore.FieldFilter("email", "==", email)).stream():
            parent = member_doc.reference.parent.parent
            if parent and parent.id not in church_ids:
                church_ids.append(parent.id)
    except Exception:
        pass  # worshipChurchIds is the primary list
    handled = 0
    for church_id in church_ids:
        scope = _slugify_worship_token(church_id)
        church_ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope)
        me = church_ref.collection("members").document(email)
        snap = me.get()
        if not snap.exists:
            continue
        handled += 1
        if (snap.to_dict() or {}).get("role") == "owner" and scope != _DEFAULT_WORSHIP_SCOPE:
            others = [d for d in church_ref.collection("members").stream() if d.id != email]
            if not any((d.to_dict() or {}).get("role") == "owner" for d in others):
                if others:
                    heir = sorted(others, key=lambda d: d.id)[0]
                    heir.reference.set({"role": "owner"}, merge=True)
                else:
                    _delete_worship_church_workspace(scope)
                    continue
        me.delete()
    return handled


from faithsparks.services.account_deletion import (  # noqa: E402
    AccountDeletionError,
    delete_user_data,
    register_step as register_account_deletion_step,
)

register_account_deletion_step("worship_churches", _delete_user_worship_memberships)


@app.route("/account/delete", methods=["GET", "POST"])
@login_required
def account_delete():
    email = str(session.get("user_email") or "").strip().lower()
    if request.method == "POST":
        if (request.form.get("confirm_email") or "").strip().lower() != email:
            flash("Type your email address exactly to confirm.", "warning")
            return redirect(url_for("account_delete"))
        try:
            delete_user_data(email, by=email)
        except AccountDeletionError as exc:
            flash(str(exc), "error")
            return redirect(url_for("account_delete"))
        google_signin_token_storage.delete(google_bp)
        session.clear()
        flash("Your account and its data have been deleted.", "success")
        return redirect(url_for("public.index") if "public.index" in app.view_functions else url_for("browse"))
    return render_template("account_delete.html", email=email, noindex=True)


from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory
import json


def _worship_library_for_js(songs: list[dict]) -> list[dict]:
    """Only what the planner's JavaScript reads (search, sort, set list, counts).

    Validation history, sources and import text stay server-side, which keeps
    /worship small on church Wi-Fi as the library grows.
    """
    slim = []
    for song in songs:
        item = {key: song.get(key) for key in ("id", "title", "artist", "version", "key", "type", "last_used") if song.get(key)}
        if song.get("parts"):
            item["parts"] = song["parts"]
        if song.get("service_lines"):
            item["service_lines"] = song["service_lines"]
        if song.get("presentation_slides"):
            item["presentation_slides"] = [{"hidden": bool(s.get("hidden"))} for s in song["presentation_slides"] if isinstance(s, dict)]
        if song.get("highlight_suggestions"):
            item["highlight_suggestions"] = [{"enabled": bool(h.get("enabled"))} for h in song["highlight_suggestions"] if isinstance(h, dict)]
        slim.append(item)
    return slim


@app.route('/worship', methods=['GET'])
@login_required
def worship():
    _seed_worship_from_files()
    songs = [normalize_worship_song(song) for song in list_worship_songs()]
    setlists = _load_recent_setlists()
    church_context = _current_worship_church_context()
    return render_template(
        'worship.html',
        songs=songs,
        library_songs_js=_worship_library_for_js(songs),
        setlists=setlists,
        worship_church=church_context["current"],
        worship_churches=church_context["churches"],
        active_worship_live=_active_worship_live_context(),
        worship_scripture_versions=_worship_scripture_version_options(),
        legal_acceptance_current=_has_current_legal_acceptance(),
        worship_ccli_license=_worship_ccli_license(),
        worship_church_members=_worship_church_members(),
        worship_simple_mode=_worship_simple_mode(),
        backgrounds=list(_load_bg_config().keys()),
    )


@app.route("/worship/mode", methods=["POST"])
@login_required
def worship_set_mode():
    enabled = request.form.get("mode", "simple") != "full"
    session[_WORSHIP_SIMPLE_MODE_SESSION_KEY] = enabled
    email = session.get("user_email")
    if db and email:
        try:
            db.collection("users").document(email).set({"worshipSimpleMode": enabled}, merge=True)
        except Exception as exc:
            app.logger.warning("worship simple mode save failed: %s", exc)
    flash("Simple mode is on." if enabled else "Full controls are on: review and validation checks are back.", "success")
    return redirect(url_for("worship"))


@app.route("/worship/live/end-active", methods=["POST"])
@login_required
def worship_live_end_active():
    """End the signed-in leader's active session from the builder recovery banner."""
    pointer = session.get(_WORSHIP_LIVE_ACTIVE_SESSION_KEY)
    scope = _slugify_worship_token(pointer.get("scope", "")) if isinstance(pointer, dict) else ""
    session_id = str(pointer.get("session_id") or "") if isinstance(pointer, dict) else ""
    live = None
    if scope == _current_worship_scope() and re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        live = _get_worship_live_session(scope, session_id, include_slides=False)
    user_email = str(session.get("user_email") or "").strip().casefold()
    if not live or not user_email or str(live.get("created_by") or "").strip().casefold() != user_email:
        session.pop(_WORSHIP_LIVE_ACTIVE_SESSION_KEY, None)
        flash("That Live Worship session has already ended.", "info")
        return redirect(url_for("worship"))
    try:
        _delete_worship_live_session(scope, session_id)
    except LookupError:
        pass
    except Exception as exc:
        app.logger.warning("worship_live_end_active storage error: %s", exc)
        flash("Could not end Live Worship. Please try again.", "error")
        return redirect(url_for("worship"))
    session.pop(_WORSHIP_LIVE_ACTIVE_SESSION_KEY, None)
    flash("Live Worship session ended.", "success")
    return redirect(url_for("worship"))


@app.route("/worship/cleanup-duplicates", methods=["POST"])
@login_required
@worship_owner_required
def worship_cleanup_duplicates():
    """Delete duplicate songs (same title+artist), keeping the one with the most lyric content."""
    songs = list_worship_songs()

    # Group by (title, artist, version) — different versions are intentional arrangements,
    # never merge them. Only deduplicate true re-imports of the same arrangement.
    groups: dict[tuple, list[dict]] = {}
    for song in songs:
        normalized = normalize_worship_song(song)
        key = (
            normalized.get("title", "").lower().strip(),
            normalized.get("artist", "").lower().strip(),
            normalized.get("version", "").lower().strip(),
        )
        groups.setdefault(key, []).append(normalized)

    deleted_ids: list[str] = []
    kept_ids: list[str] = []

    def _parse_quality_score(s: dict) -> int:
        """Higher = better structured parse. Penalises bridge2/bridge3/verse9-style fragmentation."""
        parts = s.get("parts") or {}
        total_lines = sum(len(lines) for lines in parts.values() if isinstance(lines, list))
        # Count fragmented numbered parts (bridge2, verse9, etc.) — each costs 20 points
        frag_penalty = sum(
            20 for name in parts
            if re.match(r'^(bridge|verse|chorus|tag|pre_chorus)\d{1,2}$', name)
            and not name in ("verse1", "verse2", "verse3", "chorus", "chorus2", "bridge", "pre_chorus", "tag", "intro", "outro")
        )
        return total_lines - frag_penalty

    for key, group in groups.items():
        if len(group) <= 1:
            continue

        group.sort(key=_parse_quality_score, reverse=True)
        best = group[0]
        kept_ids.append(best["id"])

        for dupe in group[1:]:
            if dupe["id"] != best["id"]:
                _replace_song_in_worship_setlists(dupe["id"], best["id"])
                delete_worship_song(dupe["id"])
                deleted_ids.append(dupe["id"])

    if deleted_ids:
        flash(
            f"Removed {len(deleted_ids)} duplicate{'s' if len(deleted_ids) != 1 else ''}: {', '.join(deleted_ids)}.",
            "success",
        )
    else:
        flash("No duplicates found.", "info")

    return redirect(url_for("worship"))


def _create_worship_church(name: str, email: str) -> tuple[str, str]:
    """Reserve a workspace and its first owner in one transaction."""
    base_id = _slugify_worship_token(name) or f"church-{secrets.token_hex(8)}"
    invite_code = _make_worship_invite_code(name)

    @firestore.transactional
    def create(txn):
        church_id = base_id
        suffix = 2
        while True:
            ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(church_id)
            if not ref.get(transaction=txn).exists:
                break
            church_id = f"{base_id}-{suffix}"
            suffix += 1
        txn.set(ref, {
            "id": church_id, "name": name, "invite_code": invite_code,
            "created_by": email, "created_at": firestore.SERVER_TIMESTAMP,
            "updated_at": firestore.SERVER_TIMESTAMP,
        })
        txn.set(ref.collection("members").document(email), {
            "email": email, "role": "owner", "joined_at": firestore.SERVER_TIMESTAMP,
        })
        return church_id, invite_code

    return create(db.transaction())


@app.route("/worship/church/create", methods=["POST"])
@login_required
def worship_church_create():
    if not db:
        flash("Church sharing needs Firestore.", "warning")
        return redirect(url_for("worship"))
    name = request.form.get("church_name", "").strip()
    if not name:
        flash("Church name is required.", "warning")
        return redirect(url_for("worship"))
    try:
        church_id, invite_code = _create_worship_church(name, session["user_email"])
        _set_current_worship_church(church_id)
        _invalidate_worship_cache()
        flash(f"Created {name}. Invite code: {invite_code}", "success")
    except Exception as exc:
        app.logger.warning("worship_church_create error: %s", exc)
        flash("We couldn't create that church. Please try again.", "error")
    return redirect(url_for("worship"))


_worship_ccli_cache: dict[str, tuple[float, str]] = {}


def _worship_ccli_license(scope: str | None = None) -> str:
    """The church's CCLI license number (digits only), cached briefly per scope."""
    scope = scope or _current_worship_scope()
    cached = _worship_ccli_cache.get(scope)
    if cached and time.time() - cached[0] < 60:
        return cached[1]
    value = ""
    if db:
        try:
            snap = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope).get()
            value = re.sub(r"[^0-9]", "", str(((snap.to_dict() or {}) if snap.exists else {}).get("ccli_license") or ""))[:16]
        except Exception as exc:
            app.logger.warning("ccli license lookup failed: %s", exc)
    _worship_ccli_cache[scope] = (time.time(), value)
    return value


def _worship_credit_line(item: dict, license_number: str = "") -> str:
    """Copyright credit for a song's title slide (CCLI display terms).

    Empty unless the song carries a copyright notice or CCLI song number, so
    nothing appears on Scripture, service slides or unlabeled items.
    """
    if (item.get("type") or "song") != "song":
        return ""
    notice = re.sub(r"\s+", " ", str(item.get("copyright_notice") or "")).strip()
    song_number = re.sub(r"[^0-9]", "", str(item.get("ccli_song_number") or ""))
    if "public domain" in notice.lower():
        return "Public domain"
    if not (notice or song_number):
        return ""
    bits = [notice] if notice else []
    if song_number:
        bits.append(f"CCLI Song #{song_number}")
    if license_number:
        bits.append(f"CCLI License #{license_number}")
    return " · ".join(bits)[:220]


@app.route("/worship/church/ccli", methods=["POST"])
@login_required
def worship_church_ccli():
    if not _worship_can_edit(owner_only=True):
        flash("Only the church owner can change the CCLI license number.", "warning")
        return redirect(url_for("worship"))
    if not db:
        flash("Saving the CCLI license number needs Firestore.", "warning")
        return redirect(url_for("worship"))
    scope = _current_worship_scope()
    value = re.sub(r"[^0-9]", "", request.form.get("ccli_license", ""))[:16]
    try:
        db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope).set({"ccli_license": value}, merge=True)
        _worship_ccli_cache.pop(scope, None)
        flash("CCLI license number saved. It appears on each song's title slide." if value else "CCLI license number removed.", "success")
    except Exception as exc:
        app.logger.warning("worship_church_ccli error: %s", exc)
        flash("We couldn't save the CCLI license number. Please try again.", "error")
    return redirect(url_for("worship"))


def _worship_church_members() -> list[dict]:
    """Members of the current church library (owner view only)."""
    scope = _current_worship_scope()
    # The owner check stays outside the cache so a member is never served the owner's list.
    if not db or scope == _DEFAULT_WORSHIP_SCOPE or not _worship_can_edit(owner_only=True):
        return []
    return _worship_cached("members", scope, _worship_church_members_uncached)


def _worship_church_members_uncached() -> list[dict]:
    scope = _current_worship_scope()
    if not db or scope == _DEFAULT_WORSHIP_SCOPE or not _worship_can_edit(owner_only=True):
        return []
    try:
        docs = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope).collection("members").stream()
        members = [
            {"email": doc.id, "role": str((doc.to_dict() or {}).get("role") or "member")}
            for doc in docs
        ]
    except Exception as exc:
        app.logger.warning("worship members lookup failed: %s", exc)
        return []
    return sorted(members, key=lambda m: (m["role"] != "owner", m["email"]))


@app.route("/worship/church/invite/rotate", methods=["POST"])
@login_required
@worship_owner_required
def worship_church_invite_rotate():
    scope = _current_worship_scope()
    if not db or scope == _DEFAULT_WORSHIP_SCOPE:
        flash("Only church libraries have invite codes.", "warning")
        return redirect(url_for("worship"))
    try:
        ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope)
        name = (ref.get().to_dict() or {}).get("name") or scope
        code = _make_worship_invite_code(name)
        ref.set({"invite_code": code, "updated_at": firestore.SERVER_TIMESTAMP}, merge=True)
        flash(f"New invite code: {code}. The old code no longer works; people already in stay in.", "success")
    except Exception as exc:
        app.logger.warning("worship invite rotate failed: %s", exc)
        flash("We couldn't change the invite code. Please try again.", "error")
    return redirect(url_for("worship"))


@app.route("/worship/church/member/remove", methods=["POST"])
@login_required
@worship_owner_required
def worship_church_member_remove():
    scope = _current_worship_scope()
    email = str(request.form.get("email") or "").strip().lower()
    if not db or scope == _DEFAULT_WORSHIP_SCOPE or not email:
        return redirect(url_for("worship"))
    if email == str(session.get("user_email") or "").strip().lower():
        flash("You can't remove yourself. Delete the church instead if it's no longer needed.", "warning")
        return redirect(url_for("worship"))
    try:
        ref = db.collection(_WORSHIP_CHURCH_COLLECTION).document(scope).collection("members").document(email)
        if ref.get().exists:
            ref.delete()
            flash(f"Removed {email} from this church library.", "success")
    except Exception as exc:
        app.logger.warning("worship member remove failed: %s", exc)
        flash("We couldn't remove that member. Please try again.", "error")
    return redirect(url_for("worship"))


@app.route("/worship/church/join", methods=["POST"])
@login_required
def worship_church_join():
    if not db:
        flash("Church sharing needs Firestore.", "warning")
        return redirect(url_for("worship"))
    invite_code = _normalize_worship_invite_code(request.form.get("invite_code", ""))
    if not invite_code:
        flash("Enter a church invite code.", "warning")
        return redirect(url_for("worship"))
    email_limit = check_rate_limit(
        "worship:church_join:user", session.get("user_email", ""), limit=8, window_seconds=15 * 60
    )
    ip_limit = check_rate_limit(
        "worship:church_join:ip", get_client_ip(), limit=20, window_seconds=15 * 60
    )
    if not email_limit.allowed or not ip_limit.allowed:
        flash("Too many invite attempts. Please wait and try again.", "warning")
        return redirect(url_for("worship"))
    try:
        matches = (
            db.collection(_WORSHIP_CHURCH_COLLECTION)
            .where(filter=firestore.FieldFilter("invite_code", "==", invite_code))
            .limit(1)
            .stream()
        )
        church_doc = next(matches, None)
        if not church_doc:
            flash("That church code was not found.", "error")
            return redirect(url_for("worship"))
        church = church_doc.to_dict() or {}
        member_ref = church_doc.reference.collection("members").document(session["user_email"])
        if not member_ref.get().exists:
            # Only new people join as members; an owner re-entering the code stays owner.
            member_ref.set(
                {"email": session["user_email"], "role": "member", "joined_at": firestore.SERVER_TIMESTAMP},
                merge=True,
            )
        _set_current_worship_church(church_doc.id)
        _invalidate_worship_cache()
        flash(f"Joined {church.get('name') or church_doc.id}.", "success")
    except Exception as exc:
        app.logger.warning("worship_church_join error: %s", exc)
        flash("We couldn't join that church. Please try again.", "error")
    return redirect(url_for("worship"))


@app.route("/worship/church/switch", methods=["POST"])
@login_required
def worship_church_switch():
    church_id = _slugify_worship_token(request.form.get("church_id", ""))
    if not church_id:
        flash("Choose a church library.", "warning")
        return redirect(url_for("worship"))
    if church_id != _DEFAULT_WORSHIP_SCOPE and not _user_can_access_worship_church(church_id):
        flash("You are not a member of that church library.", "error")
        return redirect(url_for("worship"))
    _set_current_worship_church(church_id)
    _invalidate_worship_cache()
    flash("Switched worship library.", "success")
    return redirect(url_for("worship"))


def _slugify_worship_token(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(value or "").strip().lower()).strip("-")


def _worship_song_id_base(title: str, artist: str = "", version: str = "") -> str:
    title_slug = _slugify_worship_token(title)
    artist_slug = _slugify_worship_token(artist)
    version_slug = _slugify_worship_token(version)
    bits = [bit for bit in (title_slug, artist_slug, version_slug) if bit]
    return "-".join(bits) or "untitled-song"


def _make_unique_worship_song_id(title: str, artist: str = "", version: str = "") -> str:
    base = _worship_song_id_base(title, artist, version)
    candidate = base
    suffix = 2
    while get_worship_song(candidate):
        candidate = f"{base}-{suffix}"
        suffix += 1
    return candidate


def _save_worship_service_image(upload) -> str:
    """Validate, normalize, and privately store a service-slide image."""
    if not upload or not getattr(upload, "filename", ""):
        raise ValueError("Choose a JPG, PNG, or WebP image.")
    if request.content_length and request.content_length > 12 * 1024 * 1024:
        raise ValueError("That image is too large. Please use an image under 10 MB.")
    source = NamedTemporaryFile(delete=False, suffix=".upload")
    output = NamedTemporaryFile(delete=False, suffix=".jpg")
    source.close()
    output.close()
    try:
        upload.save(source.name)
        with Image.open(source.name) as probe:
            probe.verify()
        with Image.open(source.name) as opened:
            image = ImageOps.exif_transpose(opened)
            if image.width * image.height > 30_000_000:
                raise ValueError("That image has too many pixels. Please resize it first.")
            image.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
            if image.mode != "RGB":
                canvas = Image.new("RGB", image.size, "white")
                if "A" in image.getbands():
                    canvas.paste(image, mask=image.getchannel("A"))
                else:
                    canvas.paste(image)
                image = canvas
            image.save(output.name, "JPEG", quality=90, optimize=True)
        scope = _slugify_worship_token(_current_worship_scope()) or "default"
        storage_path = f"worship-media/{scope}/{uuid.uuid4().hex}.jpg"
        if upload_to_storage_checked(output.name, storage_path):
            return storage_path

        # Firebase Storage may be disabled while Firestore is fully healthy
        # (for example, a closed Cloud billing account). Keep a deliberately
        # bounded JPEG in a separate media document so photo slides still work
        # without inflating every worship-song record.
        media_id = uuid.uuid4().hex
        with Image.open(output.name) as fallback_image:
            fallback_image.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
            encoded = b""
            for quality in (82, 72, 62, 52, 42):
                buffer = BytesIO()
                fallback_image.save(buffer, "JPEG", quality=quality, optimize=True)
                encoded = buffer.getvalue()
                if len(encoded) <= 650_000:
                    break
        if len(encoded) > 650_000:
            raise RuntimeError("The image could not be reduced enough for safe storage.")
        if not db:
            raise RuntimeError("Image storage is temporarily unavailable.")
        try:
            _worship_media_ref().document(media_id).set({
                "data": base64.b64encode(encoded).decode("ascii"),
                "mime_type": "image/jpeg",
                "created_at": datetime.now(timezone.utc).isoformat(),
            })
        except Exception as exc:
            raise RuntimeError("Image storage is temporarily unavailable.") from exc
        app.logger.warning("Stored worship image %s in Firestore fallback because object storage was unavailable", media_id)
        return f"firestore:{media_id}"
    except (OSError, Image.DecompressionBombError) as exc:
        raise ValueError("That file is not a valid supported image.") from exc
    finally:
        for path in (source.name, output.name):
            try:
                os.unlink(path)
            except OSError:
                pass


_LOCAL_WORSHIP_PRESENTATIONS_ROOT = Path(app.root_path) / "uploads" / "worship-presentations"
_LOCAL_WORSHIP_RESOURCES_ROOT = Path(app.root_path) / "uploads" / "worship-resources"
_MAX_WORSHIP_RESOURCE_BYTES = 20 * 1024 * 1024


def _store_worship_presentation_asset(local_path: str, presentation_id: str, filename: str) -> str:
    """Store one original or rendered page under an exact church/presentation prefix."""
    scope = _slugify_worship_token(_current_worship_scope()) or _DEFAULT_WORSHIP_SCOPE
    presentation_id = _slugify_worship_token(presentation_id)
    filename = secure_filename(filename)
    if not presentation_id or not filename:
        raise RuntimeError("Invalid presentation storage path.")
    storage_path = f"worship-presentations/{scope}/{presentation_id}/{filename}"
    if upload_to_storage_checked(local_path, storage_path):
        return storage_path
    if not _is_local_storage_allowed():
        raise RuntimeError("Presentation storage is temporarily unavailable.")
    destination = _LOCAL_WORSHIP_PRESENTATIONS_ROOT / scope / presentation_id / filename
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(local_path, destination)
    return f"local:{storage_path}"


def _local_worship_presentation_path(asset_path: str) -> Path | None:
    if not str(asset_path or "").startswith("local:worship-presentations/"):
        return None
    relative = str(asset_path).split("local:worship-presentations/", 1)[1]
    candidate = (_LOCAL_WORSHIP_PRESENTATIONS_ROOT / relative).resolve()
    root = _LOCAL_WORSHIP_PRESENTATIONS_ROOT.resolve()
    try:
        candidate.relative_to(root)
    except ValueError:
        return None
    return candidate if candidate.is_file() else None


def _store_worship_resource_asset(local_path: str, song_id: str, resource_id: str, filename: str) -> str:
    scope = _slugify_worship_token(_current_worship_scope()) or _DEFAULT_WORSHIP_SCOPE
    song_id = _slugify_worship_token(song_id)
    resource_id = _slugify_worship_token(resource_id)
    filename = secure_filename(filename)
    if not song_id or not resource_id or not filename:
        raise RuntimeError("Invalid song resource storage path.")
    storage_path = f"worship-resources/{scope}/{song_id}/{resource_id}/{filename}"
    if upload_to_storage_checked(local_path, storage_path):
        return storage_path
    if not _is_local_storage_allowed():
        raise RuntimeError("Song resource storage is temporarily unavailable.")
    destination = _LOCAL_WORSHIP_RESOURCES_ROOT / scope / song_id / resource_id / filename
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(local_path, destination)
    return f"local:{storage_path}"


def _local_worship_resource_path(asset_path: str) -> Path | None:
    if not str(asset_path or "").startswith("local:worship-resources/"):
        return None
    relative = str(asset_path).split("local:worship-resources/", 1)[1]
    candidate = (_LOCAL_WORSHIP_RESOURCES_ROOT / relative).resolve()
    root = _LOCAL_WORSHIP_RESOURCES_ROOT.resolve()
    try:
        candidate.relative_to(root)
    except ValueError:
        return None
    return candidate if candidate.is_file() else None


def _delete_worship_resource_asset(song_id: str, resource: dict, *, scope: str | None = None) -> None:
    path = str(resource.get("storage_path") or "")
    if not _valid_worship_resource_storage_path(song_id, resource, scope=scope):
        return
    if path.startswith("local:"):
        local_path = _local_worship_resource_path(path)
        if local_path:
            try:
                local_path.unlink()
                parent = local_path.parent
                if parent.is_dir() and not any(parent.iterdir()):
                    parent.rmdir()
            except FileNotFoundError:
                pass
    else:
        delete_storage_path(path, strict=True)


def _valid_worship_resource_storage_path(song_id: str, resource: dict, *, scope: str | None = None) -> bool:
    """Bind one stored resource path to the active church, song, and resource id."""
    path = str(resource.get("storage_path") or "").strip()
    scope = _slugify_worship_token(scope or _current_worship_scope()) or _DEFAULT_WORSHIP_SCOPE
    song_token = _slugify_worship_token(song_id)
    resource_id = _slugify_worship_token(resource.get("id") or "")
    if not path or not song_token or not resource_id or ".." in path:
        return False
    comparable = path.removeprefix("local:")
    expected_prefix = f"worship-resources/{scope}/{song_token}/{resource_id}/"
    return comparable.startswith(expected_prefix) and len(comparable) > len(expected_prefix)


def _delete_worship_resource_assets(item: dict, *, scope: str | None = None) -> None:
    normalized = normalize_worship_song(item)
    for resource in normalized.get("resources", []):
        _delete_worship_resource_asset(normalized.get("id", ""), resource, scope=scope)


def _download_worship_asset(asset_path: str, local_path: str) -> bool:
    local_asset = _local_worship_presentation_path(asset_path)
    if local_asset:
        try:
            shutil.copy2(local_asset, local_path)
            return True
        except OSError:
            return False
    return _download_worship_image(asset_path, local_path)


def _iter_worship_presentation_slides(item: dict):
    """Yield enabled note highlights and visible imported slides in presentation order."""
    normalized = normalize_worship_song(item)
    source_slides = [
        {"kind": "presentation", **slide}
        for slide in normalized.get("presentation_slides", [])
        if not slide.get("hidden") and slide.get("image_path")
    ]
    highlights = [
        {"kind": "highlight", **highlight}
        for highlight in normalized.get("highlight_suggestions", [])
        if highlight.get("enabled") and highlight.get("text")
    ]
    groups = (highlights, source_slides) if normalized.get("highlight_position") == "before" else (source_slides, highlights)
    for group in groups:
        yield from group


def _presentation_slide_count(item: dict, *, include_highlights: bool = True) -> int:
    slides = list(_iter_worship_presentation_slides(item))
    if include_highlights:
        return len(slides)
    return sum(1 for slide in slides if slide.get("kind") == "presentation")


def _delete_worship_presentation_assets(item: dict, *, scope: str | None = None) -> None:
    normalized = normalize_worship_song(item)
    if normalized.get("type") != _WORSHIP_PRESENTATION_TYPE:
        return
    prefix = str(normalized.get("presentation_storage_prefix") or "").strip().strip("/")
    scope = scope or _current_worship_scope()
    expected = f"worship-presentations/{_slugify_worship_token(scope)}/{_slugify_worship_token(normalized.get('id'))}"
    if prefix != expected:
        return
    if not _is_local_storage_allowed():
        delete_storage_prefix(prefix, strict=True)
    if _is_local_storage_allowed():
        local_dir = (_LOCAL_WORSHIP_PRESENTATIONS_ROOT / scope / normalized["id"]).resolve()
        try:
            local_dir.relative_to(_LOCAL_WORSHIP_PRESENTATIONS_ROOT.resolve())
        except ValueError:
            return
        if local_dir.is_dir():
            shutil.rmtree(local_dir)


def _read_worship_firestore_media(image_path: str, scope: str | None = None) -> tuple[bytes, str] | None:
    if not str(image_path or "").startswith("firestore:") or not db:
        return None
    media_id = image_path.split(":", 1)[1]
    if not re.fullmatch(r"[a-f0-9]{32}", media_id):
        return None
    media_ref = _worship_media_ref_for_scope(scope) if scope else _worship_media_ref()
    media_doc = media_ref.document(media_id).get()
    if not media_doc.exists:
        return None
    payload = media_doc.to_dict() or {}
    try:
        return base64.b64decode(payload.get("data") or "", validate=True), str(payload.get("mime_type") or "image/jpeg")
    except (TypeError, ValueError):
        return None


def _download_worship_image(image_path: str, local_path: str) -> bool:
    firestore_media = _read_worship_firestore_media(image_path)
    if firestore_media:
        try:
            with open(local_path, "wb") as output:
                output.write(firestore_media[0])
            return True
        except OSError:
            return False
    return download_from_storage(image_path, local_path)


def _worship_set_filename(selected_items: list[dict], date_label: str) -> str:
    if len(selected_items) > 2:
        return f"worship-set-{date_label}.pptx"
    title_slugs = []
    for item in selected_items[:2]:
        normalized = normalize_worship_song(item)
        slug = _slugify_worship_token(normalized.get("title", ""))
        if slug:
            title_slugs.append(slug)
    if title_slugs:
        return f"worship-{'-'.join(title_slugs)}.pptx"
    return f"worship-{date_label}.pptx"


def _clean_ai_json_response(raw: str) -> str:
    raw = str(raw or "").strip()
    raw = re.sub(r"^```[a-zA-Z0-9_-]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw).strip()
    return raw


_LYRICS_SITE_STOP_LINES = {
    "you may also like",
    "submit corrections",
    "submit lyrics",
    "soundtracks",
    "facebook",
    "contact us",
    "advertise here",
    "privacy policy",
    "cookie policy",
    "dmca policy",
}


def _is_lyrics_site_boilerplate_line(line: str) -> bool:
    clean = str(line or "").strip()
    lowered = clean.lower()
    if not clean:
        return False
    if lowered in _LYRICS_SITE_STOP_LINES:
        return True
    if lowered in {"optional cookies", "cookie preferences"} or lowered.startswith("we use analytics cookies to understand how our site is used"):
        return True
    if lowered.startswith("azlyrics ") or lowered in {"azlyrics", "azlyrics.com"}:
        return True
    if lowered.startswith("writer(s):") or lowered.startswith("album:"):
        return True
    if lowered.startswith("play ") and ("apple music" in lowered or "spotify" in lowered):
        return True
    if lowered.startswith("lyrics licensed by") or lowered.startswith("copyright"):
        return True
    if re.fullmatch(r"(?:\.|\u2026|\s){3,}", clean):
        return True
    if re.fullmatch(r"\(?\s*(?:feat|featuring)\.?\s+.+\)?", clean, flags=re.I):
        return True
    if lowered.endswith(" lyrics") and len(clean.split()) <= 6:
        return True
    return False


def _clean_lyrics_site_paste(raw_text: str, title_hint: str = "", artist_hint: str = "") -> dict:
    """Strip common lyric-site chrome while preserving stanza breaks."""
    lines = [line.strip() for line in str(raw_text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n")]
    inferred_title = str(title_hint or "").strip()
    inferred_artist = str(artist_hint or "").strip()
    inferred_key = ""
    worship_initiative_page = any(line.lower() == "the worship initiative" for line in lines)

    if any("pnwchords" in line.lower() for line in lines):
        heading = next((
            match for line in lines
            if (match := re.fullmatch(r"(.+?)\s+[–—-]\s+(.+)", line))
        ), None)
        if heading:
            inferred_title = inferred_title or heading.group(1).strip()
            inferred_artist = inferred_artist or heading.group(2).strip()
        chart_start = next((
            index for index, line in enumerate(lines)
            if _extract_worship_section_label(line)[0]
        ), -1)
        if chart_start >= 0:
            chart_end = next((
                index for index in range(chart_start + 1, len(lines))
                if re.match(r"^(?:library_music\b|album\s*[–—-]|copy link(?:\b|facebook)|leave a reply\b|your email address will not be published|all music and lyrics belong)", lines[index], flags=re.I)
                or "youtube.com/embed/" in lines[index].lower()
            ), len(lines))
            # These are complete chart rows; stripping chords first avoids
            # treating consecutive lyric lines as inline chord fragments.
            raw_text = _prepare_worship_validation_source("\n".join(lines[chart_start:chart_end]))
            lines = raw_text.splitlines()

    # PraiseCharts puts a consent dialog and product catalogue before its
    # labelled Lyrics block. A privacy-policy link in that dialog is not the
    # end of the song page; select the actual body before generic stop rules.
    if any(line.lower() == "praisecharts" for line in lines):
        for line in lines:
            heading = re.fullmatch(r"(.+?) Chords PDF \((.+)\)", line, flags=re.I)
            if heading:
                inferred_title = inferred_title or heading.group(1).strip()
                inferred_artist = inferred_artist or heading.group(2).strip()
            original_key = re.fullmatch(r"Original Key\s+([A-G](?:#|b)?m?)", line, flags=re.I)
            if original_key:
                inferred_key = original_key.group(1)
        lyrics_start = next((
            index for index, line in enumerate(lines)
            if line.lower() == "lyrics"
            and any(_extract_worship_section_label(candidate)[0] for candidate in lines[index + 1:index + 4])
        ), -1)
        if lyrics_start >= 0:
            lyrics_end = next((
                index for index in range(lyrics_start + 1, len(lines))
                if lines[index].startswith("©") or lines[index].lower() in {
                    "other arrangements of this song", "featured in these lists", "videos", "all products"
                }
            ), len(lines))
            raw_text = "\n".join(lines[lyrics_start + 1:lyrics_end])
            lines = raw_text.splitlines()

    ug_heading = next((
        (index, match) for index, line in enumerate(lines)
        if (match := re.fullmatch(r"(.+?) Chords by (.+)", line, flags=re.I))
    ), None)
    if ug_heading and any("ultimate-guitar.com" in line.lower() for line in lines):
        heading_index, heading = ug_heading
        inferred_title = inferred_title or heading.group(1).strip()
        inferred_artist = inferred_artist or heading.group(2).strip()
        chart_start = next((
            index for index in range(heading_index + 1, len(lines))
            if re.match(r"^\[(?:intro|verse|chorus|bridge)\b", lines[index], flags=re.I)
        ), -1)
        if chart_start >= 0:
            chart_end = next((
                index for index in range(chart_start, len(lines))
                if re.match(r"^(?:Last update:|Rating$|Related tabs$|More Versions$)", lines[index], flags=re.I)
            ), len(lines))
            # Remove chord rows before fragment repair: these are complete
            # lyric rows, not words split around inline chord anchors.
            lines = _prepare_worship_validation_source("\n".join(lines[chart_start:chart_end])).splitlines()
            if lines and lines[-1] == "X":
                lines.pop()
            raw_text = "\n".join(lines)

    if worship_initiative_page:
        ccli_index = next(
            (index for index, line in enumerate(lines) if re.match(r"^CCLI\s*:\s*\d+", line, flags=re.I)),
            -1,
        )
        if ccli_index > 0:
            title_index = next((index for index in range(ccli_index - 1, -1, -1) if lines[index]), -1)
            if title_index >= 0 and not inferred_title:
                inferred_title = lines[title_index]
            if inferred_title and not inferred_artist:
                first_title_index = next(
                    (index for index in range(0, title_index) if lines[index] == inferred_title),
                    -1,
                )
                if first_title_index > 0:
                    inferred_artist = next(
                        (lines[index] for index in range(first_title_index - 1, -1, -1) if lines[index]),
                        "",
                    )

    for idx, line in enumerate(lines):
        key_match = re.match(r"^original\s+key\s*:?\s*([A-G](?:#|b)?)?\s*$", line, flags=re.I)
        if not key_match:
            continue
        inferred_key = str(key_match.group(1) or "").strip()
        if not inferred_key:
            inferred_key = next(
                (candidate for candidate in lines[idx + 1:idx + 4] if re.fullmatch(r"[A-G](?:#|b)?", candidate)),
                "",
            )
        break

    # Worship Together's copied page text places the canonical title directly
    # above its download link, with a prior title/artist pair near the top.
    download_idx = next(
        (idx for idx, line in enumerate(lines) if line.lower().startswith("free ") and "download" in line.lower()),
        -1,
    )
    canonical_title_idx = next(
        (idx for idx in range(download_idx - 1, -1, -1) if lines[idx].strip()),
        -1,
    ) if download_idx > 0 else -1
    if download_idx > 0 and not inferred_title:
        inferred_title = lines[canonical_title_idx].strip() if canonical_title_idx >= 0 else ""
    if download_idx > 1 and inferred_title and not inferred_artist:
        prior_title_idx = next(
            (idx for idx in range(canonical_title_idx - 1, -1, -1) if lines[idx].strip() == inferred_title),
            -1,
        )
        if prior_title_idx >= 0:
            inferred_artist = next(
                (line.strip() for line in lines[prior_title_idx + 1:canonical_title_idx] if line.strip()),
                "",
            )

    for line in lines:
        if not inferred_title:
            match = re.match(r'^"(.+?)"\s+lyrics$', line, flags=re.I)
            if match:
                inferred_title = match.group(1).strip()
        if not inferred_artist:
            match = re.match(r"^(.+?)\s+Lyrics$", line)
            if match and not line.startswith('"') and "AZLyrics" not in line:
                inferred_artist = match.group(1).strip()

    start_idx = 0
    if inferred_title:
        quoted_title = f'"{inferred_title}"'.lower()
        for idx, line in enumerate(lines):
            if line.lower() == quoted_title:
                start_idx = idx + 1
                break
        else:
            for idx, line in enumerate(lines):
                if line.lower() == f'{quoted_title} lyrics':
                    start_idx = idx + 1
                    break

    cleaned: list[str] = []
    blank_pending = False
    for line in lines[start_idx:]:
        if not line:
            blank_pending = bool(cleaned)
            continue
        lowered = line.lower()
        if lowered in _LYRICS_SITE_STOP_LINES or lowered.startswith("you may also like") or lowered.startswith("writer(s):"):
            break
        if _is_lyrics_site_boilerplate_line(line):
            continue
        if blank_pending and cleaned and cleaned[-1] != "":
            cleaned.append("")
        cleaned.append(line)
        blank_pending = False

    while cleaned and cleaned[-1] == "":
        cleaned.pop()

    chart_cleanup = clean_pasted_chord_chart(raw_text)
    chart_text = str(chart_cleanup.get("chart") or "")
    if chart_cleanup.get("changed") and chart_has_chords(chart_text):
        cleaned_chart = _prepare_worship_validation_source(chart_text)
        if cleaned_chart:
            cleaned = cleaned_chart.splitlines()
        chart_metadata = chart_cleanup.get("metadata")
        if isinstance(chart_metadata, dict):
            inferred_key = inferred_key or str(chart_metadata.get("key") or "")

    return {
        "title": inferred_title,
        "artist": inferred_artist,
        "key": inferred_key,
        "lyrics": "\n".join(cleaned).strip(),
    }


def _split_clean_lyric_blocks(lyrics_text: str) -> list[list[str]]:
    blocks: list[list[str]] = []
    current: list[str] = []
    for raw_line in str(lyrics_text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        line = raw_line.strip()
        if not line:
            if current:
                blocks.append(current)
                current = []
            continue
        if _is_lyrics_site_boilerplate_line(line):
            continue
        current.append(line)
    if current:
        blocks.append(current)
    return blocks


def _lyric_block_similarity(left: list[str], right: list[str]) -> float:
    left_set = {str(line or "").strip().lower() for line in left if str(line or "").strip()}
    right_set = {str(line or "").strip().lower() for line in right if str(line or "").strip()}
    if not left_set or not right_set:
        return 0.0
    return len(left_set & right_set) / max(len(left_set), len(right_set))


def _find_repeated_lyric_sequence(lines: list[str], min_len: int = 4, max_len: int = 10) -> tuple[int, int]:
    normalized = [str(line or "").strip().lower() for line in lines]
    max_len = min(max_len, len(normalized) // 2)
    for length in range(max_len, min_len - 1, -1):
        seen: dict[tuple[str, ...], int] = {}
        for idx in range(0, len(normalized) - length + 1):
            key = tuple(normalized[idx:idx + length])
            if key in seen and idx - seen[key] >= length:
                return seen[key], length
            seen.setdefault(key, idx)
    return -1, 0


def _lyric_line_equalish(left: str, right: str) -> bool:
    left_norm = re.sub(r"[^a-z0-9]+", " ", str(left or "").lower()).strip()
    right_norm = re.sub(r"[^a-z0-9]+", " ", str(right or "").lower()).strip()
    return bool(left_norm and right_norm and left_norm == right_norm)


def _extract_worship_section_label(line: str) -> tuple[str, bool]:
    text = str(line or "").strip()
    if not text:
        return "", False
    annotated = re.match(r"^(\[(?:verse|chorus|bridge|pre[- ]?chorus|intro|outro|tag)(?:\s*\d+)?\])\s+.+$", text, flags=re.I)
    if annotated:
        text = annotated.group(1)
    text = re.sub(r"\s*\(\s*\d+\s*x\s*\)\s*$", "", text, flags=re.I).strip()
    unwrapped = re.sub(r"^[\[(]\s*|\s*[\])]$", "", text).strip()
    special = re.match(
        r"^(last\s+bridge|final\s+chorus|alt(?:ernate)?\s+chorus|turn|turnaround|interlude|instrumental|channel(?:\s*\d+)?|vamp)\s*(:?)$",
        unwrapped,
        flags=re.I,
    )
    if special:
        raw_special = special.group(1).lower()
        if raw_special == "last bridge":
            label = "bridge"
        elif raw_special == "final chorus":
            label = "chorus"
        elif raw_special.startswith("alt"):
            label = "chorus2"
        elif raw_special.startswith("channel"):
            label = "intro"
        else:
            label = "intro"
        return label, bool(special.group(2))
    match = re.match(
        r"^\s*[\[(]?\s*((?:verse|v|chorus|ch|bridge|pre[-\s]?chorus|tag|intro|outro|ending|refrain)(?:\s*\d+)?)\s*(:?)\s*[\])]?\s*$",
        text,
        flags=re.I,
    )
    if not match:
        return "", False
    raw_label = match.group(1).strip()
    has_colon = bool(match.group(2))
    # A bare V/Ch is common page or chord-notation noise. Accept shorthand only
    # when it is explicit via brackets, a number, or a trailing colon.
    if raw_label.lower() in {"v", "ch"} and not has_colon:
        bracketed = text.startswith(("[", "(")) and text.endswith(("]", ")"))
        if not bracketed:
            return "", False
    return _canonical_part_key(raw_label), has_colon


def _worship_section_header_repeat_count(line: str) -> int:
    match = re.search(r"\(\s*(\d+)\s*x\s*\)\s*$", str(line or "").strip(), flags=re.I)
    return min(max(int(match.group(1)), 1), 12) if match else 1


def _worship_inline_repeat(line: str) -> tuple[str, int]:
    """Return a lyric line without its trailing performance-repeat cue."""
    match = re.match(r"^(.*?)\s*\(\s*(\d+)\s*x\s*\)\s*$", str(line or "").strip(), flags=re.I)
    if not match:
        return str(line or "").strip(), 1
    return match.group(1).rstrip(), min(max(int(match.group(2)), 1), 12)


def _worship_repeat_instruction(line: str) -> tuple[str, int]:
    text = re.sub(r"^[\[(]\s*|\s*[\])]$", "", str(line or "").strip()).strip()
    match = re.match(
        r"^repeat\s+(verse|chorus|bridge|pre[-\s]?chorus|tag)(?:\s*\d+)?(?:\s+(\d+)\s*x)?$",
        text,
        flags=re.I,
    )
    if not match:
        return "", 0
    return _canonical_part_key(match.group(1)), min(max(int(match.group(2) or 1), 1), 12)


def _parse_refrain_marker_worship_lyrics(
    lyrics_text: str,
    title: str = "",
    artist: str = "",
    version: str = "",
    key: str = "",
) -> dict | None:
    cleaned = _clean_lyrics_site_paste(lyrics_text, title, artist)
    lyric_body = cleaned.get("lyrics") or str(lyrics_text or "").strip()
    raw_lines = [
        raw_line.strip()
        for raw_line in lyric_body.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    ]
    lines = [line for line in raw_lines if line and not _is_lyrics_site_boilerplate_line(line)]
    marker_indexes: list[int] = []
    for idx, line in enumerate(lines):
        label, _has_colon = _extract_worship_section_label(line)
        if label == "chorus" and re.search(r"refrain", line, flags=re.I):
            marker_indexes.append(idx)

    if not marker_indexes or marker_indexes[0] <= 0:
        return None

    first_marker = marker_indexes[0]
    first_verse = lines[:first_marker]
    next_marker = marker_indexes[1] if len(marker_indexes) > 1 else len(lines)
    after_first_marker = lines[first_marker + 1:next_marker]
    if len(first_verse) < 2 or not after_first_marker:
        return None

    if len(marker_indexes) > 1 and len(after_first_marker) > len(first_verse):
        chorus_len = len(after_first_marker) - len(first_verse)
    else:
        chorus_len = len(after_first_marker)
    if chorus_len <= 0:
        return None

    chorus_lines = after_first_marker[:chorus_len]
    parts: dict[str, list[str]] = {"verse1": first_verse, "chorus": chorus_lines}
    arrangement: list[str] = ["verse1", "chorus"]
    verse_count = 2

    first_following_verse = after_first_marker[chorus_len:]
    if first_following_verse:
        part_name = f"verse{verse_count}"
        parts[part_name] = first_following_verse
        arrangement.append(part_name)
        verse_count += 1

    for marker_idx, next_idx in zip(marker_indexes[1:], marker_indexes[2:] + [len(lines)]):
        arrangement.append("chorus")
        following_verse = lines[marker_idx + 1:next_idx]
        if following_verse:
            part_name = f"verse{verse_count}"
            parts[part_name] = following_verse
            arrangement.append(part_name)
            verse_count += 1

    if len(parts) < 3 or arrangement.count("chorus") < 2:
        return None

    parsed_title = cleaned.get("title") or str(title or "").strip() or "Untitled Song"
    return {
        "id": re.sub(r"[^a-z0-9]+", "-", parsed_title.lower()).strip("-") or "untitled-song",
        "title": parsed_title,
        "artist": cleaned.get("artist") or str(artist or "").strip(),
        "version": str(version or "").strip(),
        "key": str(key or "").strip(),
        "type": "song",
        "parts": parts,
        "arrangement": arrangement,
    }


def _parse_continuous_worship_lyrics(
    lines: list[str],
    title: str = "",
    artist: str = "",
    version: str = "",
    key: str = "",
) -> dict | None:
    lines = [str(line or "").strip() for line in lines if str(line or "").strip()]
    if len(lines) < 16:
        return None
    chorus_start, chorus_len = _find_repeated_lyric_sequence(lines)
    if chorus_start < 0 or chorus_len < 4:
        return None

    chorus_lines = lines[chorus_start:chorus_start + chorus_len]
    parts: dict[str, list[str]] = {"chorus": chorus_lines}
    arrangement: list[str] = []
    verse_count = 1
    chorus_count = 0

    def is_chorus_at(index: int) -> bool:
        window = lines[index:index + chorus_len]
        if len(window) < max(4, chorus_len - 1):
            return False
        if not _lyric_line_equalish(window[0], chorus_lines[0]):
            return False
        return _lyric_block_similarity(window, chorus_lines) >= 0.6

    def add_block(block: list[str], followed_by_chorus: bool) -> None:
        nonlocal verse_count, chorus_count
        if not block:
            return

        # Do not infer musical function from position alone. In particular, a
        # contrasting refrain after the last recurring chorus is often Chorus 2,
        # not a bridge. A short trailing phrase is commonly a tag. Matching the
        # cadence (last line) of the recurring chorus is useful evidence even
        # when an unlabelled lyrics site has removed all stanza boundaries.
        if chorus_count and not followed_by_chorus and len(block) >= 4:
            refrain = block
            tag: list[str] = []
            if len(block) in {5, 6, 7}:
                candidate = block[:4]
                if _lyric_line_equalish(candidate[-1], chorus_lines[-1]):
                    refrain, tag = candidate, block[4:]
            if _lyric_line_equalish(refrain[-1], chorus_lines[-1]):
                parts["chorus2"] = refrain
                arrangement.append("chorus2")
                if tag:
                    parts["tag"] = tag
                    arrangement.append("tag")
                return

        if chorus_count >= 2 and not followed_by_chorus:
            parts["bridge"] = block
            arrangement.append("bridge")
            return

        # A long contrasting passage between later choruses is stronger bridge
        # evidence than position by itself; normal 4-8 line passages remain
        # verses (as in songs whose third verse follows the second chorus).
        if chorus_count >= 2 and followed_by_chorus and len(block) > 8:
            parts["bridge"] = block
            arrangement.append("bridge")
            return

        # A verse is not synonymous with four lyric lines. Preserve coherent
        # passages of up to eight lines; only chunk unusually long runs where we
        # have no better structural signal.
        for start in range(0, len(block), 8):
            chunk = block[start:start + 8]
            if not chunk:
                continue
            part_name = f"verse{verse_count}"
            verse_count += 1
            parts[part_name] = chunk
            arrangement.append(part_name)

    idx = 0
    while idx < len(lines):
        if is_chorus_at(idx):
            arrangement.append("chorus")
            chorus_count += 1
            idx += chorus_len
            continue
        next_chorus = -1
        for candidate in range(idx + 1, len(lines)):
            if is_chorus_at(candidate):
                next_chorus = candidate
                break
        end = next_chorus if next_chorus >= 0 else len(lines)
        add_block(lines[idx:end], next_chorus >= 0)
        idx = end

    if chorus_count < 2 or len(parts) < 3:
        return None
    return {
        "id": re.sub(r"[^a-z0-9]+", "-", str(title or "Untitled Song").lower()).strip("-") or "untitled-song",
        "title": str(title or "Untitled Song").strip() or "Untitled Song",
        "artist": str(artist or "").strip(),
        "version": str(version or "").strip(),
        "key": str(key or "").strip(),
        "type": "song",
        "parts": parts,
        "arrangement": arrangement,
    }


def _parse_labeled_worship_lyrics(lyrics_text: str, title: str = "", artist: str = "", version: str = "", key: str = "") -> dict | None:
    cleaned = _clean_lyrics_site_paste(lyrics_text, title, artist)
    lyric_body = cleaned.get("lyrics") or str(lyrics_text or "").strip()
    # Flattened web charts may contain entire verses, inline chords and
    # headings on one row. Labels elsewhere do not make that text safe for
    # deterministic parsing; let the model recover the missing boundaries.
    if any(len(line.strip()) > 250 for line in lyric_body.splitlines()):
        return None
    raw_sections: list[tuple[str, list[str] | None]] = []
    current_label = ""
    current_lines: list[str] = []
    current_repeat_count = 1

    def flush_current():
        nonlocal current_label, current_lines, current_repeat_count
        if current_label and current_lines:
            inline_repeat_index = -1
            inline_repeat_count = 1
            repeated_lines = list(current_lines)
            for index, raw_line in enumerate(current_lines):
                cleaned_line, repeat_count = _worship_inline_repeat(raw_line)
                if repeat_count > 1:
                    inline_repeat_index = index
                    inline_repeat_count = repeat_count
                    repeated_lines = [*current_lines[:index], cleaned_line]
                    break
            if inline_repeat_index >= 0:
                total_repeats = inline_repeat_count * current_repeat_count
                raw_sections.append((current_label, repeated_lines))
                raw_sections.extend((current_label, None) for _ in range(total_repeats - 1))
                trailing_lines = current_lines[inline_repeat_index + 1:]
                if trailing_lines:
                    trailing_label = "tag" if _canonical_part_key(current_label) == "bridge" else current_label
                    raw_sections.append((trailing_label, trailing_lines))
            else:
                raw_sections.append((current_label, current_lines))
                raw_sections.extend((current_label, None) for _ in range(current_repeat_count - 1))
        current_label = ""
        current_lines = []
        current_repeat_count = 1

    # Rendered chord pages often split a single lyric line around each inline
    # chord ("cre" / A / "ation"). Reassemble those visual-line fragments
    # before interpreting the explicit Verse/Chorus/Bridge labels.
    repaired_lines: list[str] = []
    pending_fragment = ""
    chord_between = False

    def join_fragment(left: str, right: str) -> str:
        left = left.rstrip()
        right = right.lstrip()
        if not left:
            return right
        left_word = re.search(r"([A-Za-z’']+)$", left)
        right_word = re.match(r"([A-Za-z’']+)", right)
        if not left_word or not right_word:
            return f"{left} {right}".strip()
        left_token, right_token = left_word.group(1), right_word.group(1)
        standalone = {"a", "an", "and", "as", "at", "be", "by", "for", "from", "he", "his", "i", "in", "is", "it", "me", "my", "of", "on", "or", "our", "the", "to", "we", "with", "you", "your"}
        # Short words are not evidence of a split syllable ("ran / away",
        # "But / joy", "make / all"). Join only recognizable suffixes.
        concatenate = (
            right_token.lower() in {"s", "tion", "ation", "tures", "ing", "ness", "ther"}
            and left_token.lower() not in standalone
        ) or (
            (left_token + right_token).lower() in {
                "articulate", "one", "eminence", "magnified", "arise", "melody", "hosanna", "highest", "into"
            }
        )
        separator = "" if concatenate else " "
        return f"{left}{separator}{right}"

    def flush_fragment() -> None:
        nonlocal pending_fragment, chord_between
        if pending_fragment:
            repaired_lines.append(pending_fragment)
        pending_fragment = ""
        chord_between = False

    for raw_line in lyric_body.splitlines():
        candidate = raw_line.strip()
        if not candidate:
            continue
        repeat_label, _repeat_count = _worship_repeat_instruction(candidate)
        section_label, _has_colon = _extract_worship_section_label(candidate)
        if repeat_label or section_label:
            flush_fragment()
            repaired_lines.append(candidate)
            continue
        lowercase_fragment = bool(chord_between and re.fullmatch(r"[a-z]{1,3}", candidate))
        if _is_chord_only_worship_line(candidate) and not lowercase_fragment:
            if pending_fragment:
                chord_between = True
            continue
        if _is_worship_non_lyric_instruction_line(candidate) and not lowercase_fragment:
            flush_fragment()
            repaired_lines.append(candidate)
            continue
        if not pending_fragment:
            pending_fragment = candidate
        elif chord_between:
            if candidate[:1].isupper() and not _line_continues_to_next(pending_fragment):
                flush_fragment()
                pending_fragment = candidate
            else:
                pending_fragment = join_fragment(pending_fragment, candidate)
            chord_between = False
        else:
            flush_fragment()
            pending_fragment = candidate
    flush_fragment()

    for raw_line in repaired_lines:
        line = raw_line.strip()
        if not line:
            continue
        repeat_label, repeat_count = _worship_repeat_instruction(line)
        if repeat_label:
            flush_current()
            raw_sections.extend((repeat_label, None) for _ in range(repeat_count))
            continue
        previous_repeat = re.match(r"^\(?repeat\s+x?(\d+)x?\b", line, flags=re.I)
        if previous_repeat and current_label and current_lines:
            current_repeat_count = min(max(int(previous_repeat.group(1)), 1), 12)
            continue
        section_label, _has_colon = _extract_worship_section_label(line)
        if section_label:
            flush_current()
            current_label = section_label
            current_repeat_count = _worship_section_header_repeat_count(line)
            continue
        if not current_label:
            continue
        if _is_chord_only_worship_line(line) or _is_worship_non_lyric_instruction_line(line):
            continue
        current_lines.append(_clean_worship_syllable_marks(line))
    flush_current()

    if not raw_sections:
        return None

    # A final heading may print the established chorus twice and add a short
    # ending. Preserve those occurrences using the existing part plus a tag.
    expanded_sections = []
    prior_sections = {}
    for label, lines in raw_sections:
        prior = prior_sections.get(label)
        if prior and lines and len(lines) >= 2 * len(prior):
            remaining = list(lines)
            count = 0
            while remaining[:len(prior)] == prior:
                count += 1
                remaining = remaining[len(prior):]
            if count >= 2 and len(remaining) <= 2:
                expanded_sections.extend((label, list(prior)) for _ in range(count))
                if remaining:
                    expanded_sections.append(("tag", remaining))
                continue
        expanded_sections.append((label, lines))
        if lines:
            prior_sections[label] = lines
    raw_sections = expanded_sections

    parts: dict[str, list[str]] = {}
    arrangement: list[str] = []
    used_counts: dict[str, int] = {}
    content_to_part: dict[str, str] = {}
    latest_part_for_label: dict[str, str] = {}
    for raw_label, lines in raw_sections:
        base_key = _canonical_part_key(raw_label)
        if not base_key:
            base_key = "verse"
        if lines is None:
            repeated_part = latest_part_for_label.get(base_key)
            if repeated_part:
                arrangement.append(repeated_part)
            continue
        content_key = "\n".join(lines).lower()
        if content_key in content_to_part:
            part_name = content_to_part[content_key]
        else:
            used_counts[base_key] = used_counts.get(base_key, 0) + 1
            part_name = base_key if used_counts[base_key] == 1 else f"{base_key}{used_counts[base_key]}"
            parts[part_name] = lines
            content_to_part[content_key] = part_name
        latest_part_for_label[base_key] = part_name
        arrangement.append(part_name)

    if not parts or not arrangement:
        return None

    parsed_title = cleaned.get("title") or str(title or "").strip() or "Untitled Song"
    return {
        "id": re.sub(r"[^a-z0-9]+", "-", parsed_title.lower()).strip("-") or "untitled-song",
        "title": parsed_title,
        "artist": cleaned.get("artist") or str(artist or "").strip(),
        "version": str(version or "").strip(),
        "key": str(key or "").strip(),
        "type": "song",
        "parts": parts,
        "arrangement": arrangement,
    }


def _is_chord_only_worship_line(line: str) -> bool:
    """Return true for a line made only of common chord symbols and separators."""
    text = str(line or "").strip()
    if not text or len(text) > 160:
        return False
    tokens = [token for token in re.split(r"\s+", text) if token]
    if tokens and re.fullmatch(r"(?:x\d+|\d+x)", tokens[-1], flags=re.I):
        tokens = tokens[:-1]
    if not tokens:
        return False
    chord = re.compile(
        r"^[\[(]?[A-G](?:#|b)?(?:m|maj|min|dim|aug|sus|add)?\d*(?:/[A-G](?:#|b)?)?[\])]?[,:|.-]*$",
        flags=re.I,
    )
    return all(chord.match(token) or re.fullmatch(r"[|:/x-]+", token, flags=re.I) for token in tokens)


def _is_worship_non_lyric_instruction_line(line: str) -> bool:
    text = str(line or "").strip()
    if not text:
        return True
    if _is_chord_only_worship_line(text):
        return True
    if _worship_repeat_instruction(text)[0] or _extract_worship_section_label(text)[0]:
        return True
    if re.match(
        r"^(?:original\s+key|recommended\s+keys?|key|tempo|bpm|capo|tuning|difficulty|author|writers?|ccli|scripture\s+reference)\s*:",
        text,
        flags=re.I,
    ):
        return True
    if re.match(r"^\(?(?:repeat\s+(?:x?\d|until)|slow\s*(?:&|and)\s*quiet|large build after)\b", text, flags=re.I):
        return True
    # Bar-only chord progressions copied from rendered chord charts.
    compact = re.sub(r"\s+", "", text)
    if "|" in compact and re.fullmatch(r"[|:/()A-Ga-g#b0-9mM+sudijx.-]+", compact):
        return True
    return False


def _prepare_worship_validation_source(raw_text: str) -> str:
    lines = []
    for raw_line in str(raw_text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n"):
        line = raw_line.strip()
        if _is_chord_only_worship_line(line):
            continue
        # ChordPro and some exported chord sheets place chords inline with the
        # lyric. Remove only bracket tokens that are unambiguously chords; keep
        # section labels such as [Verse 1] intact.
        if not _extract_worship_section_label(line)[0]:
            raw_line = re.sub(
                r"\[(?:[A-G](?:#|b)?(?:m|maj|min|dim|aug|sus|add)?\d*(?:/[A-G](?:#|b)?)?|N\.C\.)\]",
                "",
                raw_line,
                flags=re.I,
            )
        lines.append(re.sub(r"[ \t]+", " ", raw_line).strip())
    return "\n".join(lines).strip()


def _worship_validation_line(line: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", str(line or "").lower()).strip()


def _worship_validation_part_key(part_name: str) -> str:
    canonical = _canonical_part_key(part_name)
    shorthand = re.fullmatch(r"(v|c|b)(\d+)", canonical)
    if shorthand:
        base = {"v": "verse", "c": "chorus", "b": "bridge"}[shorthand.group(1)]
        number = shorthand.group(2)
        return _worship_validation_part_key(f"{base}{number}")
    return {
        "v": "verse1",
        "c": "chorus",
        "b": "bridge",
        "verse": "verse1",
        "chorus1": "chorus",
        "bridge1": "bridge",
        "tag1": "tag",
    }.get(canonical, canonical)


def _worship_structure_fingerprint(song: dict) -> str:
    normalized = normalize_worship_song(song)
    if normalized.get("type") == _WORSHIP_PRESENTATION_TYPE:
        structure = {
            "slides": [
                {"id": slide.get("id"), "hidden": bool(slide.get("hidden"))}
                for slide in normalized.get("presentation_slides", [])
            ],
            "highlights": [
                {"text": point.get("text"), "enabled": bool(point.get("enabled"))}
                for point in normalized.get("highlight_suggestions", [])
            ],
            "highlight_position": normalized.get("highlight_position"),
        }
    else:
        structure = {"parts": normalized.get("parts", {}), "arrangement": normalized.get("arrangement", [])}
    payload = json.dumps(
        structure,
        sort_keys=True,
        ensure_ascii=False,
        separators=(",", ":"),
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]


def _stale_worship_validation(validation: dict, summary: str) -> dict:
    """Retain provenance, but discard obsolete findings and repair notes."""
    validation = validation if isinstance(validation, dict) else {}
    return {
        key: validation[key]
        for key in ("checked_at", "source_url", "source_fingerprint")
        if validation.get(key)
    } | {"status": "stale", "summary": summary}


def _extract_worship_reference_arrangement(text: str) -> list[str]:
    """Read explicit order lines, or fall back to section headers in source order."""
    aliases = {"v": "verse", "c": "chorus", "b": "bridge", "pc": "pre_chorus", "t": "tag"}

    def token_key(token: str) -> str:
        compact = re.sub(r"[^a-z0-9]+", "", token.lower())
        match = re.fullmatch(r"(verse|chorus|bridge|prechorus|tag|v|c|b|pc|t)(\d*)", compact)
        if not match:
            return ""
        base = aliases.get(match.group(1), match.group(1)).replace("prechorus", "pre_chorus")
        number = match.group(2)
        return _worship_validation_part_key(f"{base}{number}")

    headers: list[str] = []
    for raw_line in str(text or "").splitlines():
        line = raw_line.strip()
        order_match = re.match(r"^(?:order|arrangement|structure)\s*:\s*(.+)$", line, flags=re.I)
        if order_match:
            keys = [token_key(token) for token in re.split(r"[\s,>→|/-]+", order_match.group(1))]
            keys = [key for key in keys if key]
            if keys:
                return keys
        label, _ = _extract_worship_section_label(line)
        if label:
            headers.append(_worship_validation_part_key(label))
    return headers


def validate_worship_song_against_source(
    song: dict,
    validation_text: str,
    validation_url: str = "",
) -> dict:
    """Compare saved lyrics with a labelled chord/lyric sheet without mutating them."""
    from difflib import SequenceMatcher

    normalized = normalize_worship_song(song)
    prepared = _prepare_worship_validation_source(validation_text)
    reference = _parse_labeled_worship_lyrics(
        prepared,
        normalized.get("title", ""),
        normalized.get("artist", ""),
        normalized.get("version", ""),
        normalized.get("key", ""),
    )
    checked_at = datetime.now(timezone.utc).isoformat()
    base = {
        "checked_at": checked_at,
        "source_url": str(validation_url or "").strip(),
        "source_fingerprint": hashlib.sha256(prepared.encode("utf-8")).hexdigest()[:16] if prepared else "",
        "issues": [],
        "reference_parts": [],
        "reference_arrangement": [],
        "song_fingerprint": _worship_structure_fingerprint(normalized),
    }
    if not reference:
        base.update({
            "status": "unable",
            "summary": "No section labels were found in the validation source.",
            "issues": [{
                "severity": "error",
                "code": "missing_labels",
                "message": "Paste a chord sheet containing labels such as Verse 1, Chorus, or Bridge.",
            }],
        })
        return base

    reference = normalize_worship_song(reference)
    reference_parts: dict[str, list[str]] = {}
    for raw_name, lines in reference.get("parts", {}).items():
        reference_parts[_worship_validation_part_key(raw_name)] = lines
    song_parts = normalized.get("parts", {})

    # Many hymn chord sheets print the same refrain at the end of every Verse
    # block instead of labelling a Chorus. Extract it before comparing stanza
    # boundaries so a 5-line saved verse is not compared against a 7-line chart
    # block. Exact wording still comes from the saved primary lyric source.
    embedded_chorus_parts: list[str] = []
    saved_chorus = song_parts.get("chorus", [])
    if saved_chorus:
        saved_chorus_text = " ".join(_worship_validation_line(line) for line in saved_chorus)
        for reference_name in list(reference_parts):
            if not re.match(r"^verse\d+$", reference_name):
                continue
            reference_lines = reference_parts[reference_name]
            if len(reference_lines) <= len(saved_chorus):
                continue
            suffix = reference_lines[-len(saved_chorus):]
            suffix_text = " ".join(_worship_validation_line(line) for line in suffix)
            if SequenceMatcher(None, saved_chorus_text, suffix_text).ratio() >= 0.78:
                reference_parts[reference_name] = reference_lines[:-len(saved_chorus)]
                embedded_chorus_parts.append(reference_name)
        if embedded_chorus_parts:
            reference_parts["chorus"] = list(saved_chorus)

    # Align hymn stanzas by content, not their displayed number. An abridged
    # chart's Verse 4 may correspond to the full hymn's saved Verse 5.
    saved_verse_names = []
    for candidate_name in normalized.get("arrangement", []):
        if re.match(r"^verse\d+$", candidate_name) and candidate_name not in saved_verse_names:
            saved_verse_names.append(candidate_name)
    for candidate_name in song_parts:
        if re.match(r"^verse\d+$", candidate_name) and candidate_name not in saved_verse_names:
            saved_verse_names.append(candidate_name)
    reference_verse_names = [name for name in reference_parts if re.match(r"^verse\d+$", name)]
    verse_alignment: dict[str, dict] = {}
    unused_saved_verses = set(saved_verse_names)
    for reference_name in reference_verse_names:
        reference_text = " ".join(_worship_validation_line(line) for line in reference_parts[reference_name])
        best_saved_name = ""
        best_match = 0.0
        for saved_name in saved_verse_names:
            if saved_name not in unused_saved_verses:
                continue
            saved_text = " ".join(_worship_validation_line(line) for line in song_parts[saved_name])
            match_score = SequenceMatcher(None, saved_text, reference_text).ratio()
            if match_score > best_match:
                best_match = match_score
                best_saved_name = saved_name
        if best_saved_name and best_match >= 0.35:
            verse_alignment[reference_name] = {
                "saved_part": best_saved_name,
                "match_percent": round(best_match * 100),
            }
            unused_saved_verses.discard(best_saved_name)

    parsed_arrangement = [
        _worship_validation_part_key(part_name)
        for part_name in reference.get("arrangement", [])
    ]
    declared_arrangement = [
        part_name for part_name in _extract_worship_reference_arrangement(prepared)
        if part_name in reference_parts or part_name in normalized.get("parts", {})
    ]
    reference_arrangement = declared_arrangement or parsed_arrangement
    if embedded_chorus_parts:
        reference_arrangement = []
        for part_name in parsed_arrangement:
            reference_arrangement.append(part_name)
            if part_name in embedded_chorus_parts:
                reference_arrangement.append("chorus")
    issues: list[dict] = []
    scores: list[float] = []
    part_comparisons: list[dict] = []
    structure_proposal: dict[str, list[str]] = {}
    # Firestore map order is not musical order. Build immutable primary units
    # from first occurrence in the saved arrangement, then append any orphaned
    # parts. Repair may combine/rename units, but never split or reorder them.
    ordered_primary_names: list[str] = []
    for primary_name in normalized.get("arrangement", []):
        if primary_name in song_parts and primary_name not in ordered_primary_names:
            ordered_primary_names.append(primary_name)
    for primary_name in song_parts:
        if primary_name not in ordered_primary_names:
            ordered_primary_names.append(primary_name)
    primary_flat = [line for name in ordered_primary_names for line in song_parts[name]]
    unused_primary_names = set(ordered_primary_names)
    for part_name, reference_lines in reference_parts.items():
        aligned_saved_name = verse_alignment.get(part_name, {}).get("saved_part", part_name)
        if aligned_saved_name not in song_parts:
            issues.append({
                "severity": "error",
                "code": "missing_part",
                "part": part_name,
                "message": f"The chord sheet contains {_worship_part_label(part_name)}, but the song does not.",
            })
        saved_lines = song_parts.get(aligned_saved_name, [])
        primary_text = " ".join(_worship_validation_line(line) for line in saved_lines)
        reference_text = " ".join(_worship_validation_line(line) for line in reference_lines)
        score = SequenceMatcher(None, primary_text, reference_text).ratio()
        if saved_lines:
            scores.append(score)
        line_rows = []
        for index in range(max(len(saved_lines), len(reference_lines))):
            primary_line = saved_lines[index] if index < len(saved_lines) else ""
            reference_line = reference_lines[index] if index < len(reference_lines) else ""
            primary_normalized = _worship_validation_line(primary_line)
            reference_normalized = _worship_validation_line(reference_line)
            if primary_line == reference_line:
                line_status = "match"
            elif primary_normalized == reference_normalized and primary_normalized:
                line_status = "formatting"
            elif primary_line and reference_line:
                line_status = "different"
            elif reference_line:
                line_status = "missing"
            else:
                line_status = "extra"
            line_rows.append({
                "primary": primary_line,
                "reference": reference_line,
                "status": line_status,
            })
        part_comparisons.append({
            "part": part_name,
            "label": _worship_part_label(part_name),
            "saved_part": aligned_saved_name,
            "saved_label": _worship_part_label(aligned_saved_name),
            "match_percent": round(score * 100),
            "lines": line_rows,
        })
        mapping_note = (
            f" (matched to saved {_worship_part_label(aligned_saved_name)})"
            if aligned_saved_name != part_name else ""
        )
        if saved_lines and score < 0.78:
            issues.append({
                "severity": "error",
                "code": "lyric_mismatch",
                "part": part_name,
                "message": f"Chord-sheet {_worship_part_label(part_name)}{mapping_note} has substantial wording differences ({round(score * 100)}% match).",
            })
        elif saved_lines and score < 0.94:
            issues.append({
                "severity": "warning",
                "code": "lyric_difference",
                "part": part_name,
                "message": f"Chord-sheet {_worship_part_label(part_name)}{mapping_note} has minor wording differences ({round(score * 100)}% match).",
            })

        # Find the best contiguous group of WHOLE primary parts matching this
        # reference section. Whole-part matching prevents corruption such as a
        # one-line chorus2 carved out of a four-line bridge.
        best_window: list[str] = []
        best_names: list[str] = []
        best_score = 0.0
        best_quality = (0.0, 0.0, -999)
        target_len = len(reference_lines)
        for unit_count in range(1, min(4, len(ordered_primary_names)) + 1):
            for start in range(0, len(ordered_primary_names) - unit_count + 1):
                candidate_names = ordered_primary_names[start:start + unit_count]
                if not set(candidate_names) <= unused_primary_names:
                    continue
                candidate = [line for name in candidate_names for line in song_parts[name]]
                candidate_text = " ".join(_worship_validation_line(line) for line in candidate)
                text_score = SequenceMatcher(None, candidate_text, reference_text).ratio()
                reference_line_set = {_worship_validation_line(line) for line in reference_lines}
                candidate_norms = [_worship_validation_line(line) for line in candidate]
                contained_score = (
                    sum(line in reference_line_set for line in candidate_norms if line)
                    / max(sum(bool(line) for line in candidate_norms), 1)
                )
                candidate_score = max(text_score, contained_score)
                candidate_line_set = set(candidate_norms)
                reference_coverage = (
                    sum(line in candidate_line_set for line in reference_line_set if line)
                    / max(sum(bool(line) for line in reference_line_set), 1)
                )
                quality = (candidate_score, reference_coverage, -abs(len(candidate) - target_len))
                if quality > best_quality:
                    best_quality = quality
                    best_score = candidate_score
                    best_window = candidate
                    best_names = candidate_names
        if best_window and best_score >= 0.72:
            structure_proposal[part_name] = best_window
            unused_primary_names -= set(best_names)

    # A proposed repair must never discard primary-source lyrics. Preserve any
    # unmatched saved lines as their existing part (or a numbered variant when
    # that name is now occupied by a regrouped part).
    preserved_unmatched: list[str] = []
    def available_preserved_name(original_name: str) -> str:
        if original_name not in structure_proposal:
            return original_name
        match = re.match(r"^(verse|chorus|bridge|tag|pre_chorus)", original_name)
        base_name = match.group(1) if match else original_name
        if base_name in {"chorus", "bridge", "tag", "pre_chorus"} and base_name not in structure_proposal:
            return base_name
        number = 2 if base_name != "verse" else 1
        while True:
            candidate = f"{base_name}{number}"
            if candidate not in structure_proposal:
                return candidate
            number += 1

    for original_name in ordered_primary_names:
        if original_name not in unused_primary_names:
            continue
        target_name = available_preserved_name(original_name)
        structure_proposal[target_name] = list(song_parts[original_name])
        preserved_unmatched.append(target_name)
        unused_primary_names.discard(original_name)

    recognized_saved_parts = {
        alignment["saved_part"] for alignment in verse_alignment.values()
    } | {
        part_name for part_name in reference_parts if part_name in song_parts and not re.match(r"^verse\d+$", part_name)
    }
    for part_name in song_parts:
        if part_name not in recognized_saved_parts:
            issues.append({
                "severity": "warning",
                "code": "extra_part",
                "part": part_name,
                "message": f"{_worship_part_label(part_name)} is not identified in the chord sheet.",
            })

    primary_arrangement = normalized.get("arrangement", [])
    if reference_arrangement and primary_arrangement != reference_arrangement:
        issues.append({
            "severity": "error",
            "code": "arrangement_mismatch",
            "message": "The saved arrangement differs from the labelled order in the chord sheet.",
        })

    version_line = next(
        (line.strip() for line in prepared.splitlines() if re.match(r"^version\s*:", line.strip(), flags=re.I)),
        "",
    )
    reference_version = version_line.split(":", 1)[1].strip() if version_line else ""
    if not reference_version:
        heading_lines = []
        for line in prepared.splitlines()[:12]:
            if _extract_worship_section_label(line)[0]:
                break
            heading_lines.append(line)
        version_haystack = " ".join(heading_lines) + " " + str(validation_url or "")
        detected_descriptors = []
        for descriptor, pattern in (
            ("Live", r"\blive\b"),
            ("Acoustic", r"\bacoustic\b"),
            ("Radio Edit", r"\bradio[-_\s]+edit\b"),
            ("Kids", r"\bkids?\b"),
            ("Instrumental", r"\binstrumental\b"),
        ):
            if re.search(pattern, version_haystack, flags=re.I):
                detected_descriptors.append(descriptor)
        reference_version = ", ".join(detected_descriptors)
    if reference_version:
        saved_version = normalized.get("version", "")
        reference_terms = set(_worship_validation_line(reference_version).split())
        saved_terms = set(_worship_validation_line(saved_version).split())
        if not reference_terms <= saved_terms:
            issues.append({
                "severity": "warning",
                "code": "version_mismatch",
                "message": f"The chord sheet identifies version “{reference_version},” while this song is “{saved_version or 'unspecified'}.”",
            })

    aligned_verse_sequence = [
        verse_alignment[name]["saved_part"]
        for name in reference_verse_names
        if name in verse_alignment
    ]
    omitted_saved_verses = [name for name in saved_verse_names if name not in aligned_verse_sequence]
    is_abridged_version = bool(
        omitted_saved_verses
        and len(reference_verse_names) < len(saved_verse_names)
        and len(aligned_verse_sequence) == len(reference_verse_names)
        and all(
            verse_alignment[name]["match_percent"] >= 70
            for name in reference_verse_names
            if name in verse_alignment
        )
    )
    version_proposal: dict = {}
    if is_abridged_version:
        issues.append({
            "severity": "warning",
            "code": "abridged_version",
            "message": (
                f"This appears to be a {len(reference_verse_names)}-verse arrangement of a "
                f"{len(saved_verse_names)}-verse saved hymn. It omits "
                + ", ".join(_worship_part_label(name) for name in omitted_saved_verses)
                + "."
            ),
        })
        proposal_parts = {
            f"verse{index}": list(song_parts[saved_name])
            for index, saved_name in enumerate(aligned_verse_sequence, start=1)
        }
        if saved_chorus:
            proposal_parts["chorus"] = list(saved_chorus)
        proposal_arrangement: list[str] = []
        for index, _saved_name in enumerate(aligned_verse_sequence, start=1):
            proposal_arrangement.append(f"verse{index}")
            if saved_chorus and (embedded_chorus_parts or "chorus" in reference_arrangement):
                proposal_arrangement.append("chorus")

        def slide_count(parts: dict, arrangement: list[str]) -> int:
            return sum(len(chunk_lines(parts.get(name, []))) for name in arrangement)

        version_proposal = {
            "kind": "abridged_hymn",
            "recommended": True,
            "saved_verse_count": len(saved_verse_names),
            "reference_verse_count": len(reference_verse_names),
            "selected_saved_parts": aligned_verse_sequence,
            "omitted_saved_parts": omitted_saved_verses,
            "selections": [
                {
                    "saved_part": saved_name,
                    "saved_label": _worship_part_label(saved_name),
                    "new_label": _worship_part_label(f"verse{index}"),
                    "match_percent": verse_alignment[reference_verse_names[index - 1]]["match_percent"],
                    "preview": song_parts[saved_name][0] if song_parts[saved_name] else "",
                }
                for index, saved_name in enumerate(aligned_verse_sequence, start=1)
            ],
            "available_saved_verses": [
                {
                    "saved_part": saved_name,
                    "saved_label": _worship_part_label(saved_name),
                    "preview": song_parts[saved_name][0] if song_parts[saved_name] else "",
                    "selected": saved_name in aligned_verse_sequence,
                }
                for saved_name in saved_verse_names
            ],
            "parts": proposal_parts,
            "arrangement": proposal_arrangement,
            "current_slide_count": slide_count(song_parts, primary_arrangement),
            "proposed_slide_count": slide_count(proposal_parts, proposal_arrangement),
            "suggested_version": f"{len(reference_verse_names)}-verse chord-chart arrangement",
        }

    errors = sum(issue["severity"] == "error" for issue in issues)
    warnings = sum(issue["severity"] == "warning" for issue in issues)
    average_score = round((sum(scores) / len(scores)) * 100) if scores else 0
    status = "verified" if not errors and not warnings else ("needs_review" if errors else "review_recommended")
    if is_abridged_version:
        summary = (
            f"This validation source appears to use {len(reference_verse_names)} of the "
            f"{len(saved_verse_names)} saved hymn verses. Choose whether to create an abridged version."
        )
    elif status == "verified":
        summary = f"Verified against the labelled source ({average_score}% lyric match)."
    else:
        summary = f"Found {errors} blocking difference{'s' if errors != 1 else ''} and {warnings} warning{'s' if warnings != 1 else ''}."
    proposed_arrangement = [
        part_name for part_name in reference_arrangement if part_name in structure_proposal
    ]
    for part_name in preserved_unmatched:
        if part_name not in proposed_arrangement:
            proposed_arrangement.append(part_name)
    proposal_missing_reference = [
        part_name for part_name in reference_parts if part_name not in structure_proposal
    ]
    proposal_warnings = []
    if proposal_missing_reference:
        proposal_warnings.append(
            "Not imported from the chord sheet because matching primary lyrics were not found: "
            + ", ".join(_worship_part_label(name) for name in proposal_missing_reference)
            + "."
        )
    if preserved_unmatched:
        proposal_warnings.append(
            "Saved primary lyrics without a confident chord-sheet match will be preserved as: "
            + ", ".join(_worship_part_label(name) for name in preserved_unmatched)
            + "."
        )
    proposed_line_count = sum(len(lines) for lines in structure_proposal.values())
    proposal_applicable = (
        bool(structure_proposal)
        and proposed_line_count == len(primary_flat)
        and not is_abridged_version
    )

    base.update({
        "status": status,
        "summary": summary,
        "match_percent": average_score,
        "issues": issues,
        "reference_parts": list(reference_parts.keys()),
        "reference_arrangement": reference_arrangement,
        "coverage": {
            "lyrics": "verified" if scores and min(scores) >= 0.94 else ("conflict" if any(score < 0.78 for score in scores) else "partial"),
            "structure": "alternate_version" if is_abridged_version else ("verified" if set(song_parts) == set(reference_parts) else "conflict"),
            "arrangement": "verified" if primary_arrangement == reference_arrangement else "conflict",
        },
        "part_comparisons": part_comparisons,
        "structure_proposal": {
            "parts": structure_proposal,
            "arrangement": proposed_arrangement,
            "applicable": proposal_applicable,
            "safe": proposal_applicable
            and not proposal_missing_reference
            and not preserved_unmatched,
            "warnings": proposal_warnings,
        },
        "verse_alignment": verse_alignment,
        "version_proposal": version_proposal,
    })
    return base


def _fallback_parse_worship_lyrics(
    lyrics_text: str,
    title: str = "",
    artist: str = "",
    version: str = "",
    key: str = "",
) -> dict | None:
    refrain_markers = _parse_refrain_marker_worship_lyrics(lyrics_text, title, artist, version, key)
    if refrain_markers:
        return refrain_markers

    labeled = _parse_labeled_worship_lyrics(lyrics_text, title, artist, version, key)
    if labeled:
        return labeled

    cleaned = _clean_lyrics_site_paste(lyrics_text, title, artist)
    lyric_body = cleaned.get("lyrics") or str(lyrics_text or "").strip()
    blocks = _split_clean_lyric_blocks(lyric_body)
    if not blocks:
        return None
    if len(blocks) == 1 and len(blocks[0]) >= 16:
        continuous = _parse_continuous_worship_lyrics(
            blocks[0],
            cleaned.get("title") or title,
            cleaned.get("artist") or artist,
            version,
            key,
        )
        if continuous:
            return continuous
        chunked_parts = {
            f"verse{idx + 1}": blocks[0][start:start + 4]
            for idx, start in enumerate(range(0, len(blocks[0]), 4))
        }
        parsed_title = cleaned.get("title") or str(title or "").strip() or "Untitled Song"
        return {
            "id": re.sub(r"[^a-z0-9]+", "-", parsed_title.lower()).strip("-") or "untitled-song",
            "title": parsed_title,
            "artist": cleaned.get("artist") or str(artist or "").strip(),
            "version": str(version or "").strip(),
            "key": str(key or "").strip(),
            "type": "song",
            "parts": chunked_parts,
            "arrangement": list(chunked_parts.keys()),
        }

    # --- Pass 1: cluster near-duplicate blocks (similarity ≥ 0.65) ---
    # Canonical version of each cluster = the longest block seen so far for that cluster.
    canonicals: list[list[str]] = []
    block_cluster: list[int] = []
    for block in blocks:
        best_cidx, best_sim = -1, 0.0
        for cidx, canonical in enumerate(canonicals):
            sim = _lyric_block_similarity(block, canonical)
            if sim > best_sim:
                best_sim, best_cidx = sim, cidx
        if best_sim >= 0.65:
            block_cluster.append(best_cidx)
            if len(block) > len(canonicals[best_cidx]):
                canonicals[best_cidx] = block   # keep the most complete version
        else:
            block_cluster.append(len(canonicals))
            canonicals.append(list(block))

    # --- Pass 2: identify chorus = first cluster that appears more than once ---
    from collections import Counter
    cluster_counts = Counter(block_cluster)
    repeated_clusters = {cidx for cidx, cnt in cluster_counts.items() if cnt > 1}
    chorus_cluster = next(
        (block_cluster[i] for i in range(len(blocks)) if block_cluster[i] in repeated_clusters),
        -1,
    )

    # Find where the chorus first appears so we can distinguish bridge from verse
    chorus_first_idx = next(
        (i for i, cidx in enumerate(block_cluster) if cidx == chorus_cluster),
        len(blocks),
    )

    # --- Pass 3: assign part names ---
    cluster_to_part: dict[int, str] = {}
    parts: dict[str, list[str]] = {}
    arrangement: list[str] = []
    verse_count = 1
    bridge_count = 1

    for i, block in enumerate(blocks):
        cidx = block_cluster[i]
        if cidx in cluster_to_part:
            arrangement.append(cluster_to_part[cidx])
            continue

        # First occurrence of this cluster — assign a name
        if cidx == chorus_cluster:
            part_name = "chorus"
        elif cidx in repeated_clusters:
            # A repeated non-chorus section: bridge if it first appears after the chorus
            first_occ = next(j for j, c in enumerate(block_cluster) if c == cidx)
            if first_occ > chorus_first_idx:
                part_name = "bridge" if bridge_count == 1 else f"bridge{bridge_count}"
                bridge_count += 1
            else:
                part_name = f"verse{verse_count}"
                verse_count += 1
        else:
            part_name = f"verse{verse_count}"
            verse_count += 1

        cluster_to_part[cidx] = part_name
        parts[part_name] = canonicals[cidx]   # store the canonical (most complete) version
        arrangement.append(part_name)

    parsed_title = cleaned.get("title") or str(title or "").strip() or "Untitled Song"
    return {
        "id": re.sub(r"[^a-z0-9]+", "-", parsed_title.lower()).strip("-") or "untitled-song",
        "title": parsed_title,
        "artist": cleaned.get("artist") or str(artist or "").strip(),
        "version": str(version or "").strip(),
        "key": str(key or "").strip(),
        "type": "song",
        "parts": parts,
        "arrangement": arrangement,
    }


def _looks_like_line_exploded_worship_parse(parsed: dict) -> bool:
    parts = parsed.get("parts") if isinstance(parsed, dict) else None
    arrangement = parsed.get("arrangement") if isinstance(parsed, dict) else None
    if not isinstance(parts, dict) or not isinstance(arrangement, list):
        return False
    verse_like = []
    for name, lines in parts.items():
        canonical_name = _canonical_part_key(name)
        if re.match(r"^verse\d+$", canonical_name) and isinstance(lines, list):
            verse_like.append(name)
    if len(verse_like) < 10:
        return False
    one_line_parts = 0
    for name in verse_like:
        lines = parts.get(name) or []
        if isinstance(lines, list) and len([line for line in lines if str(line).strip()]) <= 1:
            one_line_parts += 1
    return one_line_parts / max(len(verse_like), 1) >= 0.75 and len(arrangement) >= 12


def _looks_like_chord_fragmented_worship_parse(parsed: dict, source_lyrics: str) -> bool:
    """Reject rendered chord-chart fragments that would make unusable slides."""
    source_rows = str(source_lyrics or "").splitlines()
    if sum(_is_chord_only_worship_line(line) for line in source_rows) < 3:
        return False
    parts = parsed.get("parts") if isinstance(parsed, dict) else None
    if not isinstance(parts, dict):
        return False
    suspicious = 0
    for raw_lines in parts.values():
        if not isinstance(raw_lines, list):
            continue
        for raw_line in raw_lines:
            line = str(raw_line or "").strip()
            normalized = _normalize_lyric_comparison_line(line)
            words = normalized.split()
            if _is_worship_non_lyric_instruction_line(line):
                suspicious += 2
            elif re.search(r"\b[a-z]\s*-\s*[a-z](?:\s*-\s*[a-z])?\b", line, flags=re.I):
                suspicious += 1
            elif words and len(words[-1]) <= 2 and len(words) >= 2 and words[-1] not in {"i", "a", "to", "of", "in", "me", "do", "we", "he"}:
                suspicious += 1
            elif words and len(words[0]) <= 3 and line[:1].islower() and words[0] not in {"and", "but", "for", "the", "you"}:
                suspicious += 1
    return suspicious >= 3


def _polish_worship_line_capitalization(parsed: dict, source_lyrics: str) -> dict:
    """Repair systematic lowercase slide starts without overriding lowercase songs."""
    chord_rendered = sum(
        _is_chord_only_worship_line(line) for line in str(source_lyrics or "").splitlines()
    ) >= 3
    normalized = normalize_worship_song(parsed)

    def capitalize_first_letter(line: str) -> str:
        match = re.search(r"[A-Za-z]", line)
        if not match or match.group(0).isupper():
            return line
        return line[:match.start()] + match.group(0).upper() + line[match.end():]

    for part_name, lines in normalized.get("parts", {}).items():
        first_letters = [re.search(r"[A-Za-z]", line) for line in lines]
        first_is_upper = bool(first_letters and first_letters[0] and first_letters[0].group(0).isupper())
        lowercase_starts = sum(bool(match and match.group(0).islower()) for match in first_letters[1:])
        if chord_rendered or (first_is_upper and lowercase_starts >= 2):
            normalized["parts"][part_name] = [
                capitalize_first_letter(line)
                for line in lines
            ]
    return normalized


def _normalize_lyric_comparison_line(line: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", _clean_worship_syllable_marks(str(line or "")).lower()).strip()


def _looks_under_arranged_worship_parse(parsed: dict, source_lyrics: str) -> bool:
    source_rows = str(source_lyrics or "").splitlines()
    if isinstance(parsed, dict) and any(len(line.strip()) > 250 for line in source_rows):
        parts = parsed.get("parts")
        if not isinstance(parts, dict):
            return True
        parsed_rows = [str(line) for lines in parts.values() if isinstance(lines, list) for line in lines]
        if any(len(line) > 250 for line in parsed_rows):
            return True
        # A row count threshold cannot measure completeness when a source
        # has lost its line breaks. Check vocabulary before the short-song
        # exemption below so a bridge-only result cannot silently pass.
        source_words = {
            word for word in _normalize_lyric_comparison_line(source_lyrics).split()
            if len(word) > 2
        }
        parsed_words = set(_normalize_lyric_comparison_line(" ".join(parsed_rows)).split())
        if len(source_words & parsed_words) / max(len(source_words), 1) < 0.80:
            return True
    source_lines = {
        normalized
        for line in source_rows
        if (normalized := _normalize_lyric_comparison_line(line))
        and not _extract_worship_section_label(line)[0]
        and not _is_lyrics_site_boilerplate_line(line)
        and not _is_worship_non_lyric_instruction_line(line)
    }
    if len(source_lines) < 12 or not isinstance(parsed, dict):
        return False
    parts = parsed.get("parts")
    arrangement = parsed.get("arrangement")
    if not isinstance(parts, dict) or not isinstance(arrangement, list):
        return False
    if not arrangement:
        return True
    if len(arrangement) < 4:
        return True
    parsed_lines = {
        normalized
        for lines in parts.values()
        if isinstance(lines, list)
        for line in lines
        if (normalized := _normalize_lyric_comparison_line(line))
    }
    # Compare canonical content rather than arrangement-expanded content. Repeated
    # choruses must not compensate for unique source lines that the model dropped.
    coverage = len(source_lines & parsed_lines) / max(len(source_lines), 1)
    if coverage < 0.80 and any(_extract_worship_section_label(line)[0] for line in source_rows):
        # Rendered chord charts frequently split one lyric phrase into several
        # rows wherever a chord was positioned. The AI correctly rejoins those
        # fragments, so whole-line equality is too strict for labelled charts.
        # Word coverage remains conservative: unique omitted wording still fails.
        source_words = {
            word
            for normalized in source_lines
            for word in normalized.split()
            if len(word) > 1
        }
        parsed_words = {
            word
            for normalized in parsed_lines
            for word in normalized.split()
            if len(word) > 1
        }
        word_coverage = len(source_words & parsed_words) / max(len(source_words), 1)
        if word_coverage >= 0.90:
            return False

        # Some HTML chord charts split *inside* words at chord anchors (for
        # example ``a`` + ``long`` or ``humble`` + ``ness``). Compare each
        # labelled section again after removing whitespace. This preserves
        # section boundaries and ordering while tolerating presentation markup.
        labelled = _parse_labeled_worship_lyrics(source_lyrics)
        if labelled:
            from difflib import SequenceMatcher

            parsed_parts = parsed.get("parts", {})
            total_chars = 0
            matched_chars = 0.0
            for reference_name, reference_lines in labelled.get("parts", {}).items():
                reference_key = _worship_validation_part_key(reference_name)
                reference_family = re.sub(r"\d+$", "", reference_key)
                reference_text = re.sub(r"[^a-z0-9]+", "", " ".join(reference_lines).lower())
                if not reference_text:
                    continue
                candidates = [
                    lines
                    for part_name, lines in parsed_parts.items()
                    if re.sub(r"\d+$", "", _worship_validation_part_key(part_name)) == reference_family
                    and isinstance(lines, list)
                ]
                best = 0.0
                for candidate_lines in candidates:
                    candidate_text = re.sub(r"[^a-z0-9]+", "", " ".join(candidate_lines).lower())
                    best = max(best, SequenceMatcher(None, reference_text, candidate_text).ratio())
                total_chars += len(reference_text)
                matched_chars += len(reference_text) * best
            compact_coverage = matched_chars / max(total_chars, 1)
            return compact_coverage < 0.82
        return True
    return coverage < 0.80


def _looks_like_invented_worship_repeats(parsed: dict, source_lyrics: str) -> bool:
    """Detect repeats added by inference when an unlabelled source has none.

    Labelled sheets may intentionally use a bare ``[Chorus]`` marker instead of
    printing the words again, so this conservative check only applies to lyric
    text without section labels.
    """
    if not isinstance(parsed, dict):
        return False
    source_rows = [
        normalized
        for line in str(source_lyrics or "").splitlines()
        if (normalized := _normalize_lyric_comparison_line(line))
        and not _is_lyrics_site_boilerplate_line(line)
        and not _is_worship_non_lyric_instruction_line(line)
    ]
    if any(_extract_worship_section_label(line)[0] for line in str(source_lyrics or "").splitlines()):
        return False
    parts = parsed.get("parts")
    arrangement = parsed.get("arrangement")
    if not isinstance(parts, dict) or not isinstance(arrangement, list):
        return False
    for part_name, raw_lines in parts.items():
        part_rows = [
            normalized
            for line in (raw_lines if isinstance(raw_lines, list) else [])
            if (normalized := _normalize_lyric_comparison_line(line))
        ]
        requested = arrangement.count(part_name)
        if requested <= 1 or len(part_rows) < 2:
            continue
        occurrences = sum(
            source_rows[idx:idx + len(part_rows)] == part_rows
            for idx in range(0, len(source_rows) - len(part_rows) + 1)
        )
        if occurrences and requested > occurrences:
            return True
    return False


def _apply_explicit_worship_arrangement(parsed: dict, source_lyrics: str) -> dict:
    """Use a labelled source's printed order without replacing AI-cleaned lyrics."""
    labelled = _parse_labeled_worship_lyrics(source_lyrics)
    if not labelled:
        return parsed
    normalized = normalize_worship_song(parsed)
    available = list(normalized.get("parts", {}))
    mapped: list[str] = []
    for reference_part in labelled.get("arrangement", []):
        reference_key = _worship_validation_part_key(reference_part)
        match = next(
            (part for part in available if _worship_validation_part_key(part) == reference_key),
            None,
        )
        if not match:
            # A labelled "last bridge" can be the same musical section with a
            # slightly different ending. If the model kept one bridge, reuse it.
            reference_family = re.sub(r"\d+$", "", reference_key)
            match = next(
                (part for part in available if re.sub(r"\d+$", "", _worship_validation_part_key(part)) == reference_family),
                None,
            )
        if not match:
            return parsed
        repeat_factor = 1
        # Lyrics pages sometimes print a repeated section's words twice beneath
        # one heading. Preserve that explicit repetition even though the AI
        # correctly stores only one canonical part.
        if labelled.get("arrangement", []).count(reference_part) == 1:
            reference_lines = labelled.get("parts", {}).get(reference_part, [])
            candidate_lines = normalized.get("parts", {}).get(match, [])
            reference_text = re.sub(r"[^a-z0-9]+", "", " ".join(reference_lines).lower())
            candidate_text = re.sub(r"[^a-z0-9]+", "", " ".join(candidate_lines).lower())
            if candidate_text and reference_text != candidate_text:
                trailing_part = ""
                for count in range(12, 1, -1):
                    repeated_text = candidate_text * count
                    if reference_text == repeated_text:
                        repeat_factor = count
                        break
                    if reference_text.startswith(repeated_text):
                        remainder = reference_text[len(repeated_text):]
                        trailing_line = next(
                            (
                                line for line in candidate_lines
                                if re.sub(r"[^a-z0-9]+", "", line.lower()) == remainder
                            ),
                            "",
                        )
                        if trailing_line:
                            repeat_factor = count
                            trailing_part = next(
                                (
                                    part_name for part_name, lines in normalized.get("parts", {}).items()
                                    if lines == [trailing_line]
                                ),
                                "",
                            )
                            if not trailing_part:
                                trailing_part = "tag"
                                suffix = 2
                                while trailing_part in normalized.get("parts", {}):
                                    trailing_part = f"tag{suffix}"
                                    suffix += 1
                                normalized["parts"][trailing_part] = [trailing_line]
                            break
                mapped.extend([match] * repeat_factor)
                if trailing_part:
                    mapped.append(trailing_part)
                continue
        mapped.extend([match] * repeat_factor)
    if mapped:
        normalized["arrangement"] = mapped
    return normalized


def _repair_line_exploded_worship_song(song: dict) -> dict | None:
    if not _looks_like_line_exploded_worship_parse(song):
        return None
    normalized = normalize_worship_song(song)
    old_parts = normalized.get("parts", {})
    old_arrangement = normalized.get("arrangement", [])

    ordered_lines: list[str] = []
    for part_name in old_arrangement:
        lines = old_parts.get(part_name, [])
        if isinstance(lines, list) and lines:
            ordered_lines.append(str(lines[0]).strip())
    ordered_lines = [line for line in ordered_lines if line]
    if len(ordered_lines) < 8:
        return None

    best_start = -1
    best_length = 0
    best_distance = 0
    max_len = min(10, max(4, len(ordered_lines) // 2))
    for length in range(max_len, 3, -1):
        seen: dict[tuple[str, ...], int] = {}
        for idx in range(0, len(ordered_lines) - length + 1):
            key = tuple(line.lower() for line in ordered_lines[idx:idx + length])
            if key in seen:
                distance = idx - seen[key]
                if distance > best_distance:
                    best_start = seen[key]
                    best_length = length
                    best_distance = distance
            else:
                seen[key] = idx
        if best_start >= 0:
            break

    if best_start < 0 or best_length < 4:
        return None

    chorus_lines = ordered_lines[best_start:best_start + best_length]
    rebuilt_parts: dict[str, list[str]] = {"chorus": chorus_lines}
    rebuilt_arrangement: list[str] = []
    verse_count = 1
    bridge_count = 1
    idx = 0

    def add_non_chorus_block(block: list[str], after_chorus: bool) -> None:
        nonlocal verse_count, bridge_count
        if not block:
            return
        chunk_size = 8
        for chunk_start in range(0, len(block), chunk_size):
            chunk = block[chunk_start:chunk_start + chunk_size]
            if not chunk:
                continue
            if after_chorus and len(chunk) >= 3:
                part_name = "bridge" if bridge_count == 1 else f"bridge{bridge_count}"
                bridge_count += 1
            else:
                part_name = f"verse{verse_count}"
                verse_count += 1
            rebuilt_parts[part_name] = chunk
            rebuilt_arrangement.append(part_name)

    while idx < len(ordered_lines):
        window = ordered_lines[idx:idx + best_length]
        if len(window) == best_length and _lyric_block_similarity(window, chorus_lines) >= 0.6:
            rebuilt_arrangement.append("chorus")
            idx += best_length
            continue
        next_chorus = -1
        for candidate in range(idx + 1, len(ordered_lines) - best_length + 1):
            candidate_window = ordered_lines[candidate:candidate + best_length]
            if _lyric_block_similarity(candidate_window, chorus_lines) >= 0.6:
                next_chorus = candidate
                break
        end = next_chorus if next_chorus >= 0 else len(ordered_lines)
        add_non_chorus_block(ordered_lines[idx:end], bool(rebuilt_arrangement))
        idx = end

    if len(rebuilt_parts) < 2 or "chorus" not in rebuilt_arrangement:
        return None

    repaired = dict(normalized)
    repaired["parts"] = rebuilt_parts
    repaired["arrangement"] = rebuilt_arrangement
    return normalize_worship_song(repaired)


class _ReadableHTMLTextParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self._skip_depth = 0
        self._chunks: list[str] = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag in {"script", "style", "noscript", "svg", "canvas"}:
            self._skip_depth += 1
        if tag in {"br", "p", "div", "section", "article", "header", "footer", "li", "tr", "h1", "h2", "h3"}:
            self._chunks.append("\n")

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in {"script", "style", "noscript", "svg", "canvas"} and self._skip_depth:
            self._skip_depth -= 1
        if tag in {"p", "div", "section", "article", "li", "tr", "h1", "h2", "h3"}:
            self._chunks.append("\n")

    def handle_data(self, data):
        if not self._skip_depth and data and data.strip():
            self._chunks.append(data.strip())
            self._chunks.append("\n")

    def text(self) -> str:
        lines: list[str] = []
        for raw_line in "\n".join(self._chunks).splitlines():
            line = re.sub(r"\s+", " ", raw_line).strip()
            if line:
                lines.append(line)
            elif lines and lines[-1] != "":
                lines.append("")
        while lines and lines[-1] == "":
            lines.pop()
        return "\n".join(lines)


def _extract_readable_text_from_html(html_text: str) -> str:
    parser = _ReadableHTMLTextParser()
    parser.feed(str(html_text or ""))
    return parser.text()


def _is_safe_worship_import_url(import_url: str) -> bool:
    parsed = urlparse(str(import_url or "").strip())
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return False
    try:
        addresses = socket.getaddrinfo(parsed.hostname, None)
    except OSError:
        return False
    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
            return False
    return True


class _SafeWorshipRedirectHandler(HTTPRedirectHandler):
    """Re-validate every redirect hop so a public URL can't bounce the importer
    to an internal address (SSRF via redirect)."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not _is_safe_worship_import_url(newurl):
            raise ValueError("Blocked an unsafe redirect during song import.")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def _fetch_worship_import_text(import_url: str) -> str:
    import_url = str(import_url or "").strip()
    if not _is_safe_worship_import_url(import_url):
        raise ValueError("Enter a public http or https song page URL.")
    req = Request(
        import_url,
        headers={
            "User-Agent": "FaithSparksWorshipImporter/1.0 (+https://faithsparksprintables.com)",
            "Accept": "text/html,text/plain;q=0.9,*/*;q=0.6",
        },
    )
    opener = build_opener(_SafeWorshipRedirectHandler())
    with opener.open(req, timeout=10) as response:
        content_type = response.headers.get("Content-Type", "")
        raw_body = response.read(800_000)
    charset_match = re.search(r"charset=([^;]+)", content_type, flags=re.I)
    charset = charset_match.group(1).strip() if charset_match else "utf-8"
    body = raw_body.decode(charset, errors="replace")
    if "html" in content_type.lower() or "<html" in body[:500].lower():
        body = _extract_readable_text_from_html(body)
    return body.strip()


def _resolve_selected_worship_items(song_order: str, fallback_song_ids: list[str], *, prefer_direct: bool = False) -> list[dict]:
    if song_order:
        raw_ids = [s.strip() for s in song_order.split(",") if s.strip()]
    else:
        raw_ids = fallback_song_ids

    seen: set = set()
    ordered_ids = []
    for sid in raw_ids:
        if sid not in seen:
            seen.add(sid)
            ordered_ids.append(sid)

    # Resolve exact ids from the cached list first. Title-derived fallback is
    # allowed only when it is unambiguous, so duplicate song titles do not pick
    # whichever version happened to sort first.
    song_lookup: dict[str, dict] = {}
    title_lookup: dict[str, list[dict]] = {}
    try:
        for song in list_worship_songs():
            normalized = normalize_worship_song(song)
            song_id = normalized.get("id", "")
            if song_id:
                song_lookup[song_id] = song
            title = normalized.get("title", "")
            if title:
                title_lookup.setdefault(_slugify_worship_token(title), []).append(song)
    except Exception:
        pass

    selected_items = []
    for song_id in ordered_ids:
        title_matches = title_lookup.get(_slugify_worship_token(song_id), [])
        song = get_worship_song(song_id) if prefer_direct else None
        if not song:
            song = song_lookup.get(song_id)
        if not song and len(title_matches) == 1:
            song = title_matches[0]
        if not song:
            song = get_worship_song(song_id)
        if song:
            selected_items.append(song)
    return selected_items


def _iter_worship_lyric_chunks(normalized: dict):
    """Yield lyric slide chunks, suppressing only exact adjacent duplicate cues."""
    parts = normalized.get("parts", {}) or {}
    arrangement = normalized.get("arrangement", []) or []
    previous_signature = None
    emitted = []
    for part_name in arrangement:
        part_lines = parts.get(part_name, [])
        if not isinstance(part_lines, list):
            continue
        breaks = (normalized.get("slide_breaks") or {}).get(part_name)
        chunks = list(chunk_lines(_part_lines_with_breaks(part_lines, breaks)))
        # One size per section, so a reading or verse doesn't jump 40pt -> 48pt mid-way.
        section_size = min((int(chunk.get("font_size", 48) or 48) for chunk in chunks), default=48)
        for chunk in chunks:
            chunk = {**chunk, "font_size": section_size, "repeat_count": 1}
            signature = (
                _worship_part_label(part_name),
                tuple(chunk.get("lines", [])),
                chunk.get("font_size", 48),
            )
            if signature == previous_signature:
                emitted[-1][1]["repeat_count"] += 1
                continue
            previous_signature = signature
            emitted.append((part_name, chunk))
    yield from emitted


def _worship_visual_row_count(lines: list[str], font_size: int = 48) -> int:
    """Estimate 16:9 projected rows after browser/PowerPoint line wrapping."""
    try:
        size = max(18, int(font_size or 48))
    except (TypeError, ValueError):
        size = 48
    characters_per_row = max(18, int(42 * (48 / size)))
    return sum(max(1, (len(str(line)) + characters_per_row - 1) // characters_per_row) for line in lines)


def _worship_slide_is_crowded(lines: list[str], font_size: int = 48) -> bool:
    try:
        size = int(font_size or 48)
    except (TypeError, ValueError):
        size = 48
    return (
        len(lines) >= 5
        or sum(len(str(line)) for line in lines) > 210
        or _worship_visual_row_count(lines, size) >= 6
        or size < 38
    )


def _build_worship_mobile_slides(selected_items: list[dict], notes: dict | None = None, access_token: str = "", *, scope: str | None = None) -> list[dict]:
    notes = notes if isinstance(notes, dict) else {}
    slides: list[dict] = []
    ccli_license = _worship_ccli_license(scope) if scope or has_request_context() else ""
    for item in _with_effective_worship_backgrounds(selected_items):
        normalized = normalize_worship_song(item)
        song_id = normalized.get("id", "")
        song_title = normalized.get("title", "Untitled")
        song_version = normalized.get("version", "")
        item_type = normalized.get("type", "song")
        song_bg = normalized.get("_effective_background") or normalized.get("background")
        background_is_auto = bool(normalized.get("_background_is_auto"))
        song_note = str(notes.get(song_id) or "").strip()
        bg_path, bg_cfg = _resolve_bg(item_type, song_bg)
        background_url = ""
        background_is_video = False
        if bg_path:
            relative_bg = f"worship/backgrounds/{bg_path.name}"
            background_url = url_for("static", filename=relative_bg, v=STATIC_VERSION) if has_request_context() else f"/static/{relative_bg}"
            background_is_video = bool(bg_cfg.get("video")) or bg_path.suffix.lower() in {".mp4", ".webm"}
        poster_name = bg_cfg.get("poster") if background_is_video else (bg_path.name if bg_path else "")
        background_poster_url = (
            url_for("static", filename=f"worship/backgrounds/{poster_name}", v=STATIC_VERSION)
            if poster_name and has_request_context() else f"/static/worship/backgrounds/{poster_name}" if poster_name else ""
        )
        font_rgb = bg_cfg.get("font_color", [255, 255, 255])
        font_css = "#{:02x}{:02x}{:02x}".format(*font_rgb)
        background_overlay = bg_cfg.get("overlay_opacity", 0.0) if bg_cfg.get("overlay") else 0.0
        if item_type == _WORSHIP_PRESENTATION_TYPE:
            for presentation_slide in _iter_worship_presentation_slides(normalized):
                if presentation_slide.get("kind") == "presentation":
                    media_slide_id = presentation_slide.get("id", "")
                    slides.append({
                        "kind": "presentation",
                        "id": song_id,
                        "title": song_title,
                        "type": item_type,
                        "lines": [],
                        "media_slide_id": media_slide_id,
                        "source_number": presentation_slide.get("source_number", ""),
                        "image_url": url_for(
                            "worship_media", song_id=song_id, slide=media_slide_id, token=access_token
                        ),
                        "note": song_note,
                    })
                else:
                    slides.append({
                        "kind": "highlight",
                        "id": song_id,
                        "title": song_title,
                        "type": "Key Point",
                        "part_label": "Key Point",
                        "lines": [presentation_slide.get("text", "")],
                        "font_size": 42,
                        "background_url": background_url, "background_is_video": background_is_video,
                        "background_poster_url": background_poster_url,
                        "font_color": font_css,
                        "background_overlay": background_overlay,
                        "note": song_note,
                    })
            continue
        if item_type == _WORSHIP_VIDEO_TYPE and normalized.get("video_id"):
            slides.append({
                "kind": "video",
                "id": song_id,
                "title": song_title,
                "type": item_type,
                "lines": [],
                "video_id": normalized["video_id"],
                "video_start": normalized.get("video_start", 0),
                "video_end": normalized.get("video_end", 0),
                "thumbnail_url": f"https://i.ytimg.com/vi/{normalized['video_id']}/hqdefault.jpg",
                "note": song_note,
            })
            continue
        if item_type in _WORSHIP_SERVICE_TYPES:
            slides.append({
                "kind": "service",
                "id": song_id,
                "title": song_title,
                "type": item_type,
                "lines": normalized.get("service_lines", []),
                "image_layout": normalized.get("image_layout", "full"),
                "image_url": url_for("worship_media", song_id=song_id, token=access_token) if normalized.get("image_path") else "",
                "background": song_bg,
                "background_is_auto": background_is_auto,
                "background_url": background_url, "background_is_video": background_is_video,
                "background_poster_url": background_poster_url,
                "font_color": font_css,
                "background_overlay": background_overlay,
                "note": song_note,
            })
            continue
        slides.append(
            {
                "kind": "divider",
                "id": song_id,
                "title": song_title,
                "artist": normalized.get("artist", ""),
                "credit": _worship_credit_line(normalized, ccli_license),
                "version": song_version,
                "key": normalized.get("key", ""),
                "type": item_type,
                "background": song_bg,
                "background_is_auto": background_is_auto,
                "background_url": background_url, "background_is_video": background_is_video,
                "background_poster_url": background_poster_url,
                "font_color": font_css,
                "background_overlay": background_overlay,
                "note": song_note,
            }
        )
        for part_name, chunk in _iter_worship_lyric_chunks(normalized):
            chunk_lines = chunk["lines"]
            chunk_font_size = chunk.get("font_size", 48)
            slides.append(
                {
                    "kind": "lyric",
                    "credit": _worship_credit_line(normalized, ccli_license),
                    "id": song_id,
                    "title": song_title,
                    "version": song_version,
                    "key": normalized.get("key", ""),
                    "part": part_name,
                    "part_label": _worship_part_label(part_name),
                    "repeat_count": chunk.get("repeat_count", 1),
                    "lines": chunk_lines,
                    "font_size": chunk_font_size,
                    "visual_row_count": _worship_visual_row_count(chunk_lines, chunk_font_size),
                    "is_crowded": _worship_slide_is_crowded(chunk_lines, chunk_font_size),
                    "type": item_type,
                    "background": song_bg,
                    "background_is_auto": background_is_auto,
                    "background_url": background_url, "background_is_video": background_is_video,
                    "background_poster_url": background_poster_url,
                    "font_color": font_css,
                    "background_overlay": background_overlay,
                    "note": song_note,
                }
            )
    return slides


def _worship_deck_fingerprint(slides: list[dict]) -> str:
    """Identify the exact visual deck that a person reviewed."""
    visual_slides = [
        {key: value for key, value in slide.items() if key != "note"}
        for slide in slides
        if isinstance(slide, dict)
    ]
    canonical = json.dumps(visual_slides, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def _remember_worship_deck_review(fingerprint: str) -> None:
    session[_WORSHIP_DECK_REVIEW_SESSION_KEY] = {
        "scope": _current_worship_scope(),
        "fingerprint": str(fingerprint or ""),
        "reviewed_epoch": time.time(),
    }


def _worship_deck_was_reviewed(fingerprint: str) -> bool:
    review = session.get(_WORSHIP_DECK_REVIEW_SESSION_KEY)
    if not isinstance(review, dict):
        return False
    if review.get("scope") != _current_worship_scope() or review.get("fingerprint") != fingerprint:
        return False
    try:
        age = time.time() - float(review.get("reviewed_epoch") or 0)
    except (TypeError, ValueError):
        return False
    return 0 <= age <= _WORSHIP_DECK_REVIEW_TTL


@app.route("/worship/mobile", methods=["GET"])
def worship_mobile():
    token = request.args.get("token", "").strip()
    if token:
        try:
            capability = _load_worship_mobile_token(token)
        except BadData:
            return Response("This mobile worship link is invalid or has expired.", status=410)
        scope = capability["scope"]
        setlist_id = capability["setlist_id"]
        setlist = _get_worship_setlist_for_scope(setlist_id, scope) if setlist_id else None
        song_ids = setlist.get("songs", []) if setlist else capability["song_ids"]
        selected_items = _resolve_worship_ids_for_scope(song_ids, scope)
        notes = setlist.get("notes", {}) if setlist else {}
    else:
        if not google.authorized:
            next_url = request.full_path.rstrip("?") if request.query_string else request.path
            return redirect(url_for("google.login", next=next_url))
        _seed_worship_from_files()
        setlist_id = request.args.get("setlist_id", "").strip()
        setlist = _get_worship_setlist(setlist_id) if setlist_id else None
        if setlist:
            selected_items = _resolve_selected_worship_items("", setlist.get("songs", []))
            notes = setlist.get("notes", {})
        else:
            selected_items = _resolve_selected_worship_items(
                request.args.get("song_order", ""),
                request.args.getlist("song_ids"),
            )
            notes = {}
    if not selected_items:
        if token:
            return Response("This mobile worship set is no longer available.", status=404)
        flash("Select at least one item to preview the mobile slides.", "warning")
        return redirect(url_for("worship"))
    slides = _build_worship_mobile_slides(selected_items, notes, token)
    song_order = ",".join(item.get("id", "") for item in selected_items if item.get("id"))
    rendered = render_template(
        "worship_mobile.html",
        slides=slides,
        selected_items=selected_items,
        song_order=song_order,
        setlist=setlist,
    )
    if not token:
        return rendered
    response = app.make_response(rendered)
    response.headers["Cache-Control"] = "private, no-store"
    return response


@app.route("/worship/mobile-link", methods=["POST"])
@login_required
def worship_mobile_link():
    scope_changed = _worship_scope_changed_response()
    if scope_changed is not None:
        return scope_changed
    setlist_id = request.form.get("setlist_id", "").strip()
    setlist = _get_worship_setlist(setlist_id) if setlist_id else None
    if setlist:
        selected_items = _resolve_selected_worship_items("", setlist.get("songs", []))
    else:
        selected_items = _resolve_selected_worship_items(
            request.form.get("song_order", ""), request.form.getlist("song_ids"), prefer_direct=True
        )
    if not selected_items:
        return jsonify({"ok": False, "error": "Select at least one item."}), 400
    return jsonify({"ok": True, "url": _worship_mobile_url(selected_items, setlist_id=setlist_id if setlist else "")})


@app.route("/worship/mobile-qr.png", methods=["GET"])
@login_required
def worship_mobile_qr():
    qr_url = request.args.get("url", "").strip()
    parsed = urlparse(qr_url)
    host_url = urlparse(request.host_url)
    if not qr_url or parsed.netloc != host_url.netloc or parsed.path != url_for("worship_mobile"):
        return Response("Invalid QR target", status=400)
    try:
        import qrcode
    except Exception:
        app.logger.exception("qrcode package is not available")
        return Response("QR support is not installed", status=503)

    image = qrcode.make(qr_url)
    output = BytesIO()
    image.save(output, format="PNG")
    output.seek(0)
    return send_file(output, mimetype="image/png", max_age=300)


def _worship_live_preflight_warnings(
    selected_items: list[dict], slides: list[dict], *, exact_deck_reviewed: bool | None = None
) -> list[str]:
    """Return short, operator-facing checks without adding network or media probes."""
    unchecked: list[str] = []
    validation_attention: list[str] = []
    unapproved: list[str] = []
    for item in selected_items:
        normalized = normalize_worship_song(item)
        if normalized.get("type") != "song":
            continue
        title = str(normalized.get("title") or "Untitled item")
        validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
        review = normalized.get("review") if isinstance(normalized.get("review"), dict) else {}
        if not validation:
            unchecked.append(title)
        elif validation.get("status") != "verified":
            validation_attention.append(title)
        if review.get("status") != "approved":
            unapproved.append(title)

    def describe(label: str, titles: list[str]) -> str:
        titles = list(dict.fromkeys(titles))
        visible = titles[:3]
        remainder = len(titles) - len(visible)
        suffix = f" and {remainder} more" if remainder > 0 else ""
        return f"{label}: {', '.join(visible)}{suffix}."

    warnings: list[str] = []
    if exact_deck_reviewed is False:
        warnings.append("This exact service order and slide content has not completed slide review.")
    if unchecked:
        warnings.append(describe("Not checked against a second source", unchecked))
    if validation_attention:
        warnings.append(describe("Validation still needs attention", validation_attention))
    if unapproved:
        warnings.append(describe("No current human approval", unapproved))
    crowded_count = sum(
        1 for slide in slides if slide.get("kind") == "lyric" and slide.get("is_crowded")
    )
    if crowded_count:
        warnings.append(
            f"{crowded_count} crowded lyric slide{'s' if crowded_count != 1 else ''} should be checked on the presentation screen."
        )
    video_count = sum(1 for slide in slides if slide.get("kind") == "video")
    if video_count:
        warnings.append(
            f"{video_count} online video{'s' if video_count != 1 else ''}: test internet, sound, and playback before the service."
        )
    return warnings



@app.route("/worship/set-background", methods=["POST"])
@login_required
@worship_editor_required
def worship_set_background():
    """Apply a default background to the current set items (one-tap)."""
    scope_changed = _worship_scope_changed_response()
    if scope_changed is not None:
        return scope_changed
    bg = str(request.form.get("background") or "auto").strip()
    if bg.lower() == "auto":
        bg = ""
    elif not _valid_worship_background(bg):
        return jsonify({"ok": False, "error": "Unknown background."}), 400
    order = request.form.get("song_order", "")
    ids = list(dict.fromkeys(i.strip() for i in order.split(",") if i.strip()))
    updated = 0
    for sid in ids:
        song = get_worship_song(sid)
        if not song:
            continue
        song["background"] = bg
        try:
            save_worship_song(song)
            updated += 1
        except Exception:
            app.logger.exception("Could not save worship background")
            return jsonify({"ok": False, "error": "Some backgrounds could not be saved. Try again.", "updated": updated}), 503
    return jsonify({"ok": True, "updated": updated})


@app.route("/worship/live/start", methods=["POST"])
@login_required
def worship_live_start():
    scope_changed = _worship_scope_changed_response()
    if scope_changed is not None:
        return scope_changed
    setlist_id = request.form.get("setlist_id", "").strip()
    setlist = _get_worship_setlist(setlist_id) if setlist_id else None
    if setlist and not (request.form.get("song_order") or request.form.getlist("song_ids")):
        selected_items = _resolve_selected_worship_items("", setlist.get("songs", []), prefer_direct=True)
        notes = setlist.get("notes", {}) if isinstance(setlist.get("notes"), dict) else {}
        live_name = setlist.get("name") or setlist.get("date") or "Live Worship"
    else:
        selected_items = _resolve_selected_worship_items(
            request.form.get("song_order", ""), request.form.getlist("song_ids"), prefer_direct=True
        )
        try:
            notes = json.loads(request.form.get("notes_json", "{}"))
            if not isinstance(notes, dict):
                notes = {}
        except (TypeError, ValueError, json.JSONDecodeError):
            notes = {}
        live_name = request.form.get("live_name", "").strip() or "Live Worship"
    if not selected_items:
        return jsonify({"ok": False, "error": "Select at least one item to start worship."}), 400

    slides = _build_worship_mobile_slides(selected_items, notes)
    if not slides:
        return jsonify({"ok": False, "error": "The selected set has no slides."}), 400
    if len(json.dumps(slides, ensure_ascii=False)) > 750_000:
        return jsonify({"ok": False, "error": "This set is too large for Live Worship. Use a smaller set."}), 400
    deck_fingerprint = _worship_deck_fingerprint(slides)
    preflight_warnings = _worship_live_preflight_warnings(
        selected_items,
        slides,
        exact_deck_reviewed=_worship_deck_was_reviewed(deck_fingerprint),
    )
    if preflight_warnings and request.form.get("confirm_preflight") != "1" and not _worship_simple_mode():
        return jsonify({
            "ok": False,
            "preflight_required": True,
            "warnings": preflight_warnings,
            "error": "Review the quick service check before going live.",
        }), 409
    # Optional snapshot. Client asks: new copy, overwrite the loaded set, or skip.
    save_mode = str(request.form.get("save_mode") or "").strip().lower()
    if save_mode in {"new", "overwrite"} and not _worship_can_edit():
        return jsonify({"ok": False, "error": "You do not have permission to save services."}), 403
    if save_mode == "overwrite" and not setlist:
        return jsonify({"ok": False, "error": "The saved service is no longer available. Save a new copy instead."}), 409
    try:
        today = _worship_local_today()
        song_ids = [str(item.get("id") or "") for item in selected_items if item.get("id")]
        if song_ids and save_mode in {"new", "overwrite"}:
            if save_mode == "overwrite" and setlist:
                snap_id = setlist.get("id")
                snap_name = setlist.get("name") or live_name or today
                created_at = setlist.get("created_at") or _worship_timestamp()
                created_by = setlist.get("created_by") or session.get("user_email", "")
                previous = snap_id
            else:
                snap_name = f"{today} live"
                snap_id = _make_unique_worship_setlist_id(today, "live")
                created_at = _worship_timestamp()
                created_by = session.get("user_email", "")
                previous = ""
            snap = {
                "id": snap_id,
                "date": today if save_mode != "overwrite" else (setlist.get("date") if setlist else today),
                "name": str(snap_name)[:80],
                "songs": song_ids,
                "notes": notes if isinstance(notes, dict) else {},
                "worship_scope": _current_worship_scope(),
                "created_at": created_at,
                "updated_at": _worship_timestamp(),
                "created_by": created_by,
                "updated_by": session.get("user_email", ""),
                "song_count": len(song_ids),
                "from_live": True,
            }
            _persist_worship_setlist(snap, previous)
    except Exception as exc:
        app.logger.warning("worship live setlist snapshot failed: %s", exc)
        return jsonify({"ok": False, "error": "The service could not be saved. Try again or choose to skip saving."}), 503

    scope = _current_worship_scope()
    session_id = secrets.token_urlsafe(18)
    now = datetime.now(timezone.utc)
    data = {
        "id": session_id,
        "practice": request.form.get("practice") == "1",
        "scope": scope,
        "name": live_name[:120],
        "song_ids": [item.get("id", "") for item in selected_items if item.get("id")][:100],
        "notes": notes,
        "slides": slides,
        "slide_count": len(slides),
        "current_index": 0,
        "blank": False,
        "clear_words": False,
        "stage_message": "",
        "stage_timer_mode": "",
        "stage_timer_started_epoch": 0,
        "stage_timer_duration": 0,
        "video_action": "",
        "video_revision": 0,
        "deck_revision": 0,
        "revision": 0,
        "created_by": session.get("user_email", ""),
        "created_at": now.isoformat(),
        "updated_at": now.isoformat(),
        "expires_at": now + timedelta(seconds=_WORSHIP_LIVE_TOKEN_TTL),
        "expires_epoch": now.timestamp() + _WORSHIP_LIVE_TOKEN_TTL,
    }
    try:
        _create_worship_live_session(data)
    except Exception as exc:
        app.logger.warning("worship_live_start storage error: %s", exc)
        return jsonify({"ok": False, "error": "Live Worship is temporarily unavailable."}), 503
    app.logger.info(
        "worship_live event=start session=%s slides=%d",
        _worship_live_log_id(session_id),
        len(slides),
    )

    session[_WORSHIP_LIVE_ACTIVE_SESSION_KEY] = {"scope": scope, "session_id": session_id}

    view_token = _make_worship_live_token(scope=scope, session_id=session_id, role="view")
    control_token = _make_worship_live_token(scope=scope, session_id=session_id, role="control")
    stage_token = _make_worship_live_token(scope=scope, session_id=session_id, role="stage")
    presenter_url = (
        url_for("worship_live_presenter", session_id=session_id, _external=True)
        + f"#view={view_token}&control={control_token}"
    )
    return jsonify(
        {
            "ok": True,
            "presenter_url": presenter_url,
            "setup_url": url_for("worship_live_setup", session_id=session_id, _external=True) + f"#control={control_token}",
            "remote_url": (
                url_for("worship_live_remote", session_id=session_id, _external=True)
                + f"#control={control_token}"
            ),
            "stage_url": (
                url_for("worship_live_stage", session_id=session_id, _external=True)
                + f"#stage={stage_token}"
            ),
            "follow_url": _worship_live_follow_url(scope, session_id),
            "expires_in": _WORSHIP_LIVE_TOKEN_TTL,
            "preflight_warnings": preflight_warnings,
        }
    )


def _worship_live_follow_url(scope: str, session_id: str) -> str:
    """Share link for everyone's phones: view-only lyrics that follow the leader."""
    return (
        url_for("worship_live_follow", session_id=session_id, _external=True)
        + "#follow="
        + _make_worship_live_token(scope=scope, session_id=session_id, role="follow")
    )


def _load_worship_live_request(
    token: str, required_role: str | None = None, *, include_slides: bool = True
) -> tuple[dict, dict] | tuple[None, None]:
    try:
        capability = _load_worship_live_token(token, required_role=required_role)
    except BadData:
        return None, None
    live = _get_worship_live_session(capability["scope"], capability["session_id"], include_slides=include_slides)
    return (capability, live) if live else (None, None)


def _worship_live_capability_from_cookie(
    session_id: str, required_role: str | None = None, *, include_slides: bool = True
) -> tuple[dict, dict] | tuple[None, None]:
    if required_role == "control":
        cookie_names = (_WORSHIP_LIVE_CONTROL_COOKIE,)
    elif required_role == "view":
        cookie_names = (_WORSHIP_LIVE_VIEW_COOKIE,)
    elif required_role == "stage":
        cookie_names = (_WORSHIP_LIVE_STAGE_COOKIE,)
    elif required_role == "follow":
        cookie_names = (_WORSHIP_LIVE_FOLLOW_COOKIE,)
    else:
        cookie_names = (
            _WORSHIP_LIVE_CONTROL_COOKIE,
            _WORSHIP_LIVE_STAGE_COOKIE,
            _WORSHIP_LIVE_VIEW_COOKIE,
            _WORSHIP_LIVE_FOLLOW_COOKIE,
        )
    for cookie_name in cookie_names:
        token = request.cookies.get(cookie_name, "")
        if not token:
            continue
        try:
            capability = _load_worship_live_token(token, required_role=required_role)
        except BadData:
            continue
        if capability["session_id"] != session_id:
            continue
        live = _get_worship_live_session(
            capability["scope"],
            session_id,
            include_slides=include_slides,
            cache_seconds=_WORSHIP_LIVE_FOLLOW_CACHE_SECONDS if capability["role"] == "follow" else 0.0,
        )
        if live:
            return capability, live
    return None, None


def _worship_live_bootstrap(session_id: str, page: str) -> Response:
    response = app.make_response(
        render_template("worship_live_bootstrap.html", session_id=session_id, page=page)
    )
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


def _set_worship_live_cookie(response, name: str, token: str) -> None:
    response.set_cookie(
        name,
        token,
        max_age=_WORSHIP_LIVE_TOKEN_TTL,
        secure=bool(app.config.get("SESSION_COOKIE_SECURE")),
        httponly=True,
        samesite="Strict",
        path="/worship/live",
    )


@app.route("/worship/live/exchange/<session_id>", methods=["POST"])
def worship_live_exchange(session_id):
    if _is_worship_live_automated_client():
        app.logger.info(
            "worship_live event=exchange_rejected session=%s reason=automated_client",
            _worship_live_log_id(session_id),
        )
        return jsonify({"ok": False, "error": "Automated link previews cannot open Live Worship."}), 403
    if request.headers.get("X-Worship-Live") != "1" or not request.is_json:
        return jsonify({"ok": False, "error": "Invalid link exchange."}), 400
    payload = request.get_json(silent=True) or {}
    accepted: dict[str, str] = {}
    accepted_roles: list[str] = []
    scope = ""
    for role, cookie_name in (
        ("view", _WORSHIP_LIVE_VIEW_COOKIE),
        ("control", _WORSHIP_LIVE_CONTROL_COOKIE),
        ("stage", _WORSHIP_LIVE_STAGE_COOKIE),
        ("follow", _WORSHIP_LIVE_FOLLOW_COOKIE),
    ):
        token = str(payload.get(role) or "").strip()
        if not token:
            continue
        try:
            capability = _load_worship_live_token(token, required_role=role)
        except BadData:
            return jsonify({"ok": False, "error": "This Live Worship link is invalid or expired."}), 410
        if capability["session_id"] != session_id or (scope and capability["scope"] != scope):
            return jsonify({"ok": False, "error": "This Live Worship link does not match the session."}), 400
        if not _get_worship_live_session(capability["scope"], session_id, include_slides=False):
            return jsonify({"ok": False, "error": "This Live Worship session has ended."}), 410
        scope = capability["scope"]
        accepted[cookie_name] = token
        accepted_roles.append(role)
    if not accepted:
        return jsonify({"ok": False, "error": "The secure part of this link is missing."}), 400
    response = jsonify({"ok": True})
    for cookie_name, token in accepted.items():
        _set_worship_live_cookie(response, cookie_name, token)
    response.headers["Cache-Control"] = "no-store"
    app.logger.info(
        "worship_live event=connect session=%s roles=%s",
        _worship_live_log_id(session_id),
        ",".join(accepted_roles),
    )
    return response


def _slides_for_worship_live(live: dict, capability: dict, *, include_media: bool = False) -> list[dict]:
    stored = live.get("slides")
    if isinstance(stored, list) and stored:
        slides = [dict(slide) for slide in stored if isinstance(slide, dict)]
    else:
        selected_items = _resolve_worship_ids_for_scope(live.get("song_ids", []), capability["scope"])
        slides = _build_worship_mobile_slides(selected_items, live.get("notes", {}))
    if include_media:
        media_token = _make_worship_mobile_token(scope=capability["scope"], song_ids=live.get("song_ids", []))
        for slide in slides:
            if slide.get("kind") == "service" and slide.get("image_url") and slide.get("id"):
                slide["image_url"] = url_for("worship_media", song_id=slide["id"], token=media_token)
            elif slide.get("kind") == "presentation" and slide.get("id") and slide.get("media_slide_id"):
                slide["image_url"] = url_for(
                    "worship_media",
                    song_id=slide["id"],
                    slide=slide["media_slide_id"],
                    token=media_token,
                )
    return slides


@app.route("/worship/live/setup/<session_id>", methods=["GET"])
def worship_live_setup(session_id):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        abort(404)
    capability, live = _worship_live_capability_from_cookie(session_id, "control", include_slides=False)
    if not live:
        return _worship_live_bootstrap(session_id, "laptop setup")
    scope = capability["scope"]
    links = {}
    for role, endpoint in (("view", "worship_live_presenter"), ("control", "worship_live_remote"), ("stage", "worship_live_stage")):
        token = _make_worship_live_token(scope=scope, session_id=session_id, role=role)
        params = {"audience": "1"} if role == "view" else {}
        links[role] = url_for(endpoint, session_id=session_id, _external=True, **params) + f"#{role}={token}"
    links["solo"] = (
        url_for("worship_live_presenter", session_id=session_id, mode="solo", _external=True)
        + "#view=" + _make_worship_live_token(scope=scope, session_id=session_id, role="view")
        + "&control=" + _make_worship_live_token(scope=scope, session_id=session_id, role="control")
    )
    response = app.make_response(render_template(
        "worship_live_setup.html", session_id=session_id, live=live, links=links,
        follow_url=_worship_live_follow_url(scope, session_id),
    ))
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/worship/live/display/<session_id>", methods=["POST"])
def worship_live_display_ack(session_id):
    """A visible audience browser reports what it rendered, not TV connectivity."""
    if request.headers.get("X-Worship-Live") != "1" or not request.is_json:
        return jsonify({"ok": False, "error": "Invalid display report."}), 400
    capability, live = _worship_live_capability_from_cookie(session_id, "view", include_slides=False)
    if not live:
        return jsonify({"ok": False, "error": "expired"}), 410
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"ok": False, "error": "Invalid display report."}), 400
    index, revision, deck_revision = (payload.get(key) for key in ("current_index", "revision", "deck_revision"))
    if (any(type(value) is not int for value in (index, revision, deck_revision))
        or not 0 <= index < int(live.get("slide_count") or 0)
        or not 0 <= revision <= int(live.get("revision") or 0)
        or not 0 <= deck_revision <= int(live.get("deck_revision") or 0)
        or any(type(payload.get(key)) is not bool for key in ("blank", "clear_words", "started"))):
        return jsonify({"ok": False, "error": "Invalid display report."}), 400
    rate = check_rate_limit("worship:display", f"{session_id}:{get_client_ip()}", limit=1800, window_seconds=3600)
    if not rate.allowed:
        return jsonify({"ok": False, "error": "Too many display reports."}), 429
    ack = {key: payload[key] for key in ("current_index", "revision", "deck_revision", "blank", "clear_words", "started")}
    ack["seen_epoch"] = time.time()
    scope = capability["scope"]
    try:
        # Update only acknowledgement fields; never advance or rewind a slide.
        with _worship_live_lock:
            if db:
                _worship_live_ref_for_scope(scope).document(session_id).update({"display_ack": ack})
            elif _is_local_storage_allowed():
                stored = _worship_live_memory.get((scope, session_id))
                if not stored or float(stored.get("expires_epoch") or 0) <= time.time():
                    return jsonify({"ok": False, "error": "expired"}), 410
                stored["display_ack"] = ack
            else:
                raise RuntimeError("Shared storage unavailable")
            cached = _worship_live_state_cache.get((scope, session_id))
            if cached:
                cached[1]["display_ack"] = ack
    except Exception:
        app.logger.warning("worship display report storage unavailable")
        return jsonify({"ok": False, "error": "Display report unavailable."}), 503
    return jsonify({"ok": True})


@app.route("/worship/live/present/<session_id>", methods=["GET"])
def worship_live_presenter(session_id):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, "view")
        if not live:
            return Response("This Live Worship session is invalid or has expired.", status=410)
        legacy_control = request.args.get("control", "").strip()
        fragment = f"view={session_id}"
        if legacy_control:
            fragment += f"&control={legacy_control}"
        return redirect(
            url_for("worship_live_presenter", session_id=capability["session_id"]) + "#" + fragment
        )
    capability, live = _worship_live_capability_from_cookie(session_id, "view")
    if not live:
        return _worship_live_bootstrap(session_id, "presenter")
    slides = _slides_for_worship_live(live, capability, include_media=True)
    if not slides:
        return Response("This worship set is no longer available.", status=404)
    if len(slides) != int(live.get("slide_count") or 0):
        return Response("This worship set changed after the live session started. Start a new session.", status=409)

    control_token = request.cookies.get(_WORSHIP_LIVE_CONTROL_COOKIE, "").strip()
    remote_url = ""
    if control_token and request.args.get("audience") != "1":
        try:
            control = _load_worship_live_token(control_token, required_role="control")
            if control["scope"] == capability["scope"] and control["session_id"] == capability["session_id"]:
                remote_url = (
                    url_for("worship_live_remote", session_id=session_id, _external=True)
                    + f"#control={control_token}"
                )
            else:
                control_token = ""
        except BadData:
            control_token = ""
    solo_mode = request.args.get("mode") == "solo" and request.args.get("audience") != "1"
    if solo_mode and not remote_url:
        return Response("One-device presenting requires the leader link. Open Live Setup and choose Present from this phone.", status=403)
    response = app.make_response(
        render_template(
            "worship_live_presenter.html",
            slides=slides,
            live=live,
            session_id=session_id,
            remote_url=remote_url,
            audience_only=request.args.get("audience") == "1",
            solo_mode=solo_mode,
            stage_url=(
                url_for("worship_live_stage", session_id=session_id, _external=True)
                + "#stage="
                + _make_worship_live_token(
                    scope=capability["scope"], session_id=capability["session_id"], role="stage"
                )
            ) if remote_url else "",
            follow_url=_worship_live_follow_url(capability["scope"], capability["session_id"]),
        )
    )
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/worship/live/remote/<session_id>", methods=["GET"])
def worship_live_remote(session_id):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, "control")
        if not live:
            return Response("This Live Worship remote is invalid or has expired.", status=410)
        return redirect(
            url_for("worship_live_remote", session_id=capability["session_id"])
            + f"#control={session_id}"
        )
    capability, live = _worship_live_capability_from_cookie(session_id, "control")
    if not live:
        return _worship_live_bootstrap(session_id, "remote")
    slides = _slides_for_worship_live(live, capability)
    if len(slides) != int(live.get("slide_count") or 0):
        return Response("This worship set changed after the live session started. Start a new session.", status=409)
    stage_url = (
        url_for("worship_live_stage", session_id=session_id, _external=True)
        + "#stage="
        + _make_worship_live_token(
            scope=capability["scope"], session_id=capability["session_id"], role="stage"
        )
    )
    response = app.make_response(
        render_template(
            "worship_live_remote.html",
            slides=slides,
            live=live,
            session_id=session_id,
            stage_url=stage_url,
            follow_url=_worship_live_follow_url(capability["scope"], capability["session_id"]),
        )
    )
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/worship/live/stage/<session_id>", methods=["GET"])
def worship_live_stage(session_id):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, "stage")
        if not live:
            return Response("This Live Worship stage link is invalid or has expired.", status=410)
        return redirect(
            url_for("worship_live_stage", session_id=capability["session_id"])
            + f"#stage={session_id}"
        )
    capability, live = _worship_live_capability_from_cookie(session_id, "stage")
    if not live:
        return _worship_live_bootstrap(session_id, "stage view")
    slides = _slides_for_worship_live(live, capability)
    if len(slides) != int(live.get("slide_count") or 0):
        return Response("This worship set changed after the live session started. Start a new session.", status=409)
    response = app.make_response(
        render_template("worship_live_stage.html", slides=slides, live=live, session_id=session_id)
    )
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/worship/live/follow/<session_id>", methods=["GET"])
def worship_live_follow(session_id):
    """Phone lyrics that follow the leader's current slide (house-church friendly)."""
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        return Response("This follow-along link is invalid.", status=404)
    capability, live = _worship_live_capability_from_cookie(session_id, "follow")
    if not live:
        return _worship_live_bootstrap(session_id, "follow-along screen")
    slides = _slides_for_worship_live(live, capability, include_media=True)
    if not slides or len(slides) != int(live.get("slide_count") or 0):
        return Response("This worship set changed. Scan the new code on the main screen.", status=409)
    # Audience phones get only what is on the main screen: never leader notes.
    public_keys = ("kind", "title", "artist", "credit", "part_label", "lines", "image_url", "image_layout")
    slides = [{key: slide.get(key) for key in public_keys if slide.get(key)} for slide in slides]
    response = app.make_response(
        render_template("worship_live_follow.html", slides=slides, live=live, session_id=session_id)
    )
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.route("/worship/live/follow-qr/<session_id>.png", methods=["GET"])
def worship_live_follow_qr(session_id):
    # Any presenter screen (view) or remote (control) may show the audience code.
    capability, live = _worship_live_capability_from_cookie(session_id, "control", include_slides=False)
    if not live:
        capability, live = _worship_live_capability_from_cookie(session_id, "view", include_slides=False)
    if not live:
        return Response("Invalid or expired follow-along link", status=410)
    return _worship_live_qr_response(_worship_live_follow_url(capability["scope"], capability["session_id"]))


@app.route("/worship/live/state/<session_id>", methods=["GET"])
def worship_live_state(session_id):
    capability, live = _worship_live_capability_from_cookie(
        session_id, "view" if request.args.get("role") == "view" else None, include_slides=False
    )
    if not live and not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, include_slides=False)
    if not live:
        return jsonify({"ok": False, "error": "expired"}), 410
    response = jsonify({
        "ok": True,
        **_public_worship_live_state(
            live, include_stage=capability.get("role") in {"control", "stage"}
        ),
    })
    response.headers["Cache-Control"] = "no-store"
    return response



@app.route("/worship/live/stream/<session_id>", methods=["GET"])
def worship_live_stream(session_id):
    """Compatibility snapshot for older displays; never hold a web worker open.

    Current displays use short state polls. A shared SSE replay buffer could
    expose stage-only data to audience clients and long streams exhausted the
    deployment's fixed thread pool. Every reconnect gets current authorized state.
    """
    capability, live = _worship_live_capability_from_cookie(
        session_id, "view" if request.args.get("role") == "view" else None, include_slides=False
    )
    if not live:
        return jsonify({"ok": False, "error": "expired"}), 410
    payload = {"ok": True, **_public_worship_live_state(
        live, include_stage=capability.get("role") in {"control", "stage"}
    )}
    response = Response(
        f"retry: 800\nid: {payload['revision']}\ndata: {json.dumps(payload)}\n\n",
        mimetype="text/event-stream",
    )
    response.headers["Cache-Control"] = "private, no-store, no-transform"
    response.headers["X-Accel-Buffering"] = "no"
    return response


@app.route("/worship/live/control/<session_id>", methods=["POST"])
def worship_live_control(session_id):
    legacy_capability_url = not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id)
    if not legacy_capability_url and request.headers.get("X-Worship-Live") != "1":
        return jsonify({"ok": False, "error": "Invalid remote request."}), 400
    capability, live = _worship_live_capability_from_cookie(session_id, "control", include_slides=False)
    if not live and legacy_capability_url:
        capability, live = _load_worship_live_request(session_id, "control", include_slides=False)
    if not live:
        return jsonify({"ok": False, "error": "expired"}), 410
    rate = check_rate_limit(
        "worship:live-control", f"{capability['session_id']}:{get_client_ip()}", limit=2000, window_seconds=60 * 60,
        local_only=True,
    )
    if not rate.allowed:
        return jsonify({"ok": False, "error": "Too many remote commands."}), 429
    payload = request.get_json(silent=True) if request.is_json else request.form
    action = str((payload or {}).get("action") or "").strip()
    if action == "end":
        try:
            _delete_worship_live_session(capability["scope"], capability["session_id"])
        except LookupError:
            return jsonify({"ok": False, "error": "expired"}), 410
        except Exception as exc:
            app.logger.warning("worship_live_end storage error: %s", exc)
            return jsonify({"ok": False, "error": "Could not end the session."}), 503
        response = jsonify({"ok": True, "ended": True})
        response.delete_cookie(_WORSHIP_LIVE_VIEW_COOKIE, path="/worship/live")
        response.delete_cookie(_WORSHIP_LIVE_CONTROL_COOKIE, path="/worship/live")
        response.delete_cookie(_WORSHIP_LIVE_STAGE_COOKIE, path="/worship/live")
        response.delete_cookie(_WORSHIP_LIVE_FOLLOW_COOKIE, path="/worship/live")
        active_pointer = session.get(_WORSHIP_LIVE_ACTIVE_SESSION_KEY)
        if isinstance(active_pointer, dict) and active_pointer.get("session_id") == capability["session_id"]:
            session.pop(_WORSHIP_LIVE_ACTIVE_SESSION_KEY, None)
        app.logger.info(
            "worship_live event=end session=%s",
            _worship_live_log_id(capability["session_id"]),
        )
        return response
    requested_index = None
    if action in {"index", "edit_slide", "split_slide", "insert_scripture"}:
        try:
            requested_index = int((payload or {}).get("index"))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "error": "Invalid slide index."}), 400
    message = str((payload or {}).get("message") or "") if action == "set_message" else None
    duration = None
    if action in {"timer_countdown", "loop_start"}:
        try:
            duration = int((payload or {}).get("duration") or (300 if action == "timer_countdown" else _WORSHIP_LOOP_DEFAULT_SECONDS))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "error": "Invalid timer duration."}), 400
    lines = (payload or {}).get("lines") if action in {"edit_slide", "insert_scripture"} else None
    title = str((payload or {}).get("title") or "") if action in {"edit_slide", "insert_scripture"} else None
    version = str((payload or {}).get("version") or "") if action == "insert_scripture" else None
    split_after = None
    if action == "split_slide":
        try:
            split_after = int((payload or {}).get("split_after"))
        except (TypeError, ValueError):
            return jsonify({"ok": False, "error": "Choose a valid line to split after."}), 400
    song_slides = None
    if action == "add_song":
        song_id = str((payload or {}).get("song_id") or "").strip()
        song_title = str((payload or {}).get("song_title") or "").strip().casefold()
        if not song_id and not song_title:
            return jsonify({"ok": False, "error": "Enter a song title."}), 400
        try:
            library = list_worship_songs(scope=capability["scope"])
            matches = [song for song in library if song.get("id") == song_id] if song_id else [
                song for song in library if song_title in str(song.get("title") or "").casefold()
            ]
            if len(matches) != 1:
                return jsonify({"ok": False, "error": "Song not found." if not matches else "Multiple matches. Use a more specific title."}), 400
            song_slides = _build_worship_mobile_slides(matches, scope=capability["scope"])
        except Exception:
            app.logger.exception("Could not load a song for live worship")
            return jsonify({"ok": False, "error": "The song library is temporarily unavailable."}), 503
    try:
        updated = _update_worship_live_session(
            capability["scope"],
            capability["session_id"],
            action,
            requested_index,
            message=message,
            duration=duration,
            lines=lines,
            title=title,
            version=version,
            split_after=split_after,
            song_slides=song_slides,
        )
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc) or "Unknown command."}), 400
    except LookupError:
        return jsonify({"ok": False, "error": "expired"}), 410
    except Exception as exc:
        app.logger.warning("worship_live_control storage error: %s", exc)
        return jsonify({"ok": False, "error": "Remote update failed."}), 503
    app.logger.info(
        "worship_live event=action session=%s action=%s revision=%d",
        _worship_live_log_id(capability["session_id"]),
        action,
        int(updated.get("revision") or 0),
    )
    return jsonify({"ok": True, **_public_worship_live_state(updated, include_stage=True)})


@app.route("/worship/live/remote-qr/<session_id>.png", methods=["GET"])
def worship_live_remote_qr(session_id):
    # Stage view is a leader screen, so it may also hand out a remote code.
    capability, live = _worship_live_capability_from_cookie(session_id, "control")
    if not live:
        capability, live = _worship_live_capability_from_cookie(session_id, "stage")
    if not live and not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, "control")
    if not live:
        return Response("Invalid or expired remote", status=410)
    control_token = _make_worship_live_token(
        scope=capability["scope"], session_id=capability["session_id"], role="control"
    )
    remote_url = (
        url_for("worship_live_remote", session_id=capability["session_id"], _external=True)
        + f"#control={control_token}"
    )
    return _worship_live_qr_response(remote_url)


@app.route("/worship/live/stage-qr/<session_id>.png", methods=["GET"])
def worship_live_stage_qr(session_id):
    # Only a controller may mint a link that reveals private stage messages.
    capability, live = _worship_live_capability_from_cookie(session_id, "control")
    if not live and not re.fullmatch(r"[A-Za-z0-9_-]{20,48}", session_id):
        capability, live = _load_worship_live_request(session_id, "control")
    if not live:
        return Response("Invalid or expired stage link", status=410)
    stage_token = _make_worship_live_token(
        scope=capability["scope"], session_id=capability["session_id"], role="stage"
    )
    stage_url = (
        url_for("worship_live_stage", session_id=capability["session_id"], _external=True)
        + f"#stage={stage_token}"
    )
    return _worship_live_qr_response(stage_url)


def _worship_live_qr_response(target_url: str):
    """Render a crisp, low-density QR without caching its live capability."""
    try:
        import qrcode
        from qrcode.constants import ERROR_CORRECT_L
    except Exception:
        return Response("QR support is not installed", status=503)
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_L, box_size=10, border=4)
    qr.add_data(target_url)
    qr.make(fit=True)
    image = qr.make_image(fill_color="black", back_color="white")
    output = BytesIO()
    image.save(output, format="PNG")
    output.seek(0)
    response = send_file(output, mimetype="image/png", max_age=0)
    response.headers["Cache-Control"] = "private, no-store"
    response.headers["Pragma"] = "no-cache"
    return response


def _build_worship_lyric_sheet_pdf(selected_items: list[dict], mobile_url: str = "") -> BytesIO:
    """Render the selected songs into a formatted, printable lyric-sheet PDF."""
    import html as _html
    from reportlab.lib.pagesizes import letter
    from reportlab.lib.units import inch
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.colors import HexColor
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether

    accent = HexColor("#0ea5a8")
    grey = HexColor("#64748b")
    dark = HexColor("#0f172a")
    title_style = ParagraphStyle("wTitle", fontName="Helvetica-Bold", fontSize=18, leading=22, textColor=dark, spaceAfter=2)
    sub_style = ParagraphStyle("wSub", fontName="Helvetica", fontSize=10, leading=13, textColor=grey, spaceAfter=8)
    label_style = ParagraphStyle("wLabel", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=accent, spaceBefore=9, spaceAfter=3)
    line_style = ParagraphStyle("wLine", fontName="Helvetica", fontSize=12, leading=16, textColor=dark)
    ref_style = ParagraphStyle("wRef", fontName="Helvetica-Oblique", fontSize=10.5, leading=14, textColor=grey, spaceAfter=2)
    footer_style = ParagraphStyle("wFoot", fontName="Helvetica", fontSize=8.5, leading=11, textColor=grey)

    def esc(value) -> str:
        return _html.escape(str(value or ""))

    story: list = []
    for idx, item in enumerate(selected_items):
        normalized = normalize_worship_song(item)
        header = [Paragraph(esc(normalized.get("title", "Untitled")), title_style)]
        sub_bits = []
        if normalized.get("artist"):
            sub_bits.append(normalized["artist"])
        if normalized.get("version"):
            sub_bits.append(normalized["version"])
        if normalized.get("key"):
            sub_bits.append(f"Key: {normalized['key']}")
        header.append(Paragraph(esc(" · ".join(sub_bits)), sub_style) if sub_bits else Spacer(1, 6))
        # Keep the title/subtitle with the first section so a song never orphans.
        story.append(KeepTogether(header))
        if normalized.get("type") == _WORSHIP_PRESENTATION_TYPE:
            story.append(Paragraph(
                esc(f"Imported presentation · {_presentation_slide_count(normalized)} projected slides"),
                ref_style,
            ))
            if idx != len(selected_items) - 1:
                story.append(Spacer(1, 22))
            continue
        if normalized.get("type") == _WORSHIP_VIDEO_TYPE:
            story.append(Paragraph("YouTube video · " + esc(normalized.get("video_url", "")), ref_style))
            if idx != len(selected_items) - 1:
                story.append(Spacer(1, 22))
            continue
        if normalized.get("type") in _WORSHIP_SERVICE_TYPES:
            for line in normalized.get("service_lines", []):
                story.append(Paragraph(esc(line), line_style))
            if normalized.get("type") == "photo":
                story.append(Paragraph("Photo slide", ref_style))
            if idx != len(selected_items) - 1:
                story.append(Spacer(1, 22))
            continue
        for block in build_lyric_sheet_blocks(normalized):
            story.append(Paragraph(esc(block["label"]).upper(), label_style))
            if block["reference_only"]:
                story.append(Paragraph("(repeat)", ref_style))
                continue
            for line in block["lines"]:
                story.append(Paragraph(esc(line), line_style))
        if idx != len(selected_items) - 1:
            story.append(Spacer(1, 22))

    if mobile_url:
        story.append(Spacer(1, 18))
        story.append(Paragraph("Mobile view: " + esc(mobile_url), footer_style))

    scripture_versions = [
        normalize_worship_song(item).get("version", "")
        for item in selected_items
        if normalize_worship_song(item).get("type") == "scripture"
    ]
    if scripture_versions:
        from faithsparks.pdf_notices import scripture_notice_texts
        story.append(Spacer(1, 24))
        story.append(Paragraph("Scripture Attribution &amp; Permissions", title_style))
        notices = scripture_notice_texts(scripture_versions)
        for code, notice in notices:
            story.append(Paragraph(esc(code), label_style))
            story.append(Paragraph(esc(notice), footer_style))
        known = {code for code, _ in notices}
        for version in dict.fromkeys(str(value or "").strip().upper() for value in scripture_versions):
            if version and version not in known:
                story.append(Paragraph(esc(version), label_style))
                story.append(Paragraph(
                    "User-supplied Scripture text. Verify permission, wording, and required attribution before distribution.",
                    footer_style,
                ))

    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=letter,
        leftMargin=0.85 * inch, rightMargin=0.85 * inch,
        topMargin=0.8 * inch, bottomMargin=0.7 * inch,
        title="Worship Lyric Sheet",
    )
    doc.build(story or [Spacer(1, 1)])
    buf.seek(0)
    return buf


@app.route("/worship/export/lyric-sheet", methods=["POST"])
@login_required
def worship_export_lyric_sheet():
    _seed_worship_from_files()
    selected_items = _resolve_selected_worship_items(
        request.form.get("song_order", ""),
        request.form.getlist("song_ids"),
        prefer_direct=True,
    )
    if not selected_items:
        flash("Select at least one item to export a lyric sheet.", "warning")
        return redirect(url_for("worship"))

    mobile_url = _worship_mobile_url(selected_items)
    today = _worship_local_today()
    pdf = _build_worship_lyric_sheet_pdf(selected_items, mobile_url)
    return send_file(
        pdf,
        as_attachment=True,
        download_name=f"worship_lyric_sheet_{today}.pdf",
        mimetype="application/pdf",
    )


@app.route("/worship/build", methods=["POST"])
@login_required
def worship_build():
    _seed_worship_from_files()
    selected_items = _resolve_selected_worship_items(
        request.form.get("song_order", ""),
        request.form.getlist("song_ids"),
    )

    if not selected_items:
        flash("Select at least one item to build a deck.", "warning")
        return redirect(url_for("worship"))
    selected_items = _with_effective_worship_backgrounds(selected_items)
    submitted_review = request.form.get("review_fingerprint", "").strip()
    if submitted_review:
        current_review = _worship_deck_fingerprint(_build_worship_mobile_slides(selected_items))
        if hmac.compare_digest(submitted_review, current_review):
            _remember_worship_deck_review(current_review)

    validation_problems = []
    for item in selected_items:
        if normalize_worship_song(item).get("type") in _WORSHIP_NON_SONG_TYPES:
            continue
        validation = item.get("validation") if isinstance(item.get("validation"), dict) else {}
        if validation.get("status") in {"needs_review", "unable", "stale"}:
            validation_problems.append(str(item.get("title") or "Untitled Song"))
    if validation_problems and request.form.get("allow_validation_issues") != "1" and not _worship_simple_mode():
        flash(
            "Review validation findings before building slides for: " + ", ".join(validation_problems),
            "warning",
        )
        return redirect(url_for("worship"))

    media_temp_paths: list[str] = []
    deck_path = ""

    def _remove_temp_files() -> None:
        for path in [deck_path, *media_temp_paths]:
            if not path:
                continue
            try:
                os.unlink(path)
            except OSError:
                pass

    def _new_media_temp() -> str:
        media_tmp = NamedTemporaryFile(delete=False, suffix=".jpg")
        media_tmp.close()
        media_temp_paths.append(media_tmp.name)
        return media_tmp.name

    ccli_license = _worship_ccli_license()
    try:
        prs = Presentation()
        prs.slide_width = Inches(13.333)
        prs.slide_height = Inches(7.5)
        for item in selected_items:
            normalized = normalize_worship_song(item)
            item_type = normalized.get("type", "song")
            song_bg = normalized.get("_effective_background") or normalized.get("background")
            if item_type == _WORSHIP_PRESENTATION_TYPE:
                for presentation_slide in _iter_worship_presentation_slides(normalized):
                    if presentation_slide.get("kind") == "highlight":
                        create_content_slide(
                            prs,
                            [presentation_slide.get("text", "")],
                            "scripture",
                            song_bg,
                            font_size=42,
                            part_label="Key Point",
                        )
                        continue
                    media_path = _new_media_temp()
                    if not _download_worship_asset(presentation_slide.get("image_path", ""), media_path):
                        _remove_temp_files()
                        flash(f"An imported slide in {normalized.get('title', 'the presentation')} is unavailable.", "error")
                        return redirect(url_for("worship"))
                    create_imported_presentation_slide(prs, media_path)
                continue
            if item_type == _WORSHIP_VIDEO_TYPE:
                create_divider_slide(
                    prs, normalized.get("title", "Video"), "YouTube video · play from Live Worship",
                    "", item_type, song_bg,
                )
                continue
            if item_type in _WORSHIP_SERVICE_TYPES:
                local_image = None
                if normalized.get("image_path"):
                    media_path = _new_media_temp()
                    if _download_worship_image(normalized["image_path"], media_path):
                        local_image = media_path
                    else:
                        app.logger.warning("Could not download worship image for %s", normalized.get("id"))
                create_service_slide(prs, normalized, local_image)
                continue
            artist_bits = [bit for bit in (normalized.get("artist", ""), normalized.get("version", "")) if bit]
            create_divider_slide(
                prs, normalized.get("title", ""), " | ".join(artist_bits), normalized.get("key", ""), item_type, song_bg,
                credit=_worship_credit_line(normalized, ccli_license),
            )
            add_worship_lyric_slides(prs, normalized, item_type, song_bg)

        scripture_versions = [
            normalize_worship_song(item).get("version", "")
            for item in selected_items
            if normalize_worship_song(item).get("type") == "scripture"
        ]
        if scripture_versions:
            from faithsparks.pdf_notices import scripture_notice_texts
            notice_lines = []
            notices = scripture_notice_texts(scripture_versions)
            notice_lines.extend(f"{code}: {notice}" for code, notice in notices)
            known = {code for code, _ in notices}
            for version in dict.fromkeys(str(value or "").strip().upper() for value in scripture_versions):
                if version and version not in known:
                    notice_lines.append(f"{version}: User-supplied text; verify permission and required attribution.")
            # Two notices per slide keeps long publisher notices inside the text box.
            for start in range(0, len(notice_lines), 2):
                create_content_slide(
                    prs, ["SCRIPTURE ATTRIBUTION", *notice_lines[start:start + 2]],
                    "scripture", None, font_size=18, part_label="Attribution",
                )

        deck_tmp = NamedTemporaryFile(delete=False, suffix=".pptx")
        deck_tmp.close()
        deck_path = deck_tmp.name
        prs.save(deck_path)
    except Exception:
        _remove_temp_files()
        app.logger.exception("worship_build failed")
        flash("The slides could not be built. Check imported presentations and photos, then try again.", "error")
        return redirect(url_for("worship"))

    today = _worship_local_today()
    if _worship_can_edit():
        try:
            _record_worship_deck_build(selected_items)
            _touch_worship_songs_last_used([item.get("id", "") for item in selected_items if item.get("id")], today)
        except Exception as exc:
            # Bookkeeping must never block a download on Sunday morning.
            app.logger.warning("worship_build bookkeeping failed: %s", exc)

    @after_this_request
    def _cleanup(response):
        _remove_temp_files()
        return response

    return send_file(
        deck_path,
        as_attachment=True,
        download_name=_worship_set_filename(selected_items, today),
        mimetype="application/vnd.openxmlformats-officedocument.presentationml.presentation",
    )


@app.route("/worship/deck/review", methods=["POST"])
@login_required
def worship_deck_review():
    selected_items = _resolve_selected_worship_items(
        request.form.get("song_order", ""), request.form.getlist("song_ids")
    )
    if not selected_items:
        flash("Select at least one item to review.", "warning")
        return redirect(url_for("worship"))
    selected_items = _with_effective_worship_backgrounds(selected_items)
    slides = _build_worship_mobile_slides(selected_items)
    findings = []
    previous_item = None
    simple_mode = _worship_simple_mode()
    for item in selected_items:
        normalized = normalize_worship_song(item)
        if (
            previous_item
            and previous_item.get("type", "song") == "song"
            and normalized.get("type", "song") == "song"
            and not previous_item.get("_background_is_auto")
            and not normalized.get("_background_is_auto")
            and previous_item.get("_effective_background")
            and previous_item.get("_effective_background") == normalized.get("_effective_background")
        ):
            findings.append(
                f"{previous_item.get('title', 'Previous song')} and {normalized.get('title', 'next song')} "
                "are pinned to the same background. Choose Auto or another background if you want more visual variety."
            )
        previous_item = normalized
        if normalized.get("type") in _WORSHIP_NON_SONG_TYPES:
            continue
        if simple_mode:
            # Simple mode hides the validation workflow everywhere else; don't nag here.
            continue
        validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
        review = normalized.get("review") if isinstance(normalized.get("review"), dict) else {}
        if not validation:
            findings.append(f"{normalized['title']} has not been validated against a second source.")
        elif validation.get("status") != "verified":
            findings.append(f"{normalized['title']} validation status is {validation.get('status', 'unknown').replace('_', ' ')}.")
        if review.get("status") != "approved":
            findings.append(f"{normalized['title']} has no current human approval.")
    crowded = [slide for slide in slides if slide.get("kind") == "lyric" and slide.get("is_crowded")]
    return render_template(
        "worship_deck_review.html",
        selected_items=[normalize_worship_song(item) for item in selected_items],
        slides=slides,
        findings=findings,
        crowded_count=len(crowded),
        song_order=",".join(item.get("id", "") for item in selected_items),
        review_fingerprint=_worship_deck_fingerprint(slides),
    )


@app.route("/worship/deck/review-complete", methods=["POST"])
@login_required
def worship_deck_review_complete():
    scope_changed = _worship_scope_changed_response()
    if scope_changed is not None:
        return scope_changed
    selected_items = _resolve_selected_worship_items(
        request.form.get("song_order", ""), request.form.getlist("song_ids")
    )
    if not selected_items:
        flash("Select at least one item to review.", "warning")
        return redirect(url_for("worship"))
    selected_items = _with_effective_worship_backgrounds(selected_items)
    fingerprint = _worship_deck_fingerprint(_build_worship_mobile_slides(selected_items))
    submitted = request.form.get("review_fingerprint", "").strip()
    if not submitted or not hmac.compare_digest(submitted, fingerprint):
        flash("The service changed during review. Review the updated slides again.", "warning")
        return redirect(url_for("worship"))
    _remember_worship_deck_review(fingerprint)
    flash("This exact service is reviewed and ready to present.", "success")
    return redirect(url_for("worship"))


@app.route("/worship/deck/history", methods=["GET"])
@login_required
def worship_deck_history():
    return render_template("worship_deck_history.html", history=_list_worship_deck_history())


@app.route("/worship/media/<song_id>", methods=["GET"])
def worship_media(song_id):
    token = request.args.get("token", "").strip()
    scope = None
    if token:
        try:
            capability = _load_worship_mobile_token(token)
        except BadData:
            return Response("Invalid or expired media link", status=410)
        scope = capability["scope"]
        allowed_ids = capability["song_ids"]
        if capability["setlist_id"]:
            setlist = _get_worship_setlist_for_scope(capability["setlist_id"], scope)
            allowed_ids = setlist.get("songs", []) if setlist else []
        if song_id not in allowed_ids:
            return Response("Forbidden", status=403)
        song = _get_worship_song_for_scope(song_id, scope)
    else:
        if not google.authorized:
            return redirect(url_for("google.login", next=request.path))
        song = get_worship_song(song_id)
    media_slide_id = re.sub(r"[^a-zA-Z0-9_-]+", "", request.args.get("slide", ""))
    if media_slide_id and normalize_worship_song(song or {}).get("type") == _WORSHIP_PRESENTATION_TYPE:
        normalized = normalize_worship_song(song or {})
        matched = next(
            (slide for slide in normalized.get("presentation_slides", []) if slide.get("id") == media_slide_id),
            None,
        )
        image_path = str((matched or {}).get("image_path") or "").strip()
    else:
        image_path = str((song or {}).get("image_path") or "").strip()
    if not image_path:
        return Response("Image not found", status=404)
    local_asset = _local_worship_presentation_path(image_path)
    if local_asset:
        response = send_file(local_asset, mimetype="image/jpeg", max_age=300)
        response.headers["Cache-Control"] = "private, max-age=300"
        return response
    firestore_media = _read_worship_firestore_media(image_path, scope)
    if firestore_media:
        return Response(
            firestore_media[0],
            mimetype=firestore_media[1],
            headers={"Cache-Control": "private, max-age=300"},
        )
    media_url = signed_url_for_path(image_path, minutes=15)
    if not media_url:
        return Response("Image temporarily unavailable", status=503)
    return redirect(media_url)


_WORSHIP_SCRIPTURE_VERSIONS = {
    version: metadata["code"] for version, metadata in SCRIPTURE_TRANSLATIONS.items()
}


def _parse_video_seconds(value) -> int:
    """'90', '1:30' or '1:02:03' -> seconds; anything else -> 0."""
    text = str(value or "").strip()
    if not text:
        return 0
    try:
        total = 0
        for part in text.split(":")[-3:]:
            total = total * 60 + int(float(part or 0))
        return max(0, total)
    except ValueError:
        return 0


def _worship_scripture_version_options() -> list[dict[str, str]]:
    """Same translations Copywork offers: WEB/KJV always; ESV/NLT via a licensed key
    or, without one, the checked-AI path (SCRIPTURE_AI_CHECKED=0 turns that off)."""
    return [
        {"id": option["id"], "label": option["code"]}
        for option in scripture_translation_options(include_unavailable=False, include_checked=True)
    ]


def _api_bible_version_ids_from_env() -> dict[str, str]:
    # Compatibility wrapper for older callers; the source registry owns this
    # parsing now so worship and every other product cannot drift apart.
    from faithsparks.services.scripture import _api_bible_ids
    return _api_bible_ids()


def _worship_scripture_lines(text: str, max_chars: int = 58) -> list[str]:
    """Wrap authoritative Scripture text into readable, deterministic slide lines."""
    words = re.sub(r"\s+", " ", str(text or "")).strip().split(" ")
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if current and len(candidate) > max_chars:
            lines.append(current)
            current = word
        else:
            current = candidate
    if current:
        lines.append(current)
    return lines


_SCRIPTURE_SLIDE_MAX_CHARS = 170  # about four 42-character lines
_SCRIPTURE_LINE_CHARS = 42  # fits the slide at ~36pt bold, no re-wrapping in PowerPoint


def _worship_scripture_slide_lines(text: str) -> tuple[list[str], list[int]]:
    """Scripture -> (wrapped lines, slide-break indices).

    Packs whole sentences onto each slide so a slide never ends mid-sentence,
    then wraps each slide's text. A sentence too long for one slide splits at
    ; : or , and only then at a word boundary.
    """
    text = re.sub(r"\s+", " ", str(text or "")).strip()
    if not text:
        return [], []
    pieces: list[str] = []
    for sentence in (c for c in re.split(r"(?<=[.!?])\s+", text) if c):
        clauses = [sentence] if len(sentence) <= _SCRIPTURE_SLIDE_MAX_CHARS else re.split(r"(?<=[;:,])\s+", sentence)
        for clause in clauses:
            _split_long_scripture_clause(clause, pieces)
    slides: list[str] = []
    current = ""
    for piece in pieces:
        candidate = f"{current} {piece}".strip()
        if current and len(candidate) > _SCRIPTURE_SLIDE_MAX_CHARS:
            slides.append(current)
            current = piece
        else:
            current = candidate
    if current:
        slides.append(current)
    lines: list[str] = []
    breaks: list[int] = []
    for slide_text in slides:
        if lines:
            breaks.append(len(lines))
        lines.extend(_worship_scripture_lines(slide_text, _SCRIPTURE_LINE_CHARS))
    return lines, breaks


def _split_long_scripture_clause(clause: str, pieces: list[str]) -> None:
    """Append a clause, cutting at word boundaries only if it can't fit one slide."""
    clause = clause.strip()
    while len(clause) > _SCRIPTURE_SLIDE_MAX_CHARS:
        cut = clause.rfind(" ", 0, _SCRIPTURE_SLIDE_MAX_CHARS)
        cut = cut if cut > 0 else _SCRIPTURE_SLIDE_MAX_CHARS
        pieces.append(clause[:cut].strip())
        clause = clause[cut:].strip()
    if clause:
        pieces.append(clause)


def _build_quick_worship_scripture(reference: str, version: str) -> dict:
    reference = normalize_reference_title(re.sub(r"\s+", " ", str(reference or "")).strip())[:80]
    version = str(version or "web").strip().lower()
    if version not in _WORSHIP_SCRIPTURE_VERSIONS:
        raise ValueError("Choose WEB, KJV, ESV, or NLT. Enter other translations manually.")
    if not reference or not re.search(r"[A-Za-z]\.?\s*\d+", reference):
        raise ValueError("Enter a Bible reference such as John 3:16–17 or Psalm 23.")
    from faithsparks.services.scripture import fetch_copywork_verse_text

    text = fetch_copywork_verse_text(reference, version)
    if not text:
        code = _WORSHIP_SCRIPTURE_VERSIONS[version]
        if version in {"web", "kjv"}:
            raise RuntimeError(f"{code} text for {reference} couldn't be found. Check the reference and try again.")
        raise RuntimeError(
            f"{code} text for {reference} couldn't be found or verified right now. "
            "Try WEB or KJV, or use Paste your own text with the exact wording your church is permitted to use."
        )
    text = re.sub(r"\s+", " ", str(text)).strip()
    if len(text) > 6000:
        # Never cut Scripture off mid-passage on a projector.
        raise ValueError("That passage is too long for one reading. Choose a shorter range, such as Psalm 119:1–16.")
    lines, breaks = _worship_scripture_slide_lines(text)
    if not lines:
        raise RuntimeError("That passage did not return any displayable text.")
    return normalize_worship_song({
        "id": _worship_song_id_base(reference, "", _WORSHIP_SCRIPTURE_VERSIONS[version]),
        "title": reference,
        "version": _WORSHIP_SCRIPTURE_VERSIONS[version],
        "type": "scripture",
        "parts": {"reading": lines},
        "slide_breaks": {"reading": breaks},
        "arrangement": ["reading"],
    })


def _build_manual_worship_scripture(reference: str, version_label: str, text: str, rights_confirmed=False) -> dict:
    """Build a Scripture item from exact user-supplied text without sourcing or rewriting it."""
    reference = normalize_reference_title(re.sub(r"\s+", " ", str(reference or "")).strip())[:80]
    version_label = re.sub(r"\s+", " ", str(version_label or "")).strip().upper()[:24]
    text, cleanup = _clean_manual_scripture_paste(str(text or ""), reference, version_label)
    if not reference:
        raise ValueError("Enter the Scripture reference or passage title.")
    if not version_label or not re.fullmatch(r"[A-Z0-9][A-Z0-9 ._/-]{0,23}", version_label):
        raise ValueError("Enter a short translation label such as NIV, NASB 2020, or NRSV.")
    if not text:
        raise ValueError("Paste the exact Scripture text you are authorized to use.")
    if len(text) > 6000:
        raise ValueError("That Scripture text is too long. Keep it under 6,000 characters.")
    if not _boolish(rights_confirmed):
        raise ValueError("Confirm that you may use this text and that you checked its wording.")
    lines, breaks = _worship_scripture_slide_lines(text)
    if not lines:
        raise ValueError("That text did not contain any displayable Scripture.")
    digest = hashlib.sha256(f"{reference}|{version_label}|{text}".encode("utf-8")).hexdigest()[:10]
    return normalize_worship_song({
        "id": f"{_worship_song_id_base(reference, '', version_label)}-{digest}",
        "title": reference,
        "version": version_label,
        "type": "scripture",
        "parts": {"reading": lines},
        "slide_breaks": {"reading": breaks},
        "arrangement": ["reading"],
        "scripture_text_source": "user_supplied",
        "import_rights_confirmed": True,
        "import_rights_confirmed_at": _worship_timestamp(),
        "import_rights_confirmed_by": str(session.get("user_email") or "") if has_request_context() else "",
        "import_rights_confirmed_church": str(session.get("worship_church_id") or "") if has_request_context() else "",
        "_manual_cleanup": cleanup,
    })


_SCRIPTURE_PASTE_NOISE = {
    "audio", "listen", "share", "copy", "save", "bookmark", "print", "download",
    "read full chapter", "view full chapter", "previous chapter", "next chapter",
    "compare translations", "all versions", "study bible", "reading plans",
}
_SCRIPTURE_PASTE_TAIL = re.compile(
    r"^(?:footnotes?|cross[ -]?references?|related passages?|copyright|all rights reserved|"
    r"publisher(?: information)?|about this translation|bible gateway|youversion)\b",
    re.IGNORECASE,
)


def _clean_manual_scripture_paste(text: str, reference: str = "", version_label: str = "") -> tuple[str, dict]:
    """Remove unmistakable webpage chrome while preserving supplied Scripture words."""
    raw_lines = str(text or "").replace("\r\n", "\n").replace("\r", "\n").split("\n")
    reference_key = re.sub(r"[^a-z0-9]", "", str(reference or "").lower())
    version_key = re.sub(r"[^a-z0-9]", "", str(version_label or "").lower())
    kept: list[str] = []
    removed = 0
    removed_numbers = 0
    started = False
    for raw_line in raw_lines:
        line = re.sub(r"\s+", " ", raw_line).strip()
        if not line:
            continue
        lowered = line.casefold().strip(" :|–—-")
        compact = re.sub(r"[^a-z0-9]", "", lowered)
        if started and _SCRIPTURE_PASTE_TAIL.match(line):
            removed += 1
            break
        if (
            lowered in _SCRIPTURE_PASTE_NOISE
            or re.fullmatch(r"https?://\S+|www\.\S+", line, re.IGNORECASE)
            or (reference_key and compact in {reference_key, reference_key + version_key})
            or (version_key and compact == version_key)
            or re.fullmatch(r"(?:chapter|verse|passage)\s+\d+", lowered)
        ):
            removed += 1
            continue
        # Verse-number prefixes commonly arrive on their own rendered lines.
        # Only remove a number at the beginning, never numbers inside the text.
        cleaned = re.sub(r"^\s*\[?\d{1,3}\]?\s+(?=[A-Za-z“‘\"'])", "", line)
        if cleaned != line:
            removed_numbers += 1
        if cleaned:
            kept.append(cleaned)
            started = True
    cleaned_text = "\n".join(kept).strip()
    return cleaned_text, {
        "removed_lines": removed,
        "removed_verse_numbers": removed_numbers,
        "changed": bool(removed or removed_numbers),
    }


def _build_worship_scripture_from_payload(payload) -> dict:
    if str(payload.get("mode") or "sourced").strip().lower() == "manual":
        return _build_manual_worship_scripture(
            str(payload.get("reference") or ""),
            str(payload.get("manual_version") or ""),
            str(payload.get("manual_text") or ""),
            payload.get("rights_confirmed"),
        )
    return _build_quick_worship_scripture(
        str(payload.get("reference") or ""), str(payload.get("version") or "web")
    )


@app.route("/worship/scripture/preview", methods=["POST"])
@login_required
@worship_editor_required
def worship_scripture_preview():
    payload = request.get_json(silent=True) or request.form
    try:
        item = _build_worship_scripture_from_payload(payload)
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    except RuntimeError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 503
    slides = [
        chunk["lines"]
        for chunk in chunk_lines(_part_lines_with_breaks(
            item["parts"]["reading"], (item.get("slide_breaks") or {}).get("reading")
        ))
    ]
    return jsonify({
        "ok": True,
        "title": item["title"],
        "version": item["version"],
        "slides": slides,
        "cleanup": item.get("_manual_cleanup", {}),
    })


@app.route("/worship/scripture/add", methods=["POST"])
@login_required
@worship_editor_required
def worship_scripture_add():
    payload = request.get_json(silent=True) or request.form
    try:
        item = _build_worship_scripture_from_payload(payload)
        item.pop("_manual_cleanup", None)
        existing = get_worship_song(item["id"])
        if existing:
            item = normalize_worship_song(existing)
        else:
            save_worship_song(item)
    except ValueError as exc:
        return jsonify({"ok": False, "error": str(exc)}), 400
    except RuntimeError as exc:
        app.logger.warning("quick worship scripture failed: %s", exc)
        return jsonify({"ok": False, "error": str(exc)}), 503
    return jsonify({"ok": True, "item": item})


@app.route("/worship/service-slide/add", methods=["POST"])
@login_required
@worship_editor_required
def worship_service_slide_add():
    slide_type = request.form.get("slide_type", "").strip().lower()
    title = request.form.get("title", "").strip()
    service_lines = [line.strip() for line in request.form.get("service_text", "").splitlines() if line.strip()]
    image_layout = request.form.get("image_layout", "full").strip().lower()
    if slide_type not in _WORSHIP_SERVICE_TYPES:
        flash("Choose a valid service slide type.", "warning")
        return redirect(url_for("worship_add", mode="slide"))
    if not title:
        flash("A service slide title is required.", "warning")
        return redirect(url_for("worship_add", mode="slide"))
    if slide_type == "photo" and not _boolish(request.form.get("rights_confirmed")):
        flash("Confirm that you have permission to display this photo.", "warning")
        return redirect(url_for("worship_add", mode="slide"))
    image_paths = []
    if slide_type == "photo":
        files = request.files.getlist("images") or ([request.files.get("image")] if request.files.get("image") else [])
        files = [f for f in files if f and f.filename]
        if not files:
            flash("Choose at least one photo.", "warning")
            return redirect(url_for("worship_add", mode="slide"))
        try:
            for f in files[:24]:
                image_paths.append(_save_worship_service_image(f))
        except (ValueError, RuntimeError) as exc:
            app.logger.warning("worship photo slide upload rejected: %s", exc)
            flash(str(exc), "error")
            return redirect(url_for("worship_add", mode="slide"))
    try:
        if image_paths:
            for i, image_path in enumerate(image_paths, 1):
                slide_title = title if len(image_paths) == 1 else f"{title} ({i})"
                item_id = _make_unique_worship_song_id(slide_title, "", slide_type)
                item = normalize_worship_song({
                    "id": item_id,
                    "title": slide_title,
                    "type": slide_type,
                    "service_lines": service_lines,
                    "image_path": image_path,
                    "image_layout": image_layout,
                    "media_rights_confirmed": True,
                    "media_rights_confirmed_at": _worship_timestamp(),
                    "media_rights_confirmed_by": str(session.get("user_email") or ""),
                    "media_rights_confirmed_church": str(session.get("worship_church_id") or ""),
                    "parts": {},
                    "arrangement": [],
                })
                save_worship_song(item)
            flash(f"Added {len(image_paths)} photo slide(s). Add them to the set, then use Loop on the remote for a slideshow.", "success")
        else:
            item_id = _make_unique_worship_song_id(title, "", slide_type)
            item = normalize_worship_song({
                "id": item_id,
                "title": title,
                "type": slide_type,
                "service_lines": service_lines,
                "image_path": "",
                "image_layout": image_layout,
                "media_rights_confirmed": False,
                "parts": {},
                "arrangement": [],
            })
            save_worship_song(item)
            flash(f"'{title}' added to the service library.", "success")
    except RuntimeError as exc:
        app.logger.warning("worship service slide save failed: %s", exc)
        flash("The worship library is temporarily unavailable. Please try again.", "error")
        return redirect(url_for("worship_add", mode="slide"))
    return redirect(url_for("worship"))


@app.route("/worship/video/add", methods=["POST"])
@login_required
@worship_editor_required
def worship_video_add():
    video_url = request.form.get("video_url", "").strip()
    video_id = _youtube_video_id(video_url)
    title = request.form.get("title", "").strip()
    if not video_id:
        flash("Paste a valid HTTPS YouTube link.", "warning")
        return redirect(url_for("worship_add", mode="video"))
    if not title:
        flash("Give the video a title for the service order.", "warning")
        return redirect(url_for("worship_add", mode="video"))
    try:
        start = _parse_video_seconds(request.form.get("video_start"))
        end = _parse_video_seconds(request.form.get("video_end"))
    except (TypeError, ValueError):
        flash("Video start and end must be seconds.", "warning")
        return redirect(url_for("worship_add", mode="video"))
    item_id = _make_unique_worship_song_id(title, "", _WORSHIP_VIDEO_TYPE)
    item = normalize_worship_song({
        "id": item_id,
        "title": title,
        "type": _WORSHIP_VIDEO_TYPE,
        "video_id": video_id,
        "video_url": video_url,
        "video_start": start,
        "video_end": end,
        "parts": {},
        "arrangement": [],
        "created_at": _worship_timestamp(),
        "created_by": session.get("user_email", ""),
    })
    try:
        save_worship_song(item)
    except RuntimeError as exc:
        app.logger.warning("worship video save failed: %s", exc)
        flash("The video could not be saved right now.", "error")
        return redirect(url_for("worship_add", mode="video"))
    flash("YouTube video added to the worship library.", "success")
    return redirect(url_for("worship"))


@app.route("/worship/video/<video_item_id>", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_video_edit(video_item_id):
    item = normalize_worship_song(get_worship_song(video_item_id) or {})
    if item.get("type") != _WORSHIP_VIDEO_TYPE:
        abort(404)
    if request.method == "POST":
        title = request.form.get("title", "").strip()
        video_id = _youtube_video_id(request.form.get("video_url", ""))
        if not title or not video_id:
            flash("A title and valid HTTPS YouTube link are required.", "warning")
            return redirect(url_for("worship_video_edit", video_item_id=video_item_id))
        try:
            start = _parse_video_seconds(request.form.get("video_start"))
            end = _parse_video_seconds(request.form.get("video_end"))
        except (TypeError, ValueError):
            flash("Video start and end must be seconds.", "warning")
            return redirect(url_for("worship_video_edit", video_item_id=video_item_id))
        item.update({"title": title, "video_id": video_id, "video_start": start, "video_end": end})
        save_worship_song(item)
        flash("Video item updated.", "success")
        return redirect(url_for("worship"))
    return render_template("worship_video_edit.html", item=item)


def _worship_notes_highlight_api_key(ai_requested: bool, notes: str) -> str:
    """Return an AI key only after explicit consent and a bounded daily allowance."""
    if not ai_requested or not str(notes or "").strip():
        return ""
    if os.getenv("WORSHIP_NOTES_AI_ENABLED", "1") == "0":
        flash("AI note analysis is disabled, so Faith Sparks used local key-point suggestions.", "warning")
        return ""
    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key:
        flash("AI note analysis is not configured, so Faith Sparks used local key-point suggestions.", "warning")
        return ""
    user_key = str(session.get("user_email") or get_client_ip())
    rate = check_rate_limit("worship_notes_ai:user", user_key, limit=20, window_seconds=86_400)
    if not rate.allowed:
        flash("The daily AI note-analysis allowance has been reached; local suggestions were used instead.", "warning")
        return ""
    return api_key


@app.route("/worship/presentation/import", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_presentation_import():
    capabilities = presentation_conversion_capabilities()

    def render_import_page():
        return render_template(
            "worship_presentation_import.html",
            presentation_capabilities=capabilities,
            presentation_max_bytes=MAX_PRESENTATION_BYTES,
        )

    if request.method == "GET":
        return render_import_page()
    if request.content_length and request.content_length > MAX_PRESENTATION_BYTES + 2 * 1024 * 1024:
        flash("Presentations must be 25 MB or smaller.", "warning")
        return render_import_page(), 413

    user_key = str(session.get("user_email") or get_client_ip())
    rate = check_rate_limit("worship_presentation_import:user", user_key, limit=12, window_seconds=3600)
    if not rate.allowed:
        flash("Too many presentations were imported recently. Please wait and try again.", "warning")
        response = app.make_response((render_import_page(), 429))
        response.headers["Retry-After"] = str(rate.retry_after)
        return response

    upload = request.files.get("presentation")
    original_filename = secure_filename(getattr(upload, "filename", ""))
    suffix = Path(original_filename).suffix.lower()
    if not upload or not original_filename or suffix not in {".pptx", ".pdf"}:
        flash("Choose a .pptx or PDF presentation.", "warning")
        return render_import_page(), 400
    if not capabilities.get(suffix.removeprefix("."), False):
        app.logger.error(
            "worship presentation import unavailable for %s; capabilities=%s",
            suffix,
            capabilities,
        )
        flash("Presentation importing is temporarily unavailable while the server is being updated.", "error")
        return render_import_page(), 503

    title = request.form.get("title", "").strip() or Path(original_filename).stem.replace("_", " ").replace("-", " ").strip()
    pasted_notes = request.form.get("sermon_notes", "").strip()[:MAX_SERMON_NOTES_CHARS]
    use_ai_highlights = _boolish(request.form.get("use_ai_highlights"))
    presentation_id = _make_unique_worship_song_id(title, "", _WORSHIP_PRESENTATION_TYPE)
    scope = _slugify_worship_token(_current_worship_scope()) or _DEFAULT_WORSHIP_SCOPE
    cleanup_item = {
        "id": presentation_id,
        "title": title,
        "type": _WORSHIP_PRESENTATION_TYPE,
        "presentation_storage_prefix": f"worship-presentations/{scope}/{presentation_id}",
    }
    stored_item = None
    try:
        with TemporaryDirectory(prefix="faithsparks-worship-import-") as temp_dir:
            source_path = Path(temp_dir) / f"source{suffix}"
            upload.save(source_path)
            if source_path.stat().st_size > MAX_PRESENTATION_BYTES:
                raise WorshipPresentationError("Presentations must be 25 MB or smaller.")
            rendered_paths = render_presentation(source_path, suffix, Path(temp_dir) / "rendered")
            extracted_notes = extract_pptx_speaker_notes(source_path) if suffix == ".pptx" else ""
            analysis_notes = pasted_notes
            if extracted_notes and extracted_notes not in analysis_notes:
                analysis_notes = "\n\n".join(part for part in (pasted_notes, extracted_notes) if part)
            highlight_api_key = _worship_notes_highlight_api_key(use_ai_highlights, analysis_notes)
            highlights = suggest_sermon_highlights(
                analysis_notes,
                api_key=highlight_api_key,
                model=os.getenv("WORSHIP_NOTES_MODEL", "gpt-4o-mini"),
            )
            original_path = _store_worship_presentation_asset(
                str(source_path), presentation_id, f"original{suffix}"
            )
            presentation_slides = []
            for index, rendered_path in enumerate(rendered_paths, 1):
                slide_id = f"slide-{index}"
                image_path = _store_worship_presentation_asset(
                    str(rendered_path), presentation_id, f"{slide_id}.jpg"
                )
                presentation_slides.append({
                    "id": slide_id,
                    "image_path": image_path,
                    "source_number": index,
                    "hidden": False,
                })
            stored_item = normalize_worship_song({
                "id": presentation_id,
                "title": title[:160],
                "type": _WORSHIP_PRESENTATION_TYPE,
                "parts": {},
                "arrangement": [],
                "presentation_slides": presentation_slides,
                "original_path": original_path,
                "original_filename": original_filename,
                "presentation_storage_prefix": f"worship-presentations/{scope}/{presentation_id}",
                "sermon_notes": analysis_notes,
                "ai_highlights_enabled": bool(highlight_api_key),
                "highlight_position": "after",
                "highlight_suggestions": [
                    {"id": f"highlight-{index}", "text": text, "enabled": False}
                    for index, text in enumerate(highlights, 1)
                ],
                "created_at": _worship_timestamp(),
                "created_by": session.get("user_email", ""),
            })
            save_worship_song(stored_item)
    except (WorshipPresentationError, RuntimeError, OSError) as exc:
        app.logger.warning("worship presentation import failed: %s", exc)
        _delete_worship_presentation_assets(stored_item or cleanup_item)
        if isinstance(exc, WorshipPresentationDependencyError):
            flash("Presentation importing is temporarily unavailable while the server is being updated.", "error")
            status = 503
        else:
            flash(str(exc), "error")
            status = 503 if isinstance(exc, RuntimeError) else 400
        return render_import_page(), status

    flash("Presentation imported. Review the slide order and choose any key points to project.", "success")
    return redirect(url_for("worship_presentation_edit", presentation_id=presentation_id))


@app.route("/worship/presentation/<presentation_id>", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_presentation_edit(presentation_id):
    item = get_worship_song(presentation_id)
    if not item or normalize_worship_song(item).get("type") != _WORSHIP_PRESENTATION_TYPE:
        abort(404)
    normalized = normalize_worship_song(item)
    if request.method == "POST":
        normalized["title"] = request.form.get("title", "").strip()[:160] or normalized["title"]
        normalized["sermon_notes"] = request.form.get("sermon_notes", "").strip()[:MAX_SERMON_NOTES_CHARS]
        slide_lookup = {slide["id"]: slide for slide in normalized.get("presentation_slides", [])}
        ordered_ids = [
            slide_id for slide_id in request.form.get("slide_order", "").split(",")
            if slide_id in slide_lookup
        ]
        ordered_ids.extend(slide_id for slide_id in slide_lookup if slide_id not in ordered_ids)
        visible_ids = set(request.form.getlist("visible_slides"))
        normalized["presentation_slides"] = [
            {**slide_lookup[slide_id], "hidden": slide_id not in visible_ids}
            for slide_id in ordered_ids
        ]
        enabled_highlights = set(request.form.getlist("enabled_highlights"))
        updated_highlights = []
        for highlight in normalized.get("highlight_suggestions", []):
            highlight_id = highlight["id"]
            text = re.sub(
                r"\s+", " ", request.form.get(f"highlight_text_{highlight_id}", highlight.get("text", ""))
            ).strip()
            if text:
                updated_highlights.append({
                    "id": highlight_id,
                    "text": text[:240],
                    "enabled": highlight_id in enabled_highlights,
                })
        normalized["highlight_suggestions"] = updated_highlights
        position = request.form.get("highlight_position", "after")
        normalized["highlight_position"] = position if position in {"before", "after"} else "after"
        if request.form.get("action") == "reanalyze":
            use_ai_highlights = _boolish(request.form.get("use_ai_highlights"))
            highlight_api_key = _worship_notes_highlight_api_key(
                use_ai_highlights, normalized["sermon_notes"]
            )
            suggestions = suggest_sermon_highlights(
                normalized["sermon_notes"],
                api_key=highlight_api_key,
                model=os.getenv("WORSHIP_NOTES_MODEL", "gpt-4o-mini"),
            )
            normalized["ai_highlights_enabled"] = bool(highlight_api_key)
            normalized["highlight_suggestions"] = [
                {"id": f"highlight-{index}", "text": text, "enabled": False}
                for index, text in enumerate(suggestions, 1)
            ]

        normalized["updated_at"] = _worship_timestamp()
        normalized["updated_by"] = session.get("user_email", "")
        save_worship_song(normalized)
        flash("Key points refreshed. Select the ones you want to project." if request.form.get("action") == "reanalyze" else "Presentation updated.", "success")
        return redirect(url_for("worship_presentation_edit", presentation_id=presentation_id))
    return render_template("worship_presentation_edit.html", item=normalized)


@app.route("/worship/presentation/<presentation_id>/original", methods=["GET"])
@login_required
def worship_presentation_original(presentation_id):
    item = get_worship_song(presentation_id)
    normalized = normalize_worship_song(item or {})
    if normalized.get("type") != _WORSHIP_PRESENTATION_TYPE or not normalized.get("original_path"):
        abort(404)
    asset_path = normalized["original_path"]
    local_asset = _local_worship_presentation_path(asset_path)
    download_name = normalized.get("original_filename") or f"{presentation_id}{Path(asset_path).suffix}"
    if local_asset:
        return send_file(local_asset, as_attachment=True, download_name=download_name)
    media_url = signed_url_for_path(asset_path, minutes=5)
    if not media_url:
        return Response("Original presentation temporarily unavailable", status=503)
    return redirect(media_url)


def _worship_resource_for_song(song: dict, resource_id: str) -> dict | None:
    return next(
        (resource for resource in normalize_worship_song(song).get("resources", []) if resource.get("id") == resource_id),
        None,
    )


@app.route("/worship/song/<song_id>/resources", methods=["GET"])
@login_required
def worship_song_resources(song_id):
    song = get_worship_song(song_id)
    if not song:
        abort(404)
    return render_template(
        "worship_resources.html",
        song=normalize_worship_song(song),
        can_edit=_worship_can_edit(),
        keys=_WORSHIP_CHART_KEYS,
        source_types=sorted(_WORSHIP_RESOURCE_SOURCES),
    )


@app.route("/worship/song/<song_id>/resources/add", methods=["POST"])
@login_required
@worship_editor_required
def worship_song_resource_add(song_id):
    song = get_worship_song(song_id)
    if not song:
        abort(404)
    normalized = normalize_worship_song(song)
    kind = str(request.form.get("kind") or "link").strip().lower()
    if kind not in _WORSHIP_RESOURCE_KINDS:
        kind = "other"
    source_url = _safe_https_url(request.form.get("source_url") or "")
    chart_text = str(request.form.get("chart_text") or "")[:80_000]
    upload = request.files.get("file")
    has_upload = bool(upload and getattr(upload, "filename", ""))
    if (has_upload or chart_text) and not _boolish(request.form.get("rights_confirmed")):
        flash("Confirm that your church is permitted to store and use this chart.", "warning")
        return redirect(url_for("worship_song_resources", song_id=song_id))
    if request.form.get("source_url") and not source_url:
        flash("Source links must be valid HTTPS links.", "warning")
        return redirect(url_for("worship_song_resources", song_id=song_id))

    resource_id = uuid.uuid4().hex
    filename = ""
    storage_path = ""
    mime_type = "text/plain" if chart_text else "application/octet-stream"
    size = len(chart_text.encode("utf-8")) if chart_text else 0
    digest = hashlib.sha256(chart_text.encode("utf-8")).hexdigest() if chart_text else ""
    temp_path = ""
    chart_cleanup: dict[str, object] = {}
    try:
        if has_upload:
            filename = secure_filename(upload.filename)[:180]
            suffix = Path(filename).suffix.lower()
            if suffix not in {".pdf", ".cho", ".chordpro", ".pro", ".txt"}:
                raise ValueError("Upload a PDF, ChordPro (.cho/.chordpro/.pro), or text chart.")
            temp = NamedTemporaryFile(delete=False, suffix=suffix)
            temp_path = temp.name
            temp.close()
            upload.save(temp_path)
            size = os.path.getsize(temp_path)
            if size <= 0 or size > _MAX_WORSHIP_RESOURCE_BYTES:
                raise ValueError("Song resources must be between 1 byte and 20 MB.")
            with open(temp_path, "rb") as source:
                raw = source.read()
            digest = hashlib.sha256(raw).hexdigest()
            if suffix == ".pdf":
                if not raw.startswith(b"%PDF-"):
                    raise ValueError("That file is not a valid PDF.")
                kind = "pdf"
                mime_type = "application/pdf"
                storage_path = _store_worship_resource_asset(temp_path, song_id, resource_id, filename)
            else:
                try:
                    chart_text = raw.decode("utf-8-sig")[:80_000]
                except UnicodeDecodeError as exc:
                    raise ValueError("Chord text files must use UTF-8 text.") from exc
                kind = "chordpro"
                mime_type = "text/plain; charset=utf-8"
        if chart_text and _boolish(request.form.get("auto_clean_chart"), True):
            chart_cleanup = clean_pasted_chord_chart(chart_text)
            chart_text = str(chart_cleanup.get("chart") or chart_text)[:80_000]
            size = len(chart_text.encode("utf-8"))
            digest = hashlib.sha256(chart_text.encode("utf-8")).hexdigest()
            kind = "chordpro"
            mime_type = "text/plain; charset=utf-8"
        if not (storage_path or source_url or chart_text):
            raise ValueError("Add a PDF, chord chart text, or source link.")
        if digest and any(resource.get("sha256") == digest for resource in normalized.get("resources", [])):
            raise ValueError("That exact resource is already saved for this song.")
        extracted_metadata = chart_cleanup.get("metadata") if isinstance(chart_cleanup.get("metadata"), dict) else {}
        resource = {
            "id": resource_id,
            "kind": kind,
            "title": str(request.form.get("title") or filename or "Chord resource").strip()[:160],
            "filename": filename,
            "storage_path": storage_path,
            "source_url": source_url,
            "source_type": str(request.form.get("source_type") or "other").strip().lower(),
            "license_note": str(request.form.get("license_note") or "").strip()[:500],
            "key": normalize_key(request.form.get("key") or extracted_metadata.get("key") or normalized.get("key") or ""),
            "capo": str(request.form.get("capo") or "").strip()[:20],
            "arrangement": str(request.form.get("arrangement") or "").strip()[:120],
            "mime_type": mime_type,
            "size": size,
            "sha256": digest,
            "chart_text": chart_text,
            "bpm": str(extracted_metadata.get("bpm") or "")[:8],
            "time_signature": str(extracted_metadata.get("time_signature") or "")[:12],
            "writers": str(extracted_metadata.get("writers") or "")[:500],
            "themes": str(extracted_metadata.get("themes") or "")[:500],
            "scripture": str(extracted_metadata.get("scripture") or "")[:500],
            "created_at": _worship_timestamp(),
            "created_by": session.get("user_email", ""),
        }
        normalized["resources"] = [*normalized.get("resources", []), resource]
        normalized["ccli_song_number"] = (
            request.form.get("ccli_song_number")
            or extracted_metadata.get("ccli_song_number")
            or normalized.get("ccli_song_number", "")
        )
        normalized["copyright_notice"] = request.form.get("copyright_notice", normalized.get("copyright_notice", ""))
        save_worship_song(normalized)
    except (ValueError, RuntimeError) as exc:
        if storage_path:
            _delete_worship_resource_asset(song_id, {"id": resource_id, "storage_path": storage_path})
        flash(str(exc), "error")
        return redirect(url_for("worship_song_resources", song_id=song_id))
    finally:
        if temp_path:
            try:
                os.unlink(temp_path)
            except OSError:
                pass
    if chart_cleanup.get("changed"):
        flash("Song resource saved and the pasted page was cleaned into a musician-ready chart.", "success")
    else:
        flash("Song resource saved to this church library.", "success")
    return redirect(url_for("worship_song_resources", song_id=song_id))


@app.route("/worship/song/<song_id>/resources/metadata", methods=["POST"])
@login_required
@worship_editor_required
def worship_song_resource_metadata(song_id):
    song = get_worship_song(song_id)
    if not song:
        abort(404)
    normalized = normalize_worship_song(song)
    normalized["ccli_song_number"] = request.form.get("ccli_song_number", "")
    normalized["copyright_notice"] = request.form.get("copyright_notice", "")
    save_worship_song(normalized)
    flash("Song licensing metadata updated.", "success")
    return redirect(url_for("worship_song_resources", song_id=song_id))


@app.route("/worship/song/<song_id>/resources/<resource_id>/delete", methods=["POST"])
@login_required
@worship_editor_required
def worship_song_resource_delete(song_id, resource_id):
    song = get_worship_song(song_id)
    if not song:
        abort(404)
    normalized = normalize_worship_song(song)
    resource = _worship_resource_for_song(normalized, resource_id)
    if not resource:
        abort(404)
    _delete_worship_resource_asset(song_id, resource)
    normalized["resources"] = [item for item in normalized.get("resources", []) if item.get("id") != resource_id]
    save_worship_song(normalized)
    flash("Song resource removed.", "success")
    return redirect(url_for("worship_song_resources", song_id=song_id))


@app.route("/worship/song/<song_id>/resources/<resource_id>/download", methods=["GET"])
@login_required
def worship_song_resource_download(song_id, resource_id):
    song = get_worship_song(song_id)
    resource = _worship_resource_for_song(song or {}, resource_id)
    if not resource or not _valid_worship_resource_storage_path(song_id, resource):
        abort(404)
    asset_path = resource["storage_path"]
    local_asset = _local_worship_resource_path(asset_path)
    download_name = resource.get("filename") or f"{song_id}-{resource_id}.pdf"
    if local_asset:
        response = send_file(local_asset, as_attachment=True, download_name=download_name)
    else:
        signed = signed_url_for_path(asset_path, minutes=5)
        if not signed:
            return Response("Resource temporarily unavailable", status=503)
        response = redirect(signed)
    response.headers["Cache-Control"] = "private, no-store"
    return response


def _worship_chord_chart_subtitle(resource_title: str, source_key: str, shown_key: str) -> str:
    resource_title = str(resource_title or "").strip()
    title_has_key = bool(shown_key and re.search(
        rf"\bkey\s+(?:of\s+)?{re.escape(shown_key)}(?![A-Za-z0-9#b])",
        resource_title,
        flags=re.I,
    ))
    subtitle = resource_title
    if source_key and shown_key and source_key != shown_key:
        provider_match = re.match(
            rf"^\s*key\s+(?:of\s+)?{re.escape(source_key)}\s+from\s+(.+?)\s*$",
            resource_title,
            flags=re.I,
        )
        if provider_match:
            subtitle = f"{provider_match.group(1)} chart"
        return (
            f"{subtitle} · Transposed {source_key} to {shown_key}"
            if subtitle else f"Transposed {source_key} to {shown_key}"
        )
    if shown_key and not title_has_key:
        return f"{subtitle} · Key {shown_key}" if subtitle else f"Key {shown_key}"
    return subtitle


def _worship_chord_chart_context_for_song(song: dict, resource_id: str, requested_key: str = "") -> dict:
    song = normalize_worship_song(song)
    resource = _worship_resource_for_song(song, resource_id)
    if not resource or not resource.get("chart_text"):
        abort(404)
    cleanup = clean_pasted_chord_chart(resource["chart_text"])
    chart_metadata = cleanup.get("metadata") if isinstance(cleanup.get("metadata"), dict) else {}
    chart_metadata = {
        **chart_metadata,
        **{name: resource.get(name) for name in ("bpm", "time_signature", "writers", "themes", "scripture") if resource.get(name)},
    }
    if song.get("ccli_song_number") and not chart_metadata.get("ccli_song_number"):
        chart_metadata["ccli_song_number"] = song["ccli_song_number"]
    source_key = resource.get("key") or chart_metadata.get("key") or song.get("key") or ""
    target_key = normalize_key(requested_key or source_key)
    chart = str(cleanup.get("chart") or resource["chart_text"])
    error = ""
    if target_key and source_key and target_key != source_key:
        try:
            chart = transpose_chart(chart, source_key, target_key)
        except ValueError as exc:
            error = str(exc)
    target_keys = tuple(f"{key}m" for key in _WORSHIP_KEY_CHOICES) if source_key.endswith("m") else _WORSHIP_KEY_CHOICES
    shown_key = target_key or source_key
    title_has_key = bool(shown_key and re.search(
        rf"\bkey\s+(?:of\s+)?{re.escape(shown_key)}(?![A-Za-z0-9#b])",
        str(resource.get("title") or ""), flags=re.I,
    ))
    chart_subtitle = _worship_chord_chart_subtitle(
        resource.get("title") or "", source_key, shown_key
    )
    return {
        "song": song,
        "resource": resource,
        "chart_sections": parse_chord_chart(chart),
        "source_key": source_key,
        "target_key": shown_key,
        "keys": target_keys,
        "error": error,
        "chart_metadata": chart_metadata,
        "display_key_in_meta": not title_has_key,
        "chart_subtitle": chart_subtitle,
    }


def _worship_chord_chart_context(song_id: str, resource_id: str, requested_key: str = "") -> dict:
    return _worship_chord_chart_context_for_song(
        get_worship_song(song_id) or {},
        resource_id,
        requested_key,
    )


@app.route("/worship/song/<song_id>/resources/<resource_id>/chart", methods=["GET"])
@login_required
def worship_song_resource_chart(song_id, resource_id):
    context = _worship_chord_chart_context(song_id, resource_id, request.args.get("key", ""))
    context["pdf_url"] = url_for(
        "worship_song_resource_chart_pdf", song_id=song_id, resource_id=resource_id,
        key=context["target_key"],
    )
    return render_template("worship_chord_chart.html", **context)


@app.route("/worship/song/<song_id>/resources/<resource_id>/chart.pdf", methods=["GET"])
@login_required
def worship_song_resource_chart_pdf(song_id, resource_id):
    from faithsparks.services.chord_chart_pdf import build_chord_chart_pdf

    context = _worship_chord_chart_context(song_id, resource_id, request.args.get("key", ""))
    pdf = build_chord_chart_pdf(
        song=context["song"], resource=context["resource"], sections=context["chart_sections"],
        target_key=context["target_key"], metadata=context["chart_metadata"],
        subtitle=context["chart_subtitle"],
    )
    filename = secure_filename(
        f"{context['song'].get('title') or 'chord-chart'}-{context['target_key'] or 'original'}-chord-chart.pdf"
    )
    response = send_file(pdf, as_attachment=True, download_name=filename, mimetype="application/pdf")
    response.headers["Cache-Control"] = "private, no-store"
    return response


@app.route("/worship/musician-link", methods=["POST"])
@login_required
def worship_musician_link():
    scope_changed = _worship_scope_changed_response()
    if scope_changed is not None:
        return scope_changed
    setlist_id = request.form.get("setlist_id", "").strip()
    setlist = _get_worship_setlist(setlist_id) if setlist_id else None
    if setlist:
        song_ids = [str(value) for value in setlist.get("songs", [])]
        name = setlist.get("name") or setlist.get("date") or "Musician Packet"
    else:
        selected = _resolve_selected_worship_items(
            request.form.get("song_order", ""), request.form.getlist("song_ids"), prefer_direct=True
        )
        song_ids = [item.get("id", "") for item in selected]
        name = request.form.get("name", "") or "Musician Packet"
    if not song_ids:
        return jsonify({"ok": False, "error": "Select at least one item."}), 400
    token = _make_worship_musician_token(scope=_current_worship_scope(), song_ids=song_ids, name=name)
    return jsonify({"ok": True, "url": url_for("worship_musician_packet", token=token, _external=True)})


@app.route("/worship/musician", methods=["GET"])
@login_required
def worship_musician_packet():
    try:
        capability = _load_worship_musician_token(request.args.get("token", ""))
    except BadData:
        return Response("This musician packet link is invalid or expired.", status=410)
    if capability["scope"] != _current_worship_scope():
        return Response("Switch to the church library that created this musician packet, then reopen the link.", status=403)
    items = [
        normalized
        for item in _resolve_worship_ids_for_scope(capability["song_ids"], capability["scope"])
        if (normalized := normalize_worship_song(item)).get("type") not in _WORSHIP_NON_SONG_TYPES
    ]
    return render_template("worship_musician.html", name=capability["name"], items=items)


def _worship_licensing_rows() -> list[dict]:
    rows = []
    for raw_song in list_worship_songs():
        song = normalize_worship_song(raw_song)
        if song.get("type") in _WORSHIP_NON_SONG_TYPES:
            continue
        resources = song.get("resources", [])
        source_names = {r.get("source_type", "other") for r in resources}
        song_sources = song.get("sources") if isinstance(song.get("sources"), dict) else {}
        for label, source_url in song_sources.items():
            hostname = (urlparse(str(source_url or "")).hostname or "").removeprefix("www.")
            if hostname:
                source_names.add(f"{label.replace('_url', '').replace('_', ' ')}: {hostname}")
        source_names = sorted(source_names)
        rows.append({
            "title": song.get("title", ""), "artist": song.get("artist", ""),
            "ccli_song_number": song.get("ccli_song_number", ""),
            "copyright_notice": song.get("copyright_notice", ""),
            "resource_count": len(resources), "sources": ", ".join(source_names),
            "last_used": str(song.get("last_used") or ""),
            "missing": ", ".join(label for value, label in (
                (song.get("ccli_song_number"), "CCLI #"),
                (song.get("copyright_notice"), "copyright"),
                (source_names, "source/resource"),
            ) if not value),
            "id": song.get("id", ""),
        })
    return sorted(rows, key=lambda row: (row["title"].casefold(), row["artist"].casefold()))


@app.route("/worship/licensing", methods=["GET"])
@login_required
def worship_licensing():
    return render_template("worship_licensing.html", rows=_worship_licensing_rows())


def _spreadsheet_safe_cell(value):
    """Prevent imported metadata from becoming a spreadsheet formula."""
    if isinstance(value, str):
        stripped = value.lstrip()
        if stripped.startswith(("=", "+", "-", "@", "\ufeff")) or value.startswith(("\t", "\r", "\n")):
            return "'" + value
    return value


@app.route("/worship/licensing.csv", methods=["GET"])
@login_required
def worship_licensing_csv():
    output = StringIO()
    fields = ["title", "artist", "ccli_song_number", "copyright_notice", "resource_count", "sources", "last_used", "missing"]
    writer = csv.DictWriter(output, fieldnames=fields)
    writer.writeheader()
    for row in _worship_licensing_rows():
        writer.writerow({field: _spreadsheet_safe_cell(row.get(field, "")) for field in fields})
    return Response(
        output.getvalue(), mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=worship-licensing.csv", "Cache-Control": "private, no-store"},
    )


@app.route("/worship/getting-started", methods=["GET"])
@login_required
def worship_getting_started():
    return render_template("worship_getting_started.html")


@app.route("/worship/getting-started/song-import", methods=["GET"])
@login_required
def worship_song_import_getting_started():
    return render_template("worship_song_import_getting_started.html")


@app.route("/worship/getting-started/music-chord-charts", methods=["GET"])
@login_required
def worship_music_getting_started():
    return render_template("worship_music_getting_started.html")


@app.route("/worship/getting-started/run-service", methods=["GET"])
@login_required
def worship_service_getting_started():
    return render_template("worship_service_getting_started.html")


@app.route("/worship/getting-started/presentations", methods=["GET"])
@login_required
def worship_presentation_getting_started():
    return render_template("worship_presentation_getting_started.html")


@app.route("/worship/add", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_add():
    if request.method == "POST":
        # Overwrite confirmation branch
        if request.form.get("overwrite"):
            pending_token = session.get("pending_worship_token", "")
            try:
                pending_payload = _load_pending_worship_song(pending_token)
            except RuntimeError as exc:
                app.logger.warning("worship_add overwrite load failed: %s", exc)
                flash("The saved import could not be loaded right now. Please try again.", "error")
                return render_template("worship_add.html", conflict_song=None,
                                       backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 503
            if pending_payload:
                pending = pending_payload.get("song") or {}
                used_fallback = bool(pending_payload.get("used_fallback"))
                fallback_reason = str(pending_payload.get("fallback_reason") or "")
                try:
                    save_worship_song(pending)
                except RuntimeError as exc:
                    app.logger.warning("worship_add overwrite save failed: %s", exc)
                    flash("The song could not be overwritten right now. Your import is still available; please retry.", "error")
                    return render_template("worship_add.html", conflict_song=pending,
                                           backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 503
                _delete_pending_worship_song(pending_token)
                session.pop("pending_worship_token", None)
                if used_fallback:
                    flash(f"'{pending['title']}' overwritten. {fallback_reason or 'Faith Sparks auto-structured the sections.'} Please review.", "success")
                else:
                    flash(f"'{pending['title']}' overwritten.", "success")
                return redirect(url_for("worship"))
            flash("Nothing to overwrite.", "warning")
            return redirect(url_for("worship_add", mode="manual"))

        title = request.form.get("title", "").strip()
        artist = request.form.get("artist", "").strip()
        version = request.form.get("version", "").strip()
        key = request.form.get("key", "").strip()
        song_type = request.form.get("type", "song").strip() or "song"
        background = request.form.get("background", "").strip()
        if background and not _valid_worship_background(background):
            flash("Choose a background from the approved worship library.", "warning")
            return redirect(url_for("worship_add", mode="manual"))

        part_names = request.form.getlist("part_name")
        part_lines_raw = request.form.getlist("part_lines")
        arrangement_raw = request.form.get("arrangement", "")

        if not title:
            flash("Title is required.", "warning")
            return redirect(url_for("worship_add", mode="manual"))

        if not _boolish(request.form.get("rights_confirmed")):
            flash("Confirm that your church has permission to store and use this material.", "warning")
            return redirect(url_for("worship_add", mode="manual"))

        parts = {}
        slide_breaks = {}
        for name, lines_text in zip(part_names, part_lines_raw):
            name = _canonical_part_key(name)
            if not name:
                continue
            lines, breaks = _part_text_to_lines_and_breaks(lines_text)
            if not lines:
                continue
            if name not in parts:
                parts[name] = lines
                slide_breaks[name] = breaks
            else:
                # Same part typed twice: merge new lines only.
                parts[name].extend(line for line in lines if line not in parts[name])

        arrangement = [a.strip() for a in arrangement_raw.split(",") if a.strip()]

        song_id = _worship_song_id_base(title, artist, version) or "untitled-song"
        song = normalize_worship_song({
            "id": song_id,
            "title": title,
            "artist": artist,
            "version": version,
            "key": key,
            "type": song_type,
            "background": background,
            "ccli_song_number": request.form.get("ccli_song_number", ""),
            "copyright_notice": request.form.get("copyright_notice", ""),
            "import_rights_confirmed": True,
            "import_rights_confirmed_at": _worship_timestamp(),
            "import_rights_confirmed_by": str(session.get("user_email") or ""),
            "import_rights_confirmed_church": str(session.get("worship_church_id") or ""),
            "parts": parts,
            "slide_breaks": slide_breaks,
            "arrangement": arrangement,
        })

        if not song["parts"]:
            flash("Add at least one song part with lyrics.", "warning")
            return redirect(url_for("worship_add", mode="manual"))

        # Re-adding an existing song routes through the overwrite/conflict screen
        # rather than silently creating title-2, title-3, ...
        try:
            existing_song = get_worship_song(song_id)
            if existing_song:
                session["pending_worship_token"] = _store_pending_worship_song(song, False, "")
                return redirect(url_for("worship_add", conflict=song_id))
            save_worship_song(song)
        except RuntimeError as exc:
            app.logger.warning("worship_add persistence failed: %s", exc)
            flash("The song library is temporarily unavailable. Please try again.", "error")
            return render_template("worship_add.html", conflict_song=None,
                                   backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 503
        flash(f"'{title}' saved.", "success")
        return redirect(url_for("worship"))

    conflict_song = None
    conflict_id = request.args.get("conflict", "")
    if conflict_id:
        try:
            conflict_song = get_worship_song(conflict_id)
        except RuntimeError as exc:
            app.logger.warning("worship_add conflict lookup failed: %s", exc)
            flash("The song library is temporarily unavailable. Please try again.", "error")
            return render_template("worship_add.html", conflict_song=None,
                                   backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 503
    return render_template("worship_add.html", conflict_song=conflict_song,
                            backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config())


WORSHIP_PARSE_MAX_CHARS = 15_000  # what the AI sees; a real song is well under this


def _parse_worship_lyrics_claude(prompt: str, api_key: str) -> dict:
    """Parse lyrics with Claude. Returns a parsed dict or raises."""
    import anthropic
    model = os.environ.get("WORSHIP_PARSE_MODEL", "claude-sonnet-4-6")
    client = anthropic.Anthropic(api_key=api_key, max_retries=1)
    msg = client.messages.create(
        model=model,
        max_tokens=4096,
        temperature=0,
        system="You are a worship song librarian. Output ONLY valid JSON — no prose, no markdown fences.",
        # Newer Claude models require the conversation to end with a user turn
        # and reject the older assistant-prefill JSON technique.
        messages=[{"role": "user", "content": prompt}],
    )
    text = "".join(
        block.text for block in msg.content if getattr(block, "type", None) == "text"
    )
    raw_json = _clean_ai_json_response(text)
    app.logger.info("worship_add_parse: Claude (%s) returned %d chars", model, len(raw_json))
    return json.loads(raw_json)


def _parse_worship_lyrics_openai(prompt: str, api_key: str) -> dict:
    """Parse lyrics with OpenAI gpt-4o, with a gpt-4o-mini repair pass. Returns a parsed dict or raises."""
    from openai import OpenAI
    client = OpenAI(api_key=api_key, max_retries=1)
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a worship song librarian. Output only valid JSON."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
        max_tokens=4000,
    )
    if response.choices[0].finish_reason == "length":
        app.logger.warning("worship_add_parse: gpt-4o hit max_tokens, response truncated")
    raw_json = _clean_ai_json_response(response.choices[0].message.content)
    app.logger.info("worship_add_parse: gpt-4o returned %d chars", len(raw_json))
    try:
        return json.loads(raw_json)
    except json.JSONDecodeError:
        if not ai_budget_ok("worship_import", UNITS["mini"]):
            raise
        repair_prompt = (
            "Repair this malformed response into valid JSON only.\n\n"
            "Return the same worship song schema with id, title, artist, version, "
            "key, type, parts, and arrangement.\n"
            "Do not add markdown or explanation.\n\n"
            f"Malformed response:\n{raw_json}\n"
        )
        repaired = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": repair_prompt}],
            temperature=0,
            response_format={"type": "json_object"},
            max_tokens=4000,
        )
        return json.loads(_clean_ai_json_response(repaired.choices[0].message.content))


@app.route("/worship/add/parse", methods=["POST"])
@login_required
@worship_editor_required
def worship_add_parse():
    if request.content_length and request.content_length > 180_000:
        flash("That import is too large. Please paste only the song lyrics.", "warning")
        return render_template("worship_add.html", conflict_song=None,
                               backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 413
    raw_lyrics = request.form.get("raw_lyrics", "").strip()
    import_url = request.form.get("import_url", "").strip()
    validation_text = request.form.get("validation_text", "").strip()
    validation_url = request.form.get("validation_url", "").strip()
    title = request.form.get("title", "").strip()
    artist = request.form.get("artist", "").strip()
    version = request.form.get("version", "").strip()
    key = request.form.get("key", "").strip()
    submitted_title, submitted_artist = title, artist
    submitted_version, submitted_key = version, key
    save_chord_sheet = _boolish(request.form.get("save_chord_sheet"))

    if not _boolish(request.form.get("rights_confirmed")):
        flash("Confirm that your church has permission to store and use the imported lyrics or chart material.", "warning")
        return render_template(
            "worship_add.html",
            conflict_song=None,
            backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config(),
        ), 400

    user_key = str(session.get("user_email") or get_client_ip())
    user_rate = check_rate_limit("worship_import:user", user_key, limit=10, window_seconds=3600)
    ip_rate = check_rate_limit("worship_import:ip", get_client_ip(), limit=30, window_seconds=3600)
    if not user_rate.allowed or not ip_rate.allowed:
        retry_after = max(user_rate.retry_after, ip_rate.retry_after)
        flash("Too many song imports were requested. Please wait a little and try again.", "warning")
        response = app.make_response((render_template(
            "worship_add.html", conflict_song=None,
            backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()
        ), 429))
        response.headers["Retry-After"] = str(retry_after)
        return response

    if len(raw_lyrics) > 60_000:
        flash("That paste is too large. Please include only the song page or lyrics.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    if len(validation_text) > 60_000:
        flash("That validation paste is too large. Please include only the chord or lyric sheet.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    if import_url:
        try:
            fetched_text = _fetch_worship_import_text(import_url)
        except Exception as e:
            app.logger.warning("worship_add_parse: import failed: %s", e, exc_info=True)
            flash("Could not read that song link. Please paste the lyrics directly and try again.", "error")
            return redirect(url_for("worship_add", mode="import"))
        raw_lyrics = "\n\n".join(part for part in [raw_lyrics, fetched_text] if part)

    if validation_url and not validation_text:
        try:
            fetched_validation = _fetch_worship_import_text(validation_url)
        except Exception as e:
            app.logger.warning("worship_add_parse: validation import failed: %s", e, exc_info=True)
            flash("The song source was readable, but the validation link was not. Paste the chord sheet instead or validate after saving.", "warning")
            fetched_validation = ""
        validation_text = "\n\n".join(part for part in [validation_text, fetched_validation] if part)

    if len(raw_lyrics) > 60_000 or len(raw_lyrics.splitlines()) > 1_200:
        flash("That song page is too large to import. Please paste only the lyrics.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    if not raw_lyrics:
        flash("Paste lyrics or enter a song page link to parse.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    cleaned_paste = _clean_lyrics_site_paste(raw_lyrics, title, artist)
    parse_lyrics = str(cleaned_paste.get("lyrics") or "").strip()
    if not parse_lyrics:
        flash("No song lyrics were found in that paste. Copy the labelled lyrics section and try again.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    # AZLyrics (and similar sites) wrap each lyric line in its own <div>, so a
    # copy-paste produces a blank line between EVERY lyric line, not just between
    # stanzas. Detect this: if ≥40% of the lines are blank, we have the
    # every-line-blank format. Strip all blanks so gpt-4o sees consecutive text.
    all_lines = parse_lyrics.splitlines()
    blank_count = sum(1 for ln in all_lines if not ln.strip())
    if all_lines and blank_count / len(all_lines) >= 0.40:
        parse_lyrics = "\n".join(ln for ln in all_lines if ln.strip())
        app.logger.info("worship_add_parse: stripped every-line-blanks (%d blanks removed)", blank_count)

    title = title or cleaned_paste.get("title", "")
    artist = artist or cleaned_paste.get("artist", "")
    key = key or cleaned_paste.get("key", "")
    app.logger.info("worship_add_parse: cleaned lyrics (%d chars, %d lines)",
                    len(parse_lyrics), parse_lyrics.count("\n"))
    if len(parse_lyrics) > WORSHIP_PARSE_MAX_CHARS:
        flash("Those lyrics are longer than one song. Please paste a single song.", "warning")
        return redirect(url_for("worship_add", mode="import"))

    anthropic_key = os.environ.get("ANTHROPIC_API_KEY")
    openai_key = os.environ.get("OPENAI_API_KEY")

    prompt = f"""You are a worship song librarian. Parse the following song lyrics into structured JSON for a slide builder.

Title: {title or '(infer from lyrics)'}
Artist: {artist or '(unknown)'}
Version/arrangement note: {version or '(unknown)'}
Key: {key or '(unknown)'}

Lyrics:
{parse_lyrics}

Return ONLY valid JSON — no markdown fences, no explanation — in this exact format:
{{
  "id": "<slugified-title>",
  "title": "<title>",
  "artist": "<artist or empty string>",
  "version": "<version or arrangement note, or empty string>",
  "key": "<key or empty string>",
  "type": "song",
  "parts": {{
    "verse1": ["line 1", "line 2", "line 3", "line 4"],
    "chorus": ["line 1", "line 2", "line 3", "line 4"],
    "bridge": ["line 1", "line 2", "line 3", "line 4"]
  }},
  "arrangement": ["verse1", "chorus", "verse2", "chorus", "bridge", "bridge", "chorus"]
}}

CRITICAL RULES — read carefully before outputting:

DEDUPLICATION (most important rule):
- Each unique lyric section is stored ONCE in parts, then referenced as many times as needed in arrangement.
- If the chorus appears 3 times in the song, parts has ONE "chorus" entry and arrangement lists "chorus" three times.
- If a bridge repeats 2-3 times in a row, store it ONCE in parts and repeat the key in arrangement. Do NOT create bridge2, bridge3, bridge4 for repetitions of the same content.
- Only create numbered variants (chorus2, bridge2) when the lyric content is GENUINELY DIFFERENT — different words, not just a repeat.

STANZA BOUNDARIES:
- Blank lines, when present, separate stanzas — treat them as hard boundaries.
- The lyrics may arrive with NO blank line separators (copy-paste from web pages often strips whitespace). In that case, identify recurring blocks first, then group the unique passages between them by complete lyrical thought.
- A verse or chorus may contain 4, 5, 6, 8, or more lines. NEVER split a section merely because it reached four lines.
- NEVER identify a bridge merely because a unique block occurs after the second chorus. Use its lyrical function. A contrasting refrain that resolves with the same line as the main chorus is usually chorus2.
- Never split a stanza mid-thought across multiple parts.
- Rendered chord charts may put a chord symbol in the MIDDLE of a lyric line or even a word. Rejoin those fragments into the natural lyric line: "wo" + chord + "rds" becomes "words"; "How could" + chord + "I express" becomes "How could I express". Never preserve syllable-break notation such as "hal - le - lu - jah".
- Ignore non-lyric performance headings such as Intro, Turn, Channel, Channel 2, and Instrumental. "REPEAT CHORUS" adds one chorus occurrence to arrangement. "Alt Chorus" is a separate chorus only when its words differ.

COMPLETENESS AND ARRANGEMENT:
- Every unique lyric line in the source must be represented in parts. Do not drop lines or truncate stanzas.
- Arrangement must follow the occurrences actually printed in the source, in order. Do not invent performance repeats. If a section is printed once, list it once unless an explicit section/repeat marker says otherwise.
- Count the lines. If verse 2 has 4 lines in the source, it must have 4 lines in the output.

NEAR-DUPLICATE SECTIONS:
- If the same section repeats with only minor lyric variations (e.g., an extra "Oh," at the start, or a slightly different last line), treat them as the SAME part. Use the most complete version as the canonical text.

OTHER RULES:
- id: title lowercased, spaces/special chars replaced by hyphens, no leading/trailing hyphens
- parts keys: use verse1, verse2, verse3, chorus, chorus2, bridge, pre_chorus, tag, outro, intro as appropriate
- Label by musical function, not merely by position: traditional hymn stanzas remain verses. A modern repeated response added after the hymn stanzas is usually a bridge, especially when the song has no recurring chorus between verses.
- When that modern response has meaningful lyric variants (for example, "I bow" followed later by "I stand"), use bridge and bridge2 rather than chorus and chorus2.
- each part value is an array of individual lyric lines (no blank strings)
- preserve apostrophes and contractions exactly as written
- ignore ALL website boilerplate: recommendations, ads, copyright, navigation, "You May Also Like", writer credits, album info
- type is always "song"
"""

    used_fallback_parser = False
    fallback_reason = ""

    # Explicit section labels are authoritative and need no model call. Parsing
    # those locally also avoids provider copyright filters and truncated JSON.
    parsed = _parse_labeled_worship_lyrics(parse_lyrics, title, artist, version, key)
    if parsed:
        local_song = normalize_worship_song(parsed)
        if (
            len(local_song.get("parts", {})) < 2
            or _looks_like_chord_fragmented_worship_parse(local_song, parse_lyrics)
            or _looks_under_arranged_worship_parse(local_song, parse_lyrics)
        ):
            parsed = None
        else:
            app.logger.info("worship_add_parse: used deterministic labelled-source parser")

    # Unlabelled sources still use Claude first, then OpenAI, then the local
    # heuristic parser.
    if parsed is None and anthropic_key and ai_budget_ok("worship_import", UNITS["gpt4o"]):
        try:
            parsed = _parse_worship_lyrics_claude(prompt, anthropic_key)
        except Exception as e:
            app.logger.warning("worship_add_parse: Claude parse failed (%s), trying next provider: %s",
                               type(e).__name__, e, exc_info=True)

    if parsed is None and openai_key and ai_budget_ok("worship_import", UNITS["gpt4o"]):
        try:
            parsed = _parse_worship_lyrics_openai(prompt, openai_key)
        except Exception as e:
            app.logger.error("worship_add_parse: OpenAI parse failed: %s", e, exc_info=True)

    if parsed is None:
        parsed = _fallback_parse_worship_lyrics(parse_lyrics, title, artist, version, key)
        if not parsed:
            if not (anthropic_key or openai_key):
                flash("No AI key is configured and the local parser could not find song sections.", "error")
            else:
                flash("We couldn't structure those lyrics yet. Please check the text and try again.", "error")
            return redirect(url_for("worship_add", mode="import"))
        fallback_reason = "AI parsing was unavailable, so Faith Sparks auto-structured the sections."
        flash(fallback_reason, "warning")
        used_fallback_parser = True

    # Validate on the NORMALIZED song, not the raw model output: normalization
    # canonicalizes part keys and aligns the arrangement to them, so a model that
    # returns e.g. arrangement ["Chorus"] with parts {"chorus": [...]} (case/spacing
    # mismatch) is no longer falsely flagged "incomplete" and bounced to the fallback.
    song = normalize_worship_song(parsed) if isinstance(parsed, dict) else {"parts": {}, "arrangement": []}
    song = _polish_worship_line_capitalization(song, parse_lyrics)
    song = _apply_explicit_worship_arrangement(song, parse_lyrics)
    exploded = _looks_like_line_exploded_worship_parse(song)
    chord_fragmented = _looks_like_chord_fragmented_worship_parse(song, parse_lyrics)
    under_arranged = _looks_under_arranged_worship_parse(song, parse_lyrics)
    invented_repeats = _looks_like_invented_worship_repeats(song, parse_lyrics)
    app.logger.info("worship_add_parse: parts=%s arrangement_len=%d exploded=%s chord_fragmented=%s under_arranged=%s invented_repeats=%s",
                    list(song.get("parts", {}).keys()),
                    len(song.get("arrangement", [])),
                    exploded,
                    chord_fragmented,
                    under_arranged,
                    invented_repeats)
    if (
        not song.get("parts")
        or not song.get("arrangement")   # empty arrangement = incomplete parse
        or exploded
        or chord_fragmented
        or under_arranged
        or invented_repeats
    ):
        fallback = _fallback_parse_worship_lyrics(parse_lyrics, title, artist, version, key)
        if not fallback:
            flash("AI response was missing required fields (parts/arrangement).", "error")
            return redirect(url_for("worship_add", mode="import"))
        song = normalize_worship_song(fallback)
        fallback_reason = "AI response was incomplete, so Faith Sparks auto-structured the sections."
        used_fallback_parser = True
        if (
            not song.get("parts")
            or not song.get("arrangement")
            or _looks_under_arranged_worship_parse(song, parse_lyrics)
            or _looks_like_chord_fragmented_worship_parse(song, parse_lyrics)
        ):
            flash("That chord chart split lyrics around chord symbols, and the result was not safe for slides. Try its Free Lyrics Download page, paste labelled lyrics, or use manual entry.", "error")
            return redirect(url_for("worship_add", mode="import"))

    # The form explicitly promises that supplied metadata overrides inference.
    for field, supplied_value in (
        ("title", submitted_title),
        ("artist", submitted_artist),
        ("version", submitted_version),
        ("key", submitted_key),
    ):
        if supplied_value:
            song[field] = supplied_value
    if not song.get("title"):
        flash("We could not determine the song title. Enter a title and try again.", "warning")
        return redirect(url_for("worship_add", mode="import"))
    # Use the base ID (not a unique-suffixed one) so re-importing the same song
    # triggers the conflict/overwrite flow instead of creating gratitude-...-2, -3, etc.
    song["id"] = _worship_song_id_base(song.get("title", ""), song.get("artist", ""), song.get("version", "")) or "untitled-song"
    song["sources"] = {
        key: value
        for key, value in {
            "primary_url": import_url,
            "validation_url": validation_url,
        }.items()
        if value
    }
    song["import_rights_confirmed"] = True
    song["import_rights_confirmed_at"] = _worship_timestamp()
    song["import_rights_confirmed_by"] = str(session.get("user_email") or "")
    song["import_rights_confirmed_church"] = str(session.get("worship_church_id") or "")
    if save_chord_sheet:
        chart_resource, chart_metadata = _build_imported_worship_chart_resource(song, raw_lyrics, import_url)
        if chart_resource is None and validation_text:
            chart_resource, chart_metadata = _build_imported_worship_chart_resource(
                song,
                validation_text,
                validation_url,
            )
        if chart_resource is None:
            flash("No chord symbols were found, so no musician chord sheet was attached.", "warning")
        else:
            song["resources"] = [*song.get("resources", []), chart_resource]
            song["ccli_song_number"] = (
                song.get("ccli_song_number") or chart_metadata.get("ccli_song_number") or ""
            )
            if not song.get("key") and chart_resource.get("key"):
                song["key"] = chart_resource["key"]
    if validation_text:
        song["validation"] = validate_worship_song_against_source(song, validation_text, validation_url)

    try:
        review_token = _store_pending_worship_song(
            song,
            used_fallback_parser,
            fallback_reason,
            primary_labeled=any(
                _extract_worship_section_label(line)[0]
                for line in parse_lyrics.splitlines()
            ),
        )
    except RuntimeError as exc:
        app.logger.warning("worship_add_parse review persistence failed: %s", exc)
        flash("The song was parsed, but its review could not be preserved. Please retry the import.", "error")
        return render_template("worship_add.html", conflict_song=None,
                               backgrounds=list(_load_bg_config().keys()), background_files=_load_bg_config()), 503
    return redirect(url_for("worship_import_review", token=review_token))


@app.route("/worship/import/review/<token>", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_import_review(token):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,80}", str(token or "")):
        flash("That import review link is invalid.", "warning")
        return redirect(url_for("worship_add"))
    try:
        payload = _load_pending_worship_song(token)
    except RuntimeError as exc:
        app.logger.warning("worship_import_review load failed: %s", exc)
        flash("The import review is temporarily unavailable.", "error")
        return redirect(url_for("worship_add"))
    if not payload:
        flash("That import review expired. Please import the song again.", "warning")
        return redirect(url_for("worship_add"))
    song = normalize_worship_song(payload.get("song") or {})

    if request.method == "POST":
        if request.form.get("action") == "cancel":
            _delete_pending_worship_song(token)
            flash("Import cancelled; nothing was saved.", "success")
            return redirect(url_for("worship_add"))
        if not _boolish(request.form.get("rights_confirmed")):
            flash("Confirm the rights and accuracy statement before saving this song.", "warning")
            return render_template("worship_import_review.html", song=song, token=token,
                                   payload=payload, slides=_build_worship_mobile_slides([song])), 400
        song["import_rights_confirmed"] = True
        song["import_rights_confirmed_at"] = _worship_timestamp()
        song["import_rights_confirmed_by"] = str(session.get("user_email") or "")
        song["import_rights_confirmed_church"] = str(session.get("worship_church_id") or "")
        try:
            if get_worship_song(song["id"]):
                session["pending_worship_token"] = token
                return redirect(url_for("worship_add", conflict=song["id"]))
            save_worship_song(song)
        except RuntimeError as exc:
            app.logger.warning("worship_import_review save failed: %s", exc)
            flash("The song could not be saved right now. Your review is still available.", "error")
            return render_template("worship_import_review.html", song=song, token=token,
                                   payload=payload, slides=_build_worship_mobile_slides([song])), 503
        _delete_pending_worship_song(token)
        validation = song.get("validation") if isinstance(song.get("validation"), dict) else {}
        if validation:
            flash("Song saved. " + (validation.get("summary") or "Confirm your church has rights to display these lyrics."),
                  "success" if validation.get("status") == "verified" else "warning")
        else:
            flash("Song saved. Confirm your church has rights to display these lyrics. Validate against a chord sheet when available.", "success")
        if request.form.get("action") == "save_and_add":
            return redirect(url_for("worship", add_song=song["id"]))
        return redirect(url_for("worship_edit", song_id=song["id"]))

    return render_template("worship_import_review.html", song=song, token=token, payload=payload,
                           slides=_build_worship_mobile_slides([song]))


@app.route("/worship/import/review/<token>/resources/<resource_id>/chart", methods=["GET"])
@login_required
@worship_editor_required
def worship_import_resource_chart(token, resource_id):
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,80}", str(token or "")):
        abort(404)
    try:
        payload = _load_pending_worship_song(token)
    except RuntimeError:
        return Response("Chord-sheet preview temporarily unavailable", status=503)
    if not payload:
        abort(404)
    context = _worship_chord_chart_context_for_song(
        payload.get("song") or {},
        resource_id,
        request.args.get("key", ""),
    )
    context.update({"pdf_url": "", "preview_mode": True})
    response = app.make_response(render_template("worship_chord_chart.html", **context))
    response.headers["Cache-Control"] = "private, no-store"
    return response


@app.route("/worship/preview-slides", methods=["POST"])
@login_required
def worship_preview_slides():
    """Return slide chunks for a block of lyric lines as JSON (used by live preview UI)."""
    lines_text = request.json.get("lines", "") if request.is_json else request.form.get("lines", "")
    # Keep blank lines: chunk_lines() treats them as manual slide breaks.
    lines = str(lines_text).splitlines()
    slides = chunk_lines(lines)
    return jsonify({"slides": slides})


@app.route("/worship/delete", methods=["POST"])
@login_required
@worship_editor_required
def worship_delete():
    song_id = request.form.get("song_id", "").strip()
    if not song_id or ".." in song_id or "/" in song_id or "\\" in song_id:
        if _worship_wants_json_response():
            return jsonify({"ok": False, "error": "Invalid song id"}), 400
        flash("Invalid song id.", "warning")
        return redirect(url_for("worship"))

    if delete_worship_song(song_id):
        setlists_changed = _remove_song_from_worship_setlists(song_id)
        if _worship_wants_json_response():
            return jsonify({"ok": True, "song_id": song_id, "setlists_changed": setlists_changed})
        flash("Song deleted.", "success")
    else:
        if _worship_wants_json_response():
            return jsonify({"ok": False, "error": "Song not found"}), 404
        flash("Song not found.", "warning")
    return redirect(url_for("worship"))


@app.route("/worship/library/reset", methods=["POST"])
@login_required
@worship_owner_required
def worship_library_reset():
    confirmation = request.form.get("confirmation", "").strip().upper()
    if confirmation != "DELETE":
        if _worship_wants_json_response():
            return jsonify({"ok": False, "error": "Type DELETE to reset this worship library."}), 400
        flash("Type DELETE to reset this worship library.", "warning")
        return redirect(url_for("worship"))
    deleted = _delete_all_worship_library_data()
    if _worship_wants_json_response():
        return jsonify({"ok": True, **deleted})
    flash(f"Reset worship library: deleted {deleted['songs']} songs and {deleted['setlists']} saved setlists.", "success")
    return redirect(url_for("worship"))


@app.route("/worship/church/delete", methods=["POST"])
@login_required
@worship_owner_required
def worship_church_delete():
    scope = _current_worship_scope()
    church = _current_worship_church_context()["current"]
    expected = f"DELETE {church.get('name', '')}".strip()
    confirmation = request.form.get("confirmation", "").strip()
    if scope == _DEFAULT_WORSHIP_SCOPE:
        abort(400)
    if confirmation.casefold() != expected.casefold():
        flash(f"Type {expected} to delete this workspace.", "warning")
        return redirect(url_for("worship"))
    try:
        deleted = _delete_worship_church_workspace(scope)
    except (ValueError, RuntimeError) as exc:
        app.logger.warning("worship church delete failed for %s: %s", scope, exc)
        flash(str(exc), "error")
        return redirect(url_for("worship"))
    session.pop("worship_church_id", None)
    session.pop("worship_scope", None)
    flash(
        f"Deleted {church.get('name')}: {deleted['songs']} library items, "
        f"{deleted['setlists']} saved services, and {deleted['members']} memberships.",
        "success",
    )
    return redirect(url_for("worship"))


@app.route("/worship/duplicate/<song_id>", methods=["POST"])
@login_required
@worship_editor_required
def worship_duplicate(song_id):
    if ".." in song_id or "/" in song_id or "\\" in song_id:
        flash("Invalid song id.", "warning")
        return redirect(url_for("worship"))
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    duplicate = normalize_worship_song(song)
    if duplicate.get("type") == _WORSHIP_PRESENTATION_TYPE:
        flash("Import the original file again to create a separate presentation copy.", "warning")
        return redirect(url_for("worship"))
    base_version = duplicate.get("version", "")
    duplicate["version"] = f"{base_version} Copy".strip() if base_version else "Copy"
    duplicate.pop("last_used", None)
    # Resource files remain owned by the original song record; do not create
    # a second metadata record that appears to own (and may later delete) them.
    duplicate["resources"] = []
    duplicate["id"] = _make_unique_worship_song_id(
        duplicate.get("title", ""),
        duplicate.get("artist", ""),
        duplicate.get("version", ""),
    )
    save_worship_song(duplicate)
    flash(f"'{duplicate.get('title', duplicate['id'])}' duplicated.", "success")
    return redirect(url_for("worship_edit", song_id=duplicate["id"]))


@app.route("/worship/edit/<song_id>", methods=["GET", "POST"])
@login_required
@worship_editor_required
def worship_edit(song_id):
    if ".." in song_id or "/" in song_id or "\\" in song_id:
        flash("Invalid song id.", "warning")
        return redirect(url_for("worship"))

    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    raw_validation = song.get("validation") if isinstance(song.get("validation"), dict) else {}
    song = normalize_worship_song(song)
    if song.get("type") == _WORSHIP_PRESENTATION_TYPE:
        return redirect(url_for("worship_presentation_edit", presentation_id=song_id))
    if song.get("type") == _WORSHIP_VIDEO_TYPE:
        return redirect(url_for("worship_video_edit", video_item_id=song_id))
    if raw_validation.get("status") == "stale" and raw_validation != song.get("validation"):
        try:
            save_worship_song(song)
        except RuntimeError as exc:
            app.logger.warning("Could not prune stale worship validation for %s: %s", song_id, exc)

    if request.method == "GET":
        pass  # auto-repair disabled: it produced worse results than the incomplete parse

    if request.method == "POST":
        old_structure = normalize_worship_song(song)
        title = request.form.get("title", "").strip()
        if song.get("type") in _WORSHIP_SERVICE_TYPES:
            if not title:
                flash("Title is required.", "warning")
                return redirect(url_for("worship_edit", song_id=song_id))
            image_path = song.get("image_path", "")
            replacement = request.files.get("image")
            if replacement and replacement.filename:
                try:
                    image_path = _save_worship_service_image(replacement)
                except (ValueError, RuntimeError) as exc:
                    flash(str(exc), "error")
                    return redirect(url_for("worship_edit", song_id=song_id))
            song.update({
                "title": title,
                "service_lines": [
                    line.strip() for line in request.form.get("service_text", "").splitlines() if line.strip()
                ],
                "image_layout": request.form.get("image_layout", "full"),
                "image_path": image_path,
            })
            save_worship_song(normalize_worship_song(song))
            flash(f"'{title}' updated.", "success")
            return redirect(url_for("worship"))
        artist = request.form.get("artist", "").strip()
        version = request.form.get("version", "").strip()
        key = request.form.get("key", "").strip()
        song_type = request.form.get("type", "song").strip() or "song"
        background = request.form.get("background", "").strip()
        if background and not _valid_worship_background(background):
            flash("Choose a background from the approved worship library.", "warning")
            return redirect(url_for("worship_edit", song_id=song_id))

        part_names = request.form.getlist("part_name")
        part_lines_raw = request.form.getlist("part_lines")
        arrangement_raw = request.form.get("arrangement", "")

        if not title:
            flash("Title is required.", "warning")
            return redirect(url_for("worship_edit", song_id=song_id))

        parts = {}
        slide_breaks = {}
        for name, lines_text in zip(part_names, part_lines_raw):
            name = name.strip()
            if not name:
                continue
            lines, breaks = _part_text_to_lines_and_breaks(lines_text)
            if lines:
                parts[name] = lines
                slide_breaks[name] = breaks

        arrangement = [a.strip() for a in arrangement_raw.split(",") if a.strip()]

        song.update({
            "title": title,
            "artist": artist,
            "version": version,
            "key": key,
            "type": song_type,
            "background": background,
            "parts": parts,
            "slide_breaks": slide_breaks,
            "arrangement": arrangement,
        })
        # Only overwrite credit fields when the form sends them (older forms don't).
        for credit_field in ("ccli_song_number", "copyright_notice"):
            if credit_field in request.form:
                song[credit_field] = request.form.get(credit_field, "").strip()

        updated_structure = normalize_worship_song(song)
        if (
            isinstance(song.get("validation"), dict)
            and (
                old_structure.get("parts") != updated_structure.get("parts")
                or old_structure.get("arrangement") != updated_structure.get("arrangement")
            )
        ):
            song["validation"] = _stale_worship_validation(
                song["validation"],
                "Lyrics or arrangement changed after the last validation. Validate this version again.",
            )
        if isinstance(song.get("review"), dict) and (
            old_structure.get("parts") != updated_structure.get("parts")
            or old_structure.get("arrangement") != updated_structure.get("arrangement")
        ):
            song["review"] = {
                **song["review"],
                "status": "stale",
                "summary": "Lyrics or arrangement changed after human approval.",
            }

        save_worship_song(song)
        flash(f"'{title}' updated.", "success")
        return redirect(url_for("worship"))

    return render_template("worship_edit.html", song=song,
                            backgrounds=list(_load_bg_config().keys()))


@app.route("/worship/edit/<song_id>/validate", methods=["POST"])
@login_required
@worship_editor_required
def worship_validate(song_id):
    if ".." in song_id or "/" in song_id or "\\" in song_id:
        flash("Invalid song id.", "warning")
        return redirect(url_for("worship"))
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))

    validation_text = request.form.get("validation_text", "").strip()
    validation_url = request.form.get("validation_url", "").strip()
    if len(validation_text) > 60_000:
        flash("That validation paste is too large. Please include only the chord or lyric sheet.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))
    if validation_url and not validation_text:
        try:
            fetched = _fetch_worship_import_text(validation_url)
        except Exception as exc:
            app.logger.warning("worship_validate(%s) URL fetch failed: %s", song_id, exc, exc_info=True)
            flash("Could not read that validation link. Paste the chord sheet text instead.", "error")
            return redirect(url_for("worship_edit", song_id=song_id))
        validation_text = "\n\n".join(part for part in [validation_text, fetched] if part)
    if not validation_text:
        flash("Paste a labelled chord sheet or enter its public link.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))

    normalized = normalize_worship_song(song)
    normalized["validation"] = validate_worship_song_against_source(
        normalized, validation_text, validation_url
    )
    sources = dict(normalized.get("sources") or {})
    if validation_url:
        sources["validation_url"] = validation_url
    normalized["sources"] = sources
    save_worship_song(normalized)
    report = normalized["validation"]
    flash(report.get("summary", "Validation finished."),
          "success" if report.get("status") == "verified" else "warning")
    return redirect(url_for("worship_edit", song_id=song_id))


@app.route("/worship/edit/<song_id>/create-validated-version", methods=["POST"])
@login_required
@worship_editor_required
def worship_create_validated_version(song_id):
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    normalized = normalize_worship_song(song)
    validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
    proposal = validation.get("version_proposal") if isinstance(validation.get("version_proposal"), dict) else {}
    if proposal.get("kind") != "abridged_hymn" or validation.get("song_fingerprint") != _worship_structure_fingerprint(normalized):
        flash("The validation proposal is no longer current. Validate the song again.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))

    available = [item.get("saved_part") for item in proposal.get("available_saved_verses", []) if item.get("saved_part")]
    requested = set(request.form.getlist("selected_verses"))
    selected = [part_name for part_name in available if part_name in requested]
    if not selected:
        flash("Choose at least one verse for the new version.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))

    new_parts = {
        f"verse{index}": list(normalized["parts"][saved_name])
        for index, saved_name in enumerate(selected, start=1)
    }
    chorus_lines = normalized.get("parts", {}).get("chorus", [])
    if chorus_lines:
        new_parts["chorus"] = list(chorus_lines)
    new_arrangement: list[str] = []
    for index in range(1, len(selected) + 1):
        new_arrangement.append(f"verse{index}")
        if chorus_lines:
            new_arrangement.append("chorus")

    requested_version = request.form.get("new_version", "").strip()
    new_version = requested_version or str(proposal.get("suggested_version") or "Abridged hymn arrangement")
    duplicate = normalize_worship_song({
        **normalized,
        "version": new_version,
        "parts": new_parts,
        "arrangement": new_arrangement,
    })
    duplicate["id"] = _make_unique_worship_song_id(
        duplicate.get("title", ""), duplicate.get("artist", ""), duplicate.get("version", "")
    )
    duplicate.pop("review", None)
    duplicate.pop("last_used", None)
    duplicate.pop("last_deck_build", None)
    duplicate.pop("structure_repair_backup", None)
    duplicate["validation"] = _stale_worship_validation(
        validation,
        "Created from the chord sheet's selected verse arrangement. Validate wording and order once more.",
    )
    duplicate["derived_from"] = {
        "song_id": normalized.get("id", ""),
        "selected_saved_parts": selected,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    save_worship_song(duplicate)

    normalized["validation"] = {
        key: validation[key]
        for key in ("checked_at", "source_url", "source_fingerprint")
        if validation.get(key)
    } | {
        "status": "review_recommended",
        "summary": f"Kept the full {proposal.get('saved_verse_count', len(available))}-verse original and created a separate {len(selected)}-verse version.",
        "version_decision": "created_abridged_copy",
    }
    save_worship_song(normalized)
    flash(f"Created '{duplicate['title']}' as a separate {len(selected)}-verse version. The full original was preserved.", "success")
    return redirect(url_for("worship_edit", song_id=duplicate["id"]))


@app.route("/worship/edit/<song_id>/keep-current-version", methods=["POST"])
@login_required
@worship_editor_required
def worship_keep_current_version(song_id):
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    normalized = normalize_worship_song(song)
    validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
    proposal = validation.get("version_proposal") if isinstance(validation.get("version_proposal"), dict) else {}
    normalized["validation"] = {
        key: validation[key]
        for key in ("checked_at", "source_url", "source_fingerprint")
        if validation.get(key)
    } | {
        "status": "review_recommended",
        "summary": f"Kept the current {proposal.get('saved_verse_count', 'full')}-verse version. The abridged chord sheet was not applied.",
        "version_decision": "keep_current",
    }
    save_worship_song(normalized)
    flash("Kept the current song unchanged. Paste a different chord chart any time to validate this version.", "success")
    return redirect(url_for("worship_edit", song_id=song_id))


@app.route("/worship/edit/<song_id>/apply-validation-structure", methods=["POST"])
@login_required
@worship_editor_required
def worship_apply_validation_structure(song_id):
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    normalized = normalize_worship_song(song)
    validation = normalized.get("validation") if isinstance(normalized.get("validation"), dict) else {}
    proposal = validation.get("structure_proposal") if isinstance(validation.get("structure_proposal"), dict) else {}
    if validation.get("song_fingerprint") != _worship_structure_fingerprint(normalized):
        flash("The song changed after validation. Validate it again before applying structure.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))
    if not proposal.get("applicable") or not isinstance(proposal.get("parts"), dict):
        flash("The sources do not align well enough to regroup the saved lyrics without losing content.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))
    proposed = normalize_worship_song({
        **normalized,
        "parts": proposal["parts"],
        "arrangement": proposal.get("arrangement", []),
    })
    proposed["structure_repair_backup"] = {
        "parts": normalized.get("parts", {}),
        "arrangement": normalized.get("arrangement", []),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    proposed["validation"] = _stale_worship_validation(
        validation,
        "Chord-sheet structure was applied using the primary lyrics. Validate once more to confirm.",
    )
    proposed.pop("review", None)
    save_worship_song(proposed)
    flash("Applied the matched chord-sheet structure and preserved every saved lyric line. Please review and validate again.", "success")
    return redirect(url_for("worship_edit", song_id=song_id))


@app.route("/worship/edit/<song_id>/undo-structure", methods=["POST"])
@login_required
@worship_editor_required
def worship_undo_validation_structure(song_id):
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    backup = song.get("structure_repair_backup") if isinstance(song.get("structure_repair_backup"), dict) else {}
    if not isinstance(backup.get("parts"), dict) or not isinstance(backup.get("arrangement"), list):
        flash("No structure repair is available to undo.", "warning")
        return redirect(url_for("worship_edit", song_id=song_id))
    restored = normalize_worship_song({
        **song,
        "parts": backup["parts"],
        "arrangement": backup["arrangement"],
    })
    restored.pop("structure_repair_backup", None)
    restored["validation"] = _stale_worship_validation(
        restored.get("validation", {}),
        "The structural repair was undone. Validate again before applying another suggestion.",
    )
    restored.pop("review", None)
    save_worship_song(restored)
    flash("Restored the song structure from before the repair.", "success")
    return redirect(url_for("worship_edit", song_id=song_id))


@app.route("/worship/edit/<song_id>/approve", methods=["POST"])
@login_required
@worship_editor_required
def worship_approve(song_id):
    song = get_worship_song(song_id)
    if not song:
        flash("Song not found.", "warning")
        return redirect(url_for("worship"))
    normalized = normalize_worship_song(song)
    normalized["review"] = {
        "status": "approved",
        "reviewed_at": datetime.now(timezone.utc).isoformat(),
        "reviewed_by": str(session.get("user_email") or "Worship editor"),
        "song_fingerprint": _worship_structure_fingerprint(normalized),
        "summary": "A person reviewed the saved lyrics, sections, arrangement, and slide previews.",
    }
    normalized.pop("structure_repair_backup", None)
    save_worship_song(normalized)
    flash("Song marked as human-reviewed.", "success")
    return redirect(url_for("worship_edit", song_id=song_id))


@app.route("/worship/setlist/save", methods=["POST"])
@login_required
@worship_editor_required
def worship_setlist_save():
    song_ids = request.form.getlist("song_ids")
    if not song_ids:
        return jsonify({"ok": False, "error": "No songs"}), 400
    setlist_name = request.form.get("setlist_name", "").strip()
    existing_id = request.form.get("setlist_id", "").strip()

    notes_json = request.form.get("notes_json", "{}")
    try:
        notes = json.loads(notes_json)
        if not isinstance(notes, dict):
            notes = {}
    except (json.JSONDecodeError, ValueError):
        notes = {}

    existing = _get_worship_setlist(existing_id) if existing_id else None
    expected_updated_at = request.form.get("expected_updated_at", "").strip()
    if existing and expected_updated_at and str(existing.get("updated_at") or "") != expected_updated_at:
        return jsonify({
            "ok": False,
            "conflict": True,
            "error": "This service changed in another tab. Reload it before saving your changes.",
        }), 409
    today = _worship_local_today()
    date_label = existing.get("date") if existing else today
    setlist_id = existing_id if existing else _worship_setlist_id(today, setlist_name)
    created_at = existing.get("created_at") if existing else ""
    created_by = existing.get("created_by") if existing else ""
    now = _worship_timestamp()
    data = {
        "id": setlist_id,
        "date": date_label,
        "name": setlist_name,
        "songs": song_ids,
        "notes": notes,
        "worship_scope": _current_worship_scope(),
        "created_at": created_at or now,
        "updated_at": now,
        "created_by": created_by or session.get("user_email", ""),
        "updated_by": session.get("user_email", ""),
        "song_count": len(song_ids),
    }
    existed = _persist_worship_setlist(data, existing_id if existing else "")
    _touch_worship_songs_last_used(song_ids, today)

    return jsonify({"ok": True, **_normalize_worship_setlist(data), "updated": existed})


@app.route("/worship/setlist/delete", methods=["POST"])
@login_required
@worship_editor_required
def worship_setlist_delete():
    setlist_id = request.form.get("setlist_id", "").strip() or request.form.get("date", "").strip()
    if not _valid_worship_setlist_id(setlist_id):
        return jsonify({"ok": False, "error": "Invalid setlist"}), 400
    _delete_worship_setlist(setlist_id)
    return jsonify({"ok": True})


@app.route("/worship/setlist/rename", methods=["POST"])
@login_required
@worship_editor_required
def worship_setlist_rename():
    setlist_id = request.form.get("setlist_id", "").strip()
    new_name = request.form.get("setlist_name", "").strip()
    if not _valid_worship_setlist_id(setlist_id) or not new_name:
        return jsonify({"ok": False, "error": "Invalid setlist"}), 400
    existing = _get_worship_setlist(setlist_id)
    if not existing:
        return jsonify({"ok": False, "error": "Setlist not found"}), 404
    new_id = _make_unique_worship_setlist_id(existing["date"], new_name, setlist_id)
    existing.update(
        {
            "id": new_id,
            "name": new_name,
            "updated_at": _worship_timestamp(),
            "updated_by": session.get("user_email", ""),
            "song_count": len(existing.get("songs", [])),
            "worship_scope": _current_worship_scope(),
        }
    )
    _persist_worship_setlist(existing, setlist_id)
    return jsonify({"ok": True, **_normalize_worship_setlist(existing), "updated": True})


@app.route("/worship/setlist/duplicate", methods=["POST"])
@login_required
@worship_editor_required
def worship_setlist_duplicate():
    setlist_id = request.form.get("setlist_id", "").strip()
    duplicate_name = request.form.get("setlist_name", "").strip()
    if not _valid_worship_setlist_id(setlist_id):
        return jsonify({"ok": False, "error": "Invalid setlist"}), 400
    existing = _get_worship_setlist(setlist_id)
    if not existing:
        return jsonify({"ok": False, "error": "Setlist not found"}), 404
    today = _worship_local_today()
    base_name = existing.get("name") or existing.get("date") or setlist_id
    duplicate_name = duplicate_name or f"Copy of {base_name}"
    new_id = _make_unique_worship_setlist_id(today, duplicate_name)
    now = _worship_timestamp()
    duplicate = {
        **existing,
        "id": new_id,
        "date": today,
        "name": duplicate_name,
        "created_at": now,
        "updated_at": now,
        "created_by": session.get("user_email", ""),
        "updated_by": session.get("user_email", ""),
        "song_count": len(existing.get("songs", [])),
        "worship_scope": _current_worship_scope(),
    }
    _persist_worship_setlist(duplicate)
    return jsonify({"ok": True, **_normalize_worship_setlist(duplicate), "updated": False})


## about + healthz moved to public blueprint

@app.route("/generate", methods=["GET", "POST"])
def generate():
    from faithsparks.views.worksheets import generate as _impl
    return _impl()


@app.route("/illustrate", methods=["GET", "POST"])
@login_required
def illustrate():
    """Legacy route retained only for redirecting to the generate page."""
    flash("Coloring now lives on the Generate page. Browse the new library there.", "info")
    target = url_for("generate") + "#coloring"
    if request.method == "POST":
        return jsonify({"redirect": target, "message": "Coloring moved to /generate"}), 410
    return redirect(target)

@app.route("/delete/<filename>", methods=["POST"])
@login_required
def delete_worksheet(filename):
    from faithsparks.views.worksheets import delete_worksheet as _impl
    return _impl(filename)

@app.route("/delete_bulk", methods=["POST"])
@login_required
def delete_bulk():
    from faithsparks.views.worksheets import delete_bulk as _impl
    return _impl()
    

@app.route("/prints")
@login_required
def prints():
    from faithsparks.views.worksheets import history as _impl
    return _impl()

@app.route("/history")
def history():
    return redirect(url_for("prints"))
@app.route("/download/<filename>")
@login_required
def download_file(filename):
    from faithsparks.views.worksheets import download_file as _impl
    return _impl(filename)


@app.route("/coloring/image/<path:filename>")
@login_required
def coloring_image(filename):
    safe_name = os.path.basename(filename)
    if not safe_name or os.path.splitext(safe_name)[1].lower() != ".png":
        abort(404)
    if db:
        try:
            docs = (
                db.collection("worksheets")
                .where(filter=firestore.FieldFilter("email", "==", session.get("user_email")))
                .where(filter=firestore.FieldFilter("imageFilename", "==", safe_name))
                .limit(1)
                .stream()
            )
            if not next(docs, None):
                abort(404)
        except Exception:
            abort(404)
    local_path = os.path.join("worksheets", safe_name)
    if os.path.exists(local_path):
        return send_file(local_path, mimetype="image/png", conditional=True)
    remote = signed_url_for_path(f"worksheets/{safe_name}")
    if remote:
        return redirect(remote)
    flash("Image not found. It may have been removed.", "error")
    return redirect(url_for("prints"))

@app.route('/thumb/<path:filename>')
@login_required
def thumb(filename):
    from faithsparks.views.worksheets import thumb as _impl
    return _impl(filename)

# --- Admin utilities ---
def is_admin_email(email: str) -> bool:
    allow = os.getenv('ADMIN_EMAILS', '')
    if not allow:
        return False
    allowed = [e.strip().lower() for e in allow.split(',') if e.strip()]
    return (email or '').lower() in allowed

@app.route('/admin/seed_collections')
@admin_required
def admin_seed_collections():
    from faithsparks.views.admin.collections import admin_seed_collections as _impl
    return _impl()

@app.context_processor
def inject_helpers():
    fb_purchase = session.pop('fb_purchase', None)
    fb_user_match = None
    try:
        email = session.get('user_email')
        is_pro = False
        theme_name, theme_vars = get_theme_selection()
        # Resolve themed logo and favicon
        logo_url = url_for('static', filename='faith_sparks_logo.png')
        favicon_url = url_for('static', filename='favicon.ico')
        conf = _get_cached_config('app') or {}
        logos = (conf or {}).get('logos') or {}
        if isinstance(logos, dict):
            logo_url = logos.get(theme_name) or logos.get('default') or logo_url
        favs = (conf or {}).get('favicons') or {}
        if isinstance(favs, dict):
            favicon_url = favs.get(theme_name) or favs.get('default') or favicon_url
        site_content = _get_cached_config('content') or {}
        usage_nav = None
        path = request.path or ""
        if db and email:
            # On ordinary (non-usage) pages, serve the slow-changing is_pro flag
            # from a short-lived session cache so navigation doesn't read Firestore
            # on every render. Usage pages always read (they need live usage).
            fetch_usage = _should_fetch_usage(path)
            now_ts = time.time()
            _uc = session.get('_uc') if isinstance(session.get('_uc'), dict) else None
            user_doc = None
            if fetch_usage or not (_uc and (now_ts - _uc.get('ts', 0)) < _USER_FLAGS_TTL):
                # Read the user doc once (shared with the view via the request-scoped
                # cache) and refresh the session pro/plan cache.
                user_doc = get_user_doc(email)
                # Gift expiry downgrade (mirrors usage._get_user_plan side effect).
                try:
                    exp = user_doc.get('giftExpiresAt')
                    if exp and hasattr(exp, 'timestamp') and datetime.now(timezone.utc) > exp:
                        from faithsparks.services.users import gift_end_update
                        update = gift_end_update(user_doc)
                        db.collection('users').document(email).set(update, merge=True)
                        user_doc.update(update)
                except Exception:
                    pass
                is_pro = bool(user_doc.get('isPro'))
                session['_uc'] = {
                    'isPro': is_pro,
                    'plan': user_doc.get('plan') or ('family' if is_pro else 'free'),
                    'ts': now_ts,
                }
            else:
                is_pro = bool(_uc.get('isPro'))

            # usage chip (sometimes expensive)
            if fetch_usage and user_doc is not None:
                try:
                    plan = user_doc.get('plan') or ('family' if user_doc.get('isPro') else 'free')
                    m_lim, _ = _quota_for_plan(plan)
                    usage = user_doc.get('usage') or {}
                    used_m = int((usage.get('months') or {}).get(_month_key()) or 0)
                    if m_lim is not None:
                        try:
                            used_val = int(used_m)
                        except Exception:
                            used_val = 0
                        try:
                            limit_val = int(m_lim)
                        except Exception:
                            limit_val = 0
                        remaining = max(0, limit_val - used_val)
                        label = "credit" if remaining == 1 else "credits"
                        pct_used = 0
                        try:
                            if limit_val > 0:
                                pct_used = int(round((used_val / float(limit_val)) * 100))
                        except Exception:
                            pct_used = 0
                        usage_nav = {
                            'text': f"{remaining} {label} left",
                            'title': f"{used_val} of {limit_val} used this month · {remaining} {label} remaining",
                            'pct': pct_used,
                        }
                    else:
                        usage_nav = { 'text': '∞', 'title': 'Unlimited this month', 'pct': 0 }
                except Exception:
                    usage_nav = None
        if email:
            try:
                import hashlib
                fb_user_match = hashlib.sha256((email or '').strip().lower().encode('utf-8', 'ignore')).hexdigest()
            except Exception:
                fb_user_match = None
        def stripe_price_url(pid: str|None):
            if not pid:
                return '#'
            key = os.getenv('STRIPE_SECRET_KEY','')
            base = 'https://dashboard.stripe.com/prices/'
            try:
                if 'sk_test' in key:
                    base = 'https://dashboard.stripe.com/test/prices/'
            except Exception:
                pass
            return base + str(pid)
        def env(name, default=''):
            return os.getenv(name, default)

        def pack_effective_price_id(c):
            """Per-collection priceId overrides STRIPE_DEFAULT_PACK_PRICE; empty => no Buy."""
            pid = (c.get('priceId') or '').strip()
            if not pid:
                pid = os.getenv('STRIPE_DEFAULT_PACK_PRICE', '').strip()
            return pid or None

        def month_key():
            """Get current month key for usage tracking"""
            return datetime.now(timezone.utc).strftime('%Y-%m')

        return {
            'fb_purchase': fb_purchase,
            'fb_user_match': fb_user_match,
            'is_admin': is_admin_email(email),
            'can_access_library': _can_access_library(),
            'is_signed_in': bool(email),
            'is_pro': is_pro,
            'support_email': os.getenv('SUPPORT_EMAIL', 'support@faithsparksprintables.com'),
            'stripe_pk': STRIPE_PUBLISHABLE_KEY,
            'theme_name': theme_name,
            'theme': theme_vars,
            'logo_url': logo_url,
            'favicon_url': favicon_url,
            'site_content': site_content,
            'usage_nav': usage_nav,
            'env': env,
            'pack_effective_price_id': pack_effective_price_id,
            'stripe_price_url': stripe_price_url,
            'month_key': month_key,
            'plan_label': plan_label,
            'current_year': datetime.now().year,
            'static_v': STATIC_VERSION,
            'product_navigation': navigation_for_site(_site_kind_for_host(request.host)),
            'faith_sparks_mission': MISSION,
            'scripture_versions': scripture_translation_options(include_checked=True),
            'scripture_available_versions': copywork_translation_ids(),

        }
    except Exception:
        return {
            'fb_purchase': fb_purchase,
            'fb_user_match': fb_user_match,
            'is_admin': False,
            'can_access_library': getattr(g, 'site_kind', None) != 'learning',
            'is_signed_in': False,
            'is_pro': False,
            'support_email': os.getenv('SUPPORT_EMAIL', 'support@faithsparksprintables.com'),
            'stripe_pk': None,
            'theme_name': 'teal',
            'theme': THEMES.get('teal'),
            'logo_url': url_for('static', filename='faith_sparks_logo.png'),
            'favicon_url': url_for('static', filename='favicon.ico'),
            'site_content': {},
            'usage_nav': None,
            'static_v': STATIC_VERSION,
            'product_navigation': navigation_for_site(_site_kind_for_host(request.host)),
            'faith_sparks_mission': MISSION,
            'scripture_versions': scripture_translation_options(include_checked=True),
            'scripture_available_versions': copywork_translation_ids(),
        }

# --- Plus / Checkout ---
@app.route('/plus')
def plus_pricing():
    from faithsparks.views.billing import plus_pricing as _impl
    return _impl()

def _is_safe_next(target: str) -> bool:
    if not target:
        return False
    host_url = urlparse(request.host_url)
    test_url = urlparse(urljoin(request.host_url, target))
    return (test_url.scheme in ("http", "https") and host_url.netloc == test_url.netloc)


@app.route('/create_checkout_session', methods=['POST'])
@login_required
def create_checkout_session():
    from faithsparks.views.billing import create_checkout_session as _impl
    return _impl()

@app.route('/plus/success')
def plus_success():
    session.pop('_uc', None)  # plan likely just changed — force a fresh read
    from faithsparks.views.billing import plus_success as _impl
    return _impl()

@app.route('/billing')
@login_required
def billing_portal():
    from faithsparks.views.billing import billing_portal as _impl
    return _impl()

@app.route('/stripe/webhook', methods=['POST'])
def stripe_webhook():
    from faithsparks.views.billing import stripe_webhook as _impl
    return _impl()

@app.route('/admin/analytics')
@admin_required
def admin_analytics():
    from faithsparks.views.admin.analytics import admin_analytics as _impl
    return _impl()

# ----- Admin: Gift Plan -----
@app.route('/admin/gift', methods=['GET','POST'])
@admin_required
def admin_gift():
    from faithsparks.views.admin.gifts import admin_gift as _impl
    return _impl()

# ----- Admin: Collections CRUD -----
@app.route('/admin/collections')
@admin_required
def admin_collections():
    from faithsparks.views.admin.collections import admin_collections as _impl
    return _impl()

@app.route('/admin/collections/new', methods=['GET','POST'])
@admin_required
def admin_collections_new():
    from faithsparks.views.admin.collections import admin_collections_new as _impl
    return _impl()

@app.route('/admin/collections/<slug>', methods=['GET','POST'])
@admin_required
def admin_collections_edit(slug):
    from faithsparks.views.admin.collections import admin_collections_edit as _impl
    return _impl(slug)

@app.route('/admin/collections/<slug>/delete', methods=['POST'])
@admin_required
def admin_collections_delete(slug):
    from faithsparks.views.admin.collections import admin_collections_delete as _impl
    return _impl(slug)

@app.route('/admin/theme', methods=['GET','POST'])
@admin_required
def admin_theme():
    from faithsparks.views.admin.theme import admin_theme as _impl
    return _impl()

@app.route('/admin/theme/new', methods=['GET','POST'])
@admin_required
def admin_theme_new():
    from faithsparks.views.admin.theme import admin_theme_new as _impl
    return _impl()

@app.route('/admin/theme/<slug>', methods=['GET','POST'])
@admin_required
def admin_theme_edit(slug):
    from faithsparks.views.admin.theme import admin_theme_edit as _impl
    return _impl(slug)

@app.route('/admin/theme/<slug>/delete', methods=['POST'])
@admin_required
def admin_theme_delete(slug):
    from faithsparks.views.admin.theme import admin_theme_delete as _impl
    return _impl(slug)

def _parse_date_str(s: str):
    from datetime import date
    s = (s or '').strip()
    if not s:
        return None
    try:
        # Try YYYY-MM-DD
        parts = [int(p) for p in s.split('-')]
        if len(parts) == 3:
            return date(parts[0], parts[1], parts[2])
    except Exception:
        pass
    try:
        # Try MM-DD (assume this year)
        parts = [int(p) for p in s.split('-')]
        if len(parts) == 2:
            today = datetime.now(timezone.utc).date()
            return today.replace(month=parts[0], day=parts[1])
    except Exception:
        return None
    return None

def _is_today_in_range(start_s: str, end_s: str) -> bool:
    from datetime import date
    today = datetime.now(timezone.utc).date()
    start = _parse_date_str(start_s)
    end = _parse_date_str(end_s)
    if not start or not end:
        return False
    # Normalize years to this or adjacent year to handle wrapping (e.g., Dec -> Jan)
    s = start.replace(year=today.year)
    e = end.replace(year=today.year)
    if e < s:
        # wraps year-end: if today >= s or today <= e
        return today >= s or today <= e
    return s <= today <= e

def _parse_time_str(s: str):
    s = (s or '').strip()
    if not s:
        return None
    try:
        hh, mm = s.split(':')
        return int(hh) * 60 + int(mm)
    except Exception:
        return None

def _is_now_in_time_range(start_t: str, end_t: str) -> bool:
    """Return True if current local time is within [start,end], inclusive; supports wrap-around (e.g., 22:00–06:00)."""
    now = datetime.now().hour * 60 + datetime.now().minute
    s = _parse_time_str(start_t)
    e = _parse_time_str(end_t)
    if s is None or e is None:
        return True
    if e < s:
        return now >= s or now <= e
    return s <= now <= e

def _weekday_today_sun0() -> int:
    # Python: Monday=0..Sunday=6; convert to Sunday=0..Saturday=6
    return (datetime.now().weekday() + 1) % 7

def _rule_matches(r: dict) -> bool:
    if not r or not r.get('name'):
        return False
    if not _is_today_in_range(r.get('start',''), r.get('end','')):
        return False
    if not _is_now_in_time_range(r.get('timeStart',''), r.get('timeEnd','')):
        return False
    w = r.get('weekdays') or []
    if isinstance(w, list) and len(w):
        if _weekday_today_sun0() not in [int(x) for x in w]:
            return False
    return True

@app.route('/admin/theme/auto', methods=['POST'])
@admin_required
def admin_theme_auto():
    from faithsparks.views.admin.theme import admin_theme_auto as _impl
    return _impl()

def _save_auto_rules(rules: list[dict]):
    if not db:
        return
    db.collection('config').document('app').set({ 'autoThemes': rules }, merge=True)

@app.route('/admin/theme/auto_rules/add', methods=['POST'])
@admin_required
def admin_theme_add_rule():
    from faithsparks.views.admin.theme import admin_theme_add_rule as _impl
    return _impl()

@app.route('/admin/theme/auto_rules/update', methods=['POST'])
@admin_required
def admin_theme_update_rule():
    from faithsparks.views.admin.theme import admin_theme_update_rule as _impl
    return _impl()

@app.route('/admin/theme/auto_rules/delete', methods=['POST'])
@admin_required
def admin_theme_delete_rule():
    from faithsparks.views.admin.theme import admin_theme_delete_rule as _impl
    return _impl()

@app.route('/admin/theme/vars/<name>')
@admin_required
def admin_theme_vars(name):
    from faithsparks.views.admin.theme import admin_theme_vars as _impl
    return _impl(name)

@app.route('/admin/theme/logo', methods=['POST'])
@admin_required
def admin_theme_logo():
    from faithsparks.views.admin.theme import admin_theme_logo as _impl
    return _impl()

@app.route('/admin/theme/favicon', methods=['POST'])
@admin_required
def admin_theme_favicon():
    from faithsparks.views.admin.theme import admin_theme_favicon as _impl
    return _impl()

@app.route('/admin/content', methods=['GET','POST'])
@admin_required
def admin_content():
    from faithsparks.views.admin.content import admin_content as _impl
    return _impl()

@app.route('/admin/help')
@admin_required
def admin_help():
    from faithsparks.views.admin.help import admin_help as _impl
    return _impl()

@app.route('/admin/theme/clone_activate', methods=['POST'])
@admin_required
def admin_theme_clone_activate():
    from faithsparks.views.admin.theme import admin_theme_clone_activate as _impl
    return _impl()

@app.route('/admin/collections/<slug>/move', methods=['POST'])
@admin_required
def admin_collections_move(slug):
    from faithsparks.views.admin.collections import admin_collections_move as _impl
    return _impl(slug)

@app.route('/admin/collections/<slug>/set_order', methods=['POST'])
@admin_required
def admin_collections_set_order(slug):
    from faithsparks.views.admin.collections import admin_collections_set_order as _impl
    return _impl(slug)

@app.route('/admin/prewarm/<slug>', methods=['POST'])
@admin_required
def admin_prewarm_pack(slug):
    from faithsparks.views.admin.collections import admin_prewarm_pack as _impl
    return _impl(slug)

@app.route('/admin/prewarm/<slug>/status')
@admin_required
def admin_prewarm_status(slug):
    from faithsparks.views.admin.collections import admin_prewarm_status as _impl
    return _impl(slug)

@app.route('/packs/<path:filename>')
@admin_required
def serve_pack(filename):
    from faithsparks.views.browse import serve_pack as _impl
    return _impl(filename)

@app.route('/dl/pack/<slug>')
def dl_pack(slug):
    from faithsparks.views.browse import dl_pack as _impl
    return _impl(slug)

@app.route('/buy/pack/<slug>')
@login_required
def buy_pack(slug):
    from faithsparks.views.billing import buy_pack as _impl
    return _impl(slug)

@app.route('/buy/success/<slug>')
@login_required
def buy_success(slug):
    session.pop('_uc', None)  # entitlement likely just changed — force a fresh read
    from faithsparks.views.billing import buy_success as _impl
    return _impl(slug)

@app.get('/family-game-night/checkout')
def resume_family_game_night_checkout():
    # OAuth returns with GET; never create a payment session on a page load.
    return redirect(url_for('act_it_out.family_game_night', _anchor='complete-game'))


@app.route('/family-game-night/checkout', methods=['POST'])
@login_required
def buy_family_game_night():
    from faithsparks.views.billing import buy_family_game_night as _impl
    return _impl()

@app.route('/family-game-night/checkout/canceled')
def family_game_night_checkout_canceled():
    from faithsparks.views.billing import family_game_night_checkout_canceled as _impl
    return _impl()

@app.route('/family-game-night/success')
@login_required
def family_game_night_success():
    session.pop('_uc', None)
    from faithsparks.views.billing import family_game_night_success as _impl
    return _impl()

@app.route('/toggle_favorite/<filename>', methods=['POST'])
@login_required
def toggle_favorite(filename):
    from faithsparks.views.worksheets import toggle_favorite as _impl
    return _impl(filename)

@app.route('/browse')
def browse():
    from faithsparks.views.browse import browse as _impl
    return _impl()

@app.route('/browse/<slug>')
def browse_detail(slug):
    from faithsparks.views.browse import browse_detail as _impl
    return _impl(slug)


@app.route('/games')
def games():
    from faithsparks.views.games import games as _impl
    return _impl()


@app.route('/games/<slug>')
def games_detail(slug):
    from faithsparks.views.games import games_detail as _impl
    return _impl(slug)

@app.route('/games/create', methods=['GET', 'POST'])
def games_create():
    from faithsparks.views.games import games_create as _impl
    return _impl()


@app.route('/games/download/<slug>')
def dl_game(slug):
    from faithsparks.views.games import dl_game as _impl
    return _impl(slug)

@app.post('/games/words')
def games_words():
    from faithsparks.views.games import games_words as _impl
    return _impl()

@app.route("/regenerate/<filename>")
@login_required
def regenerate(filename):
    from faithsparks.views.worksheets import regenerate as _impl
    return _impl(filename)


# --- Error Handlers ---
@app.errorhandler(403)
def handle_403(e):
    try:
        return render_template("403.html"), 403
    except Exception:
        # Not every authorization failure is CSRF. In particular, stale game
        # tabs can lose room ownership without making a mutating request.
        return "Forbidden", 403


@app.errorhandler(404)
def handle_404(e):
    try:
        return render_template('404.html'), 404
    except Exception:
        return "Not found", 404

@app.errorhandler(413)
def handle_413(e):
    message = "That upload is too large. Files must be 30 MB or smaller."
    if request.is_json or request.accept_mimetypes.best == "application/json":
        return jsonify({"ok": False, "error": message}), 413
    return message, 413


@app.errorhandler(500)
def handle_500(e):
    try:
        return render_template('500.html'), 500
    except Exception:
        return "Server error", 500

def plan_norm(p: str) -> str:
    """Normalize plan names to canonical values."""
    p = (p or "free").lower()
    if p in ("plus_family", "family", "plus"):  # treat legacy 'plus' as family
        return "plus_family"
    if p in ("plus_classroom", "classroom", "school"):
        return "plus_classroom"
    return "free"

def plan_label(p: str) -> str:
    """Get human-readable label for a plan."""
    return {
        "plus_family": "Plus Family",
        "plus_classroom": "Plus Classroom", 
        "free": "Free",
    }.get(plan_norm(p), p or "Free")
@app.route("/admin/users")
@admin_required
def admin_users():
    from faithsparks.views.admin.users import admin_users as _impl
    return _impl()

@app.route("/admin/users/<uid>/set_plan", methods=["POST"])
@admin_required 
def admin_users_set_plan(uid):
    from faithsparks.views.admin.users import admin_users_set_plan as _impl
    return _impl(uid)

@app.get("/health")
def health():
    return {"ok": True}, 200

@app.get("/api/usage")
def api_usage():
    email = session.get("user_email")
    if not db or not email:
        return jsonify({"text": "", "title": ""}), 200
    plan = _get_user_plan(email)
    m_lim, _ = _quota_for_plan(plan)
    used_life, used_m = _get_usage(email)
    if m_lim is not None:
        try:
            used_val = int(used_m)
        except Exception:
            used_val = 0
        try:
            limit_val = int(m_lim)
        except Exception:
            limit_val = 0
        remaining = max(0, limit_val - used_val)
        label = "credit" if remaining == 1 else "credits"
        data = {
            "text": f"{remaining} {label} left",
            "title": f"{used_val} of {limit_val} used this month · {remaining} {label} remaining",
        }
    else:
        data = {"text": "∞", "title": "Unlimited this month"}
    resp = jsonify(data)
    resp.headers["Cache-Control"] = "no-store, max-age=0"
    resp.headers["Pragma"] = "no-cache"
    return resp


@app.route("/admin/users/<uid>/reset_usage", methods=["POST"])
@admin_required
def admin_users_reset_usage(uid):
    from faithsparks.views.admin.users import admin_users_reset_usage as _impl
    return _impl(uid)


@app.route("/admin/users/<uid>/delete", methods=["POST"])
@admin_required
def admin_users_delete(uid):
    from faithsparks.views.admin.users import admin_users_delete as _impl
    return _impl(uid)

@app.context_processor
def product_journey_context():
    identity = (session.get("user_email") or "").strip().casefold()
    return {"task_owner": hashlib.sha256(identity.encode()).hexdigest() if identity else "guest"}
