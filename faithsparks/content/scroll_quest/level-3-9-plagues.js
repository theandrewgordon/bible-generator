/* =====================================================================
 * LEVEL 3-9 (shown as 3-3): LET MY PEOPLE GO  (Exodus 7-10)
 * ---------------------------------------------------------------------
 * Between the Burning Bush and the Passover. Egypt, north to south (walk toward -z):
 *   The river and the city (z 46..12)  frogs everywhere (Exodus 8:6). Bring Moses and Aaron through
 *                                      the hopping frogs to Pharaoh's palace. Frogs bump you back.
 *   The palace (z 4..-4)               the frogs die (8:13), but Pharaoh hardens his heart (8:15).
 *   The fields (z -4..-26)             hail (9:23): watch the shadows, shelter under the roofs, and bring
 *                                      four cattle into the barn, as those who feared God's word did (9:20).
 *   The dark road (z -26..-36)         thick darkness (10:22): follow the lamps to Goshen, where Israel
 *                                      had light in their dwellings (10:23).
 * God sends every plague; players never cause one. They lead, shelter and follow the light.
 * Save id '3-9' (file name too) so older saves keep their numbers; the menu shows it as 3-3.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const PLAG = {
  GATE: [0, 9],
  BARN: [-12, -18],
  GOSHEN: [0, -40],
  RIVER: 43,
  frogs: [],
  cows: [],
  leaders: [],
  lamps: [],
  told: {}
};

const LEVEL = {
  id: '3-9',
  bibleConnection: {"passage": "Exodus 7–10", "text": "God sent plagues because Pharaoh would not let Israel go. Pharaoh kept hardening his heart. Our frog route, cattle shelter and lamp trail are imagined. God sends the plagues."},
  world: 'World 3-3',            // shown between the Burning Bush and the Passover (Bible order); the id stays '3-9'
  title: 'Let My People Go',
  time: 'day',
  town: true,
  leafIcon: '🐸',
  leafColor: 0x84cc16,
  spawn: [0, 36],
  bounds: { minX: -19, maxX: 19, minZ: -44, maxZ: 46 },
  startMessage: 'Frogs everywhere! Call Moses and Aaron (B or E) and bring them to Pharaoh\'s palace.',

  intro: [
    { text: 'And the LORD spake unto Moses, Go unto Pharaoh, and say unto him, Thus saith the LORD, Let my people go, that they may serve me.', ref: 'Exodus 8:1' },
    { text: 'God is our refuge and strength, a very present help in trouble.', ref: 'Psalm 46:1' }
  ],

  introStory: [
    { art: '🐸', text: 'And Aaron stretched out his hand over the waters of Egypt; and the frogs came up, and covered the land of Egypt.', ref: 'Exodus 8:6' },
    { art: '🎮', title: 'Just for our game', text: "God sent every plague. Our frog route, cattle shelter and lamp trail are imagined ways to explore what happened." }
  ],

  tasks: [
    { id: 'lead', icon: '🧔', label: 'Bring Moses and Aaron to Pharaoh\'s palace', total: 2 },
    { id: 'cattle', icon: '🐄', label: 'Bring the cattle into the barn, out of the hail', total: 4, lockedUntil: 'lead' },
    { id: 'home', icon: '🏮', label: 'Follow the lamps to Goshen', total: 1, lockedUntil: 'cattle' }
  ],

  memoryVerse: { text: 'God is our refuge and strength, a very present help in trouble.', ref: 'Psalm 46:1' },

  ending: {
    verse: { text: 'but all the children of Israel had light in their dwellings.', ref: 'Exodus 10:23' },
    message: 'Again and again God showed His power, and again and again Pharaoh hardened his heart. One more plague was coming, and then God would bring His people out (Exodus 11:1).'
  },

  quiz: [
    { q: 'What did God tell Moses to say to Pharaoh?', ref: 'Exodus 8:1', options: ['Build more cities', 'Let my people go, that they may serve me', 'Give us gold'], answer: 1 },
    { q: 'Where was there no hail?', ref: 'Exodus 9:26', options: ['In Pharaoh\'s palace', 'In the land of Goshen, where Israel lived', 'By the river'], answer: 1, explain: 'Only in the land of Goshen, where the children of Israel were, was there no hail.' },
    { q: 'During the thick darkness, who had light?', ref: 'Exodus 10:23', options: ['The Egyptians', 'Nobody', 'All the children of Israel, in their dwellings'], answer: 2 }
  ],

  music: {
    bpm: 96,
    notes: [62, 0, 65, 0, 69, 68, 65, 0, 62, 0, 61, 62, 65, 0, 0, 0,
            69, 0, 70, 69, 65, 0, 62, 61, 62, 0, 65, 0, 62, 0, 0, 0],
    bass: [38, 38, 41, 41, 37, 37, 38, 38]
  },

  onCallText(kind) {
    if (PLAG.playBrothers || PLAG.saidCall) return '';
    PLAG.saidCall = true;
    return 'Moses and Aaron walk with you. Mind the frogs!';
  },

  /* ---------- ground: the river in the north, flat city and fields, Goshen in the south ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.27) * Math.cos(z * 0.19) * 0.07;
    const r = z - PLAG.RIVER;
    if (r > -2.4) h -= 1.7 * Math.min(1, (r + 2.4) / 0.6);
    return h;
  },

  groundColor(x, z, h) {
    if (h < -1.2) return 0x3b6e8f;
    if (z < -27) return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0x8a9a5b : 0x7f9152;              // Goshen's green
    if (z < -4) return Math.abs(Math.sin(x * 1.3)) > 0.5 ? 0xb9a35a : 0xa99550;                          // barley and flax (9:31)
    return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xc4ab80 : 0xb9a077;                            // city streets
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);

    // --- the river (the Fisherman can wade) ---
    const river = new T.Mesh(new T.PlaneGeometry(44, 6), new T.MeshLambertMaterial({ color: 0x3f7ea6, transparent: true, opacity: 0.85 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, -0.9, PLAG.RIVER + 1.5); api.add(river);
    api.hazard({ x: 0, z: PLAG.RIVER + 1.5, w: 44, d: 5.4 }, { maxY: -0.7, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The river is full of frogs (the Fisherman can wade).' });
    api.fragment({ x: -12, z: PLAG.RIVER + 0.6, y: -0.5, net: true });

    // --- the city: houses along the streets ---
    [[-12, 32, 6, 5, 3.2], [12, 31, 6, 6, 3.4], [-13, 22, 5, 6, 3], [13, 21, 5, 5, 3.2], [-12, 13, 6, 5, 3.4], [12, 13, 6, 5, 3],
     [-6.5, 27, 3.2, 3.2, 2.8], [6.5, 17, 3.2, 3.2, 2.8]].forEach(([x, z, w, d, h]) => api.box({ x, z, w, d, h, color: 0xcdb48c }));

    // Campaign players take the brothers’ roles. Keep the original escort for standalone play.
    PLAG.playBrothers=!!window.SQJourney?.acts?.['3-9']?.plea&&!LEVEL.excursion;
    if(!PLAG.playBrothers){
      const moses = person(0x7c2d12, 0xe7e5e4, 1.05, { age: 'elder', beard: 0xe7e5e4, cane: true });
      const aaron = person(0x1e3a8a, 0xf5f5f4, 1.0, { beard: 0x57534e });
      [[moses, 'Moses', -1.4], [aaron, 'Aaron', 1.4]].forEach(([mesh, kind, dx]) => {
        PLAG.leaders.push(api.follower({ x: dx, z: 33, kind, mesh,
          deliverTo: { x: PLAG.GATE[0], z: PLAG.GATE[1], r: 3.2 },
          parkAt: [PLAG.GATE[0] + dx, api.terrain(PLAG.GATE[0] + dx, PLAG.GATE[1] - 1), PLAG.GATE[1] - 1],
          onDeliver(p) { api.task('lead'); api.servant(p, 4); if (api.taskDone('lead')) LEVEL._palace(api); } }));
      });

    }else{
      const ring=new T.Mesh(new T.TorusGeometry(1.85,.085,8,36),api.mat(0xffc436));
      ring.position.set(0,.12,7.6);ring.rotation.x=Math.PI/2;api.add(ring);
      PLAG.ring=ring;
      api.interact({x:0,z:7.6,r:2.65,priority:25,label:'Hear Pharaoh’s plea',
        available:()=>!PLAG.heard,
        use(){
          if(PLAG.heard)return;
          PLAG.heard=true;ring.visible=false;
          api.task('lead');PLAG.route.leave();
        }});
    }

    // --- frogs: everywhere in the streets (Exodus 8:3). They hop about and bump you back ---
    const frogMesh = () => {
      const g = new T.Group(), skin = api.mat(0x4d7c0f), belly = api.mat(0xbef264);
      const b = new T.Mesh(new T.SphereGeometry(0.3, 12, 8), skin); b.scale.set(1, 0.62, 1.15); b.position.y = 0.19; g.add(b);
      const bb = new T.Mesh(new T.SphereGeometry(0.27, 10, 6), belly); bb.scale.set(0.9, 0.4, 1); bb.position.set(0, 0.12, 0.04); g.add(bb);
      [-1, 1].forEach((sd) => {
        const e = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), skin); e.position.set(sd * 0.13, 0.36, 0.2); g.add(e);
        const pu = new T.Mesh(new T.SphereGeometry(0.045, 6, 4), api.mat(0x111111)); pu.position.set(sd * 0.14, 0.39, 0.27); g.add(pu);
        const leg = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), skin); leg.scale.set(0.7, 0.5, 1.4); leg.position.set(sd * 0.27, 0.1, -0.12); g.add(leg);
      });
      return g;
    };
    for (let i = 0; i < 26; i++) {
      const x = -8 + (i * 37 % 17), z = 14 + (i * 23 % 19);
      PLAG.frogs.push(api.critter({ kind: 'frog', mode: 'hop', x, z, r: 4.5, mesh: frogMesh(), msg: '🐸 Boing! A frog bumped you back. Hop over them or go round.' }));
    }

    // --- Pharaoh's palace ---
    api.box({ x: 0, z: 0, w: 14, d: 7, h: 4.5, color: 0xe2cfa6, house: false });
    [-5.6, -2.8, 0, 2.8, 5.6].forEach((x) => {
      const col = new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 4.4, 14), api.texMat(0xf1e4c6, 'stone')); col.position.set(x, 2.2, 4.1); api.add(col);
      const cap = new T.Mesh(new T.CylinderGeometry(0.7, 0.45, 0.4, 14), api.mat(0x2f6f73)); cap.position.set(x, 4.5, 4.1); api.add(cap);
    });
    api.box({ x: 0, z: 4.4, w: 4, d: 1.6, h: 0.6, color: 0xd6c39c, house: false });   // the dais
    const pharaoh = person(0xfafaf9, 0xfacc15, 1.1, { band: 0xfacc15, beard: 0x1c1917 }); pharaoh.position.set(0, 0.6, 4.3); api.add(pharaoh); PLAG.pharaoh = pharaoh;
    // steps up the east side to the palace roof (fragment 2)
    [[9.2, 2.6, 1.1], [11.2, 0.6, 2.2], [9.2, -1.6, 3.3]].forEach(([x, z, top]) => api.box({ x, z, w: 1.8, d: 1.8, h: top, color: 0xbfa77e, house: false }));
    api.fragment({ x: 5.2, z: -1.6, y: 4.5 + 1.3 });

    // --- the fields: shelters from the hail, the barn, the God-fearing servant (Exodus 9:20) ---
    const shelter = (x, z, w, d, top) => {
      const roof=api.box({ x, z, w, d, h: 0.4, y: top, color: 0x8b6b45, house: false });
      if(PLAG.playBrothers)api.fadeScenery(roof.mesh,w*.68);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const post = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, top, 8), api.texMat(0x6b4a2b, 'wood')); post.position.set(x + sx * (w / 2 - 0.25), top / 2, z + sz * (d / 2 - 0.25)); api.add(post); });
    };
    [[7, -9, 4, 4], [-3, -12, 4, 4], [10, -21, 4, 4], [-14, -7, 4, 4]].forEach(([x, z, w, d]) => shelter(x, z, w, d, 2.7));
    const [bx, bz] = PLAG.BARN;
    shelter(bx, bz, 8, 6, 3.2);
    [[bx, bz - 3.1, 8, 0.4], [bx - 4.1, bz, 0.4, 6.4]].forEach(([x, z, w, d]) => api.box({ x, z, w, d, h: 3.2, color: 0xa47b4f, house: false }));   // back and side walls
    const servant = person(0xd6d3d1, 0x0e7490, 1, { beard: 0x57534e }); servant.position.set(bx + 3.5, 0, bz + 3.6); api.add(servant);
    api.spring({ x: bx + 5.6, z: bz + (PLAG.playBrothers?-3:1) });
    api.fragment({ x: bx, z: bz, y: 3.6 + 1.3 });
    [[13, -4.5], [-7, -9], [14, -15], [3, -20]].forEach(([x, z]) => {
      const f = api.follower({ x, z, kind: 'cow',
        deliverTo: { x: bx, z: bz, r: 3.4 },
        parkAt: (ff) => { const k = PLAG.cows.indexOf(ff); return [bx - 2.4 + k * 1.6, api.terrain(bx, bz), bz - 1]; },
        onDeliver(p) { api.task('cattle'); api.servant(p, 3, 'for sheltering the cattle!'); if(api.taskDone('cattle')){if(PLAG.playBrothers)PLAG.route.storm();else LEVEL._darkness(api);} } });
      f.state = 'parked';
      PLAG.cows.push(f);
    });
    PLAG.hail = api.hail({ minX: -19, maxX: 19, minZ: -26, maxZ: -3, every: 0.4, near: 0.6, msg: 'Hail! Watch for the growing shadows, or shelter under a roof.' });
    PLAG.hail.on = false;
    if(PLAG.playBrothers)PLAG.route=plagueRoad(api);

    // --- the dark road and Goshen: lamps light the way (Exodus 10:23) ---
    [[-3, -27], [3, -30], [-2.5, -33], [2.5, -36]].forEach(([x, z], i) => {
      const post = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 2.2, 8), api.texMat(0x5c3d22, 'wood')); post.position.set(x, 1.1, z); api.add(post);
      const glow = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: 0xffd27a })); glow.position.set(x, 2.3, z); api.add(glow);
      const l = new T.PointLight(0xffc56b, 0, 10, 2); l.position.set(x, 2.4, z); api.add(l); PLAG.lamps.push(l);
    });
    [[-9, -40, 6, 5, 3], [9, -40, 6, 5, 3.2], [-12, -32, 5, 5, 3], [12, -32, 5, 5, 3]].forEach(([x, z, w, d, h]) => api.box({ x, z, w, d, h, color: 0xc9b089 }));
    { const l = new T.PointLight(0xffc56b, 0, 14, 2); l.position.set(0, 3, -40); api.add(l); PLAG.lamps.push(l); }

    // --- Golden Scroll course: along the east edge of the fields, under the hail ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6], ['float', 0.4]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = -4 - i * 2.3, x = 17 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 30], [-3, 26], [3, 22], [-2, 18], [2, 14], [0, 11], [9.2, 2.6, 1.1], [11.2, 0.6, 2.2], [9.2, -1.6, 3.3],
      [-14, -7, 2.7], [7, -9, 2.7], [-3, -12, 2.7], [10, -21, 2.7], [-6, -16], [4, -16], [-3, -27], [3, -30], [-2.5, -33], [2.5, -36]]);
    api.camZone({ minX: -16, maxX: -6, minZ: -24, maxZ: -12, yaw: 0.45, height: 10, back: 13, focus: [bx, 1, bz], pull: 0.3 });
  },

  onPlay(api){
    if(!PLAG.playBrothers)return;
    LEVEL._brothers(api);
  },
  _brothers(api){
    PLAG.cast=api.storyCast([
      {name:'Moses',robe:0x7c2d12,scarf:0xe7e5e4,look:{age:'elder',beard:0xe7e5e4,cane:true}},
      {name:'Aaron',robe:0x1e3a8a,scarf:0xf5f5f4,look:{age:'elder',beard:0x98918a}},
      {name:'Egyptian 1',robe:0x46866f,scarf:0xecd289},
      {name:'Egyptian 2',robe:0xaa5935,scarf:0xffecae}
    ],{allowSwap:true,companion:(i,lead)=>i===1?[lead.pos.x+1.35,lead.pos.z+1]:null});
  },

  // At the palace: the frogs die (8:13), but Pharaoh hardens his heart (8:15). Then hail.
  _palace(api) {
    PLAG.cast?.end();
    if(PLAG.ring)PLAG.ring.visible=false;
    api.story([
      { art: '🐸', text: 'And the LORD did according to the word of Moses; and the frogs died out of the houses, out of the villages, and out of the fields.', ref: 'Exodus 8:13' },
      { art: '👑', text: 'But when Pharaoh saw that there was respite, he hardened his heart, and hearkened not unto them; as the LORD had said.', ref: 'Exodus 8:15' }
    ], () => {
      PLAG.frogs.forEach((f) => { f.off = true; });
      if(PLAG.playBrothers)PLAG.route.warn();
      else if(!api.storyPart?.('fields',()=>LEVEL._hailStart(api)))LEVEL._hailStart(api);
    });
  },
  _hailStart(api) {
      PLAG.cows.forEach((c) => { c.state = 'idle'; });
      PLAG.hail.on = true;
      api.rain(true); api.sfx('roar');
      api.toast('🧊 Still Pharaoh said no, and God sent hail. Bring the cattle in from the field (Exodus 9:19)! Watch for shadows; shelter under the roofs.', 5000);
  },

  // The hail stops (9:33); thick darkness (10:22); Israel has light (10:23)
  _darkness(api) {
    PLAG.hail.on = false; api.rain(false);
    if(api.storyPart?.('locusts',()=>LEVEL._night(api)))return;
    api.story([
      { art:'👑', title:'Another broken promise',text:'When the hail stopped, Pharaoh hardened his heart again. Locusts ate what the hail had left. Pharaoh still refused to let Israel go. (Exodus 9:34–10:20)' },
      { art: '🌑', text: 'And Moses stretched forth his hand toward heaven; and there was a thick darkness in all the land of Egypt three days:', ref: 'Exodus 10:22' }
    ], () => LEVEL._night(api));
  },
  _night(api) {
      api.darkness(0.85); PLAG.dark = true;
      api.toast('🏮 Follow the lamps to Goshen: God\'s people had light in their homes (Exodus 10:23).', 4000);
  },

  playHint(){return PLAG.route?.hint||'';},
  update(api, dt) {
    PLAG.route?.tick(dt);
    if (PLAG.pharaoh) PLAG.pharaoh.rotation.y = Math.sin(api.time * 0.5) * 0.25;
    if (PLAG.dark) PLAG.lamps.forEach((l, i) => { l.base = Math.min(1.6, (l.base || 0) + dt); l.intensity = l.base * (0.92 + Math.sin(api.time * 7 + i) * 0.08); });   // the lamps glow up and flicker
    if (api.taskDone('cattle') && !api.taskDone('home') && PLAG.dark && (!PLAG.route||PLAG.route.phase===8) && api.near(PLAG.GOSHEN[0], PLAG.GOSHEN[1], 5).length) api.task('home');
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if(PLAG.route?.target)return PLAG.route.target;
    const c = ps[0].pos;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - c.x, a[2] - c.z) - Math.hypot(b[0] - c.x, b[2] - c.z))[0];
    if (!api.taskDone('lead')) {
      if(PLAG.playBrothers)return [0,1.4,7.6];
      const idle = PLAG.leaders.filter((f) => f.state === 'idle');
      if (idle.length) return near(idle.map((f) => [f.pos.x, f.pos.y + 2.5, f.pos.z]));
      return [PLAG.GATE[0], 2, PLAG.GATE[1]];
    }
    if (!api.taskDone('cattle')) {
      if(PLAG.route&&PLAG.cows.some(f=>f.state==='idle'))return near(PLAG.cows.filter(f=>f.state==='idle').map(f=>[f.pos.x,2,f.pos.z]));
      if (PLAG.cows.some((f) => f.state === 'follow' || f.state === 'ridden')) return [PLAG.BARN[0], 2, PLAG.BARN[1]];
      return near(PLAG.cows.filter((f) => f.state === 'idle').map((f) => [f.pos.x, f.pos.y + 2, f.pos.z])) || null;
    }
    const next = PLAG.lamps.slice(0, 4).find((l) => l.position.z < c.z - 1.5);
    return next ? [next.position.x, 2.4, next.position.z] : [PLAG.GOSHEN[0], 2, PLAG.GOSHEN[1]];
  },

  finale: {
    message: '🏮 Everyone gather in Goshen, in the light.',
    beacon: [0, 3, -40],
    inZone(p) { return Math.hypot(p.pos.x - PLAG.GOSHEN[0], p.pos.z - PLAG.GOSHEN[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !PLAG.done) {
        PLAG.done = true;
        api.story([
          { art: '🏠', text: 'They saw not one another, neither rose any from his place for three days: but all the children of Israel had light in their dwellings.', ref: 'Exodus 10:23' },
          { art: '💡', title: 'God keeps His people', text: 'Frogs, hail and darkness: God showed Egypt that there is none like Him. He kept His people safe in Goshen, and He was getting ready to bring them out. Jesus said He is the light of the world, so whoever follows Him will not walk in darkness (John 8:12).' }
        ], () => { PLAG.endT = api.time; api.darkness(0.3); });
      }
      return PLAG.endT !== undefined && api.time - PLAG.endT > 2;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  // Room to land after the last lamp before deliberately jumping to finish.
  LEVEL.bounds.minZ=-50;
  LEVEL.startMessage='Hop past the frogs as Moses and Aaron. Action at Pharaoh’s gold ring.';
  LEVEL.tasks[1].label='Shelter cattle before the hail';
  LEVEL.tasks[2].label='Weather the storm and reach Goshen';
}
function plagueRoad(api){
  const T=api.THREE,p=PLAG,r={phase:0,hint:'Jump the frogs. Action at the palace.'};
  const shelter=[10,-21],exit=[-9,6];
  function next(phase,x,z,hint,text,ref){
    r.phase=phase;r.hint=hint;r.target=[x,1,z];
    p.ring.position.set(x,.12,z);p.ring.visible=true;
    api.narrate(text,ref);
  }
  function at(n,x,z,label,use){
    api.interact({x,z,y:0,vRange:1.8,r:2.75,priority:26,label,available:()=>r.phase===n,use});
  }
  // Leave by the open west lane; the stairs on the east climb to a scroll.
  r.leave=()=>next(1,...exit,'Left of the palace. Action to pray.','Pharaoh promised to let Israel go if Moses would pray for the frogs to leave. Moses and Aaron went out.','Exodus 8:8–12');
  at(1,...exit,'Moses prays about the frogs',()=>{
    p.ring.visible=false;r.phase=2;LEVEL._palace(api);
  });
  // Exodus 9:20. Let the warning change what people do on screen.
  // Shepherd calls stay available. Anyone can alert the workers, who
  // gather their own pairs. The hail only starts after the animals are in.
  r.crews=[[-8,-9,[1,3]],[6,-11,[0,2]]].map(([x,z,ids],i)=>{
    const adult=api.storyPerson(i?0x763352:0x1e595c,0xffebbf,1,{register:false,beard:true});
    adult.position.set(x,api.terrain(x,z),z);adult.visible=false;api.add(adult);
    const worker={adult,x,z,pair:ids.map(j=>p.cows[j])};
    const flag=new T.Group(),k=new T.Mesh(new T.BoxGeometry(.82,.66,.08),api.mat(0xffce5b));
    k.position.set(.42,2.66,0);flag.add(k);
    const pole=new T.Mesh(new T.CylinderGeometry(.056,.061,3,7),api.mat(0x583c28));pole.position.y=1.5;flag.add(pole);
    flag.position.set(x-.92,0,z);flag.visible=false;api.add(flag);worker.flag=flag;
    api.interact({x,z,y:api.terrain(x,z),vRange:1.82,r:2.87,priority:25,label:'Warn the worker about hail',
      available:()=>r.phase===3&&!worker.sent&&worker.pair.some(c=>c.state==='idle'),
      use(q){
        worker.sent=true;api.sfx('call');
        worker.flag.visible=false;
        for(const [j,cow] of worker.pair.entries()){
          if(cow.state!=='idle')continue;
          cow.state='follow';cow.leader=q;cow.joyT=api.time;
          cow.guidePair=()=>[adult.position.x+(j?.85:-.85),adult.position.z+.18];
        }
        api.toast('We’ll bring our cattle in! Get under a roof.',1900);
      }});
    return worker;
  });
  const bringIn=dt=>{
    for(const [i,w] of r.crews.entries()){
      const a=w.adult;
      if(!a.visible)continue;
      if(w.sent||r.phase>=4||w.pair.every(c=>c.state!=='idle')){
        w.flag.visible=false;
        const x=-12+(i?1.4:-1.4),z=-17.7,dx=x-a.position.x,dz=z-a.position.z;
        const d=Math.hypot(dx,dz),u=Math.min(1,dt*5.4/Math.max(.1,d));
        a.position.x+=dx*u;a.position.z+=dz*u;a.position.y=api.terrain(a.position.x,a.position.z);
        a.rotation.y=d>.2?Math.atan2(dx,dz):0;
        api.posePerson(a,{dt,stride:Math.min(1,d),expression:'worry'});
        for(const cow of w.pair)if(cow.guidePair&&cow.state!=='delivered'&&cow.state!=='parked'){
          if(!cow.leader?.joined||cow.leader.bubble) cow.leader=api.activePlayers()[0]||cow.leader;
          if(cow.leader?.joined) cow.state='follow';
        }
      }else api.posePerson(a,{dt,expression:'listen',cheer:true});
    }
  };
  r.warn=()=>{
    for(const w of r.crews)w.adult.visible=w.flag.visible=true;
    r.phase=3;r.target=null;
    api.checkpoint({x:-9,z:5,label:'West of the palace'});
    for(const c of p.cows)c.state='idle';
    r.hint='Warn the workers by the flags or call cattle as Shepherd.';
    api.narrate('Lice, flies, death among livestock and boils came. Still Pharaoh refused. God warned of hail. Those who feared his word brought servants and animals inside.','Exodus 8:16–9:21');
  };
  r.storm=()=>{
    if(r.crews.every(w=>w.sent))api.teamDiscovery('field-warning','Shelter before the hail');
    p.hail.on=true;api.rain(true);api.sfx('roar');
    api.checkpoint({x:-11,z:-17,y:0,label:'Shelter'});
    next(4,...shelter,'Run between roofs. Action under the far right shelter.','The LORD sent thunder and hail. It struck people, animals and crops left outside. There was no hail in Goshen.','Exodus 9:22–26');
  };
  // Three moving bands sweep across the return path. Their only penalty
  // is a brief push. Darkness, locusts and hail never overlap in play.
  const bands=[];
  const gate=new T.Group();
  for(const side of [-1,1]){
    const sheep=api.animalMesh('sheep');sheep.position.set(1.75*side,0,-.55);gate.add(sheep);
    const post=new T.Mesh(new T.BoxGeometry(.21,1.35,.21),api.mat(0x855638));
    post.position.set(1.1*side,.67,0);gate.add(post);
  }
  const bar=new T.Mesh(new T.BoxGeometry(2.2,.18,.22),api.mat(0xd99a46));
  bar.position.set(0,.85,0);gate.add(bar);
  gate.position.set(-6.2,0,7.7);gate.visible=false;api.add(gate);
  r.gate=gate;r.bar=bar;r.leaps=0;
  for(const [index,z] of [-15,-9,-4].entries()){
    const swarm=new T.Group(),body=new T.InstancedMesh(new T.OctahedronGeometry(1),api.mat(0x494018),44);
    const wings=new T.InstancedMesh(new T.OctahedronGeometry(1),api.mat(0xb2a053),88);
    const part=new T.Object3D();
    for(let i=0;i<44;i++){
      part.position.set((i%15-7)*.89,.37+.21*Math.sin(i*2),Math.cos(i*7)*.66);
      part.rotation.set(0,0,.22);part.scale.set(.27,.087,.1);
      part.updateMatrix();body.setMatrixAt(i,part.matrix);
      for(let j=0;j<2;j++){
        part.rotation.set(0,(j?1:-1)*.48,-.36);
        part.scale.set(.21,.044,.09);
        part.position.y+=.055;part.updateMatrix();wings.setMatrixAt(i*2+j,part.matrix);
      }
    }
    swarm.add(body,wings);swarm.visible=false;swarm.position.z=z;
    api.add(swarm);bands.push(swarm);
  }
  r.bands=bands;
  at(4,...shelter,'Hear what happened after the storm',()=>{
    p.hail.on=false;api.rain(false);LEVEL._brothers(api);
    next(5,0,7.6,'Jump low swarms. Go around the palace on the left.','Moses prayed. The hail stopped. Pharaoh broke his word again. An east wind brought locusts that ate what the hail had left.','Exodus 9:27–10:15');
    bands.forEach(m=>m.visible=true);
  });
  at(5,0,7.6,'Hear Pharaoh plead for relief',()=>{
    next(6,...exit,'Leave by the west lane. Action to pray.','Pharaoh admitted his sin and asked Moses and Aaron to plead with the LORD to take away this deadly plague.','Exodus 10:16–17');
  });
  at(6,...exit,'Moses prays for relief',()=>{
    r.phase=6.5;r.wind=0;r.hint='Watch the west wind carry the locusts away.';
    p.ring.visible=false;
    api.narrate('The LORD sent a powerful west wind. It swept the locusts into the Red Sea. Pharaoh still refused.','Exodus 10:18–20');
  });
  at(7,0,7.6,'Answer Pharaoh about the flocks',()=>{
    gate.visible=true;
    next(7.5,-6.2,8.5,'Go to the flock. Use Action to answer as Moses.','Pharaoh told them they could go and worship, but had to leave their flocks and herds behind.','Exodus 10:24');
  });
  at(7.5,-6.2,8.5,'Refuse to leave the animals',()=>{
    r.phase=8;r.target=null;p.ring.visible=false;p.cast.end();p.cast=null;
    bar.scale.x=.05;
    api.checkpoint({x:-9,z:5,label:'Lamp road'});
    r.hint='Follow the lamps. Try the high path on the right or walk under the lights.';
    api.narrate('Moses refused to leave even one hoof behind. Pharaoh threatened to kill him if he returned. Moses said he would never see Pharaoh’s face again.','Exodus 10:24–29');
  });
  const broken=[[5.52,-24.97,.72],[7.9,-27.3,1.58],[5.3,-29.6,1.15],[7.7,-32,1.86],[5.32,-34.5,1.25],[3,-37.5,.86]];
  r.road=broken.map(([x,z,y])=>api.box({x,z,y:-.3,h:y+.3,w:2.66,d:2.47,color:0x906441,tex:'wood',house:false,hidden:true}));
  r.tick=dt=>{
    if(r.phase>=3&&r.phase<=5)bringIn(dt);
    if(r.phase===8&&!r.lit){
      r.lit=true;
      for(const deck of r.road)deck.show(true);
      api.leaves(broken.map(([x,z,y])=>[x,z,y+1]));
    }
    if(r.phase===3){
      r.hint=p.cows.some(c=>c.state==='idle')?'Warn the workers by the flags or call cattle as Shepherd.':'Get under a roof before the hail.';
    }
    if(r.phase===6.5){
      r.wind+=dt;
      for(const m of bands)m.position.x+=dt*14;
      if(r.wind>=3.4){
        for(const m of bands)m.visible=false;
        api.darkness(.85);p.dark=true;
        next(7,0,7.6,'Return to Pharaoh after the darkness.','Darkness covered Egypt for three days. Israel had light in their homes. Pharaoh summoned Moses.','Exodus 10:21–24');
      }
      return;
    }
    if(r.phase!==5&&r.phase!==6)return;
    bands.forEach((m,i)=>{
      m.position.x=Math.sin(api.time*.82+i*2.1)*9;
      m.position.y=SQ.state.gentleMotion?0:Math.sin(api.time*8+i)*.08;
      const near=api.activePlayers().filter(q=>Math.abs(q.pos.x-m.position.x)<6.4&&Math.abs(q.pos.z-m.position.z)<.85);
      if(!m.userData.cleared&&near.some(q=>!q.onGround&&q.pos.y>.8)){
        m.userData.cleared=true;r.leaps++;api.bell(r.leaps);
      }
      if(m.userData.cleared)m.position.y=2.8;
      else for(const q of near)if(q.pos.y<.64)api.push(q,0,-6.5,dt);
    });
  };
  return r;
}
