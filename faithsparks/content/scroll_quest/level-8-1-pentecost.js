/* =====================================================================
 * LEVEL 8-1: GOOD NEWS FOR MANY NATIONS  (Acts 2)
 * ---------------------------------------------------------------------
 * Jerusalem on the day of Pentecost. Walk toward -z:
 *   The house     (z 46..38)  the disciples' house: the rushing wind and the tongues like fire (cards first)
 *   Three lanes   (z 34..8)   visitors "out of every nation" (Acts 2:5) are spread through the city:
 *                             left over the rooftops and planks, the middle through the market's turning
 *                             beams, the right up a terrace and a slow lift. Run past a visitor and they
 *                             go to hear the good news.
 *   The temple    (z -6..-20) the lanes meet at the great steps; Peter preaches on a temple porch
 *                             (Acts 2 doesn't say where: the place is our game's choice)
 * God sends the Holy Ghost; the players hear witnesses. The chapter starts with the ascension in Acts 1.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const PENT = {
  visitors: [],
  flames: [],
  steps: [],
  PORCH: [0, -14],
  told: false
};

const LEVEL = {
  id: '8-1',
  bibleConnection: {"passage": "Acts 2", "text": "God poured out His Holy Spirit, people heard in their own languages, and Peter proclaimed the risen Jesus. The streets and the temple porch are our game’s setting. The Spirit gave the disciples their words."},
  world: 'World 8-1',
  title: 'Good News for Many Nations',
  town: true,
  leafIcon: '🕊️',
  leafColor: 0xf8fafc,
  spawn: [0, 40],
  bounds: { minX: -19, maxX: 19, minZ: -24, maxZ: 48 },
  approach: ['stones', 'log', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Visitors from every nation are in Jerusalem (Acts 2:5). Our game\'s idea: help them find the way to hear the good news!',

  intro: [
    { text: 'And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.', ref: 'Acts 2:4' },
    { text: 'And it shall come to pass, that whosoever shall call on the name of the Lord shall be saved.', ref: 'Acts 2:21' }
  ],

  introStory: [
    { art: '🌬️', title: 'A rushing mighty wind', text: 'And when the day of Pentecost was fully come, they were all with one accord in one place. And suddenly there came a sound from heaven as of a rushing mighty wind, and it filled all the house where they were sitting.', ref: 'Acts 2:1–2' },
    { art: '🔥', title: 'Tongues like as of fire', text: 'And there appeared unto them cloven tongues like as of fire, and it sat upon each of them. And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.', ref: 'Acts 2:3–4' }
  ],

  tasks: [
    { id: 'visitors', icon: '🌍', label: 'Help the visitors find the way', total: 6 },
    { id: 'porch', icon: '🏛️', label: 'Climb the temple steps', total: 1 }
  ],

  memoryVerse: { text: 'And it shall come to pass, that whosoever shall call on the name of the Lord shall be saved.', ref: 'Acts 2:21' },

  ending: {
    verse: { text: 'For the promise is unto you, and to your children, and to all that are afar off, even as many as the Lord our God shall call.', ref: 'Acts 2:39' },
    message: 'God poured out His Spirit, and the good news about Jesus began to go to every nation.'
  },

  quiz: [
    { q: 'What sound came from heaven on the day of Pentecost?', ref: 'Acts 2:2', options: ['Thunder', 'A rushing mighty wind', 'Trumpets'], answer: 1 },
    { q: 'How did the visitors hear the disciples speak?', ref: 'Acts 2:6', options: ['Each in his own language', 'Only in Greek', 'In whispers'], answer: 0 },
    { q: 'About how many people were added that day?', ref: 'Acts 2:41', options: ['Twelve', 'About three thousand', 'Five hundred'], answer: 1 }
  ],

  music: {
    bpm: 120,
    notes: [67, 71, 74, 0, 72, 71, 69, 0, 67, 69, 71, 72, 74, 0, 0, 0,
            76, 74, 72, 0, 71, 72, 74, 0, 72, 71, 69, 71, 67, 0, 0, 0],
    bass: [43, 43, 48, 48, 50, 50, 43, 43]
  },

  /* ---------- ground: city lanes and squares ---------- */
  terrain(x, z) { return Math.sin(x * 0.29) * Math.cos(z * 0.23) * 0.08; },
  groundColor(x, z, h) {
    if (z < -5) return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xe2d6bc : 0xd8cbb0;     // temple paving
    return (Math.floor(x / 1.5) + Math.floor(z / 1.5)) % 2 ? 0xc4ad86 : 0xb9a17b;            // city lanes
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const house = (x, z, w, d, h) => api.box({ x, z, w, d, h, color: 0xd1bb92 });

    // --- the disciples' house; small flames of light over the twelve (shown at the start) ---
    house(0, 46, 10, 4, 3.4);
    for (let i = 0; i < 6; i++) {
      const x = -5 + i * 2, z = 42.6;
      const m = api.person([0x7c2d12, 0x1e3a8a, 0x166534, 0xa16207, 0x6b21a8, 0x9f1239][i], 0xe7e5e4, 1, { beard: i % 2 === 0 });
      const live=window.SQJourney&&!LEVEL.excursion;
      const px=live?(i%2?1:-1)*(3+Math.floor(i/2)*.28):x;
      const pz=live?39.8-Math.floor(i/2)*1.85:z;
      m.position.set(px,0,pz);if(live)m.rotation.y=i%2?-1.2:1.2;api.add(m);
      const f = new T.Mesh(new T.ConeGeometry(0.16, 0.42, 8), new T.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.9 }));
      f.position.set(px, 2.35, pz); api.add(f); PENT.flames.push(f);
      f.userData.sqHalo={color:0xffaf55,scale:.85,opacity:.22,pulseSpeed:3};
    }
    api.armor('sword', 0, 37);                       // the sword of the Spirit, which is the word of God

    // --- the house rows between the three lanes (alleys let you cross) ---
    [[-5, 30], [-5, 21.5], [-5, 13], [5, 30], [5, 21.5], [5, 13]].forEach(([x, z]) => house(x, z, 3, 6, 3.2));

    PENT.chapter = !!window.SQJourney && !LEVEL.excursion;
    // In the chapter the party plays the visitors. Each street has a disciple to listen to.
    // In the original excursion a visitor stands in the lane; runs off to the temple when someone passes
    const visitor = (x, z, i) => {
      const y = api.groundAt(x, z);
      const witness = PENT.chapter && i % 2 === 0;
      const m = witness ? api.storyPerson(0x206695, 0xf4d17b, 1, { beard: true }) : api.crowdPerson(i + 60, [0xbe123c, 0x0e7490, 0x4d7c0f, 0x7c3aed, 0xb45309, 0x1d4ed8][i], [0xfde68a, 0xf5f5f4, 0xfca5a5, 0xbae6fd, 0xd9f99d, 0xfbcfe8][i]);
      m.position.set(x, y, z); api.add(m);
      const v = { m, x, z, y, heard: false, slot: [-4.5 + i * 1.8, -16.4] };
      PENT.visitors.push(v);
      if (witness) {
        v.witness = true;
        v.listen = api.interact({ x, y, z, r: 2.6, vRange: 1.8, priority: 12,
          label: 'Listen to the disciple', available: () => !PENT.entry&&!v.heard&&!api.taskDone('porch'),
          use(p) {
            if(PENT.listener){
              v.heard=true;
              const regions=['people from Mesopotamia','visitors from Egypt','visitors from Rome'];
              api.narrate('Here too, '+regions[i/2]+' heard God’s wonderful works in their own language.','Acts 2:6–11');
              if(PENT.visitors.every(q=>!q.witness||q.heard))api.teamDiscovery('every-street','Three streets in Jerusalem');
              return;
            }
            PENT.listener = p;
            v.heard = true;
            m.rotation.y = Math.atan2(p.pos.x - x, p.pos.z - z);
            p.facing = m.rotation.y + Math.PI;
            api.sfx('page');
            api.task('visitors');
            PENT.porchZone.show(true);
            api.story([
              { art: '👂', title: (p.storyName || 'Visitor') + ' · Acts 2:7–11 retold', text: 'A Galilean! Yet I hear him telling of God’s wonderful works in the language of my home!' },
              { art: '🏛️', title: 'What does this mean?', text: 'Some in the crowd laughed and said the disciples were drunk. Peter stood up with the eleven. Go up the steps to hear his answer.' }
            ], () => { PENT.gather = true; });
          }
        });
      }
    };

    // --- left lane: rooftops and two planks ---
    house(-11, 28, 6, 5, 3);
    api.box({ x: -7.6, z: 32.4, w: 1.6, d: 1.6, h: 1.1, color: 0x8b6b45 });
    api.box({ x: -9, z: 32.4, w: 1.4, d: 1.6, h: 2.1, color: 0x8b6b45 });
    api.box({ x: -11, z: 23.6, w: 2, d: 2, h: 0.4, y: 2.8, color: 0xb59a6d });
    api.box({ x: -11, z: 20.8, w: 2, d: 2, h: 0.4, y: 3.0, color: 0xb59a6d });
    house(-11, 15.6, 6, 5, 3.2);
    visitor(-11, 28, 0); visitor(-11, 15.6, 1);
    api.camZone({ minX: -15, maxX: -7, minZ: 13, maxZ: 34, yaw: -0.5, height: 8, back: 12, focus: [-11, 3, 21], pull: 0.4 });
    // the alley drop off the far roof: a pile of sacks to land on (no need, but friendly)
    api.box({ x: -8, z: 12, w: 1.6, d: 1.6, h: 1.4, color: 0x9c7a4a });

    // --- middle lane: the market's turning beams ---
    api.sweeper({ x: 0, z: 26, length: 5, speed: 1.3 });
    api.sweeper({ x: 0, z: 15, length: 5, speed: 1.6 });
    [[-2, 30.5], [2, 19.8]].forEach(([x, z]) => {
      api.box({ x, z, w: 1.4, d: 1.2, h: 0.9, color: 0x92400e });
      const awn = new T.Mesh(new T.BoxGeometry(1.8, 0.1, 1.6), api.mat(0xfbbf24)); awn.position.set(x, 2.1, z); api.add(awn);
    });
    visitor(0, 21.5, 2); visitor(0, 10.5, 3);

    // --- right lane: a terrace and a slow lift up a tower ---
    api.box({ x: 8, z: 29.6, w: 1.6, d: 1.6, h: 1.1, color: 0x8b6b45 });
    api.box({ x: 11, z: 26, w: 5, d: 5, h: 2.2, color: 0xc9b089, house: false });
    api.box({ x: 11, z: 15, w: 3, d: 3, h: 3.6, color: 0xb8996e, house: false });
    api.mover({ w: 1.8, h: 0.3, d: 1.8, color: 0xa0703c, path: [[8.4, 0, 15], [8.4, 3.3, 15]], speed: 1.4, wait: 1.2 });
    visitor(11, 26, 4); visitor(11, 15, 5);
    api.camZone({ minX: 7, maxX: 15, minZ: 11, maxZ: 19, yaw: 0.45, height: 8, back: 12, focus: [11, 3.6, 15], pull: 0.4 });

    // --- the temple: great steps up to a porch (Acts 2 doesn't name the place: our game's choice) ---
    api.box({ x: 0, z: -7.6, w: 14, d: 2.4, h: 1.0, color: 0xe7e0cf, house: false });
    api.box({ x: 0, z: -10, w: 12, d: 2.4, h: 2.0, color: 0xe7e0cf, house: false });
    api.box({ x: 0, z: -15.4, w: 14, d: 8.4, h: 3.0, color: 0xe7e0cf, house: false });
    for (let i = 0; i < 6; i++) { const c = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 3.6, 12), api.mat(0xf5f0e6)); c.position.set(-6 + i * 2.4, 3 + 1.8, -19); api.add(c); }
    const roof = new T.Mesh(new T.BoxGeometry(15, 0.4, 2.4), api.mat(0xe7e0cf)); roof.position.set(0, 6.8, -19); api.add(roof);
    const peter = PENT.peter = api.person(0x1e3a8a, 0xe7e5e4, 1.05, { beard: true }); peter.position.set(0, 3, -17.6); api.add(peter);
    PENT.porchZone = api.zone({ hidden: PENT.chapter, x: PENT.PORCH[0], z: PENT.PORCH[1], y: 3, r: 2.2, time: 0.6, color: 0xfde68a,
      onDone(helpers) {
        if(PENT.chapter)LEVEL.stand(api,helpers[0]);
        api.task('porch'); helpers.forEach((p) => api.servant(p, 3)); } });

    // --- fragments ---
    // 1: the pool of Bethesda (the Fisherman nets it)
    const pool = new T.Mesh(new T.CircleGeometry(2.2, 24), new T.MeshLambertMaterial({ color: 0x3b82c4, transparent: true, opacity: 0.85 }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(-14, 0.06, 2); api.add(pool);
    api.fragment({ x: -14, z: 2, y: 0.5, net: true });
    // 2: a high pillar by the square (only the Scribe jumps that high)
    api.box({ x: 13, z: 2, w: 3, d: 3, h: 5, color: 0xd6c9a8, house: false });
    api.box({ x: 10.5, z: 2, w: 1.6, d: 1.6, h: 2.0, color: 0x8b6b45 });
    api.fragment({ x: 13, z: 2, y: 5 + 1.3 });
    // 3: the Builder makes steps up to the disciples' roof
    [[6.2, 43.4, 1.2], [6.2, 45.4, 2.3]].forEach(([x, z, top]) => PENT.steps.push(api.box({ x, z, w: 1.6, d: 1.6, h: 0.35, y: top - 0.35, hidden: true, color: 0xa0703c })));
    const planks = new T.Mesh(new T.BoxGeometry(1.4, 0.4, 2), api.mat(0xa0703c)); planks.position.set(8, 0.2, 40); api.add(planks);
    api.interact({
      x: 8, z: 40, r: 2.2, label: 'Build steps',
      can: (p) => (p.role.id === 'builder' ? true : 'Some planks. The Builder could make steps up to the roof (Tab / RB to switch).'),
      use(p) { this.remove(); planks.visible = false; PENT.steps.forEach((s) => s.show(true)); api.sfx('build'); api.servant(p, 3); }
    });
    api.fragment({ x: 2.5, z: 46, y: 3.4 + 1.3 });

    // --- Golden Scroll course along the east wall ---
    api.course([
      { x: 16.4, z: 40, top: 1.1, kind: 'block' },
      { x: 17.0, z: 36.8, top: 2.1, kind: 'float' },
      { x: 16.4, z: 33.6, top: 3.0, kind: 'crumble' },
      { x: 17.0, z: 30.4, top: 3.8, kind: 'float' },
      { x: 16.4, z: 27.2, top: 4.6, kind: 'crumble' },
      { x: 17.0, z: 24.0, top: 5.0, kind: 'spring' },
      { x: 16.4, z: 20.8, top: 9.2, kind: 'float' },
      { x: 17.0, z: 17.6, top: 9.8, kind: 'crumble' },
      { x: 16.4, z: 14.4, top: 10.4, kind: 'float' }
    ]);

    api.leaves([[0, 34], [-7.6, 32.4, 1.1], [-11, 26, 3], [-11, 23.6, 3.2], [-11, 20.8, 3.4], [0, 28], [0, 23.6], [0, 17], [0, 12.6],
      [8, 29.6, 1.1], [11, 24, 2.2], [8.4, 16.6, 1], [0, 4], [0, -2], [0, -7.6, 1], [0, -10, 2]]);
  },

  onPlay(api) {
    if (!PENT.chapter) return;
    PENT.entry='hill';
    PENT.cast=api.storyCast(['Peter','John','James','Andrew'].map((name,i)=>({
      name,robe:[0x1e3a8a,0x955126,0x20735b,0x744779][i],scarf:0xffe1a8
    })),{allowSwap:true});
    api.narrate('For forty days after he rose, Jesus showed his apostles that he was alive. He told them to wait in Jerusalem for the Father’s promise.','Acts 1:1–5');
  },
  travelers(api){
    PENT.cast = api.storyCast(['Egypt','Rome','Crete','Arabia'].map((home,i) => ({
      name: 'Visitor from ' + home, robe: [0x9d4635,0x468644,0x8047a9,0xb46920][i],
      scarf: [0xfef1da,0xe2c987,0xc5edf5,0xf2cead][i], look: { beard: i===1 }
    })), { allowSwap: true });
  },

  update(api, dt) {
    PENT.flames.forEach((f, i) => { f.scale.y = 1 + Math.sin(api.time * 9 + i) * 0.15; });
    PENT.visitors.forEach((v) => {
      if (PENT.chapter) {
        if (v.witness) {
          api.posePerson(v.m, { dt, expression: v.heard ? 'joy' : 'calm', cheer: v.heard });
          return;
        }
        if (!PENT.gather) return;
        if (!v.heard) { v.heard = true; v.walkT = api.time; }
      }
      if (v.heard) {
        if (v.walkT !== undefined) {                     // walk (quickly) to the temple porch
          const k = Math.min(1, (api.time - v.walkT) / 4);
          const x = v.x + (v.slot[0] - v.x) * k, z = v.z + (v.slot[1] - v.z) * k;
          const y = api.groundAt(x,z);
          v.m.position.set(x, Math.max(y, v.m.position.y - dt*9), z);
          v.m.rotation.y = k < 1 ? Math.atan2(v.slot[0]-v.x, v.slot[1]-v.z) : Math.PI;
          if (k >= 1) v.walkT = undefined;
        }
        return;
      }
      const p = api.near(v.x, v.z, 2.2).find((q) => Math.abs(q.pos.y - v.y) < 2);
      if (!p) return;
      v.heard = true; v.walkT = api.time;
      api.task('visitors'); api.servant(p, 4, 'for helping a visitor find the way!'); api.sfx('coin');
      api.puff(v.x, v.y + 1.4, v.z, 0xfde68a, 10);
      if (api.taskCount('visitors') === 1) api.toast('🌍 "Every man heard them speak in his own language" (Acts 2:6)! Off they go to the temple.', 4000);
    });
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const v = PENT.visitors.filter((q) => PENT.chapter ? q.witness && !PENT.listener : !q.heard).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0];
    if (v) return [v.x, v.y + 2, v.z];
    return [PENT.PORCH[0], 4.5, PENT.PORCH[1]];
  },

  finale: {
    message: '🏛️ Everyone up the temple steps to hear Peter! (Where he preached is our game\'s guess.)',
    beacon: [0, 5, -14],
    inZone(p) { return Math.hypot(p.pos.x - PENT.PORCH[0], p.pos.z - PENT.PORCH[1]) < 5.5 && p.pos.y > 2.5; },
    onStart() { PENT.cast?.end(); },
    onUpdate(api, t) {
      if (t > 0.5 && !PENT.told) {
        PENT.told = true;
        if(api.storyPart?.('sermon',()=>{PENT.endT=api.time;api.sfx('win');}))return false;
        api.story([
          { art: '📣', title: 'Peter preaches', text: 'Then Peter said unto them, Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins, and ye shall receive the gift of the Holy Ghost.', ref: 'Acts 2:38' },
          { art: '🙌', title: 'Three thousand', text: 'Then they that gladly received his word were baptized: and the same day there were added unto them about three thousand souls.', ref: 'Acts 2:41' },
          { art: '🌍', title: 'For every nation', text: 'That day the good news about Jesus began to go out to people from every nation and every language. God still calls people from all over the world, and children too.' },
          ...(api.shownRef('Acts 2:21') ? [] : [{ art: '🕊️', text: 'And it shall come to pass, that whosoever shall call on the name of the Lord shall be saved.', ref: 'Acts 2:21' }])
        ], () => { PENT.endT = api.time; api.sfx('win'); });
      }
      return PENT.endT !== undefined && api.time - PENT.endT > 2;
    }
  }
};


