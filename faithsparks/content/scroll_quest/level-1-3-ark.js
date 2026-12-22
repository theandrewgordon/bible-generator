/* =====================================================================
 * LEVEL 1-3: TWO BY TWO  (Genesis 6–7)
 * ---------------------------------------------------------------------
 * ONE IDEA: LEAD A PARADE OF ANIMALS UP TO THE ARK. The flock is waiting at the start, so the parade
 * begins in the first seconds; the rest of the level grows it, kind by kind.
 * The ark is built (Genesis 6:22). Each kind of animal has its own (made-up, harmless) habit, which makes a small puzzle:
 *   Meadow (z 40..15)    sheep: a rolling log scares them off, so cross the log lanes at the bottom or the top
 *   Forest (z 15..-8)    a rabbit hides in a thorny bush (the Sword of the Spirit cuts the thorns)
 *   Log slope (-8..-32)  rolling logs (the camera turns to show their lanes); goats like it high: climb onto their rock to call them
 *   Ravine (z -36..-46)  Builder bridge (or 2 helpers together)
 *   Plateau (-46..-70)   lions; sleepy bears sit down if you walk too far ahead; a second hidden rabbit
 *   Ark (z -70..-90)     the parade goes in at the door; Scribe lookout fragment; God shuts the door
 * Only edit THIS file to change the level. See GEMINI.md.
 * ===================================================================== */

// ---------- level-local state (only this file uses it) ----------
const ARK = {
  Z: -82,            // ark centre z
  PLATEAU: 9,        // plateau height
  DECK: 11,          // deck top height
  bridgeBuilt: false,
  lookoutOpen: false,
  logs: [],
  debris: [],
  door: null,
  stakes: null,
  lookout: [],
  sheep: [],
  goats: [],
  bears: [],
  rabbits: [],
  SHELVES: [{ x: 13, z: -27, w: 5, d: 4.4 }, { x: -13, z: -21, w: 5, d: 4.4 }],
  BUSHES: [[6, 4], [-4, -60]],
  floodStart: null
};

