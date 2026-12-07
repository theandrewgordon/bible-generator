"""Behavior regressions in the December motion/live-planning changes."""
import json
import time
from io import BytesIO
from pathlib import Path

import pytest
from flask import g
from pptx import Presentation

import app as site


@pytest.fixture
def local_live(monkeypatch):
    monkeypatch.setattr(site, 'db', None)
    monkeypatch.setattr(site, 'APP_ENV', 'dev')
    monkeypatch.setattr(site, '_worship_live_memory', {})
    monkeypatch.setattr(site, '_worship_live_state_cache', {})
    data = {'id': 'test-session-abcdefghijkl', 'scope': 'grace', 'name': 'Sunday',
            'slides': [{'kind': 'lyric', 'id': 'old', 'lines': ['Original']}],
            'slide_count': 1, 'current_index': 0, 'revision': 0,
            'stage_message': 'Private leader note', 'expires_epoch': time.time()+3600}
    site._create_worship_live_session(data)
    return data


def cookie_client(data, role):
    client = site.app.test_client()
    token = site._make_worship_live_token(scope=data['scope'], session_id=data['id'], role=role)
    client.set_cookie(getattr(site, '_WORSHIP_LIVE_'+role.upper()+'_COOKIE'), token, path='/worship/live')
    return client


def test_legacy_stream_authenticates_before_response_and_never_replays_stage_data(local_live):
    path = '/worship/live/stream/'+local_live['id']
    stage = cookie_client(local_live, 'stage').get(path)
    assert 'Private leader note' in stage.get_data(as_text=True)
    assert not stage.is_streamed  # No sleeping generator occupying the thread pool.
    audience = cookie_client(local_live, 'view').get(path, headers={'Last-Event-ID': '1'})
    assert audience.status_code == 200
    assert 'Private leader note' not in audience.get_data(as_text=True)
    assert 'no-store' in audience.headers['Cache-Control']
    assert site.app.test_client().get(path).status_code == 410
    assert site.app.test_client().get(path, headers={'Last-Event-ID': '0'}).status_code == 410


def test_phone_adds_from_session_church_and_undo_survives_navigation(local_live, monkeypatch):
    seen = []
    song = {'id': 'new', 'title': 'New Song', 'parts': {'verse1': ['New lyric']}, 'arrangement': ['verse1']}
    def library(*, scope):
        seen.append(scope)
        return [song]
    monkeypatch.setattr(site, 'list_worship_songs', library)
    client = cookie_client(local_live, 'control')
    path = '/worship/live/control/'+local_live['id']
    def command(action, **extra):
        return client.post(path, json={'action': action, **extra}, headers={'X-Worship-Live': '1'})
    assert command('add_song', song_title='New Song').status_code == 200
    assert seen == ['grace']
    assert command('next').status_code == 200
    assert command('undo_add_song').status_code == 200
    stored = site._get_worship_live_session('grace', local_live['id'])
    assert len(stored['slides']) == 1
    assert stored['current_index'] == 0
    fields = site._worship_live_extra_fields({'last_added_count': 2, 'last_added_at': 1})
    assert fields['last_added_count'] == 2 and fields['last_added_at'] == 1


def launch(monkeypatch, data, *, editable=True, warnings=None, persist=None):
    songs = [{'id': 'edited', 'title': 'Edited', 'parts': {'verse1': ['Line']}, 'arrangement': ['verse1']}]
    old = {**songs[0], 'id':'old', 'title':'Original order'}
    by_id = {'old':old, 'edited':songs[0]}
    monkeypatch.setattr(site, '_resolve_selected_worship_items', lambda order, ids, **kwargs: [by_id[sid] for sid in (order.split(',') if order else ids)])
    monkeypatch.setattr(site, '_get_worship_setlist', lambda sid: {'id': 'saved', 'name': 'Named set', 'date': '2026-12-01', 'songs': ['old']} if sid == 'saved' else None)
    monkeypatch.setattr(site, '_worship_can_edit', lambda: editable)
    monkeypatch.setattr(site, '_worship_simple_mode', lambda: False)
    monkeypatch.setattr(site, '_worship_live_preflight_warnings', lambda *a, **k: warnings or [])
    if persist:
        monkeypatch.setattr(site, '_persist_worship_setlist', persist)
    with site.app.test_request_context('/worship/live/start', method='POST', data=data):
        g.flask_dance_google = type('Auth', (), {'authorized': True})()
        site.session['user_email'] = 'leader@example.test'
        return site.app.make_response(site.worship_live_start())


def test_overwrite_uses_edited_order_and_notes_and_keeps_saved_identity(local_live, monkeypatch):
    saved = []
    response = launch(monkeypatch, {'setlist_id': 'saved', 'song_order': 'edited', 'notes_json': '{"edited":"New cue"}', 'save_mode': 'overwrite'}, persist=lambda data, previous: saved.append((data, previous)))
    assert response.status_code == 200
    assert saved[0][0]['id'] == saved[0][1] == 'saved'
    assert saved[0][0]['songs'] == ['edited']
    assert saved[0][0]['notes'] == {'edited': 'New cue'}


def test_preflight_cancel_does_not_save_anything(local_live, monkeypatch):
    saved = []
    response = launch(monkeypatch, {'song_order': 'edited', 'save_mode': 'new'}, warnings=['Review slides'], persist=lambda *a: saved.append(a))
    assert response.status_code == 409 and not saved


