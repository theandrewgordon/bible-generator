export const guest = location.pathname === '/chess-invite';
const KEY = 'faithsparks.chess.room.v1';
const TOKEN = /^(?:[a-f0-9]{24}\.)?[A-Za-z0-9_-]{43}$/;
const ROOM = /^[a-f0-9]{24}$/;
const GUEST_KEY = KEY + '.guest';
const MANAGEMENT = '/labs/chess-coach/rooms';

function guestKey(code) { return GUEST_KEY + '.' + code; }

function rememberedGuest(code) {
  try { return JSON.parse(localStorage.getItem(guestKey(code))); } catch { return null; }
}

function lastGuest() {
  try { return localStorage.getItem(GUEST_KEY); } catch { return null; }
}

function rememberGuest(keys) {
  try {
    localStorage.setItem(guestKey(keys.code), JSON.stringify(keys));
    localStorage.setItem(GUEST_KEY, keys.code);
  } catch {}
}
let csrfPromise;

export async function request(path, payload, token) {
  const headers = token ? {Authorization: 'Bearer ' + token} : {};
  if (payload) {
    csrfPromise ||= fetch('/chess-invite/session', {cache: 'no-store', signal: AbortSignal.timeout?.(12000)})
      .then(response => {
        if (!response.ok) throw new Error('Could not connect to Chess Coach.');
        return response.json();
      }).catch(error => { csrfPromise = null; throw error; });
    headers['X-CSRF-Token'] = (await csrfPromise).csrf;
    headers['Content-Type'] = 'application/json';
  }
  const result = await fetch(path, {cache: 'no-store', method: payload ? 'POST' : 'GET',
    headers, signal: AbortSignal.timeout?.(12000), body: payload ? JSON.stringify(payload) : undefined});
  const data = await result.json().catch(() => ({}));
  if (!result.ok) throw Object.assign(new Error(data.error || 'Could not connect to the chess room. Try again.'), {status: result.status});
  return data;
}

export const coach = (moves, line) => request('/labs/chess-coach/explain', {moves, line});

function read(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
}