const LEVEL = {
  id: '1-3',
  bibleConnection: {"passage": "Genesis 6–7", "text": "God judged a violent, sinful world with a flood; people and land animals outside the ark died. He preserved Noah’s household and the animals inside. Our animal route explores that account; God Himself shut the door."},
  world: 'World 1-3',
  title: 'Two by Two',
  keepArmor: ['sword'],         // the Sword cuts the thorns, so falls and bumps never take it
  sky: 0x8aa0b8,
  ambient: 0.8,
  leafIcon: '🌿',
  leafColor: 0x84cc16,
  spawn: [0, 38],
  crewFloat: true,
  artDirection:{checkpointSigns:false},
  bounds: { minX: -21, maxX: 21, minZ: -92, maxZ: 44 },
  approach: ['stones', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Call the sheep with B on a controller (E on the keyboard) and lead the parade to the ark!',

  intro: [
    { text: 'Make thee an ark of gopher wood; rooms shalt thou make in the ark, and shalt pitch it within and without with pitch.', ref: 'Genesis 6:14' },
    { text: 'Of every clean beast thou shalt take to thee by sevens, the male and his female: and of beasts that are not clean by two, the male and his female.', ref: 'Genesis 7:2' }
  ],

  // story cards shown after Start (with ref = exact KJV, without = narration)
  introStory: [
    { art: '🌧️', title: 'Two by Two', text: 'But Noah found grace in the eyes of the LORD.', ref: 'Genesis 6:8' },
    { art: '🐾', text: 'The earth was filled with wickedness and violence (Genesis 6:5, 6:11). God warned Noah that He would judge it with a flood. Noah built the ark as God commanded. Our game\'s helping job: lead the animals up the trail.' }
  ],

  tasks: [
    { id: 'sheep', icon: '🐑', label: 'Sheep aboard (by sevens)', total: 7 },
    { id: 'goats', icon: '🐐', label: 'Goats aboard (by sevens)', total: 7 },
    { id: 'pairs', icon: '🦁', label: 'Pairs aboard (two by two)', total: 6 }
  ],

  memoryVerse: { text: 'Thus did Noah; according to all that God commanded him, so did he.', ref: 'Genesis 6:22' },

  ending: {
    verse: { text: 'And they that went in, went in male and female of all flesh, as God had commanded him: and the LORD shut him in.', ref: 'Genesis 7:16' },
    message: 'Everyone is safe inside the ark. God Himself shut the door!'
  },

  recall: {kind:'ark',place:'Noah and the ark',answers:[
    'God judged the wickedness and violence on the earth.', 'The clean animals came by sevens.',
    'Noah obeyed God. The LORD shut him in.'
  ]},
  // Move only the visible deck assembly during the held illustration. Solids stay in world space.
  storyScene(api,page){
    if(ARK.lift){
      for(const [m,y] of ARK.lift)m.position.y=y;
      ARK.lift=null;ARK.swell.visible=false;
      ARK.storm.root.visible=false;
      for(const m of ARK.shore)m.visible=true;
      for(const pane of ARK.windows)pane.material.emissive.setHex(0);
    }
    if(page?.scene!=='shelter')return;
    if(!ARK.storm)arkStorm(api);
    ARK.swell.visible=ARK.storm.root.visible=true;
    ARK.storm.frozen=false;
    // The reading can start before the guides finish their walk. The shot
    // begins with everyone on board, even on a fast or resumed finish.
    ARK.boarding=1;ARK.relay?.aboard();
    for(const [j,m] of ARK.family.slice(0,2).entries()){
      m.position.set(j?-4.5:4.5,ARK.DECK,-78);m.rotation.y=j?.6:-.6;
    }
    for(const pane of ARK.windows)pane.material.emissive.setHex(0xffb956);
    const set=new Set([ARK.upper,...ARK.family,...ARK.timbers,...api.players().flatMap(p=>[p.mesh,p.shadow]),...SQ.state.followers.filter(f=>f.pos.z<-75).map(f=>f.mesh)]);
    // Keep the timed obstacle course, checkpoint and hillside out of the flood shot.
    ARK.shore=[...ARK.yard,...ARK.stairs.map(s=>s.mesh),...SQ.state.scene.children.filter(m=>
      !set.has(m)&&!m.isLight&&!m.isCamera&&m!==ARK.swell&&m!==ARK.storm.root
    )].filter(m=>m.visible);
    for(const m of ARK.shore)m.visible=false;
    ARK.lift=Array.from(set).filter(m=>m&&m.parent===SQ.state.scene).map(m=>[m,m.position.y]);
  },
  animateReading(api,page,t,still){
    if(page.ref==='Genesis 7:16'&&ARK.doorSlammed){
      const settle=still?1:Math.min(1,t/2),f=settle*settle*(3-2*settle);
      // The household is already aboard. No one operates the closed door.
      for(const [i,m] of ARK.family.entries()){
        const face=m.position.x<0?1:-1;
        api.readingPose(m,{expression:f<.45?'wonder':'listen',turn:face*(.48-.21*f),
          headPitch:-.18+.34*f,lean:.09*f});
      }
      const view=SQ.state.readingShot;
      if(view){view[0]=1.37*f;view[1]=ARK.DECK+2.4-.38*f;view[3]=11-1.55*f;view[4]=.16+.26*f;view[5]=-.14*f;}
    }
    if(!ARK.lift)return;
    const storm=ARK.storm,shot=SQ.state.readingShot;
    const u=still?1:Math.min(1,t*.32),rise=5.9*u*u*(3-2*u);
    if(shot)shot[1]=ARK.DECK+2.4+rise;
    if(still&&storm.frozen)return;
    storm.frozen=still;
    const time=still?0:t;
    storm.paint(time,still);
    ARK.swell.position.y=9.78+rise;
    storm.root.position.y=ARK.swell.position.y;
    for(const [m,y] of ARK.lift)m.position.y=y+rise+.12*Math.sin(time*1.8);
  },
  readingShot(api,page){
    if(page.ref==='Genesis 7:16')return [0,ARK.DECK+2.4,ARK.Z+6,8,.16];
    if(page.scene==='shelter')return [0,ARK.DECK+2.4,ARK.Z,34,.41,-.34];
    return null;
  },
  quiz: [
    { q: 'Why did God send the flood?', ref: 'Genesis 6:5–7', options: ['To make a lake for boating', 'To judge the wickedness of mankind', 'Because Noah wanted rain'], answer: 1 },
    { q: 'How did the clean animals come into the ark?', ref: 'Genesis 7:2', options: ['By sevens', 'One at a time', 'By tens'], answer: 0 },
    { q: 'Who shut the door of the ark?', ref: 'Genesis 7:16', options: ['Noah', "Noah's sons", 'The LORD'], answer: 2 }
  ],

  // Optional: write your own tune! midi note numbers, 0 = rest (60 = middle C)
  music: {
    bpm: 108,
    notes: [67, 0, 72, 0, 76, 74, 72, 0, 69, 0, 72, 0, 67, 0, 0, 0,
            67, 0, 72, 0, 76, 77, 79, 0, 77, 76, 74, 0, 72, 0, 0, 0],
    bass: [48, 48, 53, 53, 48, 48, 43, 43, 48, 48, 53, 53, 55, 55, 48, 48]
  },

  /* ---------- ground shape: height at (x, z) ---------- */
  terrain(x, z) {
    let h = Math.min(9, Math.max(0, (15 - z) * 0.2));                    // trail climbs toward the ark
    if (z > 15) h += Math.sin(x * 0.35) * 0.25 + Math.cos(z * 0.3) * 0.25; // gentle meadow bumps
    h += Math.max(0, Math.abs(x) - 17) * 1.6;                            // hills on both sides
    const dz = Math.abs(z + 41);                                          // ravine centred at z = -41
    if (dz < 5) h -= 10 * Math.min(1, (5 - dz) / 0.6);
    const dp = Math.hypot(x - 13, z + 55);                               // pond
    if (dp < 4.5) h -= 2.5 * Math.min(1, (4.5 - dp) / 1.2);
    return h;
  },

  groundColor(x, z, h) {
    if (Math.abs(z + 41) < 5.3) return h < 4 ? 0x27272a : 0x57534e;   // ravine rock (dark at the bottom)
    if (Math.hypot(x - 13, z + 55) < 4.5) return 0x1e40af;  // pond bed
    if (Math.abs(x) > 18) return 0x4d7c3a;                   // side hills
    if (z > 15) return Math.abs(x) < 2.5 ? 0x9a8458 : 0x6fbf55; // meadow + path
    if (z > -8) return 0x3f7d3a;                             // forest floor
    if (z > -32) return Math.min(Math.abs(x - 4), Math.abs(x + 4)) < 1.4 ? 0x5e4329 : 0x7a5a35;   // muddy slope (the two log lanes are worn darker)
    if (Math.abs(x) < 2.2 && z > -70) return 0x9a8458;       // the trodden path to the ark
    if (z < -70 && Math.abs(x) < 16) return Math.sin(x * 1.3) * Math.cos(z * 1.1) > 0.3 ? 0xb39a6a : 0xa58c5e;   // the ark yard: wood chips and packed earth
    return Math.sin(x * 0.6) * Math.cos(z * 0.5) > 0.3 ? 0x86b453 : 0x8fbf5a;   // plateau
  },

  /* ---------- build everything once ---------- */
  build(api) {
    const T = api.THREE;
    const P = ARK.PLATEAU;

    // --- MEADOW ---
    [[-12, 40], [14, 41], [-16, 22], [17, 18], [-18, 34]].forEach(([x, z]) => api.tree(x, z, 1.1, 0x4f8f3a));
    api.stump(-4, 26, 0.8);
    api.stump(4, 22, 1.2);
    api.stump(-3, 18, 0.9);
    // stump tower -> fragment 1 (platforming)
    api.stump(12, 24, 1.0);
    api.stump(15, 27.5, 2.2);
    api.stump(12.5, 31, 3.4);
    api.stump(15.5, 34, 4.6);
    api.fragment({ x: 15.5, z: 34, y: api.terrain(15.5, 34) + 4.6 + 1.4 });
    api.leaves([[0, 34], [0, 31], [0, 28], [4, 22, api.terrain(4, 22) + 2.4], [-4, 26, api.terrain(-4, 26) + 2.0], [-3, 18, api.terrain(-3, 18) + 2.1],
      [12, 24, api.terrain(12, 24) + 2.2], [15, 27.5, api.terrain(15, 27.5) + 3.4], [12.5, 31, api.terrain(12.5, 31) + 4.6]]);
    for (let i = 0; i < 7; i++) {
      ARK.sheep.push(api.follower({ x: -9 + (i % 3) * 1.6, z: 34 + Math.floor(i / 3) * 1.6, kind: 'sheep', ...ARK_DELIVER }));
    }

    // --- FOREST ---
    [[-17, 13], [16, 12], [-15, 4], [17, 2], [-18, -4], [15, -6], [-9, 9], [10, 0], [-3, -1], [7, 13]]
      .forEach(([x, z], i) => api.tree(x, z, 1.0 + (i % 3) * 0.15));
    api.armor('sword', -14, 1);
    // bushes where rabbits hide (the forest one is wrapped in thorns)
    ARK.BUSHES.forEach(([x, z], i) => {
      const bush = new T.Group();
      for (let k = 0; k < 5; k++) { const b = new T.Mesh(new T.SphereGeometry(0.75, 8, 6), api.mat(0x3f7d2a)); b.position.set(Math.cos(k * 1.3) * 0.7, 0.55 + (k % 2) * 0.3, Math.sin(k * 1.3) * 0.5); bush.add(b); }
      bush.position.set(x, api.terrain(x, z), z); api.add(bush);
      const r = api.follower({ x, z: z + 0.3, kind: 'rabbit', ...ARK_DELIVER });
      r.state = 'parked'; r.mesh.visible = false; r.bush = [x, z]; r.thorns = i === 0;
      ARK.rabbits.push(r);
      if (i === 0) {
        const vines = new T.Group();
        for (let k = 0; k < 4; k++) {
          const c = new T.Mesh(new T.TorusGeometry(1.2 + (k % 2) * 0.2, 0.14, 6, 14), api.mat(0x365314));
          c.rotation.set(Math.PI / 2 + (k - 1.5) * 0.3, k * 0.8, 0); c.position.y = 0.3 + k * 0.25; vines.add(c);
        }
        for (let k = 0; k < 8; k++) {
          const sp = new T.Mesh(new T.ConeGeometry(0.1, 0.35, 5), api.mat(0x991b1b));
          const a = (k / 8) * Math.PI * 2;
          sp.position.set(Math.cos(a) * 1.3, 0.6 + (k % 2) * 0.3, Math.sin(a) * 1.3); vines.add(sp);
        }
        vines.position.set(x, api.terrain(x, z), z); api.add(vines);
        api.interact({
          x, z, r: 3, priority: 1, label: 'Cut thorns',
          can: (p) => (p.armor.sword ? true : 'Thorny vines! Something is rustling inside. Find the Sword of the Spirit 📖 to cut them.'),
          use(p) { vines.visible = false; r.thorns = false; this.remove(); api.sfx('build'); api.puff(x, api.terrain(x, z), z, 0x365314, 12); }
        });
      }
    });
    api.leaves([[-12, 9], [-9, 6], [12, 4], [8, -2], [0, 2], [0, -4], [-6, 0]]);

    // --- MUD SLOPE with rolling logs ---
    api.armor('breastplate', -7, -8);                 // stand firm: rolling logs can't knock you down
    api.camZone({ minX: -14, maxX: 14, minZ: -33, maxZ: -9, yaw: 0.6, height: 10.5, back: 14, focus: [0, api.terrain(0, -22), -22], pull: 0.3 });   // see the log lanes from the side
    [-4, 4].forEach((lx, i) => {                     // two log lanes; the bottom (z > -13.5), the sides and the top are calm
      const m = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 4, 12), api.mat(0x4a3525));
      m.rotation.z = Math.PI / 2; m.castShadow = true;
      api.add(m);
      ARK.logs.push({ mesh: m, x: lx, z: -32 - i * 7, speed: 6 + i, wait: i * 1.5 });
    });
    // little signs that show an animal's habit without reading anything
    const zzz = () => { const g = new T.Group(); const m = new T.MeshBasicMaterial({ color: 0xffffff });
      [[0, 0.3, 0.5, 0], [0, -0.3, 0.5, 0], [0, 0, 0.62, Math.PI / 4]].forEach(([x, y, w, r]) => { const b = new T.Mesh(new T.BoxGeometry(w, 0.1, 0.1), m); b.position.set(x, y, 0); b.rotation.z = r; g.add(b); });
      g.scale.setScalar(0.6); g.visible = false; api.add(g); return g; };
    const bang = () => { const g = new T.Group(); const m = new T.MeshBasicMaterial({ color: 0xef4444 });
      const bar = new T.Mesh(new T.BoxGeometry(0.14, 0.45, 0.14), m); bar.position.y = 0.2; g.add(bar);
      const dot = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 0.14), m); dot.position.y = -0.14; g.add(dot);
      g.visible = false; api.add(g); return g; };
    ARK.icons = { zzz, bang };
    // goats like it high: two rocky shelves, each with a step up
    ARK.SHELVES.forEach((sh, k) => {
      sh.top = api.terrain(sh.x, sh.z) + 2.0;
      api.box({ x: sh.x, z: sh.z, w: sh.w, d: sh.d, h: sh.top - api.terrain(sh.x, sh.z) + 0.3, y: api.terrain(sh.x, sh.z) - 0.3, color: 0x8a8f98 });
      const sz = sh.z + sh.d / 2 + 1.0;
      api.box({ x: sh.x, z: sz, w: 1.8, d: 1.8, h: sh.top - 1.0 - api.terrain(sh.x, sz) + 0.3, y: api.terrain(sh.x, sz) - 0.3, color: 0x8a8f98 });
      const n = k === 0 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const g = api.follower({ x: sh.x - 1.5 + i * 1.0, z: sh.z - 0.6 + (i % 2) * 1.2, kind: 'goat', ...ARK_DELIVER });
        g.shelf = sh; ARK.goats.push(g);
        g.callable = (p) => (Math.abs(p.pos.x - sh.x) < sh.w / 2 + 0.6 && Math.abs(p.pos.z - sh.z) < sh.d / 2 + 0.6 && p.pos.y > sh.top - 0.5
          ? true : 'The goats like it up high! Climb onto their rock (step up at the front), then call them.');
      }
      // a golden calling spot on top of the rock
      sh.spot = new T.Mesh(new T.RingGeometry(0.7, 0.95, 24), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.8, side: T.DoubleSide }));
      sh.spot.rotation.x = -Math.PI / 2; sh.spot.position.set(sh.x + 1.2, sh.top + 0.06, sh.z + 1.2); api.add(sh.spot);
    });
    api.leaves([[-4, -12], [4, -16], [-4, -20], [4, -24], [0, -28]]);

    // --- RAVINE + Builder's bridge ---
    const stream = new T.Mesh(new T.PlaneGeometry(60, 6), new T.MeshLambertMaterial({ color: 0x1d4ed8 }));
    stream.rotation.x = -Math.PI / 2; stream.position.set(0, -0.6, -41);
    api.add(stream);
    const bridge = api.box({ x: 0, z: -41, w: 6, h: 0.4, d: 11.5, y: P - 0.4, color: 0x69402b, tex:'wood', hidden: true });
    const trestle=buildTrestle(api);
    api.hazard({ x: 0, z: -41, w: 50, d: 10 }, { maxY: P - 2, msg: 'Down the ravine! A teammate can float down to pop the bubble.' });
    const stakes = new T.Group();
    [-3, 3].forEach((x) => {
      const post = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 1.6, 6), api.mat(0x5c3d22));
      post.position.set(x, 0.8, 0); stakes.add(post);
    });
    const planksPile = new T.Mesh(new T.BoxGeometry(2, 0.6, 1.2), api.mat(0xa47442));
    planksPile.position.set(5, 0.3, 0); stakes.add(planksPile);
    stakes.position.set(0, P, -34.5);
    api.add(stakes);
    // rope posts along the near rim so kids can see the edge
    for (let x = -17; x <= 17; x += 2.5) {
      if (Math.abs(x) < 4) continue;
      const post = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.0, 6), api.mat(0x5c3d22));
      post.position.set(x, P + 0.5, -35.4); api.add(post);
    }
    [-1, 1].forEach((s) => {
      const rope = new T.Mesh(new T.BoxGeometry(13.5, 0.06, 0.06), api.mat(0xd6b07a));
      rope.position.set(s * 10.5, P + 0.85, -35.4); api.add(rope);
    });
    // Only a sheep that has already joined the flock and bolted from a log
    // can hear this bell. It still has to walk up the slope and cross the bridge.
    const perch=ARK.perch=new T.Group();
    perch.position.set(5,P,-32);api.add(perch);perch.visible=false;
    const beam=new T.Mesh(new T.CylinderGeometry(.09,.12,2.75,7),api.texMat(0x774329,'wood'));
    beam.position.set(.75,1.35,0);perch.add(beam);
    const arm=new T.Mesh(new T.BoxGeometry(1.32,.14,.15),beam.material);
    arm.position.set(.3,2.6,0);perch.add(arm);
    const bell=new T.Mesh(new T.CylinderGeometry(.16,.38,.54,12),api.mat(0xffb128));
    bell.position.set(0,2.22,0);perch.add(bell);
    const clapper=new T.Mesh(new T.SphereGeometry(.125,8,6),api.mat(0x955122));
    clapper.position.set(0,1.91,0);perch.add(clapper);
    const mark=new T.Mesh(new T.RingGeometry(1.33,1.49,24),api.mat(0xffd054));
    mark.rotation.x=-Math.PI/2;mark.position.y=.05;perch.add(mark);
    const stray=f=>f.scattered&&f.state==='idle';
    api.interact({x:5,z:-32,y:P,r:2.92,priority:6,label:'Ring for the lost sheep',
      available:()=>ARK.sheep.some(stray),
      can:p=>p.role.id==='shepherd'||'Switch to Shepherd to ring for the flock.',
      use(p){
        if(p.role.id!=='shepherd'||!ARK.sheep.some(stray))return;
        for(const f of ARK.sheep.filter(stray)){
          f.state='follow';f.leader=p;f.joyT=api.time;f.calm=7;f.scattered=false;f.scaredT=0;
        }
        api.puff(5,P+2,-32,0xffd255,9);api.bell(4);api.bell(2,.3);api.sfx('bleat');
        api.toast('Here they come! Lead them over the bridge.',2300);
      }});
    ARK.stakes = api.interact({
      x: 0, z: -34.5, r: 4, label: 'Build bridge',
      can(p) {
        if (p.role.strong) return true;
        if (api.near(0, -34.5, 4.5).length >= 2) return true;
        if(p.device==='kb2')return 'Bring a friend or a Builder to the posts.';
        return 'Bring a friend here or switch to Builder '+(p.device==='kb1'?'with Tab.':p.device?.startsWith('gp')?'with a bumper.':'with the character button.');
      },
      use(p) {
        ARK.bridgeBuilt = true;
        bridge.show(true);trestle.visible=true;
        api.narrate('God told Noah to bring his whole family into the ark. The animals came to Noah in pairs.', 'Genesis 7:1, 8–9');
        if(!api.taskCount('sheep')&&!api.taskCount('goats')&&!api.taskCount('pairs')){
          api.checkpoint({x:-4.4,y:P,z:-33.6,label:'Ravine bridge'});
        }
        stakes.remove(planksPile);
        this.remove();
        api.sfx('build');
        api.puff(0, P, -38, 0xa47442, 16);
        api.near(0, -34.5, 4.5).forEach((q) => api.servant(q, 5, 'for building the bridge!'));
        // (the planks and the puff show it)
      }
    });

    // --- PLATEAU ---
    [[-17, -50], [16, -48], [-16, -66], [17, -68]].forEach(([x, z]) => api.tree(x, z, 1.2, 0x4f8f3a));
    api.rock(-6, -48, 1.0);
    api.rock(5, -62, 0.9);
    // pond + fisherman fragment
    const pond = new T.Mesh(new T.CircleGeometry(4.3, 28), new T.MeshLambertMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.8 }));
    pond.rotation.x = -Math.PI / 2; pond.position.set(13, P - 0.6, -55);
    api.add(pond);
    api.hazard({ x: 13, z: -55, r: 3.6 }, { except: (p) => p.role.id === 'fisherman', msg: 'Splash! Only the Fisherman can wade in the pond.' });
    api.fragment({ x: 13, z: -55, y: P + 0.6, net: true });
    api.follower({ x: -11, z: -56, kind: 'lion', ...ARK_DELIVER });
    api.follower({ x: -9.5, z: -57, kind: 'lion', ...ARK_DELIVER });
    ARK.bears.push(api.follower({ x: 7, z: -49, kind: 'bear', ...ARK_DELIVER }));
    ARK.bears.push(api.follower({ x: 9, z: -48, kind: 'bear', ...ARK_DELIVER }));
    // --- Golden Scroll challenge course (up past the ark deck): blocks, crumbling platforms, a spring ---
    api.course([
      { x: -14.6, z: -50, top: 10, kind: 'block' },
      { x: -13.4, z: -53.4, top: 11, kind: 'float' },
      { x: -14.6, z: -56.8, top: 11.9, kind: 'crumble' },
      { x: -13.4, z: -60.2, top: 12.7, kind: 'crumble' },
      { x: -14.6, z: -63.6, top: 12.9, kind: 'float' },
      { x: -13.4, z: -67, top: 13.2, kind: 'spring' },
      { x: -14.6, z: -70.4, top: 17.4, kind: 'float' },
      { x: -13.4, z: -73.8, top: 18, kind: 'crumble' },
      { x: -14.6, z: -77.2, top: 18.6, kind: 'float' }
    ]);

    api.leaves([[0, -50], [-4, -54], [4, -58], [0, -62], [-13, -60]]);

    // --- THE ARK ---
    const start=SQ.state.scene.children.length;
    buildArk(api);
    ARK.timbers=SQ.state.scene.children.slice(start).filter(m=>m.position.z<-75);
    api.camZone({ minX: -6, maxX: 6, minZ: -40, maxZ: -31, yaw: 0, height: 13, back: 13, focus: [0, ARK.PLATEAU, -47], pull: 0.4 });   // across the ravine: see the far side
  },

  playHint(){return ARK.paradeHint;},
  /* ---------- runs every frame ---------- */
  update(api, dt) {
    const P = ARK.PLATEAU;
    const team=api.activePlayers();
    const flock=ARK.sheep.filter(f=>f.state==='follow');
    ARK.paradeHint='';
    if(flock.length&&team.some(p=>p.pos.z<-10&&p.pos.z>-32)){
      ARK.paradeHint=ARK.calmUntil>api.time
        ?'Sheep calm · '+Math.ceil(ARK.calmUntil-api.time)+'s'
        :'Jump over a log to keep sheep calm, or take the side path.';
    }
    // rolling logs on the slope (roll toward +z, downhill)
    ARK.logs.forEach((L) => {
      if (L.wait > 0) { L.wait -= dt; L.mesh.visible = false; return; }
      L.mesh.visible = true;
      L.z += L.speed * dt;
      if (L.z > -13.5) { L.z = -32; L.cleared=false; L.wait = 1 + Math.random() * 2; }   // stop before the wood cart at z -9
      const y = api.terrain(L.x, L.z) + 0.5;
      L.mesh.position.set(L.x, y, L.z);
      L.mesh.rotation.x += L.speed * dt * 2;
      team.forEach((p) => {
        // A single clean jump by any player protects the entire parade.
        if(flock.length&&!L.cleared&&!p.onGround&&Math.abs(p.pos.x-L.x)<2.2&&
           Math.abs(p.pos.z-L.z)<.45&&p.pos.y-y>=.6){
          L.cleared=true;
          ARK.calmUntil=api.time+5;
          for(const f of flock)f.calm=Math.max(f.calm||0,5);
          api.puff(p.pos.x,p.pos.y,p.pos.z,0xffdf88,5);
          api.bell(1);
        }
        if (Math.abs(p.pos.x - L.x) < 2.2 && Math.abs(p.pos.z - L.z) < 0.8 && p.pos.y - y < 0.6) {
          api.hit(p, p.pos.x, L.z - 1, 'bump', ARK.logTold ? '' : 'Bowled over by a log! Jump over them, or cross at the top or bottom of the slope.');   // (said once)
          ARK.logTold = true;
        }
      });
    });
    // flood: stays low until the finale, then rises over the valley
    if (ARK.floodStart !== null) {
      const t = api.time - ARK.floodStart;
      api.water(Math.min(P - 2.5, -3 + t * 0.6));
    } else {
      const prog = (api.taskCount('sheep') + api.taskCount('goats') + api.taskCount('pairs')) / 20;
      api.water(-3 + prog * 2.4);
    }
    ARK.gangway.update(api.time);
    if(ARK.hatch)ARK.hatch(dt);
    LEVEL._habits(api, dt);
    LEVEL._poses(api, dt);
    ARK.relay?.tick(team,dt);
  },

  // made-up animal habits (gameplay only, not part of the Bible account)
  _habits(api, dt) {
    const once = (key, msg) => { if (!ARK['told_' + key]) { ARK['told_' + key] = true; api.toast(msg, 4000); } };
    // sheep: a rolling log scares them off
    ARK.sheep.forEach((f) => {
      if (f.calm > 0) f.calm -= dt;
      if (f.state === 'follow' && f._prev !== 'follow') f.calm = Math.max(f.calm || 0, 3);   // a moment to catch up after being called
      f._prev = f.state;
      if (f.state !== 'follow' || f.calm > 0) return;
      for (const L of ARK.logs) {
        if (!L.mesh.visible || L.z < -26) continue;               // the top of the slope (z < -27), by the bridge, stays calm
        if (f.leader && Math.hypot(f.leader.pos.x - f.pos.x, f.leader.pos.z - f.pos.z) < 3) continue;   // sheep close to their shepherd stay calm
        if (f.leader && Math.abs(f.leader.pos.x - L.x) > 3.2) continue;   // the family walks beside the lane, not in it: the tail of the parade stays calm too
        if (Math.abs(f.pos.x - L.x) < 2.4 && Math.abs(f.pos.z - L.z) < 1.2) {
          f.state = 'idle'; f.leader = null; f.home.copy(f.pos); f.home.x += f.pos.x < L.x ? -2.5 : 2.5; f.calm = 4;
          f.scattered=true;f.scaredT = 2.5;   // calm for a moment after being called back
          api.puff(f.pos.x, f.pos.y, f.pos.z, 0xffffff, 6); api.sfx('bleat');
          once('sheep', '🐑 Logs scattered the flock! Call nearby or ring the gold bell above the slope.');
          break;
        }
      }
    });
    ARK.sheep.forEach((f) => {
      if(f.state!=='idle')f.scattered=false;
      if (!f.bang) f.bang = ARK.icons.bang();
      if (f.scaredT > 0) f.scaredT -= dt;
      f.bang.visible = f.scaredT > 0 && f.state === 'idle';
      if (f.bang.visible) f.bang.position.set(f.pos.x, f.pos.y + 1.6 + Math.abs(Math.sin(api.time * 8)) * 0.15, f.pos.z);
    });
    ARK.perch.visible=ARK.sheep.some(f=>f.scattered&&f.state==='idle');
    ARK.SHELVES.forEach((sh) => { sh.spot.visible = ARK.goats.some((g) => g.shelf === sh && g.state === 'idle'); sh.spot.material.opacity = 0.55 + Math.sin(api.time * 4) * 0.3; });
    // goats: they only come if you climb up onto their rock to call them; they stay on it otherwise
    ARK.goats.forEach((f) => {
      const sh = f.shelf;
      const onShelf = (q) => q && Math.abs(q.pos.x - sh.x) < sh.w / 2 + 0.6 && Math.abs(q.pos.z - sh.z) < sh.d / 2 + 0.6 && q.pos.y > sh.top - 0.5;
      if (f.state === 'follow' && f._prev === 'idle' && !onShelf(f.leader)) {
        f.state = 'idle'; f.leader = null;
        once('goats', '🐐 The goats like it up high! Climb onto their rock, then call them.');
      }
      if (f.state === 'idle') {
        f.pos.x = Math.max(sh.x - sh.w / 2 + 0.5, Math.min(sh.x + sh.w / 2 - 0.5, f.pos.x));
        f.pos.z = Math.max(sh.z - sh.d / 2 + 0.5, Math.min(sh.z + sh.d / 2 - 0.5, f.pos.z));
        f.pos.y = sh.top; f.home.set(sh.x, sh.top, sh.z);
        f.mesh.position.copy(f.pos);
      }
      f._prev = f.state;
    });
    // rabbits: hiding in bushes until someone comes close (the thorny one needs the Sword first)
    ARK.rabbits.forEach((f) => {
      if (f.state !== 'parked' || f.mesh.visible || f.thorns) return;
      if (api.near(f.bush[0], f.bush[1], 3).length) {
        f.state = 'idle'; f.mesh.visible = true; f.home.copy(f.pos);
        api.puff(f.pos.x, f.pos.y + 0.5, f.pos.z, 0x3f7d2a, 8);
        api.sfx('pop');                                                   // (the puff and the pop say it)
      }
    });
    const helpers=api.activePlayers();
    // bears: slow and sleepy, they sit down for a rest if you walk too far ahead
    ARK.bears.forEach((f) => {
      if (f.state === 'follow' && f._lp) {
        const dx = f.pos.x - f._lp.x, dz = f.pos.z - f._lp.z, d = Math.hypot(dx, dz), max = 7 * dt;
        if (d > max) { f.pos.x = f._lp.x + dx / d * max; f.pos.z = f._lp.z + dz / d * max; f.pos.y = api.groundAt(f.pos.x, f.pos.z); f.mesh.position.set(f.pos.x, f.pos.y, f.pos.z); }
        const L = f.leader;
        const nearArk = Math.hypot(f.pos.x, f.pos.z + 70) < 14;              // almost home: they keep going
        const gap=L?Math.hypot(L.pos.x-f.pos.x,L.pos.z-f.pos.z):0;
        if(!nearArk&&gap>9&&!f.relay){
          const alongside=helpers.some(p=>p!==L&&p.onGround&&Math.abs(p.pos.y-f.pos.y)<2&&
            Math.hypot(p.pos.x-f.pos.x,p.pos.z-f.pos.z)<4);
          if(alongside)f.escortUntil=api.time+2;
          if(!ARK.paradeHint)ARK.paradeHint=f.escortUntil>api.time?'A friend is keeping the bear awake!':
            helpers.length>1?'Walk beside the bear to keep it awake.':'Slow down so the bear can keep up.';
        }
        if (!nearArk && gap>14 && !f.relay && !(f.escortUntil>api.time)) {
          f.state = 'idle'; f.leader = null; f.home.copy(f.pos); f.sat = true;
          once('bears', '🐻 The sleepy bear sat down for a rest. Go back, call it, and walk a little slower.');
        }
      }
      f._lp = { x: f.pos.x, z: f.pos.z };
      if (!f.zzz) f.zzz = ARK.icons.zzz();
      f.zzz.visible = f.state === 'idle' && f.sat;                      // resting: a floating Z until called again
      if (f.state === 'follow') f.sat = false;
      if (f.zzz.visible) f.zzz.position.set(f.pos.x + 0.3, f.pos.y + 1.9 + Math.sin(api.time * 2) * 0.15, f.pos.z);
    });
    // animals resting or wandering stay off the steep side hills
    api.followers().forEach((f) => { if (f.state === 'idle' && Math.abs(f.pos.x) > 15.5) { f.pos.x = Math.sign(f.pos.x) * 15.5; f.home.x = Math.sign(f.home.x) * Math.min(Math.abs(f.home.x), 14); } });
    // a big parade gets a cheer
    const n = api.followers().filter((f) => f.state === 'follow').length;
    if (n >= 8) if (!ARK.paradeCheer) { ARK.paradeCheer = true; api.sfx('cheer'); }   // (a cheer, no pop-up)
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  _dress(api) {
    const T = api.THREE, P = ARK.PLATEAU, D = ARK.DECK, Z = ARK.Z, g = new T.Group();
    const pitch = api.texMat(0x3b2817, 'wood'), plank = api.texMat(0x7d5430, 'wood'), light = api.texMat(0xb08250, 'wood'), roofMat = api.texMat(0x6b4a2c, 'wood');
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    const B = (w, h, d, mat, x, y, z) => M(new T.BoxGeometry(w, h, d), mat, x, y, z);
    ARK.hull.mesh.material = pitch;                                   // "pitch it within and without with pitch" (Genesis 6:14)
    // Paired frames, pegged rails and staggered lap planks flank the open door.
    for(const sign of [-1,1]){
      for(let i=0;i<8;i++){
        const x=sign*(2.54+i*1.69);
        B(.22,D-P+1.27,.24,light,x,(D+P+1.27)/2,Z+6.45);
        for(const height of [P+.45,D+.88])B(.10,.10,.09,pitch,x,height,Z+6.61);
      }
      for(let j=0;j<6;j++){
        const h=(D-P+1.18)/6;
        B(12.55,h*.945,.09,j%3===1?roofMat:plank,sign*8.52,P+h*(j+.5),Z+6.37);
      }
      B(12.84,.18,.4,light,sign*8.64,D+1.27,Z+6.35);
    }
    ARK.rails.forEach((r) => { r.mesh.material = light; });
    ARK.stairs.forEach((s) => { s.mesh.material = plank; });
    // hull sides: a long boat shape, rising to a raised bow and stern, with a gap for the door
    const side = (x0, x1) => {
      const sh = new T.Shape(), top = D + 1.25, bow = (x) => Math.max(0, Math.abs(x) - 11.5) / 3.7;
      const xs = []; for (let x = x0; x <= x1 + 1e-6; x += (x1 - x0) / 24) xs.push(x);
      sh.moveTo(x0, P - 0.25);
      xs.forEach((x) => sh.lineTo(x, top + bow(x) * bow(x) * 2.4));
      sh.lineTo(x1, P - 0.25); sh.lineTo(x0, P - 0.25);
      return new T.ExtrudeGeometry(sh, { depth: 0.28, bevelEnabled: false });
    };
    [[-15.2, -2.2], [2.2, 15.2]].forEach(([a, b]) => M(side(a, b), pitch, 0, 0, Z + 6.05));
    M(side(-15.2, 15.2), pitch, 0, 0, -92.4);
    [-1, 1].forEach((sd) => {                                          // bow and stern, closing the ends
      B(0.3, D + 1.25 - P + 0.25, 16.7, pitch, sd * 14.45, (P - 0.25 + D + 1.25) / 2, -84.05);
      const post = B(0.5, 4.2, 0.5, pitch, sd * 15.0, D + 1.6, Z + 6.2); post.rotation.z = -sd * 0.35;
      const post2 = B(0.5, 4.2, 0.5, pitch, sd * 15.0, D + 1.6, -92.3); post2.rotation.z = -sd * 0.35;
    });
    for (let k = 0; k < 3; k++) [[-15.2, -2.2], [2.2, 15.2]].forEach(([a, b]) => B(b - a - 0.4, 0.07, 0.06, plank, (a + b) / 2, P + 0.7 + k * 0.8, Z + 6.37));   // plank seams
    B(30.6, 0.18, 0.4, light, 0, D + 1.32, -92.25);
    // the house on the ark: walls, little windows under the roof (Genesis 6:16), a pitched roof
    B(25, 7.1, 4.2, plank, 0, D + 3.55, -89.85);
    // A ventilated clerestory with paired braces below the eaves.
    for(let i=0;i<12;i++){
      const x=-12.1+i*2.2;
      B(.21,6.96,.23,roofMat,x,D+3.5,-87.62);
      if(i<11){
        const brace=B(.145,2.96,.22,light,x+1.1,D+4.59,-87.58);
        brace.rotation.z=i%2?.75:-.75;
      }
    }
    for(const level of [1.18,3.46,5.74,6.99])B(25.18,.16,.29,light,0,D+level,-87.54);
    ARK.windows=[];
    for (let x = -11; x <= 11; x += 2.2) ARK.windows.push(B(1.1, 0.5, 0.06, new T.MeshLambertMaterial({ color: 0x1c140c }), x, D + 6.5, -87.4));
    [-1, 1].forEach((sd) => { const r = B(26.4, 0.28, 3.4, roofMat, 0, D + 7.95, -89.85 + sd * 1.45); r.rotation.x = sd * 0.42; });
    B(26.4, 0.3, 0.35, light, 0, D + 8.65, -89.85);
    const yardStart=g.children.length;
    // gopher wood, a pot of pitch and tools in the yard (low, beside the path)
    [[15.6, -74.2], [-15.8, -77.2]].forEach(([x, z]) => { for (let i = 0; i < 6; i++) { const l = M(new T.CylinderGeometry(0.22, 0.22, 3, 8), api.texMat(0x8a6338, 'bark'), x + (i % 3) * 0.46 - 0.46, P + 0.22 + Math.floor(i / 3) * 0.4, z); l.rotation.x = Math.PI / 2; } });
    M(new T.CylinderGeometry(0.45, 0.38, 0.6, 12), api.texMat(0x2b211a, 'clay'), 14.6, P + 0.3, -71.2);
    M(new T.CylinderGeometry(0.38, 0.38, 0.05, 12), new T.MeshLambertMaterial({ color: 0x0d0a08 }), 14.6, P + 0.6, -71.2);
    ARK.yard=g.children.slice(yardStart);
    ARK.upper=g;api.scenery(g);

    // Noah's household: eight people went into the ark (Genesis 7:13; 1 Peter 3:20)
    const look = [[0x8a6d4a, 0xf5f0e6, { beard: true, age: 'elder', staff: true }], [0x9b5c4a, 0xe9d8b4, { age: 'elder' }],
      [0x4b6b8a, 0xe7dcc4, { beard: true }], [0x7a5b8f, 0xd9c49a, {}], [0x6b7f45, 0xe2d2a9, { beard: true }], [0xa0624a, 0xcdb48a, {}], [0x8a5a3a, 0xf0e2c2, { beard: true }], [0x4f7a76, 0xe6d6b0, {}]];
    const spots = [[5.4, P, -72.4, -0.6], [-5.4, P, -72.6, 0.6], [12.6, D, -78.4, -0.3], [12.4, D, -80.8, -0.2], [12.6, D, -83.2, -0.4], [-12.8, D, -78.4, 0.3], [-12.6, D, -80.8, 0.2], [12.4, D, -85.6, -0.5]];
    ARK.family = look.map(([robe, scarf, o], i) => {
      const m = api.storyPerson(robe, scarf, 1, o), [x, y, z, r] = spots[i];
      m.position.set(x, y, z); m.rotation.y = r; api.add(m); return m;
    });
    ARK.boarding=0;
    ARK.noah = ARK.family[0];
    ARK.noahTalk = api.conversation({
      person: ARK.noah, speaker: 'Noah', label: 'Talk with Noah',
      clue(api) {
        const waiting=api.followers().filter(f=>f.state==='idle'&&f.mesh.visible);
        const at=f=>[f.pos.x,f.pos.y+1.2,f.pos.z];
        const stray=waiting.find(f=>f.wasFollowing);
        if(stray)return {text:stray.kind==='bear'?'The bear sat down. Call it again and walk slowly.':'Look for the light. Call the animal waiting underneath.',at:at(stray)};
        if(ARK.gangway?.canRing?.())return {text:'Ring the brass bell by the steps to bring in your parade.',at:[3.65,P+2,-67.7]};
        const sheep=waiting.find(f=>f.kind==='sheep'),goat=waiting.find(f=>f.kind==='goat');
        if(sheep)return {text:'Call the sheep. Walk beside the rolling logs.',at:at(sheep)};
        if(goat)return {text:'Climb onto the rock with the goats. Call from the gold circle.',at:at(goat)};
        if(!ARK.bridgeBuilt)return {text:'Build the bridge with the Builder or two friends.',at:[0,P+1,-34.5]};
        const big=waiting.find(f=>f.kind==='lion'||f.kind==='bear');
        if(big)return {text:'Call the lions and bears on the hilltop. Walk slowly for the bears.',at:at(big)};
        const rabbit=waiting.find(f=>f.kind==='rabbit');
        if(rabbit)return {text:'A rabbit hopped out! Go close and call it.',at:at(rabbit)};
        const hidden=ARK.rabbits.find(f=>f.state==='parked'&&!f.mesh.visible);
        if(hidden){
          const [x,z]=hidden.bush;
          return {text:hidden.thorns?'Find the Sword of the Spirit. Cut the thorns to free the rabbit.':'Look in the rustling bush for a rabbit.',at:[x,api.terrain(x,z)+1,z]};
        }
        if(api.followers().some(f=>f.state==='follow'))return {text:'Lead your parade into the gold circle by the steps.',at:[0,P+1,-70]};
        return { text: 'Everyone is here. Come up onto the deck!', at: [0, D + 1, -80] };
      }
    });
  },

  _poses(api, dt) {
    // The two guides take the stairs with the last animals in either version.
    const ready=api.taskDone('sheep')&&api.taskDone('goats')&&api.taskDone('pairs');
    if(ready&&!ARK.boarding)api.narrate('Noah, his wife, his sons and their wives went into the ark. Eight people were aboard.', 'Genesis 7:13 • 1 Peter 3:20');
    if(ready)ARK.boarding=Math.min(1,ARK.boarding+dt/2.6);
    (ARK.family || []).forEach((m,i)=>{
      const walking=i<2&&ready&&ARK.boarding<1;
      if(i<2&&ready){
        const t=ARK.boarding,side=i?-1:1;
        const x=t<.27?5.4-3.85*t/.27:t<.77?1.55:1.55+2.95*(t-.77)/.23;
        const z=-72.4-Math.max(0,t-.27)*5.6/.73;
        m.position.set(side*x,ARK.PLATEAU+Math.min(2,(-z-72.4)/2.05),z);
        m.rotation.y=walking?Math.atan2(side*(t<.27?-2:t<.77?0:1.8),-1):-side*.6;
      }
      api.posePerson(m,{dt,stride:walking ? .8 : 0,expression:ARK.floodStart!==null?'wonder':'calm',cheer:ARK.paradeCheer&&i>1&&api.time%9<1.5});
    });
  },

  /* ---------- golden arrow: where should the kids go next? ---------- */
  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const c = ps.reduce((a, p) => [a[0] + p.pos.x / ps.length, a[1] + p.pos.z / ps.length], [0, 0]);
    const nearest = (list) => list.sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1]))[0];
    const following = api.followers().some((f) => f.state === 'follow');
    const behind = nearest(api.followers().filter((f) => f.state === 'idle' && f.wasFollowing && f.mesh.visible).map((f) => ({ x: f.pos.x, z: f.pos.z, y: f.pos.y })));
    if (behind) return [behind.x, behind.y + 1.5, behind.z];        // someone was left behind: go back for them first
    const groupZ = c[1];
    if (!ARK.bridgeBuilt && (following || groupZ < -10)) return [0, ARK.PLATEAU + 1, -34.5];
    if (following) return [0, ARK.PLATEAU + 1, -70];
    const idle = api.followers().filter((f) => f.state === 'idle').map((f) => ({ x: f.pos.x, z: f.pos.z, y: f.pos.y }))
      .concat(ARK.rabbits.filter((r) => r.state === 'parked' && !r.mesh.visible).map((r) => ({ x: r.bush[0], z: r.bush[1], y: api.terrain(r.bush[0], r.bush[1]) + 1 })));
    const t = nearest(idle);
    return t ? [t.x, t.y + 1, t.z] : null;
  },

  onCallText(kind, n) {                                                 // said once each; after that the hop and the bleat say it
    const k = kind === 'sheep' || kind === 'goat' ? 'sevens' : 'two';
    if (ARK['said_' + k]) return '';
    ARK['said_' + k] = true;
    return k === 'sevens' ? '🐑 They join the parade! Clean animals came by sevens.' : '🐾 They join the parade, two by two!';
  },

  /* ---------- the ending: rain, everyone on deck, God shuts the door ---------- */
  finale: {
    message: '🌧️ The rain begins! Everyone get onto the ark deck!',
    beacon: [0, 11, -80],
    onStart(api) {
      api.rain(true);api.sfx('thunder');
      ARK.floodStart = api.time;                                        // (the rain and the rising water tell it: no card here)
    },
    inZone(p) {
      return Math.abs(p.pos.x) < 13.5 && p.pos.z < -76 && p.pos.z > -88 && p.pos.y > ARK.DECK - 0.5;
    },
    onUpdate(api, t) {
      // Let the last pair clear the stairs before the outer door starts to swing.
      if(ARK.boarding<1||ARK.gangway.animals.some(f=>f.state==='delivered'&&f.pos.z>-77.4)){
        ARK.boardWait=t;return false;
      }
      t-=ARK.boardWait||0;
      // the door swings shut by itself
      const k = Math.min(1, t / 2.5);
      ARK.door.rotation.x = (Math.PI / 2 - 0.25) * (1 - k);
      if (t > 2.5 && !ARK.doorSlammed) {
        ARK.doorSlammed = true;
        api.sfx('door');
        api.verse('God shut the door', 'And they that went in, went in male and female of all flesh, as God had commanded him: and the LORD shut him in.', 'Genesis 7:16');
      }
      if (t > 3.5 && !ARK.doorCard) {
        ARK.doorCard = true;
        api.story([
          { scene:'shelter', art: '🚪', title: 'One door', text: 'The flood was God\'s judgment on sin. The people and land animals outside the ark died; Noah and those with him in the ark survived (Genesis 7:21–23). God Himself shut the door. Jesus said He is the door through whom we are saved.' },
          { art: '✝️', text: 'I am the door: by me if any man enter in, he shall be saved, and shall go in and out, and find pasture.', ref: 'John 10:9' }
        ], () => { ARK.endT = t; });
      }
      return ARK.endT !== undefined && t > ARK.endT + 2;
    }
  }
};

