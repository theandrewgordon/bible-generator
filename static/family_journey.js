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
    arcade: ["Family arcade", "Choose together."],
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
  let music;
  function chime(note) {
    if (!window.AudioContext) return;
    music ??= new AudioContext();
    music.resume();
    const osc = music.createOscillator(),
      g = music.createGain();
    osc.frequency.value = note;
    osc.connect(g).connect(music.destination);
    g.gain.value = 0.065;
    g.gain.exponentialRampToValueAtTime(0.001, music.currentTime + 0.32);
    osc.start();
    osc.stop(music.currentTime + 0.34);
  }
  function mini(section, s, phone, seat) {
    const j = s.party.journey,
      k = j.activity.kind,
      crew = s.family.order;
    const controls = section.querySelector(".quest-controls");
    const done = controls?.firstElementChild;
    if (k === "choose") {
      section.querySelector(".quest-person").textContent =
        crew[seat] + " · Secret vote " + (j.activity.turn + 1) + " / " + crew.length;
      section.querySelector("p").textContent = "Explore the story or invite everyone to dinner?";
      if (phone) done.outerHTML = button("Explore", "participate", 0) + button("Dinner", "participate", 1);
    }
    if (k === "build" && phone) {
      const input = document.createElement("input");
      input.maxLength = 80;
      input.placeholder = "Story sentence (optional)";
      input.setAttribute("aria-label", input.placeholder);
      controls.before(input);
      done.removeAttribute("data-show");
      done.onclick = () => NightShow.send("participate", input.value.trim() || "done");
    }
    if (k === "sounds") {
      const sounds = ["Wind", "Rain", "Birds", "Waves", "Footsteps", "Thunder"];
      section.querySelector("p").textContent =
        sounds[j.activity.turn] + " · Make the sound or mime it silently.";
      if (phone) {
        const b = document.createElement("button");
        b.textContent = "♫ Play cue";
        b.onclick = () => chime([330, 392, 523, 440, 294, 220][j.activity.turn]);
        controls.prepend(b);
      }
    }
    if (["freeze", "find", "sketch"].includes(k)) {
      const t = document.createElement("strong");
      section.querySelector("p").after(t);
      if (j.until) {
        let last;
        const tick = () => {
          if (!t.isConnected) return;
          const left = Math.max(0, Math.ceil(j.until - Date.now() / 1000));
          t.textContent = left
            ? left +
              "s · " +
              { freeze: "Move or sway", find: "Point from your seat", sketch: "Paper or air" }[k]
            : { freeze: "Freeze!", find: "Show us!", sketch: "Reveal!" }[k];
          if (phone && music && last !== left) chime([523, 392, 440, 330][left % 4]);
          last = left;
          if (left) setTimeout(tick, 200);
        };
        tick();
      } else if (phone) {
        controls.insertAdjacentHTML(
          "afterbegin",
          button(
            k === "freeze" ? "♫ Start dance" : k === "find" ? "Start hunt timer" : "Start drawing timer",
            "countdown",
            true,
          ),
        );
        controls.firstElementChild.onclick = () => chime(262);
      }
    }
  }
  function voyage(s, phone) {
    const p = s.party,
      j = p.journey;
    const target = $(".quest-stage,.quest-follow,.act-display-reveal,.act-reveal-stage");
    const feedback = $(".quest-follow") || target;
    if (j.feedback && feedback)
      feedback.insertAdjacentHTML(
        "afterbegin",
        '<div class="retry" role="status">' + esc(j.feedback) + "</div>",
      );
    if (j.hunt) {
      const grid = $(".hunt");
      if (!grid) return;
      grid.dataset.kind = j.board;
      const found = j.hunt.found;
      const progress = {
        locks: found.map((i) => i + 1).join(" · ") || "Enter the code",
        pairs: Math.floor(found.length / 2) + " / 2 pairs",
        baskets:
          "Bread " + Math.min(3, found.length) + " / 3   ·   Fish " + Math.max(0, found.length - 3) + " / 2",
        path: found.map((i) => j.hunt.labels[i]).join(" → "),
      }[j.board];
      if (progress)
        grid.nextElementSibling.insertAdjacentHTML(
          "beforeend",
          ' <span class="cargo">' + esc(progress) + "</span>",
        );
      grid.querySelectorAll("button").forEach((b, i) => {
        if (i === j.miss) b.classList.add("miss");
        if ((j.board === "locks" || (j.board === "search" && i !== j.miss)) && !b.classList.contains("found")) {
          b.classList.add("hidden-prop");
          b.setAttribute("aria-label", "Look behind " + (i + 1));
          b.insertAdjacentHTML("beforeend", "<span>" + (i + 1) + "</span>");
        }
      });
    }
    if (s.phase === "reveal" && target) {
      const breakdown = $(".score-pop");
      if (breakdown && !j.fun) {
        const r = s.last_result;
        breakdown.textContent = p.finale
          ? (r.outcome === "correct" ? "Final picture +200" : "Final picture +0") + " · Stars +" + 25 * p.stars
          : r.score_reason || "+" + r.points;
      }
      if (j.poll)
        target.insertAdjacentHTML(
          "afterbegin",
          "<h2>Explore " + j.poll[0] + " · Dinner " + j.poll[1] + "</h2>",
        );
      if (j.sentences.length)
        feedback.insertAdjacentHTML(
          "afterbegin",
          '<div class="story-beat">' +
            j.sentences
              .filter((x) => x !== "done")
              .map(esc)
              .join(" ") +
            "</div>",
        );
      if (phone && ["telephone", "sprint"].includes(p.special)) GameInk.telephone(target, s);
      if (!j.activity && !p.finale) {
        const row = document.createElement("div");
        row.className = "story-beat";
        row.innerHTML =
          '<img alt="" src="/static/adventure/panel-' +
          j.art +
          '.svg"><span>' +
          esc(j.hero) +
          " · " +
          esc(j.scene) +
          "</span>";
        if (phone && window.speechSynthesis) {
          const b = document.createElement("button");
          b.textContent = "▶ Listen";
          b.onclick = () => {
            speechSynthesis.cancel();
            speechSynthesis.speak(
              new SpeechSynthesisUtterance([j.hero, j.scene, p.beat].filter(Boolean).join(". ")),
            );
          };
          row.append(b);
        }
        target.append(row);
      }
    }
    if (!j.fun && p.medal < 3) {
      const score = $(".exp-score");
      if (score)
        score.textContent =
          s.family_score +
          " pts · " +
          ["Base camp", "Bronze", "Silver"][p.medal] +
          " · " +
          (s.family_score >= p.marks[2]
            ? "Gold needs finale"
            : p.marks[p.medal] -
              s.family_score +
              " to " +
              ["Bronze", "Silver", "Gold"][p.medal] +
              (p.medal === 2 ? " + finale" : ""));
    }
  }
  function puzzle(node, items, labels, count, action, phone) {
    const jstate = latestState.party.journey;
    const chosen = jstate.voyage ? [...jstate.selected] : [];
    if (jstate.voyage) {
      node.insertAdjacentHTML(
        "beforebegin",
        '<div class="slots" aria-live="polite">' +
          Array.from(
            { length: count },
            (_, i) =>
              "<span>" + (chosen[i] === undefined ? i + 1 : i + 1 + " · " + labels[chosen[i]]) + "</span>",
          ).join("") +
          "</div>",
      );
    }
    const buttons = items.map((value, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.disabled = !phone;
      b.onclick = () => {
        if (jstate.voyage) {
          buttons.forEach((x) => (x.disabled = true));
          NightShow.send("arrange", i).finally(() => buttons.forEach((x) => (x.disabled = false)));
          return;
        }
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
          line
            ? `${esc(crew[i])}<small>${titles[j.cast[i]]}</small>`
            : memory
              ? avatar(s, i) + esc(crew[i])
              : esc(i),
        ),
        line ? crew.length : 3,
        "participate",
        phone,
      );
    }
    if (a.kind === "arcade") FamilyStage.arcade(section, s, phone);
    if (j.voyage) mini(section, s, phone, seat);
    if (tv && a.kind !== "arcade" && s.last_result.mode === "draw") {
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
      if (j.voyage)
        roles.telephone =
          order[i] + " draws. Pass to " + next + " to type a guess. Alternate guesses and drawings.";
      banner.textContent = (p.risk ? "Double down! " : "") + roles[p.special];
      const rule = h.querySelector(":scope > p");
      if (rule)
        rule.textContent = ["back", "telephone"].includes(p.special)
          ? "Only " + order[i] + " peeks. Keep the screen private."
          : "Everyone else guesses together.";
    }
    if (j.voyage && s.family.buddy && ["director", "chain", "finish", "mirror"].includes(p.special)) {
      banner.textContent =
        s.family.lead + " + " + s.family.buddy + " peek together · " + partyNames[p.special][0];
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
    if (j.voyage && !s.viewer.secret_prompt && j.level === "little" && !p.finale && window.speechSynthesis) {
      const instructions = banner.textContent;
      const read = document.createElement("button");
      read.className = "say-role";
      read.textContent = "▶ Read my turn";
      read.onclick = () => {
        speechSynthesis.cancel();
        speechSynthesis.speak(
          new SpeechSynthesisUtterance([order[i], modeLabel(s.round.mode), instructions].join(". ")),
        );
      };
      banner.append(read);
    }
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
      '<summary>Save to our clubhouse</summary><p>Save nicknames, awards and game memories on this browser. Anyone using this browser can see saved nights. Sketches are optional.</p><label>Favorite activity <select><option>Draw It</option><option>Act It</option><option>Guess It</option><option>Don’t Say It</option><option>Family Challenge</option></select></label><label><input type="checkbox"> Include sketches</label><input maxlength="80" placeholder="Funny moment (optional)" aria-label="Funny moment"><button type="button" class="quest-action">Save this night</button><small role="status"></small>';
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
          badges: [...app.querySelectorAll(".certificates article")].map((el) =>
            el.textContent.trim().slice(0, 100),
          ),
          answers: j.memories,
          modes: j.played,
          games: j.stage?.log || [],
          favorite: details.querySelector("select").value,
          note: details.querySelector("[maxlength]").value,
          art: details.querySelector("input").checked ? GameInk.pictures().map((p) => p.src) : [],
        };
        localStorage.setItem(
          key,
          JSON.stringify([entry, ...saved.filter((n) => n.id !== entry.id)].slice(0, 24)),
        );
        status.textContent = "Saved on this device. View or delete on the setup page.";
      } catch {
        status.textContent = "Couldn’t save here. Try without sketches or download a keepsake.";
      }
    };
  }
  // Replay locally so the guessing choices never enter the award ballots.
  function mysteryArtist(pane, pieces, crew) {
    if (!pieces.length) return;
    const game = document.createElement("details");
    game.className = "mystery-artist";
    game.innerHTML =
      '<summary>Play Mystery Artist</summary><p>Who led this drawing?</p><img alt="Mystery drawing"><div></div><strong role="status"></strong>';
    pane.append(game);
    const choices = game.querySelector("div"),
      answer = game.querySelector("strong");
    let current = Math.floor(Math.random() * pieces.length);
    function next() {
      const piece = pieces[current],
        lead = (piece.round - 1) % crew.length;
      game.querySelector("img").src = piece.src;
      choices.replaceChildren();
      answer.textContent = "";
      crew.forEach((name, n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = name;
        b.onclick = () => {
          answer.textContent =
            (lead === n ? "You remembered! " : "Give them a cheer! ") + crew[lead] + " led this picture.";
          choices.replaceChildren();
          if (pieces.length > 1) {
            const again = document.createElement("button");
            again.type = "button";
            again.textContent = "Another drawing";
            again.onclick = () => {
              current = (current + 1) % pieces.length;
              next();
            };
            choices.append(again);
          }
        };
        choices.append(b);
      });
    }
    next();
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
      `<h2>${esc(j.mission)}</h2><p>${esc(j.reflect)}</p><details><summary>Tell our story &amp; pray</summary>${j.chapters.map((text, i) => `<p><b>${esc(p.map[i])}</b> · ${esc(text)}</p>`).join("")}<p>Retell tonight using ${
        j.voyage
          ? j.scenes.map(esc).join(" → ")
          : j.memories
              .filter((_, i) => i % Math.ceil(j.memories.length / 3) === 0)
              .map(esc)
              .join(", ")
      }.</p><p>God, thank you for this time together. Help us notice someone who needs our kindness this week. Amen.</p></details>`,
    );
    if (j.voyage) {
      const pieces = GameInk.pictures();
      const story = document.createElement("div");
      story.className = "voyage-book";
      j.scenes.forEach((scene, i) => {
        const card = document.createElement("figure");
        const art = pieces.find((x) => Math.floor((3 * (x.round - 1)) / (s.round_total - 1)) === i);
        const img = document.createElement("img");
        img.src = art?.src || "/static/adventure/panel-" + p.map_art[i] + ".svg";
        img.alt = art ? "Our picture from this chapter" : "";
        const caption = document.createElement("figcaption");
        caption.textContent = scene;
        card.append(img, caption);
        story.append(card);
      });
      panes[3].prepend(story);
      if (!j.fun)
        panes[0].insertAdjacentHTML(
          "beforeend",
          "<p>" +
            esc(
              p.medal === 3
                ? "Gold unlocked · We solved the finale!"
                : s.family_score >= p.marks[2]
                  ? "Gold needs a correct final picture."
                  : "Gold takes " + p.marks[2] + " points and a correct final picture.",
            ) +
            "</p>",
        );
      if (Object.keys(j.tags).length) {
        mysteryArtist(panes[2], pieces, s.family.order);
        const honors = new Map();
        for (const [round, tag] of Object.values(j.tags)) {
          if (!honors.has(tag)) honors.set(tag, new Set());
          honors.get(tag).add("#" + round);
        }
        for (const [tag, rounds] of honors)
          panes[2].insertAdjacentHTML(
            "beforeend",
            "<p>★ " + esc(tag) + " · " + esc([...rounds].join(" & ")) + "</p>",
          );
      }
    }
    if (j.voyage && $("#art-tag")) $("#art-tag").selectedIndex = s.show.votes % 4;
    keepsakes(s, panes[4]);
    if (j.fun) {
      panes[0].querySelector("h1").textContent = "We played together!";
      $(".steps-panel nav button").textContent = "Team";
    }
  }
  function render(s, tv, phone) {
    const p = s.party,
      j = p.journey;
    document.body.classList.toggle("voyage", !!j.voyage);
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
    if (j.voyage) voyage(s, phone);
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
