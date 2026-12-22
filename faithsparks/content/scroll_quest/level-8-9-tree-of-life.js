/* =====================================================================
 * LEVEL 8-9: THE TREE OF LIFE  (Revelation 21-22)
 * ---------------------------------------------------------------------
 * A promise, shown to John in a vision: all things made new. Bright, joyful, and NO hazards at all.
 * Walk toward -z along the pure river (shallow: you can wade anywhere):
 *   The promenade (z 42..-18) six landmarks from the whole journey, each with a broad, friendly climb:
 *                             the rainbow (1-4), the ark (1-3), Jacob's well country (2-2), Jericho's
 *                             fallen stones (3-8), a Galilee boat (6-5), the empty tomb (7-5)
 *   The gate      (0, -24)    the way to the tree of life, shut since Genesis 3:24, stands open
 *   The tree      (0, -34)    the tree of life on either side of the river (Revelation 22:2)
 * The open gate and the tree are God's gift, never unlocked by points. God is shown only as light.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const LIFE = {
  crossings:[36,24,12,0,-12,-20],
  marks: [],
  steps: [],
  boat: null,
  GATE: [0, -24],
  TREE: [0, -34],
  told: false
};

const LEVEL = {
  id: '8-9',
  bibleConnection: {"passage": "Revelation 21–22", "text": "God promises a new creation with no death or curse. The tree of life grows in His city. Our garden pictures His promise. Collecting things does not earn eternal life."},
  world: 'World 8-13',
  title: 'The Tree of Life',
  leafIcon: '🌸',
  leafColor: 0xf9a8d4,
  leafShape: 'round',
  trails: true,
  spawn: [0, 44],
  bounds: { minX: -19, maxX: 19, minZ: -42, maxZ: 48 },
  startMessage: 'Follow the river through the open gate. Visit memories on the way if you like.',

  intro: [
    { text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.', ref: 'Revelation 21:4' },
    { text: 'And he that sat upon the throne said, Behold, I make all things new.', ref: 'Revelation 21:5' }
  ],

  introStory: [
    { art: '🌅', title: 'A promise, shown to John', text: 'At the end of the Bible, God showed John what He will do one day. This is not a dream we made up: it is God\'s promise. Everything sin spoiled will be made new.' },
    { art: '💧', title: 'No more tears', text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.', ref: 'Revelation 21:4' }
  ],

  tasks: [
    { id: 'marks', icon: '🗺️', label: 'Visit the places from the journey', total: 6 },
    { id: 'gate', icon: '🚪', label: 'Walk through the open gate', total: 1 }
  ],

  memoryVerse: { text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.', ref: 'Revelation 21:4' },

  ending: {
    verse: { text: 'And there shall be no more curse:', ref: 'Revelation 22:3' },
    message: 'From the garden to the garden: the way to the tree of life is open, because of Jesus. Come, Lord Jesus!'
  },

  quiz: [
    { q: 'What will God wipe away?', ref: 'Revelation 21:4', options: ['All tears', 'All the rivers', 'All the trees'], answer: 0 },
    { q: 'Where is the tree of life?', ref: 'Revelation 22:2', options: ['On a mountain top', 'On either side of the river', 'Inside a cave'], answer: 1 },
    { q: 'Why is the way to the tree of life open?', ref: 'Ephesians 2:8', options: ['We collected enough points', 'Because of Jesus: it is God\'s gift', 'The gate broke'], answer: 1 }
  ],

  music: {
    bpm: 112,
    notes: [72, 76, 79, 84, 83, 79, 76, 79, 81, 77, 74, 77, 79, 0, 0, 0,
            72, 76, 79, 84, 86, 84, 83, 81, 79, 77, 76, 74, 72, 0, 0, 0],
    bass: [48, 48, 53, 53, 55, 55, 48, 48]
  },

  /* ---------- ground: the garden made new; a shallow, clear river down the middle ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.25) * Math.cos(z * 0.2) * 0.12;
    const r = Math.abs(x);
    if (r < 2) {
      // Let a wading player walk up to a crossing instead of hitting its vertical edge.
      let edge=Infinity;
      for(const v of LIFE.crossings)edge=Math.min(edge,Math.abs(z-v));
      const depth=LIFE.live?Math.max(0,Math.min(1,(edge-1.8)/2)):1;
      h-=.55*depth*Math.min(1,(2-r)/.6);
      if(LIFE.live&&edge<2)h=Math.max(0,h);
    }                  // shallow everywhere: wade across
    return h;
  },

  groundColor(x, z, h) {
    if(LIFE.live&&z<-24&&Math.abs(x)>2){
      if(Math.abs(x)<6)return Math.floor(z/2)%2?0xeac774:0xe1bd71;
      if(Math.abs(x)<8)return 0xffecd3;
    }
    if (Math.abs(x) < 1.7 && h < -0.35) return 0x7dd3fc;
    return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0x7ccf63 : 0x72c45a;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const water = new T.Mesh(new T.PlaneGeometry(3.6,LIFE.live?146:96), new T.MeshLambertMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.7 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0,-.32,LIFE.live?-24:2); water.userData.chapterWater={SQ_RIVER:1}; api.add(water);
    // broad stepping stones and little bridges across the river, everywhere (no need to wade)
    LIFE.crossings.forEach((z) => api.box({ x: 0, z, w: 4.4, d: 2.2, h: 0.3, y: -0.05, color: 0xe7e0cf, house: false }));

    const mark = (x, z, r, minY, name) => { LIFE.marks.push({ x, z, r, minY, name, seen: false }); };

    // 1. the rainbow (1-4): walk under it; springs up to its top for a fragment
    const bow = new T.Group();
    [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x8b5cf6].forEach((c, i) => {
      const a = new T.Mesh(new T.TorusGeometry(7 - i * 0.35, 0.18, 8, 40, Math.PI), new T.MeshBasicMaterial({ color: c }));
      bow.add(a);
    });
    bow.position.set(-6, 0, 32); api.add(bow);
    mark(-6, 32, 3.2, -1, 'rainbow');
    // 2. the ark (1-3), resting on the grass: broad steps up onto the deck
    api.box({ x: -11, z: 20, w: 5, d: 10, h: 2.4, color: 0x8b5e34, tex: 'wood', house: false });
    api.box({ x: -7.6, z: 23.4, w: 1.8, d: 2, h: 0.8, color: 0xa0703c, house: false });
    api.box({ x: -7.6, z: 21.4, w: 1.8, d: 2, h: 1.6, color: 0xa0703c, house: false });
    const cabin = new T.Mesh(new T.BoxGeometry(3, 1.6, 4), api.texMat(0x7a4a24, 'wood')); cabin.position.set(-11, 3.2, 17); api.add(cabin);
    mark(-11, 21, 2.6, 2.0, 'ark');
    [['sheep', -13, 22], ['lamb', -12, 24], ['dove', -10, 16]].forEach(([k, x, z]) => { const a = api.animalMesh(k); a.position.set(x, 2.4, z); api.add(a); });
    // 3. the well (2-2)
    const well = new T.Mesh(new T.CylinderGeometry(1.1, 1.2, 1, 16), api.texMat(0x9a8f80, 'stone')); well.position.set(9, 0.5, 14); api.add(well);
    api.box({ x: 9, z: 14, w: 2, d: 2, h: 1, color: 0x9a8f80, house: false }).mesh.visible = false;
    [['camel', 12, 16], ['camel', 12.6, 12]].forEach(([k, x, z]) => { const a = api.animalMesh(k, { kneel: true }); a.position.set(x, 0, z); api.add(a); });
    mark(9, 14, 3, -1, 'well');
    // 4. Jericho's fallen stones (3-8): a friendly heap to climb
    [[-9, 2, 0.8, 3], [-10.6, 0.4, 1.6, 2.4], [-9.2, -1.4, 2.4, 2.2]].forEach(([x, z, h, s]) => api.box({ x, z, w: s, d: s, h, color: 0xc8a97a, house: false }));
    mark(-9.2, -1.4, 1.6, 1.8, 'Jericho');
    // 5. a Galilee boat (6-5) drifting slowly up and down the river: hop in
    LIFE.boat = api.mover({ w: 2.2, h: 0.5, d: 3.6, color: 0x8b5e34, path: [[0, -0.3, -4], [0, -0.3, -10]], speed: 1.2, wait: 1.6 });
    mark(0, -4, 1.5, 0, 'boat');
    // 6. the empty tomb (7-5): the stone rolled away
    api.box({ x: -10, z: -16, w: 5, d: 4, h: 3.2, color: 0x8b8178, house: false });
    const hole = new T.Mesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: 0x1c1917 })); hole.position.set(-10, 1.1, -13.97); api.add(hole);
    const stone = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 0.4, 20), api.mat(0x78716c)); stone.rotation.x = Math.PI / 2; stone.position.set(-7.2, 1.2, -13.6); api.add(stone);
    mark(-10, -12.6, 2.6, -1, 'tomb');
    api.camZone({ minX: -4, maxX: 4, minZ: -12, maxZ: -2, yaw: 0.35, height: 7, back: 11, focus: [0, 0, -8], pull: 0.35 });

    // --- the gate, open (Genesis 3:24 closed it; now it stands open) ---
    const [gx, gz] = LIFE.GATE;
    [[-4, gz], [4, gz]].forEach(([x, z]) => api.box({ x, z, w: 1.6, d: 1.6, h: 5, color: 0xfde68a, house: false }));
    const lintel = new T.Mesh(new T.BoxGeometry(9.6, 0.8, 1.8), api.mat(0xfde68a)); lintel.position.set(gx, 5.4, gz); api.add(lintel);
    [[-3.2, -1], [3.2, 1]].forEach(([x, s]) => { const d = new T.Mesh(new T.BoxGeometry(0.2, 4.2, 3), api.mat(0xeab308)); d.position.set(gx + x, 2.1, gz - 1.6); d.rotation.y = s * 0.15; api.add(d); });
    [[-17, gz, 26], [17, gz, 26]].forEach(([x, z, w]) => api.box({ x: x > 0 ? 11.5 : -11.5, z, w: 13.4, d: 1, h: 2.2, color: 0xfef3c7, house: false }));
    LIFE.gateZone = api.zone({ x: gx, z: gz - 1, r: 3, time: 0.3, color: 0xfde68a, hidden: true,
      onDone(helpers) { LEVEL.gatePassed=true;api.task('gate');
        if(LIFE.live)api.narrate('Twelve foundations shone with precious stones. The street was pure gold like clear glass. Our jewel steps are an extra challenge.','Revelation 21:19–21'); helpers.forEach((p) => api.servant(p, 3)); } });

    // --- the tree of life, on either side of the river; light from the throne beyond ---
    const [tx, tz] = LIFE.TREE;
    [-2.6, 2.6].forEach((dx) => { const tr = new T.Mesh(new T.CylinderGeometry(0.6, 0.9, 5, 12), api.texMat(0x7a5230, 'bark')); tr.position.set(tx + dx, 2.5, tz); api.add(tr); });
    const crown = LIFE.crown = new T.Mesh(new T.SphereGeometry(5.2, 20, 14), api.texMat(0x3f9a3a, 'leaves')); crown.position.set(tx, 7.4, tz); crown.scale.y = 0.62; api.add(crown);
    // A single shared canopy above both banks, with fruit hanging below its outer boughs.
    const boughs=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),api.texMat(0xffffff,'leaves'),24);
    const pose=new T.Object3D();
    for(let i=0;i<24;i++){
      const a=i*Math.PI/6+.27*(i%2),r=i<12?4:2.77;
      pose.position.set(tx+r*Math.cos(a),i<12?6.68+.48*Math.sin(3*a):8.46+.63*Math.sin(a),tz+r*Math.sin(a));
      pose.rotation.y=a;pose.scale.set(1.86,1.24,1.53);pose.updateMatrix();
      boughs.setMatrixAt(i,pose.matrix);boughs.setColorAt(i,new T.Color([0x327860,0x56a567,0x82c850,0xb6d458][(i%2)+(i<12?0:2)]));
    }
    boughs.frustumCulled=false;api.add(boughs);LIFE.boughs=boughs;
    LIFE.fruit=[];
    for (let i = 0; i < 12; i++) {                            // twelve manner of fruits
      const f = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), api.mat([0xef4444, 0xf97316, 0xfacc15, 0xa855f7, 0xec4899, 0x22c55e][i % 6]));
      LIFE.fruit.push(f);const a = i / 12 * Math.PI * 2; f.position.set(tx + Math.cos(a) * 4.36, 5.42+.48*Math.sin(a*3), tz + Math.sin(a)*4.36); api.add(f);
    }
    const throneLight = new T.Mesh(new T.SphereGeometry(4, 20, 14), new T.MeshBasicMaterial({ color: 0xfffbe6, transparent: true, opacity: 0.55, fog: false }));
    throneLight.position.set(0,6,LIFE.live?-96:-46); api.add(throneLight);
    throneLight.userData.sqHalo={color:0xffefc5,scale:11,opacity:.2};
    throneLight.userData.sqRay={position:{x:0,y:16,z:LIFE.live?-96:-40},height:15,bottomRadius:4,opacity:.09};
    const glow = new T.PointLight(0xfff4c2, 1.2, 40, 1.2); glow.position.set(0,6,LIFE.live?-90:-40); api.add(glow);

    // The city appears beyond the open gate. No part of it blocks the river.
    const city=LIFE.city=new T.Group();city.position.set(0,15,LIFE.live?-98:-49);api.add(city);
    const walls=new T.BoxGeometry(1,1,1),tiles=[0xffe6a6,0xfbf4df,0x6cc0b8,0x9879b5,0xe4a742].map(c=>api.mat(c));
    function facet(x,y,z,w,h,d,i){
      const m=new T.Mesh(walls,tiles[i]);m.position.set(x,y,z);m.scale.set(w,h,d);city.add(m);
    }
    for(let j=-6;j<=6;j++){
      if(!j)continue;
      const h=4+Math.abs(j)%3*1.58;
      facet(j*2.8,h/2,0,2.72,h,3,1);
      facet(j*2.8,h,.1,2.83,.36,3.2,4);
      for(let k=0;k<4;k++)facet(j*2.8,.36+k*.48,1.56,2.8,.42,.19,k+1);
      for(let k=-1;k<=1;k++)facet(j*2.8+k*.83,h-.69,1.58,.31,.94,.19,0);
    }
    api.scenery(city);
    // --- fragments ---
    // 1: the Fisherman nets one from the river
    api.fragment({ x: 0, z: 30, y: 0.2, net: true });
    // 2: Jacob's pillar (only the Scribe jumps that high), near the start
    api.box({ x: 12, z: 32, w: 2.4, d: 2.4, h: 5, color: 0x9a8f80, house: false });
    api.box({ x: 9.6, z: 34.4, w: 1.6, d: 1.6, h: 2.0, color: 0x8b6b45, house: false });
    api.fragment({ x: 12, z: 32, y: 5 + 1.3 });
    // 3: the Builder makes steps up onto the tomb
    [[-10, -11.4, 1.2], [-12.6, -12.6, 2.2]].forEach(([x, z, top]) => LIFE.steps.push(api.box({ x, z, w: 1.6, d: 1.6, h: 0.35, y: top - 0.35, hidden: true, color: 0xa0703c })));
    const planks = new T.Mesh(new T.BoxGeometry(1.4, 0.4, 2), api.mat(0xa0703c)); planks.position.set(-14, 0.2, -9); api.add(planks);
    api.interact({
      x: -14, z: -9, r: 2.2, label: 'Build steps',
      can: (p) => (p.role.id === 'builder' ? true : 'Some planks. The Builder could make steps up onto the tomb (Tab / RB to switch).'),
      use(p) { this.remove(); planks.visible = false; LIFE.steps.forEach((s) => s.show(true)); api.sfx('build'); api.servant(p, 3); }
    });
    api.fragment({ x: -10, z: -16.6, y: 3.2 + 1.3 });

    // --- Golden Scroll course: a garden of floating islands on the east ---
    api.course([
      { x: 16.4, z: 26, top: 1.1, kind: 'block' },
      { x: 17.0, z: 22.8, top: 2.1, kind: 'float' },
      { x: 16.4, z: 19.6, top: 3.0, kind: 'float' },
      { x: 17.0, z: 16.4, top: 3.8, kind: 'float' },
      { x: 16.4, z: 13.2, top: 4.6, kind: 'crumble' },
      { x: 17.0, z: 10.0, top: 5.0, kind: 'spring' },
      { x: 16.4, z: 6.8, top: 9.2, kind: 'float' },
      { x: 17.0, z: 3.6, top: 9.8, kind: 'float' },
      { x: 16.4, z: 0.4, top: 10.4, kind: 'float' }
    ]);

    [[-14, 40], [14, 42], [-15, 8], [14, -4], [-15, -30], [14, -32], [-6, 42], [6, 26]].forEach(([x, z], i) => api.tree(x, z, 1 + (i % 3) * 0.15, [0x4ade80, 0xf9a8d4, 0x86efac][i % 3]));
    api.leaves([...(LIFE.live?[[6,37]]:[]),[0, 40], [-3, 36], [-6, 32], [-7.6, 23.4, 0.8], [-7.6, 21.4, 1.6], [-11, 24, 2.4], [-3, 18], [6, 15], [3, 8], [-9, 2, 0.8],
      [-10.6, 0.4, 1.6], [0, -2], [0, -8, 0.5], [-5, -12], [0, -18], [0, -22], [-2, -28], [2, -28]]);
  },

  update(api, dt) {
    if(!LIFE.live&&!LIFE.descent&&api.activePlayers().some(p=>p.pos.z<2)){
      LIFE.descent=.001;
      api.narrate('John saw the holy city, New Jerusalem, coming down from God out of heaven.','Revelation 21:2');
    }
    if(LIFE.live)cityWalk(api,dt);
    if(LIFE.descent&&LIFE.descent<1){
      const u=Math.min(1,LIFE.descent+=dt/5);
      LIFE.city.position.y=SQ.state.gentleMotion?0:15*(1-u*u*(3-2*u));
    }
    LIFE.marks.forEach((m) => {
      if (m.seen) return;
      if (m.name === 'boat') { m.x = LIFE.boat.pos.x; m.z = LIFE.boat.pos.z; }   // (you have to be in the boat)
      const p = api.activePlayers().find((q) => Math.hypot(q.pos.x - m.x, q.pos.z - m.z) < m.r && q.pos.y > m.minY);
      if (!p) return;
      m.seen = true;
      api.task('marks'); api.servant(p, 3); api.sfx('coin');
      api.puff(m.x, (m.minY > 0 ? m.minY : 0) + 1.5, m.z, 0xfde68a, 16);
      if(LIFE.live){
        const [text,ref]=LIFE.memories[m.name];api.narrate(text,ref);
        if(LIFE.marks.every(k=>k.seen))api.teamDiscovery('journey','Six memories');
      }else if (api.taskCount('marks') === 1) api.toast('🗺️ Remember? God kept every promise, all the way through the Bible.', 3800);
    });
    if ((!LIFE.live||LIFE.shown===3) && !LIFE.sawGate && (api.near(LIFE.GATE[0], LIFE.GATE[1] + 5, 4).length || (LIFE.live&&api.near(0,-25,3.5).length))) {
      LIFE.sawGate = true;
      LIFE.gateZone.show(true);
      api.story([
        { art: '🚪', title: 'All things new', text: 'And he that sat upon the throne said, Behold, I make all things new.', ref: 'Revelation 21:5' }
      ], () => api.toast('🚪 The way to the tree of life was shut since the garden (Genesis 3:24). Now it stands open. Walk through!', 4500));
    }
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const m = LIFE.marks.filter((k) => !k.seen && k.z < cz + 6).sort((a, b) => b.z - a.z)[0] || LIFE.marks.filter((k) => !k.seen)[0];
    if (m&&!window.SQJourney) return [m.x, Math.max(0, m.minY) + 2, m.z];
    if (!api.taskDone('gate')) return [LIFE.GATE[0], 1.5, LIFE.GATE[1]];
    return [LIFE.TREE[0], 1.5, LIFE.TREE[1] + 4];
  },

  finale: {
    message: '🌳 Everyone gather at the tree of life!',
    beacon: [0, 3, -30],
    inZone(p) { return Math.hypot(p.pos.x - LIFE.TREE[0], p.pos.z - (LIFE.TREE[1] + 3)) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !LIFE.told) {
        LIFE.told = true;
        api.story([
          { scene:'orchard', art: '🌳', title: 'The river and the tree', text: 'And he shewed me a pure river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb. In the midst of the street of it, and on either side of the river, was there the tree of life, which bare twelve manner of fruits, and yielded her fruit every month: and the leaves of the tree were for the healing of the nations.', ref: 'Revelation 22:1–2' },
          { scene:'gift', art: '💛', title: 'From the garden to the garden', text: 'In the first garden the way to the tree of life was shut. Jesus, the Lamb, opened it. We don\'t earn it with points: it is God\'s gift to everyone who trusts Him.' },
          { scene:'glory', art: '✨', title: 'No more curse', text: 'And there shall be no more curse: but the throne of God and of the Lamb shall be in it; and his servants shall serve him:', ref: 'Revelation 22:3' },
          { art: '🙏', title: 'Come, Lord Jesus', text: 'He which testifieth these things saith, Surely I come quickly. Amen. Even so, come, Lord Jesus.', ref: 'Revelation 22:20' },
          { art: '💛', title: 'For God so loved the world', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', ref: 'John 3:16' }
        ], () => { LIFE.endT = api.time; api.sfx('win'); });
      }
      return LIFE.endT !== undefined && api.time - LIFE.endT > 2;
    }
  }
};


// Revelation 21:9–10. The island trail and memory stops are our game's staging.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const r=LIFE,build=LEVEL.build,objective=LEVEL.objective;
  r.live=true;r.shown=0;
  LEVEL.liveOpening=true;LEVEL.props=false;
  LEVEL.bounds.minZ=-94;
  r.TREE=[0,-63];r.crossings.push(-31,-47,-63,-79,-86,-90);
  LEVEL.finale.beacon=[0,2,-85];
  LEVEL.finale.message='Jump onto the Bible at the end of the golden street.';
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x,p.pos.z+85)<4.11;
  LEVEL.tasks.push({id:'river',label:'See the river and the tree with John',icon:'🌳',total:1,lockedUntil:'gate'});
  r.memories={
    rainbow:['God promised never again to flood the whole earth.','Genesis 9:11–16'],
    ark:['God remembered Noah and the animals in the ark.','Genesis 8:1'],
    well:['Rebekah drew water even for the camels.','Genesis 24:19–20'],
    Jericho:['The wall fell. Rahab and her family were spared.','Joshua 6:20–25'],
    boat:['Jesus called fishermen to follow Him.','Matthew 4:18–22'],
    tomb:['The tomb was empty. Jesus had risen!','Luke 24:5–6']
  };
  LEVEL.tasks.splice(1,0,{id:'vision',icon:'🌅',label:'Follow the angel to three views',total:3});
  LEVEL.startMessage='';
  LEVEL.onPlay=api=>{
    r.cast=api.visionReaders();
    api.narrate('John saw a new heaven and a new earth. God will live with his people. No more tears. No more death or pain. In our game, retrace your journey on the way to the city.','Revelation 21:1–4');
  };
  LEVEL.readingShot=(api,page)=>({
    city:[.0,6.36,-96,26.6,.29,-.22],
    river:[-.25,1.32,-62.65,7.05,.27,.08],
    orchard:[-.1,4.72,-63,14.67,.21,-.37],
    gift:[-.6,2.2,-62,9.6,.33,.94],
    glory:[0,5.06,-95.4,17.92,.34,.12]
  })[page.scene];
  LEVEL.animateReading=(api,page,t)=>{
    if(['orchard','gift'].includes(page.scene))setFoliage(1);
    if(page.scene==='city'){
      const k=SQ.state.gentleMotion?1:Math.min(1,t/2.23);
      r.city.position.y=9*(1-k*k*(3-2*k));
    }
    if(page.scene==='river'){
      api.readingPose(r.guide,{place:[-1.56,-62.73,.93],talking:true,grip:[[-.42,1.46,.46],[.43,.82,.3]]});
      api.readingPose(r.cast.actors[0].mesh,{place:[.67,-62.47,-1.48],headPitch:-.39,expression:'wonder'});
    }
  };
  LEVEL.build=api=>{
    build(api);
    makeCityStreet(api);
    r.guide=api.storyPerson(0xfffbed,0xe3b956,1.2,{register:false});api.add(r.guide);
    r.route=[[3,16,1],[5,13,2],[6,10,3],[4,7,4],[2,4,5]];
    for(const [x,z,h] of r.route){
      api.box({x,z,h,w:3.1,d:3.1,color:0xf6e0ab,tex:'stone',house:false});
    }
    for(const [x,z] of [[-3,-4],[-5,-7],[-4,-10],[-3,-13]]){
      api.mover({w:2.7,d:2.6,h:.26,color:0xf3d586,path:t=>[x+.45*Math.sin(t+z),.69+.18*Math.sin(2*t),z],speed:1});
    }
    r.views=[[-3.5,0,30,'Listen to the angel'],[2,5,4,'Look toward the city'],[-4,0,-16,'Look at the gates']];
    const guide=()=>{
      r.guide.visible=r.shown<3;
      if(!r.guide.visible)return;
      const [x,y,z]=r.views[r.shown];
      r.guide.position.set(r.shown?x:x-1.45,y,z-.85);
    };
    guide();
    r.views.forEach(([x,y,z,label],i)=>{
      api.interact({x,y,z,label,r:2.1,vRange:.7,priority:9,available:()=>r.shown===i,
        use(){
          if(r.shown!==i)return;
          r.shown++;api.task('vision');api.bell(i+2);guide();
          if(i===0)api.narrate('An angel carried John in the Spirit to a great, high mountain to show him the holy city.','Revelation 21:9–10');
          if(i===1){
            api.story([{scene:'city',title:'New Jerusalem',text:'From the high mountain the angel showed John the holy city, coming down out of heaven from God. It shone with the glory of God.',retelling:'Revelation 21:9–11'}],()=>{
              r.descent=1;r.city.position.y=0;
            });
          }
          if(i===2){
            r.guide.position.set(0,.25,-63.88);r.guide.visible=true;
            api.narrate('Each gate was a single pearl. The gates never close. The glory of God lights the city, and the Lamb is its lamp.','Revelation 21:21–25');
          }
        }});
    });
  };
  LEVEL.playHint=()=>r.riverSeen?'Follow the gold street · Jump onto the Bible.':LEVEL.gatePassed?'Meet the angel on the bridge at the tree · Action':['Action by the angel under the rainbow.','Climb the five steps on the right. Use Action at the top.','Cross by the floating stones or walk the bank. Action by the angel.','Go through the open gate.'][r.shown];
  LEVEL.objective=api=>{
    if(r.riverSeen)return null;
    if(LEVEL.gatePassed)return [0,2,-63];
    if(r.shown>=3)return objective(api);
    const [x,y,z]=r.views[r.shown];return [x,y+2,z];
  };
  LEVEL.finale.onStart=()=>r.cast?.end();
}


// A clear central crossing and two optional lines of jewels. Neither
// score nor the memories earn entry to the city (Revelation 22:17).
function makeCityStreet(api){
  const r=LIFE,T=api.THREE;
  const pearl=api.mat(0xfff9eb),gold=api.mat(0xebb851);
  const part=(geo,m,x,y,z,parent)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);
    if(parent)parent.add(o);else api.add(o);return o;
  };
  const jewels=[0xc25c61,0x427dc9,0x7de2d1,0x1aa587,0xf4a485,0xdd4c38,0xe7cf57,0x7fd4c8,0xffb848,0x95c078,0x925e99,0x9467bc];
  r.gems=[];r.last=[];LEVEL.readingObstacles=[];
  for(const dir of [-1,1]){
    // Three pearl arches on each side echo the four faces of the city.
    for(const z of [-36,-55,-75]){
      const x=dir*15.46;
      const arch=part(new T.TorusGeometry(2.72,.51,8,24,Math.PI),pearl,x,4.11,z);
      arch.rotation.y=Math.PI/2;
      for(const s of [-1,1]){
        part(new T.CylinderGeometry(.44,.63,4.2,10),pearl,x,2.1,z+2.72*s);
        part(new T.CylinderGeometry(.69,.76,.42,10),gold,x,4.08,z+2.72*s);
      }
      part(new T.SphereGeometry(.77,12,8),pearl,x,7.04,z);
    }
    const x=dir*3.8;
    for(let j=0;j<3;j++)part(new T.SphereGeometry(.49,12,8),pearl,x,1.16+j*1.54,-23.08);
    for(const z of [-33,-44,-53,-72,-85])api.tree(dir*11.7,z,.82,z%2?0x68aa71:0xf1c89e);
    const track=[[4.01,-29,.91],[7.37,-32.14,1.79],[5.32,-36.12,2.77],[3.33,-40.04,3.53],[5.17,-44.25,2.7],
      [8.13,-47.49,1.8],[5.71,-51.11,2.78],[3.03,-54.64,3.41],[5.12,-58.67,2.25],[2.12,-60.48,1.29]];
    for(const [j,[u,z,h]] of track.entries()){
      const x=u*dir,color=jewels[(dir<0?0:6)+Math.min(j,5)];
      const pad=api.box({x,z,w:2.82,d:2.77,h:.42,y:h-.42,house:false,color:0xe9cca3,tex:'stone'});
      const base=part(new T.CylinderGeometry(1.15,.83,.29,8),api.mat(color),x,h-.43,z);
      const diamond=part(new T.OctahedronGeometry(.39),api.mat(color),x,h+.97,z);
      LEVEL.readingObstacles.push(pad.mesh,diamond,base);
      r.gems.push({pad,diamond,dir,x,z,h});
    }
  }
  for(const x of [-9.11,0,9.11]){
    part(new T.TorusGeometry(2.86,.46,8,22,Math.PI),pearl,x,5.37,2.61,r.city);
    for(const d of [-1,1])part(new T.CylinderGeometry(.48,.61,5.4,10),pearl,x+2.86*d,2.69,2.61,r.city);
    part(new T.SphereGeometry(.73,12,8),pearl,x,8.24,2.61,r.city);
  }
  for(const [j,[x,z,h]] of [[-2.18,-66.75,1.11],[1.99,-68.96,1.95],[4.42,-72.44,2.81],[1.04,-75.21,3.52],
    [-3.31,-76.38,2.56],[-4.47,-80.44,1.65],[-2.18,-82.28,1.28]].entries()){
    const pad=api.box({x,z,w:2.72,d:2.61,h:.42,y:h-.42,house:false,tex:'stone',color:0xe5ba65});
    const leaf=part(new T.SphereGeometry(.48,10,7),api.mat([0x2b9f5b,0x3ac38a,0x78ab49][j%3]),x,h+.05,z);
    leaf.scale.set(.8,.16,1.6);leaf.rotation.y=(j%2?1:-1)*.7;
    LEVEL.readingObstacles.push(pad.mesh,leaf);
    r.last.push({x,z,h,pad,leaf});
  }
  // The open city is shown from both the mount and the end of the street.
  const glow=new T.MeshBasicMaterial({color:0xfff3bb});
  for(let i=-4;i<=4;i++){
    const beam=part(new T.BoxGeometry(.073,2.06+.28*(4-Math.abs(i)),.069),glow,Math.sin(i*.217)*3.25,5.5+3.25*Math.cos(i*.217),3.25,r.city);
    beam.rotation.z=-i*.217;
  }
  part(new T.BoxGeometry(3.21,.71,1.85),pearl,0,2.71,3.21,r.city);
  part(new T.BoxGeometry(2.79,3.31,.68),pearl,0,4.21,2.86,r.city);
  for(const d of [-1,1]){
    part(new T.BoxGeometry(.45,2.1,2.03),gold,d*1.46,3.24,3.45,r.city);
    part(new T.BoxGeometry(.29,2.7,.38),gold,d*1.21,4.54,2.79,r.city);
  }
  for(let j=0;j<4;j++)part(new T.BoxGeometry(4.85-j*.3,.6,2.96-j*.28),pearl,0,.36+.59*j,3.2,r.city);
  api.interact({x:0,y:.25,z:-63,r:3.34,vRange:1.21,priority:14,label:'See the river of life',
    available:p=>LEVEL.gatePassed&&!r.riverSeen&&p.onGround,
    use(){
      if(r.riverSeen)return;
      r.riverSeen=true;setFoliage(1);
      api.story([{scene:'river',title:'On both banks',text:'The angel showed John the river of life, clear as crystal. The tree of life grew on both sides. It bore twelve kinds of fruit, and its leaves were for the healing of the nations.',retelling:'Revelation 22:1–2'}],()=>{
        r.guide.visible=false;api.task('river');
        api.narrate('There was no temple in the city. The Lord God Almighty and the Lamb are its temple. God’s servants will see his face.','Revelation 21:22 and 22:3–4');
      });
    }});
  api.camZone({minX:-13,maxX:13,minZ:-75,maxZ:-54,height:9.83,back:13.36,yaw:-.6});
  // The finish remains beyond the canopy. Leaves turn translucent while
  // a player passes underneath, with no pop or hidden platform collision.
  r.crown.scale.set(.88,.48,.86);
  r.canopy=[r.crown,r.boughs,...r.fruit];
  r.alpha=1;
  for(const m of r.canopy)m.material=m.material.clone();
  for(const [i,f] of r.fruit.entries()){
    f.scale.set(1.18,1+(i%3)*.42,1.16);
    const leaf=part(new T.SphereGeometry(.17,7,5),api.mat(0xaaca4c),.11,.28,0,f);
    leaf.scale.set(1.46,.38,.7);leaf.rotation.z=.46;leaf.material=leaf.material.clone();r.canopy.push(leaf);
  }
}
function setFoliage(opacity){
  const r=LIFE;
  if(opacity===r.alpha)return;
  r.alpha=opacity;
  for(const m of r.canopy){
    const mat=m.material;
    if(mat.transparent!==(opacity<1)){
      mat.transparent=opacity<1;mat.depthWrite=opacity===1;mat.needsUpdate=true;
    }
    mat.opacity=opacity;
  }
}
function cityWalk(api,dt){
  const r=LIFE,ps=api.activePlayers();
  if(!LEVEL.gatePassed)return;
  const target=ps.some(p=>p.pos.z<-63.8&&p.pos.z>-82)?.16:1;
  const next=r.alpha+(target-r.alpha)*Math.min(1,dt*12);
  setFoliage(Math.abs(next-target)<.006?target:next);
  for(const lane of [r.gems,r.last])for(const b of lane){
    if(b.hit)continue;
    if(b.diamond)b.diamond.rotation.y=api.time*1.83;
    if(!ps.some(p=>p.onGround&&p.standingOn===b.pad.platform))continue;
    b.hit=true;
    if(b.diamond)b.diamond.visible=false;
    if(b.leaf)b.leaf.material=api.mat(0xfff8df);
    api.puff(b.x,b.h+.35,b.z,0xffdb6a,6);api.bell(b.leaf?r.last.indexOf(b):2);
    if(b.dir&&r.gems.filter(g=>g.dir===b.dir).every(g=>g.hit)){
      api.teamDiscovery('bank'+b.dir,b.dir<0?'West bank':'East bank');
    }
    if(b.leaf&&r.last.every(a=>a.hit))api.teamDiscovery('street','Golden street');
  }
}
