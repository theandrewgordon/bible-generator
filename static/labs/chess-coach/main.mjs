import {Chess} from './vendor/chess-1.4.0.mjs';
import {BoardCamera, CORNERS} from './camera.mjs';
import {ChessEngine} from './engine.mjs';
import {boardChanges, canAcceptMove, inspectPosition, readMove, startingSidesReversed, validateStartingScan} from './vision.mjs';
import {explain, gameReview, ideas, moveAt, replayLine, secondClue, uci} from './analysis.mjs';
import {ChessRoom, guest, coach} from './room.mjs';
import {ChessSaves, gameId} from './saves.mjs';
import {COLOR, PIECES, MoveVoice, moveText} from './voice.mjs';

const byId = id => document.getElementById(id);
const game = new Chess();
const engine = new ChessEngine();
const camera = new BoardCamera(byId('camera'));
const voice = new MoveVoice();
const files = 'abcdefgh';
const glyphs = {p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚'};
const board = byId('board');
const room = new ChessRoom();
const scope = document.cookie.split('; ').find(cookie => cookie.startsWith('faithsparks_labs_owner=')) || 'local';
const saveKey = 'faithsparks.chess.' + scope;
const saves = new ChessSaves(saveKey);
let saveId = null;
let gameName = '';
let manualEntry = false;
const alertKey = saveKey + '.turn-alerts';
const defaultTitle = document.title;
let refreshingGames = false;
let cloudGames = [];
let rotatingInvite = false;
let boardOpen = false;
let calibration = null;
let suspects = [];
let manualCalibrationAvailable = false;
let autoCandidate = null;
let hintLine = [];
let explanationText = '';
let review = null;
let historyPly = null;
let historyMoves = [];
let historySignature = '';
let connecting = false;
let wakeLock = null;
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
let secondHint = false;

function message(text) {
  byId('status').textContent = text;
}

function boardButton(position, square, row, col, destinations, marker) {
  const piece = position.get(square);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'square ' + ((row + col) % 2 ? 'dark' : 'light');
  button.dataset.square = square;
  button.setAttribute('aria-label', piece ? square + ' ' + COLOR[piece.color] + ' ' + PIECES[piece.type] : square);
  button.classList.toggle('hint-source', !review && historyPly === null && secondHint && !hintShown && square === hint?.from);
  button.classList.toggle('suspect', !review && historyPly === null && suspects.includes(square));
  if (marker && [marker.from, marker.to].includes(square)) {
    const pending = proposal && !review && historyPly === null;
    button.classList.add(pending ? 'suggested' : 'marked');
    if (pending) button.setAttribute('aria-label', button.getAttribute('aria-label') +
      (square === marker.from ? ', proposed start' : ', proposed destination'));
  }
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
  const flip = started && mode !== 'local' && player === 'b';
  const entry = review?.positions?.[review.index];
  const replay = entry && replayLine(entry);
  const step = replay?.[review.ply];
  const browsing = historyPly !== null;
  const historicalMove = browsing ? historyMoves[historyPly - 1] : null;
  const position = entry ? new Chess(step?.before || replay.at(-1)?.after || entry.played.before)
    : browsing ? new Chess(historicalMove?.after) : game;
  const marker = browsing ? historicalMove
    : step || (entry && replay.at(-1)) || proposal?.move || proposal?.moves[0] || (hintShown && hint) || lastMove;
  const destinations = !browsing && selected ? game.moves({square: selected, verbose: true}).map(move => move.to) : [];
  const cells = Array.from({length: 64}, (_, index) => {
    const row = Math.floor(index / 8), col = index % 8;
    const square = flip ? files[7 - col] + (row + 1) : files[col] + (8 - row);
    return boardButton(position, square, row, col, destinations, marker);
  });
  board.replaceChildren(...cells);
  const arrow = byId('move-arrow');
  arrow.classList.toggle('suggested', Boolean(proposal && !review && !browsing));
  arrow.hidden = !marker;
  if (marker) {
    const line = arrow.querySelector('line');
    for (const [end, square] of [['1', marker.from], ['2', marker.to]]) {
      const x = files.indexOf(square[0]);
      const y = 8 - Number(square[1]);
      line.setAttribute('x' + end, (flip ? 7 - x : x) + .5);
      line.setAttribute('y' + end, (flip ? 7 - y : y) + .5);
    }
  }
  if (focus) board.querySelector('[data-square="' + focus + '"]').focus({preventScroll: true});
}

function draw() {
  const setup = !started && !useCamera;
  const calibrated = camera.reference !== null;
  const canScan = useCamera && cameraReady && !calibrated && camera.corners.length === 4;
  byId('setup').hidden = !setup || (guest && !room.state);
  byId('guest-join').hidden = !guest || Boolean(room.state);
  byId('join-another').hidden = !guest || !room.state;
  byId('join-code').disabled = connecting;
  byId('setup-title').textContent = guest ? 'Join game' : 'Start a game';
  byId('my-games').hidden = guest || Boolean(room.state);
  byId('mode').closest('label').hidden = guest;
  byId('game-name-label').hidden = guest || Boolean(room.state);
  byId('switch-game').hidden = guest;
  byId('switch-game').disabled = busy || connecting || rotatingInvite;
  const remote = guest || byId('mode').value === 'remote';
  byId('invite').hidden = guest || !remote || Boolean(room.state);
  byId('invite').disabled = connecting;
  drawInvitation();
  byId('use-screen').disabled = byId('use-camera').disabled = connecting || (remote && !room.state);
  byId('resume').hidden = guest || remote || !setup || !latestLocalSave();
  byId('resume').disabled = connecting;
  const showBoard = !useCamera || !calibrated || boardOpen || Boolean(proposal || review) || historyPly !== null;
  byId('board-panel').hidden = !showBoard;
  byId('show-board').hidden = !calibrated;
  byId('show-board').textContent = showBoard ? 'Hide board' : 'Show board';
  byId('show-board').setAttribute('aria-expanded', String(showBoard));
  byId('show-board').disabled = Boolean(proposal || review) || historyPly !== null;
  byId('camera-preview').classList.toggle('calibrated', calibrated);
  byId('auto-label').hidden = !calibrated || !calibration?.certain;
  byId('restart').disabled = busy || connecting || rotatingInvite;
  byId('undo').disabled = busy || !!review || historyPly !== null || !undoCount();
  byId('why').hidden = !hintShown || !!review;
  byId('why').disabled = committing;
  byId('review').hidden = !game.isGameOver() || !!mirror || !!review || historyPly !== null;
  byId('review-panel').hidden = !review;
  byId('review-prev').hidden = !review?.index;
  byId('review-next').hidden = !review?.positions || review.index + 1 >= review.positions.length;
  const replay = review?.positions?.[review.index];
  byId('review-step').hidden = !replay;
  byId('review-step').textContent = replay && review.ply >= replayLine(replay).length ? 'Restart line' : 'Play next move';
  if (review) drawReview();
  byId('side-label').hidden = guest || Boolean(room.state) || byId('mode').value === 'local';
  byId('level-label').hidden = byId('mode').value !== 'computer';
  byId('camera-panel').hidden = !useCamera;
  document.querySelector('.layout').classList.toggle('camera-active', useCamera);
  byId('camera').classList.toggle('picking', cameraReady && !calibrated && camera.corners.length < 4);
  byId('clear-corners').hidden = !cameraReady || calibrated || !camera.corners.length;
  byId('clear-corners').disabled = busy;
  byId('swap-sides').hidden = !canScan;
  byId('swap-sides').disabled = busy;
  byId('manual-calibration').hidden = !canScan || !manualCalibrationAvailable;
  byId('manual-calibration').disabled = busy;
  byId('scan').hidden = !canScan;
  byId('scan').textContent = started ? 'Match this position' : 'Scan starting setup';
  byId('scan').disabled = busy;
  byId('read').hidden = !calibrated || (game.isGameOver() && !mirror);
  byId('read').disabled = busy || Boolean(proposal || review) || historyPly !== null || (!mirror && waiting());
  byId('read').textContent = mirror ? 'Check placement' : 'Read move';
  byId('manual-move').hidden = !started || !cameraReady || Boolean(mirror) || waiting() || game.isGameOver();
  byId('manual-move').disabled = busy || Boolean(proposal || review) || historyPly !== null;
  byId('resync').hidden = !started || !cameraReady || !calibrated;
  byId('resync').disabled = busy || Boolean(proposal || review) || historyPly !== null;
  byId('resync').textContent = mirror ? 'I placed it · resync' : 'Resync board';
  byId('realign').hidden = !calibrated;
  byId('realign').disabled = busy || Boolean(proposal);
  byId('screen-fallback').disabled = busy && cameraReady;
  byId('play-controls').hidden = !started;
  drawOnlineOptions();
  const title = room.state?.title ?? gameName;
  byId('active-game-name').textContent = title;
  byId('active-game-name').hidden = !title;
  byId('rename-game').hidden = guest || byId('rename-form').hidden === false;
  byId('rename-game').disabled = busy || connecting;
  document.title = mode === 'remote' && room.state?.ready && started && !game.isGameOver() && game.turn() === player
    ? 'Your turn · ' + defaultTitle : defaultTitle;
  byId('hint').disabled = busy || Boolean(proposal || mirror || review) || waiting() || game.isGameOver() || mode === 'remote';
  byId('coaching').hidden = mode === 'remote' || game.isGameOver() || Boolean(review) || historyPly !== null;
  byId('hint-more').hidden = !hint || secondHint || hintShown;
  byId('hint').hidden = hintShown;
  byId('hint').textContent = hint ? 'Show move' : 'Hint';
  byId('repeat').disabled = !lastMove || !byId('voice').checked;
  byId('confirmation').hidden = !proposal;
  const promotion = byId('promotion');
  promotion.replaceChildren();
  if (proposal) {
    byId('proposal').textContent = proposal.move ? 'Check the move · ' + moveText(proposal.move) + '. Correct?' : 'Choose a promotion piece';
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
    const square = CORNERS[index];
    marker.textContent = (square.endsWith('1') ? 'White ' : 'Black ') + square;
    marker.classList.toggle('black-corner', square.endsWith('8'));
    marker.style.left = point.x * 100 + '%';
    marker.style.top = point.y * 100 + '%';
    return marker;
  });
  byId('corner-markers').replaceChildren(...markers);
  byId('hint-progress').hidden = !hint || hintShown;
  byId('hint-progress').textContent = secondHint ? 'Clue 2 of 2' : 'Clue 1 of 2';
  byId('hint-text').textContent = !hint ? 'Ask for a clue about your next move.' : hintShown
    ? moveText(hint) + (explanationText ? ' ' + explanationText : '')
    : secondHint ? secondClue(hint) : ideas(game.fen(), hint)[0];
  drawHistory();
  drawBoard();
}