// The porch location and raised speaking place are part of the game.
// Acts 2:14–41 records what Peter said and how the hearers responded.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const r=PENT,build=LEVEL.build,objective=LEVEL.objective,update=LEVEL.update;
  LEVEL.liveOpening=true;delete LEVEL.approach;LEVEL.spawn=[0,83];LEVEL.bounds.maxZ=88;
  LEVEL.tasks[0].lockedUntil='hill';
  LEVEL.tasks.unshift({id:'hill',label:'Join the disciples on the Mount of Olives',icon:'🕊',total:1});
  const ground=LEVEL.terrain,soil=LEVEL.groundColor;
  LEVEL.terrain=(x,z)=>ground(x,z)+Math.max(0,Math.min(2.2,(z-48)*.26,(84-z)*.1));
  LEVEL.groundColor=(x,z,h)=>z>50?(Math.abs(x)<2.5?0xdfbe87:0x90ac71):soil(x,z,h);
  LEVEL.tasks.push({id:'speak',icon:'📣',label:'Stand with the eleven',total:1,lockedUntil:'porch'},
    {id:'reply',icon:'💬',label:'Answer the crowd',total:1,lockedUntil:'speak'});
  LEVEL.stand=(api,lead)=>{
    r.cast.end();r.peter.visible=false;
    r.cast=api.storyCast(['Peter','John','James','Andrew'].map((name,i)=>({
      name,robe:[0x1e3a8a,0x955126,0x20735b,0x744779][i],scarf:0xffe1a8,look:{beard:true}
    })),{assign(i,ps){
      if(!ps.includes(lead))lead=ps[0];
      return i?ps.filter(p=>p!==lead)[i-1]:lead;
    },pose:i=>({talking:i===0&&r.spoken,expression:'listen'})});
    r.place.show(true);api.refreshHUD();
    api.toast('Stand with Peter and the eleven. Jump onto the left step.',3300);
  };
  LEVEL.build=api=>{
    build(api);
    const T=api.THREE;
    r.flames.forEach(f=>f.visible=false);
    r.breeze=new T.Group();api.add(r.breeze);r.breeze.visible=false;
    for(let i=0;i<4;i++){
      const arc=new T.Mesh(new T.TorusGeometry(2.2+i*.65,.025,4,30,2.25),new T.MeshBasicMaterial({
        color:0xfff1c5,transparent:true,opacity:.45,depthWrite:false
      }));
      arc.rotation.x=1.54+i*.07;arc.rotation.z=i*1.44;arc.position.set(0,1.36+i*.35,38);
      r.breeze.add(arc);
    }
    const actor=(x,z,scarf)=>{
      const m=api.storyPerson(0xfff5dd,scarf,1.1,{register:false,beard:true});
      m.position.set(x,api.terrain(x,z),z);api.add(m);return m;
    };
    r.jesus=actor(0,55,0x914330);
    r.messengers=[actor(-2,54,0xfffcf0),actor(2,54,0xfffcf0)];r.messengers.forEach(m=>m.visible=false);
    for(const s of [-1,1])for(const z of [57,64,72,81])api.tree(s*(9+Math.sin(z)*2),z,1.2,0x5e865f);
    r.path=[[-3.7,78,.86],[-6.3,74,1.68],[-4.4,69.7,2.42],[-6.05,65.3,1.8],[-3.42,61.4,.93]];
    for(const b of r.path){
      const [x,z,h]=b;
      api.rockBox({x,z,w:2.95,d:3.12,h:h+.44,y:api.terrain(x,z)-.44,color:0xc0a17e});
      b[2]+=api.terrain(x,z);api.leaves([[x,z,b[2]+.92]]);
    }
    const cloud=r.cloud=new T.Group();cloud.position.set(0,8.1,54);api.add(cloud);
    for(let i=-3;i<=3;i++){
      const m=new T.Mesh(new T.SphereGeometry(1.35,12,7),new T.MeshBasicMaterial({color:i%2?0xfff4d9:0xfffaf2}));
      m.position.set(i*1.01,.52*Math.cos(i*1.6),Math.abs(i)*.15);m.scale.set(1.3,.71,1.24);cloud.add(m);
    }
    r.view=api.camZone({minX:-10,maxX:10,minZ:51,maxZ:62,focus:[0,5.8,55],height:5.8,back:12,pull:.78});
    api.interact({x:0,z:56.4,r:4.3,priority:32,label:'Hear Jesus’ promise to his witnesses',
      available:()=>r.entry==='hill',can:()=>api.canEnterSection()||'Come with hands free.',
      use(){
        if(!api.enterSection({minX:-7,maxX:7,minZ:56,maxZ:62},[0,2.32,59],'Mount of Olives'))return;
        r.entry='cloud';r.since=api.time;LEVEL.hideCheckpoint=true;
        api.narrate('Jesus promised them power when the Holy Spirit came. They would be his witnesses to the ends of the earth. A cloud took him out of their sight.','Acts 1:8–9');
      }});
    // Join the raised streets at their existing roof levels.
    for(const x of [-9,9]){
      const z=x<0?27.7:25.8,h=x<0?3.2:2.31;
      api.leaves([[x,z,h+1]]);
    }
    for(const [x,z,h] of [[-7.24,27.6,3.02],[-5,25.9,3.21],[4.22,24.9,1.08],[7.36,25.5,1.65]]){
      api.box({x,z,w:2.07,d:2.15,y:h-.38,h:.38,house:false,color:0x3a988c,tex:'cloth'});
    }
    r.place=api.box({x:-4,z:-13.5,w:3,d:3,y:3,h:1.3,hidden:true,color:0xc99844,tex:'stone',house:false});
    api.interact({x:-4,y:4.3,z:-13.5,r:2.1,vRange:.6,label:'Tell what happened to Jesus',
      available:p=>api.taskDone('porch')&&!r.spoken&&p.onGround,
      use(){
        r.spoken=true;api.task('speak');
        api.story([{title:'Peter stood with the eleven',text:'These people were not drunk. God had poured out his Spirit as Joel had foretold. Jesus was crucified, but God raised him up. The apostles had seen him alive!',retelling:'Acts 2:14–36'}],
          ()=>api.narrate('The people were cut to the heart. They asked Peter and the apostles, “What shall we do?”','Acts 2:37'));
      }});
    api.interact({x:4.5,y:3,z:-16.4,r:2.65,vRange:1.1,label:'Answer the listeners',
      available:()=>r.spoken&&!api.taskDone('reply'),
      use(){
        api.story([{title:'Peter answered',text:'Peter told them to repent and be baptized in the name of Jesus Christ for the forgiveness of sins. They would receive the gift of the Holy Spirit.',retelling:'Acts 2:38–39'}],
          ()=>{r.answered=true;api.task('reply');r.peter.visible=true;});
      }});
  };
  LEVEL.update=(api,dt)=>{
    if(r.entry==='hill'){
      api.posePerson(r.jesus,{dt,expression:'listen',talking:true});
      for(const stone of r.path)if(api.near(stone[0],stone[1],1.64).some(p=>p.onGround&&Math.abs(p.pos.y-stone[2])<.13))stone.hit=true;
      if(r.path.every(b=>b.hit)&&!r.high){r.high=true;api.teamDiscovery('olivet','Olive ridge');}
      return;
    }
    if(r.entry==='cloud'){
      const t=api.time-r.since,u=Math.min(1,Math.max(0,(t-.55)/3));
      r.jesus.position.y=api.terrain(0,55)+5.77*u*u;
      api.posePerson(r.jesus,{dt,expression:'listen',grip:[[-.74,1.5,.2],[.74,1.5,.2]]});
      if(t>=3.26&&!r.messengers[0].visible){
        r.jesus.visible=false;
        r.messengers.forEach(m=>m.visible=true);
        api.narrate('Two men in white said Jesus would return in the same way. The apostles went back to Jerusalem and prayed together.','Acts 1:10–14');
      }
      if(t>5.55&&api.canEnterSection()){
        r.since=api.time;
        r.messengers.forEach(m=>m.visible=false);r.cloud.visible=false;
        api.enterSection(null,[0,.1,42],'Jerusalem');
        r.flames.forEach(f=>f.visible=true);
        api.task('hill');
        api.narrate('At Pentecost a sound like a mighty wind filled the house. Tongues like fire rested on each one. The Holy Spirit gave them other languages.','Acts 2:1–4');
        LEVEL.travelers(api);r.entry=null;
      }
      return;
    }
    if(!api.settings.gentle&&api.time-r.since<3.65){
      r.breeze.visible=true;r.breeze.children.forEach(m=>m.rotation.z+=dt*1.85);
    }else r.breeze.visible=false;
    update(api,dt);
  };
  LEVEL.objective=api=>r.entry?[0,4,55]:!api.taskDone('porch')?objective(api):!r.spoken?[-4,5.8,-13.5]:[4.5,4.5,-16.4];
  LEVEL.playHint=()=>r.entry?r.entry==='hill'?'Action by Jesus · Road or high ridge':'Watch from the hill':
    !r.place?.platform.on&&r.listener?'Meet Peter on the porch · Or hear the other streets':
    !r.listener?'Action at a disciple in any street':
    !r.place?.platform.on||r.answered?'':!r.spoken?'Jump to the gold step · Action to speak':'Action by the listeners on the right.';
  LEVEL.finale.message='Jump onto the Bible on the porch.';
  LEVEL.finale.onUpdate=(api,t)=>{
    if(t>.5&&!r.told){
      r.told=true;
      api.story([{title:'About three thousand',text:'Then they that gladly received his word were baptized: and the same day there were added unto them about three thousand souls.',ref:'Acts 2:41'},
        {title:'A new family',text:'They devoted themselves to the apostles’ teaching, fellowship, breaking bread and prayer. They shared with anyone in need.',retelling:'Acts 2:42–47'}],
        ()=>{r.endT=api.time;api.sfx('win');});
    }
    return r.endT!==undefined&&api.time-r.endT>1;
  };
}
