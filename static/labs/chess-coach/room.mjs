export const guest = location.pathname === '/chess-invite';
const KEY = 'faithsparks.chess.room.v1';
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
let csrf;

async function request(path, payload, token) {
  const headers = token ? {Authorization: 'Bearer ' + token} : {};
  if (payload) {
    if (!csrf) {
      const response = await fetch('/chess-invite/session', {cache: 'no-store'});
      if (!response.ok) throw new Error('Could not connect to Chess Coach.');
      csrf = (await response.json()).csrf;
    }
    headers['X-CSRF-Token'] = csrf;
    headers['Content-Type'] = 'application/json';
  }
  const result = await fetch(path, {cache: 'no-store', method: payload ? 'POST' : 'GET',
    headers, body: payload ? JSON.stringify(payload) : undefined});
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

  hasSession() { return read(KEY)?.path === location.pathname; }

  async create(side) {
    const room = await request('/labs/chess-coach/rooms', {side});
    this.state = room.state;
    this.invite = location.origin + '/chess-invite#' + room.invite;
    this.#keys = {code: room.state.code, token: room.token, invite: this.invite, path: location.pathname};
    write(KEY, this.#keys);
  }

  async join() {
    const invite = location.hash.slice(1);
    const saved = read(KEY);
    if (this.hasSession() && (!invite || saved.joined === invite)) {
      this.#keys = saved;
      this.invite = saved.invite;
      try { await this.sync(); }
      catch (error) { if ([403, 404].includes(error.status)) this.leave(); throw error; }
      if (invite) history.replaceState(null, '', location.pathname);
      return;
    }
    if (!TOKEN.test(invite)) throw new Error('Open a private chess invitation to join the game.');
    const pending = read(KEY + '.claim');
    const token = pending?.invite === invite && TOKEN.test(pending.token) ? pending.token : deviceKey();
    write(KEY + '.claim', {invite, token});
    this.state = await request('/chess-invite/join', {invite, token});
    this.#keys = {code: this.state.code, token, joined: invite, path: location.pathname};
    write(KEY, this.#keys);
    history.replaceState(null, '', location.pathname);
  }

  async sync() {
    if (!this.#keys || this.#sending) return this.state;
    const epoch = this.#epoch;
    const {code, token} = this.#keys;
    const state = await request('/chess-invite/rooms/' + code, null, token);
    if (epoch !== this.#epoch) return null;
    if (!this.#sending && (!this.state || state.revision >= this.state.revision)) this.state = state;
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
    this.#sending = true;
    try {
      const {code, token} = this.#keys;
      this.state = await request('/chess-invite/rooms/' + code, {move, ply}, token);
      return this.state;
    } finally { this.#sending = false; }
  }

  leave() {
    this.#epoch++;
    clearTimeout(this.#timer);
    this.state = this.invite = this.#keys = null;
    try { sessionStorage.removeItem(KEY); } catch {}
  }
}