function drawHistory() {
  const sans = game.history();
  const signature = sans.join(' ');
  const container = byId('history');
  if (signature !== historySignature) {
    historySignature = signature;
    historyMoves = game.history({verbose: true});
    if (historyPly > historyMoves.length) historyPly = null;
    const rows = [];
    for (let i = 0; i < historyMoves.length; i += 2) {
      const row = document.createElement('tr');
      const number = document.createElement('th');
      const turn = i / 2 + 1;
      number.scope = 'row';
      number.textContent = turn;
      row.append(number);
      for (const offset of [0, 1]) {
        const cell = document.createElement('td');
        const move = historyMoves[i + offset];
        if (move) {
          const button = document.createElement('button');
          button.className = 'history-move';
          button.type = 'button';
          button.dataset.ply = i + offset + 1;
          button.textContent = move.san;
          button.setAttribute('aria-label', 'Move ' + turn + ', ' + (offset ? 'Black, ' : 'White, ') + move.san);
          cell.append(button);
        }
        row.append(cell);
      }
      rows.push(row);
    }
    container.replaceChildren(...rows);
  }
  const browsing = historyPly !== null;
  byId('history-empty').hidden = Boolean(sans.length);
  byId('history-scroll').hidden = !sans.length;
  byId('history-nav').hidden = !browsing;
  byId('history-position').hidden = !browsing;
  for (const button of container.querySelectorAll('.history-move')) {
    if (Number(button.dataset.ply) === historyPly) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
    button.disabled = busy || Boolean(proposal || review);
  }
  if (!browsing) return;
  const move = historyMoves[historyPly - 1];
  const number = Math.ceil(historyPly / 2);
  const notation = historyPly % 2 ? '. ' : '… ';
  byId('history-position').textContent = move
    ? 'Reviewing ' + number + notation + move.san + ' · ' + (historyPly % 2 ? 'Black' : 'White') + ' to move'
    : 'Reviewing the starting position';
  byId('history-start').disabled = byId('history-previous').disabled = historyPly === 0;
  byId('history-next').disabled = historyPly === historyMoves.length;
}