function write(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function deviceKey() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

export class ChessRoom {
  state = null;
  invite = null;
  #keys;
  #timer;
  #epoch = 0;
  #sending = false;

  joinCode = null;
  rejoinPending = false;

  hasSession() {
    if (!guest) return read(KEY)?.path === location.pathname;
    const hash = location.hash.slice(1);
    if (!hash && new URLSearchParams(location.search).has('new')) return false;
    return hash.startsWith('room=') || TOKEN.test(hash) || Boolean(lastGuest() || read(KEY)?.path === location.pathname);
  }

  #useHost(room) {
    this.state = room.state;
    this.#keys = {code: room.state.code, token: room.token};
    this.invite = room.invite ? location.origin + '/chess-invite#' + room.invite : null;
    this.joinCode = room.joinCode || null;
    this.rejoinPending = Boolean(this.invite && room.state.ready);
  }

  async create(side, title) {
    this.#useHost(await request(MANAGEMENT, {side, title}));
  }

  async resumeHost(code) {
    this.#useHost(await request(MANAGEMENT + '/' + code));
  }

  async rotate(action) {
    this.#useHost(await request(MANAGEMENT + '/' + this.#keys.code, {action}));
  }

  async rename(title) {
    this.#useHost(await request(MANAGEMENT + '/' + this.#keys.code, {action: 'rename', title}));
  }

  async rematch() {
    const {code, token} = this.#keys;
    if (guest) {
      const next = this.state.rematch;
      const state = await request('/chess-invite/rooms/' + next, null, token);
      this.leave();
      this.state = state;
      this.#keys = {code: next, token};
      rememberGuest(this.#keys);
      history.replaceState(null, '', location.pathname + '#room=' + next);
    } else {
      const response = await request(MANAGEMENT + '/' + code, {action: 'rematch'});
      this.leave();
      this.#useHost(response);
    }
  }

  async takeback(action) {
    return this.#change({action, revision: this.state.revision});
  }

  async join(code) {
    if (!guest) {
      const old = read(KEY);
      if (!old || !ROOM.test(old.code) || old.path !== location.pathname) throw new Error('Choose a game to resume.');
      this.#useHost(await request(MANAGEMENT + '/' + old.code, {action: 'adopt', token: old.token}));
      try { sessionStorage.removeItem(KEY); } catch {}
      return;
    }

    if (code) return this.#claim({code});
    const hash = location.hash.slice(1);
    const legacy = read(KEY);
    const saved = hash.startsWith('room=') ? rememberedGuest(hash.slice(5))
      : hash.includes('.') ? rememberedGuest(hash.split('.')[0])
      : rememberedGuest(lastGuest()) || legacy;
    if (saved && ROOM.test(saved.code) && (!hash || hash === 'room=' + saved.code || hash === saved.joined)) {
      this.#keys = saved;
      try {
        const state = await this.sync();
        rememberGuest(saved);
        history.replaceState(null, '', location.pathname + '#room=' + saved.code);
        return state;
      } catch (error) {
        if ([403, 404].includes(error.status)) {
          try {
            localStorage.removeItem(guestKey(saved.code));
            if (lastGuest() === saved.code) localStorage.removeItem(GUEST_KEY);
            sessionStorage.removeItem(KEY);
          } catch {}
          this.leave();
        }
        throw error;
      }
    }
    if (!TOKEN.test(hash)) throw new Error('Ask the host for an invite link or code.');
    return this.#claim({invite: hash});
  }

  async #claim(payload) {
    const entry = payload.invite || 'code:' + payload.code.toUpperCase().replace(/[\s–—-]+/g, '');
    const pending = read(KEY + '.claim');
    const token = pending?.entry === entry ? pending.token : deviceKey();
    write(KEY + '.claim', {entry, token});
    this.state = await request('/chess-invite/join', {...payload, token});
    this.#keys = {code: this.state.code, token, joined: payload.invite};
    rememberGuest(this.#keys);
    history.replaceState(null, '', location.pathname + '#room=' + this.state.code);
  }

  async sync() {
    if (!this.#keys || this.#sending) return this.state;
    const epoch = this.#epoch;
    const {code, token} = this.#keys;
    const state = await request('/chess-invite/rooms/' + code, null, token);
    if (epoch !== this.#epoch) return null;
    if (!this.#sending && (!this.state || state.revision >= this.state.revision)) {
      this.state = state;
      if (state.ready && !this.rejoinPending) this.invite = this.joinCode = null;
      if (this.rejoinPending && !state.rejoin) {
        this.rejoinPending = false;
        this.invite = null;
      }
    }
    return this.state;
  }

  poll(receive, failed) {
    const epoch = this.#epoch;
    const tick = async () => {
      if (epoch !== this.#epoch) return;
      try {
        const before = this.state?.revision;
        const state = await this.sync();
        if (state && before !== state.revision) receive(state);
      } catch (error) {
        if (epoch !== this.#epoch) return;
        failed(error);
        if ([403, 404].includes(error.status)) return;
      }
      if (epoch === this.#epoch) this.#timer = setTimeout(tick, document.hidden ? 5000 : 1400);
    };
    this.#timer = setTimeout(tick, 1400);
  }

  async play(move, ply) {
    return this.#change({move, ply, revision: this.state.revision});
  }

  async #change(payload) {
    this.#sending = true;
    try {
      const {code, token} = this.#keys;
      this.state = await request('/chess-invite/rooms/' + code, payload, token);
      return this.state;
    } finally { this.#sending = false; }
  }

  leave() {
    this.#epoch++;
    clearTimeout(this.#timer);
    this.state = this.invite = this.joinCode = this.#keys = null;
    this.rejoinPending = false;
    try { sessionStorage.removeItem(KEY); } catch {}
  }
}