// delivery settings shared by every animal
const ARK_DELIVER = {
  deliverTo: { x: 0, z: -70, r: 4.5 },
  guidePair(x,z,side,row){
    const p=this.pos,l=this.leader.pos;
    if(this.relay&&p.z<-46.9)return [this.lane,-70];
    // Row ten trails by 14.4 m, beyond the bears’ 14 m rest limit.
    // Walk beside the shepherd on the plateau, clear of the two center files.
    if(!this.invited&&!(Math.abs(l.x)<3&&l.z<=-69)&&this.kind==='bear'&&p.z<-46.9&&l.z<-47){
      const flank=side<0?-2.45:2.45;
      return [Math.max(-14,Math.min(14,l.x+flank)),Math.min(-47.5,l.z+2.1)];
    }
    // Keep both files on the planks even when the leader turns on the opposite bank.
    if(!ARK.bridgeBuilt){
      if(p.z>=-36&&z<-35)return [x,-35];
      if(p.z<=-46&&z>-47)return [x,-47];
    }else{
      const crossing=p.z>=-46.9&&p.z<=-35.1;
      const forward=p.z>-35.1&&l.z<-36&&(z<-35.1||l.z<-47);
      const back=p.z<-46.9&&l.z>-46&&(z>-46.9||l.z>-35);
      // A long tail waits on this bank instead of trying to cross back when
      // the leader walks sideways toward the next pair.
      if(p.z<-46.9&&l.z<-47&&z>-47)return [side*(1.2+1.46*(row%4)),-47.5-1.47*Math.floor(row/4)];
      if(p.z>-35.1&&l.z>-35&&z<-35)return [side*(1.2+1.46*(row%4)),-34.5+1.47*Math.floor(row/4)];
      if(forward||back){
        if(Math.abs(p.x)>1.8)return [side,forward?-34.7:-47.3];
        return [side,forward?-35.6:-46.4];
      }
      if(crossing){
        if(l.z<-47)return [side,-47.4];
        if(l.z>-35)return [side,-34.6];
        return [side,Math.max(-46.6,Math.min(-35.4,z))];
      }
    }
    // Turning at the stairs shouldn't swing the tail back out of the entrance.
    if(this.invited||p.z<-48&&Math.abs(l.x)<3&&l.z<=-69&&l.z>=-88){
      this.invited=true;return [this.lane,-70];
    }
    return [x,z];
  },
  board(dt){
    // A scene may begin with the delivery already credited. Settle it directly
    // without scoring a second time or playing the whole boarding animation.
    if(!this.arrival){
      this.pos.set(this.berth[0],ARK.DECK,this.berth[1]);
      this.mesh.position.copy(this.pos);this.state='parked';return;
    }
    const a=this.arrival,phase=a.leg;
    const [x,z]=a.path[phase],p=this.pos;
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    const advance=Math.min(d,dt*8.4);
    if(d>.001){
      p.x+=dx*advance/d;p.z+=dz*advance/d;
      this.mesh.rotation.y=Math.atan2(dx,dz);
    }
    a.walk+=advance;
    // Match the stair treads, including the last half-step onto the deck.
    p.y=ARK.PLATEAU+Math.max(0,Math.min(2,(-p.z-72.15)/2.05));
    if(d<=advance+.001&&++a.leg===a.path.length){
      this.state='parked';p.set(x,ARK.DECK,z);
      this.mesh.rotation.y=-Math.sign(x)*.38;
    }
    const hop=this.state==='parked'||SQ.state.gentleMotion?0:.105*Math.abs(Math.sin(a.walk*2.8));
    this.mesh.position.set(p.x,p.y+hop,p.z);
  },
  onDeliver(p, f) {
    const [x,z]=f.berth;
    f.arrival={at:SQ.api.time,leg:0,walk:0,path:[[f.lane,-71.7],[f.lane,-77.5],[f.lane,z],[x,z]]};
    f.mesh.scale.setScalar(1);
    ARK.gangway.light(f);
    const task = f.kind === 'sheep' ? 'sheep' : f.kind === 'goat' ? 'goats' : 'pairs';
    SQ.api.task(task);
    SQ.api.servant(p, 3);
    SQ.api.puff(f.pos.x, f.pos.y + 1, f.pos.z, 0xfde047, 6);                 // safe aboard: a sparkle (the count is on the board)
  }
};

