import {Chess} from './vendor/chess-1.4.0.mjs';
import {BoardCamera, CORNERS} from './camera.mjs';
import {ChessEngine} from './engine.mjs';
import {readMove, validateStartingScan} from './vision.mjs';
import {COLOR, PIECES, MoveVoice, moveText} from './voice.mjs';

const byId = id => document.getElementById(id);
const game = new Chess();
const engine = new ChessEngine();
const camera = new BoardCamera(byId('camera'));
const voice = new MoveVoice();
const files = 'abcdefgh';
const glyphs = {p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚'};
const board = byId('board');
let mode = 'computer';
let player = 'w';
let level = 1;
let started = false;
let useCamera = false;
let cameraReady = false;
let busy = false;
let generation = 0;
let selected = null;
let proposal = null;
let mirror = null;
let lastMove = null;
let hint = null;
let hintShown = false;

function message(text) {
  byId('status').textContent = text;
}

function boardButton(square, row, col, destinations) {
  const piece = game.get(square);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'square ' + ((row + col) % 2 ? 'dark' : 'light');
  button.dataset.square = square;
  button.setAttribute('aria-label', piece ? square + ' ' + COLOR[piece.color] + ' ' + PIECES[piece.type] : square);
  const marker = proposal?.move || (hintShown && hint) || lastMove;
  button.classList.toggle('marked', marker && [marker.from, marker.to].includes(square));
  button.classList.toggle('selected', square === selected);
  button.classList.toggle('legal', destinations.includes(square));
  if (piece) {
    const icon = document.createElement('span');
    icon.className = 'piece ' + (piece.color === 'w' ? 'white' : 'black');
    icon.textContent = glyphs[piece.type];
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
  }
  for (const [show, name, value] of [[row === 7, 'file', square[0]], [col === 0, 'rank', square[1]]]) {
    if (!show) continue;
    const coordinate = document.createElement('small');
    coordinate.className = 'coordinate ' + name;
    coordinate.textContent = value;
    coordinate.setAttribute('aria-hidden', 'true');
    button.append(coordinate);
  }
  return button;
}

function drawBoard() {
  const focus = board.contains(document.activeElement) ? document.activeElement.dataset.square : null;
  const flip = started && mode === 'computer' && player === 'b';
  const destinations = selected ? game.moves({square: selected, verbose: true}).map(move => move.to) : [];
  const cells = Array.from({length: 64}, (_, index) => {
    const row = Math.floor(index / 8), col = index % 8;
    const square = flip ? files[7 - col] + (row + 1) : files[col] + (8 - row);
    return boardButton(square, row, col, destinations);
  });
  board.replaceChildren(...cells);
  if (focus) board.querySelector('[data-square="' + focus + '"]').focus({preventScroll: true});
}

function draw() {
  const setup = !started && !useCamera;
  const calibrated = camera.reference !== null;
  const canScan = useCamera && cameraReady && !calibrated && camera.corners.length === 4;
  byId('setup').hidden = !setup;
  byId('side-label').hidden = byId('mode').value !== 'computer';
  byId('level-label').hidden = byId('mode').value !== 'computer';
  byId('camera-panel').hidden = !useCamera;
  document.querySelector('.layout').classList.toggle('camera-active', useCamera);
  byId('camera').classList.toggle('picking', cameraReady && !calibrated && camera.corners.length < 4);
  byId('clear-corners').hidden = !cameraReady || calibrated || !camera.corners.length;
  byId('clear-corners').disabled = busy;
  byId('scan').hidden = !canScan;
  byId('scan').textContent = started ? 'Match this position' : 'Scan starting setup';
  byId('scan').disabled = busy;
  byId('read').hidden = !calibrated || (game.isGameOver() && !mirror);
  byId('read').disabled = busy || Boolean(proposal) || (!mirror && computerTurn());
  byId('read').textContent = mirror ? 'Check placement' : 'Read move';
  byId('realign').hidden = !calibrated;
  byId('realign').disabled = busy || Boolean(proposal);
  byId('screen-fallback').disabled = busy && cameraReady;
  byId('play-controls').hidden = !started;
  byId('hint').disabled = busy || Boolean(proposal) || Boolean(mirror) || computerTurn() || game.isGameOver();
  byId('hint').textContent = hint && !hintShown ? 'Show move' : 'Hint';
  byId('repeat').disabled = !lastMove || !byId('voice').checked;
  byId('confirmation').hidden = !proposal;
  const promotion = byId('promotion');
  promotion.replaceChildren();
  if (proposal) {
    byId('proposal').textContent = proposal.move ? moveText(proposal.move) + ' Correct?' : 'Choose a promotion piece';
    byId('accept').hidden = !proposal.move;
    for (const move of proposal.move ? [] : proposal.moves) {
      const button = document.createElement('button');
      button.textContent = PIECES[move.promotion];
      button.addEventListener('click', () => choosePromotion(move));
      promotion.append(button);
    }
  }
  const markers = camera.corners.map((point, index) => {
    const marker = document.createElement('span');
    marker.className = 'corner-marker';
    marker.textContent = CORNERS[index];
    marker.style.left = point.x * 100 + '%';
    marker.style.top = point.y * 100 + '%';
    return marker;
  });
  byId('corner-markers').replaceChildren(...markers);
  byId('hint-text').hidden = !hint;
  if (hint) byId('hint-text').textContent = hintShown ? moveText(hint) : 'Look at the ' + PIECES[hint.piece] + ' on ' + hint.from + '.';
  byId('history').replaceChildren(...game.history().map(san => {
    const item = document.createElement('li');
    item.textContent = san;
    return item;
  }));
  drawBoard();
}

function computerTurn() {
  return mode === 'computer' && game.turn() !== player;
}

function turnMessage() {
  if (mirror) return moveText(mirror.move) + ' Make that move on your board, then check placement.';
  if (game.isCheckmate()) return COLOR[game.turn() === 'w' ? 'b' : 'w'] + ' wins by checkmate.';
  if (game.isDraw()) return 'Game drawn.';
  if (computerTurn()) return 'Computer is thinking…';
  const side = COLOR[game.turn()];
  return (game.inCheck() ? side + ' is in check. ' : '') + side + ' to move.' +
    (useCamera ? ' Move a piece, then tap Read move. Enter a move on screen if a read fails.' : '');
}

function readSettings() {
  mode = byId('mode').value;
  player = byId('side').value;
  level = Number(byId('level').value);
  if (byId('voice').checked) voice.unlock();
}

function startPlay() {
  started = true;
  message(turnMessage());
  draw();
  if (computerTurn()) void computerMove();
}

async function openCamera() {
  readSettings();
  useCamera = true;
  cameraReady = false;
  const request = ++generation;
  message('Allow camera access, then aim at the whole board.');
  draw();
  try {
    if (!await camera.start() || request !== generation) return;
    cameraReady = true;
    askCorner();
  } catch (error) {
    if (request !== generation) return;
    camera.stop();
    useCamera = false;
    message(error.name === 'NotAllowedError' ? 'Camera permission was declined. You can play on screen.' :
      'The camera could not start. Try again or play on screen.');
  }
  draw();
}

function askCorner() {
  const corner = CORNERS[camera.corners.length];
  message(corner ? 'Tap the ' + corner + ' corner of the playing squares in the camera view.' :
    started ? 'Make the real board match the digital board, then take your hands away.' :
      'Set up all 32 pieces as shown, then take your hands away and scan.');
}

async function startingSnapshot() {
  if (busy) return;
  const request = generation;
  busy = true;
  message('Reading the board…');
  draw();
  let snapshot;
  try {
    snapshot = await camera.read();
    if (request !== generation) return;
    if (!started && !validateStartingScan(snapshot)) {
      snapshot = null;
      message('The camera needs a clearer view of both sides. Check the setup, frame the board from above, and try again.');
      return;
    }
  } catch (error) {
    if (request === generation) message(error.message);
    return;
  } finally {
    if (request === generation) {
      busy = false;
      if (!snapshot) draw();
    }
  }
  camera.reference = snapshot;
  mirror = null;
  if (!started) startPlay();
  else {
    message(turnMessage());
    draw();
    if (computerTurn() && !game.isGameOver()) void computerMove();
  }
}

async function scanMove() {
  if (!camera.reference || busy || proposal) return;
  const request = generation;
  busy = true;
  message('Reading the board…');
  draw();
  try {
    const snapshot = await camera.read();
    if (request !== generation) return;
    const legal = mirror ? mirror.legal : game.moves({verbose: true});
    const result = readMove(camera.reference, snapshot, legal);
    if (result.status === 'match' && mirror) {
      if (result.moves[0].from === mirror.move.from && result.moves[0].to === mirror.move.to) {
        proposal = {moves: [mirror.move], move: mirror.move, snapshot, mirrored: true};
      } else {
        message('That placement does not match the called move. ' + turnMessage());
      }
    } else if (result.status === 'match') {
      proposal = {moves: result.moves, move: result.moves.length === 1 ? result.moves[0] : null, snapshot};
    } else {
      message({
        unchanged: 'No move found. Move a piece or enter the move on screen.',
        disturbed: 'The view changed. Clear your hands, check the mount, then try again or realign the camera.',
        unclear: 'The move was unclear. Try again or select the starting and ending squares on screen.',
      }[result.status]);
    }
    if (proposal) message('Check that the highlighted squares match the real board.');
  } catch (error) {
    if (request === generation) message(error.message);
  } finally {
    if (request === generation) {
      busy = false;
      draw();
    }
  }
}

function announce(move) {
  if (byId('voice').checked) void voice.speak(move);
}

function commit(move, snapshot) {
  voice.stop();
  if (snapshot) camera.reference = snapshot;
  lastMove = game.move({from: move.from, to: move.to, promotion: move.promotion});
  selected = null;
  proposal = null;
  hint = null;
  hintShown = false;
  message(turnMessage());
  draw();
  if (computerTurn() && !game.isGameOver()) void computerMove();
}

function confirmProposal() {
  if (!proposal?.move) return;
  const {move, snapshot, mirrored} = proposal;
  proposal = null;
  if (mirrored) {
    voice.stop();
    camera.reference = snapshot;
    mirror = null;
    message(turnMessage());
    draw();
  } else if (snapshot || !useCamera) {
    commit(move, snapshot);
  } else {
    // A manually entered move may reflect a missed read. Require a fresh
    // baseline before the next camera move or computer reply.
    camera.reference = null;
    commit(move, null);
    if (!game.isGameOver()) {
      message('Match the real board to the screen, then tap Match this position.');
    }
  }
}

function choosePromotion(move) {
  proposal.move = move;
  if (!proposal.snapshot && !useCamera) confirmProposal();
  else draw();
}

async function computerMove() {
  if (busy || !started || game.isGameOver() || !computerTurn() || (useCamera && !camera.reference)) return;
  const request = generation;
  const legal = game.moves({verbose: true});
  busy = true;
  message(turnMessage());
  draw();
  try {
    const move = await engine.bestMove(game.fen(), level);
    if (request !== generation) return;
    lastMove = game.move(move);
    if (useCamera) mirror = {move: lastMove, legal};
    announce(lastMove);
    message(turnMessage());
  } catch {
    if (request !== generation) return;
    message('The computer could not respond. Tap Retry computer to try again.');
    byId('retry').hidden = false;
  } finally {
    if (request === generation) {
      busy = false;
      draw();
    }
  }
}

async function showHint() {
  if (hint && !hintShown) {
    hintShown = true;
    draw();
    return;
  }
  const request = generation;
  busy = true;
  draw();
  try {
    const move = await engine.bestMove(game.fen(), 20);
    if (request !== generation) return;
    hint = game.moves({verbose: true}).find(candidate =>
      candidate.from === move.from && candidate.to === move.to && candidate.promotion === move.promotion);
    hintShown = false;
  } catch {
    if (request === generation) message('The hint is unavailable. You can keep playing.');
  } finally {
    if (request === generation) {
      busy = false;
      draw();
    }
  }
}

function reset() {
  generation++;
  engine.close();
  camera.stop();
  voice.stop();
  game.reset();
  started = useCamera = cameraReady = busy = hintShown = false;
  selected = proposal = mirror = lastMove = hint = null;
  byId('retry').hidden = true;
  message('Use a real board or play on this screen.');
  draw();
}

byId('mode').addEventListener('change', draw);
byId('use-camera').addEventListener('click', openCamera);
byId('use-screen').addEventListener('click', () => { readSettings(); startPlay(); });
byId('camera').addEventListener('click', event => {
  if (busy || !cameraReady || camera.reference) return;
  try { camera.mark(event); askCorner(); }
  catch (error) { message(error.message); }
  draw();
});
byId('clear-corners').addEventListener('click', () => {
  camera.corners = [];
  askCorner();
  draw();
});
byId('realign').addEventListener('click', () => {
  camera.reference = null;
  camera.corners = [];
  askCorner();
  draw();
});
byId('screen-fallback').addEventListener('click', () => {
  generation++;
  camera.stop();
  useCamera = cameraReady = busy = false;
  proposal = mirror = selected = null;
  if (!started) startPlay();
  else {
    message(turnMessage());
    draw();
    if (computerTurn()) void computerMove();
  }
});
byId('scan').addEventListener('click', startingSnapshot);
byId('read').addEventListener('click', scanMove);
byId('accept').addEventListener('click', confirmProposal);
byId('reject').addEventListener('click', () => {
  proposal = null;
  message(turnMessage());
  draw();
});
byId('hint').addEventListener('click', showHint);
byId('retry').addEventListener('click', () => { byId('retry').hidden = true; void computerMove(); });
byId('repeat').addEventListener('click', () => { if (lastMove) { voice.unlock(); announce(lastMove); } });
byId('voice').addEventListener('change', () => {
  if (byId('voice').checked) voice.unlock();
  else voice.stop();
  draw();
});
byId('restart').addEventListener('click', reset);
window.addEventListener('pagehide', () => { camera.stop(); engine.close(); voice.stop(); });
window.addEventListener('pageshow', event => { if (event.persisted) reset(); });

board.addEventListener('click', event => {
  const square = event.target.closest('[data-square]')?.dataset.square;
  if (!square || !started || busy || proposal || mirror || computerTurn() || game.isGameOver()) return;
  if (selected) {
    const moves = game.moves({square: selected, verbose: true}).filter(move => move.to === square);
    if (moves.length) {
      proposal = {moves, move: moves.length === 1 ? moves[0] : null};
      if (proposal.move && !useCamera) confirmProposal();
      else {
        message('Confirm the move you made on your board.');
        draw();
      }
      return;
    }
  }
  selected = game.get(square)?.color === game.turn() && square !== selected ? square : null;
  drawBoard();
});

draw();
