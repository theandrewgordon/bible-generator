/* =====================================================================
 * LEVEL 1-4: THE RAINBOW PROMISE  (Genesis 8–9)
 * ---------------------------------------------------------------------
 * Linear walk, start → finish (players walk toward -z, downhill):
 *   Mountaintop  (z 44..30)  the ark rests on Ararat; Breastplate of Righteousness
 *   Windy ridge  (z 30..2)   a narrow winding ridge; gusts blow sideways
 *   Valley       (z 2..-44)  the flood water is going down; rainbow crystals, altar stones
 * One idea: the windy ridge (the camera looks down on it so the edges are clear). Tasks happen on the
 * way: light 7 rainbow crystals by running through them + carry 3 stones to build an altar of thanks
 * (Genesis 8:20).
 * The crystals are just a game activity. The rainbow is God's sign: He sets it in the
 * sky at the finale (Genesis 9:13); the kids do not make it.
 * Only edit THIS file to change the level. See GEMINI.md.
 * ===================================================================== */

const RAIN = {
  crystals: [],
  stones: [],
  streaks: [],
  rainbow: null,
  rainbowShown: false,
  gustSeen: 0,
  warned: 0,
  lastWarn: -1,
  gust: 0,            // current gust strength (signed: + blows toward +x)
  ALTAR: [0, -38],
  TOP: 14             // mountaintop height
};

// centre line of the winding ridge (used by terrain, crystals and the test)
function ridgeX(z) { return 5 * Math.sin((z - 2) * 0.2); }
function ridgeTop(z) { return z >= 30 ? RAIN.TOP : z <= 2 ? 0 : RAIN.TOP * (z - 2) / 28; }