function browseHistory(ply) {
  if (ply !== null && (busy || proposal || review || ply < 0 || ply > historyMoves.length)) return;
  historyPly = ply;
  selected = autoCandidate = null;
  draw();
}

function computerTurn() {
  return mode === 'computer' && game.turn() !== player;
}

function waiting() {
  return computerTurn() || (mode === 'remote' && (!room.state?.ready || game.turn() !== player));
}

function turnMessage() {
  if (mirror) return moveText(mirror.move) + ' Make that move on your board, then check placement.';
  if (game.isCheckmate()) return COLOR[game.turn() === 'w' ? 'b' : 'w'] + ' wins by checkmate.';
  if (game.isDraw()) return 'Game drawn.';
  if (computerTurn()) return 'Computer is thinking…';
  if (mode === 'remote' && !room.state?.ready) return 'Waiting for your guest to join.';
  if (mode === 'remote' && game.turn() !== player) return 'Waiting for the other player.';
  const side = COLOR[game.turn()];
  return (game.inCheck() ? side + ' is in check. ' : '') + side + ' to move.' +
    (useCamera ? ' Move a piece, then tap Read move. Enter a move on screen if a read fails.' : '');
}

function readSettings() {
  mode = room.state ? 'remote' : byId('mode').value;
  gameName = room.state?.title ?? byId('game-name').value.trim();
  player = room.state?.side || byId('side').value;
  level = Number(byId('level').value);
  if (byId('voice').checked) voice.unlock();
}

function startPlay() {
  started = true;
  saveGame();
  if (mode === 'remote') void room.sync().then(receiveRoom).catch(showError);
  message(turnMessage());
  draw();
  if (computerTurn()) void computerMove();
}

async function openCamera(resuming = false) {
  if (!resuming) readSettings();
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
  const steps = [
    'Tap the a8 corner at Black’s light corner. Tap the edge of the playing squares, inside the frame.',
    'Tap the h8 corner at Black’s dark corner, along the same edge.',
    'Tap the h1 corner at White’s light corner, directly across the board.',
    'Tap the a1 corner at White’s dark corner to finish.',
  ];
  message(steps[camera.corners.length] ?? (started ?
    'Make the real board match the digital board, then take your hands away.' :
    'Check that the White labels are beside White’s pieces, then take your hands away and scan.'));
}

