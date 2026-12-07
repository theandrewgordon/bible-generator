"""Opt-in real Chromium regressions: RUN_WORSHIP_BROWSER_TESTS=1 pytest this file.

Uses Flask's test client for all HTTP; no production service or account is touched.
"""
import os
import time
from pathlib import Path
from urllib.parse import urlsplit

import pytest
from flask import g, render_template

import app as site

pytestmark = pytest.mark.skipif(os.getenv('RUN_WORSHIP_BROWSER_TESTS') != '1', reason='Opt-in Chromium smoke checks')


@pytest.fixture
def browser_page(monkeypatch):
    from playwright.sync_api import sync_playwright
    monkeypatch.setattr(site, 'db', None)
    monkeypatch.setattr(site, 'APP_ENV', 'dev')
    monkeypatch.setattr(site, '_worship_live_memory', {})
    monkeypatch.setattr(site, '_worship_live_state_cache', {})
    with sync_playwright() as pw:
        browser = getattr(pw, os.getenv('WORSHIP_BROWSER', 'chromium')).launch()
        context = browser.new_context()
        page = context.new_page()
        client = site.app.test_client(use_cookies=False)
        def handle(route):
            req = route.request
            parsed = urlsplit(req.url)
            headers = req.all_headers()
            # WebKit attaches Cookie after interception; bridge its actual jar
            # when forwarding to Flask without a real HTTP socket.
            if not headers.get('cookie'):
                headers['cookie'] = '; '.join(cookie['name']+'='+cookie['value'] for cookie in context.cookies(req.url))
            response = client.open(parsed.path+('?' + parsed.query if parsed.query else ''),
                                   method=req.method, data=req.post_data_buffer, headers=headers)
            headers = {k:v for k,v in response.headers.items() if k.lower() not in ('content-length','transfer-encoding')}
            route.fulfill(status=response.status_code, headers=headers, body=response.get_data())
        page.route('http://localhost/**', handle)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        yield page, context, errors
        browser.close()


def seed(context, role='control'):
    song = {'id':'one', 'title':'Test song', 'parts':{'verse1':['First lyric','Second lyric']}, 'arrangement':['verse1'], 'background':'soft-blue-motion.mp4'}
    with site.app.test_request_context('/worship'):
        slides = site._build_worship_mobile_slides([song])
    # Add a different video and a still so a stale source is immediately visible.
    slides += [{**slides[-1], 'background_url':'/static/worship/backgrounds/warm-glow.mp4'},
               {**slides[-1], 'background_url':'/static/worship/backgrounds/dark-gradient.jpg', 'background_is_video':False}]
    data = {'id':'browser-live-abcdefghijkl', 'scope':'grace', 'name':'Browser Sunday', 'slides':slides,
            'slide_count':len(slides), 'current_index':0, 'blank':False, 'revision':0, 'expires_epoch':time.time()+3600}
    site._create_worship_live_session(data)
    roles = [role] + (['view'] if role == 'control' else [])
    context.pages[0].goto('http://localhost/health')
    context.add_cookies([{'name':getattr(site, '_WORSHIP_LIVE_'+r.upper()+'_COOKIE'),
                         'value':site._make_worship_live_token(scope='grace', session_id=data['id'], role=r),
                         'domain':'localhost', 'path':'/worship/live', 'sameSite':'Strict'} for r in roles])
    return data


def test_presenter_switches_background_immediately_and_reuses_same_video(browser_page):
    page, context, errors = browser_page
    data = seed(context)
    page.goto('http://localhost/worship/live/present/'+data['id'])
    page.click('#wl-start-btn')
    page.wait_for_function("document.querySelector('#wl-stage-bg').currentTime > .15")
    before = page.eval_on_selector('#wl-stage-bg', 'v=>v.currentTime')
    page.keyboard.press('ArrowRight')
    page.wait_for_function("document.querySelector('.wl-slide.is-active').dataset.index === '1'")
    assert page.eval_on_selector('#wl-stage-bg', 'v=>v.currentTime') >= before
    page.keyboard.press('ArrowRight')
    page.wait_for_function("document.querySelector('#wl-stage-bg').getAttribute('src').includes('warm-glow')")
    page.keyboard.press('ArrowRight')
    page.wait_for_function("!document.querySelector('#wl-stage-bg').hasAttribute('src')")
    assert page.eval_on_selector('#wl-stage-bg', 'v=>v.paused')
    assert errors == []


