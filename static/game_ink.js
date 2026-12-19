"use strict";

// A frame is the current editable set of strokes. Replacing a frame also
// communicates undo, clear and recovery after missed packets.
const GameInk = (() => {
  const palette = [
    "#14294b",
    "#1664db",
    "#049d98",
    "#309341",
    "#f6bf23",
    "#f57926",
    "#df3652",
    "#8844d2",
    "#fffefb",
  ];
  const colors = ["Navy", "Blue", "Teal", "Green", "Yellow", "Orange", "Red", "Purple"];
  const sizes = [4, 9, 19];
  let watched, lastReplay;
  const gallery = new Map();
  const endpoint = (turn) => apiBase + "/ink?turn=" + encodeURIComponent(turn);

  function editor() {
    return `<div class="draw-panel studio">
      <div class="studio-caption"><strong>Draw It!</strong><span><b data-act-countdown></b>s</span>
      <button type="button" data-tool="expand">Full screen</button></div>
      <canvas id="draw-canvas" width="640" height="420" aria-label="Drawing canvas"></canvas>
      <div class="ink-tools">
        <div class="swatches">${colors.map((name, i) => `<button aria-label="${name}" data-color="${i}" style="--ink:${palette[i]}"></button>`).join("")}</div>
        <div class="brushes">${sizes.map((size, i) => `<button aria-label="${["Fine", "Medium", "Bold"][i]}" data-size="${i}" style="--tip:${size}px"></button>`).join("")}
        <button data-color="8">Eraser</button></div>
        <div class="edits"><button data-tool="undo">↶ Undo</button><button data-tool="redo">↷ Redo</button><button id="clear-drawing" data-tool="clear">Clear</button></div>
        <span id="draw-status" role="status">Connecting…</span>
        <button id="send-drawing" data-tool="send">Sync now</button>
      </div>
    </div>`;
  }

  function paint(canvas, lines, base, limit = Infinity) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = palette[8];
    ctx.fillRect(0, 0, 640, 420);
    if (base) ctx.drawImage(base, 0, 0, 640, 420);
    ctx.lineCap = ctx.lineJoin = "round";
    for (const line of lines) {
      if (limit <= 0) break;
      ctx.strokeStyle = palette[line[0]];
      ctx.lineWidth = sizes[line[1]];
      ctx.beginPath();
      ctx.moveTo(line[2], line[3]);
      ctx.lineTo(line[2] + 0.01, line[3]);
      for (let i = 4; i < line.length && i < 2 + limit * 2; i += 2) ctx.lineTo(line[i], line[i + 1]);
      ctx.stroke();
      limit -= line.length / 2 - 1;
    }
  }

  async function frame(turn, since = "") {
    const response = await fetch(endpoint(turn) + "&since=" + since, {
      cache: "no-store",
      signal: AbortSignal.timeout(1800),
    });
    if (response.status === 204) {
      if (since && !response.headers.get("X-Ink-Version")) throw new Error("Ink frame expired");
      return null;
    }
    if (response.status !== 200) throw new Error("Ink relay unavailable");
    return { version: response.headers.get("X-Ink-Version"), lines: await response.json() };
  }

  async function attach(canvas, session, state) {
    const panel = canvas.closest(".studio");
    const status = panel.querySelector("#draw-status");
    const turn = state.round.turn;
    const current = () => isCurrentDrawingCanvas(canvas, session);
    let lines = [],
      redo = [],
      base = null,
      color = 0,
      size = 1,
      pointer = null,
      pending = false,
      busy = false;
    const twist = state.party?.special;
    const cacheKey = "adventure-ink:" + code;
    let restored = false;
    if (state.party?.marks) {
      if (twist === "blind") canvas.classList.add("blind-ink");
      if (twist === "trio")
        panel.querySelectorAll("[data-color]").forEach((b) => {
          if (![0, 5, 6, 8].includes(+b.dataset.color)) b.remove();
        });
      if (twist === "line") panel.querySelector('[data-color="8"]').remove();
      const badge = panel.querySelector(".studio-caption strong");
      if (partyNames[twist]) badge.textContent = partyNames[twist][0];
      try {
        const draft = JSON.parse(sessionStorage.getItem(cacheKey));
        if (draft?.turn === turn && Array.isArray(draft.lines)) {
          lines = draft.lines;
          restored = true;
        }
      } catch {}
    }
    if (state.party?.festival && twist !== "line") {
      panel
        .querySelector(".ink-tools")
        .insertAdjacentHTML(
          "beforeend",
          '<div class="stamps"><button data-stamp="circle" aria-label="Circle stamp">○</button><button data-stamp="box" aria-label="Square stamp">□</button><button data-stamp="triangle" aria-label="Triangle stamp">△</button></div>',
        );
    }
    if (state.party?.journey) {
      panel
        .querySelector(".stamps")
        ?.insertAdjacentHTML(
          "beforeend",
          '<button data-stamp="star" aria-label="Star stamp">☆</button><button data-stamp="fish" aria-label="Fish stamp">♢</button><button data-stamp="boat" aria-label="Boat stamp">⛵</button>',
        );
      panel
        .querySelector(".studio-caption")
        .insertAdjacentHTML(
          "beforeend",
          '<button type="button" data-tool="tools" aria-expanded="true">Hide tools</button>',
        );
      if (twist === "mirror") canvas.classList.add("mirror-guide");
    }
    function stamp(shape, x = 320, y = 210) {
      const points =
        shape === "star"
          ? Array.from({ length: 11 }, (_, i) => [
              Math.round((i % 2 ? 30 : 70) * Math.sin((i * Math.PI) / 5)),
              Math.round(-(i % 2 ? 30 : 70) * Math.cos((i * Math.PI) / 5)),
            ])
          : shape === "fish"
            ? [
                [-70, 0],
                [-45, -24],
                [0, -28],
                [68, 30],
                [68, -30],
                [0, 28],
                [-45, 24],
                [-70, 0],
              ]
            : shape === "boat"
              ? [
                  [-75, 12],
                  [75, 12],
                  [45, 50],
                  [-45, 50],
                  [-75, 12],
                  [0, 12],
                  [0, -72],
                  [52, -2],
                  [0, -2],
                ]
              : shape === "circle"
                ? Array.from({ length: 41 }, (_, i) => [
                    Math.round(66 * Math.cos((i * Math.PI) / 20)),
                    Math.round(66 * Math.sin((i * Math.PI) / 20)),
                  ])
                : shape === "box"
                  ? [
                      [-60, -60],
                      [60, -60],
                      [60, 60],
                      [-60, 60],
                      [-60, -60],
                    ]
                  : [
                      [0, -75],
                      [75, 60],
                      [-75, 60],
                      [0, -75],
                    ];
      return [
        color === 8 ? 0 : color,
        size,
        ...points.flatMap(([dx, dy]) => [
          Math.max(0, Math.min(640, x + dx)),
          Math.max(0, Math.min(420, y + dy)),
        ]),
      ];
    }
    let shape = null;
    const saved = await frame(turn).catch(() => null);
    if (!current()) return;
    if (!restored && saved) lines = saved.lines;
    else if (!restored && state.round.drawing) {
      base = new Image();
      base.src = state.round.drawing;
      try {
        await base.decode();
      } catch {
        base = null;
      }
    }
    if (!current()) return;
    status.textContent = restored ? "Drawing restored" : "Ready to draw";
    function renderTools() {
      panel
        .querySelectorAll("[data-color],[data-size]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            b.hasAttribute("data-color") ? +b.dataset.color === color : +b.dataset.size === size,
          ),
        );
      panel.querySelector('[data-tool="undo"]').disabled = !lines.length;
      panel.querySelector('[data-tool="redo"]').disabled = !redo.length;
      paint(canvas, lines, base);
    }
    renderTools();
    async function publish() {
      if (busy || !pending || !current() || base) return;
      pending = false;
      busy = true;
      let delay = 32;
      try {
        await api(endpoint(turn), {
          method: "POST",
          body: JSON.stringify(lines),
          signal: AbortSignal.timeout(2000),
        });
        status.textContent = "Live";
      } catch (error) {
        pending = !error.status || error.status >= 500;
        delay = 800;
        status.textContent = "Using saved updates";
      } finally {
        setTimeout(() => {
          busy = false;
          if (pending) publish();
        }, delay);
      }
    }
    function saveDraft() {
      if (!state.party?.marks || base) return;
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ turn, lines }));
      } catch {}
    }
    if (!restored && !saved && !base && twist === "doodle") {
      lines.push(stamp(["circle", "box", "triangle"][state.round_index % 3], 220, 195));
      renderTools();
      changed();
    }
    if (restored) changed();
    function changed() {
      if (pointer === null) saveDraft();
      pending = true;
      publish();
      drawingDirty = true;
      if (!drawingAutosendTimer)
        drawingAutosendTimer = setTimeout(() => {
          drawingAutosendTimer = null;
          if (drawingDirty && current()) sendDrawing(canvas, true, session);
        }, 900);
    }
    function point(e) {
      const r = canvas.getBoundingClientRect();
      return [
        Math.round(Math.min(640, Math.max(0, ((e.clientX - r.left) * 640) / r.width))),
        Math.round(Math.min(420, Math.max(0, ((e.clientY - r.top) * 420) / r.height))),
      ];
    }
    canvas.onpointerdown = (e) => {
      if (pointer !== null || e.button !== 0) return;
      if (twist === "line" && lines.length) {
        status.textContent = "One line · Undo to restart";
        return;
      }
      if (lines.length >= 512) {
        status.textContent = "Stroke limit reached. Undo or clear.";
        return;
      }
      if (shape) {
        lines.push(stamp(shape, ...point(e)));
        redo = [];
        shape = null;
        panel.querySelectorAll("[data-stamp]").forEach((b) => b.removeAttribute("aria-pressed"));
        renderTools();
        changed();
        return;
      }
      pointer = e.pointerId;
      canvas.setPointerCapture(pointer);
      redo = [];
      lines.push([color, size, ...point(e)]);
      renderTools();
      changed();
    };
    canvas.onpointermove = (e) => {
      if (pointer !== e.pointerId) return;
      const line = lines.at(-1),
        [x, y] = point(e);
      if (line.length >= 20002 || Math.hypot(x - line.at(-2), y - line.at(-1)) < 1.5) return;
      line.push(x, y);
      paint(canvas, lines, base);
      changed();
    };
    canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onlostpointercapture =
        (e) => {
          if (pointer === e.pointerId) {
            pointer = null;
            saveDraft();
          }
        };
    panel.onclick = async (e) => {
      const button = e.target.closest("button");
      if (!button || pointer !== null) return;
      const d = button.dataset;
      if (d.tool === "tools") {
        const hide = panel.classList.toggle("canvas-only");
        button.textContent = hide ? "Tools" : "Hide tools";
        button.setAttribute("aria-expanded", String(!hide));
        return;
      }
      if (d.stamp) {
        shape = shape === d.stamp ? null : d.stamp;
        panel
          .querySelectorAll("[data-stamp]")
          .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.stamp === shape)));
        status.textContent = shape ? "Tap the canvas to place" : "Ready";
        return;
      }
      if (d.color !== undefined) color = +d.color;
      if (d.size !== undefined) size = +d.size;
      if (d.tool === "expand") {
        const expanded = panel.classList.toggle("expanded");
        button.textContent = expanded ? "Done" : "Full screen";
        try {
          if (expanded) {
            await panel.requestFullscreen();
            await screen.orientation.lock("landscape");
          } else if (document.fullscreenElement) await document.exitFullscreen();
        } catch {
          /* Mobile Safari uses the fixed, viewport-sized layout. */
        }
        return;
      }
      if (d.tool === "send") {
        sendDrawing(canvas, false, session);
        return;
      }
      if (d.tool === "undo" && lines.length) redo.push(lines.pop());
      if (d.tool === "redo" && redo.length) lines.push(redo.pop());
      if (d.tool === "clear") {
        if (!confirm("Clear this drawing and its undo history?")) return;
        lines = [];
        redo = [];
        base = null;
      }
      renderTools();
      if (d.tool) changed();
    };
    panel.onfullscreenchange = () => {
      if (!document.fullscreenElement) {
        panel.classList.remove("expanded");
        panel.querySelector('[data-tool="expand"]').textContent = "Full screen";
      }
    };
  }

  // Keep this tab's pictures across a controller refresh. A rematch starts a new album.
  let album;
  function restore(state) {
    if (!state.party?.festival) return;
    const id = state.party.album;
    if (!id) return;
    if (album === id) {
      // A retry replaces the previous attempt at this round.
      if (state.phase === "prepare") {
        for (const [turn, item] of gallery) {
          if (item.round === state.round_index + 1) gallery.delete(turn);
        }
      }
      return;
    }
    album = id;
    gallery.clear();
    try {
      const saved = JSON.parse(sessionStorage.getItem("night-gallery:" + code));
      if (saved?.id === album) {
        for (const [turn, item] of saved.pictures) {
          if (/^data:image\/png;base64,/.test(item.src) && Number.isInteger(item.round))
            gallery.set(turn, item);
        }
      } else sessionStorage.removeItem("night-gallery:" + code);
    } catch {}
  }
  function savePicture(state, turn, src, lines) {
    gallery.set(turn, { src, answer: state.round.answer, round: state.round_index + 1, lines });
    if (album) {
      try {
        sessionStorage.setItem("night-gallery:" + code, JSON.stringify({ id: album, pictures: [...gallery] }));
      } catch {}
    }
  }

  function watch(state) {
    const board = app.querySelector(".draw-display-panel");
    const turn = state.round?.turn;
    if (state.phase === "lobby" || (state.round_index === 0 && ["prepare", "round"].includes(state.phase))) {
      gallery.clear();
      galleryIndex = -1;
      gallerySlide = undefined;
    }
    if (
      state.party?.festival &&
      state.phase === "reveal" &&
      state.round?.mode === "draw" &&
      role === "player"
    ) {
      try {
        const draft = JSON.parse(sessionStorage.getItem("adventure-ink:" + code));
        if (draft?.turn === turn && draft.lines.length) {
          const local = Object.assign(document.createElement("canvas"), { width: 640, height: 420 });
          paint(local, draft.lines);
          savePicture(state, turn, local.toDataURL(), draft.lines);
        }
      } catch {}
    }
    if (!board || !turn) {
      watched = null;
      return;
    }
    if (watched?.turn !== turn) watched = { turn };
    const active = watched;
    const canvas = (active.canvas ||= Object.assign(document.createElement("canvas"), {
      width: 640,
      height: 420,
    }));
    canvas.setAttribute("aria-label", "Live drawing");
    if (active.version) board.replaceChildren(canvas);
    async function update() {
      if (!board.isConnected || watched !== active) return;
      let next;
      try {
        next = await frame(turn, active.version);
        active.offline = false;
      } catch {
        active.offline = true;
        active.version = null;
      }
      if (!board.isConnected || watched !== active) return;
      if (next) {
        Object.assign(active, next);
        board.replaceChildren(canvas);
        paint(canvas, next.lines);
      }
      if (state.phase === "round") {
        setTimeout(update, document.hidden || active.offline ? 800 : 75);
        return;
      }
      if (state.phase !== "reveal") return;
      const src = active.version ? canvas.toDataURL() : state.round.drawing;
      if (src && (active.lines?.length ?? 1)) {
        if (!state.party?.festival || !gallery.has(turn)) savePicture(state, turn, src, active.lines);
      }
      if (turn !== lastReplay) {
        lastReplay = turn;
        replay();
      }
    }
    update();
  }

  function replay(active = watched) {
    if (!active?.lines?.length || GameStage.quietMotion()) return;
    const { canvas, lines } = active;
    const total = lines.reduce((sum, line) => sum + line.length / 2 - 1, 0);
    const start = performance.now();
    active.animation = start;
    function step(now) {
      if (!canvas.isConnected || active.animation !== start) return;
      const fraction = GameStage.quietMotion() ? 1 : Math.min(1, (now - start) / 2200);
      paint(canvas, lines, null, Math.ceil(total * fraction));
      if (fraction < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function collage() {
    const sheet = document.createElement("canvas");
    const cols = Math.min(3, gallery.size);
    sheet.width = cols * 670;
    sheet.height = Math.ceil(gallery.size / cols) * 510 + 95;
    const ctx = sheet.getContext("2d");
    ctx.fillStyle = "#10264d";
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.fillStyle = "#ffdc74";
    ctx.font = "bold 36px system-ui";
    ctx.fillText("Faith Sparks · Family Game Night", 22, 60);
    app.querySelectorAll(".ink-gallery img").forEach((img, i) => {
      const x = (i % cols) * 670 + 15,
        y = Math.floor(i / cols) * 510 + 95;
      ctx.drawImage(img, x, y, 640, 420);
      ctx.font = "bold 24px system-ui";
      ctx.fillStyle = "white";
      ctx.fillText(img.nextElementSibling.textContent, x, y + 462, 638);
    });
    const link = document.createElement("a");
    link.href = sheet.toDataURL();
    link.download = "family-game-night.png";
    link.click();
  }

  let galleryIndex = -1,
    gallerySlide;
  function present(page, favorites, slide) {
    const details = app.querySelector(".ink-gallery");
    if (!details) {
      app
        .querySelector(".display-final")
        ?.insertAdjacentHTML("beforeend", "<p>No drawings saved in this TV tab.</p>");
      return;
    }
    if (page === "gallery") {
      details.open = true;
      if (gallerySlide !== slide) {
        galleryIndex = (galleryIndex + 1) % gallery.size;
        gallerySlide = slide;
      }
      const figures = details.querySelectorAll("figure");
      figures.forEach((figure, index) => figure.classList.toggle("gallery-focus", index === galleryIndex));
      figures[galleryIndex]?.scrollIntoView({ block: "center" });
      return;
    }
    const winners = [...gallery.values()].filter((g) => favorites.includes(String(g.round)));
    if (!winners.length) return;
    app.innerHTML =
      '<section class="display-stage masterpiece"><h1>Masterpiece of the Night</h1><div></div></section>';
    for (const item of winners) {
      const fig = document.createElement("figure");
      fig.innerHTML = `<figcaption>${escapeHTML(item.answer)}</figcaption>`;
      const canvas = Object.assign(document.createElement("canvas"), { width: 640, height: 420 });
      if (item.lines) {
        fig.prepend(canvas);
        paint(canvas, item.lines);
      } else {
        const img = new Image();
        img.src = item.src;
        fig.prepend(img);
      }
      app.querySelector(".masterpiece div").append(fig);
      replay({ canvas, lines: item.lines });
    }
  }

  function showGallery() {
    if (!gallery.size) return;
    const details = document.createElement("details");
    details.className = "ink-gallery";
    details.innerHTML = `<summary>Tonight’s drawings · ${gallery.size}</summary><button class="bee-button secondary">Download collage</button><div>${Array.from(
      gallery.values(),
      (item) =>
        `<figure><img src="${escapeHTML(item.src)}" alt=""><figcaption>#${item.round} · ${escapeHTML(item.answer)}</figcaption></figure>`,
    ).join("")}</div>`;
    details.querySelector("button").onclick = collage;
    app.querySelector(".display-final,.finished-stage")?.append(details);
  }
  return {
    restore,
    pictures: () => Array.from(gallery.values()),
    editor,
    attach,
    watch,
    showGallery,
    replay,
    present,
    live: () => Boolean(watched?.version),
  };
})();