async function startingSnapshot(manual = false) {
  if (busy || (manual && !manualCalibrationAvailable)) return;
  manualCalibrationAvailable = false;
  const request = generation;
  busy = true;
  message('Reading the board…');
  draw();
  let snapshot;
  try {
    snapshot = await camera.read();
    if (request !== generation) return;
    suspects = [];
    if (!manual && !game.history().length && startingSidesReversed(snapshot)) {
      manualCalibrationAvailable = true;
      snapshot = null;
      message('White and Black look reversed. Check which side has White’s pieces, then tap Swap White and Black if the labels are reversed. If the labels match your set, you can use manual checks.');
      return;
    }
    if (!started && !validateStartingScan(snapshot)) {
      snapshot = null;
      message('The camera needs a clearer view of both sides. Move closer and aim more directly overhead while keeping all four corners visible, then mark the corners again.');
      return;
    }
    const inspected = inspectPosition(snapshot, game.board().flat());
    suspects = inspected.suspects;
    if (suspects.length && !manual) {
      manualCalibrationAvailable = true;
      snapshot = null;
      message(suspects.length > 4 ?
        'The camera couldn’t match several squares. Check the White and Black labels and make sure all four markers sit on the playing grid. If the labels and pieces match the digital board, you can use manual checks.' :
        'Check ' + suspects.join(', ') + ' against the digital board and scan again. If the pieces already match, you can use manual checks.');
      return;
    }
    calibration = manual ? {...inspected, certain: false} : inspected;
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
  manualEntry = false;
  mirror = null;
  manualCalibrationAvailable = false;
  suspects = [];
  autoCandidate = null;
  void keepAwake();
  if (!started) startPlay();
  else {
    message(turnMessage());
    draw();
    if (computerTurn() && !game.isGameOver()) void computerMove();
  }
}

async function scanMove(automatic = false) {
  if ((automatic && manualEntry) || !camera.reference || busy || proposal || review || historyPly !== null || (!mirror && (waiting() || game.isGameOver()))) return;
  const request = generation;
  busy = true;
  let accepted = false;
  if (!automatic) { message('Reading the board…'); draw(); }
  try {
    const snapshot = await camera.read();
    if (request !== generation) return;
    const legal = mirror ? mirror.legal : game.moves({verbose: true});
    const result = readMove(camera.reference, snapshot, legal);
    if (automatic) {
      if (result.status !== 'match') {
        autoCandidate = null;
        if (result.status === 'unclear') message('Waiting for a clear move. Tap Read move if needed.');
        return;
      }
      const move = result.moves[0];
      const key = uci(move);
      if (result.moves.length === 1 && (!mirror || uci(mirror.move) === key) &&
          canAcceptMove(camera.reference, snapshot, move, calibration)) {
        if (autoCandidate?.key !== key || Math.max(...boardChanges(autoCandidate.snapshot, snapshot)) > 4) {
          autoCandidate = {key, snapshot};
          return;
        }
        autoCandidate = null;
        accepted = true;
        busy = false;
        if (mirror) finishMirror(snapshot);
        else commit(move, snapshot);
        return;
      }
    }
    if (result.status === 'match' && mirror) {
      if (result.moves[0].from === mirror.move.from && result.moves[0].to === mirror.move.to) {
        proposal = {moves: [mirror.move], move: mirror.move, snapshot, mirrored: true};
      } else {
        message('That placement does not match the called move. ' + turnMessage());
      }
    } else if (result.status === 'match') {
      proposal = {moves: result.moves, move: result.moves.length === 1 ? result.moves[0] : null, snapshot};
    } else {
      if (result.status !== 'unchanged') boardOpen = true;
      message({
        unchanged: 'No move found. Move a piece or enter the move on screen.',
        disturbed: 'The view changed. Clear your hands, check the mount, then try again or realign the camera.',
        unclear: 'The move was unclear. Try again or select the starting and ending squares on screen.',
      }[result.status]);
    }
    if (proposal) message('Check that the highlighted squares match the real board.');
  } catch (error) {
    if (request === generation && !automatic) message(error.message);
  } finally {
    if (request === generation && !accepted) {
      busy = false;
      draw();
    }
  }
}

function announce(move) {
  if (byId('voice').checked) void voice.speak(move, {localOnly: guest});
}

function settlePiece(move) {
  if (!move || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  board.querySelector('[data-square="'+move.to+'"] .piece')?.animate?.(
    [{transform: 'translateY(-3px)'}, {transform: 'translateY(0)'}],
    {duration: 160, easing: 'ease-out'}
  );
}

function commit(move, snapshot) {
  if (mode === 'remote') { void submitMove(move, snapshot); return; }
  voice.stop();
  if (snapshot) camera.reference = snapshot;
  manualEntry = false;
  lastMove = game.move({from: move.from, to: move.to, promotion: move.promotion});
  selected = null;
  proposal = null;
  clearHint();
  saveGame();
  message(turnMessage());
  draw();
  if (computerTurn() && !game.isGameOver()) void computerMove();
  if (useCamera) settlePiece(lastMove);
}

function confirmProposal() {
  if (!proposal?.move) return;
  const {move, snapshot, mirrored} = proposal;
  proposal = null;
  if (mirrored) {
    finishMirror(snapshot);
  } else if (snapshot || !useCamera) {
    commit(move, snapshot);
  } else {
    // A manually entered move may reflect a missed read. Require a fresh
    // baseline before the next camera move or computer reply.
    camera.reference = null;
    manualCalibrationAvailable = false;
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
    const move = await engine.bestMove(game.fen(), level, game.history({verbose: true}).map(uci));
    if (request !== generation) return;
    lastMove = game.move(move);
    if (useCamera) mirror = {move: lastMove, legal};
    saveGame();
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
    if (useCamera) boardOpen = true;
    draw();
    return;
  }
  const request = generation;
  busy = true;
  draw();
  try {
    const analysis = await engine.analyze(game.fen(), {history: game.history({verbose: true}).map(uci)});
    const move = analysis.move;
    if (request !== generation) return;
    hint = game.moves({verbose: true}).find(candidate =>
      candidate.from === move.from && candidate.to === move.to && candidate.promotion === move.promotion);
    hintLine = analysis.line;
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
  const wasRemote = mode === 'remote' || Boolean(room.state);
  room.leave();
  saveId = null;
  gameName = '';
  manualEntry = false;
  byId('game-name').value = '';
  byId('rename-form').hidden = true;
  byId('save-status').hidden = byId('retry-save').hidden = true;
  if (guest) { location.reload(); return; }
  byId('mode').value = wasRemote ? 'computer' : byId('mode').value;
  clearHint();
  boardOpen = manualCalibrationAvailable = connecting = false;
  calibration = autoCandidate = review = historyPly = null;
  suspects = [];
  byId('mode').disabled = false;
  byId('auto').checked = false;
  releaseAwake();
  engine.close();
  camera.stop();
  voice.stop();
  game.reset();
  started = useCamera = cameraReady = busy = hintShown = false;
  selected = proposal = mirror = lastMove = hint = null;
  byId('retry').hidden = true;
  message('Use a real board or play on this screen.');
  draw();
  if (byId('my-games').open) void refreshGames();
}

byId('mode').addEventListener('change', draw);
byId('use-camera').addEventListener('click', () => void openCamera());
byId('use-screen').addEventListener('click', () => { readSettings(); startPlay(); });
byId('camera').addEventListener('click', event => {
  if (busy || !cameraReady || camera.reference) return;
  try { camera.mark(event); askCorner(); }
  catch (error) { message(error.message); }
  draw();
});
byId('clear-corners').addEventListener('click', () => {
  camera.corners = [];
  manualCalibrationAvailable = false;
  suspects = [];
  askCorner();
  draw();
});
byId('swap-sides').addEventListener('click', () => {
  camera.swapSides();
  manualCalibrationAvailable = false;
  suspects = [];
  askCorner();
  draw();
});
byId('realign').addEventListener('click', () => {
  camera.reference = null;
  manualCalibrationAvailable = false;
  suspects = [];
  camera.corners = [];
  askCorner();
  draw();
});
byId('screen-fallback').addEventListener('click', () => {
  generation++;
  camera.stop();
  useCamera = cameraReady = busy = false;
  proposal = mirror = selected = null;
  releaseAwake();
  saveGame();
  if (!started) startPlay();
  else {
    message(turnMessage());
    draw();
    if (computerTurn()) void computerMove();
  }
});
byId('scan').addEventListener('click', () => void startingSnapshot());
byId('manual-calibration').addEventListener('click', () => void startingSnapshot(true));
byId('read').addEventListener('click', () => void scanMove());
byId('accept').addEventListener('click', confirmProposal);
byId('reject').addEventListener('click', () => {
  proposal = null;
  byId('auto').checked = false;
  message(turnMessage());
  draw();
});
byId('hint').addEventListener('click', showHint);
byId('hint-more').addEventListener('click', () => { secondHint = true; draw(); });
byId('retry').addEventListener('click', () => { byId('retry').hidden = true; void computerMove(); });
byId('repeat').addEventListener('click', () => { if (lastMove) { voice.unlock(); announce(lastMove); } });
byId('voice').addEventListener('change', () => {
  if (byId('voice').checked) voice.unlock();
  else voice.stop();
  draw();
});
byId('restart').addEventListener('click', reset);
window.addEventListener('pagehide', () => { saveGame(); camera.stop(); engine.close(); voice.stop(); releaseAwake(); });
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && useCamera && started) void keepAwake(); });

