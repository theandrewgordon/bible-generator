"use strict";

const NightShow = (() => {
  const mascots = {
    Lion: "🦁",
    Dolphin: "🐬",
    Falcon: "🦅",
    Bear: "🐻",
    Fox: "🦊",
    Turtle: "🐢",
    Owl: "🦉",
    Tiger: "🐯",
  };
  const colors = {
    Gold: "#ffda67",
    Blue: "#9edaff",
    Coral: "#ffb49a",
    Mint: "#87eed0",
    Purple: "#cab2ff",
    Rose: "#ffaacc",
  };
  const options = {
    mascot: Object.keys(mascots),
    color: Object.keys(colors),
    sound: ["Brass", "Bells", "Arcade", "Harp"],
    entrance: ["Bounce", "Glide", "Spin", "Rise"],
  };
  const esc = (value) => escapeHTML(value);
  let panelOpen = false,
    sequence = "",
    replay = 0;
  const name = (s, k) => s.teams.find((t) => t.id === k)?.name || k;
  function identity(s, k) {
    const style = s.show.styles[k];
    return `<section class="club" style="--club:${colors[style.color]}"><span>${mascots[style.mascot]}</span><div><b>${esc(name(s, k))}</b><small>${esc(style.motto)}</small></div></section>`;
  }
  function editor(s) {
    return `<details class="club-editor"><summary>Customize both teams</summary><form id="team-name-form">${s.teams
      .map(({ id, name }) => {
        const style = s.show.styles[id];
        return `<fieldset><legend>${esc(name)}</legend><label>Name<input required maxlength="18" name="${id}" value="${esc(name)}"></label>
     <label>Motto<input maxlength="36" name="${id}-motto" value="${esc(style.motto)}" placeholder="Together we shine!"></label>
     <div class="club-grid">${Object.entries(options)
       .map(
         ([key, list]) =>
           `<label>${key}<select name="${id}-${key}">${list.map((x) => `<option value="${x}" ${style[key] === x ? "selected" : ""}>${mascots[x] || ""} ${x}</option>`).join("")}</select></label>`,
       )
       .join("")}</div></fieldset>`;
      })
      .join("")}<button class="bee-button primary full">Save teams</button></form></details>`;
  }
  function teamData(form) {
    const data = { gold: form.get("gold"), blue: form.get("blue") };
    if (form.has("gold-motto")) {
      data.styles = {};
      for (const k of ["gold", "blue"])
        data.styles[k] = Object.fromEntries(
          [...Object.keys(options), "motto"].map((key) => [key, form.get(k + "-" + key)]),
        );
    }
    return data;
  }
  async function send(action, value, extra = {}) {
    try {
      await api("/api/family-game-night/rooms/" + encodeURIComponent(code) + "/show", {
        method: "POST",
        body: JSON.stringify({ action, value, key: latestState.show.key, ...extra }),
      });
      await refresh();
    } catch (e) {
      showToast(e.message);
      await refresh();
    }
  }
  const button = (label, action, value = null, pressed = null) =>
    `<button type="button" data-show="${action}" data-value="${esc(JSON.stringify(value))}" ${pressed === null ? "" : 'aria-pressed="' + pressed + '"'}>${esc(label)}</button>`;
  function special(s) {
    const tv = role === "display",
      d = s.show.duel;
    let content = "";
    if (!d)
      content = `<h1>Game paused</h1><p>${s.party?.disconnected?"Phone disconnected. Reopen the controller and tap Resume game.":"Take a break. Your time and scores are saved."}</p>${teamBoard(s, true)}`;
    else {
      const reveal = d.answer !== undefined;
      const entry = (k) =>
        !tv &&
        (s.viewer.controller_role === k ||
          s.viewer.is_host ||
          ["couch", "host"].includes(s.viewer.controller_role));
      const allowed = s.teams.filter((t) => entry(t.id) && !d.locked.includes(t.id));
      content = `<div class="duel-label">${d.sudden ? "Sudden death" : "Shared finale"} · Closest wins 100</div>
       <h1>${esc(d.question)}</h1>
       ${reveal ? `<p class="answer-number">${d.answer} <small>${esc(d.reference)}</small></p>` : ""}
       <div class="duel-teams">${s.teams.map((t) => `<article>${identity(s, t.id)}<strong>${reveal ? d.guesses[t.id] : d.locked.includes(t.id) ? "✓ Locked" : "Thinking…"}</strong></article>`).join("")}</div>
       ${reveal ? `<p>${d.winner ? esc(name(s, d.winner)) + " earns 100 points!" : "Equally close · No points"}</p>${teamBoard(s, true)}` : `<p>Keep guesses private until both teams lock in.</p>`}
       ${allowed.length ? `<form class="lock-answer" data-team="${allowed[0].id}" autocomplete="off"><label>Pass to ${esc(allowed[0].name)}<input type="number" min="0" max="9999" inputmode="numeric" required placeholder="Your number"></label><button class="bee-button primary">Lock in</button></form>` : ""}
       ${!tv && reveal && s.show.remote ? button(s.teams[0].score === s.teams[1].score ? "Next tiebreaker" : "See results", "duel-next") : ""}`;
    }
    app.innerHTML = `<section class="${tv ? "display-stage" : "game-stage"} show-panel showdown">${content}</section>`;
    const form = app.querySelector(".lock-answer");
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        const value = form.querySelector("input").valueAsNumber;
        form.reset();
        form.querySelector("input").blur();
        send("lock", value, { team: form.dataset.team });
      };
  }
  function ballot(s, category, items) {
    if (!s.show.voter || role === "display" || !items.length) return "";
    return `<div class="ballot" data-category="${category}">${items.map(([id, label]) => button((s.show.ballots[category] === id ? "✓ " : "") + label, "vote", id, s.show.ballots[category] === id)).join("")}</div>`;
  }
  function guesses(s) {
    const result = s.last_result;
    if (s.phase !== "reveal" || result?.mode !== "draw") return;
    const tv = role === "display";
    const counts = new Map();
    for (const guess of result.guesses || []) counts.set(guess, (counts.get(guess) || 0) + 1);
    for (const guess of result.wrong || []) if (!counts.has(guess)) counts.set(guess, 1);
    const spoken = !tv && s.show.remote && s.control_mode !== "hosted";
    if (!counts.size && !spoken) return;
    const html = `<section class="guess-wall show-panel"><b>What we guessed</b>
    <div>${[...counts].map(([guess, n]) => `<span>${esc(guess)}${n > 1 ? " ×" + n : ""}</span>`).join("")}</div>
    ${s.show.funny?.length ? `<strong>😂 Funniest guess · ${esc(s.show.funny.join(" & "))}</strong>` : ""}
    ${spoken ? `<form class="spoken"><input aria-label="Funny guess" placeholder="Funny guess (no names)" maxlength="18" required><button>Add</button></form>` : ""}
    ${
      !tv && result.wrong?.length
        ? "<p>Vote for the funniest guess</p>" +
          ballot(
            s,
            "fun" + s.round_index,
            result.wrong.map((x) => [x, x]),
          )
        : ""
    }
    </section>`;
    app.querySelector(".draw-display-panel")?.insertAdjacentHTML("afterend", html);
    const form = app.querySelector(".spoken");
    if (form)
      form.onsubmit = (e) => {
        e.preventDefault();
        form.querySelector("input").blur();
        send("spoken", form.querySelector("input").value.trim());
      };
  }
  function awards(s) {
    const { drawings, awards } = s.show;
    const people = s.team_mode ? s.teams : s.players.filter((p) => !p.is_controller);
    const form = `<section class="show-panel ceremony">
    ${
      s.party?.marks && drawings.length
        ? s.show.votes>=s.family.order.length ? `<h2>Family favorites · ${s.show.favorites.map(id=>"#"+id).join(" & ")}</h2>`
        : s.viewer.controller_role==="couch" ? `<h2>Pass to ${esc(s.family.order[s.show.votes])} · Pick a masterpiece</h2><div data-seat="${s.show.votes}">${ballot(s,"art",drawings.map(d=>[String(d.round),"#"+d.round+" · "+d.answer]))}</div>` : ""
        : s.show.voter && drawings.length
        ? `<h2>Masterpiece of the Night</h2>${ballot(
            s,
            "art",
            drawings.map((d) => [String(d.round), "#" + d.round + " · " + d.answer]),
          )}`
        : ""
    }
    ${
      !s.family && s.show.voter && people.length
        ? `<h2>Vote for Team Spirit</h2>${ballot(
            s,
            "spirit",
            people.map((p) => [p.id, p.name]),
          )}`
        : ""
    }
    <div class="certificates">${awards.map((a) => `<article><small>✦ Faith Sparks · Family Game Night ✦</small><h2>${esc(a.title)}</h2><strong>${esc(a.who)}</strong><p>${esc(a.detail)}</p></article>`).join("")}</div>
    ${button("Print certificates", "print")}</section>`;
    if (s.family) return app.querySelector(".next-game-actions")?.insertAdjacentHTML("afterend", form);
    app.querySelector(".finished-stage h1")?.insertAdjacentHTML("afterend", form);
  }
  function remote(s) {
    const { tv, awards, favorites } = s.show;
    const phase = s.phase;
    const connected = s.players.filter((p) => p.connected && !p.away);
    const menu = document.createElement("details");
    menu.className = "night-remote show-panel";
    menu.open = panelOpen || phase === "paused";
    menu.innerHTML = `<summary>${s.party?.single?"Parent controls":s.party?.marks?"Parent & TV":"TV remote"}</summary><div>
   ${s.party?.marks?Adventure.panel(s):""}
   <strong ${s.party?.single?"hidden":""}>TV ${s.show.display_online ? "online" : "not detected"} · ${connected.filter((p) => p.id !== "couch-blue-team").length} connected · ${esc(code)}</strong>
   <small>${s.family ? s.family.order.map(esc).join(" → ") : s.players
     .filter((p) => p.id !== "couch-blue-team")
     .map((p) => esc(p.name) + (p.connected && !p.away ? " ✓" : " · offline"))
     .join(" · ")}</small>
   ${phase === "round" ? button("Pause game", "pause") : phase === "paused" ? button("Resume game", "resume") : ""}
   ${phase === "lobby" && s.control_mode === "hosted" ? button(tv.qr === false ? "Show join QR" : "Hide join QR", "qr", tv.qr === false) : ""}
   ${!s.party?.single && phase === "reveal" && s.last_result?.mode === "draw" ? button("Replay drawing", "replay") : ""}
   ${!s.party?.single && phase === "finished" ? button("Podium", "page", "podium") + button("Awards · start", "page", 0) + button("Next award", "page", Number.isInteger(tv.page) ? (tv.page + 1) % awards.length : 0) + (s.show.drawings.length ? button(tv.page === "gallery" && s.show.drawings.length > 1 ? "Next drawing" : "Open gallery", "page", "gallery") : "") + (favorites.length ? button("Replay masterpiece", "page", "masterpiece") : "") : ""}
   ${s.party?.single?button("Reduce motion","motion",!tv.motion,!!tv.motion):["music", "effects", "motion"].map((key, i) => button(["Music", "Sound effects", "Reduce motion"][i], key, !tv[key], !!tv[key])).join("")}
   <small ${s.party?.single?"hidden":""}>Tap the TV once to allow audio. Device motion preferences always apply.</small>
   ${!["finished", "lobby"].includes(phase) ? button("End game", "end") : ""}
   </div>`;
    menu.ontoggle = () => {
      if (menu.isConnected) panelOpen = menu.open;
    };
    document.body.append(menu);
  }
  function stage(s) {
    const tv = s.show.tv;
    GameStage.sync(tv);
    if (s.phase === "lobby" && tv.qr === false) app.querySelector(".display-join-row img")?.remove();
    const intro = s.phase === "lobby" || s.phase === "prepare";
    if (intro && s.team_mode && !s.family)
      app
        .querySelector("h1")
        ?.insertAdjacentHTML(
          "afterend",
          `<div class="team-entry">${s.teams.map((t) => identity(s, t.id)).join("")}</div>`,
        );
    if (s.phase === "reveal" && tv.replay && replay !== tv.replay) GameInk.replay();
    replay = tv.replay || 0;
    if (s.phase !== "finished") return;
    if (tv.page === "podium") window.scrollTo(0, 0);
    const page = tv.page;
    if (Number.isInteger(page)) {
      const card = s.show.awards[page];
      if (!card) return;
      app.innerHTML = `<section class="display-stage prize"><small>Family Game Night · ${page + 1} of ${s.show.awards.length}</small><div>🏆</div><h1>${esc(card.title)}</h1><strong>${esc(card.who)}</strong><p>${esc(card.detail)}</p></section>`;
      const token = s.completion_number + ":" + tv.slide;
      if (sequence !== token) {
        GameStage.fanfare(app.firstChild);
        sequence = token;
      }
    } else if (page === "gallery" || page === "masterpiece") GameInk.present(page, s.show.favorites, tv.slide);
  }
  function render(s) {
    document.querySelector(".night-remote")?.remove();
    if (!s.show) return;
    if (role === "display") stage(s);
    else {
      if (s.show.remote) remote(s);
      if (s.phase === "finished") awards(s);
      if (s.phase === "lobby" && s.show.competition && s.round_total % 2)
        app
          .querySelector(".lobby-stage h1")
          ?.insertAdjacentHTML("afterend", "<p>Seven turns each, then a shared number challenge.</p>");
    }
    guesses(s);
    app.querySelectorAll(".act-display-team,.team-score-card").forEach((card) => {
      const k = card.classList.contains("team-gold") ? "gold" : "blue",
        style = s.show.styles[k];
      card.style.setProperty("--club", colors[style.color]);
      card.classList.add("custom-team");
      const icon = card.querySelector(".mascot");
      if (icon) icon.textContent = mascots[style.mascot];
    });
    const key = s.phase + ":" + s.round_index + ":" + s.completion_number;
    if (sequence !== key && ["prepare", "round", "lobby"].includes(s.phase)) {
      if (!GameStage.quietMotion())
        app.querySelectorAll(".club,.act-display-team").forEach((card, i) => {
          const style = s.show.styles[s.teams[i % 2]?.id];
          if (style) card.dataset.entrance = style.entrance;
        });
      sequence = key;
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-show]");
    if (!b) return;
    const action = b.dataset.show;
    if (action === "replace-family") {
      if (confirm("Disconnect the old phone and create a new private invite?")) recoverController("couch");
      return;
    }
    if (action === "print") return window.print();
    if (action === "end") {
      if (confirm("End this game and show results?")) hostAction("end");
      return;
    }
    if (["change-mode","assist-level","swap","power","hold","undo","pause","resume"].includes(action)) panelOpen=false;
    send(action, JSON.parse(b.dataset.value ?? "null"), { tag:document.querySelector("#art-tag")?.value, seat:Number(b.closest("[data-seat]")?.dataset.seat),category: b.closest("[data-category]")?.dataset.category });
  });
  return { render, editor, teamData, special, send };
})();
