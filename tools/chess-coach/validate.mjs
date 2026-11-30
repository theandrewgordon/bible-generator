import {readFileSync} from 'node:fs';
import {Chess} from '../../static/labs/chess-coach/vendor/chess-1.4.0.mjs';

try {
  const {moves, side, line, snapshot} = JSON.parse(readFileSync(0, 'utf8'));
  const game = new Chess();
  for (const san of moves) {
    if (game.isGameOver()) throw new Error('The game is over.');
    game.move(san, {strict: true});
  }
  if ((!snapshot && game.isGameOver()) || (side && game.turn() !== side)) throw new Error('This move is unavailable.');
  const fen = game.fen();
  const steps = line.map(code => {
    const move = game.move({from: code.slice(0, 2), to: code.slice(2, 4), promotion: code[4]});
    return {san: move.san, piece: move.piece, captured: move.captured, promotion: move.promotion,
      check: game.inCheck(), mate: game.isCheckmate(), turn: move.color};
  });
  const completed = game.isGameOver();
  const result = game.isCheckmate() ? (game.turn() === 'w' ? 'Black wins' : 'White wins') : completed ? 'Draw' : null;
  console.log(JSON.stringify({fen, steps, completed, result}));
} catch {
  console.log(JSON.stringify({error: 'That move is unavailable in the current position.'}));
}
