"use strict";
const FamilyLive = (() => {
  const esc = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const drawing = "telephone duet blind fade flip prank five mystery finish portrait".split(" ");
  const colors = ["#192554", "#ed3961", "#1565cf", "#009774", "#ef8600", "#8242de"];
  let screen = "",
    previous = null,
    last = "",
    timer,
    audio,
    voice = false,
    music = false,
    local = {},
    serial = Promise.resolve();
  const el = (parent, tag, text, cls = "") => {
    const a = document.createElement(tag);
    a.className = cls;
    a.textContent = text;
    parent.append(a);
    return a;
  };
  const btn = (parent, label, fn, cls = "") => {
    const a = el(parent, "button", label, cls);
    a.type = "button";
    a.onclick = fn;
    return a;
  };
  const avatar = (a) => '<img alt="" src="/static/adventure/' + esc(a) + '.svg">';
  function chime(notes) {
    if (!music || !window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume();
    notes.forEach((n, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.105;
      o.frequency.value = n;
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  }
  function speak(t) {
    if (voice && window.speechSynthesis) {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(t));
    }
  }
  function paint(canvas, lines) {
    const g = canvas.getContext("2d");
    g.clearRect(0, 0, 600, 390);
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = 7;
    for (const [c, ...pts] of lines) {
      g.strokeStyle = colors[c];
      g.beginPath();
      g.moveTo(pts[0], pts[1]);
      g.lineTo(pts[0] + 0.1, pts[1]);
      for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
      g.stroke();
    }
  }
  function picture(box, json, kind = "") {
    const c = el(box, "canvas", "", "live-paper " + kind);
    c.width = 600;
    c.height = 390;
    c.setAttribute("aria-label", "Family sketch");
    paint(c, JSON.parse(json || "[]"));
    return c;
  }
  function sketch(box, d, save, submit) {
    let pen = 0,
      pointer = null,
      lines = (local.lines ??= JSON.parse(d.art || "[]"));
    const c = picture(box, JSON.stringify(lines), d.kind),
      tools = el(box, "div", "", "live-tools");
    const hint = el(box, "small", "");
    const sync = () => {
      paint(c, lines);
      hint.textContent =
        d.kind === "five"
          ? Math.max(0, 5 - lines.length) + " strokes left"
          : JSON.stringify(lines).length > 4600
            ? "Sketch full · undo to continue"
            : "";
      if (save) save(lines.length ? JSON.stringify(lines) : "");
    };
    colors.forEach((color, i) => {
      const b = btn(
        tools,
        "",
        () => {
          pen = i;
          tools.querySelectorAll("button").forEach((a) => a.classList.remove("chosen"));
          b.classList.add("chosen");
        },
        "ink-dot" + (!i ? " chosen" : ""),
      );
      b.style.background = color;
      b.setAttribute("aria-label", ["Midnight", "Red", "Blue", "Green", "Orange", "Purple"][i]);
    });
    btn(tools, "↶ Undo", () => {
      lines.pop();
      sync();
    });
    function point(e) {
      const r = c.getBoundingClientRect(),
        flip = d.kind === "flip" && getComputedStyle(c).transform !== "none";
      let x = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 600),
        y = Math.round(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * 390);
      return flip ? [600 - x, 390 - y] : [x, y];
    }
    c.onpointerdown = (e) => {
      if (
        pointer !== null ||
        lines.length >= (d.kind === "five" ? 5 : 60) ||
        JSON.stringify(lines).length > 4850
      )
        return;
      pointer = e.pointerId;
      c.setPointerCapture(pointer);
      lines.push([pen, ...point(e)]);
      paint(c, lines);
    };
    c.onpointermove = (e) => {
      if (e.pointerId !== pointer) return;
      const a = lines.at(-1),
        [x, y] = point(e);
      if (
        a.length < 800 &&
        Math.hypot(a.at(-2) - x, a.at(-1) - y) > 4 &&
        JSON.stringify(lines).length < 4880
      ) {
        a.push(x, y);
        paint(c, lines);
      }
    };
    c.onpointerup =
      c.onpointercancel =
      c.onlostpointercapture =
        (e) => {
          if (e.pointerId !== pointer) return;
          pointer = null;
          sync();
          if (d.kind === "fade") {
            const stroke = lines.at(-1);
            setTimeout(() => {
              const i = lines.indexOf(stroke);
              if (c.isConnected && i >= 0) {
                lines.splice(i, 1);
                sync();
              }
            }, 5500);
          }
        };
    if (submit)
      btn(
        box,
        "Lock drawing",
        () => {
          if (lines.length) {
            submit(JSON.stringify(lines));
            local.lines = [];
          } else hint.textContent = "Make a mark first.";
        },
        "hot",
      );
    return c;
  }
  function mission(box, d, seat) {
    const card = el(box, "details", "", "live-secret");
    el(card, "summary", "🤫 Secret mission · " + d.names[seat]);
    el(card, "p", d.missions?.[seat] || d.mission);
  }
  function quest(box, d, done) {
    const [game, , assets] = d.quest;
    const grid = el(box, "div", "", "live-quest " + game),
      status = el(box, "p", ""),
      symbols = assets.split(" ");
    let n = 0,
      open = null,
      busy = false;
    const progress = (goal) => {
      status.textContent = ++n + " / " + goal;
      if (n === goal) {
        grid.replaceChildren();
        status.textContent = "★ Mission complete!";
        done();
      }
    };
    const shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    if (game === "pairs")
      shuffle([...symbols, ...symbols]).forEach((x) => {
        const b = btn(grid, "?", () => {
          if (busy || b === open) return;
          b.textContent = x;
          if (!open) {
            open = b;
            return;
          }
          if (open.textContent === x) {
            open.disabled = b.disabled = true;
            open = null;
            progress(3);
          } else {
            busy = true;
            setTimeout(() => {
              b.textContent = open.textContent = "?";
              open = null;
              busy = false;
            }, 650);
          }
        });
      });
    if (game === "order") {
      const order = assets.split("|");
      shuffle([...order]).forEach((x) => {
        const b = btn(grid, x, () => {
          if (x === order[n]) {
            b.disabled = true;
            progress(3);
          } else status.textContent = "What happens first? Try again.";
        });
      });
    }
    if (game === "path") {
      function row() {
        grid.replaceChildren();
        const safe = Math.floor(Math.random() * 3);
        for (let i = 0; i < 3; i++)
          btn(grid, symbols[Number(i === safe)], () => {
            if (i !== safe) {
              status.textContent = "Try another route.";
              return;
            }
            progress(6);
            if (n < 6) row();
          });
      }
      row();
    }
    if (game === "share") {
      let bins = [0, 0, 0];
      bins.forEach((_, i) => {
        const b = btn(grid, "🧺", () => {
          if (bins[i] >= 3) {
            status.textContent = "That one is full.";
            return;
          }
          b.textContent += symbols[Number(n >= 5)];
          bins[i]++;
          if (n === 5 && bins.includes(0)) {
            bins[i]--;
            b.textContent = b.textContent.slice(0, -2);
            status.textContent = "Fill the empty basket first.";
            return;
          }
          progress(7);
        });
      });
    }
    if (game === "quiet" || game === "aim") {
      const track = el(grid, "div", "", "live-track"),
        ball = el(track, "span", symbols[0]);
      const b = btn(grid, game === "quiet" ? "Step" : "Release", () => {
        const pos =
          (ball.getBoundingClientRect().left + ball.offsetWidth / 2 - track.getBoundingClientRect().left) /
          track.clientWidth;
        if (pos > 0.3 && pos < 0.7) progress(game === "quiet" ? 5 : 3);
        else status.textContent = "Wait for gold!";
      });
      if (game === "quiet") {
        const id = setInterval(() => {
          if (!b.isConnected) return clearInterval(id);
          const pos =
            (ball.getBoundingClientRect().left + ball.offsetWidth / 2 - track.getBoundingClientRect().left) /
            track.clientWidth;
          b.textContent = pos > 0.3 && pos < 0.7 ? "Step now" : "Freeze";
        }, 70);
      }
    }
  }
  function instructions(d) {
    return {
      telephone: "Draw the secret. Pass it for a guess, then pass only the guess to a new artist.",
      duet: "Draw the top half. Pass to a teammate for the bottom half. Everyone else guesses.",
      blind: "The director peeks, then describes shapes to an artist who cannot see the prompt.",
      fade: "Guess before the ink disappears! Each stroke lasts five seconds.",
      flip: "Start drawing. The paper turns halfway through. Guess out loud!",
      prank: "A rival adds " + d.prop + " halfway through the drawing. Can the family still guess?",
      five: "Just five strokes. Everyone else shouts guesses!",
      mystery: "Everyone draws the same secret. Guess the artist before revealing each name.",
      finish: "Start the drawing. Pass it halfway to someone who has not seen the secret.",
      portrait: "Sketch a family member. Who is it?",
      spy: "Everyone checks a private identity. Give one clue each, then vote for the impostor.",
      olympics:
        "Everyone acts out " + d.prop + " " + d.place + ". Freeze on the captain’s clap. Seated poses count!",
      meld: "What would you bring " + d.place + "? Secretly write one thing. Matching answers score.",
      bomb:
        "Name " +
        ["animals", "foods", "Bible characters", "things with wheels", "things in a kitchen"][d.round % 5] +
        ". Pass an imaginary spark after each answer. No repeats. Beat the bell together!",
      forbidden: "Describe the secret without saying any of the five banned words.",
      reverse: "Captain looks away. Everyone else peeks and acts it out together. Captain guesses!",
      build: "The captain describes a secret structure. Recreate it using safe objects or mime it.",
      quote: "Who wrote “" + d.quote + "” earlier tonight?",
      quest: d.quest?.[1],
      rush: "One person acts, one draws in the air, one makes sounds. Everyone else guesses the secret!",
    }[d.kind];
  }
  function entry(box, d, submit) {
    if (d.kind === "mystery") {
      el(box, "h3", d.subject);
      sketch(box, d, null, submit);
    } else if (d.kind === "meld") {
      const input = el(box, "input", "");
      input.maxLength = 32;
      input.placeholder = "Your secret answer";
      input.setAttribute("aria-label", "Your secret answer");
      input.autocomplete = "off";
      const send = () => {
        if (input.value.trim()) submit(input.value.trim());
      };
      btn(box, "Lock answer", send, "hot");
      input.onkeydown = (e) => {
        if (e.key === "Enter") send();
      };
    } else if (["spy", "quote"].includes(d.kind)) {
      d.names.forEach((x, i) => btn(box, x, () => submit(i)));
    } else {
      el(box, "p", "Call out a guess, cheer, or give the family five more seconds.");
      btn(box, "👏 Cheer", () => submit("cheer"));
      btn(box, "💡 I know!", () => submit("guess"));
      if (d.end && !d.powers.includes("save")) btn(box, "+5 seconds", () => submit("time"));
    }
  }
  function privateTurn(box, d, send) {
    const next = d.names.findIndex((_, i) => !d.cast.includes(i));
    if (next < 0) return;
    const gate = el(box, "div", "", "live-gate");
    btn(gate, "Pass to " + d.names[next] + " · open", () => {
      gate.replaceChildren();

      entry(gate, d, (x) => {
        gate.replaceChildren();
        send("enter", x, next);
      });
    });
  }
  function passSketch(box, d, send) {
    const c = sketch(box, d, (x) => send("ink", x));
    if (d.kind === "telephone" && !d.guess) {
      const b = btn(box, "Pass for a guess", () => {
        if (!local.lines.length) return;
        box.previousElementSibling?.remove();
        local.original = JSON.stringify(local.lines);
        box.replaceChildren();
        picture(box, local.original);
        const input = el(box, "input", "");
        input.placeholder = "What is it?";
        input.maxLength = 32;
        btn(box, "Pass for redraw", () => {
          if (!input.value.trim()) return;
          local.guess = input.value.trim();
          send("telephone", local.guess);
          box.replaceChildren();
          el(box, "p", "Passing to the next artist…");
        });
      });
      b.className = "pass";
    }
    if (["duet", "prank", "finish"].includes(d.kind)) {
      btn(box, d.kind === "prank" ? "Let a rival add " + d.prop : "Hand off the drawing", (e) => {
        e.target.textContent = "Next artist · take over!";
        e.target.disabled = true;
        box.previousElementSibling?.remove();
        c.classList.add("handoff");
        chime([440, 660]);
      });
    }
  }
  function play(box, d, host, pad, send) {
    const group = ["mystery", "meld", "spy", "quote"].includes(d.kind);
    if (pad) {
      if (d.identity) {
        const hide = el(box, "details", "", "live-secret");
        el(hide, "summary", "Your private identity");
        el(hide, "h3", d.identity);
      }
      if (!d.voting) el(box, "p", "Check your role, then give one clue aloud.");
      else if (!d.submitted) entry(box, d, pad);
      else el(box, "h3", "Locked in. Watch the shared screen.").setAttribute("role", "status");
      return;
    }
    if (!host) {
      if (drawing.includes(d.kind) && !group) picture(box, d.art, d.kind);
      if (d.kind === "mystery") el(box, "h3", d.subject);
      if (d.kind === "quest") {
        el(box, "h3", d.story);
        el(box, "p", "Coach the player holding the controller.");
      }
      return;
    }
    if (d.kind === "spy" && !d.voting) {
      const panel = el(box, "div", "", "live-secret");
      let seat = 0;
      function pass() {
        panel.replaceChildren();
        if (seat < d.names.length)
          btn(panel, "Private role · " + d.names[seat], () => {
            panel.replaceChildren();
            el(panel, "h3", seat === d.spy ? "Impostor! Blend in." : d.secret);
            btn(panel, "Hide & pass", () => {
              seat++;
              pass();
            });
          });
        else el(panel, "p", "Everyone give one clue now.");
      }
      pass();
      btn(box, "Clues given · open voting", () => send("votes"), "hot");
      btn(box, "Skip", () => send("score", false));
      return;
    }
    if (group) privateTurn(box, d, send);
    else if (d.kind === "quest") quest(box, d, () => send("score", true));
    else if (!["olympics", "bomb"].includes(d.kind)) {
      const reveal = el(box, "details", "", "live-secret");
      el(
        reveal,
        "summary",
        d.kind === "reverse" ? "Everyone except captain · peek" : "Private prompt · peek",
      );
      el(reveal, "h3", d.secret);
      if (d.kind === "forbidden") el(reveal, "p", "Avoid · " + d.taboo);
      if (d.kind === "blind") btn(reveal,"Hide and pass to the artist",()=>reveal.remove());
      if (d.kind === "telephone" && d.guess) {
        reveal.remove();
        const gate = el(box, "div", "");
        btn(gate, "New artist · reveal guess", () => {
          gate.replaceChildren();
          el(gate, "strong", d.guess);
          local.lines = JSON.parse(d.art || "[]");
          sketch(gate, d, (x) => send("ink", x));
        });
      } else if (drawing.includes(d.kind)) passSketch(el(box, "div", ""), d, send);
    }
    const row = el(box, "div", "", "live-actions");
    btn(row, group ? "Reveal answers" : "Got it!", () => send("score", true), "hot");
    btn(row, "Pass", () => send("score", false));
  }
  function recap(box, d, host, send) {
    const m = d.moment;
    el(box, "h2", m.answer);
    if (!d.fun) el(box, "h3", m.points ? "+" + m.points + " ★" : "Next one’s yours!");
    if (d.kind === "quest") el(box, "p", d.story + " · " + d.verse);
    if (d.kind === "mystery") {
      const gallery = el(box, "div", "", "live-grid");
      Object.entries(d.entries)
        .sort((a, b) => d.gallery.indexOf(+a[0]) - d.gallery.indexOf(+b[0]))
        .forEach(([s, art]) => {
          const item = el(gallery, "div", "");
          picture(item, art);
          if (d.shown?.includes(+s)) el(item, "strong", d.names[s]);
          else if (host) btn(item, "Reveal artist", () => send("artist", +s));
          else el(item, "p", "Who drew it?");
        });
    } else if (m.art) {
      const art = el(box, "div", "", "live-grid");
      if (m.original) {
        picture(art, m.original);
        el(art, "b", m.guess);
      }
      picture(art, m.art);
    }
    if (d.callback) {
      el(box, "p", "Remember this one?");
      picture(box, d.callback);
    }
    if (d.kind === "meld")
      Object.entries(d.entries).forEach(([s, x]) => el(box, "p", d.names[s] + " · " + x));
    if (host) {
      btn(box, d.final ? "Awards" : "Next round →", () => send("next"), "hot");
      btn(box, "Undo", () => send("undo"));
      if (!d.final) btn(box, "Go to finale", () => send("doors"));
    }
  }
  function clubhouse(box, d, art) {
    const key = "faithsparks.nights.v1";
    const card = el(box, "details", "");
    el(card, "summary", "Keep this night in the Clubhouse");
    el(card, "p", "Anyone on this browser can see saved answers and awards. You can delete them in setup.");
    const label = el(card, "label", "Include drawings ");
    const check = el(label, "input", "");
    check.type = "checkbox";
    const status = el(card, "p", "");
    status.setAttribute("role", "status");
    const badges = d.claimed.map((i) => d.names[i] + " · secret agent");
    const teams = d.mode === "rivals" && !d.fun;
    const result = teams
      ? d.totals[0] === d.totals[1]
        ? "Draw"
        : d.totals[0] > d.totals[1]
          ? "Parents win"
          : "Kids win"
      : "";
    btn(card, "Save on this device", () => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        const entry = {
          id: d.id,
          date: Date.now(),
          title: teams ? "Parents vs kids" : "Family game show",
          trail: d.mode === "questlive" ? d.trail : "",
          medal: 0,
          badges,
          answers: d.history.map((m) => m.answer),
          modes: [],
          games: d.history.map((m) => m.kind),
          favorite: result,
          note: d.week + " · " + (result || "Mystery finale"),
          art: [],
        };
        if (check.checked)
          for (const json of art.slice(-12)) {
            const c = document.createElement("canvas");
            c.width = 600;
            c.height = 390;
            paint(c, JSON.parse(json));
            entry.art.push(c.toDataURL());
          }
        localStorage.setItem(
          key,
          JSON.stringify([entry, ...saved.filter((n) => n.id !== d.id)].slice(0, 24)),
        );
        status.textContent = "Saved here. Find it in your Clubhouse.";
      } catch {
        status.textContent = "Storage unavailable. Try without sketches or save a poster.";
      }
    });
  }
  function awards(box, d, host, send) {
    const list = d.history,
      fast = list.filter((m) => m.points).sort((a, b) => a.seconds - b.seconds)[0],
      pics = list.filter((m) => m.art);
    const drawings = list.flatMap((m) =>
      m.gallery ? Object.values(m.gallery) : [m.original, m.art].filter(Boolean),
    );
    el(
      box,
      "h2",
      d.fun
        ? "Take a bow!"
        : d.mode === "rivals"
          ? d.totals[0] === d.totals[1]
            ? "Draw!"
            : d.totals[0] > d.totals[1]
              ? "Parents win!"
              : "Kids win!"
          : "Show complete!",
    );
    if (!d.fun && d.mode === "rivals")
      el(box, "p", "Series · Parents " + d.series[0] + " – " + d.series[1] + " Kids");
    const teamwork = list.find((m) => m.words && m.points > 100);
    const comeback = list.find((m) => m.comeback);
    if (comeback && !d.fun) el(box, "p", "Comeback spark · " + d.names[comeback.captain]);
    if (teamwork) el(box, "p", "On the same wavelength · " + teamwork.answer);
    if (d.claimed.length) el(box, "p", "Secret agents · " + d.claimed.map((i) => d.names[i]).join(", "));
    if (fast) el(box, "p", "Fastest win · " + d.names[fast.captain] + " led in " + fast.seconds + "s");
    if (!d.fun)
      el(
        box,
        "strong",
        "Top sparks · " + d.names.filter((_, i) => d.scores[i] === Math.max(...d.scores)).join(" & "),
      );
    const reel = el(box, "div", "", "live-reel");
    let slide = 0;
    function advance() {
      reel.replaceChildren();
      const m = list[slide++ % list.length];
      el(reel, "small", d.names[m.captain] + " · " + m.seconds + "s");
      el(reel, "h3", m.answer);
      if (m.art) picture(reel, m.art);
    }
    advance();
    const id = setInterval(() => (reel.isConnected ? advance() : clearInterval(id)), 3500);
    if (host) {
      clubhouse(box, d, drawings);
      btn(box, "Play again · reshuffle", () => send("again"), "hot");
      btn(box, "Save family poster", () => {
        const c = document.createElement("canvas");
        c.width = 1200;
        c.height = 1500;
        const g = c.getContext("2d");
        g.fillStyle = "#191743";
        g.fillRect(0, 0, 1200, 1500);
        g.textAlign = "center";
        g.font = "bold 70px sans-serif";
        g.fillStyle = "#ffd84b";
        g.fillText("Family Game Night", 600, 125);
        g.fillStyle = "white";
        g.font = "bold 38px sans-serif";
        g.fillText(new Date().toLocaleDateString() + "   •   " + list.length + " challenges", 600, 215);
        d.names.forEach((n, i) =>
          g.fillText(n + (d.fun ? "" : "   " + d.scores[i]), 600, 320 + i * 65, 1000),
        );
        pics.slice(-2).forEach((m, i) => {
          const tmp = document.createElement("canvas");
          tmp.width = 600;
          tmp.height = 390;
          paint(tmp, JSON.parse(m.art));
          g.fillStyle = "#fff";
          g.fillRect(55 + i * 565, 750, 525, 341);
          g.drawImage(tmp, 55 + i * 565, 750, 525, 341);
        });
        g.fillStyle = "#ffd84b";
        list.slice(-3).forEach((m, i) => g.fillText(m.answer, 600, 1190 + i * 80, 1080));
        const link = el(box, "a", "");
        link.download = "family-show.png";
        link.href = c.toDataURL();
        link.click();
        link.remove();
      });
    }
    const missions = el(box, "details", "");
    el(missions, "summary", "Secret missions · " + d.claimed.length + " completed");
    d.missions.forEach((x, i) => {
      const line = el(missions, "p", d.names[i] + " · " + x);
      if (d.claimed.includes(i)) el(line, "b", " ✓");
      else if (host) btn(line, "We did it", () => send("claim", i));
    });
    const gallery = el(box, "details", "");
    el(gallery, "summary", "Drawing gallery · " + drawings.length);
    drawings.forEach((json) => picture(gallery, json));
  }
  function emoji(d, i) {
    return { cheer: "👏", time: "⏱️", guess: "💡" }[d.reactions?.[i]] || "";
  }
  function render(app, d, host, key, pad, resumed = false) {
    const before = !resumed && !d.paused && !previous?.paused && previous?.id === d.id ? previous : null;
    const freshScore = before?.phase === "play" && d.phase === "reveal" && before.tick === d.tick;
    const finale = before?.phase === "reveal" && d.phase === "awards";
    const motion = !pad && !document.body.classList.contains("still") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    previous = {id:d.id, phase:d.phase, tick:d.tick, scores:d.scores, paused:d.paused};
    const id = [
      d.id,
      d.phase,
      d.tick,
      d.paused,
      d.voting,
      d.claimed.length,
      d.shown?.length,
      host ? key : d.submitted,
      d.powers?.join(),
      d.end,
    ].join("/");
    const tv = !host && !pad;
    const same = screen === id && app.querySelector(".live-card");
    if (same) {
      app
        .querySelectorAll("[data-live-seat]")
        .forEach((a) => a.classList.toggle("lit", !!d.cast?.includes(+a.dataset.liveSeat)));
      app.querySelectorAll(".live-reaction").forEach((a, i) => (a.textContent = emoji(d, i)));
      const c = app.querySelector(".live-paper");
      if (tv && c && d.phase === "play") paint(c, JSON.parse(d.art || "[]"));
      if (
        host &&
        d.phase === "play" &&
        d.voting &&
        ["meld", "spy", "mystery", "quote"].includes(d.kind) &&
        last !== String(d.cast)
      ) {
        const gate = app.querySelector(".live-gate");
        if (gate && !gate.querySelector("input,canvas")) {
          gate.remove();
          privateTurn(app.querySelector(".live-card"), d, send);
        }
      }
      last = String(d.cast);
      return;
    }
    function send(op, x, seat) {
      if (!host) return;
      const body = JSON.stringify({ action: "live", key, value: { op, x, seat } });
      serial = serial.then(async () => {
        try {
          await api("/api/family-game-night/rooms/" + code + "/show", { method: "POST", body });
          if (op !== "ink") await refresh();
        } catch (e) {
          showToast(e.message);
          screen = "";
          lastRenderSignature = "";
          await refresh();
        }
      });
    }
    if (screen.split("/")[2] !== String(d.tick || "") || screen.split("/")[0] !== d.id) local = {};
    screen = id;
    last = String(d.cast);
    clearInterval(timer);
    document.body.classList.add("live-body");
    document
      .querySelectorAll(".night-remote,.stage-count,.stage-invite,.host-voice,.spark-host,.tv-tools")
      .forEach((x) => x.remove());
    app.classList.add("live-shell");
    app.style.setProperty("--world", "url(/static/worlds/" + d.trail + ".svg)");
    app.innerHTML =
      '<section class="live-stage ' +
      (tv ? "tv" : "mobile") +
      '"><div class="live-head"></div><div class="live-crew"></div><article class="live-card"></article><footer></footer></section>';
    const header = app.querySelector(".live-head"),
      crew = app.querySelector(".live-crew"),
      box = app.querySelector(".live-card"),
      foot = app.querySelector("footer");
    el(
      header,
      "b",
      pad
        ? d.names[d.seat]
        : d.phase === "intro"
          ? "FAITHSPARKS LIVE"
          : d.phase === "awards"
            ? "THE HIGHLIGHTS"
            : d.phase === "doors" || d.final
              ? "GRAND FINALE"
              : "ROUND " + (d.round + 1) + " / " + d.count,
    );
    const clock = el(header, "strong", "");
    clock.setAttribute("role", "timer");
    if (!pad) {
      const teams = d.mode === "rivals";
      if (teams && !d.fun) {
        const [a, b] = d.totals;
        el(header, "span", "🦁 Parents " + a + " · Kids " + b + " 🦊");
        const bar = el(crew, "div", "", "live-bar");
        el(bar, "div", "").style.width = (100 * (a + 50)) / (a + b + 100) + "%";
      }
      d.names.forEach((name, i) => {
        const a = el(
          crew,
          "div",
          "",
          "live-player" + (i === d.captain ? " lead" : "") + (d.cast?.includes(i) ? " lit" : ""),
        );
        a.dataset.liveSeat = i;
        a.innerHTML = avatar(d.avatars[i]);
        el(a, "span", emoji(d, i), "live-reaction");
        el(a, "small", name);
        if (!d.fun) {
          const points = el(a, "b", d.scores[i] + " ★");
          if (motion && freshScore && d.scores[i] > before.scores[i]) points.classList.add("live-gain");
        }
        if (teams) el(a, "small", d.team[i] ? "Kids" : "Parents");
      });
    }
    if (tv || d.phase === "intro") {
      const owl = el(box, "div", "", "live-owl");
      owl.innerHTML = avatar("owl");
    }
    if (motion && finale) {
      const rain = el(box, "div", "", "live-rain");
      rain.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 18; i++) {
        const star = el(rain, "i", i % 2 ? "✦" : "●");
        star.style.setProperty("--x", i * 5.5 + "%");
        star.style.animationDelay = (i % 6) * 0.09 + "s";
      }
    }
    const label =
      d.phase === "intro"
        ? "Let’s make some noise!"
        : d.phase === "doors"
          ? "Pick a mystery door"
          : d.phase === "awards"
            ? "Family stars"
            : d.phase === "reveal"
              ? "The reveal"
              : d.title;
    el(
      box,
      "small",
      d.paused
        ? "INTERMISSION"
        : d.phase === "intro"
          ? d.week + " · " + (d.source === "openai" ? "AI remix" : "Weekly mix")
          : d.phase === "brief"
            ? d.line
            : d.reason || "★ ★ ★",
      "live-label",
    );
    el(box, "h1", d.paused ? "Paused" : label);
    if (d.paused) {
      if (host) btn(box, "Resume", () => send("pause"), "hot");
    } else if (d.phase === "intro") {
      el(box, "p", "Take turns leading. Everyone plays. Keep your mission secret until the awards.");
      el(box, "strong", "This week · " + d.weekly);
      if (host) {
        btn(box, "Let’s go →", () => send("next"), "hot");
        d.names.forEach((_, i) => mission(box, d, i));
      }
    } else if (d.phase === "doors") {
      ["🌙", "⚡", "🔥"].forEach((x, i) => {
        const a = btn(box, x + " " + (i + 1), () => send("door", i), "live-door");
        a.disabled = !host;
      });
    } else if (d.phase === "awards") awards(box, d, host, send);
    else if (d.phase === "reveal") recap(box, d, host, send);
    else {
      el(
        box,
        "b",
        d.names[d.captain] + " leads" + (d.stake > 1 && !d.fun ? " · " + d.stake + "× points" : ""),
        "live-captain",
      );
      if (d.kind === "quest") el(box, "p", "Story stop " + d.stop + " / 3 · " + d.verse);
      el(box, "p", instructions(d));
      if (pad && d.phase === "brief") {
        const index = (d.seat - d.captain + d.names.length) % d.names.length;
        el(
          box,
          "h3",
          [
            "You're the captain!",
            "Make the sound effects",
            "Lead the countdown",
            "First guess is yours",
            "Watch for the twist",
            "Lead the victory dance",
          ][index],
        );
      }
      if (d.twist) el(box, "strong", "⚡ " + d.twist, "live-twist");
      if (d.hint) el(box, "p", "Last word begins with " + d.hint);
      if (d.powers?.length)
        el(
          box,
          "p",
          d.powers
            .map(
              (x) =>
                ({
                  Recruit: "Borrow a rival to help",
                  "Swap artist": "Choose a teammate to take over",
                  save: "Five seconds saved!",
                })[x] || x,
            )
            .join(" · "),
        );
      if (d.phase === "brief") {
        if (host) {
          btn(box, "Play now", () => send("go"), "hot");
          if (d.available?.length && !d.powers.length) {
            const powers = el(box, "details", "");
            el(powers, "summary", "Use a team power");
            d.available.forEach((x) => btn(powers, x, () => send("power", x)));
          }
        }
      } else play(box, d, host, pad, send);
    }
    if (pad && d.phase !== "awards") mission(foot, d, d.seat);
    if (host && ["play", "reveal"].includes(d.phase) && !d.paused) btn(foot, "Pause", () => send("pause"));
    if (!pad) {
      btn(foot, music ? "Sound on" : "Sound off", (e) => {
        music = !music;
        e.target.textContent = music ? "Sound on" : "Sound off";
        chime([392, 523, 660]);
      });
      if (window.speechSynthesis)
        btn(foot, voice ? "Ollie on" : "Ollie off", (e) => {
          voice = !voice;
          e.target.textContent = voice ? "Ollie on" : "Ollie off";
          if (!voice) speechSynthesis.cancel();
          else speak(label);
        });
      if (!d.paused && before && before.phase !== d.phase) {
        if (finale) chime([392, 523, 659, 784]);
        else if (d.phase !== "reveal" || (freshScore && d.moment.points)) chime([440, 554]);
        speak(d.phase === "brief" ? d.line + " " + label + ". " + instructions(d) : label);
      }
    }
    if (d.end && !d.paused) {
      let old = -1;
      timer = setInterval(() => {
        const left = Math.max(0, Math.ceil(d.end - Date.now() / 1000));
        if (old === left) return;
        old = left;
        clock.textContent =
          d.kind === "bomb" && d.phase === "play" && left
            ? "💣"
            : left
              ? left + "s"
              : d.phase === "play"
                ? "Time!"
                : "";
        if (left > 5 && left % 2 === 0 && d.phase === "play")
          chime([196, 247, 294, 247, 220, 262, 330, 262].slice((left / 2) % 5, ((left / 2) % 5) + 3));
        if (left <= 5 && d.phase === "play") chime(left ? [330 + (5 - left) * 50] : [659, 523, 392]);
        if (!left) {
          clearInterval(timer);
          if (host && d.phase === "reveal") send("next");
        }
      }, 150);
    }
    window.scrollTo(0, 0);
  }
  return { render };
})();