// Keep a single smooth walking surface beneath the lashed cross timbers.
function buildTrestle(api){
  const T=api.THREE,g=new T.Group();
  g.position.set(0,ARK.PLATEAU,-41);
  const boards=[0xb07b45,0xb9814c,0xa36c3e].map(c=>api.texMat(c,'wood'));
  const post=api.texMat(0x62402a,'bark'),rope=api.mat(0xe4bc7a),band=api.mat(0x215853);
  function piece(geo,mat,x,y,z){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;
  }
  for(let k=0;k<14;k++){
    const z=(k-6.5)*.8;
    piece(new T.BoxGeometry(5.96,.12,.75),boards[k%3],0,-.025,z);
    for(const s of [-1,1]){
      piece(new T.CylinderGeometry(.065,.068,.07,6),post,s*2.46,.035,z);
      if(k%2===0)piece(new T.BoxGeometry(.19,.14,.15),rope,s*2.82,0,z);
    }
  }
  for(const s of [-1,1]){
    piece(new T.BoxGeometry(.42,.46,11.6),post,s*2.6,-.37,0);
    for(let j=-2;j<=2;j++){
      const z=j*2.74;
      piece(new T.CylinderGeometry(.11,.15,1.67,8),post,s*2.96,.2,z);
      piece(new T.CylinderGeometry(.16,.16,.27,8),band,s*2.96,.82,z);
      for(const y of [.7,.93])piece(new T.CylinderGeometry(.165,.165,.05,8),rope,s*2.96,y,z);
      if(j===2)continue;
      const curve=new T.CatmullRomCurve3([0,.5,1].map(t=>new T.Vector3(s*2.96,.83-.19*Math.sin(t*Math.PI),z+2.74*t)));
      piece(new T.TubeGeometry(curve,6,.048,5,false),rope,0,0,0);
    }
  }
  api.scenery(g);g.visible=false;ARK.trestle=g;return g;
}

