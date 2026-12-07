import time
import unittest
from urllib.parse import urlparse

from flask import g
from itsdangerous import BadData

import app


class WorshipLiveTests(unittest.TestCase):
    def setUp(self):
        self.original_db = app.db
        self.original_env = app.APP_ENV
        app.db = None
        app.APP_ENV = "dev"
        app._worship_live_memory.clear()

    def tearDown(self):
        app._worship_live_memory.clear()
        app.db = self.original_db
        app.APP_ENV = self.original_env

    def _session_data(self):
        return {
            "id": "live-session-abcdefghijkl",
            "scope": "grace",
            "name": "Sunday Worship",
            "song_ids": ["sample"],
            "notes": {"sample": "Start softly"},
            "slide_count": 3,
            "current_index": 0,
            "blank": False,
            "revision": 0,
            "expires_epoch": time.time() + 3600,
        }

    def test_live_tokens_separate_view_and_control_permissions(self):
        view = app._make_worship_live_token(
            scope="grace", session_id="live-session-abcdefghijkl", role="view"
        )
        control = app._make_worship_live_token(
            scope="grace", session_id="live-session-abcdefghijkl", role="control"
        )
        stage = app._make_worship_live_token(
            scope="grace", session_id="live-session-abcdefghijkl", role="stage"
        )

        self.assertEqual(app._load_worship_live_token(view, required_role="view")["role"], "view")
        self.assertEqual(app._load_worship_live_token(control, required_role="control")["role"], "control")
        self.assertEqual(app._load_worship_live_token(stage, required_role="stage")["role"], "stage")
        with self.assertRaises(BadData):
            app._load_worship_live_token(view, required_role="control")

    def test_live_state_advances_blanks_and_clamps(self):
        data = self._session_data()
        app._create_worship_live_session(data)

        state = app._update_worship_live_session("grace", data["id"], "next")
        self.assertEqual(state["current_index"], 1)
        state = app._update_worship_live_session("grace", data["id"], "toggle_blank")
        self.assertTrue(state["blank"])
        state = app._update_worship_live_session("grace", data["id"], "index", 99)
        self.assertEqual(state["current_index"], 2)
        self.assertEqual(state["revision"], 3)

    def test_live_state_controls_words_stage_message_and_timer(self):
        data = self._session_data()
        app._create_worship_live_session(data)

        state = app._update_worship_live_session("grace", data["id"], "toggle_clear")
        self.assertTrue(state["clear_words"])
        state = app._update_worship_live_session(
            "grace", data["id"], "set_message", message="  Prayer   next  "
        )
        self.assertEqual(state["stage_message"], "Prayer next")
        state = app._update_worship_live_session(
            "grace", data["id"], "timer_countdown", duration=300
        )
        self.assertEqual(state["stage_timer_mode"], "countdown")
        self.assertEqual(state["stage_timer_duration"], 300)
        state = app._update_worship_live_session("grace", data["id"], "timer_reset")
        self.assertEqual(state["stage_timer_mode"], "")

    def test_live_state_sends_idempotent_video_commands(self):
        data = self._session_data()
        app._create_worship_live_session(data)

        state = app._update_worship_live_session("grace", data["id"], "video_play")
        self.assertEqual(state["video_action"], "play")
        self.assertEqual(state["video_revision"], 1)
        state = app._update_worship_live_session("grace", data["id"], "video_restart")
        self.assertEqual(state["video_action"], "restart")
        self.assertEqual(state["video_revision"], 2)
        self.assertEqual(app._public_worship_live_state(state)["video_revision"], 2)

    def test_stage_details_are_excluded_from_audience_state(self):
        data = {**self._session_data(), "stage_message": "Private note", "stage_timer_mode": "elapsed"}

        audience = app._public_worship_live_state(data)
        stage = app._public_worship_live_state(data, include_stage=True)

        self.assertNotIn("stage_message", audience)
        self.assertNotIn("stage_timer_mode", audience)
        self.assertEqual(stage["stage_message"], "Private note")
        self.assertEqual(stage["stage_timer_mode"], "elapsed")

    def test_mixed_role_cookies_prefer_control_state_details(self):
        data = {
            **self._session_data(),
            "stage_message": "Prayer next",
            "stage_timer_mode": "elapsed",
        }
        app._create_worship_live_session(data)
        tokens = {
            role: app._make_worship_live_token(
                scope="grace", session_id=data["id"], role=role
            )
            for role in ("view", "control", "stage")
        }
        with app.app.test_client() as client:
            exchanged = client.post(
                f"/worship/live/exchange/{data['id']}",
                json=tokens,
                headers={"X-Worship-Live": "1", "User-Agent": "Mozilla/5.0"},
            )
            self.assertEqual(exchanged.status_code, 200)
            state = client.get(f"/worship/live/state/{data['id']}").get_json()

        self.assertEqual(state["stage_message"], "Prayer next")
        self.assertEqual(state["stage_timer_mode"], "elapsed")

    def test_live_deck_can_edit_split_and_insert_scripture(self):
        data = {
            **self._session_data(),
            "slides": [
                {
                    "kind": "lyric",
                    "id": "sample",
                    "title": "Sample",
                    "part_label": "Verse 1",
                    "lines": ["Line one", "Line two", "Line three", "Line four"],
                    "font_size": 48,
                },
                {"kind": "divider", "id": "next", "title": "Next song", "lines": []},
            ],
            "slide_count": 2,
            "deck_revision": 0,
        }
        app._create_worship_live_session(data)

        edited = app._update_worship_live_session(
            "grace", data["id"], "edit_slide", 0, lines=["Corrected one", "Corrected two"]
        )
        self.assertEqual(edited["slides"][0]["lines"], ["Corrected one", "Corrected two"])
        self.assertEqual(edited["deck_revision"], 1)

        split = app._update_worship_live_session(
            "grace", data["id"], "split_slide", 0, split_after=1
        )
        self.assertEqual(split["slide_count"], 3)
        self.assertEqual(split["slides"][0]["lines"], ["Corrected one"])
        self.assertEqual(split["slides"][1]["lines"], ["Corrected two"])

        inserted = app._update_worship_live_session(
            "grace", data["id"], "insert_scripture", 0,
            title="John 3:16", version="KJV",
            lines=["For God so loved the world,", "that he gave his only begotten Son."],
        )
        self.assertEqual(inserted["slides"][1]["title"], "John 3:16")
        self.assertEqual(inserted["slides"][1]["version"], "KJV")
        self.assertEqual(inserted["slides"][1]["type"], "scripture")
        self.assertEqual(inserted["deck_revision"], 3)

    def test_live_edit_rejects_a_stale_slide_index(self):
        data = {
            **self._session_data(),
            "slides": [{"kind": "lyric", "id": "sample", "title": "Sample", "lines": ["One", "Two"]}],
            "slide_count": 1,
        }
        app._create_worship_live_session(data)

        with self.assertRaisesRegex(ValueError, "live slide changed"):
            app._update_worship_live_session(
                "grace", data["id"], "edit_slide", 1, lines=["Correction"]
            )

    def test_start_live_returns_presenter_and_remote_urls(self):
        selected = [{
            "id": "sample",
            "title": "Sample Song",
            "parts": {"verse1": ["A lyric line"]},
            "arrangement": ["verse1"],
            "validation": {"status": "verified"},
            "review": {"status": "approved"},
        }]
        original_resolve = app._resolve_selected_worship_items
        try:
            app._resolve_selected_worship_items = lambda *_args, **_kwargs: selected
            with app.app.test_request_context(
                "/worship/live/start", method="POST", data={"song_order": "sample", "song_ids": ["sample"]}
            ):
                g.flask_dance_google = type("_FakeGoogle", (), {"authorized": True})()
                app.session["user_email"] = "leader@example.com"
                fingerprint = app._worship_deck_fingerprint(app._build_worship_mobile_slides(selected))
                app.session[app._WORSHIP_DECK_REVIEW_SESSION_KEY] = {
                    "scope": "default",
                    "fingerprint": fingerprint,
                    "reviewed_epoch": time.time(),
                }
                response = app.worship_live_start()
                active_pointer = dict(app.session[app._WORSHIP_LIVE_ACTIVE_SESSION_KEY])
        finally:
            app._resolve_selected_worship_items = original_resolve

        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertIn("/worship/live/present/", payload["presenter_url"])
        self.assertIn("/worship/live/remote/", payload["remote_url"])
        self.assertIn("/worship/live/stage/", payload["stage_url"])
        presenter = urlparse(payload["presenter_url"])
        remote = urlparse(payload["remote_url"])
        self.assertFalse(presenter.query)
        self.assertIn("view=", presenter.fragment)
        self.assertIn("control=", presenter.fragment)
        self.assertFalse(remote.query)
        self.assertTrue(remote.fragment.startswith("control="))
        self.assertTrue(urlparse(payload["stage_url"]).fragment.startswith("stage="))
        self.assertEqual(
            active_pointer["session_id"],
            next(iter(app._worship_live_memory.values()))["id"],
        )
        stored = next(iter(app._worship_live_memory.values()))
        self.assertEqual(stored["slides"][0]["title"], "Sample Song")
        self.assertEqual(payload["preflight_warnings"], [])

    def test_live_preflight_warns_before_starting_questionable_service(self):
        selected = [{
            "id": "sample",
            "title": "Unchecked Song",
            "parts": {"verse1": ["A lyric line"]},
            "arrangement": ["verse1"],
        }]
        original_resolve = app._resolve_selected_worship_items
        try:
            app._resolve_selected_worship_items = lambda *_args, **_kwargs: selected
            with app.app.test_request_context(
                "/worship/live/start", method="POST", data={"song_order": "sample"}
            ):
                g.flask_dance_google = type("_FakeGoogle", (), {"authorized": True})()
                app.session["user_email"] = "leader@example.com"
                app.session["worship_simple_mode"] = False
                response, status = app.worship_live_start()
                payload = response.get_json()

            self.assertEqual(status, 409)
            self.assertTrue(payload["preflight_required"])
            self.assertTrue(any("second source" in warning for warning in payload["warnings"]))
            self.assertTrue(any("human approval" in warning for warning in payload["warnings"]))
            self.assertFalse(app._worship_live_memory)

            with app.app.test_request_context(
                "/worship/live/start",
                method="POST",
                data={"song_order": "sample", "confirm_preflight": "1"},
            ):
                g.flask_dance_google = type("_FakeGoogle", (), {"authorized": True})()
                app.session["user_email"] = "leader@example.com"
                app.session["worship_simple_mode"] = False
                confirmed = app.worship_live_start()

            self.assertEqual(confirmed.status_code, 200)
            self.assertTrue(confirmed.get_json()["ok"])
            self.assertTrue(app._worship_live_memory)
        finally:
            app._resolve_selected_worship_items = original_resolve

    def test_live_preflight_flags_crowded_lyrics_and_online_video(self):
        items = [{
            "id": "video",
            "title": "Welcome video",
            "type": "video",
            "video_id": "abcdefghijk",
        }]
        slides = [
            {"kind": "lyric", "is_crowded": True},
            {"kind": "video"},
        ]

        warnings = app._worship_live_preflight_warnings(items, slides)

        self.assertTrue(any("crowded lyric slide" in warning for warning in warnings))
        self.assertTrue(any("online video" in warning for warning in warnings))

    def test_active_live_session_returns_fresh_owner_recovery_links(self):
        data = {**self._session_data(), "created_by": "leader@example.com"}
        app._create_worship_live_session(data)

        with app.app.test_request_context("/worship"):
            app.session["user_email"] = "leader@example.com"
            app.session["worship_church_id"] = "grace"
            app.session[app._WORSHIP_LIVE_ACTIVE_SESSION_KEY] = {
                "scope": "grace",
                "session_id": data["id"],
            }
            active = app._active_worship_live_context()

        self.assertEqual(active["name"], "Sunday Worship")
        self.assertEqual(active["current_slide"], 1)
        self.assertEqual(active["slide_count"], 3)
        self.assertIn("#view=", active["presenter_url"])
        self.assertIn("&control=", active["presenter_url"])
        self.assertIn("#control=", active["remote_url"])

    def test_active_live_session_rejects_another_users_session(self):
        data = {**self._session_data(), "created_by": "other@example.com"}
        app._create_worship_live_session(data)

        with app.app.test_request_context("/worship"):
            app.session["user_email"] = "leader@example.com"
            app.session["worship_church_id"] = "grace"
            app.session[app._WORSHIP_LIVE_ACTIVE_SESSION_KEY] = {
                "scope": "grace",
                "session_id": data["id"],
            }
            self.assertIsNone(app._active_worship_live_context())
            self.assertNotIn(app._WORSHIP_LIVE_ACTIVE_SESSION_KEY, app.session)

    def test_active_live_session_can_be_ended_from_builder(self):
        data = {**self._session_data(), "created_by": "leader@example.com"}
        app._create_worship_live_session(data)

        with app.app.test_request_context("/worship/live/end-active", method="POST"):
            app.session["user_email"] = "leader@example.com"
            app.session["worship_church_id"] = "grace"
            app.session[app._WORSHIP_LIVE_ACTIVE_SESSION_KEY] = {
                "scope": "grace",
                "session_id": data["id"],
            }
            response = app.worship_live_end_active.__wrapped__()
            self.assertEqual(response.status_code, 302)
            self.assertNotIn(app._WORSHIP_LIVE_ACTIVE_SESSION_KEY, app.session)

        self.assertIsNone(app._get_worship_live_session("grace", data["id"]))

    def test_builder_cannot_end_another_users_live_session(self):
        data = {**self._session_data(), "created_by": "other@example.com"}
        app._create_worship_live_session(data)

        with app.app.test_request_context("/worship/live/end-active", method="POST"):
            app.session["user_email"] = "leader@example.com"
            app.session["worship_church_id"] = "grace"
            app.session[app._WORSHIP_LIVE_ACTIVE_SESSION_KEY] = {
                "scope": "grace",
                "session_id": data["id"],
            }
            response = app.worship_live_end_active.__wrapped__()
            self.assertEqual(response.status_code, 302)
            self.assertNotIn(app._WORSHIP_LIVE_ACTIVE_SESSION_KEY, app.session)

        self.assertIsNotNone(app._get_worship_live_session("grace", data["id"]))

    def test_start_live_rejects_a_stale_library_tab(self):
        with app.app.test_request_context(
            "/worship/live/start",
            method="POST",
            data={"worship_scope": "old-library", "song_ids": ["sample"]},
        ):
            g.flask_dance_google = type("_FakeGoogle", (), {"authorized": True})()
            app.session["user_email"] = "leader@example.com"
            app.session["worship_church_id"] = "current-library"
            response, status = app.worship_live_start()

        self.assertEqual(status, 409)
        self.assertIn("session changed", response.get_json()["error"])

    def test_presenter_renders_without_login(self):
        data = self._session_data()
        data["slide_count"] = 2
        selected = [{
            "id": "sample",
            "title": "Sample Song",
            "parts": {"verse1": ["A lyric line"]},
            "arrangement": ["verse1"],
        }]
        data["slides"] = app._build_worship_mobile_slides(selected)
        app._create_worship_live_session(data)
        view = app._make_worship_live_token(scope="grace", session_id=data["id"], role="view")
        control = app._make_worship_live_token(scope="grace", session_id=data["id"], role="control")
        client = app.app.test_client()
        bootstrap = client.get(f"/worship/live/present/{data['id']}")
        self.assertIn("Securing this presenter", bootstrap.get_data(as_text=True))
        exchange = client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"view": view, "control": control},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)
        original_resolve = app._resolve_worship_ids_for_scope
        try:
            app._resolve_worship_ids_for_scope = lambda *_args: self.fail("stored live slides should be used")
            response = client.get(f"/worship/live/present/{data['id']}")
        finally:
            app._resolve_worship_ids_for_scope = original_resolve

        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        self.assertIn("Sample Song", html)
        self.assertIn("Start presenting", html)
        self.assertIn("remote-qr", html)
        self.assertIn("stage-qr", html)
        self.assertIn("End session", html)
        self.assertIn("Keyboard backup:", html)
        self.assertIn("function fitActiveSlide()", html)
        self.assertIn("commandQueue=Promise.resolve()", html)
        self.assertIn("pendingCommands===1", html)
        self.assertIn("window.addEventListener('resize',queueFit)", html)
        self.assertIn("render(current,true,clearWords)", html)
        self.assertIn("Remote offline · keyboard works", html)
        self.assertEqual(response.headers["Cache-Control"], "private, no-store")

    def test_live_control_post_is_capability_csrf_exempt(self):
        self.assertIn("/worship/live/exchange/", app._CSRF_CAPABILITY_POST_PREFIXES)
        self.assertIn("/worship/live/control/", app._CSRF_CAPABILITY_POST_PREFIXES)

    def test_live_routes_are_private_and_hidden_from_automated_indexing(self):
        response = app.app.test_client().get(
            "/worship/live/state/live-session-abcdefghijkl"
        )

        self.assertEqual(response.status_code, 410)
        self.assertEqual(response.headers["Cache-Control"], "private, no-store")
        self.assertEqual(response.headers["Pragma"], "no-cache")
        self.assertEqual(response.headers["Expires"], "0")
        self.assertEqual(response.headers["Referrer-Policy"], "no-referrer")
        self.assertEqual(
            response.headers["X-Robots-Tag"],
            "noindex, nofollow, noarchive, nosnippet",
        )
        robots = app.app.test_client().get("/robots.txt").get_data(as_text=True)
        self.assertIn("Disallow: /worship/live/", robots)

    def test_automated_preview_cannot_exchange_live_capability(self):
        data = self._session_data()
        app._create_worship_live_session(data)
        stage = app._make_worship_live_token(
            scope="grace", session_id=data["id"], role="stage"
        )

        with self.assertLogs(app.app.logger, level="INFO") as captured:
            response = app.app.test_client().post(
                f"/worship/live/exchange/{data['id']}",
                json={"stage": stage},
                headers={
                    "X-Worship-Live": "1",
                    "User-Agent": "Mozilla/5.0 (compatible; Google-Read-Aloud)",
                },
            )

        self.assertEqual(response.status_code, 403)
        self.assertNotIn(
            app._WORSHIP_LIVE_STAGE_COOKIE,
            "".join(response.headers.getlist("Set-Cookie")),
        )
        self.assertIn("event=exchange_rejected", "\n".join(captured.output))
        self.assertNotIn(stage, "\n".join(captured.output))

    def test_control_route_updates_state_and_rejects_view_token(self):
        data = self._session_data()
        app._create_worship_live_session(data)
        control = app._make_worship_live_token(scope="grace", session_id=data["id"], role="control")
        view = app._make_worship_live_token(scope="grace", session_id=data["id"], role="view")

        with app.app.test_request_context(
            f"/worship/live/control/{control}", method="POST", json={"action": "next"}
        ):
            response = app.worship_live_control(control)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["current_index"], 1)

        with app.app.test_request_context(
            f"/worship/live/control/{view}", method="POST", json={"action": "next"}
        ):
            response, status = app.worship_live_control(view)
        self.assertEqual(status, 410)

    def test_control_route_applies_live_slide_edits(self):
        data = {
            **self._session_data(),
            "slides": [{"kind": "lyric", "id": "sample", "title": "Sample", "lines": ["Old one", "Old two"]}],
            "slide_count": 1,
            "deck_revision": 0,
        }
        app._create_worship_live_session(data)
        control = app._make_worship_live_token(scope="grace", session_id=data["id"], role="control")
        client = app.app.test_client()
        client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"control": control},
            headers={"X-Worship-Live": "1"},
        )

        response = client.post(
            f"/worship/live/control/{data['id']}",
            json={"action": "edit_slide", "index": 0, "lines": ["New one", "New two"]},
            headers={"X-Worship-Live": "1"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["deck_revision"], 1)
        stored = app._get_worship_live_session("grace", data["id"])
        self.assertEqual(stored["slides"][0]["lines"], ["New one", "New two"])

    def test_exact_deck_review_fingerprint_ignores_private_notes_and_expires(self):
        slides = [{"kind": "lyric", "title": "Song", "lines": ["Line"], "note": "Start softly"}]
        same_visuals = [{"kind": "lyric", "title": "Song", "lines": ["Line"], "note": "Different cue"}]
        changed_visuals = [{"kind": "lyric", "title": "Song", "lines": ["Changed"]}]

        with app.app.test_request_context("/worship"):
            fingerprint = app._worship_deck_fingerprint(slides)
            app._remember_worship_deck_review(fingerprint)
            self.assertTrue(app._worship_deck_was_reviewed(app._worship_deck_fingerprint(same_visuals)))
            self.assertFalse(app._worship_deck_was_reviewed(app._worship_deck_fingerprint(changed_visuals)))
            app.session[app._WORSHIP_DECK_REVIEW_SESSION_KEY]["reviewed_epoch"] = (
                time.time() - app._WORSHIP_DECK_REVIEW_TTL - 1
            )
            self.assertFalse(app._worship_deck_was_reviewed(fingerprint))

    def test_cookie_control_requires_exchange_header_and_can_end_session(self):
        data = self._session_data()
        app._create_worship_live_session(data)
        control = app._make_worship_live_token(scope="grace", session_id=data["id"], role="control")
        client = app.app.test_client()

        exchange = client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"control": control},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)
        rejected = client.post(f"/worship/live/control/{data['id']}", json={"action": "next"})
        self.assertEqual(rejected.status_code, 400)
        ended = client.post(
            f"/worship/live/control/{data['id']}",
            json={"action": "end"},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(ended.status_code, 200)
        self.assertTrue(ended.get_json()["ended"])
        self.assertIsNone(app._get_worship_live_session("grace", data["id"]))

    def test_control_event_log_excludes_tokens_messages_and_raw_session_id(self):
        data = self._session_data()
        app._create_worship_live_session(data)
        control = app._make_worship_live_token(
            scope="grace", session_id=data["id"], role="control"
        )
        client = app.app.test_client()
        exchange = client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"control": control},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)

        private_message = "Prayer for Jordan after worship"
        with self.assertLogs(app.app.logger, level="INFO") as captured:
            response = client.post(
                f"/worship/live/control/{data['id']}",
                json={"action": "set_message", "message": private_message},
                headers={"X-Worship-Live": "1"},
            )

        self.assertEqual(response.status_code, 200)
        log_output = "\n".join(captured.output)
        self.assertIn("event=action", log_output)
        self.assertIn("action=set_message", log_output)
        self.assertIn("revision=1", log_output)
        self.assertNotIn(private_message, log_output)
        self.assertNotIn(control, log_output)
        self.assertNotIn(data["id"], log_output)

    def test_remote_and_qr_render_from_control_capability(self):
        data = self._session_data()
        selected = [{
            "id": "sample",
            "title": "Sample Song",
            "parts": {"verse1": ["A lyric line"]},
            "arrangement": ["verse1"],
        }]
        data["slides"] = app._build_worship_mobile_slides(selected)
        data["slide_count"] = len(data["slides"])
        app._create_worship_live_session(data)
        control = app._make_worship_live_token(scope="grace", session_id=data["id"], role="control")

        client = app.app.test_client()
        exchange = client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"control": control},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)
        remote = client.get(f"/worship/live/remote/{data['id']}")
        self.assertEqual(remote.status_code, 200)
        self.assertIn("Next →", remote.get_data(as_text=True))
        self.assertIn('id="wr-nav-context"', remote.get_data(as_text=True))
        self.assertIn("function setSending(value)", remote.get_data(as_text=True))
        self.assertIn("stageMessageInput.value=stageMessage", remote.get_data(as_text=True))
        self.assertIn("Previous · tap to show", remote.get_data(as_text=True))
        self.assertIn("Next · tap to show", remote.get_data(as_text=True))
        self.assertIn('id="wr-next-preview"', remote.get_data(as_text=True))
        self.assertIn('id="wr-next-lines"', remote.get_data(as_text=True))
        self.assertIn("Jump to any slide", remote.get_data(as_text=True))
        self.assertIn('class="wr-song-map"', remote.get_data(as_text=True))
        self.assertIn("Repeat chorus", remote.get_data(as_text=True))
        self.assertIn("Next:", remote.get_data(as_text=True))
        self.assertIn("Undo jump", remote.get_data(as_text=True))
        self.assertIn("Clear words", remote.get_data(as_text=True))
        self.assertIn("Start 5:00", remote.get_data(as_text=True))
        self.assertIn("Open Stage View", remote.get_data(as_text=True))
        self.assertIn("requestWakeLock(false)", remote.get_data(as_text=True))
        self.assertIn("draw(current,true,clearWords)", remote.get_data(as_text=True))
        self.assertIn("End this session", remote.get_data(as_text=True))

        qr = client.get(f"/worship/live/remote-qr/{data['id']}.png")
        self.assertEqual(qr.status_code, 200)
        self.assertEqual(qr.mimetype, "image/png")
        self.assertEqual(qr.headers["Cache-Control"], "private, no-store")

    def test_stage_view_is_stage_only_and_qr_creation_requires_control(self):
        data = self._session_data()
        selected = [{
            "id": "sample",
            "title": "Sample Song",
            "parts": {"verse1": ["Current lyric"], "chorus": ["Upcoming lyric"]},
            "arrangement": ["verse1", "chorus"],
            "key": "E",
        }]
        data["slides"] = app._build_worship_mobile_slides(selected)
        data["slide_count"] = len(data["slides"])
        app._create_worship_live_session(data)
        stage_token = app._make_worship_live_token(scope="grace", session_id=data["id"], role="stage")
        client = app.app.test_client()
        exchange = client.post(
            f"/worship/live/exchange/{data['id']}",
            json={"stage": stage_token},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)

        stage = client.get(f"/worship/live/stage/{data['id']}")
        self.assertEqual(stage.status_code, 200)
        html = stage.get_data(as_text=True)
        self.assertIn("Stage View", html)
        self.assertIn("Up next", html)
        self.assertIn("Full screen + stay awake", html)
        self.assertIn("requestFullscreen", html)
        self.assertIn("Audience (AirPlay) words cleared", html)
        self.assertIn("Saved cue ·", html)
        self.assertIn("function fitCards()", html)
        self.assertIn("needsDraw=nextRevision>revision", html)
        self.assertIn("if(nextRevision<revision)", html)
        self.assertIn("Reconnecting…", html)
        self.assertIn("'Over '+formatSeconds(remaining)", html)
        self.assertIn("function itemContext(index)", html)
        self.assertIn('"key": "E"', html)

        # A stage-only device may read private stage state, but cannot mint new
        # stage links. QR creation is reserved for the controller.
        qr = client.get(f"/worship/live/stage-qr/{data['id']}.png")
        self.assertEqual(qr.status_code, 410)

        controller = app.app.test_client()
        control_token = app._make_worship_live_token(
            scope="grace", session_id=data["id"], role="control"
        )
        exchange = controller.post(
            f"/worship/live/exchange/{data['id']}",
            json={"control": control_token},
            headers={"X-Worship-Live": "1"},
        )
        self.assertEqual(exchange.status_code, 200)
        qr = controller.get(f"/worship/live/stage-qr/{data['id']}.png")
        self.assertEqual(qr.status_code, 200)
        self.assertEqual(qr.mimetype, "image/png")
        self.assertEqual(qr.headers["Cache-Control"], "private, no-store")


if __name__ == "__main__":
    unittest.main()
