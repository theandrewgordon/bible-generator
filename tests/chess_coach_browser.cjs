const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {join} = require('node:path');
const {chromium} = require(process.env.CHESS_COACH_PLAYWRIGHT || '../frontend/node_modules/playwright');

function startFixture(server) {
  return new Promise((resolve, reject) => {
    let output = '';
    let errors = '';
    const timer = setTimeout(() => reject(new Error('Labs fixture startup timed out. ' + errors)), 20000);
    server.stderr.on('data', chunk => { errors += chunk; });
    server.stdout.on('data', chunk => {
      output += chunk;
      const result = output.match(/SCROLL_QUEST_URL=(http:\/\/127\.0\.0\.1:\d+)/);
      if (result) {
        clearTimeout(timer);
        resolve(result[1]);
      }
    });
    server.once('exit', code => {
      clearTimeout(timer);
      reject(new Error('Labs fixture exited ' + code + '. ' + errors));
    });
    server.once('error', error => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

(async () => {
  const server = spawn(process.env.BROWSER_TEST_PYTHON || 'python3', [join(__dirname, 'scroll_quest_server.py')],
    {env: {...process.env, CHESS_BROWSER_TEST: '1', AI_DISABLED: '1'}});
  let browser;
  try {
    const base = await startFixture(server);
    browser = await chromium.launch();
    const page = await browser.newPage({viewport: {width: 390, height: 850}, isMobile: true, hasTouch: true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const spoken = [];
    await page.route('**/labs/chess-coach/voice', route => {
      spoken.push(route.request().postDataJSON());
      return route.fulfill({status: 503});
    });
    await page.route('**/*', route => route.request().url().startsWith(base) ? route.fallback() : route.abort());
    await page.addInitScript(() => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 480;
      const context = canvas.getContext('2d');
      const pieces = new Map();
      for (const file of 'abcdefgh') {
        for (const rank of '1278') pieces.set(file + rank, rank < 3 ? 'w' : 'b');
      }
      function paint() {
        context.fillStyle = '#272522';
        context.fillRect(0, 0, 480, 480);
        for (let i = 0; i < 64; i++) {
          const row = i >> 3, col = i % 8;
          const x = col * 50 + 40, y = row * 50 + 40;
          context.fillStyle = (row + col) % 2 ? '#965c31' : '#efce90';
          context.fillRect(x, y, 50, 50);
          const piece = pieces.get('abcdefgh'[col] + (8 - row));
          if (piece) {
            context.fillStyle = piece === 'w' ? '#5dd1e7' : '#62224e';
            context.beginPath();
            context.arc(x + 25, y + 25, 15, 0, 2 * Math.PI);
            context.fill();
          }
        }
      }
      window.movePiece = (from, to) => {
        pieces.set(to, pieces.get(from));
        pieces.delete(from);
        paint();
      };
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {value: async () => {
        if (window.denyCamera) throw new DOMException('Camera declined', 'NotAllowedError');
        paint();
        const stream = canvas.captureStream(24);
        const track = stream.getVideoTracks()[0];
        const interval = setInterval(paint, 60);
        const stop = track.stop.bind(track);
        track.stop = () => { clearInterval(interval); stop(); };
        return stream;
      }});
    });
    const waitStatus = text => page.waitForFunction(expected => document.querySelector('#status').textContent.includes(expected), text);
    const tapSquare = square => page.locator('[data-square="' + square + '"]').click();
    const pieces = () => page.locator('.piece').count();
    await page.goto(base + '/labs');
    await page.getByRole('region', {name: 'Experiments'}).getByRole('link', {name: /Chess Coach/}).click();
    assert.equal(await page.getByRole('heading', {name: 'Chess Coach'}).count(), 1);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.evaluate(() => { window.denyCamera = true; });
    await page.getByRole('button', {name: 'Use my board'}).click();
    await waitStatus('Camera permission was declined');
    await page.evaluate(() => { window.denyCamera = false; });
    assert.equal(await pieces(), 32);
    await page.getByRole('button', {name: 'Use my board'}).click();
    await waitStatus('Tap the a8');
    const video = page.locator('#camera');
    await page.waitForFunction(() => document.querySelector('video').videoWidth === 480);
    const box = await video.boundingBox();
    for (const [x, y] of [[440, 440], [40, 440], [40, 40], [440, 40]]) {
      await video.click({position: {x: box.width * x / 480, y: box.height * y / 480}});
    }
    await page.getByRole('button', {name: 'Scan starting setup'}).click();
    await waitStatus('White and Black look reversed');
    assert.equal(await page.getByRole('button', {name: 'Read move'}).isVisible(), false);
    await page.getByRole('button', {name: 'Swap White and Black'}).click();
    await page.evaluate(() => window.movePiece('b8', 'b6'));
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.getByRole('button', {name: 'Scan starting setup'}).click();
      await waitStatus('Check b8');
      assert.equal(await page.getByRole('button', {name: 'Read move'}).isVisible(), false);
      assert.equal(await page.getByRole('button', {name: 'Use manual checks'}).isVisible(), true);
    }
    await page.evaluate(() => window.movePiece('b6', 'b8'));
    await page.getByRole('button', {name: 'Scan starting setup'}).click();
    await waitStatus('White to move.');
    await page.getByRole('button', {name: 'Read move'}).click();
    await waitStatus('No move found.');
    assert.equal(await page.locator('#history .history-move').count(), 0);
    await page.evaluate(() => window.movePiece('e2', 'e4'));
    await page.getByRole('button', {name: 'Read move'}).click();
    await page.waitForFunction(() => document.querySelector('#proposal').textContent.includes('e2 to e4'));
    assert.equal(await page.locator('.square.suggested').count(), 2);
    assert.equal(await page.locator('.square.marked').count(), 0);
    assert.match(await page.locator('[data-square="e2"]').getAttribute('aria-label'), /White.*proposed start/);
    assert.match(await page.locator('[data-square="e4"]').getAttribute('aria-label'), /^e4, proposed destination/);
    assert.equal(await page.locator('#history .history-move').count(), 0);
    await page.getByRole('button', {name: 'Confirm', exact: true}).click();
    await waitStatus('then check placement');
    assert.equal(await page.locator('.square.suggested').count(), 0);
    assert.match(await page.locator('[data-square="e4"]').getAttribute('aria-label'), /White/);
    const [from, to] = (await page.locator('#status').innerText()).match(/[a-h][1-8]/g);
    assert.match(await page.locator('[data-square="' + to + '"]').getAttribute('aria-label'), /Black/);
    await page.getByRole('button', {name: 'Check placement'}).click();
    await waitStatus('No move found.');
    assert.equal(await page.locator('#history .history-move').count(), 2);
    assert.deepEqual(spoken.map(({from, to}) => [from, to]), [[from, to]]);
    await page.evaluate(([origin, destination]) => window.movePiece(origin, destination), [from, to]);
    await page.getByRole('button', {name: 'Check placement'}).click();
    await page.getByRole('button', {name: 'Confirm', exact: true}).click();
    await waitStatus('White to move.');
    assert.equal(await page.locator('#history .history-move').count(), 2);
    assert.equal(await page.locator('#board-panel').isVisible(), false);
    await page.getByRole('button', {name: 'Enter move'}).click();
    assert.equal(await page.locator('#move-arrow').isVisible(), true);
    await page.evaluate(() => window.movePiece('g1', 'f3'));
    await tapSquare('g1');
    await tapSquare('f3');
    await page.getByRole('button', {name: 'Confirm', exact: true}).click();
    await page.getByRole('button', {name: 'Match this position'}).click();
    await waitStatus('then check placement');
    assert.equal(await page.locator('#history .history-move').count(), 4);
    await page.getByRole('button', {name: 'New game'}).click();
    await page.locator('#mode').selectOption('local');
    await page.getByRole('button', {name: 'Play on screen'}).click();
    await tapSquare('d2');
    await tapSquare('d4');
    await waitStatus('Black to move.');
    await page.getByText('Move history', {exact: true}).click();
    const table = page.getByRole('table', {name: 'Moves by turn'});
    assert.deepEqual(await table.getByRole('columnheader').allTextContents(), ['Move', 'White', 'Black']);
    await table.getByRole('button', {name: 'Move 1, White, d4'}).click();
    assert.match(await page.locator('#history-position').innerText(), /Reviewing 1\. d4/);
    await page.getByRole('button', {name: 'Previous', exact: true}).click();
    assert.equal(await page.locator('[data-square="d2"] .piece').count(), 1);
    await tapSquare('e2');
    await tapSquare('e4');
    assert.equal(await table.locator('.history-move').count(), 1);
    await page.getByRole('button', {name: 'Next', exact: true}).click();
    assert.equal(await page.locator('[data-square="d4"] .piece').count(), 1);
    await page.getByRole('button', {name: 'Back to live board'}).click();
    await waitStatus('Black to move.');
    const squares = await page.locator('.square').evaluateAll(cells =>
      cells.map(cell => [cell.offsetWidth, cell.offsetHeight]));
    const dimensions = squares.flat();
    assert(Math.max(...dimensions) - Math.min(...dimensions) <= 1, 'ranks and files stay square after pawns move');
    assert(await page.getByRole('heading', {name: 'Chess coaching'}).isVisible());
    await page.getByRole('button', {name: 'Hint', exact: true}).click();
    await page.getByRole('button', {name: 'Another hint'}).click();
    assert.match(await page.locator('#hint-text').innerText(), /Start with the .* on [a-h][1-8]/);
    assert.equal(await page.locator('#hint-progress').innerText(), 'Clue 2 of 2');
    assert.equal(await page.locator('.square.hint-source').count(), 1);
    await page.getByRole('button', {name: 'Show move'}).click();
    assert.match(await page.locator('#hint-text').innerText(), /^Black .* [a-h][1-8] to [a-h][1-8]/);
    await page.getByRole('button', {name: 'Why?'}).click();
    await page.waitForFunction(() => document.querySelector('#hint-text').textContent.split('.').length >= 3);
    await page.reload();
    await page.getByRole('button', {name: 'Resume game'}).click();
    await waitStatus('Black to move.');
    await page.getByRole('button', {name: 'Undo'}).click();
    await waitStatus('White to move.');
    assert.equal(await page.locator('#history .history-move').count(), 0);
    for (const [origin, destination] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) {
      await tapSquare(origin);
      await tapSquare(destination);
    }
    await waitStatus('Black wins by checkmate.');
    await page.getByText('Move history', {exact: true}).click();
    assert.deepEqual(await table.getByRole('rowheader').allTextContents(), ['1', '2']);
    await table.getByRole('button', {name: 'Move 1, Black, e5'}).click();
    assert.match(await page.locator('#history-position').innerText(), /Reviewing 1… e5/);
    assert.equal(await page.locator('[data-square="d8"] .piece').count(), 1);
    await page.getByRole('button', {name: 'Back to live board'}).click();
    assert.equal(await page.locator('[data-square="h4"] .piece').count(), 1);
    await page.getByRole('button', {name: 'Review game'}).click();
    await page.waitForFunction(() => document.querySelector('#review-text').textContent.includes('Played'), null, {timeout: 25000});
    await page.getByRole('button', {name: 'Play next move'}).click();
    assert.match(await page.locator('#review-text').textContent(), /Replay:/);
    await page.getByRole('button', {name: 'Back to game'}).click();

    await page.getByRole('button', {name: 'New game'}).click();
    await page.locator('#mode').selectOption('remote');
    await page.getByRole('button', {name: 'Invite someone'}).click();
    await page.locator('#invite-url').waitFor({state: 'visible'});
    const invitation = await page.locator('#invite-url').inputValue();
    await page.getByRole('button', {name: 'Use my board'}).click();
    await waitStatus('Tap the a8');
    const remoteBox = await video.boundingBox();
    for (const [x, y] of [[40, 40], [440, 40], [440, 440], [40, 440]]) {
      await video.click({position: {x: remoteBox.width * x / 480, y: remoteBox.height * y / 480}});
    }
    await page.getByRole('button', {name: 'Scan starting setup'}).click();
    await waitStatus('Waiting for your guest');
    const guestContext = await browser.newContext();
    const guest = await guestContext.newPage();
    guest.on('pageerror', error => errors.push(error.message));
    await guest.context().addCookies([{name: 'sq_test_account', value: 'signed-out', url: base}]);
    await guest.goto(invitation);
    await guest.getByRole('button', {name: 'Play on screen'}).click();
    await waitStatus('White to move.');
    await page.locator('#auto').check();
    await page.evaluate(() => window.movePiece('e2', 'e4'));
    await guest.waitForFunction(() => document.querySelector('#history .history-move')?.textContent === 'e4');
    await guest.locator('[data-square="e7"]').click();
    await guest.locator('[data-square="e5"]').click();
    await waitStatus('then check placement');
    await page.evaluate(() => window.movePiece('e7', 'e5'));
    await waitStatus('White to move.');
    assert.equal(await page.locator('#history .history-move').count(), 2);
    await guest.reload();
    await guest.getByRole('button', {name: 'Play on screen'}).click();
    assert.deepEqual(await guest.locator('#history .history-move').allTextContents(), ['e4', 'e5']);

    const rejoinPage = guest.url();
    await guest.close();
    const returningGuest = await guestContext.newPage();
    await returningGuest.goto(rejoinPage);
    await returningGuest.getByRole('button', {name: 'Play on screen'}).click();
    assert.deepEqual(await returningGuest.locator('#history .history-move').allTextContents(), ['e4', 'e5']);

    const anotherDevice = await browser.newPage();
    await anotherDevice.goto(base + '/labs/chess-coach');
    await anotherDevice.locator('#my-games summary').click();
    await anotherDevice.getByRole('button', {name: /Online game · White/}).click();
    await anotherDevice.getByRole('button', {name: 'Play on screen'}).click();
    assert.deepEqual(await anotherDevice.locator('#history .history-move').allTextContents(), ['e4', 'e5']);
    await anotherDevice.getByRole('button', {name: 'Create guest rejoin link'}).click();
    const recoveryURL = anotherDevice.locator('#invite-url');
    await recoveryURL.waitFor({state: 'visible'});
    const replacementDevice = await browser.newPage();
    await replacementDevice.context().addCookies([{name: 'sq_test_account', value: 'signed-out', url: base}]);
    await replacementDevice.goto(await recoveryURL.inputValue());
    await replacementDevice.getByRole('button', {name: 'Play on screen'}).click();
    assert.deepEqual(await replacementDevice.locator('#history .history-move').allTextContents(), ['e4', 'e5']);

    await anotherDevice.getByRole('button', {name: 'New game', exact: true}).click();
    await anotherDevice.locator('#mode').selectOption('local');
    await anotherDevice.getByRole('button', {name: 'Play on screen'}).click();
    await anotherDevice.locator('[data-square="d2"]').click();
    await anotherDevice.locator('[data-square="d4"]').click();
    await anotherDevice.getByText('Saved to My games.', {exact: true}).waitFor();
    await anotherDevice.getByRole('button', {name: 'My games', exact: true}).click();
    await anotherDevice.getByRole('button', {name: /Online game · White/}).click();
    await anotherDevice.getByRole('button', {name: 'Play on screen'}).click();
    assert.deepEqual(await anotherDevice.locator('#history .history-move').allTextContents(), ['e4', 'e5']);
    await anotherDevice.getByRole('button', {name: 'New game', exact: true}).click();
    await anotherDevice.locator('#mode').selectOption('remote');
    await anotherDevice.getByRole('button', {name: 'Invite someone'}).click();
    const joinCode = anotherDevice.locator('#invite-code-value');
    await joinCode.waitFor({state: 'visible'});
    await replacementDevice.getByRole('link', {name: 'Join another game'}).click();
    await replacementDevice.getByLabel('Invite code').fill(await joinCode.innerText());
    await replacementDevice.getByRole('button', {name: 'Join game', exact: true}).click();
    await replacementDevice.getByRole('button', {name: 'Play on screen'}).click();
    assert.equal(await replacementDevice.locator('#history .history-move').count(), 0);
    await anotherDevice.getByRole('button', {name: 'Play on screen'}).click();
    await anotherDevice.getByRole('button', {name: 'Rename game'}).click();
    await anotherDevice.locator('#rename-value').fill('Grandma');
    await anotherDevice.getByRole('button', {name: 'Save name'}).click();
    await replacementDevice.getByRole('heading', {name: 'Grandma'}).waitFor();
    assert.match(await anotherDevice.title(), /Your turn/);
    const moveOn = async (target, from, to, count) => {
      await target.locator('[data-square="' + from + '"]').click();
      await target.locator('[data-square="' + to + '"]').click();
      await target.waitForFunction(expected => document.querySelectorAll('#history .history-move').length === expected, count);
    };
    await moveOn(anotherDevice, 'f2', 'f3', 1);
    await replacementDevice.waitForFunction(() => document.title.includes('Your turn'));
    await anotherDevice.getByRole('button', {name: 'Request takeback'}).click();
    await replacementDevice.getByRole('button', {name: 'Accept takeback'}).click();
    await anotherDevice.waitForFunction(() => document.querySelectorAll('#history .history-move').length === 0);
    await moveOn(anotherDevice, 'f2', 'f3', 1);
    await replacementDevice.waitForFunction(() => document.title.includes('Your turn'));
    await anotherDevice.evaluate(() => {
      window.chessTestAlerts = [];
      window.chessTestHidden = false;
      Object.defineProperty(document, 'hidden', {configurable: true, get: () => window.chessTestHidden});
      Object.defineProperty(window, 'Notification', {configurable: true, value: {
        permission: 'granted', requestPermission: async () => 'granted',
      }});
      navigator.serviceWorker.register = async () => ({});
      navigator.serviceWorker.getRegistration = async () => ({
        active: true, showNotification: async (title, options) => window.chessTestAlerts.push(options.body),
      });
    });
    await anotherDevice.getByLabel('Turn alerts').check();
    await anotherDevice.getByText('Turn alerts are on while this game tab is open.').waitFor();
    await anotherDevice.evaluate(() => { window.chessTestHidden = true; });
    await moveOn(replacementDevice, 'e7', 'e5', 2);
    await anotherDevice.waitForFunction(() => document.title.includes('Your turn'));
    await anotherDevice.waitForFunction(() => window.chessTestAlerts.length === 1);
    await anotherDevice.evaluate(() => { window.chessTestHidden = false; });
    await moveOn(anotherDevice, 'g2', 'g4', 3);
    await replacementDevice.waitForFunction(() => document.title.includes('Your turn'));
    await moveOn(replacementDevice, 'd8', 'h4', 4);
    await anotherDevice.getByRole('button', {name: 'Rematch · swap colors'}).click();
    await replacementDevice.getByRole('button', {name: 'Open rematch'}).click();
    await anotherDevice.waitForFunction(() => document.querySelectorAll('#history .history-move').length === 0);
    await replacementDevice.waitForFunction(() => document.title.includes('Your turn'));
    assert.equal(await replacementDevice.locator('#board .square').first().getAttribute('data-square'), 'a8');
    assert.equal(await anotherDevice.locator('#board .square').first().getAttribute('data-square'), 'h1');
    assert.deepEqual(errors, []);
    console.log('Chromium mobile viewport: custom-set setup, camera move, Stockfish reply, mirrored placement, manual resync, local play, and hint passed.');
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
