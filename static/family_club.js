"use strict";
(() => {
  const form = document.getElementById("circle-form");
  if (!form) return;
  const e = form.elements,
    archive = "faithsparks.nights.v1",
    key = "faithsparks.club.v2",
    club = document.getElementById("clubhouse");
  const create = (tag, label, parent) => {
    const x = document.createElement(tag);
    x.textContent = label;
    parent.append(x);
    return x;
  };
  const button = (text, fn, parent) => {
    const b = create("button", text, parent);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const panel = document.createElement("div");
  panel.className = "stage-setup";
  form.prepend(panel);
  const nameBar = create("div", "", panel);
  nameBar.className = "stage-welcome";
  const choices = create("div", "", panel);
  choices.className = "night-presets";
  for (const [text, playlist, laps] of [
    ["⚡ Quick play", "mix", "1"],
    ["🎨 Draw", "studio", "2"],
    ["🎭 Silly", "silly", "2"],
    ["🧭 Adventure", "adventure", "2"],
    ["🏆 Teams", "versus", "2"],
    ["🎲 Arcade", "arcade", "2"],
  ]) {
    const b = button(
      text,
      () => {
        e.playlist.value = playlist;
        e.laps.value = laps;
        form.dispatchEvent(new Event("change"));
      },
      choices,
    );
    b.dataset.play = playlist;
    b.dataset.laps = laps;
  }
  function update() {
    for (const b of choices.children)
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.play === e.playlist.value && b.dataset.laps === e.laps.value),
      );
    form.classList.toggle("team-setup", e.playlist.value === "versus");
    for (const label of form.querySelectorAll(".parent-choice")) label.hidden = e.playlist.value !== "versus";
    nameBar.textContent =
      {
        each: "Scan your private codes in the lobby",
        single: "Pass the screen clockwise",
        tv: "Start on the big screen, pair one phone",
      }[e.device.value] +
      " · " +
      e.family_size.value +
      " players";
  }
  form.addEventListener("change", (event) => {
    if (event.target === e.arcade && e.arcade.value) e.playlist.value = "arcade";
    update();
  });
  update();
  window.addEventListener("pageshow", update);
  const options = form.querySelector(":scope>details");
  for (const field of [e.scoring, e.ages]) options.append(field.closest("label"));
  const head = form.querySelector("input[name=quick_start]");
  for (const field of [
    e.device.closest("label"),
    form.querySelector("fieldset"),
    panel,
    e.playlist.closest("label"),
  ])
    form.insertBefore(field, head);
  const styling = document.createElement("details");
  styling.className = "club-profile";
  options.after(styling);
  create("summary", "Clubhouse profile & account backup", styling);
  const label = create("label", "Family nickname", styling),
    name = create("input", "", label);
  name.maxLength = 30;
  name.placeholder = "The Explorers";
  const crest = create("select", "", create("label", "Family crest", styling));
  const stats = create("p", "", styling),
    gallery = create("div", "", styling),
    status = create("p", "", styling);
  status.setAttribute("role", "status");
  const icons = ["🌟", "🦁", "🌈", "🌙", "🏰", "🏆"];
  function read(k, fallback) {
    try {
      return JSON.parse(localStorage.getItem(k)) || fallback;
    } catch {
      return fallback;
    }
  }
  function draw() {
    const nights = read(archive, []),
      profile = read(key, {}),
      stories = new Set(nights.map((n) => n.trail).filter(Boolean));
    const art = nights.flatMap((n) => n.art || []),
      games = new Set(nights.flatMap((n) => n.games || []));
    name.value = profile.name || "";
    crest.replaceChildren();
    icons.forEach((icon, i) => {
      const o = create("option", icon + (i > 1 ? " · " + (i - 1) + " stories" : ""), crest);
      o.value = icon;
      o.disabled = i > stories.size + 1;
    });
    crest.value =
      icons.includes(profile.crest) && icons.indexOf(profile.crest) <= stories.size + 1
        ? profile.crest
        : icons[0];
    if (name.value) form.closest("section").querySelector("h2").textContent = crest.value + " " + name.value;
    stats.textContent =
      stories.size +
      " stories · " +
      art.length +
      " drawings · " +
      games.size +
      " challenges · " +
      nights.filter((n) => n.medal === 3).length +
      " Gold nights";
    gallery.replaceChildren();
    if (nights.length) {
      const wins = nights.filter((n) => n.medal === 3).length;
      const badges = stories.size >= 3 ? ["Twilight", "Ocean", "Forest"] : ["Twilight"];
      const skin = create(
        "select",
        "",
        create("label", wins + " Gold nights · Unlock two backdrops with three stories", gallery),
      );
      badges.forEach((x) => create("option", x, skin));
      const setSkin = () => {
        club.dataset.skin = skin.value;
      };
      skin.value = badges.includes(read("faithsparks.skin", "")) ? read("faithsparks.skin", "") : badges[0];
      setSkin();
      skin.onchange = () => {
        setSkin();
        try {
          localStorage.setItem("faithsparks.skin", JSON.stringify(skin.value));
        } catch {}
      };
    }
    const awards = [
      ["First adventure", nights.length],
      ["Masterpiece makers", art.length >= 25],
      ["Courage crew", stories.has("daniel")],
      ["Rainbow builders", stories.has("ark")],
      ["Story explorers", stories.size >= 15],
      ["Arcade aces", games.size >= 5],
    ];
    create(
      "p",
      awards
        .filter((x) => x[1])
        .map((x) => "★ " + x[0])
        .join(" · "),
      gallery,
    );
    const search = create("input", "", gallery);
    search.placeholder = "Search stories, moments and drawings";
    search.type = "search";
    search.setAttribute("aria-label", search.placeholder);
    const results = create("div", "", gallery);
    results.className = "memory-shelf";
    search.oninput = () => {
      results.replaceChildren();
      for (const n of nights) {
        if (
          ![n.title, n.note, n.favorite, ...n.answers]
            .join(" ")
            .toLowerCase()
            .includes(search.value.toLowerCase())
        )
          continue;
        create("p", [n.title, n.note].filter(Boolean).join(" · "), results);
        for (const src of n.art)
          if (/^data:image\/png;base64,/.test(src)) {
            const img = create("img", "", results);
            img.loading = "lazy";
            img.alt = n.title;
            img.src = src;
          }
      }
    };
    search.oninput();
  }
  new MutationObserver(draw).observe(club, { childList: true });
  draw();
  button(
    "Save profile here",
    () => {
      try {
        localStorage.setItem(key, JSON.stringify({ name: name.value, crest: crest.value }));
        draw();
        status.textContent = "Saved in this browser.";
      } catch {
        status.textContent = "Storage unavailable.";
      }
    },
    styling,
  );
  create(
    "p",
    "Optional account copy includes saved nicknames, awards, notes and sketches. Upload replaces the previous account copy. Restore replaces this browser’s saved nights. Game rooms and private invites stay separate.",
    styling,
  );
  for (const [method, label] of [
    ["POST", "Back up"],
    ["GET", "Restore"],
    ["DELETE", "Delete account copy"],
  ]) {
    button(
      label,
      async () => {
        if (
          !confirm(
            label +
              "? " +
              (method === "GET"
                ? "This replaces saved nights on this browser."
                : method === "POST"
                  ? "This replaces your account copy."
                  : "Local nights will remain."),
          )
        )
          return;
        try {
          const r = await fetch("/api/family-game-night/club", {
            method,
            headers: { "Content-Type": "application/json", "X-CSRF-Token": e.csrf_token.value },
            body:
              method === "POST"
                ? JSON.stringify({ nights: read(archive, []), crest: crest.value, name: name.value })
                : undefined,
          });
          if (!r.ok)
            throw Error(
              r.status === 400
                ? "Archive too large or invalid. Keep fewer sketches in your account copy."
                : "Account backup unavailable. Your local nights are unchanged.",
            );
          const data = await r.json();
          if (method === "GET") {
            if (!data.nights) {
              status.textContent = "No backup yet.";
              return;
            }
            localStorage.setItem(archive, JSON.stringify(data.nights));
            localStorage.setItem(key, JSON.stringify({ name: data.name, crest: data.crest }));
            location.reload();
          }
          status.textContent = method === "POST" ? "Account copy saved." : "Account copy deleted.";
        } catch (error) {
          status.textContent = error.message;
        }
      },
      styling,
    );
  }
})();