def test_read_only_leader_cannot_save_through_go_live(local_live, monkeypatch):
    assert launch(monkeypatch, {'song_order': 'edited', 'save_mode': 'new'}, editable=False).status_code == 403


def test_snapshot_failure_is_reported(local_live, monkeypatch):
    def fail(*a):
        raise RuntimeError('Storage unavailable')
    response = launch(monkeypatch, {'song_order': 'edited', 'save_mode': 'new'}, persist=fail)
    assert response.status_code == 503
    assert 'could not be saved' in response.get_json()['error']


def test_background_mutation_rejects_viewer_and_stale_church(local_live, monkeypatch):
    monkeypatch.setattr(site, '_worship_can_edit', lambda: False)
    with site.app.test_request_context('/worship/set-background', method='POST'):
        g.flask_dance_google = type('Auth', (), {'authorized': True})()
        with pytest.raises(Exception) as exc:
            site.worship_set_background()
        assert exc.value.code == 403
    monkeypatch.setattr(site, '_worship_can_edit', lambda: True)
    monkeypatch.setattr(site, '_current_worship_scope', lambda: 'new-church')
    with site.app.test_request_context('/worship/set-background', method='POST', data={'worship_scope': 'old-church'}):
        g.flask_dance_google = type('Auth', (), {'authorized': True})()
        assert site.app.make_response(site.worship_set_background()).status_code == 409


MOTIONS = [name for name, cfg in json.loads((Path(site.app.root_path)/'static/worship/backgrounds/backgrounds.json').read_text()).items() if cfg.get('video')]


@pytest.mark.parametrize('name', MOTIONS)
def test_every_motion_exports_as_a_readable_still(name):
    prs = Presentation()
    site.create_divider_slide(prs, 'Motion song', '', song_bg=name)
    site.create_content_slide(prs, ['Test lyrics'], song_bg=name)
    buf = BytesIO(); prs.save(buf); buf.seek(0)
    exported = Presentation(buf)
    assert len(exported.slides) == 2
    for slide in exported.slides:
        assert any(shape.shape_type == 13 for shape in slide.shapes)
    path, _ = site._resolve_bg('song', name, still=True)
    assert path.suffix == '.jpg'
    assert path.name == site._load_bg_config()[name]['poster']


def test_import_save_and_add_returns_to_planner_after_success(monkeypatch):
    song = {'id':'imported', 'title':'Imported', 'parts':{'verse1':['Line']}, 'arrangement':['verse1']}
    saved = []
    monkeypatch.setattr(site, '_worship_can_edit', lambda: True)
    monkeypatch.setattr(site, '_load_pending_worship_song', lambda token: {'song':song})
    monkeypatch.setattr(site, '_delete_pending_worship_song', lambda token: None)
    monkeypatch.setattr(site, 'get_worship_song', lambda sid: None)
    monkeypatch.setattr(site, 'save_worship_song', lambda data: saved.append(data))
    with site.app.test_request_context('/worship/import/review/'+'x'*24, method='POST', data={'action':'save_and_add','rights_confirmed':'1'}):
        g.flask_dance_google = type('Auth', (), {'authorized':True})()
        response = site.worship_import_review('x'*24)
    assert saved and response.status_code == 302
    assert response.location == '/worship?add_song=imported'


def test_rebuilt_mesh_is_periodic_with_continuous_velocity():
    import math
    from scripts.rebuild_worship_motion import mesh_at
    points = lambda phase: [v for _, quad in mesh_at(phase) for v in quad]
    zero, full = points(0), points(math.tau)
    assert max(abs(a-b) for a,b in zip(zero, full)) < 1e-9
    eps = 1e-4
    before, after = points(math.tau-eps), points(eps)
    assert max(abs((z-b)-(a-z)) for z,b,a in zip(zero,before,after)) < 1e-6


def test_add_undo_metadata_survives_firestore_round_trip(local_live, monkeypatch):
    from types import SimpleNamespace
    stored = dict(local_live)
    class Ref:
        def get(self, **kwargs):
            data = dict(stored)
            if kwargs.get('field_paths'):
                data = {key:data[key] for key in kwargs['field_paths'] if key in data}
            return SimpleNamespace(exists=True, to_dict=lambda: data)
    ref = Ref()
    class Transaction:
        def set(self, _ref, fields, **kwargs):
            stored.update(fields)
    monkeypatch.setattr(site, 'db', SimpleNamespace(transaction=lambda:Transaction()))
    monkeypatch.setattr(site, '_worship_live_ref_for_scope', lambda scope:SimpleNamespace(document=lambda sid:ref))
    monkeypatch.setattr(site.firestore, 'transactional', lambda fn:fn)
    monkeypatch.setattr(site, '_worship_live_hot', lambda:False)
    site._update_worship_live_session('grace', stored['id'], 'add_song', song_slides=[{'kind':'lyric','id':'added','lines':['Added']}])
    assert stored['last_added_count'] == 1
    site._update_worship_live_session('grace', stored['id'], 'next')
    # Models a new process/request: no remembered insertion in process-local memory.
    site._worship_live_state_cache.clear()
    site._update_worship_live_session('grace', stored['id'], 'undo_add_song')
    assert stored['slide_count'] == 1
    assert stored['last_added_count'] == 0
    assert stored['slides'][0]['id'] == 'old'
