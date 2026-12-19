"use strict";
const Everybody = (() => {
  const esc = (v) => escapeHTML(String(v));
  const find = (q) => app.querySelector(q);
  let rotation,
    page = 0,
    lastFinish = "",
    medal = 0,
    selected = [],
    stepKey = "",
    lastPhase = "",
    artPage = 0;
  const stageButton = (title, value) =>
    `<button class="bee-button primary" data-show="stage" data-value="${esc(JSON.stringify(value))}">${title}</button>`;
  function map(s) {
    const p = s.party;
    return `<div class="story-map">${p.map.map((label, i) => `<div class="${i === p.chapter ? "here" : i < p.chapter || s.phase === "finished" ? "visited" : ""}"><img src="/static/adventure/panel-${p.map_art[i]}.svg" alt=""><b>${i < p.chapter || s.phase === "finished" ? "✓ " : i + 1 + " · "}${esc(label)}</b></div>`).join("")}</div>`;
  }
  function challenge(s, phone) {
    const c = s.party.challenge;
    if (!c || c.step >= 3) return;
    const key = s.show.key;
    if (key !== stepKey) {
      selected = [];
      stepKey = key;
    }
    const lead = s.family.order;
    const tasks = [
      ["Everybody act!", `Recreate “${esc(c.act)}” together. Freeze for three seconds!`],
      ["Pass the picture", `Draw “${esc(c.draw)}” in the air. ${esc(lead[0])} starts. Everyone adds one line.`],
      ["Time travelers", "Put these three answers in the order you played them."],
    ];
    const [title, detail] = tasks[c.step];
    const stage = find(".circle-handoff");
    stage.classList.add("team-challenge");
    stage.innerHTML = `<div class="quest-kicker">FAMILY CHALLENGE · ${c.step + 1} / 4</div>
   <div class="quest-stars">${"★".repeat(c.stars) + "☆".repeat(3 - c.stars)}</div>
   <h1>${title}</h1><p>${detail}</p>
   ${c.step === 2 ? `<div class="order-puzzle">${c.choices.map((word, i) => `<button data-choice="${i}" ${phone ? "" : "disabled"}>${esc(word)}</button>`).join("")}</div>` : Adventure.team(s)}
   <strong>Earn 25 points together · Aim for 10 seconds</strong>
   ${phone ? `<div class="stage-actions">${c.step < 2 ? stageButton("We did it!", "done") : '<button id="order-check" disabled class="bee-button primary">Check order</button>'}${stageButton("Skip", "skip")}</div>` : "<small>Continue on the family phone</small>"}`;
    if (phone && c.step === 2) {
      const paint = () => {
        stage.querySelectorAll("[data-choice]").forEach((b, i) => {
          const pos = selected.indexOf(i);
          b.textContent = (pos < 0 ? "" : pos + 1 + " · ") + c.choices[i];
          b.setAttribute("aria-pressed", String(pos >= 0));
        });
        find("#order-check").disabled = selected.length !== 3;
      };
      stage.querySelectorAll("[data-choice]").forEach(
        (b, i) =>
          (b.onclick = () => {
            selected = selected.includes(i) ? selected.filter((x) => x !== i) : [...selected, i];
            paint();
          }),
      );
      find("#order-check").onclick = () => {
        const answer = selected.map((i) => c.choices[i]);
        selected = [];
        paint();
        NightShow.send("stage", answer);
      };
      paint();
    }
  }
  function prepare(s, tv, phone) {
    const p = s.party,
      h = find(".circle-handoff");
    if (!h) return;
    if (p.challenge && p.challenge.step < 3)
      return p.journey ? FamilyJourney.finale(s, phone, h) : challenge(s, phone);
    if (p.finale)
      h.querySelector(".party-banner").textContent =
        `Final picture · ${p.stars} stars banked · Solve for 200 more!`;
    if (["director", "chain"].includes(p.special))
      h.querySelector("p").textContent =
        s.family.lead +
        " and " +
        s.family.order[(s.round_index + s.family.order.length - 1) % s.family.order.length] +
        " peek together.";
    if (!p.special && !p.finale)
      h.querySelector(".party-banner").textContent = "Youngest guesses first · Then everyone joins in";
    if (p.recovery)
      h.querySelector(".party-banner").insertAdjacentHTML("afterbegin", "<b>Team rescue · +50 extra! </b>");
    if ((!p.journey || p.intro) && !s.viewer.secret_prompt && (tv || p.single))
      h.querySelector(".round-meta").insertAdjacentHTML("afterend", map(s));
    if (p.intro && !s.viewer.secret_prompt) {
      h.querySelector(".party-banner").insertAdjacentHTML(
        "beforebegin",
        `<div class="chapter-intro">${esc(p.intro)} ${phone && window.speechSynthesis ? '<button id="tell-story" aria-label="Read the story aloud">▶ Listen</button>' : ""}</div>`,
      );
      const speak = find("#tell-story");
      if (speak)
        speak.onclick = () => {
          speechSynthesis.cancel();
          speechSynthesis.speak(new SpeechSynthesisUtterance(p.intro));
        };
    }
    if (!phone) return;
    const controls = find(".circle-buttons");
    if (!controls) return;
    const primary = controls.querySelector("#ready-round,[data-show=uncover]");
    if (primary) primary.classList.add("go-turn");
    if (s.viewer.secret_prompt) {
      h.classList.add("peeking");
      if (primary) primary.textContent = "Hide & play";
    } else if (primary && !p.finale && !s.round.mode.includes("guess")) primary.textContent = "Peek at my card";
  }
  function tick(s) {
    if (!s?.party?.festival) return;
    const left = s.round_deadline - Date.now() / 1000;
    document.body.classList.toggle("last-call", left > 0 && left <= 10);
    const intro = left > s.timer_seconds;
    app.inert = intro;
    document.body.classList.toggle("counting", intro);
    app.style.setProperty("--time", Math.max(0, Math.min(1, left / s.timer_seconds)) * 360 + "deg");
  }
  function reveal(s, tv, phone) {
    const stage = find(".act-display-reveal,.act-reveal-stage");
    const p = s.party;
    if (!stage) return;
    const diff = p.marks[p.medal] - s.family_score;
    const next =
      p.medal === 3
        ? "Gold secured!"
        : diff > 0
          ? `${diff} to ${["Bronze", "Silver", "Gold"][p.medal]}`
          : p.finale
            ? "Finale complete"
            : "Solve the finale for Gold";
    stage
      .querySelector("h1")
      .insertAdjacentHTML(
        "afterend",
        `<strong class="score-pop">+${s.last_result.points} · ${s.last_result.outcome !== "correct" && s.last_result.points ? "Team effort · " : ""}${next}</strong>`,
      );
    if (medal < p.medal) {
      stage.classList.add("new-medal");
      medal = p.medal;
    }
    if (!phone) return;
    const dock = find(".judge-controls");
    if (dock) {
      dock.classList.add("answer-dock");
      const bar = find(".advance-bar");
      if (bar) dock.prepend(bar);
      const nextButton = find("#next-round");
      if (nextButton && p.finale) nextButton.textContent = "Celebrate together";
    }
  }
  function gallery(s, tv) {
    const items = s.show.drawings;
    const per = tv ? 6 : 4;
    const pages = Math.ceil(items.length / per);
    if (!pages) return "";
    const first = (artPage % pages) * per;
    const pics = GameInk.pictures();
    return `<div class="art-grid">${items
      .slice(first, first + per)
      .map((d) => {
        const art = pics.find((p) => p.round === d.round);
        const complete = s.show.votes >= s.family.order.length;
        const index = (d.round - 1) % s.family.order.length;
        const tags = [
          ...new Set(
            Object.values(s.party.journey?.tags || {})
              .filter(([r]) => Number(r) === d.round)
              .map(([, t]) => t),
          ),
        ];
        const credit =
          complete && s.party.journey
            ? `<small><img alt="" src="/static/adventure/${s.party.avatars[index]}.svg"> ${esc(s.family.order[index])} ${tags.map(esc).join(" · ")}</small>`
            : "";
        const replay =
          credit && !tv && !GameStage.quietMotion() && art?.lines?.length
            ? `<button type="button" class="replay-art" data-replay="${d.round}">▶ Replay</button>`
            : "";
        return `<figure>${art ? `<img src="${esc(art.src)}" alt="">` : "<b>Sketch saved on the other screen</b>"}<figcaption>#${d.round} · ${esc(d.answer)}${credit}</figcaption>${replay}</figure>`;
      })
      .join(
        "",
      )}</div>${pages > 1 && !tv ? '<button type="button" class="bee-button secondary" id="browse-art">More sketches →</button>' : ""}`;
  }
  function finish(s, tv, phone) {
    const stage = find(".souvenir");
    if (!stage) return;
    const complete = s.show.votes >= s.family.order.length;
    const id = code + ":" + s.completion_number;
    if (lastFinish !== id) {
      lastFinish = id;
      page = 0;
      artPage = 0;
    }
    if (tv) {
      if (s.show.drawings.length && (!s.show.tv.page || s.show.tv.page === "podium")) {
        stage.classList.add("voting-board");
        stage.querySelector(".ink-gallery")?.remove();
        stage.insertAdjacentHTML("beforeend", gallery(s, true));
        if (s.show.drawings.length > 6) {
          rotation = setInterval(() => {
            const grid = stage.querySelector(".art-grid");
            if (!grid?.isConnected) return clearInterval(rotation);
            artPage++;
            grid.outerHTML = gallery(s, true);
          }, 6500);
        }
        const label = stage.querySelector(".trail-ribbon");
        if (label)
          label.textContent = complete
            ? "Family favorites · " + s.show.favorites.map((id) => "#" + id).join(" & ")
            : "Pass to " + s.family.order[s.show.votes] + " · Pick a favorite";
      }
      return;
    }
    if (!phone) return;
    const pages = ["Medal", "Vote", "Awards", "Story", "Again"];
    const buttons = find(".night-buttons"),
      ceremony = find(".ceremony"),
      reflection = find(".reflection"),
      awards = ceremony.querySelector("details");
    const vote = ceremony.querySelector("[data-seat]");
    const panel = document.createElement("div");
    panel.className = "steps-panel";
    const panes = pages.map(() => document.createElement("section"));
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Celebration");
    stage.prepend(panel);
    panel.append(nav, ...panes);
    const step = document.createElement("button");
    step.className = "bee-button primary step-forward";
    panel.append(step);
    const move = (i, q) => {
      for (const el of [...stage.querySelectorAll(q)]) panes[i].append(el);
    };
    move(0, ".night-medal,h1,.party-trail,.memory-stats");
    if (!s.show.drawings.length) panes[1].textContent = "No sketches this time. Try Drawing studio next!";
    else {
      panes[1].append(ceremony.querySelector("h2"));
      const art = document.createElement("div");
      panes[1].append(art);
      function showArt() {
        art.innerHTML = gallery(s, false);
        if (vote) {
          const buttons = vote.querySelectorAll("button");
          const first = (artPage % Math.ceil(buttons.length / 4)) * 4;
          const grid = art.querySelector(".art-grid");
          grid.dataset.seat = vote.dataset.seat;
          grid.dataset.category = "art";
          grid.querySelectorAll("figure").forEach((fig, i) => {
            const button = buttons[first + i].cloneNode(false);
            button.className = "pick-art";
            button.setAttribute("aria-label", "Vote for " + buttons[first + i].textContent);
            fig.replaceWith(button);
            button.append(fig);
          });
        }
        art.querySelectorAll("[data-replay]").forEach(
          (b) =>
            (b.onclick = () => {
              const lines = GameInk.pictures().find((item) => item.round === Number(b.dataset.replay)).lines;
              const canvas = Object.assign(document.createElement("canvas"), { width: 640, height: 420 });
              if (GameStage.quietMotion()) return;
              b.closest("figure").querySelector("img,canvas").replaceWith(canvas);
              GameInk.replay({ canvas, lines });
            }),
        );
        const more = art.querySelector("#browse-art");
        if (more)
          more.onclick = () => {
            artPage++;
            showArt();
          };
      }
      showArt();
    }
    panes[2].append(buttons.querySelector('[data-show="page"]'), awards);
    awards.open = true;
    panes[3].innerHTML = map(s);
    panes[3].append(reflection);
    move(3, ".learning-summary");
    panes[4].append(buttons.querySelector("#make-card"), buttons.querySelector("#play-again"));
    panes[4].insertAdjacentHTML(
      "beforeend",
      '<button class="bee-button secondary" id="new-story">Surprise us with a new story</button><a class="bee-button secondary" href="/family-game-night/play">Choose another adventure</a><a class="bee-button secondary" href="/family-game-night">Finish for tonight</a>',
    );
    move(4, ".ink-gallery,.game-feedback");
    stage.querySelectorAll(":scope > :not(.steps-panel,.encore,.spark-shower)").forEach((el) => el.remove());
    find("#new-story").onclick = () => hostAction("play-again", true);
    function go(n) {
      page = n;
      panes.forEach((pane, i) => (pane.hidden = i !== n));
      [...nav.children].forEach((b, i) => b.setAttribute("aria-current", String(i === n)));
      step.hidden = n === 4;
      step.textContent = [
        "Vote for a drawing",
        complete ? "See awards" : "Skip to awards",
        "Remember the story",
        "Save or play again",
      ][n];
      if (!s.show.drawings.length && n === 0) step.textContent = "See awards";
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    pages.forEach((name, i) => {
      const b = document.createElement("button");
      b.textContent = name;
      b.onclick = () => go(i);
      nav.append(b);
    });
    step.onclick = () => go(page === 0 && !s.show.drawings.length ? 2 : page + 1);
    go(page);
  }
  function render(s) {
    clearInterval(rotation);
    app.inert = false;
    document.body.classList.remove("counting");
    document.body.classList.toggle("everybody", !!s.party?.festival);
    if (!s.party?.festival) return;
    const tv = role === "display",
      phone = role === "player" && s.viewer.controller_role === "couch";
    document.body.dataset.play = s.phase;
    if (lastPhase !== s.phase && phone) window.scrollTo({ top: 0, behavior: "instant" });
    lastPhase = s.phase;
    if (s.phase === "lobby") {
      medal = 0;
      lastFinish = "";
      if (s.party.studio) find("h1").textContent = "Drawing studio";
    }
    if (s.phase === "prepare") prepare(s, tv, phone);
    if (s.phase === "round") {
      if (s.party.untimed) {
        find(".act-timer")?.remove();
        find(".studio-caption span")?.remove();
      } else tick(s);
      if (tv && ["act", "clue"].includes(s.round.mode)) {
        find(".display-prompt")?.insertAdjacentHTML("afterend", Adventure.team(s));
      }
    }
    if (s.phase === "reveal") reveal(s, tv, phone);
    if (s.phase === "finished") finish(s, tv, phone);
    if (s.party.journey) FamilyJourney.render(s, tv, phone);
  }
  return { render, tick };
})();