board.addEventListener('click', event => {
  const square = event.target.closest('[data-square]')?.dataset.square;
  if (!square || !started || busy || connecting || review || historyPly !== null || proposal || mirror || waiting() || game.isGameOver()) return;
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


let committing = false;
let submitting = false;

function finishMirror(snapshot) {
  voice.stop();
  camera.reference = snapshot;
  mirror = autoCandidate = null;
  saveGame();
  message(turnMessage());
  draw();
  settlePiece(lastMove);
}

function legacySave() {
  try { return JSON.parse(localStorage.getItem(saveKey)); } catch { return null; }
}

function latestLocalSave() {
  return saves.cachedGames().sort((a, b) => b.updated - a.updated)[0] || legacySave();
}

function saveNotice(id, text) {
  if (id !== saveId) return;
  byId('save-status').hidden = false;
  byId('save-status').textContent = text;
  const copy = Boolean(saves.cached(id)?.conflict);
  byId('retry-save').textContent = copy ? 'Save as a separate game' : 'Retry sync';
  byId('retry-save').hidden = !saves.cached(id)?.pending || text === 'Saving…';
}

function saveGame() {
  if (!started || mode === 'remote' || guest) return;
  const moves = game.history();
  if (!saveId && !moves.length) return;
  saveId ||= gameId();
  const snapshot = {mode, player, level, title: gameName, physical: useCamera, moves, completed: game.isGameOver(),
    result: game.isCheckmate() ? (game.turn() === 'w' ? 'Black wins' : 'White wins') : game.isDraw() ? 'Draw' : null};
  const previous = saves.cached(saveId);
  if (previous && Object.keys(snapshot).every(key => JSON.stringify(previous[key]) === JSON.stringify(snapshot[key]))) {
    if (previous.conflict) saveNotice(saveId, 'This game changed on another device. Your moves are kept in this browser.');
    else if (previous.pending) saves.retry(saveId, saveNotice);
    return;
  }
  saves.save(saveId, snapshot, saveNotice);
}

async function resumeGame(saved = latestLocalSave()) {
  if (!saved || !['computer', 'local'].includes(saved.mode) || !Array.isArray(saved.moves)) return;
  const recovered = new Chess();
  try { for (const san of saved.moves) recovered.move(san); }
  catch { message('This saved game could not be read.'); draw(); return; }
  saveId = saved.code || gameId();
  for (const san of recovered.history()) lastMove = game.move(san);
  byId('mode').value = saved.mode;
  byId('game-name').value = saved.title || '';
  byId('side').value = saved.player;
  byId('level').value = String(saved.level);
  readSettings();
  if (saved.physical && !game.isGameOver()) {
    started = true;
    await openCamera(true);
    if (useCamera) return;
  }
  startPlay();
  if (!saved.code && saves.cached(saveId)) {
    try { localStorage.removeItem(saveKey); } catch {}
  }
}

function gameTitle(record) {
  if (record.title) return record.title;
  if (record.mode === 'remote') return 'Online game · ' + (record.side === 'w' ? 'White' : 'Black');
  if (record.mode === 'local') return 'Played together';
  return 'Computer game · ' + (record.side === 'b' ? 'Black' : 'White');
}

async function refreshGames() {
  if (guest || refreshingGames) return;
  refreshingGames = true;
  byId('games-status').textContent = 'Loading games…';
  let online = true;
  try { cloudGames = await saves.list(); }
  catch { online = false; }
  finally { refreshingGames = false; }
  const entries = new Map(cloudGames.map(record => [record.id, record]));
  for (const cached of saves.cachedGames()) {
    if (!entries.has(cached.code) || cached.pending) entries.set(cached.code, {
      ...cached, id: cached.code, plies: cached.moves.length, side: cached.player,
    });
  }
  const yourTurn = record => record.mode === 'remote' && record.ready && !record.completed && record.turn === record.side;
  const games = Array.from(entries.values()).sort((a, b) =>
    Number(yourTurn(b)) - Number(yourTurn(a)) || b.updated - a.updated);
  const rows = games.map(record => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'saved-game';
    const title = document.createElement('strong');
    title.textContent = gameTitle(record);
    const detail = document.createElement('span');
    const state = record.pending ? 'On this device' : record.result || (record.mode === 'remote'
      ? !record.ready ? 'Waiting for guest' : yourTurn(record) ? 'Your turn' : 'Waiting for your friend'
      : (record.plies % 2 ? 'Black to move' : 'White to move'));
    detail.textContent = state + ' · ' + Math.ceil(record.plies / 2) + ' ' + (record.plies <= 2 ? 'turn' : 'turns') +
      ' · ' + new Date(record.updated * 1000).toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'});
    item.append(title, detail);
    item.addEventListener('click', () => void openSavedGame(record));
    return item;
  });
  byId('games-list').replaceChildren(...rows);
  byId('games-status').textContent = !online ? 'Cloud saves unavailable. Showing games available on this device.'
    : games.length ? '' : 'Your saved games will appear here.';
}

async function openSavedGame(record) {
  if (started || connecting) return;
  if (record.mode === 'remote') {
    byId('mode').value = 'remote';
    await connect(false, record.id);
    return;
  }
  connecting = true;
  draw();
  try { await resumeGame(await saves.open(record.id)); }
  catch (error) { showError(error); }
  finally { connecting = false; draw(); }
}

function drawOnlineOptions() {
  const state = room.state;
  const online = started && mode === 'remote' && Boolean(state?.ready);
  byId('remote-actions').hidden = !online;
  if (!online) return;
  const offer = state.takeback;
  const done = game.isGameOver();
  byId('online-turn').textContent = done ? 'Game finished' : game.turn() === player ? 'Your turn' : 'Waiting for your friend';
  const locked = busy || connecting || Boolean(review) || historyPly !== null;
  byId('offer-takeback').hidden = Boolean(offer) || Boolean(state.rematch) || !state.moves.length;
  byId('takeback-panel').hidden = !offer || Boolean(state.rematch);
  byId('takeback-status').textContent = offer?.side === player
    ? 'Waiting for your friend to approve a takeback.' : 'Your friend wants to take back the last move.';
  byId('cancel-takeback').hidden = offer?.side !== player;
  byId('decline-takeback').hidden = byId('accept-takeback').hidden = offer?.side === player;
  for (const id of ['offer-takeback', 'cancel-takeback', 'decline-takeback', 'accept-takeback', 'rematch']) {
    byId(id).disabled = locked;
  }
  byId('rematch').hidden = !done || Boolean(mirror || offer) || (guest && !state.rematch);
  byId('rematch').textContent = state.rematch ? 'Open rematch' : 'Rematch · swap colors';
}

async function renameGame() {
  if (guest || busy || connecting) return;
  const name = byId('rename-value').value.trim();
  byId('rename-form').hidden = true;
  if (mode !== 'remote') {
    gameName = name;
    if (name && !saveId) saveId = gameId();
    saveGame();
    draw();
    return;
  }
  connecting = true;
  draw();
  try { await room.rename(name); }
  catch (error) { showError(error); }
  finally { connecting = false; draw(); }
}

async function takeback(action) {
  if (busy || connecting) return;
  busy = true;
  draw();
  try { receiveRoom(await room.takeback(action), true); }
  catch (error) {
    showError(error);
    try { receiveRoom(await room.sync()); } catch {}
  } finally { busy = false; draw(); }
}

async function openRematch() {
  if (busy || connecting) return;
  connecting = true;
  draw();
  try {
    const physical = useCamera;
    await room.rematch();
    generation++;
    engine.close();
    voice.stop();
    camera.stop();
    game.reset();
    lastMove = mirror = proposal = review = historyPly = selected = autoCandidate = null;
    boardOpen = useCamera = cameraReady = manualCalibrationAvailable = manualEntry = false;
    calibration = null;
    suspects = [];
    started = false;
    clearHint();
    for (const san of room.state.moves) lastMove = game.move(san);
    room.poll(receiveRoom, error => { if (started) showError(error); });
    readSettings();
    if (physical) await openCamera(true);
    else startPlay();
  } catch (error) { showError(error); }
  finally { connecting = false; draw(); }
}

function alertsEnabled() {
  try { return localStorage.getItem(alertKey) === 'on'; } catch { return false; }
}

function alertStatus(text) {
  byId('turn-alert-status').hidden = false;
  byId('turn-alert-status').textContent = text;
}

async function toggleTurnAlerts() {
  const checkbox = byId('turn-alert');
  if (checkbox.checked) {
    try {
      if (!('Notification' in window) || !('serviceWorker' in navigator) ||
          await Notification.requestPermission() !== 'granted') throw new Error('Alerts unavailable');
      await navigator.serviceWorker.register('/chess-invite/assets/turn-alert-sw.js');
      alertStatus('Turn alerts are on while this game tab is open.');
    } catch {
      checkbox.checked = false;
      alertStatus('Allow notifications in your browser to turn on alerts.');
    }
  } else alertStatus('Turn alerts are off.');
  try { localStorage.setItem(alertKey, checkbox.checked ? 'on' : 'off'); } catch {}
}

async function sendTurnAlert(state) {
  if (!document.hidden || !alertsEnabled() || window.Notification?.permission !== 'granted' ||
      !navigator.serviceWorker) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration('/chess-invite/assets/');
    if (registration?.active && room.state === state && !game.isGameOver() && game.turn() === player) {
      await registration.showNotification('Chess Coach', {
        body: 'Your friend moved. It’s your turn.',
        tag: 'chess-turn-' + state.code,
        data: {url: location.href},
      });
    }
  } catch {}
}

