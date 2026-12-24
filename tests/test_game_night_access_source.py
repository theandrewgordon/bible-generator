from types import SimpleNamespace

import pytest

import app as app_module
from faithsparks.services.users import family_game_night_access_source, has_family_game_night_access
from faithsparks.views import act_it_out


@pytest.mark.parametrize("data, source", [
    ({"isPro": False, "plan": "free"}, "free"),
    ({"isPro": False, "plan": "family"}, "free"),
    ({"isPro": True}, "plus"),
    ({"isPro": False, "purchases": {"family_game_night": True}}, "purchase"),
    ({"isPro": True, "purchases": {"family_game_night": True}}, "purchase"),
])
def test_membership_and_one_time_ownership_have_distinct_access_sources(data, source):
    assert family_game_night_access_source(data) == source
    assert has_family_game_night_access(data) is (source != "free")


@pytest.mark.parametrize("account", [
    {"isPro": True, "plan": "family"},
    {"purchases": {"family_game_night": True}},
    {"isPro": True, "purchases": {"family_game_night": True}},
])
def test_complete_host_starts_without_another_unlock_offer(monkeypatch, account):
    monkeypatch.setattr(act_it_out, "_host_email", lambda: "host@example.test")
    monkeypatch.setattr(act_it_out, "get_user_doc", lambda email: account)
    with app_module.app.test_client() as client:
        page = client.get("/family-game-night", base_url="https://faithsparkslearning.com")
    assert page.status_code == 200
    invitation = page.get_data(as_text=True).split('<section class="fgn-hero">', 1)[1].split('</section>', 1)[0]
    assert 'href="/family-game-night/play">Start a game</a>' in invitation
    assert "Complete is unlocked" in invitation
    assert "Unlock Complete" not in invitation and "$19" not in invitation
    assert "play_free_click" not in invitation and "unlock_click" not in invitation
    assert b'action="/family-game-night/checkout"' not in page.data


def test_former_member_sees_why_a_previous_checkout_still_unlocks_complete(monkeypatch):
    monkeypatch.setattr(app_module, "google", SimpleNamespace(authorized=True))
    monkeypatch.setattr(act_it_out, "get_user_doc", lambda email: {
        "isPro": False, "plan": "free", "purchases": {"family_game_night": True},
    })
    with app_module.app.test_client() as client:
        with client.session_transaction() as sess:
            sess["user_email"] = "former-member@example.com"
            sess["user_info"] = {"email": "former-member@example.com"}
            sess["user_owned_packs"] = ["-"]
        page = client.get("/family-game-night")
    assert page.status_code == 200
    assert b"previous one-time checkout" in page.data
    assert b"separate from Plus" in page.data
    assert b"You own it" in page.data
    assert b"Buy once for $19" not in page.data
