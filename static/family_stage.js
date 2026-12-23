"use strict";
const FamilyStage = (() => {
  const root = document.body,
    $ = (q) => document.querySelector(q);
  const safe = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const image = (id) =>
    '<img alt="" src="/static/adventure/' + (typeof id === "number" ? "panel-" + id : safe(id)) + '.svg">';
  let audio,
    voice = false,
    last = "",
    host,
    lastVoice = "";
  function cue(kind) {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    audio.resume();
    const melody = {
      43: [98, 98, 82, 98],
      40: [392, 523, 659, 784],
      41: [262, 330, 392, 523, 660, 784],
      2: [1200, 1740, 1350, 1870, 1640, 1110, 1880],
      11: [180, 210, 224, 256, 202],
      start: [392, 494, 587, 784],
      win: [523, 659, 784, 1047],
      pass: [440, 392, 523],
      tick: [98, 131],
      finish: [262, 330, 392, 523, 494, 523, 659, 784, 1047],
    };
    const notes = melody[kind] || melody.start;
    notes.forEach((n, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * (kind === 2 ? 0.075 : 0.135);
      o.type = kind === 40 ? "sawtooth" : kind === 43 ? "triangle" : "sine";
      o.frequency.setValueAtTime(n, t);
      if (kind === 43) o.frequency.exponentialRampToValueAtTime(35, t + 0.11);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(kind === 40 ? 0.024 : 0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 41 ? 0.95 : 0.34));
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 1);
    });
  }
  const note = (s, text) => {
    if (!voice || !window.speechSynthesis || lastVoice === s) return;
    lastVoice = s;
    speechSynthesis.cancel();
    speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  };
  function question(node, b, canVote, pick) {
    node.classList.toggle("emoji-game", b.game === "emoji");
    const images = b.pictures?.map((i) => (i ? image(i) : "<strong>?</strong>")).join("") || "";
    node.innerHTML =
      "<small>EVERYONE PLAYS</small><h2>" +
      safe(b.title) +
      "</h2><p>" +
      safe(b.prompt) +
      "</p>" +
      (images ? '<div class="stage-pics ' + b.game + '">' + images + "</div>" : "") +
      (b.sound ? '<button class="listen-cue">♫ Play sound</button>' : "") +
      '<div class="stage-choices">' +
      b.choices
        .map(
          (c, i) =>
            "<button " +
            (canVote && !b.closed ? "" : "disabled") +
            ' class="' +
            (b.closed && b.answer === i ? "hit" : "") +
            '">' +
            safe(c) +
            (b.closed ? " · " + b.counts[i] + (b.answer === i ? " ✓" : "") : "") +
            "</button>",
        )
        .join("") +
      "</div>";
    if (b.sound) node.querySelector(".listen-cue").onclick = () => cue(b.sound);
    if (b.game === "zoom")
      node.querySelector(".zoom img").style.animationDelay =
        "-" + Math.max(0, Date.now() / 1000 - b.start) + "s";
    if (b.game === "buzzer" && !b.closed) {
      const timer = document.createElement("progress");
      timer.max = 10;
      node.append(timer);
      const tick = () => {
        if (!node.isConnected) return;
        timer.value = Math.max(0, 10 - Date.now() / 1000 + b.start);
        if (timer.value) setTimeout(tick, 200);
        else timer.replaceWith("Time! Finish your guesses.");
      };
      tick();
    }
    node.querySelectorAll(".stage-choices button").forEach(
      (button, i) =>
        (button.onclick = () => {
          node.querySelectorAll("button").forEach((x) => (x.disabled = true));
          pick(i);
        }),
    );
  }
  async function pad() {
    const code = root.dataset.pad,
      token = location.hash.slice(1),
      main = $("main");
    let data,
      version = "",
      pending = null,
      busy = false;
    async function refreshPad(vote) {
      // Keep at most one choice made during a poll, tied to its original round.
      if (vote !== undefined) {
        if (pending) return;
        pending = {vote, tick: data?.live?.tick, round: data?.round, album: data?.album};
        main.setAttribute("aria-busy", "true");
        main.querySelectorAll("button,input").forEach(el => {
          if (!el.disabled) {
            el.disabled = true;
            el.dataset.sending = "1";
          }
        });
        const notice = document.createElement("p");
        notice.className = "pad-sending";
        notice.setAttribute("role", "status");
        notice.textContent = "Sending…";
        main.append(notice);
      }
      if (busy) return;
      const sending = pending;
      busy = true;
      try {
        const r = await fetch("/api/family-game-night/pad/" + code, {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-CSRF-Token": $('meta[name="csrf-token"]').content },
          body: JSON.stringify({token, ...sending}),
        });
        if ([403, 404, 410].includes(r.status)) {
          main.textContent = "Ask the host for a fresh player QR.";
          pending = null;
          clearInterval(poll);
          return;
        }
        if (!r.ok) throw Error();
        data = await r.json();
        const next = JSON.stringify(data);
        if (next === version) return;
        version = next;
        if (data.live) return FamilyLive.render(main,data.live,false,null,refreshPad);
        main.innerHTML = "<header>" + image(data.avatar) + safe(data.name) + "</header><section></section>";
        const panel = main.querySelector("section"),
          b = data.board;
        if (!b)
          panel.textContent =
            data.phase === "finished"
              ? "Great game! Celebrate together."
              : "Join the action on the big screen. Your next vote will appear here.";
        else if (b.voted && !b.closed) {
          panel.setAttribute("role", "status");
          panel.textContent = "Choice locked in. Watch the shared screen.";
        }
        else question(panel, b, !b.voted, refreshPad);
      } catch {
        version = "";
        main.textContent = sending ? "Reconnecting… Check that your choice was received." : "Reconnecting…";
      } finally {
        busy = false;
        if (!sending && pending && pending.tick === data?.live?.tick &&
            pending.round === data?.round && pending.album === data?.album) {
          void refreshPad();
        } else {
          pending = null;
          main.removeAttribute("aria-busy");
          main.querySelector(".pad-sending")?.remove();
          main.querySelectorAll("[data-sending]").forEach(el => {
            el.disabled = false;
            delete el.dataset.sending;
          });
        }
      }
    }
    const poll = setInterval(() => refreshPad(), 1600);
    refreshPad();
  }
  if (root.dataset.pad) pad();
  function arcade(node, s, phone) {
    const st = s.party.journey.stage,
      b = st.board;
    if (!b) return;
    const crew = s.family.order,
      seat = crew.findIndex((_, i) => !b.cast.includes(i));
    node.classList.add("stage-game");
    question(node, b, phone, (i) => NightShow.send("respond", i));
    const label = b.closed
      ? b.answer === null
        ? "Family choices"
        : "Answer · " + b.choices[b.answer]
      : (st.devices ? "Vote on your own phones · " : "") +
        b.cast.length +
        " / " +
        crew.length +
        " · " +
        (phone ? "Pass to " : "Waiting for ") +
        crew[seat];
    node.insertAdjacentHTML("beforeend", "<strong>" + safe(label) + "</strong>");
    if (phone) {
      const control = document.createElement("div");
      control.className = "quest-controls";
      const btn = (label, action, val) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.onclick = () => NightShow.send(action, val);
        control.append(b);
      };
      if (b.closed) btn("Collect teamwork bonus", "participate", "done");
      else {
        if (b.cast.length) btn("Reveal now", "together", true);
        btn("Skip", "participate", "skip");
      }
      node.append(control);
    }
  }
  function padInvites(s, where) {
    const details = document.createElement("details");
    details.className = "stage-invite";
    details.innerHTML =
      "<summary>Pair voting phones · player QR</summary><p>Choose your name, then scan privately. Keep the main controller for leading turns.</p><select aria-label='Voting phone seat'>" +
      s.family.order.map((x, i) => '<option value="' + i + '">' + safe(x) + "</option>").join("") +
      "</select><img alt='Private player QR'>";
    const sel = details.querySelector("select");
    sel.onchange = () =>
      (details.querySelector("img").src = "/family-game-night/pad/" + code + "/" + sel.value + ".png");
    details.ontoggle = () => {
      if (details.open) sel.onchange();
    };
    where.append(details);
  }
  function controls(s) {
    const parent = $(".help-drawer") || $(".night-remote");
    if (!parent) return;
    const bar = document.createElement("div");
    bar.className = "energy";
    bar.innerHTML = "<p>How’s everyone feeling?</p>";
    for (const [key, text] of [
      ["quick", "More energy"],
      ["steady", "Keep going"],
      ["calm", "Slow down"],
      ["finish", "Finale next"],
    ]) {
      if (key === "finish" && (s.phase !== "reveal" || s.round_index < 2 || s.party.finale)) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.setAttribute("aria-pressed", String(s.party.journey.stage.tempo === key));
      b.onclick = () => {
        if (key !== "finish" || confirm("End regular turns and play the finale next?"))
          NightShow.send("tempo", key);
      };
      bar.append(b);
    }
    parent.append(bar);
    if (s.party.journey.stage.devices) padInvites(s, parent);
  }
  function narrate(s, tv) {
    const j = s.party.journey,
      st = j.stage;
    if (!tv && !s.party.single) return;
    if (!host) {
      host = document.createElement("button");
      host.className = "spark-host";
      host.type = "button";
      host.innerHTML = image("owl") + "<span>Ollie · Voice off</span>";
      host.setAttribute("aria-pressed", "false");
      ($(".tv-tools") || root).append(host);
    }
    const key = [
      s.party.album,
      s.phase,
      s.round_index,
      s.party.challenge?.step,
      st.board?.closed,
      j.activity?.kind,
    ].join("-");
    const mode = { draw: "draw", act: "act it out", guess: "solve the picture", clue: "give clues" }[
      s.round?.mode
    ];
    const msg =
      s.phase === "lobby"
        ? "Welcome, explorers! I'm Ollie. Let's play together."
        : s.phase === "finished"
          ? "You did it! Give every player a cheer."
          : s.phase === "prepare"
            ? s.party.finale
              ? "Family challenge. " + (j.hunt?.text || j.mission)
              : s.family.lead +
                ", get ready to " +
                mode +
                ". " +
                (s.party.intro || "Everyone else, get ready to guess.")
            : s.phase === "reveal"
              ? st.board && !st.board.closed
                ? st.board.title + ". " + st.board.prompt
                : "The answer was " +
                  s.last_result.answer +
                  ". " +
                  (s.last_result.outcome === "correct" ? "Great teamwork!" : "Good try. Keep going!")
              : "";
    host.onclick = () => {
      voice = !voice;
      host.setAttribute("aria-pressed", String(voice));
      host.querySelector("span").textContent = voice ? "Ollie · On" : "Ollie · Off";
      if (voice) {
        cue("start");
        lastVoice = "";
        note(key, msg || "Let's play!");
      } else speechSynthesis.cancel();
    };
    if (last !== key) {
      last = key;
      if (!msg) window.speechSynthesis?.cancel();
      else note(key, msg);
      if (voice && s.phase === "finished") cue("finish");
      if (voice && s.phase === "reveal") cue(s.last_result.outcome === "correct" ? "win" : "pass");
    }
  }
  function render(s) {
    const j = s.party.journey,
      st = j.stage,
      tv = role === "display",
      phone = role === "player" && s.viewer.controller_role === "couch";
    if (!tv && !phone) return;
    root.classList.add("on-stage");
    root.dataset.act = s.round?.mode || "welcome";
    root.style.setProperty("--landscape", "url(/static/worlds/" + (j.trail || "mix") + ".svg)");
    narrate(s, tv);
    if (phone) {
      if (s.phase === "lobby" && st.devices && $(".lobby-stage")) padInvites(s, $(".lobby-stage"));
      if (["prepare", "reveal"].includes(s.phase)) controls(s);
      if (
        s.phase === "prepare" &&
        !s.party.finale &&
        $(".go-turn") &&
        !s.viewer.secret_prompt &&
        s.round.mode !== "guess"
      )
        $(".go-turn").textContent = "Peek · " + s.family.lead;
    }
    app.querySelectorAll(".party-trail").forEach((row) =>
      [...row.children].forEach((el, i) => {
        if (st.hats[i]) el.dataset.hat = st.hats[i];
      }),
    );
    if (s.phase === "lobby" && tv) {
      const title = $(".display-stage h1");
      title?.insertAdjacentHTML(
        "beforebegin",
        '<div class="owl-intro">' + image("owl") + "<span>Ollie’s game night</span></div>",
      );
    }
    if (s.phase === "prepare" && s.party.intro && !s.viewer.secret_prompt && !s.party.finale) {
      const intro = $(".chapter-intro");
      if (intro) intro.classList.add("chapter-scene");
    }
    if (st.team.length) {
      const row = $(".party-trail");
      row
        ?.querySelectorAll(":scope>span")
        .forEach((x, i) => x.classList.add(st.team[i] ? "sun-team" : "sea-team"));
      const panel = $(".steps-panel>section") || $(".lobby-stage") || $(".display-final");
      if (panel) {
        const names = st.playlist === "versus" ? ["Parents", "Kids"] : ["Sun", "Sea"];
        const line = document.createElement("p");
        line.className = "team-totals";
        line.textContent = names
          .map((name, i) => {
            const seats = st.team.flatMap((t, k) => (t === !i ? [k] : []));
            return (
              name +
              " · " +
              seats.map((k) => s.family.order[k]).join(", ") +
              " · " +
              seats.reduce((sum, k) => sum + st.tally[k], 0) +
              " stars"
            );
          })
          .join("   /   ");
        panel.append(line);
      }
    }
    if (j.hunt && st.episode) {
      const scene = st.episode,
        area = $(".quest-stage");
      if (scene.open && area) {
        const done = scene.count === scene.total;
        area.classList.add("play-scene", j.trail);
        area.style.setProperty("--advance", Math.round((100 * scene.count) / scene.total) + "%");
        area.innerHTML =
          "<small>STORY MISSION · " +
          scene.count +
          " / " +
          scene.total +
          "</small><h1>" +
          safe(scene.title) +
          '</h1><div class="scene-view">' +
          image(scene.images[0]) +
          "</div><strong>" +
          safe(done ? "We did it!" : scene.retry ? "Try again · " + scene.hint : scene.hint) +
          '</strong><div class="scene-taps"></div>';
        const buttons = area.querySelector(".scene-taps");
        if (!done)
          scene.images.forEach((id, i) => {
            const b = document.createElement("button");
            b.disabled = !phone;
            b.innerHTML = image(id) + safe(scene.labels[i]);
            b.onclick = () => NightShow.send("scene", id);
            buttons.append(b);
          });
        if (phone) {
          const go = document.createElement("button");
          go.className = "quest-action";
          go.textContent = done ? "Continue to the finale" : "Skip story mission";
          go.onclick = () => NightShow.send("scene", "skip");
          area.append(go);
        }
        return;
      }
      if (phone && area && !scene.open && scene.count < scene.total) {
        const b = document.createElement("button");
        b.className = "quest-action";
        b.textContent = "Play · " + scene.title;
        b.onclick = () => NightShow.send("scene", "open");
        area.querySelector(".hunt")?.before(b);
      }
    }
    if (j.hunt && st.steps.length) {
      const index = Math.min(2, Math.floor((j.hunt.found.length * 3) / j.hunt.total));
      const kicker = $(".quest-stage .quest-kicker");
      if (kicker) kicker.textContent = st.steps[index] + " · " + (index + 1) + " / 3";
    }
    if (s.phase === "finished" && phone) {
      const panes = app.querySelectorAll(".steps-panel>section");
      if (panes.length !== 5) return;
      const frame = document.createElement("div");
      frame.className = "story-window";
      frame.innerHTML = "<h3>" + safe(j.mission) + "</h3>";
      panes[3].prepend(frame);
      if (st.log.length)
        panes[2].insertAdjacentHTML("beforeend", "<p>Challenges · " + safe(st.log.join(" • ")) + "</p>");
      const book = document.createElement("button");
      book.type = "button";
      book.textContent = "Print our storybook";
      book.className = "quest-action";
      book.onclick = () => window.print();
      panes[3].append(book);
    }
  }
  return { render, arcade };
})();
