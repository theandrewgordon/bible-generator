/* =====================================================================
 * LEVEL 3-3: THE PASSOVER  (Exodus 11-12)
 * ---------------------------------------------------------------------
 * Night in Goshen, the Israelite part of Egypt. Walk toward -z:
 *   The rooftops (z 36..9)   get ready to leave in haste: pick up the travel things on the flat
 *                            roofs (steps, a jump across the alley, a slow lift) and in the yard
 *   The lanes    (z 7..-20)  hop the stepping stones over the canal; run past three families
 *                            waiting outside, and they go in and shut the door (Exodus 12:22)
 *   The house    (0, -33)    the blood is on the door posts, as God said (Exodus 12:7): everyone inside
 * God passes over at midnight (told on cards, gently and plainly). Players never cause the rescue:
 * the blood of the lamb is the sign, and God keeps His word. Thread: Christ our passover (7-3, 7-4).
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const PASS = {
  things: [],
  families: [],
  steps: [],
  HOUSE: [0, -33],
  DOOR: [0, -28.6],
  CANAL: -3.2,
  saw7: false,
  told: false
};

const LEVEL = {
  id: '3-3',
  bibleConnection: {"passage": "Exodus 12:1–32", "text": "God judged Egypt: the firstborn died, but He passed over houses marked with the lamb’s blood. Our packing and gathering tasks explore the urgent departure. The blood, not our equipment or score, marked those houses."},
  world: 'World 3-4',            // shown one later (the plagues come first in Bible order); the id stays '3-3'
  title: 'The Passover',
  time: 'night',
  town: true,                  // mud-brick houses get doors, windows and lamps
  leafIcon: '⭐',
  leafColor: 0xfde68a,
  spawn: [0, 40],
  bounds: { minX: -19, maxX: 19, minZ: -42, maxZ: 44 },
  approach: ['stones', 'log', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Get ready to leave Egypt tonight! Pick up the travel things on the roofs and in the yard.',

  intro: [
    { text: 'And the LORD said unto Moses, Yet will I bring one plague more upon Pharaoh, and upon Egypt; afterwards he will let you go hence:', ref: 'Exodus 11:1' },
    { text: 'when I see the blood, I will pass over you,', ref: 'Exodus 12:13' }
  ],

  introStory: [
    { art: '🐑', title: 'One more night', text: 'Pharaoh still would not let God\'s people go. So God told Moses what would happen at midnight. Every family was to take a lamb, put its blood on the door posts, eat the meal dressed for a journey, and stay inside until morning.' },
    { art: '👣', title: 'Ready to go', text: 'And thus shall ye eat it; with your loins girded, your shoes on your feet, and your staff in your hand; and ye shall eat it in haste: it is the LORD\'s passover.', ref: 'Exodus 12:11' }
  ],

  tasks: [
    { id: 'pack', icon: '🎒', label: 'Pick up the travel things', total: 4 },
    { id: 'home', icon: '🚪', label: 'Tell the families to go inside', total: 3 }
  ],

  memoryVerse: { text: 'For even Christ our passover is sacrificed for us:', ref: '1 Corinthians 5:7' },

  ending: {
    verse: { text: 'when I see the blood, I will pass over you,', ref: 'Exodus 12:13' },
    message: 'God kept His word: He passed over every house with the blood of the lamb. That same night Pharaoh let God\'s people go (Exodus 12:31).'
  },

  quiz: [
    { q: 'What did God tell each family to put on the door posts?', ref: 'Exodus 12:7', options: ['Paint', 'The blood of the lamb', 'Flowers'], answer: 1 },
    { q: 'What did God say He would do when He saw the blood?', ref: 'Exodus 12:13', options: ['Knock on the door', 'Pass over them', 'Wait until morning'], answer: 1 },
    { q: 'Who is our Passover Lamb?', ref: '1 Corinthians 5:7', options: ['Moses', 'Christ', 'Pharaoh'], answer: 1 }
  ],

  music: {
    bpm: 84,
    notes: [57, 0, 60, 0, 64, 0, 62, 60, 59, 0, 57, 0, 0, 0, 0, 0,
            57, 0, 60, 0, 65, 0, 64, 62, 60, 0, 59, 0, 57, 0, 0, 0],
    bass: [45, 45, 41, 41, 43, 43, 40, 40]
  },

  /* ---------- ground: flat village, the canal across the lane ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.3) * Math.cos(z * 0.21) * 0.08;
    const c = Math.abs(z - PASS.CANAL);
    if (c < 2.2) h -= 1.6 * Math.min(1, (2.2 - c) / 0.5);
    return h;
  },

  groundColor(x, z, h) {
    if (h < -1.2) return 0x2f5f86;
    if (Math.abs(x) < 2.6) return (Math.floor(z / 1.4)) % 2 ? 0xb39a72 : 0xab926a;                  // the lane through the village (colour only)
    return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xa48a64 : 0x9a8160;   // packed earth
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const red = 0x9f1239;
    PASS.live=!!window.SQJourney&&!LEVEL.excursion;
    PASS.houses = [];
    const house = (x, z, w, d, h, color) => { const b = api.box({ x, z, w, d, h, color: color || 0xc9b089 }); PASS.houses.push(b); return b; };
    // the blood on the two side posts and the upper door post (shown on the family's own door)
    const marks = (x, zFront, top,record) => {
      [[-0.85, top / 2, 0.16, top], [0.85, top / 2, 0.16, top], [0, top, 1.9, 0.18]].forEach(([dx, y, w, h]) => {
        const m = new T.Mesh(new T.BoxGeometry(w, h, 0.06), new T.MeshLambertMaterial({ color: 0x7f1d1d })); m.position.set(x + dx, y, zFront + 0.04); m.scale.x = 0.85; api.add(m);if(record){record.push(m);m.visible=false;}   // brushed on with hyssop (12:22)
      });
    };

    // --- the rooftops: travel things to pick up on the way (Exodus 12:11, 12:34) ---
    const thing = (kind) => {
      const g = new T.Group();
      if (kind === 'bread') { const b = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.14, 14), api.mat(0xe7c58a)); g.add(b); const c = new T.Mesh(new T.BoxGeometry(0.9, 0.08, 0.9), api.mat(0xf5f0e6)); c.position.y = -0.1; g.add(c); }
      else if (kind === 'staff') { const s = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 1.6, 8), api.mat(0x6b4f2a)); s.rotation.z = Math.PI / 2.4; g.add(s); }
      else if (kind === 'cloak') { const c = new T.Mesh(new T.BoxGeometry(0.9, 0.3, 0.6), api.mat(0x1e40af)); g.add(c); const s = new T.Mesh(new T.BoxGeometry(0.92, 0.06, 0.12), api.mat(0xfacc15)); s.position.y = 0.16; g.add(s); }
      else { const s = new T.Mesh(new T.SphereGeometry(0.36, 10, 8), api.mat(0x7c4a1e)); s.scale.set(1, 0.8, 1.3); g.add(s); }
      return g;
    };
    // house 1 (left): two steps up from the lane, then the flat roof
    house(-8, 30, 6, 6, 3);
    api.box({ x: -2.6, z: 32, w: 1.6, d: 1.6, h: 1.1, color: 0x8b6b45 });
    api.box({ x: -4.2, z: 32, w: 1.6, d: 1.6, h: 2.1, color: 0x8b6b45 });
    // house 2 (left): a jump across the narrow alley from roof to roof
    house(-8, 21.5, 6, 6.4, 3);
    // the yard (right): a low cart; house 3 with a slow lift up to its roof
    api.box({ x: 7, z: 23, w: 2.2, d: 1.6, h: 1.0, color: 0x8b5e34 });
    house(8, 12, 6, 6, 3);
    api.mover({ w: 1.8, h: 0.3, d: 1.8, color: 0xa0703c, path: [[3.4, 0, 12], [3.4, 2.7, 12]], speed: 1.4, wait: 1.2 });
    [['bread', -8, 31], ['staff', -8, 20.5], ['cloak', 7, 23], ['skin', 8.5, 12]].forEach(([kind, x, z]) =>
      PASS.things.push(api.gatherable({ x, z, mesh: thing(kind), task: 'pack', onGet(p) { api.servant(p, 3, 'for getting ready!'); } })));
    api.camZone({ minX: -12, maxX: -1, minZ: 17, maxZ: 35, yaw: 0.45, height: 8, back: 12, focus: [-8, 3, 21], pull: 0.4 });
    api.camZone({ minX: 1, maxX: 12, minZ: 8, maxZ: 16, yaw: -0.4, height: 8, back: 12, focus: [7, 3, 12], pull: 0.4 });
    api.armor('sandals', 0, 35);            // "your shoes on your feet" (Exodus 12:11)

    // --- the canal across the lane: stepping stones (the Fisherman can wade) ---
    const water = new T.Mesh(new T.PlaneGeometry(40, 4.2), new T.MeshLambertMaterial({ color: 0x3b6e99, transparent: true, opacity: 0.85 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.9, PASS.CANAL); api.add(water);
    api.hazard({ x: 0, z: PASS.CANAL, w: 40, d: 3.8 }, { maxY: -0.7, except: (p) => p.role.id === 'fisherman', msg: 'Splash! Hop across on the stepping stones.' });
    [[0.7, -1.7], [-0.6, -3.2], [0.6, -4.7]].forEach(([x, z]) => api.stump(x, z, 1.75, 0.75));
    api.camZone({ minX: -5, maxX: 5, minZ: -7, maxZ: 1, yaw: 0.35, height: 7, back: 11, focus: [0, 0, -5], pull: 0.4 });
    api.fragment({ x: 11, z: PASS.CANAL, y: -0.5, net: true });

    // --- three families waiting outside their doors: run past and they go in ---
    [[-10, 2, -9, 5.8], [10, -11, 9, -7.4], [-10, -17, -9, -13.2]].forEach(([hx, hz, fx, fz], i) => {
      house(hx, hz, 6, 5, 3);
      // dressed for the journey: belt, sandals and staff in hand (12:11), a bundle on the child's back
      const grown = api.storyPerson([0x7c2d12, 0x166534, 0x6b21a8][i], 0xe7e5e4, 1, Object.assign({ staff: true, register: false }, i === 1 ? { beard: true } : {}));
      const child = api.storyPerson([0xca8a04, 0x0e7490, 0xbe123c][i], 0xf5f5f4, 1, { age: 'child', register: false });
      const pack = new T.Mesh(new T.SphereGeometry(0.25, 10, 8), api.texMat(0xc9ab7a, 'cloth')); pack.scale.set(1, 0.8, 0.7); pack.position.set(0, 0.8, -0.32); child.userData.storyActor.body.add(pack);
      grown.rotation.y = child.rotation.y = fx < 0 ? 0.9 : -0.9;
      const g = new T.Group(); grown.position.set(-0.45, 0, 0); child.position.set(0.5, 0, 0.2); g.add(grown); g.add(child);
      g.position.set(fx, api.terrain(fx, fz), fz); api.add(g);
      const family={g,x:fx,z:fz,y:api.terrain(fx,fz),home:false,people:[grown,child]};
      PASS.families.push(family);
      if(PASS.live){
        family.door=[hx,hz+2.56];family.sign=[];
        marks(hx,hz+2.55,2.3,family.sign);
        const ring=family.ring=new T.Mesh(new T.RingGeometry(1.33,1.46,36),api.mat(0xf9cd62));
        ring.position.set(fx,family.y+.12,fz);ring.rotation.x=-Math.PI/2;api.add(ring);
        const labels=['Tell the family about the lamb','Show where to mark the door','Tell the family to stay inside'];
        const replies=['We will prepare the Passover lamb.','Both doorposts and the beam above.','We will stay inside until morning.'];
        family.talk=api.interact({x:fx,z:fz,y:family.y,vRange:1.6,r:2.5,priority:12,label:labels[i],
          use(){
            if(family.home)return;
            this.remove();ring.visible=false;family.home=true;family.enter=0;
            api.task('home');api.refreshHUD();
            const line='Family · Just for our game · '+replies[i];
            api.toast(line,3600);
            if(SQ.Speech.on())SQ.Speech.say(line);
          }});
      }
    });

    // --- the family's house: the blood on the door, as God said (Exodus 12:7) ---
    const [hx, hz] = PASS.HOUSE;
    house(hx, hz, 10, 6, 3.4);
    const door = new T.Mesh(new T.BoxGeometry(1.5, 2.2, 0.08), api.texMat(0x3f2a16, 'wood')); door.position.set(hx, 1.1, hz + 3.02); api.add(door);
    PASS.sign=[];
    marks(hx,hz+3.02,2.3,PASS.live?PASS.sign:null);
    if(PASS.live){
      const ring=PASS.ring=new T.Mesh(new T.RingGeometry(1.44,1.57,40),api.mat(0xf9cd62));
      ring.rotation.x=-Math.PI/2;ring.position.set(0,.09,-27.4);ring.visible=false;api.add(ring);
      api.interact({x:0,z:-27.4,r:2.45,y:0,vRange:1.6,priority:20,
        label:'Join the family · Keep the Passover',available:()=>ring.visible,
        use(){
          if(!ring.visible)return;
          if(!api.canEnterSection())return api.toast('Put things down before going inside.',2200);
          this.remove();ring.visible=false;PASS.inside=true;
          PASS.cast.end();PASS.cast=null;
          PASS.meal=passoverMeal(api);
        }});
    }
    const lamp = new T.PointLight(0xffb347, 0.9, 9, 2); lamp.position.set(hx, 2.6, hz + 4.2); api.add(lamp);
    // the Builder can make steps up to the roof (fragment 3)
    [[-6.4, -28.6, 1.2], [-6.4, -30.6, 2.3]].forEach(([x, z, top]) => PASS.steps.push(api.box({ x, z, w: 1.6, d: 1.6, h: 0.35, y: top - 0.35, hidden: true, color: 0xa0703c })));
    const planks = new T.Mesh(new T.BoxGeometry(1.4, 0.4, 2), api.texMat(0xa0703c, 'wood')); planks.position.set(-7, 0.2, -25); api.add(planks);
    api.interact({
      x: -7, z: -25, r: 2.2, label: 'Build steps',
      can: (p) => (p.role.id === 'builder' ? true : 'Some planks. The Builder could make steps up to the roof (Tab / RB to switch).'),
      use(p) {
        this.remove(); planks.visible = false;
        PASS.steps.forEach((s) => s.show(true));
        api.sfx('build'); api.servant(p, 3);
      }
    });
    api.fragment({ x: -2.5, z: -34, y: 3.4 + 1.3 });

    // --- the granary in the yard (fragment 1: only the Scribe jumps that high) ---
    api.box({ x: 13, z: 31, w: 3, d: 3, h: 5, color: 0xb8996e, house: false });
    api.box({ x: 10.4, z: 31, w: 1.6, d: 1.6, h: 2.0, color: 0x8b6b45 });
    api.fragment({ x: 13, z: 31, y: 5 + 1.3 });

    // more houses so it feels like a village
    [[-13, 40, 5, 5, 3.2], [12, 40, 5, 5, 3.4], [12, 0, 6, 5, 3.2], [-12, -26, 5, 5, 3], [12, -24, 6, 6, 3.4], [-12, -38, 5, 5, 3.2], [12, -38, 5, 5, 3]].forEach(([x, z, w, d, h]) => {
      house(x, z, w, d, h);
    });
    [[-3.2, 26], [3.6, 30], [-3, 6], [3.4, -18]].forEach(([x, z]) => api.jars([[x, z]], 'jar'));

    // --- Golden Scroll course along the east edge (palm trunks and rooftops) ---
    api.course([
      { x: 16.4, z: 38, top: 1.1, kind: 'block' },
      { x: 17.0, z: 34.8, top: 2.1, kind: 'float' },
      { x: 16.4, z: 31.6, top: 3.0, kind: 'crumble' },
      { x: 17.0, z: 28.4, top: 3.8, kind: 'float' },
      { x: 16.4, z: 25.2, top: 4.6, kind: 'crumble' },
      { x: 17.0, z: 22.0, top: 5.0, kind: 'spring' },
      { x: 16.4, z: 18.8, top: 9.2, kind: 'float' },
      { x: 17.0, z: 15.6, top: 9.8, kind: 'crumble' },
      { x: 16.4, z: 12.4, top: 10.4, kind: 'float' }
    ]);

    api.leaves([[0, 37], [0, 33], [-2.6, 32, 1.1], [-4.2, 32, 2.1], [-8, 28, 3], [-8, 25.6, 3.8], [-8, 23, 3],
      [3, 20], [5, 17], [3.4, 13, 2], [8, 10, 3], [0, 8], [0.7, -1.7, 1.75], [-0.6, -3.2, 1.75], [0.6, -4.7, 1.75],
      [-4, 3], [4, -8], [-4, -13], [0, -20], [0, -24]]);
    LEVEL._dress(api);
  },

  onPlay(api){
    if(!PASS.live)return;
    PASS.cast=api.storyCast([
      {name:'Moses',robe:0x88402a,scarf:0xebcb84,look:{age:'elder',staff:true}},
      {name:'Aaron',robe:0x436581,scarf:0xfed891,look:{age:'elder'}},
      {name:'Elder 1',robe:0x6e4636,scarf:0xefdbb4,look:{age:'elder'}},
      {name:'Elder 2',robe:0x437960,scarf:0xf1e581,look:{age:'elder'}}
    ],{allowSwap:true});
  },
  playHint(){
    if(PASS.meal)return PASS.meal.hint;
    if(!PASS.cast)return '';
    if(PASS.ring.visible)return 'Meet the family at the last house.';
    if(PASS.families[0].home)return 'Jump to the roof lamps or talk to each family.';
    return 'Tell the family with the lamb. Look for gold rings.';
  },
  episodeReady(){return !!PASS.inside;},
  fieldEvent(api,when){return PASS.live&&when==='home';},
  isComplete(api){
    return PASS.live?!!PASS.departed:api.taskDone('home')&&api.taskDone('pack');
  },
  update(api, dt) {
    LEVEL._poses(api, dt);
    if(PASS.live){
      PASS.meal?.tick(dt);
      PASS.street?.(dt);
      for(const f of PASS.families){
        if(!f.home||!f.g.visible)continue;
        f.enter+=dt;
        const t=SQ.state.gentleMotion?1:Math.min(1,Math.max(0,(f.enter-.75)*1.45));
        f.g.position.set(f.x+(f.door[0]-f.x)*t,f.y,f.z+(f.door[1]-f.z)*t);
        for(const m of f.people){
          if(t>0)m.rotation.y=Math.PI;
          api.posePerson(m,{dt,stride:t>0?.64:0,talking:t===0&&m===f.people[0]});
        }
        if(t===1){
          f.g.visible=false;f.sign.forEach(m=>m.visible=true);api.sfx('door');
        }
      }
      if(!PASS.inside&&!PASS.ring.visible&&api.taskDone('home')){
        PASS.ring.visible=true;api.refreshHUD();
      }
      return;
    }
    // families go in as someone runs past (Exodus 12:22: none go out until the morning)
    PASS.families.forEach((f) => {
      if (f.home) return;
      const p = api.near(f.x, f.z, 2.4)[0];
      if (!p) return;
      f.home = true; f.g.visible = false;
      api.task('home'); api.servant(p, 4, 'for keeping a family safe!'); api.sfx('door');
      api.puff(f.x, f.y + 1, f.z, 0xfde68a, 10);
    });
    if (!window.SQJourney && !PASS.saidHome && api.taskDone('pack')) {
      PASS.saidHome = true;
      if (!api.taskDone('home')) api.toast('🚪 Ready! Now run past the families still outside: they go in and shut the door (Exodus 12:22).', 4000);
    }
    // the blood on the door posts, seen when the family reaches their house
    if (!window.SQJourney && !PASS.saw7 && api.near(PASS.DOOR[0], PASS.DOOR[1], 6).length) {
      PASS.saw7 = true;
      api.story([
        { art: '🚪', title: 'The blood on the door', text: 'And they shall take of the blood, and strike it on the two side posts and on the upper door post of the houses, wherein they shall eat it.', ref: 'Exodus 12:7' }
      ], () => api.toast('🏠 Everyone come inside and stay in until the morning.', 3500));
    }
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  _dress(api) {
    const T = api.THREE, g = new T.Group(), [hx, hz] = PASS.HOUSE;
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    PASS.houses.forEach((b, i) => { b.mesh.material = api.texMat(i % 2 ? 0xc9b089 : 0xc2a880, 'brick'); });
    // the family's house: warm lamplight in the windows
    [-3, 3].forEach((dx) => { const w = M(new T.PlaneGeometry(0.9, 0.7), new T.MeshBasicMaterial({ color: 0xffc46b }), hx + dx, 2.0, hz + 3.03); w.userData.lit = true; });
    // a donkey loaded for the journey, waiting by the house
    api.scenery(g);
    const donkey = api.animalMesh('donkey'); donkey.position.set(hx + 6.4, api.terrain(hx + 6.4, hz + 4.6), hz + 4.6); donkey.rotation.y = -1.9; api.add(donkey); PASS.donkey = donkey;
    [-1, 1].forEach((sd) => { const b = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), api.texMat(0xc9ab7a, 'cloth')); b.scale.set(0.8, 1, 1.1); b.position.set(sd * 0.42, 1.05, 0); donkey.add(b); });
    // the family at the door, dressed to go (12:11); at midnight they are inside
    PASS.home = [[-1.4, 0x7a4e2c, { beard: true, staff: true }], [1.3, 0x9d174d, {}], [-0.2, 0x0e7490, { age: 'child' }], [2.4, 0xca8a04, { age: 'child' }]].map(([dx, robe, o]) => {
      const m = api.storyPerson(robe, 0xe9dcc0, 1, Object.assign({ register: false }, o)); m.position.set(hx + dx, api.terrain(hx + dx, hz + 4.1), hz + 4.1); api.add(m); return m;
    });
    // palms between the houses
    [['PalmTree_1', -16.6, 10, 6.5], ['PalmTree_3', 16.8, 22, 6], ['PalmTree_2', -16.4, -8, 7], ['PalmTree_4', 16.6, -14, 6.5]].forEach(([n, x, z, h]) => { const m = api.model(n, h); if (!m) return; const t = new T.Group(); t.position.set(x, api.terrain(x, z), z); t.rotation.y = x + z; t.add(m); api.add(t); api.fadeScenery(t, 2.6); });
    // a neighbour at the end of the lane knows what to do (optional; just for our game)
    const neighbour = api.storyPerson(0x5b4636, 0xe9dcc0, 1, { beard: true, age: 'elder', cane: true }); neighbour.position.set(-5.4, api.terrain(-5.4, 38), 38); neighbour.rotation.y = 2.4; api.add(neighbour); PASS.neighbour = neighbour;
    PASS.neighbourTalk = api.conversation({
      person: neighbour, speaker: 'A neighbour', label: 'Talk with the neighbour',
      clue(api) {
        const t = PASS.things.find((x) => !x.got);
        if (t&&!PASS.live) return { text: 'We leave tonight, in a hurry! The travel things are up on the roofs and in the yard.', at: [t.x, t.y + 1, t.z] };
        const f = PASS.families.find((x) => !x.home);
        if(f&&PASS.live)return {text:'Look for the families in gold rings. Speak to each one before nightfall.',at:[f.x,1,f.z]};
        if(PASS.live)return {text:'Follow the lane to the family house. The gold ring is beside the door.',at:[0,1,-27.4]};
        if (f) return { text: 'Some families are still outside. Run past and tell them to go in and shut the door.', at: [f.x, f.y + 2, f.z] };
        return { text: 'Go home to the house with the blood on the door, and stay inside until morning.', at: [PASS.DOOR[0], 1.5, PASS.DOOR[1]] };
      }
    });
  },

  _poses(api, dt) {
    PASS.families.forEach((f) => { if (f.g.visible&&!f.home) f.people.forEach((m) => api.posePerson(m, { dt, expression: 'listen' })); });
    const inside = PASS.told||PASS.inside;
    (PASS.home || []).forEach((m) => { m.visible = !inside; if (!inside) api.posePerson(m, { dt, expression: 'calm' }); });
    if (PASS.neighbour) api.posePerson(PASS.neighbour, { dt, expression: 'calm' });
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if(PASS.meal)return PASS.meal.target;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz))[0];
    const t = PASS.things.filter((it) => !it.got).map((it) => [it.x, it.y + 1, it.z]);
    if (!window.SQJourney && t.length) return near(t);
    const f = PASS.families.filter((q) => !q.home).map((q) => [q.x, q.y + 2, q.z]);
    if (f.length) return near(f);
    return [PASS.DOOR[0], 1.5, PASS.DOOR[1]];
  },

  finale: {
    message: window.SQJourney?'Gather at the Bible. Next, the sea!':'🏠 Everyone come inside the house!',
    beacon: [0, 3, -29],
    inZone(p) { return Math.hypot(p.pos.x - PASS.DOOR[0], p.pos.z - PASS.DOOR[1]) < 3.4; },
    onUpdate(api, t) {
      if (t > 0.5 && !PASS.told) {
        PASS.told = true;
        api.music(false);
        api.story([
          { art: '🌙', title: 'Midnight', text: 'At midnight the LORD passed through Egypt. In the houses with no blood on the door, the firstborn died, even Pharaoh\'s firstborn son (Exodus 12:29). It was a night of great sorrow. But wherever God saw the blood of the lamb, He passed over. The lamb died, and the firstborn in that house lived.' },
          { art: '🩸', title: 'When I see the blood', text: 'And the blood shall be to you for a token upon the houses where ye are: and when I see the blood, I will pass over you,', ref: 'Exodus 12:13' },
          ...(api.shownRef('1 Corinthians 5:7') ? [] : [{ art: '✝️', title: 'Christ our passover', text: 'For even Christ our passover is sacrificed for us:', ref: '1 Corinthians 5:7' }]),
          { art: '🐑', title: 'The Lamb of God', text: 'Many years later, at the Passover, Jesus gave His life for us. John called Him "the Lamb of God, which taketh away the sin of the world" (John 1:29). Everyone who trusts Him is saved.' }
        ].slice(window.SQJourney?2:0), () => { PASS.endT = api.time; api.music(true); api.sfx('win'); });
      }
      return PASS.endT !== undefined && api.time - PASS.endT > 2;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.approach=false;
  LEVEL.bounds.minZ=-69;
  LEVEL.finale.beacon=[0,2,-61];
  LEVEL.finale.message='Leave Egypt together.';
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x,p.pos.z+61)<6;
  LEVEL.tasks.push({id:'meal',icon:'🫓',label:'Keep the Passover and leave at dawn',total:1,lockedUntil:'home'});
  const build=LEVEL.build;
  LEVEL.build=function(api){
    build(api);
    // Out on the dawn road the whole team can approach the finish on foot.
    const way=[[6,-40,1],[4,-43,2],[1,-46,2.8],[-3,-48,2],[-5,-51,1]];
    for(const [x,z,h] of way)api.rockBox({x,z,y:-.22,w:3,d:3,h:h+.22,color:0xc2925f});
    api.leaves(way.map(([x,z,h])=>[x,z,h+.95]));
    PASS.street=passoverStreet(api);
    for(const x of [-1,1]){
      api.tree(x*13,-57,1.5,0x789847);
      api.clothTent({x:x*10,z:-51,color:x<0?0xa24841:0x2b7378});
      const sheep=api.animalMesh('sheep');sheep.position.set(x*6,0,-55);api.add(sheep);
    }
  };
}

// A cutaway above a separate stretch of terrain. The household stays
// together inside through the night, with no timer or failure state.
function passoverStreet(api){
  const T=api.THREE,c=PASS;
  const lamb=api.animalMesh('sheep');
  lamb.position.set(-10.38,.04,6.1);lamb.scale.setScalar(.82);lamb.rotation.y=.69;api.add(lamb);
  // The message may be given from the alleys or from the high route.
  // Jumping to either lamp sends word to that particular household.
  const roofs=[[2.7,-10.05,.97],[5.4,-11.38,1.98],[7.8,-12.22,3.25],
    [3.54,-15.7,2.63],[2.18,-18,1.89],[-2.28,-17.4,1.49],[-5.25,-17.35,2.32],[-8.4,-17.52,3.45]];
  const lamps=[];
  for(const [i,[x,z,top]] of roofs.entries()){
    // Platforms on top of houses need only a shallow cap.
    const house=i===2||i===7;
    const base=house?2.92:-.18;
    const b=api.box({x,z,y:base,w:2.46,d:2.24,h:top-base,tex:house?'stone':'wood',color:house?0xe2bb79:0xaa7553,house:false});
    if(!house)continue;
    const family=c.families[i===2?1:2];
    const bowl=new T.Mesh(new T.CylinderGeometry(.32,.15,.35,10),api.texMat(0xa25331,'clay'));
    bowl.position.set(x,top+.18,z-.68);api.add(bowl);
    const wick=new T.Mesh(new T.SphereGeometry(.24,8,7),new T.MeshBasicMaterial({color:0xffdf6b}));
    wick.position.set(x,top+.54,z-.68);wick.scale.y=1.68;api.add(wick);
    lamps.push({family,wick,deck:b.platform});
  }
  api.leaves(roofs.map(([x,z,h])=>[x,z,h+1]));
  const people=[];
  for(const [i,f] of c.families.entries()){
    people.push({f,i,x:[-6.8,6.94,-9.5][i],z:[-46.4,-45.5,-51.7][i]});
  }
  let dawn=0;
  return dt=>{
    if(c.meal?.phase>=6){
      dawn+=dt;
      for(const {f,i,x,z} of people){
        const t=Math.min(1,Math.max(0,dawn-i*.58)/7.5);
        f.g.visible=true;f.g.position.set(x+(x>0?-.7:.7)*t,0,z-t*10);
        for(const a of f.people){a.rotation.y=Math.PI;api.posePerson(a,{dt,stride:t<1?.68:0});}
      }
      return;
    }
    if(c.inside)return;
    lamb.visible=!c.families[0].home;
    for(const l of lamps){
      const f=l.family;
      if(f.home){l.wick.visible=false;continue;}
      const p=api.activePlayers().find(q=>q.onGround&&!q.carriedBy&&q.standingOn===l.deck);
      if(!p)continue;
      l.used=true;f.talk.use(p);
      if(lamps.every(v=>v.used))api.teamDiscovery('family-lamps','Rooftop messenger');
    }
  };
}

// Everyone stays inside through the night. No time limit or failure state.
function passoverMeal(api){
  const T=api.THREE,c=PASS,Y=5,Z=-312,r={phase:0},room=new T.Group();
  const bounds={minX:-6.7,maxX:6.7,minZ:Z-4.7,maxZ:Z+4.7};
  const floor=api.box({x:0,y:Y-.4,z:Z,w:16,d:12,h:.4,color:0xad7950,house:false,tex:'wood'});
  room.position.set(0,Y,Z);api.add(room);
  function add(geo,color,x,y,z){
    const m=new T.Mesh(geo,api.mat(color));m.position.set(x,y,z);room.add(m);return m;
  }
  const box=(x,y,z,w,h,d,col)=>add(new T.BoxGeometry(w,h,d),col,x,y,z);
  // Keep distant water and field scenery outside this cutaway.
  const backdrop=new T.Mesh(new T.BoxGeometry(54,44,50),new T.MeshBasicMaterial({color:0x171330,side:T.BackSide,fog:false}));
  backdrop.position.y=3;room.add(backdrop);
  const lantern=new T.PointLight(0xffbf69,2.1,13,1.5);
  lantern.position.set(-1,4,-2);room.add(lantern);
  box(0,2.75,-5.5,16,5.5,.6,0xd6ad80);
  for(const side of [-1,1]){
    box(side*7.65,1.95,0,.55,3.9,11,0xcd976a);
    box(side*7.65,4,0,.7,.25,11,0x754022);
    box(side*4.6,2.6,-5.13,2.6,2.1,.15,0x172741);
    for(let i=-1;i<=1;i++)box(side*4.6+.65*i,2.6,-5,.11,2.12,.17,0x69321b);
    for(let i=0;i<3;i++)box(0,.034,side*(2.65+i*.16),7,.03,.09,0xf4d294);
    const lamp=add(new T.SphereGeometry(.25,12,8),0xffca59,side*6.4,2.2,-4.8);
    lamp.material=new T.MeshBasicMaterial({color:0xffcf73});
  }
  box(0,5.3,-5,16,.4,.5,0x764822);
  box(0,1.62,-5.05,2.45,3.25,.22,0x512817);
  for(const side of [-1,1])box(side*1.37,1.7,-4.9,.3,3.4,.3,0x9d632b);
  box(0,3.48,-4.9,3.2,.34,.3,0x9d632b);
  const marks=[-1,1].map(x=>box(x*1.37,1.7,-4.71,.2,3.4,.07,0x861821));
  marks.push(box(0,3.48,-4.71,3.2,.22,.07,0x861821));marks.forEach(m=>m.visible=false);
  box(0,.015,0,7,.035,6.4,0x9c3933);
  box(-2.3,.37,-.4,3,.7,1.6,0x743b20);
  const dish=(x,z,color)=>add(new T.CylinderGeometry(.42,.32,.12,16),color,x,.78,z);
  dish(-3.2,-.4,0xf6d28c);dish(-2.25,-.4,0xf2cc94);dish(-1.35,-.4,0xf2cc94);
  add(new T.SphereGeometry(.34,12,8),0x9f4e25,-2.25,.96,-.4).scale.y=.64;
  for(let i=0;i<3;i++)add(new T.CylinderGeometry(.33,.33,.07,16),0xeabb77,-3.2,.86+i*.08,-.4).rotation.y=i;
  for(let i=-2;i<=2;i++)add(new T.ConeGeometry(.09,.43,6),0x699346,-1.35+i*.1,1,-.4).rotation.z=-i*.26;
  const bowl=add(new T.CylinderGeometry(.65,.42,.56,16),0xba673c,4,.3,.7);
  const dough=add(new T.SphereGeometry(.52,14,8),0xf6dea9,4,.54,.7);dough.scale.y=.5;
  const ring=add(new T.RingGeometry(1.05,1.24,36),0xffd95b,0,.08,-3);ring.rotation.x=-Math.PI/2;
  api.camZone({...bounds,height:9,back:11,yaw:0,focus:[0,Y+1,Z],pull:.86});
  api.enterSection(bounds,[0,Y,Z+3.5],'Inside the house',[-5,Y,Z+3.5]);
  const roadLight=new T.PointLight(0xffcd85,0,27,1.4);
  roadLight.position.set(0,8,-51);api.add(roadLight);
  const members=['Father','Mother','Son','Daughter'].map((name,i)=>({name,model:c.home[i]}));
  c.cast=api.storyCast(members,{allowSwap:true,companion:i=>[[-4,1],[3,-2],[-4,-2],[2,1]][i].map((v,j)=>v+(j?Z:0))});
  function cue(n,x,z,hint,text,ref){
    r.phase=n;r.target=[x,Y+1,Z+z];r.hint=hint;
    ring.position.set(x,.08,z);api.narrate(text,ref);
  }
  function at(n,x,z,label,use){
    api.interact({x,y:Y,z:Z+z,r:1.96,vRange:1.2,priority:24,label,available:()=>r.phase===n,use});
  }
  cue(1,0,-3.5,'Action beside the door.','Each family killed a Passover lamb. They used hyssop to put its blood on both doorposts and the beam above.','Exodus 12:6–7, 21–23');
  const brush=new T.Group();room.add(brush);
  const twig=new T.Mesh(new T.CylinderGeometry(.035,.052,.82,7),api.mat(0x775330));brush.add(twig);
  for(let i=-1;i<=1;i++){
    const leaf=new T.Mesh(new T.SphereGeometry(.11,8,6),api.mat(0x698340));
    leaf.position.set(.1*i,.37,0);leaf.scale.y=2.35;leaf.rotation.z=-i*.4;brush.add(leaf);
  }
  brush.position.set(.7,.44,-3.92);
  at(1,0,-3.5,'Mark the door with hyssop',()=>{
    r.brush=0;
    marks.concat(c.sign).forEach(m=>m.visible=true);
    cue(2,-2.3,1,'Gather at the low table. Use Action.','No one was to leave until morning. They ate roast lamb, bitter herbs and bread without yeast, ready to travel.','Exodus 12:8–11, 22');
  });
  at(2,-2.3,1,'Keep the Passover meal',()=>{
    r.phase=3;ring.visible=false;api.music(false);api.darkness(.68);
    api.story([{title:'Midnight · Exodus 12:23, 29–30',text:'The LORD passed over the houses marked with blood. Egypt’s firstborn died, including Pharaoh’s son. A great cry rose in Egypt.'},
      {title:'That night · Exodus 12:31–34',text:'Pharaoh summoned Moses and Aaron. He told Israel to go and take their flocks and herds too.'}],()=>{
        api.darkness(0);api.music(true);ring.visible=true;
        cue(4,4,1.6,'Action by the bowl to wrap the dough.','They took the dough before it had risen, wrapping the kneading bowls in their clothes.','Exodus 12:34');
      });
  });
  at(4,4,1.6,'Wrap the dough for the journey',()=>{
    bowl.visible=dough.visible=false;
    const bundle=add(new T.SphereGeometry(.55,12,9),0xd1b079,4,.51,.7);
    bundle.scale.y=.8;box(4,.54,.7,.13,.91,1.05,0x8e4527);
    cue(5,0,-3.5,'It is morning. Action by the door to leave.','Moses told them to explain this meal to their children. The LORD passed over their houses and spared their families.','Exodus 12:25–27');
  });
  at(5,0,-3.5,'Leave together at dawn',()=>{
    if(!api.canEnterSection())return api.toast('Put down anything you are carrying first.',2300);
    c.cast.end();c.cast=null;room.visible=false;floor.show(false);
    api.enterSection(null,[0,0,-26],'Leaving Egypt');
    roadLight.intensity=3.2;
    r.phase=6;r.target=[6.9,1,-37];r.hint='Go right around the house to the dawn road.';
    api.narrate('The Israelites set out from Rameses toward Succoth. A mixed multitude went with them.','Exodus 12:37–39');
  });
  r.tick=dt=>{
    if(r.brush!==undefined&&brush.visible){
      r.brush+=dt;
      const t=Math.min(1,r.brush/1.25);
      const path=[[-1.37,1],[-1.37,2.96],[1.37,2.96],[1.37,1.1]];
      const k=Math.min(2,Math.floor(t*3)),a=path[k],b=path[k+1],u=t*3-k;
      brush.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,-4.57);
      for(const [i,m] of marks.entries()){
        const part=Math.max(.01,Math.min(1,t*3-[0,2,1][i]));
        if(i===2)m.scale.x=part;else m.scale.y=part;
      }
      if(t===1||SQ.state.gentleMotion||r.phase!==2){brush.visible=false;marks.forEach(m=>m.scale.set(1,1,1));}
    }
    if(r.phase===6&&api.activePlayers().some(p=>p.pos.z< -37)){
      r.phase=7;r.target=[0,1,-61];r.hint='Follow the flocks to the Bible.';
      c.departed=true;api.task('meal');api.refreshHUD();
    }
  };
  return r;
}