def test_remote_add_and_undo_and_stage_qr_panel_work(browser_page, monkeypatch):
    page, context, errors = browser_page
    data = seed(context)
    scopes = []
    def library(*, scope):
        scopes.append(scope)
        return [{'id':'added','title':'Added song','parts':{'verse1':['Added line']},'arrangement':['verse1']}]
    monkeypatch.setattr(site, 'list_worship_songs', library)
    page.goto('http://localhost/worship/live/remote/'+data['id'])
    page.wait_for_function("document.querySelector('#wr-status').textContent.includes('connected')")
    page.get_by_text('More controls', exact=True).click()
    page.fill('#wr-add-song-title', 'Added song')
    page.click('#wr-add-song-btn')
    page.wait_for_function("document.querySelector('#wr-jump').options.length === 6")
    assert scopes == ['grace']
    page.get_by_text('More controls', exact=True).click()
    page.click('#wr-undo-add')
    page.wait_for_function("document.querySelector('#wr-jump').options.length === 4")
    page.goto('http://localhost/worship/live/stage/'+data['id'])
    # Stage needs its own role cookie.
    if not page.locator('#st-add-remote').count():
        context.add_cookies([{'name':site._WORSHIP_LIVE_STAGE_COOKIE,'value':site._make_worship_live_token(scope='grace',session_id=data['id'],role='stage'),'domain':'localhost','path':'/worship/live'}])
        page.reload()
    page.click('#st-add-remote')
    assert page.locator('#st-remote-panel').is_visible()
    assert page.locator('#st-remote-panel img').evaluate('img=>img.complete && img.naturalWidth > 0')
    page.click('#st-remote-close')
    assert not page.locator('#st-remote-panel').is_visible()
    assert errors == []


def test_planner_practice_and_background_controls_send_current_set(browser_page):
    page, context, errors = browser_page
    song = {'id':'one','title':'Test song','parts':{'verse1':['Line']},'arrangement':['verse1']}
    with site.app.test_request_context('/worship?add_song=one'):
        g.flask_dance_google = type('Auth', (), {'authorized':True})()
        site.session['user_email'] = 'leader@example.test'
        html = render_template('worship.html', songs=[song],setlists=[],worship_simple_mode=True,
                               worship_church={'id':'grace','name':'Grace','role':'owner'},worship_churches=[],
                               active_worship_live=None,worship_scripture_versions=[],legal_acceptance_current=True,backgrounds=list(site._load_bg_config()))
    page.route('http://localhost/worship', lambda route: route.fulfill(content_type='text/html',body=html))
    page.add_init_script("""window.worshipRequests=[];const originalFetch=window.fetch;
      window.fetch=function(url,options){if(options && options.body instanceof FormData)
        window.worshipRequests.push({url:String(url),form:Object.fromEntries(options.body.entries())});
        return originalFetch.apply(this,arguments);};""")
    def capture(route):
        route.fulfill(content_type='application/json',body='{"ok":true,"setup_url":"about:blank"}')
    page.route('**/worship/set-background', capture)
    page.route('**/worship/live/start', capture)
    page.goto('http://localhost/worship')
    assert page.locator('#set-list [data-id="one"]').count() == 1
    page.reload()
    assert page.locator('#set-list [data-id="one"]').count() == 1
    assert page.locator('#practice-btn').is_enabled()
    page.click('#practice-btn')
    page.wait_for_function("document.querySelector('#practice-btn').textContent === 'Practice'")
    assert page.evaluate("worshipRequests.some(req=>req.form.practice === '1' && req.form.save_mode === 'skip')")
    page.get_by_text('Save, share & export', exact=True).click()
    page.select_option('#set-bg-select','soft-blue-motion.mp4')
    assert page.locator('#set-bg-preview video').count() == 1
    page.click('#set-bg-btn')
    page.wait_for_function("document.querySelector('#set-bg-btn').textContent.includes('Applied')")
    assert page.evaluate("worshipRequests.some(req=>req.url.endsWith('/set-background') && req.form.background === 'soft-blue-motion.mp4' && req.form.song_order === 'one')")
    assert errors == []


def test_song_editor_preserves_motion_selection_and_renders_preview(browser_page):
    page, context, errors = browser_page
    song = site.normalize_worship_song({'id':'one','title':'Test','background':'warm-glow.mp4','parts':{'verse1':['Line']},'arrangement':['verse1']})
    with site.app.test_request_context('/worship/edit/one'):
        html = render_template('worship_edit.html',song=song,backgrounds=list(site._load_bg_config()))
    page.route('http://localhost/worship/edit/one', lambda route:route.fulfill(content_type='text/html',body=html))
    page.goto('http://localhost/worship/edit/one')
    assert page.locator('#worship-edit-background').input_value() == 'warm-glow.mp4'
    assert page.locator('#song-bg-preview video').count() == 1
    page.select_option('#worship-edit-background','lent-purple.mp4')
    assert 'lent-purple.mp4' in page.locator('#song-bg-preview video').get_attribute('src')
    assert errors == []