// An inner passage in the optional adventure. It opens onto the game rooms.
// The outer door and the account of God shutting it remain part of the finale.
function buildHatch(api,run){
  const T=api.THREE,D=ARK.DECK,z=-87.05;
  const timber=api.texMat(0x613b24,'wood'),oak=api.texMat(0xb67942,'wood'),teal=api.mat(0x245755);
  const dark=api.mat(0x261b1c),brass=api.mat(0xe8ad4a),light=new T.MeshBasicMaterial({color:0xffe6a1});
  const frame=new T.Group();frame.position.set(0,D,z);
  function box(g,w,h,d,m,x,y,z){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;
  }
  box(frame,4.4,4.65,.13,dark,0,2.32,0);
  box(frame,5.8,.46,.58,timber,0,4.75,.19);
  box(frame,5.4,.095,.09,brass,0,4.88,.49);
  for(let i=0;i<4;i++){
    box(frame,4.1-i*.38,.17,.06,oak,0,.11+i*.27,.105);
  }
  const leaves=[];
  for(const side of [-1,1]){
    box(frame,.45,4.7,.42,timber,2.4*side,2.35,.18);
    for(const x of [4.8,9.3]){
      box(frame,.23,5.8,.27,timber,x*side,3,-.22);
      box(frame,1.9,.23,.29,timber,(x+.68)*side,5.15,-.21).rotation.z=side*.8;
    }
    for(const y of [.4,4.14])box(frame,.51,.24,.5,teal,2.4*side,y,.2);
    const leaf=new T.Group();leaf.position.set(side*1.07,D,z+.25);
    for(let j=0;j<5;j++)box(leaf,.407,4.45,.14,j%2?oak:timber,(j-2)*.42,2.25,0);
    for(const y of [.55,3.96]){
      box(leaf,2.12,.27,.16,teal,0,y,.11);
      for(const x of [-.83,.83])box(leaf,.11,.11,.06,brass,x,y,.21);
    }
    box(leaf,.29,3.54,.12,teal,0,2.25,.1).rotation.z=side*.54;
    const ring=new T.Mesh(new T.TorusGeometry(.18,.048,6,16),brass);ring.position.set(-side*.65,2.12,.26);leaf.add(ring);
    api.scenery(leaf);leaves.push(leaf);
    box(frame,.36,.55,.34,light,side*2.43,3.21,.56);
    for(const y of [2.88,3.54])box(frame,.51,.13,.45,brass,side*2.43,y,.56);
  }
  api.scenery(frame);
  let t=0;
  ARK.hatch=dt=>{
    const open=run.ready&&!run.stage;
    t=SQ.state.gentleMotion?+open:Math.max(0,Math.min(1,t+(open?1:-1)*dt*1.4));
    for(const [i,l] of leaves.entries())l.position.x=(i?1:-1)*(1.07+2.19*t*t*(3-2*t));
  };
}

// A game-only bell gathers the end of an existing parade. A sibling can ring
// while the leader walks in, or one player can do both. Idle animals still need
// their original calls, including the two shelves, sleepy bears and thorn bush.
function buildGangway(api){
  const T=api.THREE,P=ARK.PLATEAU,D=ARK.DECK;
  const tally={},animals=api.followers().filter(f=>f.deliverTo===ARK_DELIVER.deliverTo);
  const dim=new T.Color(0x765026),bright=new T.Color(0xffdf83);
  const rail=new T.Group();rail.position.set(0,P+.095,-70);api.add(rail);
  const arc=new T.RingGeometry(3.73,4.25,6,1,0,Math.PI/10-.045);
  // A single draw for the dial. Angular order follows species, while
  // instance order stays paired with each individual animal.
  const dial=new T.InstancedMesh(arc,new T.MeshBasicMaterial(),animals.length);
  // All slices rotate about the same origin. Bound the whole circle,
  // so it can be culled safely when the family leaves the gangway.
  arc.boundingSphere=new T.Sphere(new T.Vector3(),4.26);
  dial.frustumCulled=true;rail.add(dial);
  const mark=new T.Object3D();
  mark.rotation.order='YXZ';mark.rotation.x=-Math.PI/2;
  for(const [index,f] of animals.entries()){
    const k=f.kind,i=tally[k]||0;tally[k]=i+1;
    const side=k==='sheep'?-1:k==='goat'?1:i?1:-1;
    const seat=k==='rabbit'?7:k==='lion'?8:k==='bear'?9:i;
    f.lane=side*.84;
    f.berth=[side*(3.2+1.84*(seat%5)),seat<5?-80.35:-83.35];
    f.seatMark=index;
    mark.rotation.y=(k==='sheep'?i:k==='goat'?i+7:14+(seat-7)*2+i)*Math.PI/10;
    mark.updateMatrix();dial.setMatrixAt(index,mark.matrix);dial.setColorAt(index,dim);
  }
  // Two woven runners keep the animal rows clear of Noah, the central door
  // and the optional lookout steps. No collision faces on the cloth.
  const cloth=new T.Group();cloth.position.set(0,D+.016,ARK.Z);
  const straw=api.texMat(0xd5a563,'wood'),trim=api.mat(0x87492c);
  for(const sign of [-1,1])for(const z of [-80.35,-83.35]){
    const mat=new T.Mesh(new T.BoxGeometry(9.45,.025,2.25),straw);
    mat.position.set(sign*6.88,0,z-ARK.Z);cloth.add(mat);
    for(const offset of [-.88,.88]){
      const band=new T.Mesh(new T.BoxGeometry(9.44,.023,.12),trim);
      band.position.set(sign*6.88,.012,z-ARK.Z+offset);cloth.add(band);
    }
  }
  api.scenery(cloth);
  const g=ARK.gangway={last:-10,sound:-10,animals,dial,
    light(f){
      dial.setColorAt(f.seatMark,bright);dial.instanceColor.needsUpdate=true;
      if(api.time-g.sound>.17){
        api.bell(f.kind==='sheep'?0:f.kind==='goat'?1:2);
        g.sound=api.time;
      }
    },
    update(t){
      if(!g.bell)return;
      const age=t-g.last;
      g.bell.rotation.z=SQ.state.gentleMotion||age>1.9?0:Math.sin(age*12)*.72*Math.exp(-age*1.7);
    }
  };
  // The original chapter keeps its exact interaction layout.
  if(!ARK.adventure)return;
  const stand=new T.Group();stand.position.set(4.65,P,-67.7);
  const wood=api.texMat(0x82512c,'wood'),brass=api.mat(0xe8a136),patina=api.mat(0x30756a);
  function piece(parent,geo,mat,x,y,z){
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
  }
  piece(stand,new T.CylinderGeometry(.41,.61,.34,8),wood,0,.17,0);
  piece(stand,new T.BoxGeometry(.28,3.25,.3),wood,0,1.63,0);
  piece(stand,new T.BoxGeometry(1.95,.23,.32),wood,-.62,3.08,0);
  for(const y of [.56,2.78])piece(stand,new T.BoxGeometry(.34,.16,.35),patina,0,y,0);
  api.scenery(stand);
  const bell=g.bell=new T.Group();bell.position.set(-.99,2.98,0);stand.add(bell);
  const outline=[[.06,0],[.11,-.21],[.28,-.26],[.38,-.44],[.43,-.88],[.57,-1.02],[.57,-1.11],[.46,-1.11],[.36,-.9],[.24,-.4],[0,-.4]];
  piece(bell,new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),16),brass,0,0,0);
  piece(bell,new T.CylinderGeometry(.39,.4,.11,16),patina,0,-.61,0);
  piece(bell,new T.SphereGeometry(.15,10,8),brass,0,-1.15,0);
  const ready=f=>f.state==='follow'&&!f.invited&&f.pos.z<-47&&
    f.leader&&!f.leader.bubble&&f.leader.pos.z<-55;
  // Front pairs often reach the ring while the leader turns toward the bell.
  // Count that same wave, without ever recalling an already boarded animal.
  const wave=()=>animals.filter(f=>ready(f)||f.state==='follow'&&f.invited||
    f.arrival&&api.time-f.arrival.at<=3).length;
  g.canRing=()=>animals.some(ready)||!g.earned&&wave()>=7;
  api.interact({x:3.65,y:P,z:-67.7,r:3.85,vRange:1.2,priority:2,
    label:'Ring the parade bell',available:g.canRing,
    use(p){
      const parade=animals.filter(ready),count=wave();
      if(!parade.length&&(count<7||g.earned))return;
      for(const f of parade)f.invited=true;
      g.last=api.time;api.bell(0);api.bell(2,.17);
      p.happyT=.6;api.puff(3.66,P+2,-67.7,0xffdf83,8);
      if(count>=7&&!g.earned){
        g.earned=true;
        SQ.state.fieldPlay.collect.push({id:'ark-bell',name:'Parade bell'});
        api.toast('Seven or more together! Parade bell added to field notes.',2400);
      }
    }
  });
}

