"""Isolated local browser-test server with in-memory storage and no paid services."""
import os
import sys
from pathlib import Path
from threading import Lock
os.environ.setdefault("OPENAI_API_KEY", "local-test-not-a-key")
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from test_same_brain_launch import Store
from faithsparks.views import public,lab_games
from flask import Flask
from types import SimpleNamespace
store=Store(); public.db=store;lab_games.db=lambda:store
public.firestore.transactional=lambda fn:fn;lab_games.cloud_firestore.transactional=lambda fn:fn
public.check_rate_limit=lambda *a,**k:SimpleNamespace(allowed=True)
app=Flask(__name__);app.secret_key='local-preview';app.register_blueprint(public.bp);app.register_blueprint(lab_games.bp)
# A browser can preconnect a second socket and leave it idle through navigation.
# Accept both sockets, then serialize actual requests to the in-memory test store.

store_lock = Lock()
@app.before_request
def serialize_store():
    store_lock.acquire()

@app.teardown_request
def release_store(_error):
    store_lock.release()

app.run(port=8765,threaded=True)