const LEVEL = {
  id: '1-4',
  artDirection:{checkpointSigns:false},
  bibleConnection: {"passage": "Genesis 8:20–22; 9:8–17", "text": "Noah built an altar after the flood, and God gave the rainbow as His covenant sign. The ridge and colored crystals are game activities. They do not make God’s promise or create His rainbow."},
  world: 'World 1-4',
  title: 'The Rainbow Promise',
  sky: 0xa5d8ff,
  ambient: 0.85,
  leafIcon: '🫒',
  leafColor: 0x65a30d,
  spawn: [-3, 40],
  bounds: { minX: -19, maxX: 19, minZ: -54, maxZ: 46 },
  approach: ['stones', 'meadow:ox', 'mover'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Come down the mountain and build Noah’s altar. The rainbow crystals are optional.',

  intro: [
    { text: 'And the ark rested in the seventh month, on the seventeenth day of the month, upon the mountains of Ararat.', ref: 'Genesis 8:4' },
    { text: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.', ref: 'Genesis 9:13' }
  ],

  introStory: [
    { art: '🕊️', text: 'And the dove came in to him in the evening; and, lo, in her mouth was an olive leaf pluckt off: so Noah knew that the waters were abated from off the earth.', ref: 'Genesis 8:11' },
    { art: '⛰️', title: 'Out of the Ark!', text: window.SQJourney ? 'The flood is over! Come down the mountain with Noah’s family. The crystals are optional.' : 'The flood is over! Climb down the windy mountain, light the seven rainbow crystals, and build an altar to thank God.' }
  ],

  tasks: [
    { id: 'crystals', icon: '💎', label: 'Light the rainbow crystals', total: 7 },
    { id: 'altar', icon: '🪨', label: 'Build the altar of thanks', total: 3 }
  ],

  memoryVerse: { text: 'While the earth remaineth, seedtime and harvest, and cold and heat, and summer and winter, and day and night shall not cease.', ref: 'Genesis 8:22' },

  ending: {
    verse: { text: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.', ref: 'Genesis 9:13' },
    message: 'God keeps His promises. Every rainbow reminds us!'
  },

  quiz: [
    { q: 'What sign did God set in the cloud?', ref: 'Genesis 9:13', options: ['A star', 'A rainbow', 'A dove'], answer: 1 },
    { q: 'What did the dove bring back to Noah?', ref: 'Genesis 8:11', options: ['An olive leaf', 'A fish', 'A flower'], answer: 0 },
    { q: 'Where did the ark come to rest?', ref: 'Genesis 8:4', options: ['On a beach', 'In Egypt', 'On the mountains of Ararat'], answer: 2 }
  ],

  music: {
    bpm: 112,
    notes: [72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 0, 0,
            77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 76, 0, 72, 0, 0, 0],
    bass: [48, 48, 53, 53, 55, 55, 48, 48]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    if (z > 2) {                                                       // mountain + ridge
      const top = ridgeTop(z);
      const half = z >= 30 ? 9 : 3.2;                                  // wide top, narrow ridge
      const cx = z >= 30 ? 0 : ridgeX(z);
      const d = Math.abs(x - cx);
      const bump = Math.sin(x * 0.7) * Math.cos(z * 0.5) * 0.15;
      if (d < half) return top + bump;
      return Math.max(-3, top - (d - half) * 30) + bump;               // sheer cliffs: falling always ends in a bubble
    }
    let h = Math.sin(x * 0.3) * 0.3 + Math.cos(z * 0.23) * 0.3;        // valley
    h += Math.max(0, Math.abs(x) - 15) * 1.6;
    const lake = Math.hypot((x - 12) / 6, (z + 16) / 10);              // the flood water still going down
    if (lake < 1) h -= 2.8 * Math.min(1, (1 - lake) * 4);
    return h;
  },

  groundColor(x, z, h) {
    if (z > 2 && h < ridgeTop(z) - 1) return h < -1.5 ? 0x475569 : 0x78716c;   // cliffs
    if (z <= 2 && h < -0.8) return 0x2563eb;
    if (z > 30) return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0x84a95b : 0x7a9f52;
    if (z > 2) return Math.abs(x - ridgeX(z)) < 1.2 ? 0xa8a27e : Math.sin(x * 2.1 + z * 1.3) > 0.4 ? 0x8f9a6c : 0x97a172;   // the ridge: a worn track along the middle
    if (z <= 2 && h < -0.2) return 0x6e6248;                                        // mud the flood water left behind
    return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0x6cc65f : 0x60b954;
  },

  /* ---------- build ---------- */
  playHint(){
    if(RAIN.lookout?.active)return RAIN.lookout.hint;
    return RAIN.bank?.hint||RAIN.liftHint||RAIN.shelters?.hint||
      (RAIN.chapter&&!RAIN.stones[0]?.delivered?'Follow the ridge down. Take one stone to the altar.':'');
  },
  teamContribution(p){
    const n=RAIN.shelters?.owners[p.slot];
    return n?n+(n===1?' shelter raised':' shelters raised'):'';
  },
  build(api) {
    RAIN.shelters=null;RAIN.trailArt=null;RAIN.liftHint='';
    const T = api.THREE;

    // --- the ark resting on the mountain ---
    // (beside the path, not behind the players, so it never blocks the camera)
    const AX = 6, AZ = 37;
    LEVEL._ark(api, AX, AZ);                                            // a boat-shaped hull, a house with windows, the door open (presentation)
    api.box({ x: AX, z: AZ, w: 5, h: 3, d: 12, y: RAIN.TOP, color: 0x7a5230 }).mesh.visible = false;   // collision only

    // animals stretching their legs (they wander; calling them is just for fun)
    [['sheep', -6, 38], ['sheep', -7, 36], ['goat', 1, 41], ['dove', 1, 35]].forEach(([kind, x, z]) => api.follower({ x, z, kind }));

    // Breastplate of Righteousness: stand firm in the wind
    api.armor('breastplate', -1, 35);

    // old flood water around the mountain + hazard (falling off the ridge)
    const flood = new T.Mesh(new T.PlaneGeometry(60, 46), new T.MeshLambertMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.7 }));
    flood.rotation.x = -Math.PI / 2; flood.position.set(0, -1.7, 24); api.add(flood);   // (all round the mountain top too: falling off is always a bubble)
    api.hazard({ x: 0, z: 24, w: 60, d: 44 }, { maxY: -1.4, msg: 'Whoosh! Blown off the ridge. Lean into the wind, or wear the Breastplate 🦺' });

    // the lake in the valley (Fisherman can wade)
    const lake = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }));
    lake.rotation.x = -Math.PI / 2; lake.scale.set(6, 10, 1); lake.position.set(12, -0.7, -16); api.add(lake);
    api.hazard({ x: 12, z: -16, w: 12, d: 20 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The flood water is still deep here (the Fisherman can wade).' });

    // --- rainbow crystals: stand on the pad until it lights ---
    const colors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x6366f1, 0xa855f7];
    const names = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];
    const spots = [
      [-6, 33, RAIN.TOP],                       // red: mountaintop
      [ridgeX(22), 22, ridgeTop(22)],           // orange: windy ridge
      [ridgeX(11), 11, ridgeTop(11)],           // yellow: windy ridge
      [-8, -6, null],                           // green: valley
      [3, -30, null],                           // blue: valley
      [-12, -20, 6],                            // indigo: top of the tall rock (ride the lift)
      [10, -34, null]                           // violet: valley
    ];
    spots.forEach(([x, z, y], i) => {
      const gy = y === null ? api.terrain(x, z) : y;
      const pedestal = new T.Mesh(new T.CylinderGeometry(0.5, 0.7, 0.6, 8), api.texMat(0xd6d3d1, 'stone'));
      pedestal.position.set(x, gy + 0.3, z); api.add(pedestal);
      const gem = new T.Mesh(new T.OctahedronGeometry(0.55), new T.MeshLambertMaterial({ color: colors[i], transparent: true, opacity: 0.55 }));
      gem.position.set(x, gy + 1.4, z); api.add(gem);
      const c = { x, z, y: gy, gem, lit: false, name: names[i] };
      c.zone = api.zone({
        x, z, y: gy, r: 1.8, time: 0.3, color: colors[i],
        onDone(helpers) {
          c.lit = true;
          gem.material.opacity = 1; gem.material.emissive = new T.Color(colors[i]).multiplyScalar(0.6);
          api.puff(x, gy + 1.4, z, colors[i], 14);
          api.sfx('coin');
          api.task('crystals');
          helpers.forEach((p) => api.servant(p, 3));
          // (it shines: the board counts it)
        }
      });
      RAIN.crystals.push(c);
    });

    // tall rock with a lift beside it (indigo crystal on top)
    RAIN.tallRock = api.box({ x: -12, z: -20, w: 3.4, h: 6 - api.terrain(-12, -20), d: 3.4, y: api.terrain(-12, -20), color: 0x8b8178 });
    RAIN.lift=api.mover({ w: 2.4, h: 0.4, d: 2.4, path: [[-9, api.terrain(-9, -20) - 0.1, -20], [-9, 5.6, -20]], speed: 1.8, wait: 1.2 });

    // --- altar of thanks: carry 3 stones to it ---
    const ax = RAIN.ALTAR[0], az = RAIN.ALTAR[1];
    const base = new T.Mesh(new T.CylinderGeometry(2, 2.2, 0.3, 10), api.texMat(0xa8a29e, 'stone'));
    base.position.set(ax, api.terrain(ax, az) + 0.15, az); api.add(base);
    const pile = [];
    for (let i = 0; i < 3; i++) {
      const s=new T.Mesh(new T.DodecahedronGeometry(1,0),api.texMat([0x9c8c73,0x897764,0xb8a083][i],'stone'));
      s.scale.set(1.46-i*.15,.42,1.27-i*.12);
      s.position.set(ax,api.terrain(ax,az)+.55+i*.55,az);
      s.rotation.y=i*.67;s.visible=false;s.castShadow=s.receiveShadow=true;api.add(s);
      pile.push(s);
    }
    RAIN.chapter = !!window.SQJourney && !LEVEL.excursion;
    RAIN.bank=null;
    if (RAIN.chapter) {
      RAIN.buildZone = api.zone({
        x: ax, z: az, r: 3.4, time: 1.8, hidden: true,
        action: 'Build the altar', working: 'Stacking stones',
        onDone(helpers) {
          pile.forEach(m => m.visible = true);
          helpers.forEach(p => api.servant(p, 4, 'for helping at the altar!'));
          api.sfx('build');
          api.task('altar');
          api.story([{ art: '🪨', title: 'Noah gives thanks · Genesis 8:20',
            text: 'Noah built an altar to the LORD. He offered burnt offerings from every kind of clean animal and clean bird.' }], () => {});
        }
      });
      RAIN.pile = pile;
    }
    const stones = RAIN.chapter ? [[-6, -12, false]] : [[-6, -12, false], [2, -8, false], [7, -30, true]];
    stones.forEach(([x, z, heavy]) => {
      const rock = new T.Mesh(new T.DodecahedronGeometry(heavy ? 0.75 : 0.5, 0), api.mat(heavy ? 0x6b7280 : 0x9ca3af));
      rock.castShadow = true;
      const g = new T.Group(); g.add(rock);
      RAIN.stones.push(api.carryable({
        x, z, mesh: g, heavy, name: 'altar stone', to: 'the altar',
        deliverTo: { x: ax, z: az, r: 3.2 },
        onDeliver(p) {
          if (RAIN.chapter) {
            pile[0].visible = true;
            RAIN.buildZone.show(true);
            api.sfx('build');
            api.toast('Use Action in the ring to build the altar together.', 3300);
            return;
          }
          api.task('altar');
          pile[api.taskCount('altar') - 1].visible = true;
          api.servant(p, 8, 'for building the altar!');
          api.sfx('build');
          // (the altar grows: you can see it)
        }
      }));
    });

    // --- fragments ---
    // 1: a rocky outcrop beside the windy ridge (jump across the gap)
    const oz = 17, ox = ridgeX(oz) + 5.6, otop = ridgeTop(oz) + 0.3;
    api.stump(ox, oz, otop - api.terrain(ox, oz), 1.2);
    api.fragment({ x: ox, z: oz, y: otop + 1.4 });
    // 2: the Fisherman nets it from the lake
    api.fragment({ x: 12, z: -11, y: 0.6, net: true });
    // 3: climb the stumps in the valley corner
    api.stump(-11, -29, 1.2);
    api.stump(-13, -31.5, 2.4);
    api.stump(-14, -34.5, 3.6);
    api.fragment({ x: -14, z: -34.5, y: api.terrain(-14, -34.5) + 3.6 + 1.4 });

    // --- a few olive trees in the valley ---
    [[-14, -4], [14, -2], [-15, -14], [15, -36], [-6, -44], [8, -44]].forEach(([x, z]) => api.tree(x, z, 0.9, 0x65a30d));

    // --- wind streaks (only visible during gusts) ---
    for (let i = 0; i < 14; i++) {
      const s = new T.Mesh(new T.BoxGeometry(2.4, 0.06, 0.06), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
      api.add(s);
      RAIN.streaks.push({ mesh: s, off: Math.random() * 20, y: Math.random() * 3, z: (Math.random() - 0.5) * 12 });
    }

    // --- the rainbow (appears at the gathering) ---
    const bow = new T.Group();
    colors.forEach((c, i) => {
      const arc = new T.Mesh(new T.TorusGeometry(15 - i * 0.6, 0.32, 6, 64, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false }));
      bow.add(arc);
    });
    bow.position.set(0, -2, -50);
    bow.rotation.x = -0.55;                                            // lean toward the camera so kids can see it
    api.add(bow);
    RAIN.rainbow = bow;

    // --- Golden Scroll challenge course (across the valley sky): blocks, crumbling platforms, a spring ---
    api.course([
      { x: 14, z: -39.4, top: 0.46, kind: 'block' },
      { x: 10.6, z: -40.6, top: 1.46, kind: 'float' },
      { x: 7.2, z: -39.4, top: 2.36, kind: 'crumble' },
      { x: 3.8, z: -40.6, top: 3.16, kind: 'crumble' },
      { x: 0.4, z: -39.4, top: 3.36, kind: 'float' },
      { x: -3, z: -40.6, top: 3.66, kind: 'spring' },
      { x: -6.4, z: -39.4, top: 7.86, kind: 'float' },
      { x: -9.8, z: -40.6, top: 8.46, kind: 'crumble' },
      { x: -13.2, z: -39.4, top: 9.06, kind: 'float' }
    ]);

    api.leaves([[-3, 36], [-2, 32], [ridgeX(27), 27], [ridgeX(19), 19], [ridgeX(15), 15], [ridgeX(7), 7], [ridgeX(4), 4],
      [0, -2], [-4, -10], [4, -14], [0, -20], [-2, -28], [5, -34], [0, -42], [-9, -20, 7.2]]);

    // --- camera: look down on the windy ridge (both edges in view); low and wide at the altar to see the rainbow ---
    api.camZone({ minX: -12, maxX: 12, minZ: 2, maxZ: 30, yaw: 0, height: 14, back: 10, pull: 0 });
    RAIN.altarView=api.camZone({ minX: -8, maxX: 8, minZ: -44, maxZ: -32, yaw: 0, height: 6.5, back: 13, focus: [0, 6, -48], pull: 0.35 });
    LEVEL._dress(api);
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  _ark(api, AX, AZ) {
    const T = api.THREE, g = new T.Group(), TOP = RAIN.TOP;
    const pitch = api.texMat(0x3b2817, 'wood'), plank = api.texMat(0x8a5f36, 'wood'), roofMat = api.texMat(0x6b4a2c, 'wood'), dark = new T.MeshLambertMaterial({ color: 0x1c140c });
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const sh = new T.Shape(), lift = (u) => Math.max(0, Math.abs(u) - 4.2) / 2.0;
    sh.moveTo(-6.4, TOP + 0.6); for (let u = -6.4; u <= 6.41; u += 0.4) sh.lineTo(u, TOP + 3 + lift(u) * lift(u) * 1.2);
    sh.lineTo(6.4, TOP + 0.6); sh.quadraticCurveTo(0, TOP - 0.4, -6.4, TOP + 0.6);
    const hull = M(new T.ExtrudeGeometry(sh, { depth: 5, bevelEnabled: false }), pitch, AX - 2.5, 0, AZ); hull.rotation.y = Math.PI / 2;   // pitched within and without (Genesis 6:14)
    for (let k = 0; k < 3; k++) [-1, 1].forEach((sd) => M(new T.BoxGeometry(0.05, 0.08, 11.4), plank, AX + sd * 2.53, TOP + 1.0 + k * 0.7, AZ));
    M(new T.BoxGeometry(3.6, 2.1, 7.4), plank, AX, TOP + 4.05, AZ);
    for (let z = -2.8; z <= 2.9; z += 1.4) [-1, 1].forEach((sd) => M(new T.BoxGeometry(0.06, 0.4, 0.8), dark, AX + sd * 1.83, TOP + 4.8, AZ + z));   // the window under the roof (6:16)
    [-1, 1].forEach((sd) => { const r = M(new T.BoxGeometry(2.6, 0.22, 8.2), roofMat, AX + sd * 1.0, TOP + 5.55, AZ); r.rotation.z = -sd * 0.5; });
    M(new T.BoxGeometry(1.5, 1.8, 0.08), dark, AX - 2.54, TOP + 2.0, AZ + 1.2).rotation.y = Math.PI / 2;   // the open door in the side (6:16)
    const ramp = M(new T.BoxGeometry(1.4, 0.15, 3.4), plank, AX - 3.75, TOP + 0.8, AZ + 1.2); ramp.rotation.z = 0.5;   // the door let down: they went forth (8:18)
    api.scenery(g);
  },

  _dress(api) {
    const T = api.THREE, g = new T.Group();
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    RAIN.tallRock.mesh.material = api.texMat(0x8b8178, 'stone');
    // driftwood the flood left in the valley, and fresh flowers
    [[-3.6, -4.6, 0.6], [6.6, -24, 2.1], [-9.4, -36, 1.2], [13.6, -30, 0.3]].forEach(([x, z, r]) => { const l = M(new T.CylinderGeometry(0.18, 0.24, 2.6, 7), api.texMat(0x8c7a64, 'bark'), x, api.terrain(x, z) + 0.18, z); l.rotation.set(Math.PI / 2, 0, r); });
    const petals = [0xf9a8d4, 0xfde68a, 0xffffff, 0xc4b5fd].map((c) => new T.MeshLambertMaterial({ color: c }));
    for (let i = 0; i < 40; i++) { const x = Math.sin(i * 5.1) * 13, z = -3 - (i * 1.07) % 40; if (Math.hypot((x - 12) / 6, (z + 16) / 10) < 1.15 || Math.hypot(x, z + 38) < 3.6) continue; M(new T.SphereGeometry(0.12, 6, 4), petals[i % 4], x, api.terrain(x, z) + 0.12, z); }
    api.scenery(g);
    // Noah's household went forth from the ark (Genesis 8:18) and wait by the place for the altar
    const look = [[0x8a6d4a, 0xf5f0e6, { beard: true, age: 'elder', staff: true }], [0x9b5c4a, 0xe9d8b4, { age: 'elder' }],
      [0x4b6b8a, 0xe7dcc4, { beard: true }], [0x7a5b8f, 0xd9c49a, {}], [0x6b7f45, 0xe2d2a9, { beard: true }], [0xa0624a, 0xcdb48a, {}], [0x8a5a3a, 0xf0e2c2, { beard: true }], [0x4f7a76, 0xe6d6b0, {}]];
    const [ax, az] = RAIN.ALTAR, spots = [[-1.4, -43], [1.6, -43.2], [-5.6, -42.6], [5.2, -42.6], [-6.2, -36.4], [6.2, -36.6], [-7.4, -39.6], [7.4, -39.8]];
    RAIN.family = look.map(([robe, scarf, o], i) => { const [x, z] = spots[i], m = api.storyPerson(robe, scarf, 1, o); m.position.set(ax + x, api.terrain(ax + x, az + z - az), z); m.rotation.y = Math.atan2(ax - (ax + x), az - z); api.add(m); return m; });
    RAIN.noah = RAIN.family[0];
    RAIN.seats = [0, 1, 2, 6];
    RAIN.parts = ['Noah', 'Noah’s wife', 'Shem', 'Japheth'].map((name, i) => {
      const [robe, scarf, style] = look[RAIN.seats[i]];
      return { name, robe, scarf, look: { beard: false, ...style, staff: false } };
    });
    // one of Noah's sons on the mountaintop knows the way down (optional; just for our game)
    const son = api.storyPerson(0x4b6b8a, 0xe7dcc4, 1, { beard: true }); son.position.set(1.8, RAIN.TOP, 43.4); son.rotation.y = -2.6; api.add(son); RAIN.son = son;
    RAIN.sonTalk = api.conversation({
      person: son, speaker: 'Shem, Noah\'s son', label: 'Talk with Shem',
      clue(api) {
        if (RAIN.chapter) {
          const stone = RAIN.stones[0];
          return stone.delivered || stone.holder
            ? { text: 'Join my family at the altar. Use Action in the ring.', at: [ax, 1, az] }
            : { text: 'Follow the ridge down. Bring one stone to the altar. The crystals are for fun!', at: [stone.x, stone.y + 1, stone.z] };
        }
        const c = RAIN.crystals.find((x) => !x.lit);
        if (c) return { text: 'Down the windy ridge to the valley! Stand by each crystal to light it. Hold steady when the wind blows.', at: [c.x, c.y + 1, c.z] };
        const st = RAIN.stones.find((x) => !x.delivered && !x.holder);
        if (st) return { text: 'My father wants to thank God. Carry stones to the altar in the valley.', at: [st.x, st.y + 1, st.z] };
        return { text: 'Go to the altar. Everyone is gathering there!', at: [RAIN.ALTAR[0], api.terrain(RAIN.ALTAR[0], RAIN.ALTAR[1]) + 1, RAIN.ALTAR[1]] };
      }
    });
  },

  onPlay(api) {
    if (!RAIN.chapter) return;
    RAIN.lookout=oliveLookout(api);
    RAIN.cast = api.storyCast(RAIN.parts, {
      allowSwap: true,
      pose: (i,p) => p.holding ? { grip: [[-.32,.83,.55],[.32,.83,.55]] } : {}
    });
  },

  _poses(api, dt) {
    if (RAIN.cast) {
      const onPeak = api.activePlayers().some(p => p.pos.z > 20);
      RAIN.son.visible = onPeak && !RAIN.cast.actors[2].player;
      RAIN.seats.forEach((index, i) => {
        RAIN.family[index].visible = !RAIN.cast.actors[i].player && !(index === 2 && RAIN.son.visible);
      });
      if (RAIN.buildZone.progress > .45) RAIN.pile[1].visible = true;
    }
    const t = api.time, built = api.taskDone('altar'), bow = RAIN.rainbowShown;
    (RAIN.family || []).forEach((m, i) => {
      api.posePerson(m, { dt, expression: bow ? 'wonder' : 'calm', cheer: bow && i > 1 && t % 6 < 2, headPitch: bow ? -0.35 : 0 });
      if (i === 0 && built && !bow) { const a = m.userData.storyActor; a.arms.forEach((arm) => { arm.rotation.x = -2.3; }); }   // Noah lifts his hands in thanks (8:20)
    });
    if (RAIN.son) api.posePerson(RAIN.son, { dt, expression: 'calm' });
  },

  update(api, dt) {
    if(RAIN.lookout?.active){RAIN.lookout.update(dt);return;}
    // gusts on the ridge: 1 s warning, then 1.2 s of wind, every 6 s, alternating sides
    const cyc = api.time % 6, side = Math.floor(api.time / 6) % 2 ? 1 : -1;
    const warn = cyc > 3.8 && cyc < 4.8, blow = cyc >= 4.8;
    RAIN.gust = blow ? side * 2.2 : 0;   // 2.2 × 1.2 s ≈ 2.6 units: from the middle you stay on
    if(!RAIN.trailArt)rainbowTrailArt(api);
    const team=api.activePlayers();
    if(RAIN.chapter&&team.some(p=>p.pos.z<0&&p.pos.z>-65)){
      if(!RAIN.bank)RAIN.bank=dryBank(api);
      RAIN.bank.tick(team,dt);
    }
    const high=RAIN.crystals[5],lift=RAIN.lift;
    // Park the empty lift at the loading mark. The first rider starts a
    // short boarding window. Nobody has to hold a switch or wait upstairs.
    const docked=lift.seg===0&&lift.segT===0;
    const riding=team.some(p=>p.standingOn===lift.platform&&p.onGround&&!p.carriedBy);
    if(docked&&!riding)lift.waitT=lift.o.wait;
    let hint='';
    if(!high.lit&&team.some(p=>Math.hypot(p.pos.x-high.x,p.pos.z-high.z)<7.75)){
      if(riding)hint=lift.platform.top>5.55?'Step onto the rock':'Ride up to the indigo crystal';
      else hint=docked?'Step onto the wooden lift':'Wait by the lift arrows';
    }
    if(RAIN.liftHint!==hint){RAIN.liftHint=hint;api.refreshHUD();}
    const onRidge=team.filter(p=>p.pos.z<30&&p.pos.z>2&&!p.carriedBy);
    // Load the optional equipment as the party approaches the descent.
    if(!RAIN.shelters&&team.some(p=>p.pos.z<34&&p.pos.z>1))ridgeShelters(api);
    const kit=RAIN.shelters;
    kit?.update(onRidge,warn,blow,side);
    if (blow && onRidge.length) {
      onRidge.forEach((p) => api.push(p, kit.inside(p)?RAIN.gust*.12:RAIN.gust, 0, dt));
      if (RAIN.gustSeen === 0) {
        RAIN.gustSeen = 1;
        api.verse('A wind over the earth', 'And God remembered Noah, and every living thing, and all the cattle that was with him in the ark: and God made a wind to pass over the earth, and the waters asswaged;', 'Genesis 8:1');
      }
    }
    const cycleNo = Math.floor(api.time / 6);
    if (warn && onRidge.some(p=>!p.armor.breastplate&&!kit.inside(p)) && RAIN.warned < 2 && RAIN.lastWarn !== cycleNo) {
      RAIN.lastWarn = cycleNo; RAIN.warned++;
      api.toast(RAIN.warned===1?'The flags point where the wind blows!':'Raise screens by the gold rings.',1350);
    }
    // streaks follow the group on the ridge
    const c = onRidge[0];
    RAIN.streaks.forEach((s, i) => {
      const show = c && !SQ.state.gentleMotion && (warn || blow);
      s.mesh.material.opacity = show ? (blow ? 0.7 : 0.25) : 0;
      if (!show) return;
      const t = (api.time * 14 + s.off) % 20 - 10;
      s.mesh.position.set(c.pos.x + t * side, c.pos.y + 0.5 + s.y, c.pos.z + s.z);
    });
    if (api.taskDone('crystals') && !RAIN.crystalsSaid) {
      RAIN.crystalsSaid = true;
      if (!api.taskDone('altar')) api.toast('All seven crystals shine!',1800);
    }
    // the rainbow fades in during the finale, when God sets it in the cloud
    if(RAIN.rainbowShown){
      RAIN.reveal=(RAIN.reveal||0)+dt;
      RAIN.rainbow.children.forEach((a,i)=>{
        const t=SQ.state.gentleMotion?1:Math.min(1,Math.max(0,(RAIN.reveal-i*.08)/1.84));
        a.material.opacity=.87*t*t*(3-2*t);
        a.scale.setScalar(.96+.04*t);
      });
    }
    LEVEL._poses(api, dt);
  },

  objective(api) {
    if(RAIN.lookout?.active)return RAIN.lookout.target();
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if (RAIN.buildZone?.visible || ps.some((p) => p.holding)) return [RAIN.ALTAR[0], api.terrain(RAIN.ALTAR[0], RAIN.ALTAR[1]) + 1, RAIN.ALTAR[1]];
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length;
    const cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const todo = [];
    if(!window.SQJourney)RAIN.crystals.forEach((c) => { if (!c.lit) todo.push([c.x, c.y + 1, c.z]); });
    RAIN.stones.forEach((s) => { if (!s.delivered && !s.holder) todo.push([s.x, s.y + 1, s.z]); });
    if (!todo.length) return null;
    // prefer what is downhill-next (larger z first), then nearest
    todo.sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz));
    const next=todo[0],high=RAIN.crystals[5];
    if(next[0]===high.x&&next[2]===high.z&&ps.every(p=>p.pos.y<4.5&&p.standingOn!==RAIN.lift.platform)){
      return [-9,RAIN.lift.platform.top+.5,-20];
    }
    return next;
  },

  finale: {
    message: '🌈 Everyone gather at the altar to thank God!',
    beacon: [0, 3, -38],
    inZone(p) { return Math.hypot(p.pos.x - RAIN.ALTAR[0], p.pos.z - RAIN.ALTAR[1]) < 6; },
    onStart() {
      if (!RAIN.cast) return;
      RAIN.cast.end();
      RAIN.cast = null;
      RAIN.son.visible = false;
      RAIN.family.forEach(m => m.visible = true);
    },
    onUpdate(api, t) {
      if(!RAIN.gathered){
        RAIN.gathered=true;
        api.finishCaption(false,false);
        Object.assign(RAIN.altarView,{back:17.2,height:6.3,pull:.5});
      }
      if (t > 0.5 && !RAIN.rainbowShown) { RAIN.rainbowShown = true; api.sfx('fanfare');
        RAIN.family.forEach(m => m.rotation.y = Math.atan2(-m.position.x, -55 - m.position.z)); }   // God sets His bow in the cloud
      if (t > 2.5 && !RAIN.saidPromise) {
        RAIN.saidPromise = true;
        api.sfx('win');
        api.story([
          { art: '🌈', title: 'God\'s promise', text: 'I do set my bow in the cloud, and it shall be for a token of a covenant between me and the earth.', ref: 'Genesis 9:13' },
          { art: '🌍', text: 'And I will remember my covenant, which is between me and you and every living creature of all flesh; and the waters shall no more become a flood to destroy all flesh.', ref: 'Genesis 9:15' },
          { art: '🙏', text: 'The rainbow is God\'s sign, not ours. He made a promise, and God always keeps His promises. Every time you see a rainbow, remember!' }
        ], () => { RAIN.endT = api.time; });
      }
      return RAIN.endT !== undefined && api.time - RAIN.endT > 2;
    }
  }
};