// The household went aboard together. This optional handoff and the sleepy
// animals are play details. It works with either chapter and never calls
// an idle animal or counts a pair before the animals reach the gangway.
function arkBearRelay(api){
  const T=api.THREE,actor=ARK.family[2],home=actor.position.clone(),x=4.6,z=-55.4;
  const relay=ARK.relay={away:false,taken:false,done:false};
  const posts=new T.Group();posts.position.set(x,ARK.PLATEAU,z);api.add(posts);
  const wood=api.texMat(0x83583b,'wood'),mint=api.mat(0x238568);
  for(const d of [-1,1]){
    const pole=new T.Mesh(new T.CylinderGeometry(.06,.08,2.58,7),wood);
    pole.position.set(d*1.68,1.29,0);posts.add(pole);
    const flag=new T.Mesh(new T.BoxGeometry(.78,.5,.06),mint);
    flag.position.set(d*1.32,2.2,0);posts.add(flag);
    for(let j=0;j<4;j++){
      const paw=new T.Mesh(new T.SphereGeometry(j?.051:.117,8,6),api.mat(0xffecbf));
      paw.position.set(flag.position.x+(j?j-2:0)*.123,j?2.29:2.12,.046);posts.add(paw);
    }
  }
  const ring=new T.Mesh(new T.RingGeometry(1.24,1.43,24),api.mat(0xffca65));
  ring.rotation.x=-Math.PI/2;ring.position.y=.04;posts.add(ring);posts.visible=false;
  const pair=()=>ARK.bears.every(f=>f.state==='follow'&&!f.invited&&f.pos.z< -46.9&&Math.hypot(f.pos.x-x,f.pos.z-z)<10);
  const available=()=>relay.away&&!relay.taken&&relay.step>=1&&pair();
  api.interact({x,z,y:ARK.PLATEAU,r:2.86,priority:7,label:'Hand the bears to Noah’s son',available,
    use(p){
      if(!available())return;
      relay.taken=true;relay.step=0;
      for(const f of ARK.bears){f.invited=true;f.relay=true;}
      api.bell(2);api.bell(4,.18);api.servant(p,3);
      api.toast('He’ll walk the bears up. Look for the lions and rabbit!',2600);
    }});
  relay.aboard=()=>{
    relay.done=true;posts.visible=false;actor.position.copy(home);actor.rotation.y=-.3;
  };
  // Descend the real stairs and return along them. Stay outside the
  // queue so the two rows of animals remain visible.
  const path=[[home.x,home.y,home.z],[1.4,ARK.DECK,-77],[1.6,ARK.PLATEAU,-72.4],[x+1.22,ARK.PLATEAU,z-.44]];
  relay.tick=(team,dt)=>{
    if(relay.done)return;
    if(!relay.away){
      if(!ARK.bridgeBuilt||!team.some(p=>p.pos.z<-34))return;
      relay.step=0;relay.away=true;
    }
    if(!relay.taken&&ARK.bears.every(f=>f.invited||f.state==='parked'||f.state==='delivered')){
      relay.taken=true;relay.step=1-relay.step;
    }
    relay.step=Math.min(1,relay.step+dt/(relay.taken?3.9:3.4));
    if(relay.taken&&(relay.step===1||ARK.boarding>=1)){relay.aboard();return;}
    const u=(relay.taken?1-relay.step:relay.step)*3,k=Math.min(2,Math.floor(u)),f=u-k;
    const a=path[k],b=path[k+1];
    actor.position.set(...a.map((v,i)=>v+(b[i]-v)*f));
    actor.rotation.y=relay.step>=1?-1.36:Math.atan2(b[0]-a[0],b[2]-a[2])+(relay.taken?Math.PI:0);
    api.posePerson(actor,{dt,stride:relay.step===1?0:.83,cheer:available(),expression:'joy'});
    posts.visible=!relay.taken;ring.visible=available();
    if(!relay.taken&&pair()&&team.some(p=>p.pos.z<-46)&&!ARK.paradeHint)
      ARK.paradeHint='In our game • Use Action at the green paw flags to pass the bears to Noah’s son.';
  };
}

/* ---------- the ark itself ---------- */
function buildArk(api) {
  const T = api.THREE;
  const P = ARK.PLATEAU, D = ARK.DECK, Z = ARK.Z;
  // hull / deck (solid: you can stand on it)
  ARK.hull = api.box({ x: 0, z: Z, w: 28, h: D - P, d: 12, y: P, color: 0x6e4720 });
  // low rails on the deck so nobody falls off (gap in the front for the stairs)
  ARK.rails = [
    api.box({ x: 0, z: Z - 5.8, w: 28, h: 1.2, d: 0.4, y: D, color: 0x9c6b36 }),
    api.box({ x: -13.8, z: Z, w: 0.4, h: 1.2, d: 12, y: D, color: 0x9c6b36 }),
    api.box({ x: 13.8, z: Z, w: 0.4, h: 1.2, d: 12, y: D, color: 0x9c6b36 }),
    api.box({ x: -8.25, z: Z + 5.8, w: 11.5, h: 1.2, d: 0.4, y: D, color: 0x9c6b36 }),
    api.box({ x: 8.25, z: Z + 5.8, w: 11.5, h: 1.2, d: 0.4, y: D, color: 0x9c6b36 })
  ];
  // stairs up to the deck
  ARK.stairs = [0.5, 1.0, 1.5].map((h, i) => api.box({ x: 0, z: Z + 6.6 + (2 - i) * 1.2, w: 4, h, d: 1.2, y: P, color: 0xb0834c }));
  // the front wall of the ark's house, along the back of the deck (decoration; the house is dressed in LEVEL._dress)
  for (let row = 0; row < 6; row++) {
    const m = new T.Mesh(new T.BoxGeometry(26, 1.0, 0.3), api.texMat(row % 2 ? 0x8f6236 : 0x9a6b3c, 'wood'));
    m.position.set(0, D + 1.6 + row * 1.0, Z - 5.6);
    api.add(m);
  }
  // the door (lies open as a ramp, swings shut in the finale)
  const doorPivot = new T.Group();
  const door = new T.Mesh(new T.BoxGeometry(4, 5, 0.3), api.texMat(0x4a3525, 'wood'));
  door.position.y = 2.5;
  // Wood rails and pegs move with the door, clear of the playable deck.
  const joinery=new T.Group(), oak=api.texMat(0x996039,'wood'),peg=api.mat(0x382117);
  for(const y of [-1.8,1.8]){
    const rail=new T.Mesh(new T.BoxGeometry(3.94,.28,.12),oak);
    rail.position.set(0,y,.2);joinery.add(rail);
    for(const x of [-1.65,1.65]){
      const pin=new T.Mesh(new T.SphereGeometry(.08,7,5),peg);
      pin.position.set(x,y,.27);joinery.add(pin);
    }
  }
  for(let i=-2;i<=2;i++){
    const plank=new T.Mesh(new T.BoxGeometry(.77,4.96,.04),api.texMat(i%2?0x674226:0x754d2f,'wood'));
    plank.position.set(i*.79,0,.165);joinery.add(plank);
  }
  door.add(joinery);
  doorPivot.add(door);
  doorPivot.position.set(0, D, Z + 6.1);
  doorPivot.rotation.x = Math.PI / 2 - 0.25;   // lying open over the stairs
  api.add(doorPivot);
  ARK.door = doorPivot;
  // drop-off marker for animals
  const ring = new T.Mesh(new T.RingGeometry(3.6, 4.4, 32), new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.6, side: T.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, P + 0.06, -70);
  api.add(ring);

  // Scribe inscription -> lookout stairs on the deck -> fragment 3
  const stone = new T.Mesh(new T.BoxGeometry(1.4, 1.6, 0.4), api.mat(0xd6d3d1));
  stone.position.set(-16, P + 0.8, -73);
  api.add(stone);
  const steps = [];
  for (let i = 0; i < 5; i++) {
    steps.push(api.box({ x: -12 + i * 1.7, z: -86.5, w: 1.4, h: 1.2 * (i + 1), d: 1.4, y: D, color: 0xd6b07a, hidden: true }));
  }
  api.interact({
    x: -16, z: -73, r: 2.6, label: 'Read inscription',
    can: (p) => (p.role.id === 'scribe' ? true : 'Only the Scribe can read this old inscription.'),
    use(p) {
      steps.forEach((s) => s.show(true));
      this.remove();
      api.sfx('fanfare');
      api.toast('📜 The Scribe read the inscription — a lookout appeared on the ark deck!');
      api.servant(p, 5, 'for reading the inscription!');
    }
  });
  api.fragment({ x: -12 + 4 * 1.7, z: -86.5, y: D + 6 + 1.4 });
  LEVEL._dress(api);
  buildGangway(api);
  arkBearRelay(api);
}

// The extended route shares the original campaign ID, animal count, quiz and ending.
// Only the family outings link requests this edition. The plain URL stays Two by Two.
if(new URLSearchParams(location.search).get('adventure')==='1')installArkAdventure();

