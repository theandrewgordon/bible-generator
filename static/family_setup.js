"use strict";
(() => {
  const key = "faithsparks.crew.v1";
  const form = document.getElementById("circle-form");
  const remember = document.getElementById("remember-family"),
    forget = document.getElementById("forget-family"),
    note = document.getElementById("crew-note");
  const fields = [
    "playlist",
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
        const animal = saved["avatar" + n];
        const chosen =
          animals.includes(animal) && !used.has(animal) ? animal : animals.find((a) => !used.has(a));
        used.add(chosen);
        setPortrait(portraits[n - 1], chosen);
        if (n > Number(saved.family_size)) continue;
        field("seat" + n).value = String(saved["seat" + n] || "").slice(0, 18);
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
  form.addEventListener("submit", () => {
    if (!remember.checked) return;
    const crew = Object.fromEntries(fields.map((k) => [k, field(k).value]));
    for (const n of seats.slice(0, Number(crew.family_size)))
      for (const prefix of ["seat", "level", "avatar"]) crew[prefix + n] = field(prefix + n).value;
    try {
      localStorage.setItem(key, JSON.stringify(crew));
    } catch {
      unavailable();
    }
  });
})();
