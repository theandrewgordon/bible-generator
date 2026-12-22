/* =====================================================================
 * LEVEL 6-6: BE NOT AFRAID  (Matthew 14:22-33; Mark 6:45-52)
 * ---------------------------------------------------------------------
 * One imagined, enlarged deck course on the Sea of Galilee after the feeding of the five thousand:
 *   Aft deck   (z 74..30)  tie the barrels; hop / weave past cargo; climb to tie the rolled sail
 *   Stern      (z 30..14)  sheltered landing, optional rigging route
 *   Midships   a moving plank crosses the gap between the two decks
 *   Bow        (z 4..-10)  tie the nets, then gather under the shelter
 * Jesus comes on the water, Peter steps out and is caught, the wind stops: all told on cards. The players
 * never leave the boat and never walk on the water. Jesus is shown only as a far light on the waves.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const WAVES = {
  ties: [],
  steps: [],
  SHELTER: [0, -1],
  DECK: 1.2,
  gustT: 0, gustOn: 0, saidGust: false,
  calm: false,
  told: false,
  light: null,
  sternReached: false, bowReached: false
};

const LEVEL = {
  id: '6-6',
  bibleConnection: {"passage": "Matthew 14:22–33", "text": "Jesus walked on the sea and saved Peter when he began to sink. Our big deck course and tie-down jobs are imagined. Jesus is shown as a far light."},
  world: 'World 6-7',
  title: 'Be Not Afraid',
  time: 'storm',
  leafIcon: '⭐',
  leafColor: 0xfde68a,
  spawn: [0, 70],
  bounds: { minX: -12, maxX: 12, minZ: -14, maxZ: 76 },
  rim: false,
  decor: false,
  startMessage: 'Follow the stars. Use the special action to tie three loads, then meet at the bow shelter.',

  intro: [
    { text: 'But the ship was now in the midst of the sea, tossed with waves: for the wind was contrary.', ref: 'Matthew 14:24' },
    { text: 'Be of good cheer; it is I; be not afraid.', ref: 'Matthew 14:27' }
  ],

  introStory: [
    { art: '⛰️', title: 'Jesus went up to pray', text: 'After feeding the five thousand, Jesus sent His disciples across the lake. He went up the mountain alone to pray (Matthew 14:22–23).' },
    { art: '🌊', title: 'The wind was contrary', text: 'But the ship was now in the midst of the sea, tossed with waves: for the wind was contrary.', ref: 'Matthew 14:24' },
    { art: '🪢', title: 'Just for our game', text: 'Hop the cargo and tie three loads. Our deck course is imagined. Jesus walked on the sea and saved Peter.' }
  ],

  tasks: [
    { id: 'tie', icon: '🪢', label: 'Tie down the loose supplies', total: 3 },
    { id: 'shelter', icon: '⛺', label: 'Gather under the shelter', total: 1, lockedUntil: 'tie' }
  ],

  memoryVerse: { text: 'But straightway Jesus spake unto them, saying, Be of good cheer; it is I; be not afraid.', ref: 'Matthew 14:27' },

  ending: {
    verse: { text: 'Of a truth thou art the Son of God.', ref: 'Matthew 14:33' },
    message: 'In the storm, Jesus came to His friends. When Peter began to sink, Jesus caught him. He is with us when we are afraid.'
  },

  quiz: [
    { q: 'What did Jesus say to the frightened disciples?', ref: 'Matthew 14:27', options: ['"Row harder"', '"Be of good cheer; it is I; be not afraid"', '"Go home"'], answer: 1, explain: 'Jesus said, “It is I; be not afraid.” They could trust Him.' },
    { q: 'What happened when Peter saw the wind?', ref: 'Matthew 14:30', options: ['He was afraid and began to sink', 'He flew', 'He fell asleep'], answer: 0, explain: 'Peter saw the wind, was afraid and began to sink. He cried, “Lord, save me.”' },
    { q: 'What did Jesus do when Peter cried "Lord, save me"?', ref: 'Matthew 14:31', options: ['He stretched forth His hand and caught him', 'He walked away', 'He waited'], answer: 0, explain: 'Jesus immediately reached out and caught Peter.' }
  ],

  music: {
    bpm: 88,
    notes: [57, 0, 60, 64, 62, 0, 60, 59, 57, 0, 55, 0, 57, 0, 0, 0,
            57, 0, 60, 64, 65, 0, 64, 62, 60, 59, 57, 0, 57, 0, 0, 0],
    bass: [45, 45, 41, 41, 43, 43, 40, 40]
  },

  // The solid wooden hull supplies the deck. Keep seabed terrain below it to avoid flickering blue faces.
  terrain() { return -3; },
  groundColor() { return 0x1e3a5f; },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const D = WAVES.DECK;
    const water = new T.Mesh(new T.PlaneGeometry(80, 140,48,86), new T.MeshLambertMaterial({ color: 0x24507a, transparent: true, opacity: 0.92 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.2, 30); water.userData.chapterWater={SQ_SHIP:'4.5',SQ_STERN:'74.0',SQ_LEN:'60.0'}; api.add(water); WAVES.water = water;
    api.hazard({ x: 0, z: 31, w: 40, d: 106 }, { maxY: -0.5, msg: 'Overboard! Your friends pull you back in.' });

    // --- one long aft / stern deck, the bow and the moving plank between ---
    // Thin solid decks stay opaque: a tall api.box hull would use the engine's wall fade
    // and turn see-through under the lower four-player camera. The submerged hull is decoration.
    const deck = (z, d) => {
      api.box({ x: 0, z, w: 9, d, y: D - 0.5, h: 0.5, color: 0x7a4a24, tex: 'wood', house: false });
      const hull = new T.Mesh(new T.BoxGeometry(9, 3 + D - 0.5, d), api.texMat(0x7a4a24, 'wood'));
      hull.position.set(0, (-3 + D - 0.5) / 2, z); hull.castShadow = true; hull.receiveShadow = true; api.add(hull);
    };
    deck(44, 60);   // aft / stern deck z 14..74
    deck(-3, 14);   // bow deck z -10..4
    const rail = (x, z, w, d) => api.box({ x, z, w, d, y: D, h: 0.9, color: 0x5b3a1e, tex: 'wood', house: false });
    rail(-4.4, 44, 0.25, 60); rail(4.4, 47, 0.25, 54); rail(0, 73.9, 9, 0.25);                    // (a gap on the right of the stern: the course)
    rail(-4.4, -3, 0.25, 14); rail(4.4, -3, 0.25, 14); rail(-2.6, -9.9, 4, 0.25); rail(2.6, -9.9, 4, 0.25);   // (a gap at the very bow)
    WAVES.plank = api.mover({ w: 3, h: 0.4, d: 10.6, color: 0x8b5e34, path: [[-2.4, D - 0.4, 9], [2.4, D - 0.4, 9]], speed: 1.2, wait: 1.4 });
    api.camZone({ minX: -5, maxX: 5, minZ: 3, maxZ: 15, yaw: 0.35, height: 8, back: 12, focus: [0, D, 6], pull: 0.4 });
    const mast = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 9, 8), api.mat(0x5b3a1e)); mast.position.set(0, D + 4.5, 18); api.add(mast);

    // Longer deck route: low cargo, two clear lanes and one broad raised sail station.
    // A missed cargo jump lands on deck. The glow of each lantern marks the next safe landing.
    [[-1.7, 57, 5.1, 2.4, 1.05], [1.7, 50, 5.1, 2.4, 1.05],
     [1.9, 44.5, 3.4, 3, 0.5], [0, 39.5, 8.4, 5, 1.1], [-1.9, 34.5, 3.4, 3, 0.5]]
      .forEach(([x, z, w, d, h]) => api.box({ x, z, w, d, y: D, h, color: 0x876039, tex: 'wood', house: false }));
    const lantern = (x, z, top) => {
      const base = new T.Mesh(new T.BoxGeometry(0.45, 0.12, 0.45), api.mat(0x543a21));
      base.position.set(x, top + 0.12, z); api.add(base);
      const lamp = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), new T.MeshBasicMaterial({ color: 0xffd482 }));
      lamp.position.set(x, top + 0.4, z); api.add(lamp);
    };
    [[-3.7, 68, D], [3.5, 57, D], [-3.5, 50, D], [3.3, 39.5, D + 1.1], [-3.3, 31, D]]
      .forEach(([x, z, top]) => lantern(x, z, top));
    api.camZone({ minX: -5, maxX: 5, minZ: 31, maxZ: 74, yaw: 0.15, height: 9, back: 13, pull: 0.35 });

    // A small streamer warns before each gust; the tied-load rings are calm work spots.
    WAVES.flag = new T.Mesh(new T.PlaneGeometry(0.8, 0.3), new T.MeshBasicMaterial({ color: 0x92c1d1, side: T.DoubleSide }));
    WAVES.flag.position.set(-3.8, D + 2.4, 60); api.add(WAVES.flag);
    const flagPole = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 6), api.mat(0x694b2a));
    flagPole.position.set(-4.15, D + 1.3, 60); api.add(flagPole);

    // --- three things to tie down ---
    const tie = (x, z, top, what) => {
      const g = new T.Group();
      if (what === 'barrels') [-0.4, 0.4].forEach((dx) => { const b = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.8, 10), api.texMat(0x8b5e34, 'wood')); b.position.set(dx, top + 0.4, 0); g.add(b); });
      else if (what === 'sail') { const s = new T.Mesh(new T.BoxGeometry(1.4, 0.3, 0.9), api.texMat(0xe7e5e4, 'cloth')); s.position.y = top + 0.15; g.add(s); }
      else { const n = new T.Mesh(new T.SphereGeometry(0.5, 10, 8), api.texMat(0xd6cfc0, 'weave')); n.scale.y = 0.5; n.position.y = top + 0.25; g.add(n); }
      g.position.set(x, 0, z); api.add(g);
      const Tt = { x, z, top, done: false, g };
      Tt.zone = api.zone({ x, z, y: top, r: 1.6, vRange: 0.6, time: 1.4, action: 'Tie the '+what, color: 0xfacc15, onDone(helpers) { Tt.done = true; api.task('tie'); helpers.forEach((p) => api.servant(p, 3, 'for keeping the boat safe!')); api.sfx('build'); } });
      WAVES.ties.push(Tt);
    };
    tie(0, 64, D, 'barrels');
    WAVES.hatch=api.box({ x: -2.4, z: 0.6, w: 2.6, d: 2.6, y: D, h: 1.0, color: 0x6b4f2a, tex: 'wood', house: false });   // the cargo hatch
    api.box({ x: -0.6, z: 2.6, w: 1.4, d: 1.2, y: D, h: 0.5, color: 0x8b6b45, house: false });
    tie(0, 39.5, D + 1.1, 'sail');
    tie(0, -8.6, D, 'nets');
    // the shelter in the middle of the bow deck
    const roof = WAVES.canopy = new T.Mesh(new T.BoxGeometry(4, 0.15, 3), api.texMat(0xd6cfc0, 'cloth')); roof.position.set(WAVES.SHELTER[0] + 1.6, D + 2.4, WAVES.SHELTER[1] - 2.4); api.add(roof);
    WAVES.shelterZone = api.zone({ x: WAVES.SHELTER[0] + 1.6, z: WAVES.SHELTER[1] - 2.4, y: D, r: 1.6, time: 0.4, color: 0xfde68a, hidden: true,
      onDone(helpers) { api.task('shelter'); helpers.forEach((p) => api.servant(p, 2)); } });
    // the disciples aboard
    WAVES.crew=[];
    [[-2.6, 20], [2.6, 16], [-2, -6], [2.6, -4]].forEach(([x, z], i) => { const m = api.crowdPerson(i + 150, [0x7c2d12, 0x166534, 0x1e3a8a, 0x57534e][i], 0xe7e5e4); m.position.set(x, D, z); api.add(m);WAVES.crew.push(m); });
    // a far light on the waves (shown only in the finale)
    const L = new T.Mesh(new T.SphereGeometry(0.9, 14, 10), new T.MeshBasicMaterial({ color: 0xfffbe6, transparent: true, opacity: 0.85, fog: false }));
    L.position.set(-14, 0.8, -26); L.visible = false; api.add(L); WAVES.light = L;
    WAVES.glow = new T.PointLight(0xfff4c2, 0, 22, 1.4); api.add(WAVES.glow);

    // --- fragments ---
    api.fragment({ x: 6.6, z: -2, y: 0.2, net: true });                                       // in the water by the bow (the Fisherman's net)
    api.box({ x: -2.6, z: 10.6, w: 1.6, d: 1.6, y: D, h: 1.0, color: 0x6b4f2a, house: false });   // (from the stern: a crate, then the lookout: only the Scribe)
    api.box({ x: -2.6, z: 15.6, w: 2, d: 2, y: D, h: 5.0, color: 0x5b3a1e, tex: 'wood', house: false });
    api.box({ x: -2.6, z: 13.4, w: 1.6, d: 1.6, y: D, h: 2.0, color: 0x6b4f2a, house: false });
    api.fragment({ x: -2.6, z: 15.6, y: D + 5 + 1.3 });
    [[2.8, -6.6, D + 1.2], [2.8, -4.6, D + 2.3]].forEach(([x, z, top]) => WAVES.steps.push(api.box({ x, z, w: 1.4, d: 1.4, h: 0.35, y: top - 0.35, hidden: true, color: 0xa0703c })));
    api.box({ x: 2.8, z: -2.2, w: 1.6, d: 1.6, y: D, h: 3.4, color: 0x5b3a1e, tex: 'wood', house: false });   // the bow lookout
    const planks = new T.Mesh(new T.BoxGeometry(1.2, 0.3, 1.6), api.mat(0xa0703c)); planks.position.set(-2.8, D + 0.15, -6); api.add(planks);
    api.interact({
      x: -2.8, z: -6, y: D, r: 2.0, label: 'Build steps',
      can: (p) => (p.role.id === 'builder' ? true : 'Some planks. The Builder could make steps up the bow lookout (Tab / RB to switch).'),
      use(p) { this.remove(); planks.visible = false; WAVES.steps.forEach((s) => s.show(true)); api.sfx('build'); api.servant(p, 3); }
    });
    api.fragment({ x: 2.8, z: -2.2, y: D + 3.4 + 1.3 });

    // --- Golden Scroll course: out over the waves from the stern and up the rigging ---
    api.course([
      { x: 3.4, z: 17.4, top: D + 1.1, kind: 'block' }, { x: 6.2, z: 17.4, top: D + 2.1, kind: 'float' }, { x: 8.8, z: 19.4, top: D + 3.0, kind: 'crumble' },
      { x: 8.8, z: 22.6, top: D + 3.8, kind: 'float' }, { x: 6.4, z: 24.8, top: D + 4.6, kind: 'crumble' }, { x: 6.4, z: 28, top: D + 5.0, kind: 'spring' },
      { x: 3.6, z: 29.6, top: D + 9.2, kind: 'float' }, { x: 0.8, z: 28.2, top: D + 9.8, kind: 'crumble' }, { x: 0, z: 25, top: D + 10.4, kind: 'float' }
    ]);
    api.leaves([[0, 68, D], [0, 66, D], [0, 61, D], [2.8, 57, D], [0, 54, D], [-2.8, 50, D],
      [1.9, 44.5, D + 0.5], [0, 41, D + 1.1], [-1.9, 34.5, D + 0.5], [0, 31, D], [0, 28, D], [0, 24, D], [0, 20, D], [0, 15, D], [0, 9, D], [0, 2, D], [-0.6, 2.6, D + 0.5], [0, -4, D], [0, -8, D]]);
  },

  update(api, dt) {
    // the wind: a gust every few seconds pushes across the deck (Breastplate stands firm; railings hold you)
    if (!WAVES.calm) {
      WAVES.gustT += dt;
      if (WAVES.gustT > 4.5) { WAVES.gustT = 0; WAVES.gustOn = 1.4; if (!WAVES.saidGust) { WAVES.saidGust = true; api.toast('🌬️ A gust! The railings hold you.', 2500); } }
      if (WAVES.gustOn > 0) {
        WAVES.gustOn -= dt;
        api.activePlayers().forEach((p) => { const working = WAVES.ties.some((t) => !t.done && Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.8 && Math.abs(p.pos.y - t.top) < 0.6);
          if (p.pos.y > WAVES.DECK - 0.3 && !(WAVES.oars&&p.standingOn===WAVES.plank.platform) && !working && !(WAVES.watch && p.pos.z < -5)) api.push(p, -2.4, 0, dt); });
      }
      const warning = WAVES.gustT > 3.7 && WAVES.gustOn <= 0;
      WAVES.flag.material.color.setHex(warning ? 0xfbbf24 : 0x92c1d1);
      WAVES.flag.rotation.y = WAVES.gustOn > 0 ? Math.sin(api.time * 12) * 0.5 : 0;
      WAVES.water.position.y = -0.2 + Math.sin(api.time * 1.3) * 0.08;
    }
    if(SQ.state.landscape)SQ.state.landscape.swell.value=SQ.state.gentleMotion?0:WAVES.calm?Math.max(0,1-(api.time-WAVES.endT)/2.6):1;
    // Progress checkpoints only advance on real visits to dry, stable deck.
    const grounded = api.activePlayers().filter((p) => p.onGround && !p.carriedBy && Math.abs(p.pos.x) < 3.4 && Math.abs(p.pos.y - WAVES.DECK) < 0.3);
    if (!WAVES.sternReached && grounded.some((p) => p.pos.z < 31 && p.pos.z > 20)) {
      WAVES.sternReached = true; api.checkpoint({ x: 0, z: 28, y: WAVES.DECK, label: 'Stern deck' });
    }
    if (!WAVES.bowReached && grounded.some((p) => p.pos.z < 3 && p.pos.z > -2)) {
      WAVES.bowReached = true; api.checkpoint({ x: 0, z: 2.5, y: WAVES.DECK, label: 'Bow deck' });
    }
    if (!WAVES.saidTied && api.taskDone('tie')) { WAVES.saidTied = true; WAVES.shelterZone.show(true); api.toast('⛺ All tied! Meet at the bow shelter.', 3000); }
    if (WAVES.light.visible) {
      const k = Math.min(1, (api.time - WAVES.lightT) / 5);
      WAVES.light.position.set(-14 + k * 8, 0.8 + Math.sin(api.time * 2) * 0.1, -26 + k * 14);
      WAVES.glow.position.copy(WAVES.light.position); WAVES.glow.position.y += 1.5; WAVES.glow.intensity = 1.8;
    }
  },

  objective(api) {
    const t = WAVES.ties.find((k) => !k.done);
    if (t) return [t.x, t.top + 1.5, t.z];
    return [WAVES.SHELTER[0] + 1.6, WAVES.DECK + 1.5, WAVES.SHELTER[1] - 2.4];
  },

  finale: {
    message: 'From the bow shelter, go left and jump onto the Bible.',
    beacon: [1.6, 3, -3.4],
    inZone(p) { return Math.hypot(p.pos.x - (WAVES.SHELTER[0] + 1.6), p.pos.z - (WAVES.SHELTER[1] - 2.4)) < 4 && p.pos.y > WAVES.DECK - 0.3; },
    onUpdate(api, t) {
      if (t > 0.3 && !WAVES.light.visible) { WAVES.light.visible = true; WAVES.lightT = api.time; }
      if (t > 2.5 && !WAVES.told) {
        WAVES.told = true;
        api.story([
          { art: '🌊', title: 'Walking on the sea', text: 'And in the fourth watch of the night Jesus went unto them, walking on the sea. And when the disciples saw him walking on the sea, they were troubled, saying, It is a spirit; and they cried out for fear.', ref: 'Matthew 14:25–26' },
          ...(api.shownRef('Matthew 14:27') ? [] : [{ art: '💛', title: 'It is I', text: 'But straightway Jesus spake unto them, saying, Be of good cheer; it is I; be not afraid.', ref: 'Matthew 14:27' }]),
          { art: '🤝', title: 'Lord, save me', text: 'Peter walked toward Jesus on the sea. He saw the wind, was afraid and began to sink. He cried, "Lord, save me." Jesus immediately caught him and asked why he doubted (Matthew 14:28–31).' },
          { art: '🙏', title: 'The Son of God', text: 'And when they were come into the ship, the wind ceased. Then they that were in the ship came and worshipped him, saying, Of a truth thou art the Son of God.', ref: 'Matthew 14:32–33' }
        ], () => { WAVES.calm = true; WAVES.endT = api.time; api.sfx('win'); });
      }
      return WAVES.endT !== undefined && api.time - WAVES.endT > 2;
    }
  }
};

// Matthew 14:25–33. The lookout is a disciple on deck. Neither the walk
// nor the rescue depends on a player input, timing window or score.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const r=WAVES,update=LEVEL.update,objective=LEVEL.objective;
  LEVEL.bibleConnection.text='Jesus walked on the sea and immediately caught Peter when he cried for help. Our deck, oars and cargo are for the game. The disciples worshipped Jesus as the Son of God.';
  LEVEL.startMessage='Tie the loads. Jump on the blue oar benches or use Action beside them.';
  LEVEL.tasks.splice(1,0,{id:'row',label:'Pull the three oars',icon:'🛶',total:3});
  LEVEL.tasks.push({id:'watch',icon:'🌊',label:'Look out from the bow',total:1,lockedUntil:'shelter'});
  LEVEL.onPlay=api=>stormOars(api);
  LEVEL.objective=api=>{
    if(r.jesus&&!r.calm)return null;
    if(r.watch&&!r.calm)return [0,r.DECK+1,-8];
    const next=r.oars?.find(o=>!o.pulled);
    if(next&&r.ties[1].done)return [next.x,r.DECK+1.8,next.z];
    return objective(api);
  };
  LEVEL.playHint=()=>{
    if(r.watch&&!r.calm)return r.jesus?'Look beyond the bow.':'Action at the nets · Look out to sea';
    if(r.calm)return 'Jump onto the Bible in the middle of the deck.';
    if(r.ties[1].done&&r.oars?.some(o=>!o.pulled))return 'Land on a blue bench or use Action to row.';
    if(!r.ties[1].done)return 'Jump the cargo or weave through. Look out for spray!';
    if(!r.ties[2].done)return 'Ride the moving plank or jump along the right side.';
    return '';
  };
  // Center the finish away from the open hatch and the lookout.
  Object.assign(LEVEL.finale,{beacon:[-.72,3.2,-4.26],inZone:p=>!!p.finishPage||Math.hypot(p.pos.x+.72,p.pos.z+4.26)<.85&&Math.abs(p.pos.y-r.DECK)<.3,
    message:'Jump onto a Bible page in the middle of the deck.'});
  LEVEL.update=(api,dt)=>{
    update(api,dt);r.stroke?.(dt);
    if(!api.taskDone('shelter')||!api.taskDone('row')||r.calm)return;
    if(!r.watch){
      r.watch=api.interact({x:0,y:r.DECK,z:-8,r:2.4,label:'Look out to sea',
        priority:39,can:p=>p.onGround&&api.canEnterSection()||'Stand on deck and put down anything you are carrying.',
        use(){
          if(!api.enterSection(null,[0,r.DECK,-6.94],'At the bow'))return;
          this.remove();r.canopy.visible=false;
          r.watchT=api.time;
          r.jesus=api.storyPerson(0xfffaf0,0xecd8bd,1.22,{beard:true,register:false});
          r.peter=api.storyPerson(0x2477a3,0xe8b754,1.12,{beard:true,register:false});
          api.add(r.jesus);api.add(r.peter);
          r.view=api.camZone({minX:-5,maxX:5,minZ:-11,maxZ:4,focus:[0,1,-12],yaw:0,height:6,back:10,pull:.85});
          api.toast('The disciples were terrified. Was it a ghost?',3000);
        }});
      api.toast('Someone is out on the waves! Look from the nets.',3300);
    }
    if(!r.jesus)return;
    const t=(api.time-r.watchT)*1.23;
    const part=(at,len)=>Math.min(1,Math.max(0,(t-at)/len));
    const approach=part(0,5),walk=part(7,3),sink=part(10,1)-part(11,1),board=part(13,3);
    const water=r.water.position.y+.09;
    const y=water+(r.DECK-water)*board;
    r.jesus.position.set(-3+2.5*approach,y,-20+6*approach+5.35*board);
    r.peter.position.set(.55,y+(r.DECK-water)*(1-part(7,1))-.85*sink,-8.9-5.1*walk+5.35*board);
    r.peter.rotation.y=Math.PI-.95*part(9,1)-2.19*part(12,1);
    r.jesus.rotation.y=.95*(part(9,1)-part(12,1));
    const catchHand=t>=10.7&&t<13;
    api.posePerson(r.jesus,{dt,stride:t<5||board>0?.7:0,grip:catchHand?[[.18,.78,.55],[-.2,.72,.55]]:null});
    api.posePerson(r.peter,{dt,stride:t>=7&&t<10||board>0?.75:0,expression:sink>0?'wonder':'listen',cheer:catchHand});
    r.glow.position.copy(r.jesus.position);r.glow.position.y+=2;r.glow.intensity=1.65;
    const lines=[[3,'Jesus told them to take courage. It was he!'],[6,'Peter asked to come to him. Jesus said, “Come.”'],[10,'Afraid of the wind, Peter sank. “Lord, save me!”'],[11.5,'Jesus caught him at once. Why had he doubted?']];
    r.line??=0;
    if(t>=lines[r.line]?.[0])api.toast(lines[r.line++][1],2700);
    if(t<16)return;
    r.calm=true;r.endT=api.time;Object.assign(r.view,{pull:0,height:9.2,back:13});r.glow.intensity=0;
    r.hatch.show(false);r.crew[3].position.set(3.53,r.DECK,-8.53);
    r.crew[2].position.set(-3.53,r.DECK,-8.53);
    r.view.focus=[0,r.DECK,-4.26];
    for(const m of r.crew.slice(2))api.posePerson(m,{dt,headPitch:.56,expression:'wonder'});
    r.cast.end();
    r.flag.rotation.y=0;r.flag.material.color.setHex(0x92c1d1);
    api.task('watch');api.sfx('win');
    api.toast('They climbed aboard. The wind stopped. The disciples worshipped Jesus!',3300);
  };
  LEVEL.finale.onUpdate=(api,t)=>{
    if(t>.4&&!r.told){
      r.told=true;
      api.story([{title:'The Son of God',text:'And when they were come into the ship, the wind ceased. Then they that were in the ship came and worshipped him, saying, Of a truth thou art the Son of God.',ref:'Matthew 14:32–33'}],()=>{r.worship=api.time;});
    }
    return r.worship!==undefined&&api.time-r.worship>.8;
  };
}


// Movement, a deck relay and a choice of crossings precede the rescue.
// Peter and Jesus always complete their part of the story on their own.
function stormOars(api){
  const r=WAVES,D=r.DECK,T=api.THREE;
  r.cast=api.storyCast([0x3981a4,0x9c6549,0x45765b,0x665593].map((robe,i)=>({
    name:'Disciple '+(i+1),robe,scarf:[0xeee3c4,0xe8bb61,0xd7dccc,0xf7dbc6][i]
  })),{allowSwap:true,pose:(i,p)=>({expression:r.jesus?'wonder':'listen',grip:p.pullingUntil>api.time?[[-.35,.93,.55],[.35,.91,.55]]:null})});
  const beam=(parent,w,h,d,x,y,z,mat)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;
  };
  const oak=api.texMat(0x835533,'wood'),brass=api.mat(0xd6b555);
  r.oars=[[-1.87,31],[1.87,26],[-1.87,21.4]].map(([x,z],i)=>{
    const sign=Math.sign(x),seat=api.box({x,z,w:3.24,d:2.95,y:D,h:.81,color:0x298f9e,tex:'wood',house:false});
    const g=new T.Group();g.position.set(sign*4,D+.89,z);g.rotation.z=-sign*.28;api.add(g);
    beam(g,7.25,.15,.16,sign*1.72,0,0,oak);
    beam(g,2.15,.38,.52,sign*5.41,0,0,oak);
    beam(g,.38,.3,.3,-sign*1.84,0,0,brass);
    const marker=new T.Mesh(new T.RingGeometry(.75,.93,20),new T.MeshBasicMaterial({color:0xffcc53,side:T.DoubleSide}));
    marker.rotation.x=-Math.PI/2;marker.position.set(x,D+.85,z);api.add(marker);
    const a={x,z,g,seat,sign};
    a.pull=p=>{
      if(a.pulled)return;
      a.pulled=true;a.t=api.time;p.pullingUntil=api.time+.52;marker.visible=false;
      a.use.remove();api.sfx('rope');api.task('row');
      if(api.taskDone('row'))api.toast('The wind is against us! Cross to the nets at the bow.',2900);
    };
    a.use=api.interact({x,z,y:D+.41,r:3.32,vRange:.95,priority:32,label:'Pull the oar',can:p=>p.onGround||'Land first.',use:a.pull});
    return a;
  });
  // A faster, higher line along the starboard edge of the gap.
  r.high=[[5.61,12.1,1.14],[6.86,8.2,1.93],[5.64,4.56,1.12]].map(([x,z,h])=>{
    const block=api.box({x,z,w:2.28,d:2.44,h:.32,y:D+h-.32,tex:'wood',color:0xba8757,house:false});
    const light=new T.Mesh(new T.OctahedronGeometry(.28),new T.MeshBasicMaterial({color:0xffdd66}));light.position.set(x,D+h+1,z);api.add(light);
    return {block,light};
  });
  // Whitecaps break across just one lane at a time. A missed jump only
  // costs momentum, and a child can take the other side around them.
  const foam=new T.MeshBasicMaterial({color:0xd1f6fc,transparent:true,opacity:.76});
  r.spray=[[2.82,57],[-2.82,50],[0,35.6]].map(([x,z])=>{
    const g=new T.Group();api.add(g);g.position.set(x,D+.15,z);
    for(let j=-2;j<=2;j++){
      const crest=new T.Mesh(new T.SphereGeometry(.47,7,5),foam);
      crest.position.set(j*.51,j%2?.03:.19,.13*Math.sin(j));crest.scale.y=.79;g.add(crest);
    }
    return {g,x,z};
  });
  r.stroke=dt=>{
    if(r.calm)return;
    const team=api.activePlayers();
    for(const a of r.oars){
      if(!a.pulled){
        const p=team.find(p=>p.onGround&&p.standingOn===a.seat.platform);
        if(p)a.pull(p);
      }
      if(!a.pulled)continue;
      const t=Math.min(1,(api.time-a.t)*1.33);
      a.g.rotation.y=a.sign*(.24-.64*Math.sin(t*Math.PI));
      a.g.rotation.z=-a.sign*(.26+.16*Math.sin(t*Math.PI));
    }
    for(const [j,w] of r.spray.entries()){
      const h=.56+.43*Math.sin(2.85*api.time+j*2.1);
      w.g.scale.y=h;w.g.visible=!r.watch;
      if(!w.g.visible||h<.45)continue;
      for(const p of team)if(p.onGround&&Math.abs(p.pos.x-w.x)<1.42&&Math.abs(p.pos.z-w.z)<.61)api.push(p,0,3.4,dt);
    }
    for(const a of r.high){
      if(!a.light.visible)continue;
      if(!team.some(p=>p.onGround&&p.standingOn===a.block.platform))continue;
      a.light.visible=false;api.bell(4);
      if(r.high.every(q=>!q.light.visible))api.teamDiscovery('bow-spray','Spray runners');
    }
  };
}
