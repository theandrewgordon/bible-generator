import {request} from './room.mjs';

const GAMES = '/labs/chess-coach/games';

export function gameId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), byte => byte.toString(16).padStart(2, '0')).join('');
}

export class ChessSaves {
  #prefix;
  #writing = new Set();
  #cache = new Map();

  constructor(scope) {
    this.#prefix = scope + '.game.';
  }

  cached(id) {
    if (this.#cache.has(id)) return this.#cache.get(id);
    try { return JSON.parse(localStorage.getItem(this.#prefix + id)); } catch { return null; }
  }

  #keep(id, state) {
    this.#cache.set(id, state);
    try { localStorage.setItem(this.#prefix + id, JSON.stringify(state)); } catch {}
  }

  cachedGames() {
    const ids = new Set(this.#cache.keys());
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(this.#prefix)) ids.add(key.slice(this.#prefix.length));
      }
    } catch {}
    return Array.from(ids, id => this.cached(id)).filter(Boolean);
  }

  async list() {
    return request(GAMES);
  }

  async open(id) {
    const local = this.cached(id);
    if (local?.pending) return local;
    try {
      const server = await request(GAMES + '/' + id);
      this.#keep(id, {...server, pending: false, updated: Date.now() / 1000});
      return this.cached(id);
    } catch (error) {
      if (local) return local;
      throw error;
    }
  }

  save(id, snapshot, notify) {
    const previous = this.cached(id);
    this.#keep(id, {...snapshot, code: id, revision: previous?.revision || 0,
      updated: Date.now() / 1000, pending: true, conflict: Boolean(previous?.conflict)});
    if (previous?.conflict) notify(id, 'This game changed on another device. Save these moves as a separate game.');
    else void this.#drain(id, notify);
  }

  copy(from, to, notify) {
    const {mode, player, level, physical, moves, completed, result, title} = this.cached(from);
    this.save(to, {mode, player, level, physical, moves, completed, result, title}, notify);
    this.#cache.delete(from);
    try { localStorage.removeItem(this.#prefix + from); } catch {}
  }

  retry(id, notify) {
    if (this.cached(id)?.pending && !this.cached(id)?.conflict) void this.#drain(id, notify);
  }

  async #drain(id, notify) {
    if (this.#writing.has(id)) return;
    this.#writing.add(id);
    try {
      while (this.cached(id)?.pending) {
        const work = this.cached(id);
        notify(id, 'Saving…');
        const current = await request(GAMES + '/' + id, work);
        const latest = this.cached(id);
        this.#keep(id, latest === work
          ? {...latest, ...current, pending: false}
          : {...latest, revision: current.revision});
      }
      notify(id, 'Saved to My games.');
    } catch (error) {
      if (error.status === 409) this.#keep(id, {...this.cached(id), conflict: true});
      notify(id, error.status === 409
        ? 'This game changed on another device. Your moves are kept in this browser.'
        : 'Saved in this browser. Sync will retry when you reconnect.');
    } finally {
      this.#writing.delete(id);
    }
  }
}