// Optional ridge equipment. A traveler can raise each pair of cloth screens
// once. They shelter only the marked stretch, for everyone who follows.
// A little game on the way to the altar (Genesis 8:18–20).
// The animals leave in their own time, and nobody has to chase or catch them.
// The low route always works with a stone, even after a missed jump.
function dryBank(api){
  const T=api.THREE,bank={hit:0,hint:''},nodes=[[-6,-12],[-5,-16],[-2.8,-20],[-4,-24],[-1.9,-28],[0,-32]];
  api.mud({x:-2.75,z:-22,w:13.7,d:17.6,groundOnly:true,oval:true});
  const timber=api.texMat(0x946542,'wood'),bark=api.texMat(0x654630,'wood');
  const tracks=nodes.slice(1,-1).map(([x,z],i)=>{
    const top=api.terrain(x,z)+.91,b=api.box({x,z,w:3.5,d:2.38,y:top-.68,h:.68,house:false});
    b.mesh.visible=false;
    const raft=new T.Group();raft.position.set(x,top,z);
    for(let j=-1;j<=1;j++){
      const m=new T.Mesh(new T.CylinderGeometry(.39,.38,3.65+.24*Math.sin(i*3+j),9),j===0?bark:timber);
      m.position.set(0,-.36,.78*j);m.rotation.z=Math.PI/2;raft.add(m);
    }
    for(const d of [-1,1]){
      const m=new T.Mesh(new T.BoxGeometry(.16,.2,2.32),api.mat(0xf9d599));
      m.position.set(1.28*d,-.025,0);raft.add(m);
    }
    api.scenery(raft);
    const bud=api.animalMesh('rabbit');bud.scale.multiplyScalar(.86);
    bud.position.set(x+.74*(i%2?1:-1),top+.08,z);bud.rotation.y=Math.PI;api.add(bud);
    return {x,z,top,platform:b.platform,bud,side:i%2?1:-1};
  });
  bank.tick=(team,dt)=>{
    let hint='';
    const carrier=RAIN.stones[0]?.holder;
    if(carrier&&carrier.pos.z>-32&&carrier.pos.z<-8)
      hint=bank.hit===4?'Four dry landings!':'Jump across the logs · '+bank.hit+'/4';
    if(hint!==bank.hint){bank.hint=hint;api.refreshHUD();}
    for(const t of tracks){
      if(!t.hit&&carrier){
        const landed=team.find(p=>p.onGround&&!p.carriedBy&&p.standingOn===t.platform);
        if(landed){
          t.hit=true;bank.hit++;api.bell(bank.hit);api.puff(t.x,t.top+.18,t.z,0xffdd7f,6);
          if(bank.hit===4){
            api.teamDiscovery('dry-paws','Dry paws');api.servant(landed,3);api.toast('Dry paws! The rabbits are off into the grass.',1900);
          }
        }
      }
      const a=t.bud;
      if(t.run===undefined&&team.some(p=>Math.hypot(p.pos.x-t.x,p.pos.z-t.z)<3.4))t.run=0;
      if(t.run===undefined||t.run>=1)continue;
      const u=t.run=Math.min(1,t.run+dt/1.38),s=t.side;
      const x=t.x+s*(.74+4.4*u),z=t.z-3.1*u;
      a.position.set(x,api.terrain(x,z)+.06+Math.max(0,1-3*u)*.96+Math.abs(Math.sin(u*Math.PI*3))*.91,z);
      a.rotation.y=s*2.22;
    }
  };
  return bank;
}

