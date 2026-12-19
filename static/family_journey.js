"use strict";
const FamilyJourney = (() => {
  const $ = (q) => app.querySelector(q),
    esc = (x) => escapeHTML(String(x));
  const avatar = (s, i) =>
    `<img alt="${esc(s.party.avatars[i])}" src="/static/adventure/${s.party.avatars[i]}.svg">`;
  const button = (title, action, value) =>
    `<button type="button" class="quest-action" data-show="${action}" data-value="${esc(JSON.stringify(value))}">${esc(title)}</button>`;
  const titles = [
    "Creation",
    "Noah’s ark",
    "Moses at the sea",
    "David & Goliath",
    "Jesus’ birth",
    "The empty tomb",
  ];
  const tasks = {
    sketch: [
      "Everybody draws",
      "Draw the answer on paper or trace it in the air together. Count to three and reveal!",
    ],
    freeze: [
      "Family freeze",
      "Make a scene around this answer. Pose together, seated or standing. Hold for three seconds!",
    ],
    choose: [
      "Would you rather?",
      "Explore inside this story or bring its characters home for dinner? Point left or right. Tell us why.",
    ],
    sounds: ["Sound effects", "Add a different sound to our scene. Play all the sounds together at the end."],
    find: [
      "Find something",
      "Point to a nearby object that reminds you of this answer. Explain your connection.",
    ],
    build: ["Build our story", "Add one sentence about this answer to our family story."],
    story: ["Complete the story", "Add the next sentence. The last person gives the story an ending."],
    memory: ["Animal detectives", "Tap the three friends in the order you saw them."],
    lineup: ["Check the line", "Tap each player in Bible story order, earliest first."],
    orchestra: ["Family orchestra", "Each person repeats a sound. Let the guesser conduct the big finish!"],
    relay: ["Gallery tour", "Point out the part each artist added and give them a cheer."],
    finish: ["Two artists, one picture", "Find the starter lines. Show what the second artist added."],
    sculpture: ["Living statues", "Everyone copy the pose. Freeze for three seconds!"],
    director: ["Director’s cut", "Switch roles and recreate the pose together."],
    chain: ["Clue chain", "Pass one new clue around the circle."],
    vote: ["Show of hands", "Vote together. Which clue helped the most?"],
    telephone: [
      "Picture telephone",
      "The last player says the message aloud. Compare it with the original picture.",
    ],
    mirror: ["Mirror check", "Compare the two sides. What matches? What changed?"],
    back: ["Back-to-back reveal", "Show both drawings. Find one detail you both got right."],
    combine: ["Silly combination", "Name the extra part. Show us how the new creation moves."],
    detective: ["Missing piece", "Everyone point to the missing part. Draw it in the air."],
    paper: ["Paper gallery", "Show every picture at once. Find something unique in each."],
    encore: ["One last chance", "Put the first three answers in order to earn 50 more points."],
  };
  function puzzle(node, items, labels, count, action, phone) {
    const chosen = [];
    const buttons = items.map((value, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.disabled = !phone;
      b.onclick = () => {
        const j = chosen.indexOf(i);
        if (j >= 0) chosen.splice(j, 1);
        else if (chosen.length < count) chosen.push(i);
        paint();
      };
      node.append(b);
      return b;
    });
    const check = node.parentElement.querySelector(".quest-check");
    function paint() {
      buttons.forEach((b, i) => {
        const pos = chosen.indexOf(i);
        b.setAttribute("aria-pressed", String(pos >= 0));
        b.innerHTML = (pos >= 0 ? `<b>${pos + 1}</b> ` : "") + labels[i];
      });
      if (check) check.disabled = chosen.length !== count;
    }
    if (check)
      check.onclick = () => {
        const answer = chosen.map((i) => items[i]);
        chosen.length = 0;
        paint();
        NightShow.send(action, answer);
      };
    paint();
  }
  function finale(s, phone, h) {
    const p = s.party,
      c = p.challenge,
      j = p.journey,
      n = c.step,
      crew = s.family.order;
    if (j.hunt) {
      const { tiles, found, text, total, labels } = j.hunt;
      h.classList.add("team-challenge", "quest-stage");
      h.innerHTML = `<div class="quest-kicker">FAMILY CHALLENGE · 1 / 4</div><h1>${esc(j.mission)}</h1><strong>${esc(text)}</strong>
     <div class="hunt">${tiles.map((id, i) => `<button type="button" data-show="collect" data-value="${i}" ${!phone || found.includes(i) ? "disabled" : ""} class="${found.includes(i) ? "found" : ""}"><img src="/static/adventure/panel-${id}.svg" alt="${esc(labels[i])}">${found.includes(i) ? "<b>✓</b>" : ""}</button>`).join("")}</div>
     <p>${avatar(s, found.length % crew.length)} ${esc(crew[found.length % crew.length])} picks · ${found.length} / ${total} found</p>
     ${phone ? `<div class="stage-actions">${button("Skip this star", "stage", "skip")}</div>` : "<small>Point together and choose on the phone</small>"}`;
      return;
    }
    const items = [j.options, j.places, c.choices][n];
    const line = [
      j.question,
      "Rebuild the journey, first chapter to last.",
      "Put our answers in the order we played them.",
    ][n];
    h.classList.add("team-challenge", "quest-stage");
    h.innerHTML = `<div class="quest-kicker">FAMILY CHALLENGE · ${n + 1} / 4</div><h1>${esc(j.mission)}</h1>
    <div class="quest-stars">${"★".repeat(c.stars) + "☆".repeat(3 - c.stars)}</div>
    <p>${esc(n === 0 ? j.action : n === 1 ? "Act out each scene as you place it." : "Give a clue each before choosing.")}</p>
    <strong>${esc(line)}</strong>
    <div class="quest-options"></div>
    <small>${esc(crew.filter((_, i) => i % 3 === n).join(" + "))} lead · Everyone helps${j.fun ? "" : " · 25 points"}</small>
    ${phone ? `<div class="stage-actions">${n ? '<button class="quest-check bee-button primary" id="order-check">Check order</button>' : ""}${button("Skip", "stage", "skip")}</div>` : "<small>Choose on the phone</small>"}`;
    const node = h.querySelector(".quest-options");
    if (n === 0)
      node.innerHTML = items.map((x) => (phone ? button(x, "stage", x) : `<span>${esc(x)}</span>`)).join("");
    else
      puzzle(
        node,
        items,
        items.map((x) =>
          n === 1
            ? `<img alt="" class="quest-tile" src="/static/adventure/panel-${p.map_art[p.map.indexOf(x)]}.svg">${esc(x)}`
            : esc(x),
        ),
        3,
        "stage",
        phone,
      );
  }
  function after(s, phone, tv) {
    const p = s.party,
      j = p.journey,
      a = j.activity;
    if (!a || (!phone && !tv)) return;
    const [title, instruction] = tasks[a.kind],
      crew = s.family.order;
    const chain = ["build", "story", "sounds"].includes(a.kind),
      seat = (s.round_index + a.turn) % crew.length;
    const memory = a.kind === "memory",
      line = a.kind === "lineup",
      order = line || memory || a.kind === "encore";
    const section = document.createElement("section");
    section.className = "quest-follow";
    const heading = chain
      ? `${avatar(s, seat)} ${esc(crew[seat])} · ${a.turn + 1} / ${crew.length}`
      : "All together";
    section.innerHTML = `<div class="quest-person">${heading}</div><h2>${title}</h2><strong>${esc(s.last_result.answer)}</strong>
    <p>${instruction}</p>
    ${order ? '<div class="quest-options"></div>' : ""}
    ${phone ? `<div class="quest-controls">${order ? '<button class="quest-check">Check order</button>' : button(chain && a.turn + 1 < crew.length ? "Pass to " + crew[(seat + 1) % crew.length] : "We did it!", "participate", "done")}${button("Skip", "participate", "skip")}</div>` : "<small>Continue on the family phone</small>"}`;
    const target = $(".act-display-reveal,.act-reveal-stage");
    target.prepend(section);
    if (order) {
      const values = a.kind === "encore" ? j.bonus : crew.map((_, i) => i);
      puzzle(
        section.querySelector(".quest-options"),
        values,
        values.map((i) =>
          line ? `${esc(crew[i])}<small>${titles[j.cast[i]]}</small>` : memory ? avatar(s, i) : esc(i),
        ),
        line ? crew.length : 3,
        "participate",
        phone,
      );
    }
    if (tv && s.last_result.mode === "draw") {
      const art = target.querySelector(".draw-display-panel");
      if (art) section.append(art);
    }
    if (phone && $("#next-round")) $("#next-round").textContent = "Move on";
  }
  function handoff(s, tv, phone) {
    const h = $(".circle-handoff"),
      p = s.party,
      j = p.journey;
    if (!h || p.challenge?.step < 3) return;
    const order = s.family.order,
      i = s.round_index % order.length,
      next = order[(i + 1) % order.length],
      guess = order[(i + order.length - 1) % order.length];
    const roles = {
      sculpture: `${guess} looks away. Everyone else peeks, then freezes in one scene.`,
      relay: `${guess} guesses. ${order[i]} starts, then pass to ${next} every 8 seconds.`,
      orchestra: `${guess} closes their eyes. Everyone else peeks and makes a sound.`,
      finish: `${order[i]} starts. ${next} finishes. Both peek together.`,
      back: `${order[i]} describes the shapes to ${next}. Draw separately.`,
      mirror: `${order[i]} draws half. ${next} mirrors it. Both peek together.`,
      telephone: `${order[i]} draws secretly. Show only ${next}, who whispers a guess along the circle.`,
    };
    const banner = h.querySelector(".party-banner");
    if (roles[p.special]) {
      banner.textContent = (p.risk ? "Double down! " : "") + roles[p.special];
      const rule = h.querySelector(":scope > p");
      if (rule)
        rule.textContent = ["back", "telephone"].includes(p.special)
          ? "Only " + order[i] + " peeks. Keep the screen private."
          : "Everyone else guesses together.";
    }
    if (p.finale)
      banner.textContent = j.fun
        ? "Final picture · Guess together!"
        : `Final picture · ${p.stars * 25} banked · 200 left to win`;
    if (j.easy) banner.textContent = "Take your time · Ask a grown-up for help";
    if (!s.viewer.secret_prompt && j.circle && !p.finale)
      h.querySelector(".round-meta").insertAdjacentHTML(
        "afterend",
        `<small class="coming">Afterwards · ${tasks[j.circle][0]}</small>`,
      );
    if (!phone) return;
    const controls = $(".circle-buttons"),
      primary = $(".go-turn");
    if (!controls || !primary) return;
    const drawer = document.createElement("details");
    drawer.className = "help-drawer";
    drawer.innerHTML = "<summary>Need help or a different challenge?</summary>";
    if (!s.viewer.secret_prompt && !p.finale && !j.easy && !p.risk)
      drawer.insertAdjacentHTML("beforeend", button("Make this easier", "simplify", true));
    for (const child of [...controls.children]) if (child !== primary) drawer.append(child);
    if (drawer.children.length > 1) {
      controls.append(drawer);
      drawer.ontoggle = () => {
        if (drawer.open) drawer.scrollIntoView({ block: "center", behavior: "instant" });
      };
    }
    if (s.viewer.secret_prompt) {
      if (j.easy || j.level === "little")
        $(".secret-prompt-card")?.insertAdjacentHTML(
          "afterbegin",
          "<small>Ask a parent to read or help you play.</small>",
        );
      if (j.level === "expert" && !j.easy)
        $(".secret-prompt-card")?.insertAdjacentHTML(
          "beforeend",
          "<strong>Challenge · After solving, name a Bible scene that fits.</strong>",
        );
    }
  }
  function keepsakes(s, pane) {
    const j = s.party.journey;
    const details = document.createElement("details");
    details.className = "club-save";
    details.innerHTML =
      '<summary>Save to our clubhouse</summary><p>Keep this night on this browser. Anyone using this browser can see saved nights. Sketches are optional.</p><label>Favorite activity <select><option>Draw It</option><option>Act It</option><option>Guess It</option><option>Don’t Say It</option><option>Family Challenge</option></select></label><label><input type="checkbox"> Include sketches</label><input maxlength="80" placeholder="Funny moment (optional)" aria-label="Funny moment"><button type="button" class="quest-action">Save this night</button><small role="status"></small>';
    pane.prepend(details);
    details.querySelector("button").onclick = () => {
      const status = details.querySelector("small");
      try {
        const key = "faithsparks.nights.v1",
          saved = JSON.parse(localStorage.getItem(key) || "[]");
        const entry = {
          id: s.party.album,
          date: Date.now(),
          title: s.party.route?.name || "Mixed stories",
          trail: j.trail,
          medal: j.fun ? 0 : s.party.medal,
          answers: j.memories,
          modes: j.played,
          favorite: details.querySelector("select").value,
          note: details.querySelector("[maxlength]").value,
          art: details.querySelector("input").checked ? GameInk.pictures().map((p) => p.src) : [],
        };
        localStorage.setItem(
          key,
          JSON.stringify([entry, ...saved.filter((n) => n.id !== entry.id)].slice(0, 12)),
        );
        status.textContent = "Saved on this device. View or delete on the setup page.";
      } catch {
        status.textContent = "Couldn’t save here. Try without sketches or download a keepsake.";
      }
    };
  }
  function finish(s, phone, tv) {
    const p = s.party,
      j = p.journey;
    const panes = app.querySelectorAll(".steps-panel>section");
    if (!phone || panes.length !== 5) return;
    if ($(".pick-art"))
      panes[1]
        .querySelector("h2")
        .insertAdjacentHTML(
          "afterend",
          '<label>Award <select id="art-tag"><option>Creative</option><option>Funniest</option><option>Surprising</option><option>Teamwork</option></select></label>',
        );
    panes[3].insertAdjacentHTML(
      "afterbegin",
      `<h2>${esc(j.mission)}</h2><p>${esc(j.reflect)}</p><details><summary>Tell our story &amp; pray</summary>${j.chapters.map((text, i) => `<p><b>${esc(p.map[i])}</b> · ${esc(text)}</p>`).join("")}<p>Retell tonight using ${j.memories
        .filter((_, i) => i % Math.ceil(j.memories.length / 3) === 0)
        .map(esc)
        .join(
          ", ",
        )}.</p><p>God, thank you for this time together. Help us notice someone who needs our kindness this week. Amen.</p></details>`,
    );
    keepsakes(s, panes[4]);
    if (j.fun) {
      panes[0].querySelector("h1").textContent = "We played together!";
      $(".steps-panel nav button").textContent = "Team";
    }
  }
  function render(s, tv, phone) {
    const p = s.party,
      j = p.journey;
    document.body.classList.add("journey");
    document.body.classList.toggle("play-only", j.fun);
    document.body.classList.toggle("local-circle", p.single);
    const tone = ["ark", "exodus", "jonah", "jesus", "paul"].includes(j.trail)
      ? "water"
      : ["christmas", "easter", "esther", "daniel"].includes(j.trail)
        ? "night"
        : "meadow";
    document.body.dataset.land = tone;
    if (s.phase === "round" && p.special === "mirror") $(".studio")?.classList.add("mirror-work");
    if (s.phase === "round" && phone && ["telephone", "paper", "back"].includes(p.special)) {
      const rules = $(".party-banner");
      if (rules) rules.insertAdjacentHTML("afterbegin", "<strong>Keep your screen private · </strong>");
    }
    if (s.phase === "round" && tv && ["act", "clue"].includes(s.round.mode) && p.route) {
      $(".display-prompt")?.insertAdjacentHTML(
        "beforebegin",
        `<div class="scene-label">${esc(p.route.name)} · ${esc(p.route.title)}</div>`,
      );
    }
    if (s.phase === "lobby" && p.untimed && $(".lobby-stage .round-meta"))
      $(".lobby-stage .round-meta").textContent = s.round_total + " cards · Play at your own pace";
    if (s.phase === "prepare") handoff(s, tv, phone);
    if (s.phase === "reveal") after(s, phone, tv);
    if (s.phase === "finished") finish(s, phone, tv);
    if (j.fun && s.phase === "finished" && tv && $(".display-final h1"))
      $(".display-final h1").textContent = "We played together!";
    if (j.fun) {
      for (const node of app.querySelectorAll(
        ".lobby-stage p,.act-display-instruction,.party-banner,.act-reveal-stage>p,.display-final h1",
      )) {
        if (/points|Silver|Gold|Bronze|pts|\+\d/i.test(node.textContent))
          node.textContent = "Just for fun · Everyone plays together";
      }
      if ($("#correct-round")) $("#correct-round").textContent = "Got it!";
    }
  }
  return { render, finale };
})();