function drawInvitation() {
  const panel = byId('invite-panel');
  panel.hidden = guest || !room.state;
  if (panel.hidden) return;
  const ready = room.state.ready;
  byId('invite-status').textContent = room.rejoinPending ? 'Guest rejoin link ready. Share it only with your guest.'
    : ready ? 'Guest joined' : 'Waiting for your guest';
  byId('invite-share').hidden = !room.invite;
  byId('invite-url').value = room.invite || '';
  byId('invite-code').hidden = !room.joinCode;
  byId('invite-code-value').textContent = room.joinCode ? room.joinCode.slice(0, 4) + '-' + room.joinCode.slice(4) : '';
  byId('replace-link').hidden = ready;
  byId('rejoin-link').hidden = !ready;
  byId('replace-link').disabled = byId('rejoin-link').disabled = rotatingInvite || busy;
}

async function rotateInvite(action) {
  if (rotatingInvite || busy) return;
  rotatingInvite = true;
  draw();
  try {
    await room.rotate(action);
    message(action === 'rejoin' ? 'Share the new link so your guest can reclaim their seat.' : 'The new invite link is ready to copy.');
  } catch (error) { showError(error); }
  finally { rotatingInvite = false; draw(); }
}

function undoCount() {
  const history = game.history({verbose: true});
  if (!history.length || mode === 'remote') return 0;
  if (mode === 'local' || history.at(-1).color === player) return 1;
  return history.length >= 2 ? 2 : 0;
}