function ridgeShelters(api){
  const T=api.THREE,S=SQ.state;
  const kit=RAIN.shelters={bays:[],owners:[0,0,0,0],count:0,phase:'calm',hint:''};
  const oak=0x7c4226,rope=0xffcd74,ivory=0xfff1cf;
  const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const timber=new T.Group(),color=new T.Color();
  function rod(x,y,z,r,h,c){
    const m=new T.Mesh(new T.CylinderGeometry(r*.89,r,h,8),api.mat(c));
    m.position.set(x,y,z);timber.add(m);
  }
  // The bands follow the actual edge, even where the ridge bends sharply.
  function screen(b,d){
    const rows=[0,.105,.17,.8,.88,1],cols=14;
    const verts=[],tints=[],faces=[];
    for(let i=0;i<=cols;i++){
      const u=i/cols,z=b.lo+u*(b.hi-b.lo),x=ridgeX(z)+d*2.84,y=api.terrain(x,z);
      if(i%(cols/2)===0){
        rod(x,y+.65,z,.089,1.44,oak);
        rod(x,y+1.28,z,.11,.118,rope);
      }
      for(let j=0;j<rows.length;j++){
        const h=rows[j],fold=Math.sin(Math.PI*u*2)**2;
        verts.push(x+d*.11*fold*Math.sin(Math.PI*h),y+.1+h*(1.08-.17*fold),z);
        color.setHex(j===1||j===4?ivory:j===0||j===5?b.trim:b.tint);
        tints.push(color.r,color.g,color.b);
        if(i&&j){
          const k=i*rows.length+j,a=k-rows.length;
          faces.push(a-1,a,k,k,k-1,a-1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const panel=api.add(new T.Mesh(geo,cloth));
    panel.visible=false;
    return {panel,full:verts,stride:rows.length};
  }
  function unfold(b,u){
    for(const {panel,full,stride} of b.panels){
      panel.visible=true;
      const pos=panel.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const bottom=full[3*(i-i%stride)+1];
        pos.setY(i,bottom+(full[i*3+1]-bottom)*u);
      }
      pos.needsUpdate=true;
      panel.geometry.computeBoundingSphere();
    }
  }
  // Open fabric cone with a dark rim and alternating bands. The narrow
  // end trails downwind, in world space even when the camera turns.
  function sock(b,d){
    const x=b.x+d*2.84,y=api.terrain(x,b.z);
    rod(x,y+1.52,b.z,.087,3.15,oak);
    rod(x,y+2.87,b.z,.113,.21,rope);
    const g=api.add(new T.Group());
    g.position.set(x,y+3.04,b.z);
    const rim=new T.Mesh(new T.TorusGeometry(.333,.042,6,14),api.mat(0x553121));
    rim.rotation.y=Math.PI/2;g.add(rim);
    for(let i=0;i<5;i++){
      const r=.33-.043*i;
      const m=new T.Mesh(new T.CylinderGeometry(r-.043,r,.39,12,1,true),
        api.mat(i%2?ivory:0xdb4027,{side:T.DoubleSide}));
      m.rotation.z=-Math.PI/2;m.position.x=.19+i*.38;g.add(m);
    }
    return g;
  }
  // The gold pull ring retracts into the mat when the screens are raised.
  function winch(b){
    const g=new T.PlaneGeometry(1.73,1.32,8,6);
    const pos=g.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),z=-pos.getY(i);
      pos.setZ(i,api.terrain(b.x+x,b.z+z)-b.y+.065);
      color.setHex(Math.abs(x)>.7||Math.abs(z)>.53?ivory:b.tint);
      colors.push(color.r,color.g,color.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    const mat=api.add(new T.Mesh(g,cloth));
    mat.rotation.x=-Math.PI/2;mat.position.set(b.x,b.y,b.z);
    const pull=api.add(new T.Mesh(new T.TorusGeometry(.36,.089,7,18),api.mat(0xffb51f)));
    pull.position.set(b.x,b.y+.5,b.z);
    rod(b.x,b.y+.15,b.z,.27,.18,oak);
    const stud=api.add(new T.Mesh(new T.CylinderGeometry(.21,.25,.15,10),api.mat(0x69eac4)));
    stud.position.set(b.x,b.y+.29,b.z);stud.visible=false;
    b.handle=pull;
    b.action=api.interact({x:b.x,y:b.y,z:b.z,r:2.04,vRange:1.65,label:'Raise wind screens',
      available:p=>!p.holding&&!p.carriedBy&&!p.carrying&&!p.riding&&!p.seat&&!p.bubble,
      can:p=>p.onGround||'Land by the gold ring',
      use(p){
        if(b.owner!==null)return;
        // Keep the interaction while the screens rise. A second child's
        // simultaneous Use must not fall through to lifting a sibling.
        b.owner=p.slot;b.start=api.time;b.action.label='Screens raised';
        pull.visible=false;stud.visible=true;
        kit.count++;kit.owners[p.slot]++;
        api.gesture(p,'work',[b.x,b.y+.4,b.z],.3);
        api.sfx('build');api.puff(b.x,b.y+.5,b.z,rope,8);
        if(kit.count===3){
          S.fieldPlay.collect.push({id:'ridge-shelter',name:'Wind crew'});
          api.activePlayers().forEach(q=>q.happyT=.7);
        }
      }
    });
  }
  for(const [z,lo,hi,d,tint,trim] of [
    [25,20.65,27.1,-1,0x158c89,0x154f5e],
    [14,9.7,16,1,0x336cbe,0x243c76],
    [6,3,7.9,-1,0x9b5598,0x572f69]
  ]){
    const x=ridgeX(z),b={x,z,lo,hi,tint,trim,y:api.terrain(x,z),owner:null,raised:false};
    b.panels=[screen(b,-1),screen(b,1)];
    b.sock=sock(b,d);winch(b);kit.bays.push(b);
  }
  api.scenery(timber);
  kit.inside=p=>kit.bays.find(b=>b.owner!==null&&p.pos.z>=b.lo&&p.pos.z<=b.hi&&
    Math.abs(p.pos.x-ridgeX(p.pos.z))<3.2&&Math.abs(p.pos.y-ridgeTop(p.pos.z))<1.45);
  kit.update=(players,warn,blow,side)=>{
    kit.phase=blow?'gust':warn?'warning':'calm';
    const t=api.time;
    for(const b of kit.bays){
      if(b.owner!==null&&b.action.alive&&t-b.start>=.36)b.action.remove();
      if(b.owner!==null&&!b.raised){
        const u=S.gentleMotion?1:Math.min(1,(t-b.start)*3.1);
        unfold(b,1-(1-u)**3);
        b.raised=u===1;
      }
      const sway=S.gentleMotion?0:Math.sin(8*t+b.z)*.055;
      b.sock.rotation.y=side===1?0:Math.PI;
      b.sock.rotation.z=blow?sway:warn?-.28+sway:-1.21+sway*.3;
    }
    const exposed=players.some(p=>!p.armor.breastplate&&!kit.inside(p));
    let hint='';
    if(players.length){
      if(exposed&&(warn||blow)){
        // Project the push onto the shared camera. Omit the single screen
        // arrow in split view, where each lens can face a different way.
        const dx=S.camera.position.x-S.camTarget.x,dz=S.camera.position.z-S.camTarget.z;
        const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
        const arrow=S.splitMix>.1?'':arrows[(Math.round(Math.atan2(dx*side,dz*side)*4/Math.PI)+8)%8];
        hint=(warn?'Wind soon ':'Wind ')+arrow+(blow?' · Keep to the middle':'');
      }
      else if(blow)hint='Sheltered from the wind';
      else hint=kit.count===3?'Wind crew ✓':'Wind screens · '+kit.count+'/3';
    }
    if(kit.hint!==hint){kit.hint=hint;api.refreshHUD();}
  };
  return kit;
}


// Presentation follows the existing crystal zones and the actual moving
// platform. No new landing surface and no change to the valley terrain.
function rainbowTrailArt(api){
  const T=api.THREE;
  const stones=RAIN.crystals;
  const ivory=0xffedbe,gold=0xe9a951;
  // Draw the whole ring over the slope. Keep the high rock's circle flat.
  for(const [i,c] of stones.entries()){
    const gem=c.gem,base=new T.Group();
    base.position.set(c.x,c.y,c.z);
    if(i!==5){
      for(const surface of [c.zone.ring,c.zone.fill]){
        const pos=surface.geometry.attributes.position;
        surface.position.y=api.terrain(c.x,c.z)+.081;
        for(let k=0;k<pos.count;k++){
          const x=c.x+pos.getX(k),z=c.z-pos.getY(k);
          pos.setZ(k,api.terrain(x,z)-api.terrain(c.x,c.z));
        }
        pos.needsUpdate=true;surface.geometry.computeBoundingSphere();
      }
    }
    // Crown facets and a contrasting base stay legible even at low quality.
    const jewel=new T.OctahedronGeometry(.5);
    gem.scale.set(.85,1.35,.85);
    gem.material.flatShading=true;
    for(const side of [-1,1]){
      const shard=new T.Mesh(jewel,gem.material);
      shard.scale.set(.45,.86,.45);
      shard.position.set(side*.4,.93,0);shard.rotation.z=-side*.48;
      base.add(shard);
    }
    for(const y of [.12,.57]){
      const rim=new T.Mesh(new T.CylinderGeometry(y<.5?.717:.565,y<.5?.735:.586,.092,12),api.mat(gold));
      rim.position.y=y;base.add(rim);
    }
    const glint=new T.Mesh(new T.OctahedronGeometry(.107),api.mat(0xfffbdd));
    glint.position.set(-.124,1.63,.25);glint.scale.set(.5,1.3,.5);base.add(glint);
    api.scenery(base);
    c.zone.label='Light the '+c.name+' crystal';
  }

  const lift=RAIN.lift,platform=lift.mesh;
  platform.material=api.texMat(0xac7547,'wood');
  const frame=new T.Group();
  function timber(x,y,z,w,h,d,r=0,c=0x805134){
    const piece=new T.Mesh(new T.BoxGeometry(w,h,d),api.mat(c));
    piece.position.set(x,y,z);piece.rotation.z=r;frame.add(piece);
  }
  for(const d of [-1,1]){
    timber(-10.05,3.25,-20+d*1.26,.17,7.3,.17);
    timber(-10.05,6.94,-20+d*1.26,.31,.19,.31,0,gold);
    for(let j=1;j<=5;j++)timber(-10.05,j,-20+d*1.26,.195,.088,.195,0,ivory);
    const trim=new T.Mesh(new T.BoxGeometry(2.4,.12,.123),api.mat(gold));
    trim.position.set(0,.123,d*1.15);platform.add(trim);
  }
  // Chevrons on the deck and a permanent loading mark below it.
  for(const d of [-1,1]){
    const arrow=new T.Mesh(new T.BoxGeometry(.75,.043,.19),api.mat(ivory));
    arrow.position.set(.29*d,.217,0);arrow.rotation.y=-.69*d;platform.add(arrow);
  }
  const bottom=api.terrain(-7.05,-20);
  for(const d of [-1,1]){
    const mark=new T.Mesh(new T.BoxGeometry(.89,.077,.215),api.mat(ivory));
    mark.position.set(-7.05,bottom+.069,-20+d*.34);mark.rotation.y=-d*.73;frame.add(mark);
  }
  api.scenery(frame);

  // The two cloud banks frame the sky before the gathering. The only
  // colored arc is the one revealed by the finale.
  const clouds=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshLambertMaterial({emissive:0x333346}),22);
  const m=new T.Object3D(),color=new T.Color();
  let k=0;
  for(const side of [-1,1])for(let i=0;i<11;i++){
    const u=i/10,cap=Math.sin(Math.PI*u);
    m.position.set(side*(9.6+u*13),4.7+cap*1.16+.56*Math.sin(i*3.8),-59+1.1*Math.cos(i*2.4));
    m.scale.set(2.8+cap,.72+cap*.94,1.55);
    m.updateMatrix();clouds.setMatrixAt(k,m.matrix);
    clouds.setColorAt(k++,color.setHex(i%2?0xf6f9ff:0xd9e5ff));
  }
  api.add(clouds);
  RAIN.trailArt={clouds,bank:ridgeBanks(api)};
}


// The shared landscape samples every 1.5 m. At the tight bends this can
// draw a drop under a player's feet. Trace the two 3.2 m edges directly
// from ridgeX, with a thin turf lip and rocky sides down to the flood.
function ridgeBanks(api){
  const T=api.THREE,xyz=[],rgb=[],uv=[],indices=[],paint=new T.Color();
  for(const d of [-1,1]){
    for(let i=0;i<=140;i++){
      const z=2.005+27.99*i/140,cx=ridgeX(z);
      const y=api.terrain(cx+d*3.199,z);
      const ledge=.88+.14*Math.sin(z*2.5+d),shelf=.28+.08*Math.cos(z*1.65);
      const row=[
        [1.14,-.14,0x9d9f79],[1.69,.036,0x9ba478],[2.4,.05,0x9da86a],
        [3.18,.03,0x829358],[3.2,-shelf,0x6e7849],[3.21,-shelf-.04,0x938266],
        [3.23,-ledge,0x78664f],[3.24,-ledge-.08,0x69605c],
        [3.29,-y-2.45,0x454c59]
      ];
      for(let j=0;j<row.length;j++){
        const [r,h,tint]=row[j],px=cx+d*r;
        const py=(j<4?api.terrain(px,z):y)+h;
        const n=xyz.length/3,a=n-row.length;
        xyz.push(px,py,z);uv.push((px+py)/5,z/5);
        paint.setHex(tint).multiplyScalar(1+.066*Math.sin(3*z+d));
        rgb.push(paint.r,paint.g,paint.b);
        if(i&&j){
          if(d>0)indices.push(a-1,n-1,n,n,a,a-1);
          else indices.push(a-1,a,n,n,n-1,a-1);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=api.texMat(0xffffff,'stone').clone();
  mat.side=T.DoubleSide;mat.vertexColors=true;
  const bank=api.add(new T.Mesh(geo,mat));bank.receiveShadow=true;
  return bank;
}

// Genesis 8. The crates and family relay are an imagined way to explore
// the ark. Waiting weeks and the command to leave are never a player reward.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;
  LEVEL.approach=false;
  LEVEL.introStory=[{title:'The mountains of Ararat',text:'And it came to pass at the end of forty days, that Noah opened the window of the ark which he had made:',ref:'Genesis 8:6'}];
  LEVEL.bibleConnection.passage='Genesis 8:1–22; 9:8–17';
}

function oliveLookout(api){
  const T=api.THREE,Y=16,Z=-310;
  const room={stage:0,active:true,clock:0},set=new T.Group(),fixed=new T.Group();
  api.add(set);set.position.set(0,Y,Z);
  const floors=[];
  const shape=(parent,geo,c,x,y,z)=>{
    const m=new T.Mesh(geo,api.mat(c));m.position.set(x,y,z);parent.add(m);return m;
  };
  const block=(x,y,z,w,h,d,c)=>shape(fixed,new T.BoxGeometry(w,h,d),c,x,y,z);
  const slab=(x,d,h,w,l,color)=>{
    const b=api.box({x,z:Z+d,y:Y+h-.45,w,d:l,h:.45,color,tex:'wood',house:false,aimFloor:h===0,aimPad:h>0});
    floors.push(b.mesh);
    if(h>0){
      for(const side of [-1,1]){
        block(x+side*(w/2-.16),h/2,d,.25,h,l-.1,0x724129);
        block(x,h-.26,d+side*l/2,w+.04,.13,.12,0xf3c884);
      }
      block(x,(h-.45)/2,d,w-.42,h-.45,l-.15,0x94613a);
      for(let row=.3;row<h-.45;row+=.52)block(x,row,d+l/2-.06,w-.42,.05,.035,0x6d402a);
      for(const side of [-1,1]){
        const brace=block(x,(h-.45)/2,d+l/2-.015,Math.hypot(w-.55,h-.6),.16,.09,0xc49255);
        brace.rotation.z=side*Math.atan2(h-.6,w-.55);
      }
    }
  };
  slab(0,0,0,26,23,0xb07c4b);
  for(let i=-11;i<=11;i++)block(0,.012,i,26,.015,.035,0x704328);
  for(const side of [-1,1]){
    for(let i=-10;i<=10;i+=4)block(side*12.55,1.25,i,.4,2.5,.46,0x56342a);
    for(const y of [.48,1.7])block(side*12.55,y,0,.42,.3,23,0x84492c);
    // Two short stairways reach the shared lookout. A sibling can get ahead.
    slab(side*3,2,1.15,3.3,3.4,0xad6d39);
    slab(side*6,-.5,2.3,3,3.1,0x9b542f);
    slab(side*9,-3.4,3.45,3.5,3.6,0xc17d44);
    slab(side*4,-5.5,3.55,3,3.5,0x996035);
    block(side*9,5.3,-8.7,6,.36,.6,0xbd7243);
    for(const x of [6.35,11.65])block(side*x,2.66,-8.7,.4,5.35,.45,0x79452d);
    for(let j=0;j<5;j++)block(side*(7+j),5.65,-8.7,.95,.28,2,j%2?0xffe1a3:0x2d7a80);
  }
  slab(0,-6,4.6,3.5,3.6,0xb36d37);
  slab(0,-1,2.35,3,3,0xab6035);
  slab(0,-3.6,3.45,2.8,2.5,0xba8641);
  for(let x=-12;x<=12;x+=3)block(x,1.6,-10.3,.42,3.2,.45,0x603623);
  for(const h of [.7,2.6])block(0,h,-10.3,26,.36,.38,0x915735);
  // A moving waterline exposes the mountaintops. Keep the travel lane clear.
  const lake=shape(set,new T.BoxGeometry(178,.25,156),0x468da9,0,-2,-28);
  // Broken ridges on either side of a distant channel.
  const ripples=new T.Group();
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const x=side*(16+5*i+Math.cos(i*3)*4),z=-37-11*Math.cos(i*2.3+side);
      const h=2+2*Math.sin(i*1.5+side)+i*.38;
      const peak=shape(fixed,new T.DodecahedronGeometry(1,0),i%2?0x54757c:0x486479,x,-5,z);
      peak.scale.set(10+i%6,h+6,8);peak.rotation.set(.28,.4*i,.1*i);
      const ridge=shape(fixed,new T.DodecahedronGeometry(1,0),0x527966,x+side*4,-6,z+7);
      ridge.scale.set(11,h*.54+6,7);
      for(let j=0;j<4;j++){
        const cloud=shape(fixed,new T.SphereGeometry(1,8,5),0xe7f1ed,x+j*1.5,8+3*Math.sin(i)+Math.cos(j),z-17);
        cloud.scale.set(5,1.45,2);
      }
    }
    for(let i=0;i<24;i++){
      const ripple=shape(ripples,new T.BoxGeometry(1.8+i%6,.035,.22),0x99cccf,
        side*(1+(i*11)%27),.14,15-i%11*1.3);
      ripple.rotation.y=.12*Math.sin(i);
    }
  }
  api.scenery(ripples);lake.add(ripples);
  const birds=[true,false].map(dark=>{
    const g=api.animalMesh('dove'),wings=[];
    g.traverse(m=>{
      if(m.name==='wing'){wings.push(m);m.scale.x=2.1;}
      if(dark&&m.isMesh&&m.material.color.getHex()!==0xf59e0b){
        m.material=m.material.clone();m.material.color.setHex(m.name==='wing'?0x22263c:0x34354a);
      }
    });
    g.scale.setScalar(dark?2.1:1.85);set.add(g);g.visible=false;
    return {g,wings};
  });
  const leaf=shape(birds[1].g,new T.SphereGeometry(.13,10,6),0x80c82d,.14,.43,.48);
  leaf.scale.set(2,.64,.38);leaf.rotation.z=.35;leaf.visible=false;
  const goals=[
    [0,-6,4.6,'Open the window','Climb the center crates. Open the window for the raven.'],
    [-9,-3.4,3.45,'Send the dove','Jump left across the crates to send the dove.'],
    [0,-1,2.35,'Take in the dove','No place to rest! Meet the dove on the middle crate.'],
    [9,-3.4,3.45,'Send the dove again','Seven days later · Climb to the right lookout.'],
    [0,-6,4.6,'Receive the olive leaf','Look for the leaf! Catch the dove at the high window.'],
    [0,-6,4.6,'Release the dove','Seven more days passed. Send the dove one last time.'],
    [0,6,0,'Leave the ark together','God told Noah to leave. Go to the gold ring on deck.']
  ];
  const ring=shape(set,new T.RingGeometry(.91,1.16,32),0xffdc65,0,0,0);ring.rotation.x=-Math.PI/2;
  const shutter=shape(set,new T.BoxGeometry(4.2,2.75,.32),0x934a28,0,6,-8.65);
  for(const x of [-2.25,2.25])block(x,4,-8.65,.36,8,.5,0x78442a);
  block(0,7.6,-8.65,5.4,.54,.61,0x674129);
  fixed.position.copy(set.position);api.scenery(fixed);
  const at=i=>{const [x,d,h]=goals[i];return [x,Y+h+1,Z+d];};
  room.target=()=>at(room.stage);
  function aim(i){
    room.stage=i;room.clock=0;
    const [x,d,h,,hint]=goals[i];room.hint=hint;
    ring.position.set(x,h+.075,d);SQ.state.objectiveTimer=0;api.refreshHUD();
  }
  function fly(index,from,to,seconds,returns){
    const bird=birds[index];bird.g.visible=true;
    room.flight={bird,from,to,seconds,returns};room.clock=0;
  }
  function advance(i){
    if(i===6){
      if(!api.enterSection(null,[-3,api.terrain(-3,40),40],'Dry land')){
        api.toast('Set your friend down before leaving.',1800);return;
      }
      room.active=false;set.visible=fixed.visible=false;floors.forEach(m=>m.visible=false);
      api.narrate('Noah and his family came out. The animals came out by families too.','Genesis 8:18–19');
      api.refreshHUD();return;
    }
    api.sfx('pop');aim(i+1);
    if(i===0){
      api.narrate('After forty days Noah opened the window. The raven flew back and forth until the water dried up.','Genesis 8:6–7');
      fly(0,0,1,3,false);
    }else if(i===1){
      api.narrate('The dove found nowhere to rest her feet. Noah reached out to take her back inside.','Genesis 8:8–9');
      fly(1,1,2,3.3,true);
    }else if(i===2){
      birds[1].g.visible=false;
      api.narrate('Noah waited seven more days before sending her out again.','Genesis 8:10');
    }else if(i===3){
      api.narrate('At evening the dove came back with a fresh olive leaf. Noah knew the water had gone down.','Genesis 8:11');
      fly(1,3,4,3.5,true);
    }else if(i===4){
      leaf.visible=false;api.narrate('Noah waited another seven days.','Genesis 8:12');
    }else{
      room.hint='Watch the dove fly away. Wait for God’s command.';ring.visible=false;api.refreshHUD();
      api.narrate('This time the dove did not come back. Noah looked out. The surface of the ground was dry.','Genesis 8:12–13');
      fly(1,5,6,4,false);
    }
  }
  goals.forEach(([x,d,h,label],i)=>api.interact({
    x,y:Y+h,z:Z+d,r:1.76,vRange:.72,priority:8,label,
    available:p=>room.active&&room.stage===i&&!room.flight&&p.onGround,
    use:()=>advance(i)
  }));
  room.update=dt=>{
    room.clock+=dt;
    shutter.position.y=Math.max(3.02,shutter.position.y-(room.stage?dt*5:0));
    lake.position.y=Math.max(-2-room.stage*1.3,lake.position.y-dt*.9);
    const f=room.flight;
    if(!f)return;
    const t=Math.min(1,room.clock/f.seconds),[x,z,h]=goals[f.from],[tx,tz,th]=goals[f.to];
    const {g,wings}=f.bird;
    const arc=Math.sin(t*Math.PI);
    g.position.set(f.returns?x+(tx-x)*t:x+Math.sin(t*7)*6,
      h+1.1+(f.returns?(th-h)*t+3*arc:4*t),
      f.returns?z+(tz-z)*t-13*arc:z-25*t);
    if(f.returns)g.position.x+=1.13*t;
    g.rotation.y=f.returns?Math.atan2(tx-x,tz-z-41*Math.cos(t*Math.PI)):Math.PI-.7*Math.cos(t*7);
    wings.forEach(w=>w.rotation.z=Math.sign(w.position.x)*Math.sin(t*(api.settings.gentle?16:45))*(api.settings.gentle ? .3 : .85));
    if(f.from===3&&t>.52)leaf.visible=true;
    if(t===1){
      room.flight=null;g.visible=f.returns;g.rotation.y=0;
      wings.forEach(w=>w.rotation.z=0);
      if(f.returns)api.bell(f.from===1?1:3);
      if(f.from===5){ring.visible=true;room.hint=goals[6][4];api.refreshHUD();}
      if(f.from===5)api.narrate('When the land was dry, God told Noah to leave the ark with his family and all the animals.','Genesis 8:14–17');
    }
  };
  room.leaf=leaf;
  api.enterSection({minX:-11.9,maxX:11.9,minZ:Z-9.6,maxZ:Z+10},[0,Y,Z+7],'Ararat lookout');
  aim(0);return room;
}
