"use strict";
const FamilyFinale = (() => {
  const esc = (value) => escapeHTML(value);
  const medals = ["Adventure complete", "Bronze", "Silver", "Gold"];
  const colors = ["#8be4dd", "#f5aa76", "#dce9ff", "#ffda69"];
  const portrait = (animal) => "/static/adventure/" + animal + ".svg";
  let clock, lastShow, dialog;
  function stats(s) {
    const r = s.show.recap;
    return `<div class="memory-stats"><span><b>${s.family_score}</b>points</span><span><b>${r.solved} / ${r.played}</b>solved</span><span><b>${r.longest}</b>best streak</span></div>`;
  }
  function medal(s) {
    return `<span class="night-medal" style="--metal:${colors[s.party.medal]}" aria-hidden="true">★</span>`;
  }
  function encore(s, stage) {
    const { awards, recap, tv, drawings, favorites } = s.show;
    const slides = awards.map(
      (award, i) =>
        `<small>Give a cheer for our ${esc(award.title)}!</small><img class="hero-pal" alt="" src="${portrait(s.party.avatars[i])}"><h2>${esc(award.who)}</h2><p>${esc(award.detail)}</p>`,
    );
    const h = recap.highlight;
    if (h)
      slides.push(
        `<small>Remember this turn?${s.party.journey?.fun ? "" : " · +" + h.points + " points"}</small><h2>${esc(h.answer)}</h2><p>Everyone, act it out together!</p>`,
      );
    for (const d of drawings.filter((d) => favorites.includes(String(d.round)))) {
      const picture = GameInk.pictures().find((g) => g.round === d.round);
      slides.push(
        `<small>Family favorite · Card ${d.round}</small>${picture ? `<img class="encore-art" alt="" src="${esc(picture.src)}">` : ""}<h2>${esc(d.answer)}</h2>`,
      );
    }
    slides.push(
      `<small>One last high five!</small>${medal(s)}<h2>${s.party.journey?.fun ? "Adventure complete" : medals[s.party.medal] + " · " + s.family_score + " pts"}</h2><p>Tell someone what you loved about their turn.</p>`,
    );
    const el = document.createElement("section");
    el.className = "encore";
    const stop =
      s.show.remote && role !== "display"
        ? '<button class="bee-button secondary" data-show="page" data-value="&quot;podium&quot;">Back to results</button>'
        : "";
    el.innerHTML = '<div aria-live="polite"></div>' + stop;
    stage.prepend(el);
    let previous = -1;
    function tick() {
      const index = Math.max(0, Math.floor((Date.now() / 1000 - tv.started) / 5));
      if (!el.isConnected || index >= slides.length) {
        clearInterval(clock);
        el.remove();
        return;
      }
      if (previous === index) return;
      previous = index;
      el.firstChild.innerHTML = `<strong>VICTORY LAP · ${index + 1} / ${slides.length}</strong>${slides[index]}`;
      const token = tv.started + "-" + index;
      if (lastShow !== token && (index === 0 || index === slides.length - 1)) GameStage.fanfare(el);
      lastShow = token;
    }
    clock = setInterval(tick, 200);
    tick();
  }
  function image(src) {
    const img = new Image();
    img.src = src;
    return img
      .decode()
      .then(() => img)
      .catch(() => null);
  }
  async function postcard(s) {
    dialog?.remove();
    const box = document.createElement("dialog");
    dialog = box;
    const pics = GameInk.pictures().filter((g) => s.show.drawings.some((d) => d.round === g.round));
    const best = pics.length > 0;
    box.className = "postcard";
    box.innerHTML = `<h2>Our game night</h2><canvas width="1200" height="1200" aria-label="Keepsake preview"></canvas>
   <label><input type="checkbox" id="include-names"> Include nicknames</label>
   ${best ? `<label>Drawing <select><option value="">No drawing</option>${pics.map((g) => `<option value="${g.round}">#${g.round} · ${esc(g.answer)}</option>`).join("")}</select></label>` : ""}
   <small>Preview what leaves this device. Room codes stay private.</small>
   <div><button class="bee-button primary" disabled>Save PNG</button><button class="bee-button secondary" disabled>Share</button><button class="text-button">Close</button></div>`;
    document.body.append(box);
    box.showModal();
    const [save, share, close] = box.querySelectorAll("button");
    close.onclick = () => box.close();
    box.onclose = () => box.remove();
    const canvas = box.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    const pals = await Promise.all(s.party.avatars.map((a) => image(portrait(a))));
    let version = 0;
    async function draw() {
      const id = ++version;
      save.disabled = share.disabled = true;
      const entry = pics.find((g) => String(g.round) === box.querySelector("select")?.value);
      const art = entry && (await image(entry.src));
      if (id !== version) return;
      const gold = colors[s.party.medal],
        r = s.show.recap;
      const bg = ctx.createLinearGradient(0, 0, 1200, 1200);
      bg.addColorStop(0, "#151d54");
      bg.addColorStop(0.55, "#492976");
      bg.addColorStop(1, "#143e59");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1200, 1200);
      ctx.strokeStyle = gold;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(30, 30, 1140, 1140, 54);
      ctx.stroke();
      function text(str, x, y, size, color = "#fff9e8", max = 1050) {
        ctx.font = "800 " + size + "px system-ui";
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.fillText(str, x, y, max);
      }
      for (let i = 0; i < 32; i++)
        text(
          "✦",
          i % 2 ? 78 + ((i * 17) % 53) : 1070 + ((i * 17) % 53),
          108 + ((i * 147) % 980),
          14 + (i % 4) * 4,
          gold,
        );
      text("F A I T H   S P A R K S    /    F A M I L Y   G A M E   N I G H T", 600, 125, 26, gold);
      text(s.party.route?.name || "Our Bible adventure", 600, 241, 78);
      text(
        s.party.journey?.fun
          ? "Adventure complete"
          : medals[s.party.medal] + "  ·  " + s.family_score + " points",
        600,
        324,
        52,
        gold,
      );
      if (art) {
        ctx.fillStyle = "white";
        ctx.fillRect(330, 366, 540, 355);
        ctx.drawImage(art, 330, 366, 540, 355);
        text(entry.answer, 600, 768, 34);
      } else {
        ctx.beginPath();
        ctx.arc(600, 543, 158, 0, Math.PI * 2);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.strokeStyle = "#fff3c2";
        ctx.lineWidth = 10;
        ctx.stroke();
        text("★", 600, 619, 222, "#352363");
        text(r.reference || "Together we shine", 600, 777, 42);
      }
      const w = 990 / pals.length;
      pals.forEach((p, i) => {
        const x = 105 + w * (i + 0.5);
        if (p) ctx.drawImage(p, x - 68, 827, 136, 136);
        if (box.querySelector("input").checked) text(s.family.order[i], x, 1004, 31, "white", w - 10);
      });
      text(
        r.solved +
          " of " +
          r.played +
          " solved   •   " +
          r.longest +
          " in a row   •   " +
          pals.length +
          " players",
        600,
        1100,
        39,
        gold,
      );
      canvas.toBlob((blob) => {
        if (id !== version || !blob) return;
        const file = new File([blob], "family-game-night.png", { type: "image/png" });
        save.disabled = false;
        save.onclick = () => {
          const link = document.createElement("a");
          link.download = file.name;
          link.href = URL.createObjectURL(file);
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 30000);
        };
        share.hidden = !navigator.canShare?.({ files: [file] });
        share.disabled = false;
        share.onclick = async () => {
          try {
            await navigator.share({ files: [file], title: "Family Game Night" });
          } catch (e) {
            if (e.name !== "AbortError")
              box.querySelector("small").textContent = "Sharing unavailable. Save the PNG instead.";
          }
        };
      });
    }
    box.onchange = draw;
    draw();
  }
  function render(s) {
    clearInterval(clock);
    document.body.classList.toggle("one-screen", !!s.party?.single && role === "player");
    if (s.party?.single && role === "player") document.body.classList.toggle("still", !!s.show.tv.motion);
    if (!s.show?.recap || s.phase !== "finished") {
      dialog?.close();
      return;
    }
    const tv = role === "display",
      stage = app.querySelector(".finished-stage,.display-final");
    if (!stage) return;
    const r = s.show.recap;
    stage.classList.add("souvenir");
    stage.querySelector(".celebration-mark")?.remove();
    stage.querySelector("h1").insertAdjacentHTML("beforebegin", medal(s));
    const buttons =
      s.show.remote && !tv
        ? `<div class="night-buttons"><button class="bee-button primary" data-show="page" data-value="&quot;encore&quot;">Start victory lap</button><button id="make-card" class="bee-button secondary">Save a keepsake</button></div>`
        : "";
    stage.querySelector(".party-trail")?.insertAdjacentHTML("afterend", stats(s) + buttons);
    stage.querySelector("#make-card")?.addEventListener("click", () => postcard(s));
    if (!tv) {
      stage.querySelector(".team-scoreboard")?.remove();
      const ceremony = stage.querySelector(".ceremony");
      const actionsRow = stage.querySelector(".night-buttons");
      const again = stage.querySelector("#play-again");
      if (again) actionsRow?.append(again);
      if (ceremony) {
        actionsRow?.after(ceremony);
        const certificates = ceremony.querySelector(".certificates");
        const details = document.createElement("details");
        details.innerHTML = "<summary>Everyone’s awards · " + s.show.awards.length + "</summary>";
        ceremony.append(details);
        details.append(certificates, ceremony.querySelector('[data-show="print"]'));
        const gallery = stage.querySelector(".ink-gallery");
        if (gallery) ceremony.before(gallery);
      }
      const ref = stage.querySelector(".learning-summary");
      if (ref) ref.remove();
      stage.querySelectorAll(".circle-progress").forEach((el) => el.remove());
      const actions = stage.querySelector(".next-game-actions");
      if (actions)
        actions.insertAdjacentHTML(
          "beforebegin",
          `<div class="reflection"><b>${esc(r.reference || "One last question")}</b><p>What part of tonight’s story would you tell a friend?</p></div>`,
        );
      if (ref) actions?.after(ref);
    }
    if (s.show.tv.page === "encore") encore(s, stage);
  }
  return { render };
})();