function undoMove() {
  const count = undoCount();
  if (busy || review || historyPly !== null || !count) return;
  for (let i = 0; i < count; i++) game.undo();
  lastMove = game.history({verbose: true}).at(-1) || null;
  voice.stop();
  clearHint();
  mirror = proposal = selected = autoCandidate = null;
  byId('retry').hidden = true;
  saveGame();
  if (useCamera) {
    camera.reference = null;
    suspects = [];
    manualCalibrationAvailable = false;
    message('Restore the real pieces to the position shown, then tap Match this position.');
  } else message(turnMessage());
  draw();
}

function clearHint() {
  hint = null;
  hintShown = secondHint = false;
  hintLine = [];
  explanationText = '';
}

async function whyMove() {
  const move = hint;
  if (!move || committing) return;
  const local = explain(game.fen(), move, hintLine);
  explanationText = local;
  committing = true;
  draw();
  const line = hintLine[0] === uci(move) ? hintLine.slice(0, 3) : [uci(move)];
  try {
    const result = await coach(game.history(), line);
    if (hint !== move) return;
    if (result.text) explanationText = local + ' ' + result.text;
    if (result.text && byId('voice').checked) await voice.playCoaching(result.audio, result.text);
  } catch {} finally {
    committing = false;
    draw();
  }
}

async function openReview() {
  if (review || busy || mirror || historyPly !== null) return;
  const current = {positions: null, index: 0, ply: 0};
  review = current;
  busy = true;
  draw();
  try {
    current.positions = await gameReview(engine, game.history({verbose: true}), () => review === current);
  } catch { current.failed = true; }
  finally { if (review === current) { busy = false; draw(); } }
}

function drawReview() {
  const text = byId('review-text');
  if (review.failed) { text.textContent = 'Could not analyze this game. You can try again.'; return; }
  if (!review.positions) { text.textContent = 'Comparing decisions from the last 20 half-moves…'; return; }
  const entry = review.positions[review.index];
  if (!entry) { text.textContent = 'The engine found no clear improvement in the moves it checked.'; return; }
  const {played, best} = entry;
  const move = moveAt(played.before, best.move);
  text.textContent = 'Position ' + (review.index + 1) + ' of ' + review.positions.length +
    '. Played ' + played.san + '. Try ' + move.san + '. ' + explain(played.before, move, best.line) +
    (review.ply ? ' Replay: ' + replayLine(entry).slice(0, review.ply).map(ply => ply.san).join(' ') + '.' : '');
}

async function keepAwake() {
  if (!navigator.wakeLock || wakeLock || document.hidden) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!useCamera) { await lock.release(); return; }
    wakeLock = lock;
    lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
  } catch {}
}

function releaseAwake() {
  if (wakeLock) void wakeLock.release().catch(() => {});
}

function showError(error) {
  message(error.message || 'Could not connect. Try again.');
  draw();
}

function receiveRoom(state, local = false) {
  if (!state || mode !== 'remote' || !started) return;
  const previous = game.history();
  const oldLength = previous.length;
  if (state.moves.length < oldLength || previous.some((san, index) => state.moves[index] !== san)) {
    generation++;
    voice.stop();
    if (review) engine.close();
    busy = false;
    game.reset();
    lastMove = null;
    for (const san of state.moves) lastMove = game.move(san);
    review = historyPly = proposal = selected = mirror = autoCandidate = null;
    if (useCamera) {
      camera.reference = null;
      boardOpen = true;
      manualCalibrationAvailable = false;
      message('The last move was taken back. Restore the pieces to match the screen, then tap Match this position.');
    } else message('The last move was taken back. ' + turnMessage());
    draw();
    return;
  }
  const moves = state.moves.slice(oldLength);
  if (moves.length) {
    const legal = game.moves({verbose: true});
    for (const san of moves) lastMove = game.move(san);
    if (!local && moves.length === 1 && lastMove.color !== player) {
      if (useCamera && camera.reference) mirror = {move: lastMove, legal};
      announce(lastMove);
      if (!game.isGameOver() && game.turn() === player) void sendTurnAlert(state);
    } else if (!local && useCamera) {
      camera.reference = null;
      mirror = null;
      manualCalibrationAvailable = false;
    }
  }
  if (useCamera && !camera.reference && cameraReady) askCorner();
  else message(turnMessage());
  draw();
}

