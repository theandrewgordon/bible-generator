import assert from 'node:assert/strict';
import test from 'node:test';
import {Chess} from '../static/labs/chess-coach/vendor/chess-1.4.0.mjs';
import {
  boardProjection, readMove, squareIndex, startingSidesReversed, validateStartingScan,
} from '../static/labs/chess-coach/vision.mjs';

const base = index => ((index >> 3) + index % 8) % 2 ? 130 : 200;
const samples = (game, exposure = 0) => game.board().flat().map((piece, index) =>
  Float32Array.from({length: 192}, (_, sample) =>
    base(index) + exposure + (piece && sample % 12 < 9 ? (piece.color === 'w' ? -48 : 64) : 0)),
);

test('project corners of an angled board and reject crossing edges', () => {
  const corners = [{x: .2, y: .1}, {x: .8, y: .2}, {x: .9, y: .9}, {x: .1, y: .8}];
  const project = boardProjection(corners);
  for (const [index, [u, v]] of [[0, 0], [1, 0], [1, 1], [0, 1]].entries()) {
    const answer = project(u, v);
    assert.ok(Math.abs(answer.x - corners[index].x) < 1e-9);
    assert.ok(Math.abs(answer.y - corners[index].y) < 1e-9);
  }
  assert.throws(() => boardProjection([corners[0], corners[2], corners[1], corners[3]]));
});

test('rotated views are valid but reversing the corner order is rejected', () => {
  const corners = [{x: .8, y: .1}, {x: .8, y: .9}, {x: .2, y: .9}, {x: .2, y: .1}];
  assert.deepEqual(boardProjection(corners)(0, 0), corners[0]);
  assert.throws(() => boardProjection([...corners].reverse()), /reverse order/);
});

test('side check catches a half turn and leaves ambiguous piece colors alone', () => {
  const snapshot = Array.from({length: 64}, (_, index) => {
    const light = (Math.floor(index / 8) + index % 8) % 2 === 0;
    const brightness = index < 16 ? 48 : index >= 48 ? 188 : light ? 220 : 80;
    return new Float32Array(192).fill(brightness);
  });
  assert.equal(startingSidesReversed(snapshot), false);
  assert.equal(startingSidesReversed([...snapshot].reverse()), true);
  assert.equal(startingSidesReversed(snapshot.map(() => new Float32Array(192).fill(100))), false);
});

test('starting scan calibrates from custom contrast and rejects an empty view', () => {
  assert.equal(validateStartingScan(samples(new Chess())), true);
  assert.equal(validateStartingScan(samples(new Chess('8/8/8/8/8/8/4k3/4K3 w - - 0 1'))), false);
});

test('reads an ordinary move, capture, en passant, and both kinds of castling', () => {
  const cases = [
    [new Chess().fen(), 'e4'],
    ['4k3/8/2p5/3P4/8/8/8/4K3 w - - 0 1', 'dxc6'],
    ['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'exd6'],
    ['r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O'],
    ['r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1', 'O-O-O'],
  ];
  for (const [fen, san] of cases) {
    const game = new Chess(fen);
    const legal = game.moves({verbose: true});
    const before = samples(game);
    game.move(san);
    const result = readMove(before, samples(game, 7), legal);
    assert.equal(result.status, 'match');
    assert.deepEqual(result.moves.map(move => move.san), [san]);
  }
});

test('requires confirmation of promotion choice and rejects a lifted piece or extra move', () => {
  const game = new Chess('7k/P7/8/8/8/8/8/4K3 w - - 0 1');
  const legal = game.moves({verbose: true});
  const before = samples(game);
  game.move('a8=Q+');
  const result = readMove(before, samples(game), legal);
  assert.equal(result.status, 'match');
  assert.deepEqual(result.moves.map(move => move.promotion).sort(), ['b', 'n', 'q', 'r']);

  const after = samples(game);
  const spareSquare = squareIndex('h4');
  after[spareSquare] = after[spareSquare].map(value => value - 70);
  assert.equal(readMove(before, after, legal).status, 'unclear');
  const original = new Chess();
  const lifted = new Chess();
  lifted.remove('e2');
  assert.equal(readMove(samples(original), samples(lifted), original.moves({verbose: true})).status, 'unclear');
  assert.equal(readMove(samples(original), samples(original, 15), original.moves({verbose: true})).status, 'unchanged');
});

test('tracks 800 legal half-moves with light shifts and no false suggestions', () => {
  let state = 314159;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
  let game = new Chess();
  for (let i = 0; i < 800; i++) {
    if (game.isGameOver()) game = new Chess();
    const legal = game.moves({verbose: true});
    const move = legal[random() % legal.length];
    const before = samples(game, -6);
    game.move({from: move.from, to: move.to, promotion: move.promotion});
    const after = samples(game, 6).map(square => square.map(value => value + (random() % 5) - 2));
    const found = readMove(before, after, legal);
    assert.equal(found.status, 'match', move.before + ' ' + move.san);
    assert.ok(found.moves.some(candidate => candidate.san === move.san));
    assert.ok(found.moves.every(candidate => candidate.from === move.from && candidate.to === move.to));
  }
});

test('flags a missing king and rejects shadow-only changes for hands-free acceptance', async () => {
  const {inspectPosition, canAcceptMove} = await import('../static/labs/chess-coach/vision.mjs');
  const game = new Chess();
  const before = samples(game);
  const expected = game.board().flat();
  const reference = inspectPosition(before, expected);
  const missing = new Chess();
  missing.remove('e1');
  assert.deepEqual(inspectPosition(samples(missing), expected).suspects, ['e1']);
  const move = game.move('e4');
  const shadow = before.map(square => square.slice());
  for (const square of ['e2', 'e4']) shadow[squareIndex(square)].fill(40);
  assert.equal(canAcceptMove(before, shadow, move, reference), false);
  assert.equal(canAcceptMove(before, samples(game), move, reference), true);
});

test('opening clues progress from an idea to a piece without revealing the exact move', async () => {
  const {ideas, secondClue} = await import('../static/labs/chess-coach/analysis.mjs');
  const board = new Chess();
  const fen = board.fen();
  const move = board.move('Nf3');
  assert.match(ideas(fen, move)[0], /bring a knight or bishop/);
  const next = secondClue(move);
  assert.match(next, /knight on g1/);
  assert.doesNotMatch(next, /f3/);
});

test('mate and responding to check get position-specific clues', async () => {
  const {ideas, secondClue} = await import('../static/labs/chess-coach/analysis.mjs');
  const mate = new Chess();
  for (const san of ['f3', 'e5', 'g4']) mate.move(san);
  const before = mate.fen();
  const move = mate.move('Qh4#');
  assert.match(ideas(before, move)[0], /checkmate in one/);
  assert.match(secondClue(move), /queen on d8/);
  const checked = new Chess('4k3/8/8/8/8/8/4r3/4K3 w - - 0 1');
  const checkedFen = checked.fen();
  assert.match(ideas(checkedFen, checked.move('Kxe2'))[0], /king is in check/);
});
