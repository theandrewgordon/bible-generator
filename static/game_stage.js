"use strict";

const GameStage = (() => {
  const tv = document.body.dataset.role === "display";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const quietMotion = () => reduced.matches || document.body.classList.contains("still");
  let audio,
    music,
    effects = false,
    previous = "",
    beat = 0,
    lastTick = "";
  let scores = [];
  function tone(hz, duration = 0.16, delay = 0, volume = 0.055) {
    if (!audio) return;
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    const at = audio.currentTime + delay;
    osc.type = "sine";
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + duration + 0.01);
  }
  function chime(notes) {
    if (effects) notes.forEach((n, i) => tone(n, 0.36, i * 0.115));
  }
  function bar() {
    const scale = [262, 330, 392, 494, 440, 392, 330, 294, 220, 262, 330, 392, 349, 330, 294, 247];
    const index = beat++ % scale.length;
    tone(scale[index] * ({act:1,draw:1.25,guess:0.75,clue:1.5}[document.body.dataset.theme] || 1), 0.55, 0, 0.022);
    if (index % 4 === 0) tone(scale[index] / 2, 1.2, 0, 0.028);
  }
  let sync = () => {};
  if (tv) {
    const controls = document.createElement("div");
    controls.className = "tv-tools";
    controls.innerHTML =
      '<button aria-pressed="false">Effects</button><button aria-pressed="false">Music</button><button aria-pressed="false">Reduce motion</button>';
    document.body.append(controls);
    const [fx, song, motion] = controls.children;
    const enable = () => {
      audio ||= new AudioContext();
      audio.resume();
    };
    document.addEventListener("pointerdown", enable, { once: true });
    let applied = {};
    sync = (settings) => {
      for (const [key, btn] of [
        ["music", song],
        ["effects", fx],
        ["motion", motion],
      ]) {
        if (
          settings[key] !== undefined &&
          settings[key] !== applied[key] &&
          String(settings[key]) !== btn.getAttribute("aria-pressed")
        )
          btn.click();
      }
      applied = { ...settings };
    };
    fx.onclick = () => {
      enable();
      effects = !effects;
      fx.setAttribute("aria-pressed", effects);
      chime([440, 660]);
    };
    song.onclick = () => {
      enable();
      if (music) {
        clearInterval(music);
        music = null;
      } else {
        bar();
        music = setInterval(bar, 380);
      }
      song.setAttribute("aria-pressed", Boolean(music));
    };
    motion.onclick = () => motion.setAttribute("aria-pressed", document.body.classList.toggle("still"));
  }

  function tick(state) {
    const left = Math.ceil(state.round_deadline - Date.now() / 1000);
    const intro = left - state.timer_seconds;
    let badge = document.querySelector(".stage-count");
    if (intro > 0 && intro <= 3) {
      if (!badge) {
        badge = document.createElement("div");
        badge.className = "stage-count";
        document.body.append(badge);
      }
      badge.textContent = intro;
    } else badge?.remove();
    if (!tv || lastTick === state.round.turn + ":" + left) return;
    lastTick = state.round.turn + ":" + left;
    if (intro > 0 || (left <= 3 && left > 0)) chime([intro > 0 ? 440 : 740]);
    if (intro === 0) chime([660, 880]);
    document.body.classList.toggle("last-seconds", left <= 5);
  }

  function celebrate(stage) {
    if (quietMotion()) return;
    const shower = document.createElement("div");
    shower.className = "spark-shower";
    shower.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 54; i++) {
      const paper = document.createElement("i");
      paper.style.cssText = `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.8}s;background:${["#ffda58", "#ff806b", "#66ebde", "#fff", "#ac9bff"][i % 5]}`;
      shower.append(paper);
    }
    stage.append(shower);
    setTimeout(() => shower.remove(), 3400);
  }

  function podium(stage, state) {
    if (state.scoring_style === "cooperative") return;
    const all = state.team_mode ? state.teams : state.players.filter((p) => !p.is_controller);
    const winners = [...all].sort((a, b) => b.score - a.score).slice(0, 3);
    if (!winners.length) return;
    const row = document.createElement("div");
    row.className = "tv-podium";
    winners.forEach((p, i) => {
      const rank = winners.findIndex((w) => w.score === p.score) + 1;
      const step = document.createElement("section");
      step.className = "rank-" + rank;
      step.innerHTML = `<strong>${["🥇", "🥈", "🥉"][rank - 1]} ${escapeHTML(p.name)}</strong><b>${Number(p.score)}</b>`;
      row.append(step);
    });
    stage.querySelector(".act-display-team-board, .display-team-board")?.remove();
    stage.querySelector("h1").after(row);
    const more = stage.querySelector(".display-top-players");
    if (more) {
      const details = document.createElement("details");
      details.innerHTML = "<summary>Player scores</summary>";
      more.replaceWith(details);
      details.append(more);
    }
  }

  function victory(state, id, fallback) {
    const tune = state.show?.styles[id]?.sound;
    chime(
      {
        Brass: [392, 523, 659, 784],
        Bells: [784, 988, 1175, 1568],
        Arcade: [330, 660, 494, 988, 1318],
        Harp: [440, 554, 659, 880, 1108],
      }[tune] || fallback,
    );
  }
  function render(state, mode) {
    const stage = document.querySelector(".display-stage");
    if (!stage) return;
    const phase = state.phase;
    const key = [phase, state.round_index, state.question_index, state.completion_number].join("-");
    const fresh = key !== previous;
    previous = key;
    document.body.dataset.theme = mode === "bee" ? "bee" : phase === "finished" ? "final" : mode || "lobby";
    document.body.dataset.phase = phase;
    if (phase !== "round") {
      document.querySelector(".stage-count")?.remove();
      document.body.classList.remove("last-seconds");
    }
    if (fresh) stage.classList.add("arrival");
    const board = stage.querySelectorAll(".act-display-team, .display-team-card");
    board.forEach((card, i) => {
      const mascot = document.createElement("span");
      mascot.className = "mascot";
      mascot.setAttribute("aria-hidden", "true");
      mascot.textContent = card.classList.contains("team-gold") ? "🦁" : "🐬";
      card.prepend(mascot);
      const score = state.teams[i].score,
        delta = score - scores[i];
      const output = card.querySelector("output, .display-team-card strong");
      if (output && delta && !quietMotion()) {
        const from = scores[i],
          start = performance.now();
        const animate = (now) => {
          const t = Math.max(0, Math.min(1, (now - start) / 650));
          output.textContent = Math.round(from + delta * (1 - (1 - t) ** 3));
          if (t < 1 && output.isConnected) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
        output.classList.add("bump");
      }
    });
    scores = (state.teams || []).map((team) => team.score);
    if (phase === "finished") podium(stage, state);
    if (!fresh) return;
    if (phase === "finished") {
      const winner =
        state.scoring_style === "cooperative"
          ? null
          : [...(state.teams || [])].sort((a, b) => b.score - a.score)[0];
      victory(state, winner?.id, [392, 494, 587, 784, 988, 1175]);
      celebrate(stage);
    } else if (phase === "reveal") {
      const win =
        mode === "bee" || state.last_result?.outcome === "correct" || state.last_result?.correct_guesses > 0;
      if (win) victory(state, state.active_team_id, [523, 659, 784, 1046]);
      else chime([392, 330]);
      if (win) celebrate(stage);
    } else if (phase === "prepare" && state.party) {
      const tunes = { act:[330,440,330],draw:[392,494,587],clue:[523,392,523],guess:[294,370,440,587] };
      chime(state.party.finale ? [392,523,659,784,1046] : tunes[mode] || [392,523]);
    } else if (phase === "prepare" || phase === "question") chime([392, 523]);
  }
  function beeTick(index, remaining) {
    const key = "bee-" + index + "-" + remaining;
    if (!tv || lastTick === key) return;
    lastTick = key;
    if (remaining <= 3 && remaining > 0) chime([740]);
  }
  return {
    render,
    tick,
    beeTick,
    quietMotion,
    sync: (settings) => sync(settings),
    fanfare: (stage) => {
      chime([523, 659, 784, 1046]);
      celebrate(stage);
    },
  };
})();