async function submitMove(move, snapshot) {
  if (submitting) return;
  submitting = busy = true;
  proposal = null;
  draw();
  try {
    const state = await room.play(uci(move), game.history().length);
    if (snapshot) camera.reference = snapshot;
    selected = null;
    manualEntry = false;
    receiveRoom(state, true);
  } catch (error) {
    boardOpen = true;
    showError(error);
    try { receiveRoom(await room.sync()); } catch {}
  } finally {
    submitting = busy = false;
    draw();
    if (snapshot && camera.reference === snapshot && lastMove && uci(lastMove) === uci(move)) settlePiece(lastMove);
  }
}

async function connect(create, savedRoom = null, joinCode = null) {
  connecting = true;
  draw();
  try {
    if (create) await room.create(byId('side').value, byId('game-name').value.trim());
    else if (savedRoom) await room.resumeHost(savedRoom);
    else await room.join(joinCode);
    byId('mode').disabled = true;
    byId('invite-url').value = room.invite || '';
    for (const san of room.state.moves) lastMove = game.move(san);
    message(create ? 'Send your private link, then choose how to play.' : 'Choose how you want to play.');
    room.poll(receiveRoom, error => { if (started) showError(error); });
  } catch (error) {
    showError(error);
    if (!guest) byId('mode').disabled = false;
  } finally { connecting = false; draw(); }
}

const remoteOption = document.createElement('option');
remoteOption.value = 'remote';
remoteOption.textContent = 'Someone far away';
byId('mode').append(remoteOption);
if (guest || room.hasSession()) {
  byId('mode').value = 'remote';
  byId('mode').disabled = true;
  if (room.hasSession()) void connect(false);
}
byId('restart').hidden = guest;
byId('invite').addEventListener('click', () => void connect(true));
byId('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(room.invite); message('Invitation copied.'); }
  catch { byId('invite-url').select(); message('Copy the selected link.'); }
});
byId('resume').addEventListener('click', () => void resumeGame());
byId('my-games').addEventListener('toggle', () => { if (byId('my-games').open) void refreshGames(); });
byId('switch-game').addEventListener('click', () => {
  reset();
  byId('my-games').open = true;
  void refreshGames();
});
byId('guest-join').addEventListener('submit', event => {
  event.preventDefault();
  if (!connecting) void connect(false, null, byId('guest-code').value);
});
byId('replace-link').addEventListener('click', () => void rotateInvite('replace'));
byId('rejoin-link').addEventListener('click', () => void rotateInvite('rejoin'));
byId('manual-move').addEventListener('click', () => {
  manualEntry = true;
  boardOpen = true;
  selected = autoCandidate = null;
  message('Tap the square the piece moved from, then the square it moved to.');
  draw();
});
byId('resync').addEventListener('click', () => {
  boardOpen = true;
  camera.reference = null;
  autoCandidate = selected = null;
  draw();
  void startingSnapshot();
});
byId('rename-game').addEventListener('click', () => {
  byId('rename-value').value = room.state?.title ?? gameName;
  byId('rename-form').hidden = false;
  draw();
  byId('rename-value').focus();
});
byId('rename-cancel').addEventListener('click', () => { byId('rename-form').hidden = true; draw(); });
byId('rename-form').addEventListener('submit', event => { event.preventDefault(); void renameGame(); });
for (const [button, action] of [['offer-takeback', 'offer'], ['accept-takeback', 'accept'],
  ['decline-takeback', 'decline'], ['cancel-takeback', 'cancel']]) {
  byId(button).addEventListener('click', () => void takeback(action));
}
byId('rematch').addEventListener('click', () => void openRematch());
byId('turn-alert').checked = alertsEnabled();
byId('turn-alert').addEventListener('change', () => void toggleTurnAlerts());
byId('retry-save').addEventListener('click', () => {
  if (!saveId) return;
  if (saves.cached(saveId)?.conflict) {
    const oldId = saveId;
    saveId = gameId();
    saves.copy(oldId, saveId, saveNotice);
  } else saves.retry(saveId, saveNotice);
});
window.addEventListener('online', () => {
  for (const saved of saves.cachedGames()) if (saved.pending) saves.retry(saved.code, saveNotice);
});
if (!guest) {
  for (const saved of saves.cachedGames()) if (saved.pending) saves.retry(saved.code, saveNotice);
}
byId('undo').addEventListener('click', undoMove);
byId('show-board').addEventListener('click', () => { boardOpen = !boardOpen; draw(); });
byId('why').addEventListener('click', () => void whyMove());
byId('history').addEventListener('click', event => {
  const move = event.target.closest('.history-move');
  if (move) browseHistory(Number(move.dataset.ply));
});
byId('history-start').addEventListener('click', () => browseHistory(0));
byId('history-previous').addEventListener('click', () => browseHistory(historyPly - 1));
byId('history-next').addEventListener('click', () => browseHistory(historyPly + 1));
byId('history-live').addEventListener('click', () => {
  const selectedMove = byId('history').querySelector('[aria-current="step"]');
  browseHistory(null);
  (selectedMove || byId('history-panel').querySelector('summary')).focus();
});
byId('history-panel').addEventListener('toggle', () => {
  if (!byId('history-panel').open && historyPly !== null) browseHistory(null);
});
byId('review').addEventListener('click', () => void openReview());
byId('review-prev').addEventListener('click', () => { review.index--; review.ply = 0; draw(); });
byId('review-next').addEventListener('click', () => { review.index++; review.ply = 0; draw(); });
byId('review-step').addEventListener('click', () => {
  const entry = review?.positions?.[review.index];
  if (!entry) return;
  const length = replayLine(entry).length;
  review.ply = review.ply >= length ? 0 : review.ply + 1;
  draw();
});
byId('review-close').addEventListener('click', () => {
  review = null;
  if (busy) engine.close();
  busy = false;
  draw();
});
window.setInterval(() => {
  if (!document.hidden && byId('auto').checked && calibration?.certain && useCamera) void scanMove(true);
}, 750);
draw();
