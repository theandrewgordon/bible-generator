// The beam is drawn in lane coordinates. Only the light travels, never
// the line that the camera uses to judge the duck.
const colors = {
  volcano: ["#ff381a", "#ffb12d"],
  worship: ["#008bff", "#73faff"],
  space: ["#a52aff", "#ff8cec"],
};

export function drawLaserLine(c, width, y, hit, theme, time = 0, calm = false) {
  const [light, rim] = colors[theme.id] ?? [theme.overheadColor, "#fff"];
  const t = calm ? 0 : time;
  const scale = Math.min(1.6, Math.max(.54, width / 920), y / 88);
  if (scale <= 0 || width <= 0) return;
  const w = width / scale;
  c.save();
  c.translate(0, y);
  c.scale(scale, scale);
  c.beginPath();
  c.rect(0, -88, w, 128);
  c.clip();

  function polygon(fill, points) {
    c.beginPath();
    for (const [x, dy] of points) c.lineTo(x, dy);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  function band(top, bottom, stops) {
    const gradient = c.createLinearGradient(0, top, 0, bottom);
    for (const [offset, color] of stops) gradient.addColorStop(offset, color);
    return gradient;
  }
  function strip(height, fill) {
    c.fillStyle = fill;
    c.fillRect(0, -height / 2, w, height);
  }

  strip(72, band(-36, 36, [[0, light+"00"], [.5, light+"cc"], [1, light+"00"]]));
  strip(15, "#160c30a8");
  strip(12, light);
  strip(7, rim);
  strip(hit ? 6 : 3, "#fff");

  // Twin streams of light and cut metal housings, mirrored at the edges.
  const metal = band(-36, 36, [[0,"#f8fbff"],[.17,"#8d99be"],[.48,"#423c68"],[.54,"#231d40"],[.92,"#10132a"],[1,"#7b82a2"]]);
  for (const side of [1, -1]) {
    c.save();
    if (side === -1) { c.translate(w, 0); c.scale(-1, 1); }
    for (let i = 0; i < 4; i++) {
      const phase = (i / 4 + t * .48) % 1;
      const x = 40 + phase * (w / 2 - 40);
      const length = Math.min(44, w * .05) * Math.sin(phase * Math.PI);
      polygon("#fffbd5", [[x-length, -3], [x, -5], [x+5, 0], [x-length, 2]]);
    }
    polygon("#110e24", [[0,-38],[27,-38],[48,-17],[48,17],[27,38],[0,38]]);
    polygon(metal, [[0,-34],[25,-34],[44,-15],[44,15],[25,34],[0,34]]);
    polygon("#15172f", [[0,-21],[17,-21],[32,-10],[32,10],[17,21],[0,21]]);
    for (const x of [0, 10]) {
      polygon(rim, [[x,-13],[x+5,-13],[x+11,0],[x+5,13],[x,13],[x+6,0]]);
    }
    const glow = c.createRadialGradient(44,0,0,44,0,32);
    glow.addColorStop(0,"#ffffff");
    glow.addColorStop(.32,rim);
    glow.addColorStop(1,light+"00");
    c.fillStyle = glow;
    c.fillRect(12,-32,64,64);
    polygon("#fff", [[40,0],[44,-19],[48,-3],[72,0],[48,3],[44,19]]);
    c.restore();
  }

  // Leave the middle of each camera lane clear below the beam.
  for (const x of [w*.23, w*.77]) {
    const dy = 11 + 3 * Math.sin(t * 5);
    for (const offset of [0, 10]) {
      const a = dy + offset;
      polygon("#130d29", [[x-15,a-3],[x,a+4],[x+15,a-3],[x+15,a+6],[x,a+14],[x-15,a+6]]);
      polygon(offset ? "#fff" : rim, [[x-13,a],[x,a+6],[x+13,a],[x+13,a+5],[x,a+11],[x-13,a+5]]);
    }
  }

  const compact = width < 510;
  const prompt = compact ? (theme.id === "worship" ? "BOW LOW" : "DUCK LOW")
    : theme.overheadText.replaceAll("▼","").trim();
  const size = compact ? 25 : 21;
  c.font = "900 "+size+"px system-ui,sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const half = Math.min(w/2-20, c.measureText(prompt).width/2+31);
  c.translate(w/2, -39);
  function plaque(r, h, fill) {
    polygon(fill, [[-r,0],[-r+16,-h],[r-16,-h],[r,0],[r-16,h],[-r+16,h]]);
  }
  plaque(half+3, 25, "#130f27");
  plaque(half, 22, hit ? "#fff" : rim);
  plaque(half-3, 19, "#17132f");
  c.fillStyle = "#fff";
  c.fillText(prompt, 0, 0, Math.max(1, 2*half-45));
  c.restore();
}