function installArkAdventure(){
  const original={build:LEVEL.build,update:LEVEL.update,objective:LEVEL.objective};
  const run=ARK.adventure={ducks:new Set(SQ.ducks.found(SQ.loadProgress())),room:null,stage:0,ready:false,transition:null,medals:[],rooms:[]};
  const S=SQ.state,Y=16;
  const titles=['The hay loft','The cargo winch','Water for the animals'];
  const dock=[0,ARK.DECK,-83];
  LEVEL.title='The Great Ark Adventure';
  LEVEL.approach=false;
  LEVEL.recordVariant='three-decks';
  LEVEL.tasks.push({id:'decks',icon:'⚓',label:'Explore the three decks',total:3});
  LEVEL.introStory=LEVEL.introStory.concat({
    title:'Three decks',art:'🪵',
    text:'God told Noah to build three levels in the ark and store food (Genesis 6:16, 21). Just for our game, help with the hay, the cargo lift and the water troughs.'
  });
  LEVEL.build=function(api){
    original.build.call(this,api);
    const T=api.THREE;
    const start=SQ.state.scene.children.length;
    buildHatch(api,run);
    ARK.timbers.push(...SQ.state.scene.children.slice(start));
    const entrance=SQ.outing.sign(['Three decks','Go inside together'],5);
    if(entrance){entrance.position.set(0,16.35,-86.5);entrance.visible=false;api.add(entrance);}
    run.entrance=entrance;
    api.interact({x:0,z:-83,y:11,r:3.6,vRange:1.55,priority:6,
      label:'Go inside the ark',available:()=>run.ready&&!run.stage,
      use:()=>request(1,api)});
    // Carved pawprints show the optional collection in the field notes.
    run.medallion=(room,x,y,z,kind,name)=>{
      const token=new T.Group();api.add(token);
      const disc=new T.Mesh(new T.CylinderGeometry(.59,.59,.14,24),api.mat(0xeeb43c));
      disc.rotation.x=Math.PI/2;token.add(disc);
      const critter=api.animalMesh(kind);
      const size=new T.Box3().setFromObject(critter),v=size.getSize(new T.Vector3());
      const scale=.84/Math.max(v.x,v.y,v.z,.01);
      critter.scale.multiplyScalar(scale);
      critter.position.copy(size.getCenter(new T.Vector3())).multiplyScalar(-scale);
      critter.position.z+=.33;token.add(critter);api.addGlow(token,0xffce63,2,.42);
      token.position.set(x,y,z);
      room.medal={token,x,y,z,name};
    };
  };
  function request(next,api){
    if(run.transition!==null||next!==run.stage+1)return;
    const players=api.walkingParty();
    if(!api.canEnterSection()){
      api.toast('Land safely and put things down before going through.',2400);return;
    }
    if(next===1&&players.some(p=>Math.abs(p.pos.x)>13.5||p.pos.z>=-76||p.pos.y<10.45)){
      api.toast('Bring everyone up onto the ark first.',2200);return;
    }
    run.transition=next;
  }
  function change(api,n){
    run.transition=null;
    // Another player may have picked something up in the same frame.
    if(!api.canEnterSection()){api.toast('Put things down and try the door again.',2400);return;}
    if(run.room){
      run.room.nodes.forEach(m=>m.visible=false);
      run.room=null;
    }
    if(run.entrance)run.entrance.visible=false;
    run.stage=n;
    if(n===4){
      api.enterSection(null,dock,'Aboard the ark');
      api.task('decks');
      if(run.medals.length===3)S.fieldPlay.collect.push({id:'ark-cabinet',name:'Three animal carvings'});
      return;
    }
    const z=-312-64*(n-1),start=S.scene.children.length;
    const room=run.room={n,z,done:false,exit:[0,Y,z-10],items:[],animate:[]};
    run.rooms.push(room);
    buildRoom(api,room);
    room.nodes=S.scene.children.slice(start);
    api.enterSection({minX:-12.6,maxX:12.6,minZ:z-12.5,maxZ:z+12.5},[0,Y,z+10],titles[n-1],[-5.4,Y,z+10]);
    if(n>1)api.task('decks');
    api.toast(titles[n-1]+' · '+room.tip,4500);
  }
  LEVEL.update=function(api,dt){
    if(run.transition!==null)change(api,run.transition);
    const r=run.room;
    if(!r){
      original.update.call(this,api,dt);
      if(!run.stage&&!run.ready&&['sheep','goats','pairs'].every(id=>api.taskDone(id))){
        run.ready=true;
        if(run.entrance)run.entrance.visible=true;
        api.toast('Everyone aboard! Meet by the sign on deck to go inside.',3400);
      }
      return;
    }
    const team=api.activePlayers(),t=api.time;
    r.animate.forEach(f=>f(team,t,dt));
    const m=r.medal;
    if(m&&!m.found){
      m.token.rotation.y=S.gentleMotion?0:Math.sin(t*2)*.52;
      m.token.position.y=m.y+(S.gentleMotion?0:.13*Math.sin(t*3));
      if(team.some(p=>Math.hypot(p.pos.x-m.x,p.pos.y+1-m.y,p.pos.z-m.z)<1.23)){
        m.found=true;m.token.visible=false;run.medals.push(m.name);
        S.fieldPlay.collect.push({id:'ark-'+r.n,name:m.name});
        api.sfx('coin');api.puff(m.x,m.y,m.z,0xffde83,10);
        api.toast(m.name+' · '+run.medals.length+' of 3',1900);
      }
    }
  };
  LEVEL.objective=function(api){
    const r=run.room;
    if(r)return r.done?[r.exit[0],Y+1,r.exit[2]]:r.target();
    if(run.ready&&!run.stage)return [0,12,-83];
    return original.objective.call(this,api);
  };
  function buildRoom(api,r){
    const T=api.THREE,z=r.z;
    const wood=0x88502e,beams=0x593825,straw=0xe3ab4e,cream=0xffedbb;
    const color=[0,0x4b9780,0xb65339,0x32749c][r.n];
    const fixed=new T.Group();
    const shape=(geo,c,x,h,d,parent=fixed)=>{
      const m=new T.Mesh(geo,api.mat(c));m.position.set(x,h,d);parent.add(m);return m;
    };
    const block=(x,h,d,w,b,l,c,g)=>shape(new T.BoxGeometry(w,b,l),c,x,h,d,g);
    const post=(x,h,d,rad,b,c,g)=>shape(new T.CylinderGeometry(rad,rad,b,14),c,x,h,d,g);
    const world=(g,x,h,d)=>{g.position.set(x,Y+h,z+d);api.add(g);return g;};
    const slab=(x,h,d,w,l,c=wood,height=.36)=>api.box({x,z:z+d,y:Y+h-height,w,d:l,h:height,tex:'wood',color:c,house:false,aimFloor:h===0,aimPad:h>0});
    const sign=(x,h,d,a,b,width=4.2)=>{
      const m=SQ.outing.sign([a,b],width);if(m)world(m,x,h,d);return m;
    };
    const target=(x,h,d)=>[x,Y+h+1,z+d];
    const action=(x,h,d,label,use,enabled=()=>true,radius=1.8)=>{
      const item=api.interact({x,y:Y+h,z:z+d,r:radius,vRange:1.05,priority:4,
        label,available:p=>run.room===r&&enabled(p),use});
      r.items.push(item);return item;
    };
    const disc=(x,h,d,rad,c)=>{
      const g=world(new T.Group(),x,h,d);
      post(0,.055,0,rad,.105,beams,g);
      const gem=post(0,.124,0,rad*.84,.07,c,g);
      gem.material=gem.material.clone();
      return gem;
    };
    const light=m=>{m.material.color.setHex(0x71e5ae);m.material.emissive.setHex(0x156441);};
    const finish=()=>{
      if(r.done)return;
      r.done=true;r.doorTime=api.time;api.sfx('bridge');
      api.puff(0,Y+1,z-10,0xffdf85,14);
      S.objectiveTimer=0;
      api.toast(r.n===3?'Take the open door back to Noah.':'The next deck is open!',2100);
    };
    // Cutaway ship ribs, nailed planks, portholes, wool pennants and warm oil lamps.
    slab(0,0,0,27.4,27.4,0xa77546,.8);
    for(let i=-13;i<=13;i++){
      block(0,.014,i,26.9,.014,.025,0x6a402c);
      for(const x of [-11,-5,5,11])post(x,.019,i+.15,.039,.026,beams);
    }
    for(const side of [-1,1]){
      block(side*13.25,.64,0,.42,1.27,27,wood);
      block(side*13.25,1.32,0,.55,.16,27,straw);
      for(let d=-12;d<=12;d+=4){
        block(side*13.18,1.4,d,.4,3,.46,beams).rotation.z=-side*.12;
        block(side*13.41,2.96,d,.65,.2,.62,color);
      }
      for(let j=0;j<9;j++)block(side*7.6,.32+j*.62,-13,11.45,.61,.42,j%2?0x905330:0xa4643c);
      for(let x=3;x<13;x+=3){
        block(side*x,2.85,-12.62,.28,5.7,.38,beams);
        if(x<12){
          const glass=post(side*(x+1.45),3.23,-12.72,.65,.15,0x83c9d0);
          glass.rotation.x=Math.PI/2;
          shape(new T.TorusGeometry(.69,.095,6,24),straw,side*(x+1.45),3.23,-12.56);
          block(side*(x+1.45),3.23,-12.53,1.23,.08,.09,cream);
        }
      }
      for(const d of [-9,3,10]){
        const x=side*12.3;
        post(x,1.48,d,.10,2.96,beams);
        const lamp=world(new T.Mesh(new T.CylinderGeometry(.27,.22,.61,8),new T.MeshBasicMaterial({color:0xffda7c})),x,3,d);
        api.addGlow(lamp,0xffb347,1.85,.52);
        post(x,3.38,d,.35,.16,beams);
      }
      block(side*8,.09,13.38,10.4,.23,.4,wood);
    }
    // Inlaid lines lead toward the far door. Three wool bands mark the decks.
    for(const side of [-1,1]){
      block(11.82*side,.035,0,.26,.03,25,color);
      block(11.57*side,.034,0,.06,.025,25,cream);
      for(const d of [-7,1,8]){
        block(13*side,1.8,d,.085,1.88,2.1,color);
        block(12.94*side,1.11,d,.07,.11,2.1,straw);
      }
    }
    for(let i=0;i<r.n;i++){
      const stripe=block((i-(r.n-1)/2)*.68,.043,6.93,.42,.024,.42,color);
      stripe.rotation.y=Math.PI*.25;
    }
    block(0,2.18,-13.25,3.8,4.36,.12,0x452818);
    block(0,5.42,-12.65,27,.39,.68,beams);
    block(0,4.81,-12.55,4.74,.82,.6,color);
    const doors=[-1,1].map(d=>{
      const g=world(new T.Group(),d*.94,0,-12.72);
      block(0,2.15,0,1.88,4.3,.38,wood,g);
      for(const h of [.4,3.85])block(0,h,.2,1.83,.19,.07,straw,g);
      block(0,2.16,.23,.21,3.76,.1,beams,g).rotation.z=-d*.42;
      return g;
    });
    const exit=disc(0,0,-10,1.52,color);
    const destination=r.n===3?'Return to Noah':'Go to deck '+(r.n+1);
    const board=sign(0,4.55,-12.15,destination,'Use the open door',4.6);
    if(board)board.visible=false;
    action(0,0,-10,destination,()=>request(r.n+1,api),()=>r.done,2.55);
    r.animate.push((team,t)=>{
      if(!r.done)return;
      if(board)board.visible=true;
      light(exit);
      const u=S.gentleMotion?1:Math.min(1,(t-r.doorTime)*1.6);
      doors.forEach((g,i)=>g.position.x=(i?1:-1)*(.94+1.93*u));
    });
    if(r.n===1){
      r.tip='Jump on each straw stack to fill all three feeders.';
      r.pads=[];
      for(const [i,x] of [-8,0,8].entries()){
        const d=i===1?-4:-2,h=1.95+i*.42;
        slab(x,.84,d+5.6,3.6,2.8,straw,.84);
        slab(x,1.66,d+2.85,3.4,2.5,0xd29541,1.66);
        slab(x,h,d,3.8,3,straw,h);
        for(const [rise,depth,width,len] of [[.84,d+5.6,3.6,2.8],[1.66,d+2.85,3.4,2.5],[h,d,3.8,3]]){
          for(const side of [-1,1]){
            const bx=x+side*(width/2-.45);
            block(bx,rise+.014,depth,.11,.035,len,beams);
            block(bx,rise*.5,depth+len/2+.013,.11,rise,.034,beams);
          }
          for(let b=1;b<rise*4;b++)block(x,b*.24,depth+len/2+.012,width,.026,.022,0xb8782a);
        }
        const pad=disc(x,h,d,1.31,0xffd060);
        const bale=world(new T.Group(),x,h+1,d-1.6);
        block(0,0,0,1.16,.75,.68,straw,bale);
        for(const dx of [-.36,.36])block(dx,0,0,.09,.8,.72,cream,bale);
        const f={x,d,h,pad,bale,done:false};r.pads.push(f);
        // The two animals are game decorations. The real parade stays parked on the deck.
        for(const dx of [-1.35,1.35]){
          const animal=world(api.animalMesh(i===1?'goat':'sheep'),x+dx,0,d-4.25);
          animal.rotation.y=-dx*.35;
          r.animate.push((team,t)=>{animal.position.y=Y+(f.done&&!S.gentleMotion?.12*Math.abs(Math.sin(t*5)):0);});
        }
        for(const dx of [-1.9,1.9])block(x+dx,.55,d-4.7,.16,1.1,.18,beams);
        block(x,.67,d-4.7,4,.19,.15,wood);
        block(x,.25,d-3.2,2.14,.5,.89,wood);
        r.animate.push((team,t)=>{
          if(!f.done&&team.some(p=>p.onGround&&Math.abs(p.pos.y-Y-h)<.15&&Math.hypot(p.pos.x-x,p.pos.z-z-d)<1.65)){
            f.done=true;f.at=t;light(pad);api.sfx('pickup');
            if(r.pads.every(a=>a.done))finish();
          }
          if(f.done){
            const u=S.gentleMotion?1:Math.min(1,(t-f.at)*1.38);
            bale.position.set(x,Y+.79+(h+.21)*(1-u)+1.1*Math.sin(Math.PI*u),z+d-1.6-u*1.6);
          }
        });
      }
      r.target=()=>{const f=r.pads.find(a=>!a.done);return f&&target(f.x,f.h,f.d);};
      run.medallion(r,8,Y+4.4,z-2,'sheep','Carved lamb');
    }else if(r.n===2){
      r.tip='Ride up. Jump across the cargo to the gold handle.';
      const steps=[[-2,3.1,2],[1,3.9,-1.4],[4,4.7,-4.7],[7,5.45,-8]];
      for(const [x,h,d] of steps){
        slab(x,h,d,3.45,3.55,0xbd8247,h);
        for(const dx of [-1.35,1.35])block(x+dx,h/2,d+1.8,.13,h,.09,straw);
        const rows=Math.ceil(h/2.8),size=h/rows;
        for(let k=0;k<rows;k++){
          block(x,k*size+.09,d+1.8,3.32,.15,.12,beams);
          for(const side of [-1,1]){
            const brace=block(x,(k+.5)*size,d+1.81,Math.hypot(2.6,size-.25),.13,.1,wood);
            brace.rotation.z=side*Math.atan2(size-.25,2.6);
          }
        }
        block(x,h-.1,d+1.8,3.32,.15,.12,beams);
      }
      r.lift=api.teamLift({x:-6,z:z+4,bottom:Y+.15,top:Y+3.1,w:5,d:4.6,
        control:[-9,Y,z+6],release:[7,Y+5.45,z-8],releaseLabel:'Turn the cargo winch',
        onLatch:()=>{shortcut.forEach(s=>s.show(true));finish();}});
      const shortcut=[0,1,2,3].map(j=>slab(10,1.1+j*1.1,2.6-j*2.9,2.45,2.6,color));
      shortcut.forEach(s=>s.show(false));
      r.target=()=>{
        const rider=api.activePlayers().find(p=>p.pos.y>=Y+2.9);
        if(!rider)return target(-6,r.lift.y-Y,4);
        const a=steps.find(([x,h,d])=>z+d<rider.pos.z-1)||steps[3];
        return target(...a);
      };
      for(const x of [-10,-7,-4]){
        const barrel=post(x,1.1,-6,1.03,2.2,wood);
        for(const y of [.3,1.88])post(x,y,-6,1.07,.15,beams);
      }
      r.flight=api.kiteRun({from:[7,Y+5.45,z-8],to:[-9,z-8],open:()=>run.room===r&&r.done,
        win:()=>S.fieldPlay.collect.push({id:'ark-kite',name:'Wind ribbon'})});
      run.medallion(r,1,Y+5.65,z-1.4,'rabbit','Carved rabbit');
    }else{
      r.tip='Start by the tank. Each wheel turns its channel and the next one.';
      r.valves=[];
      const water=[];
      for(let j=0;j<3;j++){
        const x=-6+j*6;
        post(x,.3,0,.54,.6,beams);
        post(x,.51,0,.83,.13,straw);
        const g=world(new T.Group(),x,.65,0);
        block(0,0,0,5.88,.16,1.1,wood,g);
        for(const side of [-1,1])block(0,.14,side*.49,5.9,.38,.16,straw,g);
        const stream=block(0,.14,0,6,.07,.8,0x58d2ef,g);stream.visible=false;
        water.push(stream);
        const dial=disc(x,0,3,1.25,color);
        const wheel=world(new T.Group(),x,.178,3);
        post(0,0,0,.22,.09,straw,wheel);
        for(let k=0;k<3;k++)block(0,0,0,1.72,.067,.09,cream,wheel).rotation.y=k*Math.PI/3;
        const v={x,g,dial,wheel,straight:false};r.valves.push(v);
        g.rotation.y=Math.PI/2;
        // The rightmost wheel always turns alone. Fixing the leftmost dry
        // joint can never undo a working section upstream.
        if(j<2){
          block(x+3,.052,3,3.55,.06,.13,beams);
          for(const side of [-1,1])block(x+4.2,.087,3+side*.22,.74,.055,.14,cream).rotation.y=side*.64;
        }
        action(x,0,3,j<2?'Turn channels '+(j+1)+' and '+(j+2):'Turn channel 3',()=>{
          if(r.done)return;
          const next=r.valves[j+1];
          v.straight=!v.straight;
          if(next)next.straight=!next.straight;
          api.sfx('winch');
          if(r.valves.every(a=>a.straight))finish();
        },()=>!r.done,2.25);
      }
      const letters=sign(-10,3.8,0,'Water tank','Start here',3.5);
      post(-10.35,1.12,0,1.3,2.24,wood);
      for(const h of [.26,1.94])post(-10.35,h,0,1.36,.19,beams);
      post(-10.35,2.26,0,1.15,.1,0x54ceeb);
      block(10.45,.42,0,2.82,.84,2.4,wood);
      const trough=world(new T.Group(),10.45,.54,0);
      block(0,0,0,2.5,.11,2.1,0x58d2ef,trough);
      for(let j=0;j<10;j++){
        const m=world(new T.Mesh(new T.SphereGeometry(.105,6,5),api.mat(0xeafcff)),0,.91,0);
        r.animate.push((team,t)=>{
          const u=(j*.1+(S.gentleMotion?0:t*.28))%1;
          m.position.x=-9+18*u;m.visible=water[Math.floor(u*3)].visible;
        });
      }
      r.animate.push((team,t,dt)=>{
        let flowing=true;
        r.valves.forEach((v,j)=>{
          const a=v.straight?0:Math.PI/2;
          v.g.rotation.y+=(a-v.g.rotation.y)*(S.gentleMotion?1:Math.min(1,dt*9));
          v.wheel.rotation.y=v.g.rotation.y;
          flowing=flowing&&v.straight&&v.g.rotation.y<.1;
          water[j].visible=flowing;
          if(flowing)light(v.dial);
          else {v.dial.material.color.setHex(color);v.dial.material.emissive.setHex(0);}
        });
        if(flowing)trough.position.y=Math.min(Y+.93,trough.position.y+dt*.47);
      });
      r.target=()=>target(r.valves.find(v=>!v.straight)?.x||0,0,3);
      for(const [i,x] of [-8,-5,-2].entries())slab(x,.87*(3-i),-6.1,2.5,2.5,color);
      run.medallion(r,-8,Y+3.65,z-6.1,'goat','Carved goat');
    }
    // A toy hunt only inside the invented playrooms. No story objective,
    // collision, crew gate or dialogue depends on a toy.
    const spots=[[],[[0,-11,0,6],[1,4,0,-8]],[[2,9,0,7],[3,-10,0,-9]],
      [[4,-10,0,8],[5,10.45,.91,0],[6,4,0,-8]]][r.n];
    r.ducks=[];
    for(const [id,x,h,d] of spots){
      if(run.ducks.has(id))continue;
      const toy=world(SQ.ducks.toy(api,id),x,h+.04,d);
      toy.rotation.y=-Math.sign(x)*.63;
      r.ducks.push(toy);
      let gone=false;
      r.animate.push((team,t)=>{
        if(gone)return;
        if(!S.gentleMotion){
          toy.rotation.z=.105*Math.sin(2.2*t+id);
          toy.position.y=Y+h+.076+.055*Math.sin(t*3.6+id);
        }
        const finder=team.find(p=>Math.abs(p.pos.y-Y-h)<1.42&&Math.hypot(p.pos.x-x,p.pos.z-z-d)<1.07);
        if(!finder)return;
        gone=true;toy.visible=false;finder.happyT=.68;
        run.ducks.add(id);SQ.ducks.collect(id);SQ.ducks.note(id);
        api.puff(x,Y+h+.5,z+d,0xffde54,8);
        const left=spots.filter(([k])=>!run.ducks.has(k)).length;
        api.toast('Toy ducks · '+run.ducks.size+'/7 · '+(run.ducks.size===7?'Hear the choir at camp!':left?left+' more on this deck':'Deck complete!'),2300);
      });
    }
    fixed.position.set(0,Y,z);api.scenery(fixed);
    api.camZone({minX:-14,maxX:14,minZ:z-14,maxZ:z+14,yaw:0,height:13,back:13,focus:[0,Y+1,z],pull:.12});
  }
}

