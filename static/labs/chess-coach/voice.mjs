const PIECES = {p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king'};
const COLOR = {w: 'White', b: 'Black'};

export {PIECES, COLOR};

export function moveText(move, pronounce = false) {
  const square = value => pronounce ? value.toUpperCase().split('').join(' ') : value;
  if (move.flags.includes('k')) return COLOR[move.color] + ' castles kingside.';
  if (move.flags.includes('q')) return COLOR[move.color] + ' castles queenside.';
  const promotion = move.promotion ? ', promotes to ' + PIECES[move.promotion] : '';
  return COLOR[move.color] + ' ' + PIECES[move.piece] + ', ' +
    square(move.from) + ' to ' + square(move.to) + promotion + '.';
}

export class MoveVoice {
  #context;
  #source;
  #abort;
  #session;

  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    this.#context ||= new Audio();
    if (this.#context.state !== 'running') this.#context.resume().catch(() => {});
  }

  stop() {
    this.#abort?.abort();
    this.#source?.stop();
    this.#source = null;
    window.speechSynthesis?.cancel();
  }

  async playCoaching(encoded, text) {
    this.stop();
    try {
      if (!encoded || !this.#context || this.#context.state !== 'running') throw new Error('Voice is unavailable.');
      const buffer = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      const source = this.#context.createBufferSource();
      source.buffer = await this.#context.decodeAudioData(buffer.buffer);
      source.connect(this.#context.destination);
      this.#source = source;
      source.onended = () => { if (this.#source === source) this.#source = null; };
      source.start();
    } catch {
      if (window.speechSynthesis && text) window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  }

  async speak(move, {localOnly = false} = {}) {
    this.stop();
    const controller = new AbortController();
    this.#abort = controller;
    const timeout = setTimeout(() => controller.abort('timeout'), 3000);
    try {
      if (localOnly) throw new Error('Use the device voice.');
      this.#session ||= fetch('/labs/voice/session', {cache: 'no-store', signal: controller.signal})
        .then(response => {
          if (!response.ok) throw new Error('Voice is unavailable.');
          return response.json();
        }).catch(error => {
          this.#session = null;
          throw error;
        });
      const {csrf} = await this.#session;
      const {color, piece, from, to, promotion, flags} = move;
      const castle = flags.includes('k') ? 'k' : flags.includes('q') ? 'q' : '';
      const response = await fetch('/labs/chess-coach/voice', {
        method: 'POST', signal: controller.signal,
        headers: {'Content-Type': 'application/json', 'X-CSRF-Token': csrf},
        body: JSON.stringify({color, piece, from, to, promotion: promotion || '', castle}),
      });
      if (!response.ok || !this.#context || this.#context.state !== 'running') {
        throw new Error('OpenAI audio is unavailable.');
      }
      const buffer = await this.#context.decodeAudioData(await response.arrayBuffer());
      if (controller.signal.aborted) return;
      const source = this.#context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.#context.destination);
      this.#source = source;
      source.onended = () => { if (this.#source === source) this.#source = null; };
      source.start();
    } catch {
      if ((!controller.signal.aborted || controller.signal.reason === 'timeout') && window.speechSynthesis) {
        const cue = new SpeechSynthesisUtterance(moveText(move, true));
        cue.rate = 0.9;
        window.speechSynthesis.speak(cue);
      }
    } finally {
      clearTimeout(timeout);
    }
  }
}
