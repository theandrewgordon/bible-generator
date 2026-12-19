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
   ${btn(p.auto ? "Use manual next" : "Auto next · 5s", "auto", !p.auto)}
   ${s.phase === "prepare" && !p.finale ? `<strong>Change ${escapeHTML(s.family.lead)}’s level &amp; redeal</strong>${["Little Sparks", "Kids", "Whole Family", "Bible Experts"].map((label, i) => btn(label, "assist-level", ["little", "kids", "family", "expert"][i])).join("")}` : ""}
   ${s.phase === "round" && !p.spent.includes("time") ? btn("Add 20 seconds", "power", "time") : ""}
   ${s.phase === "reveal" && p.undo ? btn("Correct score", "undo") : ""}
   ${s.phase === "prepare" && !p.finale ? btn("Switch activity", "change-mode") : ""}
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
    if (s.phase === "round" && s.round_deadline) {
      const elapsed = Math.max(0, s.timer_seconds - (s.round_deadline - now));
      const order = s.family.order;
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
      if (s.party.special === "lineup") {
        const order = challenge(s);
        const answer = order.map((_, i) => escapeHTML(s.family.order[order.indexOf(i)])).join(" → ");
        app
          .querySelector(".act-round-stage,.display-stage")
          ?.insertAdjacentHTML("afterbegin", `<strong class="line-answer">Story order · ${answer}</strong>`);
      }
      if (s.party.special === "memory" && tv) {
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
      if (s.party.special === "memory")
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