// A reading illustration only. Flood water never changes anyone's footing.
function arkStorm(api){
  const T=api.THREE,root=new T.Group();
  api.add(root);
  const g=new T.PlaneGeometry(148,144,92,90),pos=g.attributes.position;
  const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  g.setAttribute('color',colors);
  const swell=ARK.swell=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:45,flatShading:true}));
  swell.rotation.x=-Math.PI/2;swell.position.set(0,9,ARK.Z);api.add(swell);
  const dome=new T.SphereGeometry(61,40,30),sky=dome.attributes.position;
  const shade=new T.BufferAttribute(new Float32Array(sky.count*3),3);
  for(let i=0;i<sky.count;i++){
    const a=Math.min(1,Math.max(0,sky.getY(i)/30));
    const haze=(1-a)*(.93+.07*Math.sin(sky.getX(i)*.17+sky.getY(i)*.52));
    shade.setXYZ(i,.036+.28*haze,.066+.36*haze,.138+.37*haze);
  }
  dome.setAttribute('color',shade);
  const horizon=new T.Mesh(dome,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}));
  horizon.position.z=ARK.Z;root.add(horizon);
  const streaks=new T.BufferGeometry(),line=new T.BufferAttribute(new Float32Array(450*6),3);
  streaks.setAttribute('position',line);
  const rain=new T.LineSegments(streaks,new T.LineBasicMaterial({color:0xd9f2ff,transparent:true,opacity:.37,depthWrite:false}));
  rain.frustumCulled=false;root.add(rain);
  const foam=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xb2e3dc}),180);
  foam.frustumCulled=false;root.add(foam);
  const dot=new T.Object3D();
  const wave=(x,z,t)=>.26*Math.sin(x*.63+z*.41+t*2)+.21*Math.cos(z*.91-t*1.67)+.095*Math.sin(1.44*x+z+t*3);
  ARK.storm={root,paint(t,still){
    for(let i=0;i<pos.count;i++){
      const h=wave(pos.getX(i),-pos.getY(i),t);
      pos.setZ(i,h);
      const u=.5+h*.82,froth=Math.max(0,h-.42)*2.6;
      colors.setXYZ(i,.016+.022*u+froth,.07+.19*u+froth,.14+.22*u+froth);
    }
    pos.needsUpdate=colors.needsUpdate=true;
    rain.visible=!still;
    if(!still)for(let i=0;i<450;i++){
      const h=23-((i*17.633+t*19)%23),x=(i*27.11)%54-27-.24*h,z=ARK.Z-16+(i*7.17)%41;
      line.setXYZ(2*i,x,h,z);line.setXYZ(2*i+1,x+.14,h-.57,z+.07);
    }
    line.needsUpdate=true;
    for(let i=0;i<180;i++){
      const side=i%2?1:-1;
      const x=i<120?-15+30*((i*.618)%1):side*(14.63+(i*.433)%1);
      const z=i<120?6.49+1.15*((i*.372)%1):-10+16*((i*.721)%1);
      const h=wave(x,z,t),a=.12+.09*Math.sin(i+t*2.4);
      dot.position.set(x,h+.025,ARK.Z+z);
      dot.scale.set(a*2,.055,a*.74);dot.updateMatrix();foam.setMatrixAt(i,dot.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  }};
}
