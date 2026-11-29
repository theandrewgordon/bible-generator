const ENGINE_URL = new URL('./vendor/stockfish-17.1-lite-single-03e3232.js', import.meta.url);

export class ChessEngine {
  #worker;
  #pending;
  #ready;

  #start() {
    this.#worker = new Worker(ENGINE_URL);
    this.#ready = this.#wait(line => {
      if (line === 'uciok') this.#worker.postMessage('isready');
      return line === 'readyok';
    }, 18000);
    this.#worker.postMessage('uci');
  }

  #wait(matches, timeout) {
    return new Promise((resolve, reject) => {
      const worker = this.#worker;
      const finish = (error, line) => {
        clearTimeout(timer);
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
        this.#pending = null;
        if (error) reject(error);
        else resolve(line);
      };
      const onMessage = event => {
        const line = String(event.data).trim();
        if (matches(line)) finish(null, line);
      };
      const onError = () => finish(new Error('Stockfish could not load.'));
      const timer = setTimeout(onError, timeout);
      this.#pending = onError;
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
    });
  }

  async bestMove(fen, level, history = []) {
    return (await this.analyze(fen, {level, history})).move;
  }

  async analyze(fen, {level = 20, searchMove = '', history = []} = {}) {
    if (!this.#worker) this.#start();
    const worker = this.#worker;
    try {
      await this.#ready;
      if (worker !== this.#worker) throw new Error('Search cancelled.');
      worker.postMessage('setoption name Skill Level value ' + level);
      worker.postMessage(history.length ? 'position startpos moves ' + history.join(' ') : 'position fen ' + fen);
      let analysis = {score: null, line: []};
      const result = this.#wait(line => {
        const match = line.match(/\bscore (cp|mate) (-?\d+) .*?\bpv (.+)$/);
        if (match && !/\b(?:lowerbound|upperbound)\b/.test(line)) {
          const value = Number(match[2]);
          analysis = {score: match[1] === 'cp' ? value : Math.sign(value) * (10000 - Math.abs(value)), line: match[3].split(' ')};
        }
        return line.startsWith('bestmove ');
      }, 8000);
      worker.postMessage('go movetime 450' + (searchMove ? ' searchmoves ' + searchMove : ''));
      const [, move] = (await result).split(' ');
      if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) throw new Error('No move returned.');
      return {...analysis, move: {from: move.slice(0, 2), to: move.slice(2, 4), promotion: move[4]}};
    } catch (error) {
      if (this.#worker === worker) this.close();
      throw error;
    }
  }

  close() {
    this.#pending?.();
    this.#worker?.terminate();
    this.#worker = null;
    this.#ready = null;
  }
}
