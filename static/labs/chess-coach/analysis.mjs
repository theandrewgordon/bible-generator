import {Chess} from './vendor/chess-1.4.0.mjs';
import {PIECES, moveText} from './voice.mjs';

export const uci = move => move.from + move.to + (move.promotion || '');

export function moveAt(fen, move) {
  return new Chess(fen).move(move);
}

function replyAt(fen, move, line) {
  const board = new Chess(fen);
  board.move({from: move.from, to: move.to, promotion: move.promotion});
  if (line[0] !== uci(move) || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(line[1])) return null;
  const reply = line[1];
  try { return board.move({from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply[4]}); }
  catch { return null; }
}

export function ideas(fen, move) {
  const board = new Chess(fen);
  board.move({from: move.from, to: move.to, promotion: move.promotion});
  const targets = board.board().flat().filter(piece => piece && piece.color !== move.color &&
    !['p', 'k'].includes(piece.type) && board.attackers(piece.square, move.color).includes(move.to));
  if (board.isCheckmate()) return ['Can you find checkmate in one?', 'This is checkmate.'];
  if (board.inCheck() && targets.length) return ['Look for a check that also attacks another piece.',
    'This gives check and also attacks a ' + PIECES[targets[0].type] + '.'];
  if (targets.length > 1) return ['Can one piece attack two targets at once?', 'The moved piece attacks two targets at once.'];
  const square = 'Look at the ' + PIECES[move.piece] + ' on ' + move.from + '.';
  if (move.captured) return [square, 'This captures a ' + PIECES[move.captured] + '.'];
  if (board.inCheck()) return ['Look for a forcing check.', 'The opponent must respond to check.'];
  if (targets.length) return [square, 'The moved piece attacks a ' + PIECES[targets[0].type] + '.'];
  return [square, 'Compare the suggested move with the engine’s line.'];
}

export function explain(fen, move, line) {
  const reply = replyAt(fen, move, line);
  return ideas(fen, move)[1] + (reply ? ' One possible reply is ' + moveText(reply) : '');
}

export async function gameReview(engine, history, active) {
  const positions = [];
  const start = Math.max(0, history.length - 20);
  for (let i = start; i < history.length; i++) {
    if (!active()) return [];
    const played = history[i];
    const before = history.slice(0, i).map(uci);
    const best = await engine.analyze(played.before, {history: before});
    if (!active()) return [];
    if (uci(best.move) === uci(played) || best.score === null) continue;
    const choice = await engine.analyze(played.before, {history: before, searchMove: uci(played)});
    if (choice.score === null || best.score - choice.score < 45) continue;
    positions.push({played, best, loss: best.score - choice.score});
  }
  return positions.sort((a, b) => b.loss - a.loss).slice(0, 2);
}

export function replayLine({played, best}) {
  const board = new Chess(played.before);
  const first = uci(best.move);
  const codes = best.line[0] === first ? best.line.slice(0, 3) : [first];
  const moves = [];
  for (const code of codes) {
    if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(code)) break;
    try { moves.push(board.move({from: code.slice(0, 2), to: code.slice(2, 4), promotion: code[4]})); }
    catch { break; }
  }
  return moves;
}
