"use strict";
const Adventure = (() => {
  const levels = ["Base camp", "Bronze", "Silver", "Gold"];
  let sending = false;
  const btn = (text, action, value = null) =>
    `<button type="button" data-show="${action}" data-value="${escapeHTML(JSON.stringify(value))}">${text}</button>`;
  function avatar(s, i) {
    return `<img class="pal" src="/static/adventure/${s.party.avatars[i]}.svg" alt="">`;
  }
  function challenge(s) {
    if (s.party.journey?.cast.length) return s.party.journey.cast;
    const n = s.family.order.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    let seed = Array.from(code).reduce((a, c) => a * 31 + c.charCodeAt(0), s.round_index + s.completion_number);
    for (let i = n - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }
  const timeline = [
    "Creation",
    "Noah’s ark",
    "Moses at the sea",
    "David & Goliath",
    "Jesus’ birth",
    "The empty tomb",
  ];
  function team(s) {
    const order = challenge(s);
    const lineup = s.party.special === "lineup" && s.phase === "prepare";
    return `<div class="party-trail">${s.family.order.map((name, i) => `<span class="${s.party.finale || s.phase === "finished" || s.family.lead === name ? "leading" : ""}">${avatar(s, i)}<strong>${escapeHTML(name)}</strong>${lineup ? `<small>${timeline[order[i]]}</small>` : ""}</span>`).join("")}</div>`;
  }
  function journey(s) {
    const p = s.party;
    const i = s.round_index % s.family.order.length;
    const fraction = Math.min(p.medal === 3 ? 100 : 95, (100 * s.family_score) / p.marks[2]);
    const next =
      s.phase === "reveal" && s.family.next && !p.next_finale
        ? "Pass to " + escapeHTML(s.family.next)
        : p.next_finale && s.phase === "reveal"
          ? "Family finale next"
          : "";
    return `<div class="circle-progress expedition">
    <div class="exp-score"><strong>${s.family_score} pts</strong> ${levels[p.medal]}${p.streak >= 2 ? ` · ${p.streak} in a row` : ""}</div>
    <div class="route"><div style="width:${fraction}%">${avatar(s, i)}</div>
    ${p.marks.map((mark, j) => `<span class="checkpoint ${p.medal > j ? "won" : ""}" style="left:${(mark * 100) / p.marks[2]}%">★<small>${levels[j + 1]} ${mark}</small></span>`).join("")}</div>
    ${next ? `<b>${next}</b>` : ""}
   </div>`;
  }
  function powers(s) {
    const p = s.party;
    if (!p?.marks || s.viewer.controller_role !== "couch" || role === "display") return "";
    const available = [];
    const add = (key, label) => {
      if ((p.untimed && ["risk", "time", "hint"].includes(key)) || (p.journey?.fun && key === "risk")) return;
      if (!p.spent.includes(key)) available.push(btn(label, "power", key));
    };
    if (s.phase === "prepare" && !p.finale && !s.family.opened) add("risk", "Double points · half time");
    if (s.phase === "round") {
      add("time", "+20 seconds");
      if (s.round.mode === "guess") {
        if (!s.viewer.secret_prompt && s.round.clues.length < s.round.clue_count) add("hint", "Free clue");
      } else if (!s.family.buddy) add("help", "Call a helper");
    }
    if (s.phase === "reveal" && p.retry && s.last_result?.outcome !== "correct")
      add("retry", "Second chance · fresh card");
    return available.length
      ? `<div class="power-strip"><small>Once each game</small>${available.join("")}</div>`
      : "";
  }
  function panel(s) {
    const p = s.party;
    if (!p?.marks) return "";
    return `<strong>Parent controls</strong>
   ${role === "host" && s.viewer.is_host ? btn("Replace phone", "replace-family") + `<a class="bee-button secondary" target="_blank" rel="noopener" href="${gameBase}/display/${encodeURIComponent(code)}">Open TV</a>` : ""}
   ${p.untimed ? "" : btn(p.adaptive ? "Use fixed time from next turn" : "Adapt time from next turn", "adaptive", !p.adaptive)}
   ${btn(p.auto ? "Use manual next" : "Auto next · 5s", "auto", !p.auto)}
   ${s.phase === "prepare" && !p.finale ? `<strong>Change ${escapeHTML(s.family.lead)}’s level &amp; redeal</strong>${["Little Sparks", "Kids", "Whole Family", "Bible Experts"].map((label, i) => btn(label, "assist-level", ["little", "kids", "family", "expert"][i])).join("")}` : ""}
   ${s.phase === "round" && !p.untimed && !p.spent.includes("time") ? btn("Add 20 seconds", "power", "time") : ""}
   ${s.phase === "reveal" && p.undo ? btn("Correct score", "undo") : ""}
   ${s.phase === "prepare" && !p.studio && !p.finale ? btn("Switch activity", "change-mode") : ""}
   ${s.phase === "prepare" && p.can_swap ? btn("Skip this prompt", "swap") : ""}
   <small>Gold requires solving the finale. Earn 10 extra points from the third solve in a row. Use one shared power of each kind. A retry uses this seat’s swap.</small>`;
  }
  function reveal(s) {
    if (!s.party?.marks) return "";
    const p = s.party,
      control = role !== "display" && s.show.remote;
    return `<div class="advance-bar">
    ${p.advance ? `<span data-advance></span> ${control ? btn("Hold", "hold") : ""}` : ""}
    ${control && p.undo ? btn(s.last_result?.outcome === "correct" ? "Undo · mark passed" : "Undo · mark correct", "undo") : ""}
    </div>${powers(s)}`;
  }
  function update(s) {
    if (!s?.party?.marks) return;
    const now = Date.now() / 1000,
      p = s.party;
    if (s.phase === "reveal") {
      if (p.undo && now > p.undo)
        document.querySelectorAll('[data-show="undo"]').forEach((b) => (b.hidden = true));
      if (p.advance) {
        const left = Math.ceil(p.advance - now);
        app
          .querySelectorAll("[data-advance]")
          .forEach((el) => (el.textContent = left > 0 ? `Next in ${left}s` : "Next up…"));
        if (
          left <= 0 &&
          !sending &&
          role === "player" &&
          s.viewer.controller_role === "couch" &&
          !document.hidden
        ) {
          sending = true;
          NightShow.send("advance", null).finally(() =>
            setTimeout(() => {
              sending = false;
            }, 1200),
          );
        }
      }
    }
    if (s.phase === "round" && (s.round_deadline || p.untimed)) {
      const elapsed = p.untimed ? now - p.started : Math.max(0, s.timer_seconds - (s.round_deadline - now));
      const order = s.family.order;
      const pen = app.querySelector("#draw-canvas");
      if (pen && p.special === "relay")
        pen.dataset.artist = Math.min(order.length - 2, Math.max(0, Math.floor(elapsed / 8)));
      const index = (s.round_index + Math.min(order.length - 2, Math.floor(elapsed / 8))) % order.length;
      app
        .querySelectorAll("[data-relay]")
        .forEach(
          (el) =>
            (el.textContent =
              order[index] +
              " draws · " +
              order[(s.round_index + order.length - 1) % order.length] +
              " guesses"),
        );
      const mystery = app.querySelector("[data-mystery]");
      if (mystery)
        mystery.textContent =
          elapsed < s.timer_seconds / 2
            ? "Show in " + Math.ceil(s.timer_seconds / 2 - elapsed) + "s"
            : "Show everyone now!";
      if (p.special === "finish") {
        const remaining = Math.ceil(s.timer_seconds / 2 - elapsed);
        app
          .querySelectorAll("[data-finish]")
          .forEach(
            (el) =>
              (el.textContent =
                remaining > 0
                  ? "Pass the sketch in " + remaining + "s"
                  : "Hand the phone to " + order[(s.round_index + 1) % order.length] + " to finish!"),
          );
      }
      if (p.special === "mystery" && !p.single)
        app.querySelector(".draw-display-panel")?.classList.toggle("secret-ink", elapsed < s.timer_seconds / 2);
      if (p.special === "memory") app.classList.toggle("remember", elapsed > 6);
    }
  }
  function decorate(s) {
    const active = !!s.party?.marks;
    document.body.classList.toggle("adventure", active);
    app.classList.remove("remember");
    if (!active) return;
    document.body.dataset.world = s.party.finale || s.phase === "finished" ? "final" : s.round.mode;
    const tv = role === "display";
    StoryTrail.mount(s, tv);
    if (s.phase === "prepare" && !tv && app.querySelector(".circle-buttons")) {
      app
        .querySelector(".circle-handoff h1")
        ?.insertAdjacentHTML("beforebegin", avatar(s, s.round_index % s.family.order.length));
      app.querySelector(".circle-buttons").insertAdjacentHTML("beforeend", powers(s));
    }
    if (s.phase === "prepare" && !tv && s.party.special === "lineup") {
      app.querySelector(".circle-handoff p")?.insertAdjacentHTML("afterend", team(s));
    }
    if (s.phase === "round") {
      if (s.party.special === "lineup" && !s.party.journey) {
        const order = challenge(s);
        const answer = order.map((_, i) => escapeHTML(s.family.order[order.indexOf(i)])).join(" → ");
        app
          .querySelector(".act-round-stage,.display-stage")
          ?.insertAdjacentHTML("afterbegin", `<strong class="line-answer">Story order · ${answer}</strong>`);
      }
      if (s.party.special === "memory" && (tv || s.party.single)) {
        app.querySelector(".guess-clues")?.insertAdjacentHTML(
          "beforebegin",
          `<div class="memory-row">${challenge(s)
            .slice(0, 3)
            .map((i) => avatar(s, i))
            .join("")}</div>`,
        );
      }
      if (s.party.special === "relay")
        app
          .querySelector(".act-round-stage,.display-stage")
          ?.insertAdjacentHTML("afterbegin", "<strong data-relay></strong>");
      if (!tv) app.querySelector(".circle-progress")?.insertAdjacentHTML("afterend", powers(s));
    }
    if (["lobby", "finished"].includes(s.phase)) {
      const title = app.querySelector("h1");
      if (title && s.phase === "finished") {
        title.textContent = [
          "Adventure complete!",
          "Bronze · Together!",
          "Silver · Amazing teamwork!",
          "Gold · Family champions!",
        ][s.party.medal];
        title.insertAdjacentHTML("afterend", journey(s));
      }
      title?.insertAdjacentHTML("afterend", team(s));
    }
    if (s.phase === "reveal") {
      if (s.party.special === "memory" && !s.party.journey)
        app.querySelector(".circle-story")?.insertAdjacentHTML(
          "beforeend",
          `<div class="memory-row">${challenge(s)
            .slice(0, 3)
            .map((i) => avatar(s, i))
            .join("")}</div>`,
        );
      app.querySelector(".act-display-reveal,.act-reveal-stage")?.insertAdjacentHTML("beforeend", reveal(s));
    }
    helper(s);
    update(s);
  }
  function helper(s) {
    document.querySelector(".helper-cover")?.remove();
    if (role === "player" && s.viewer.helper_answer) {
      document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="helper-cover"><div><strong>For your helper only</strong><h2>${escapeHTML(s.viewer.helper_answer)}</h2>${btn("Hide and continue", "hide-helper")}</div></div>`,
      );
    }
  }
  window.addEventListener("DOMContentLoaded", () => setInterval(() => update(latestState), 250));
  return { team, journey, panel, decorate, helper, powers };
})();

// Practice uses local sample content only. A real card never enters the lobby.
const StoryTrail = (() => {
  let speech, practice;
  function stop() {
    if (speech) window.speechSynthesis?.cancel();
    speech = null;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
  function rehearse() {
    practice?.remove();
    practice = document.createElement("dialog");
    practice.className = "practice-turn";
    document.body.append(practice);
    const steps = [
      ["Pass to the artist", "Only the artist should see the next screen.", "Peek at a practice card"],
      ["Sun", "Hide the card. Draw a circle with rays in the air while everyone guesses.", "Hide & play"],
      [
        "What’s in the sky?",
        "Have everyone call out an idea. Check together when you agree.",
        "Check the answer",
      ],
      [
        "Sun ☀",
        "Tap Correct or Pass after a real turn. Hold the reveal for more time, or undo a mistaken score.",
        "Back to the lobby",
      ],
    ];
    function step(i) {
      const [title, detail, label] = steps[i];
      practice.innerHTML = `<small>Practice · ${i + 1} / 4 · No points</small><h2>${title}</h2><p>${detail}</p><button class="bee-button primary">${label}</button><button class="text-button">Skip practice</button>`;
      practice.querySelector("button").onclick = () => (i === 3 ? practice.close() : step(i + 1));
      practice.querySelector(".text-button").onclick = () => practice.close();
      practice.querySelector("button").focus();
    }
    step(0);
    practice.showModal();
  }
  function picture(s) {
    const reveal = s.phase === "reveal";
    const j = s.party.journey;
    const tiles = j?.easy
      ? [8, 10, 11, 12]
      : j?.level === "little" && !s.party.finale
        ? [4, 7, 10, 12]
        : j?.level === "expert" && !s.party.finale
          ? [1, 3, 6, 12]
          : [2, 5, 8, 12];
    const count = reveal ? 12 : tiles[Math.min(3, s.round.clue_index)];
    const order = [1, 10, 4, 7, 2, 9, 0, 11, 6, 5, 3, 8];
    return `<div class="picture-board" role="img" aria-label="${reveal ? escapeHTML(s.round.answer) : count + " of 12 tiles uncovered"}" style="background-image:url(/static/adventure/panel-${s.party.art}.svg)">${order.map((i) => `<i class="${i < count ? "open" : ""}"></i>`).join("")}</div>`;
  }
  let pendingTwist = null;
  function syncDrawingChoice(state) {
    const select = app.querySelector(".twist-pick select");
    if (!select) return;
    const busy = pendingTwist && pendingTwist.key === state.show?.key;
    select.value = (busy ? pendingTwist.value : state.party.special) || "classic";
    select.disabled = Boolean(busy);
    select.setAttribute("aria-busy", String(Boolean(busy)));
    for (const b of app.querySelectorAll('[data-show="uncover"],[data-show="swap"],[data-show="buddy"]')) {
      if (busy && !b.disabled) {
        b.disabled = true;
        b.dataset.savingChoice = b.textContent;
        if (b.dataset.show === "uncover") b.textContent = "Saving drawing choice…";
      } else if (!busy && b.dataset.savingChoice) {
        b.disabled = false;
        b.textContent = b.dataset.savingChoice;
        delete b.dataset.savingChoice;
      }
    }
  }
  function mount(s, tv) {
    const p = s.party,
      phone = !tv && s.viewer.controller_role === "couch";
    const stage = app.querySelector(".display-stage,.game-stage");
    if (s.phase !== "lobby") practice?.close();
    if (s.phase === "lobby") {
      const start = app.querySelector("#start-game");
      if (phone && start) {
        start.insertAdjacentHTML(
          "afterend",
          '<button class="bee-button secondary" id="practice-turn">Try a practice turn</button>',
        );
        app.querySelector("#practice-turn").onclick = rehearse;
      }
      if (tv)
        app
          .querySelector("h1")
          ?.insertAdjacentHTML(
            "afterend",
            `<div class="trail-ribbon">${escapeHTML(p.route?.name || "Mixed adventure")} · ${s.family.order.length} players · ${s.round_total} cards<br>Pass the phone · Keep the card secret · Guess out loud</div>`,
          );
    }
    if (p.single && phone) {
      if (s.phase === "lobby") {
        app.querySelector("h1").textContent = "Pass & play";
        app.querySelector(".room-ready-checklist")?.remove();
        const controls = app.querySelector(".judge-controls");
        if (controls) app.querySelector(".lobby-stage").append(controls);
        app.querySelector(".lobby-stage h1 + p").textContent =
          "Pass this device to " + s.family.lead + ". Peek in private, then turn the screen toward everyone.";
      }
      if (s.phase === "prepare") {
        const rule = app.querySelector(".circle-handoff p");
        if (s.round.mode === "draw" && !p.special)
          rule.textContent = "Draw without letters or numbers. Hold the screen where everyone can see.";
        if (s.round.mode === "guess")
          app.querySelector("#ready-round").textContent = "Face the screen out · Start";
      }
      if (s.phase === "round" && p.special === "mystery")
        stage.insertAdjacentHTML("afterbegin", "<strong data-mystery></strong>");
    }
    if (s.phase === "prepare") {
      const route = p.route;
      const notes = [route && `${route.name} · ${route.step}/3 · ${route.title}`, p.pace_note].filter(Boolean);
      if (notes.length)
        app
          .querySelector(".round-meta")
          ?.insertAdjacentHTML("afterend", `<div class="trail-ribbon">${escapeHTML(notes.join(" • "))}</div>`);
      if (p.special === "finish")
        app.querySelector(".circle-handoff p").textContent =
          "Only " +
          s.family.lead +
          " and " +
          s.family.order[(s.round_index + 1) % s.family.order.length] +
          " look at the phone.";
      if (phone && s.round.mode === "draw" && !s.family.opened && !p.risk) {
        app.querySelector(".circle-buttons").insertAdjacentHTML(
          "beforeend",
          `<label class="twist-pick">Drawing challenge <select>${[
            "classic",
            ...(p.journey?.voyage ? ["mural"] : []),
            ...(p.journey?.stage ? ["sprint"] : []),
            ...(p.journey ? ["paper", "mirror", "back", "combine", "telephone", "detective"] : []),
            "relay",
            "blind",
            "finish",
            "trio",
            "line",
            "mystery",
            "doodle",
          ]
            .filter((k) => !p.single || k !== "blind")
            .map(
              (k) =>
                `<option value="${k}" ${k === (p.special || "classic") ? "selected" : ""}>${partyNames[k]?.[0] || "Free sketch"}</option>`,
            )
            .join("")}</select></label>`,
        );
        syncDrawingChoice(s);
        app.querySelector(".twist-pick select").onchange = async (e) => {
          const value = e.target.value;
          // A second command sent with the previous revision loses the tap
          // that should reveal the card. Never save the same choice twice.
          if (value === (s.party.special || "classic") || pendingTwist?.key === s.show.key) return;
          const request = pendingTwist = {key: s.show.key, value};
          syncDrawingChoice(s);
          try { await NightShow.send("twist", value); }
          finally {
            if (pendingTwist === request) {
              pendingTwist = null;
              syncDrawingChoice(latestState);
            }
          }
        };
      }
      const secret = app.querySelector(".secret-prompt-card");
      if (phone && secret && s.viewer.secret_prompt && window.speechSynthesis) {
        secret.insertAdjacentHTML(
          "beforeend",
          '<button type="button" class="listen-private">Read privately · headphones</button>',
        );
        secret.querySelector("button.listen-private").onclick = () => {
          if (speech) {
            stop();
            return;
          }
          if (!confirm("This phone will say the secret aloud. Are your headphones connected?")) return;
          const card = s.viewer.secret_prompt;
          speech = new SpeechSynthesisUtterance(
            [
              card.answer,
              card.instruction,
              card.forbidden_words.length ? "Avoid saying " + card.forbidden_words.join(", ") : "",
            ].join(". "),
          );
          speech.rate = 0.85;
          const current = speech;
          speech.onend = speech.onerror = () => {
            if (speech === current) speech = null;
          };
          window.speechSynthesis.speak(speech);
        };
      }
    }
    if (s.phase === "round") {
      if ((tv || p.single) && p.art) {
        const clues = app.querySelector(".guess-clues");
        if (clues) {
          const wrap = document.createElement("div");
          wrap.className = "picture-puzzle";
          clues.replaceWith(wrap);
          wrap.innerHTML = picture(s);
          const side = document.createElement("div");
          side.append(clues);
          wrap.append(side);
          if (tv) app.querySelector(".display-prompt").textContent = "Picture reveal";
        }
      }
      if (phone && p.art && !p.single)
        app
          .querySelector(".guess-clues")
          ?.insertAdjacentHTML("beforebegin", "<small>Look at the TV · Each clue uncovers more tiles</small>");
      if (tv && ["telephone", "back", "paper"].includes(p.special))
        app.querySelector(".draw-display-panel")?.classList.add("secret-ink", "private-sketch");
      if (tv && p.special === "mystery") app.querySelector(".draw-display-panel")?.classList.add("secret-ink");
      if (p.special === "finish") stage?.insertAdjacentHTML("afterbegin", "<strong data-finish></strong>");
    }
    if (s.phase === "reveal") {
      const story = app.querySelector(".circle-story");
      if (p.beat && story) story.textContent = p.beat;
      if ((tv || p.single) && p.art && s.round.mode !== "draw")
        app.querySelector(".celebration-mark")?.replaceWith(
          Object.assign(document.createElement("img"), {
            className: "story-art",
            src: `/static/adventure/panel-${p.art}.svg`,
            alt: s.round.answer,
          }),
        );
    }
    if (s.phase === "finished" && tv && s.show.drawings.length) {
      const done = s.show.votes >= s.family.order.length;
      app
        .querySelector("h1")
        ?.insertAdjacentHTML(
          "afterend",
          `<div class="trail-ribbon">${done ? "Family favorites · " + s.show.favorites.map((id) => "#" + id).join(" & ") : "Pass the phone to vote · " + s.show.votes + " / " + s.family.order.length}</div>`,
        );
    }
  }
  return { mount, stop };
})();
