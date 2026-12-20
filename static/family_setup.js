"use strict";
(() => {
  const key = "faithsparks.crew.v1";
  const form = document.getElementById("circle-form");
  const remember = document.getElementById("remember-family"),
    forget = document.getElementById("forget-family"),
    note = document.getElementById("crew-note");
  const fields = [
    "playlist",
    "arcade",
    "scoring",
    "clock",
    "device",
    "family_size",
    "laps",
    "ages",
    "adaptive",
    "pace",
    "target",
    "advance",
    "trail",
  ];
  const seats = Array.from({ length: 6 }, (_, i) => i + 1);
  const field = (k) => form.elements.namedItem(k);
  function unavailable() {
    remember.checked = false;
    remember.disabled = true;
    note.textContent = "Browser storage unavailable. You can still play.";
  }
  function clear() {
    try {
      localStorage.removeItem(key);
      remember.checked = false;
      forget.hidden = true;
      note.textContent = "Saved family removed from this browser.";
    } catch {
      unavailable();
    }
  }
  forget.onclick = () => {
    clear();
    form.reset();
    clubhouse();
    portraits.forEach((el, i) => setPortrait(el, animals[i]));
    syncSeats();
  };
  remember.onchange = () => {
    if (!remember.checked) clear();
    else note.textContent = "Your crew will be saved when you start.";
  };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && ["4", "5", "6"].includes(saved.family_size)) {
      for (const k of fields)
        if (k === "family_size" || Array.from(field(k).options).some((o) => o.value === saved[k]))
          field(k).value = saved[k];
      const used = new Set();
      for (const n of seats) {
        if (saved["adult" + n] !== undefined) field("adult" + n).checked = saved["adult" + n] === true;
        const animal = saved["avatar" + n];
        const chosen =
          animals.includes(animal) && !used.has(animal) ? animal : animals.find((a) => !used.has(a));
        used.add(chosen);
        setPortrait(portraits[n - 1], chosen);
        if (n > Number(saved.family_size)) continue;
        field("seat" + n).value = String(saved["seat" + n] || "").slice(0, 18);
        for (const prefix of ["interest", "partner", "hat"]) {
          const control = field(prefix + n);
          if ([...control.options].some((o) => o.value === saved[control.name]))
            control.value = saved[control.name];
        }
        const level = field("level" + n);
        if ([...level.options].some((o) => o.value === saved[level.name])) level.value = saved[level.name];
      }
      syncSeats();
      remember.checked = true;
      forget.hidden = false;
      note.textContent = "Welcome back! Your crew of " + saved.family_size + " is ready.";
    }
  } catch {
    unavailable();
  }
  function partners() {
    for (const n of seats)
      for (const opt of field("partner" + n).options) {
        const num = Number(opt.value) + 1;
        if (!num) continue;
        opt.disabled = num > Number(field("family_size").value);
        opt.textContent = "With " + (field("seat" + num).value.trim() || "Player " + num);
        if (opt.disabled && opt.selected) field("partner" + n).value = "-1";
      }
  }
  form.addEventListener("input", partners);
  partners();
  const club = document.getElementById("clubhouse");
  const archive = "faithsparks.nights.v1";
  function clubhouse() {
    if (!club) return;
    const nights = JSON.parse(localStorage.getItem(archive) || "[]");
    const routes = Array.from(field("trail").options).slice(1);
    const week = Math.floor((Date.now() + 3 * 86400000) / 604800000);
    const pick = routes[week % routes.length];
    const fresh = routes.find((r) => !nights.some((n) => n.trail === r.value)) || pick;
    field("club_recent").value = nights
      .slice(0, 5)
      .flatMap((n) => n.answers)
      .join("|");
    club.replaceChildren();
    function el(tag, label, parent = club) {
      const node = document.createElement(tag);
      node.textContent = label;
      parent.append(node);
      return node;
    }
    function action(label, fn, parent) {
      const b = el("button", label, parent);
      b.type = "button";
      b.onclick = fn;
      return b;
    }
    function choose(route) {
      field("trail").value = route.value;
      syncSeats();
      field("trail").focus();
    }
    const box = el("details", "");
    el("summary", "Family clubhouse · " + nights.length + " saved", box);
    box.className = "voyage-club";
    const visited = new Set(nights.map((n) => n.trail).filter(Boolean));
    el("h3", "Story passport · " + visited.size + " / " + routes.length, box);
    const pass = el("div", "", box);
    pass.className = "passport";
    routes.forEach((r, i) => {
      const b = action(
        (visited.has(r.value) ? "★ " : "") + r.text,
        () => {
          choose(r);
          box.open = false;
        },
        pass,
      );
      b.classList.toggle("earned", visited.has(r.value));
      b.style.setProperty("--pal", "url(/static/adventure/" + animals[i % animals.length] + ".svg)");
    });
    el(
      "p",
      nights.length >= 3
        ? "Aurora frame unlocked · Three nights together!"
        : "Save three nights to unlock the aurora frame.",
      box,
    );
    club.classList.toggle("aurora", nights.length >= 3);
    el("p", "This week · " + pick.text + " · Give everyone a turn to lead a sound effect.", box);
    action("Choose this week’s story", () => choose(pick), box);
    if (remember.checked) action("Play our usual game", () => form.requestSubmit());
    if (!nights.length) {
      el("p", "Save a night from Again after playing. This browser keeps up to 24 nights.", box);
      return;
    }
    const tallies = {};
    for (const n of nights) if (n.favorite) tallies[n.favorite] = (tallies[n.favorite] || 0) + 1;
    const top = Object.keys(tallies).sort((a, b) => tallies[b] - tallies[a])[0];
    el(
      "p",
      nights.map((n) => ["✦", "🥉", "🥈", "🥇"][n.medal]).join(" ") + (top ? " · Favorite: " + top : ""),
      box,
    );
    action("Try " + fresh.text, () => choose(fresh), box);
    nights.forEach((n) => {
      const item = el("details", "", box);
      el("summary", new Date(n.date).toLocaleDateString() + " · " + n.title, item);
      const route = routes.find((r) => r.value === n.trail);
      if (route)
        action(
          "Play this story again",
          () => {
            choose(route);
            form.requestSubmit();
          },
          item,
        );
      if (n.badges) el("p", n.badges.join(" · "), item);
      if (n.note) el("p", n.note, item);
      el("p", n.answers.join(" · "), item);
      n.art.forEach((src, i) => {
        if (!/^data:image\/png;base64,/.test(src)) return;
        const a = el("a", "", item);
        a.download = "family-sketch-" + (i + 1) + ".png";
        a.href = src;
        const image = el("img", "", a);
        image.src = src;
        image.alt = "Download drawing " + (i + 1);
      });
      action(
        "Delete night",
        () => {
          if (!confirm("Remove this night and its saved sketches from this browser?")) return;
          const current = JSON.parse(localStorage.getItem(archive) || "[]");
          localStorage.setItem(archive, JSON.stringify(current.filter((x) => x.id !== n.id)));
          clubhouse();
        },
        item,
      );
    });
    action(
      "Clear clubhouse",
      () => {
        if (confirm("Remove all nights and drawings saved to the clubhouse?")) {
          localStorage.removeItem(archive);
          clubhouse();
        }
      },
      box,
    );
  }
  try {
    clubhouse();
  } catch {
    if (club) club.textContent = "This browser can’t open saved nights.";
  }
  form.addEventListener("submit", () => {
    if (!remember.checked) return;
    const crew = Object.fromEntries(fields.map((k) => [k, field(k).value]));
    for (const n of seats.slice(0, Number(crew.family_size)))
      for (const prefix of ["seat", "level", "avatar", "interest", "partner", "hat"])
        crew[prefix + n] = field(prefix + n).value;
    for (const n of seats) crew["adult" + n] = field("adult" + n).checked;
    try {
      localStorage.setItem(key, JSON.stringify(crew));
    } catch {
      unavailable();
    }
  });
})();
