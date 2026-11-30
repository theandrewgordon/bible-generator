const FILES = 'abcdefgh';
const GRID = 8;
const SAMPLES = 8;
const CHANNELS = 3;

export function squareIndex(square) {
  return (GRID - Number(square[1])) * GRID + FILES.indexOf(square[0]);
}

// Map the unit board square to the four camera points in a8, h8, h1, a1 order.
export function boardProjection(corners) {
  if (corners.length !== 4) throw new Error('Mark all four board corners.');
  const [a, b, c, d] = corners;
  const turns = corners.map((point, i) => {
    const next = corners[(i + 1) % 4];
    const last = corners[(i + 2) % 4];
    return (next.x - point.x) * (last.y - next.y) - (next.y - point.y) * (last.x - next.x);
  });
  if (turns.every(turn => turn < -0.015)) {
    throw new Error('The corners were marked in reverse order. Start with Black’s light corner, then tap clockwise around the playing grid.');
  }
  if (!turns.every(turn => turn > 0.015)) {
    throw new Error('Start again at Black’s light corner and tap clockwise. Move closer if the board looks small in the preview.');
  }
  const dx = a.x - b.x + c.x - d.x;
  const dy = a.y - b.y + c.y - d.y;
  const ux = b.x - c.x;
  const uy = b.y - c.y;
  const vx = d.x - c.x;
  const vy = d.y - c.y;
  const determinant = ux * vy - uy * vx;
  const g = (dx * vy - dy * vx) / determinant;
  const h = (ux * dy - uy * dx) / determinant;
  return (u, v) => {
    const w = 1 + g * u + h * v;
    return {
      x: (a.x + (b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v) / w,
      y: (a.y + (b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v) / w,
    };
  };
}

export function sampleBoard({data, width, height}, project) {
  return Array.from({length: GRID * GRID}, (_, index) => {
    const row = Math.floor(index / GRID);
    const col = index % GRID;
    const samples = new Float32Array(SAMPLES * SAMPLES * CHANNELS);
    for (let y = 0; y < SAMPLES; y++) {
      for (let x = 0; x < SAMPLES; x++) {
        const point = project((col + 0.15 + 0.7 * (x + 0.5) / SAMPLES) / GRID,
          (row + 0.15 + 0.7 * (y + 0.5) / SAMPLES) / GRID);
        const px = Math.max(1, Math.min(width - 2, Math.round(point.x * (width - 1))));
        const py = Math.max(1, Math.min(height - 2, Math.round(point.y * (height - 1))));
        const offset = (y * SAMPLES + x) * CHANNELS;
        for (let channel = 0; channel < CHANNELS; channel++) {
          const center = (py * width + px) * 4 + channel;
          samples[offset + channel] = (data[center] * 2 + data[center - 4] + data[center + 4] +
            data[center - width * 4] + data[center + width * 4]) / 6;
        }
      }
    }
    return samples;
  });
}

const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;

export function boardChanges(before, after) {
  const lighting = Array.from({length: CHANNELS}, (_, channel) =>
    median(after.map((square, index) => {
      let sum = 0;
      for (let i = channel; i < square.length; i += CHANNELS) sum += square[i] - before[index][i];
      return sum / (square.length / CHANNELS);
    })),
  );
  return after.map((square, index) =>
    mean(square.map((value, i) => Math.abs(value - before[index][i] - lighting[i % CHANNELS]))),
  );
}

function expectedChanges(move) {
  const changed = [squareIndex(move.from), squareIndex(move.to)];
  if (move.flags.includes('e')) changed.push(squareIndex(move.to[0] + move.from[1]));
  if (move.flags.includes('k')) {
    changed.push(squareIndex('h' + move.from[1]), squareIndex('f' + move.from[1]));
  }
  if (move.flags.includes('q')) {
    changed.push(squareIndex('a' + move.from[1]), squareIndex('d' + move.from[1]));
  }
  return changed;
}

export function readMove(before, after, legalMoves) {
  const changes = boardChanges(before, after);
  const background = median(changes);
  const threshold = Math.max(5, background * 3 + 2);
  if (background > 9 || changes.filter(change => change >= threshold).length > 6) {
    return {status: 'disturbed'};
  }
  if (changes.every(change => change < threshold)) return {status: 'unchanged'};

  const matches = legalMoves.flatMap(move => {
    const expected = expectedChanges(move);
    if (expected.some(index => changes[index] < threshold)) return [];
    const unexpected = changes.filter((_, index) => !expected.includes(index));
    const strongestOutside = Math.max(...unexpected);
    const weakestInside = Math.min(...expected.map(index => changes[index]));
    if (strongestOutside >= threshold && weakestInside < strongestOutside * 1.8) return [];
    return [move];
  });
  if (!matches.length) return {status: 'unclear'};
  if (matches.some(move => move.from !== matches[0].from || move.to !== matches[0].to)) {
    return {status: 'unclear'};
  }
  return {status: 'match', moves: matches};
}

export function validateStartingScan(snapshot) {
  // Check that each starting side is distinguishable from the empty middle
  // squares of the same color. Piece identities come from the starting layout.
  const parity = index => (Math.floor(index / GRID) + index % GRID) % 2;
  const empty = [0, 1].map(color => snapshot.filter((_, index) =>
    index >= 16 && index < 48 && parity(index) === color));
  const backgrounds = empty.map(squares =>
    squares[0].map((_, sample) => median(squares.map(square => square[sample]))));
  const contrast = snapshot.map((square, index) =>
    mean(square.map((value, i) => Math.abs(value - backgrounds[parity(index)][i]))));
  const noise = median(contrast.slice(16, 48));
  const threshold = Math.max(4, noise * 1.7 + 2);
  return median(contrast.slice(0, 16)) >= threshold && median(contrast.slice(48)) >= threshold;
}

// Compare like-colored squares so the checkerboard itself cannot make one side
// look lighter. Only flag a reversal when both square colors agree.
export function startingSidesReversed(snapshot) {
  const brightness = snapshot.map(square => {
    const center = [];
    for (let row = 2; row < 6; row++) {
      for (let col = 2; col < 6; col++) {
        const i = (row * SAMPLES + col) * CHANNELS;
        center.push(0.2126 * square[i] + 0.7152 * square[i + 1] + 0.0722 * square[i + 2]);
      }
    }
    return median(center);
  });
  const side = (start, end, color) => median(brightness.filter((_, index) =>
    index >= start && index < end && parityOf(index) === color));
  const blackLight = side(0, 16, 0);
  const whiteLight = side(48, 64, 0);
  const blackDark = side(0, 16, 1);
  const whiteDark = side(48, 64, 1);
  return blackLight - whiteLight >= 24 && blackDark - whiteDark >= 24 &&
    blackDark - side(16, 48, 1) >= 18 && side(16, 48, 0) - whiteLight >= 18;
}

const squareName = index => FILES[index % GRID] + (GRID - Math.floor(index / GRID));
const parityOf = index => (Math.floor(index / GRID) + index % GRID) % 2;
const distance = (first, second) => mean(first.map((value, i) => Math.abs(value - second[i])));

export function inspectPosition(snapshot, pieces) {
  const empty = [0, 1].map(color => snapshot.filter((_, index) => !pieces[index] && parityOf(index) === color));
  if (empty.some(squares => squares.length < 4)) return {certain: false, suspects: []};
  const backgrounds = empty.map(squares =>
    squares[0].map((_, sample) => median(squares.map(square => square[sample]))));
  const contrast = snapshot.map((square, index) => distance(square, backgrounds[parityOf(index)]));
  const noise = median(contrast.filter((_, index) => !pieces[index]));
  const limit = Math.max(4, noise * 2.2 + 2);
  const suspects = contrast.flatMap((value, index) =>
    (pieces[index] ? value < limit : value > limit * 2.4) ? [squareName(index)] : []);
  return {certain: noise < 8 && !suspects.length, suspects, backgrounds, limit};
}

export function canAcceptMove(before, after, move, reference) {
  // Captures, castling, and promotions need an explicit check.
  if (!reference?.certain || /[ceqkp]/.test(move.flags)) return false;
  const changed = expectedChanges(move);
  const changes = boardChanges(before, after);
  const limit = Math.max(6, median(changes) * 4 + 3);
  if (changes.some((value, index) => changed.includes(index) ? value < limit : value >= limit)) return false;
  const distanceFromEmpty = (frame, square) => {
    const index = squareIndex(square);
    return distance(frame[index], reference.backgrounds[parityOf(index)]);
  };
  const emptyLimit = reference.limit;
  return distanceFromEmpty(before, move.from) > emptyLimit * 1.5 &&
    distanceFromEmpty(before, move.to) <= emptyLimit &&
    distanceFromEmpty(after, move.from) <= emptyLimit &&
    distanceFromEmpty(after, move.to) > emptyLimit * 1.5;
}
