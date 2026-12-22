/* =====================================================================
 * LEVEL 8-6: SONGS AT MIDNIGHT  (Acts 16:22-34)
 * ---------------------------------------------------------------------
 * THIS IS THE LEVEL WHERE WE STAND FIRM THROUGH AN EARTHQUAKE, AND NOBODY RUNS AWAY.
 * Night in Philippi, north (z 42) to south (z -42):
 *   The street     (z 40..14)  the whole armour of God laid out (Ephesians 6, written by Paul in prison)
 *   The prison     (z 12..-22) a courtyard, six cells, Paul and Silas in the stocks by the inner prison
 *   The jailer's house (z -26..-40)
 * Story: Paul and Silas pray and sing at midnight; God sends an earthquake; the doors open, but
 * everyone stays ("we are all here", Acts 16:28). The jailer asks how to be saved.
 * Armour matters here: the Shield of Faith blocks falling stones, the Breastplate stands firm when
 * the ground shoves you, the Helmet takes one knock. Shelters (stone arches) keep everyone safe too.
 * Tasks: listen at midnight; gather the 6 prisoners to Paul; bring 3 lamps to the jailer; care for
 * Paul and Silas at the jailer's house (water and food).
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const NIGHT = {
  doors: [],
  prisoners: [],
  lamps: [],
  care: [],
  stones: [],
  shelters: [[-5, 2], [5, -6], [0, 8]],
  CELLS: [[-12, 6], [-12, -2], [-12, -10], [12, 6], [12, -2], [12, -10]],
  GATHER: [0, -5],
  HOUSE: [0, -31],
  quake: false,
  quakeT: 0,
  shaking: false,
  calmed: false
};

function nightUnderShelter(x, z) {
  // The prompt asks players to stay with the prisoners. Keep that circle safe.
  if(window.SQJourney && Math.hypot(x-NIGHT.GATHER[0],z-NIGHT.GATHER[1])<=3.5)return true;
  return NIGHT.shelters.some(([sx, sz]) => Math.abs(x - sx) < 1.9 && Math.abs(z - sz) < 1.6); }

const LEVEL = {
  id: '8-6',
  bibleConnection: {"passage": "Acts 16:16–34", "text": "Paul and Silas were beaten and imprisoned, yet prayed and sang. An earthquake opened the doors; they stayed, and the jailer heard about Jesus. The jailer washed their wounds and fed them. His household heard the word of the Lord and was baptized."},
  world: 'World 8-6',
  title: 'Songs at Midnight',
  town: true,                 // houses get doors, windows, awnings (engine house kit)
  time: 'night',
  leafIcon: '🎵',
  leafColor: 0xfde68a,
  leafShape: 'round',
  spawn: [0, 38],
  bounds: { minX: -18, maxX: 18, minZ: -42, maxZ: 42 },
  approach: ['stones', 'log', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: '"Take unto you the whole armour of God" (Ephesians 6:13). Put it on, then go to the prison. Listen: someone is singing!',

  intro: [
    { text: 'And at midnight Paul and Silas prayed, and sang praises unto God: and the prisoners heard them.', ref: 'Acts 16:25' },
    { text: 'And they said, Believe on the Lord Jesus Christ, and thou shalt be saved, and thy house.', ref: 'Acts 16:31' }
  ],

  introStory: [
    { art: '⛓️', title: 'Thrown in prison', text: 'Paul and Silas told people in Philippi about Jesus. A crowd turned against them. They were beaten and thrown into prison.' }
  ],

  tasks: [
    { id: 'listen', icon: '🎵', label: 'Listen at midnight', total: 1 },
    { id: 'gather', icon: '👥', label: 'Gather the prisoners to Paul', total: 6, lockedUntil: 'listen' },
    { id: 'light', icon: '🪔', label: 'Bring lamps to the jailer', total: 3, lockedUntil: 'gather' },
    { id: 'care', icon: '🥣', label: 'Care for Paul and Silas', total: 2, lockedUntil: 'light' }
  ],

  memoryVerse: { text: 'Finally, my brethren, be strong in the Lord, and in the power of his might.', ref: 'Ephesians 6:10' },

  ending: {
    verse: { text: 'And they said, Believe on the Lord Jesus Christ, and thou shalt be saved, and thy house.', ref: 'Acts 16:31' },
    message: 'Even in prison at midnight, God\'s people sang. And a whole family was saved!'
  },

  quiz: [
    { q: 'What were Paul and Silas doing at midnight?', ref: 'Acts 16:25', options: ['Praying and singing praises to God', 'Trying to escape', 'Sleeping'], answer: 0 },
    { q: 'What did Paul call out when the doors opened?', ref: 'Acts 16:28', options: ['"Run!"', '"We are all here"', '"Hide!"'], answer: 1 },
    { q: 'What did the jailer need to do to be saved?', ref: 'Acts 16:31', options: ['Work harder', 'Give money', 'Believe on the Lord Jesus Christ'], answer: 2 }
  ],

  music: {
    bpm: 76,
    notes: [62, 0, 66, 0, 69, 0, 71, 69, 66, 0, 64, 0, 62, 0, 0, 0,
            66, 0, 69, 0, 74, 0, 73, 71, 69, 0, 66, 0, 64, 62, 0, 0],
    bass: [38, 38, 43, 43, 45, 45, 38, 38]
  },

  onCallText(kind, n) {                                                 // said once; after that they just come
    if (NIGHT.saidCall) return '';
    NIGHT.saidCall = true;
    return n > 1 ? n + ' prisoners follow you to Paul.' : 'A prisoner follows you to Paul.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    return Math.sin(x * 0.3) * Math.cos(z * 0.25) * 0.08 + Math.max(0, Math.abs(x) - 16) * 1.2;
  },

  groundColor(x, z) {
    if (z < 12 && z > -22 && Math.abs(x) < 15) return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0x8d8574 : 0x857d6c;   // courtyard stones
    if (Math.abs(x) < 3) return 0x9c8e73;
    return 0x7b7059;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => (NIGHT.live?api.storyPerson:api.person)(robe, scarf, s, o);   // friendly round townsfolk (engine)
    const stone = 0x6f6857;

    // --- the street: houses and the armour of God ---
    [[-9, 30], [10, 30], [-9, 22], [10, 19]].forEach(([x, z]) => api.box({ x, z, w: 6, d: 6, h: 3.4, color: 0x8a7f6a }));
    api.armor('shield', -4, 30);
    api.armor('helmet', 4, 30);
    api.armor('breastplate', 0, 25);
    api.armor('sandals', -6, 18);

    // --- the prison: outer wall with a gate, courtyard, six cells, the inner prison ---
    api.box({ x: -9.5, z: 12, w: 15, d: 0.8, h: 3.4, color: stone });
    api.box({ x: 9.5, z: 12, w: 15, d: 0.8, h: 3.4, color: stone });
    api.box({ x: -16.6, z: -5, w: 0.8, d: 34, h: 3.4, color: stone });
    api.box({ x: 16.6, z: -5, w: 0.8, d: 34, h: 3.4, color: stone });
    api.box({ x: 0, z: -19, w: 12, d: 6, h: 4, color: 0x5f5848 });                          // inner prison
    const door = new T.Mesh(new T.BoxGeometry(1.4, 2.2, 0.1), api.mat(0x3f2a14)); door.position.set(0, 1.1, -15.95); api.add(door);
    NIGHT.innerDoor = door;
    // Paul and Silas in the stocks beside the door
    const paul = person(0x7c2d12, 0xe7e5e4, 1, { beard: true }), silas = person(0x1e3a8a, 0xe7e5e4, 1, { beard: true });
    paul.position.set(-1.6, 0, -14.6); silas.position.set(1.6, 0, -14.6); api.add(paul); api.add(silas);
    const stocks = new T.Mesh(new T.BoxGeometry(4.6, 0.35, 0.4), api.mat(0x6b4f2a)); stocks.position.set(0, 0.3, -13.9); api.add(stocks);
    NIGHT.paul = paul; NIGHT.silas = silas; NIGHT.stocks = stocks;
    // a warm glow by them: they are singing
    const song = new T.PointLight(0xfff1c1, 1.2, 9, 2); song.position.set(0, 2, -14); api.add(song);
    // cells, each with a door that opens in the earthquake, and a prisoner inside
    NIGHT.CELLS.forEach(([cx, cz], i) => {
      const s = Math.sign(cx);
      api.box({ x: cx + s * 2.6, z: cz, w: 0.4, d: 5, h: 3, color: stone });               // back wall
      api.box({ x: cx, z: cz - 2.4, w: 5.2, d: 0.4, h: 3, color: stone });
      api.box({ x: cx, z: cz + 2.4, w: 5.2, d: 0.4, h: 3, color: stone });
      const d = api.box({ x: cx - s * 2.5, z: cz, w: 0.3, d: 4.4, h: 3, color: 0x4a3b28 });  // the cell door (bars)
      NIGHT.doors.push(d);
      const pr = api.follower({
        x: cx + s * 0.5, z: cz, kind: 'prisoner', mesh: person([0x57534e, 0x78716c, 0x44403c][i % 3], 0xa8a29e),
        deliverTo: { x: NIGHT.GATHER[0], z: NIGHT.GATHER[1], r: 3.5 },
        parkAt: (f) => { const k = NIGHT.prisoners.indexOf(f), a = k / 6 * Math.PI * 2; return [NIGHT.GATHER[0] + Math.cos(a) * 2.4, api.terrain(0, NIGHT.GATHER[1]), NIGHT.GATHER[1] + Math.sin(a) * 2.4]; },
        onDeliver(p) {
          api.task('gather');
          api.servant(p, 5, 'for keeping everyone together!');
        }
      });
      pr.state = 'parked';
      NIGHT.prisoners.push(pr);
    });
    const ring = new T.Mesh(new T.RingGeometry(3.2, 3.5, 32), new T.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.5, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(NIGHT.GATHER[0], 0.06, NIGHT.GATHER[1]); ring.visible = false; api.add(ring); NIGHT.ring = ring;
    // stone arches: shelter from falling stones
    NIGHT.shelters.forEach(([x, z]) => {
      [-1.6, 1.6].forEach((dx) => api.box({ x: x + dx, z, w: 0.5, d: 0.5, h: 2.6, color: 0x9a8f78 }));
      api.box({ x, z, w: 4, d: 3.2, h: 0.4, y: 2.6, color: 0x9a8f78 });
    });
    // falling stones (only during the shaking)
    for (let i = 0; i < 6; i++) {
      const rock = new T.Mesh(new T.DodecahedronGeometry(0.35, 0), api.mat(0x9ca3af));
      const warn = new T.Mesh(new T.RingGeometry(0.4, 0.75, 16), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.6, side: T.DoubleSide }));
      warn.rotation.x = -Math.PI / 2; rock.visible = warn.visible = false; api.add(rock); api.add(warn);
      NIGHT.stones.push({ rock, warn, x: 0, z: 0, y: -1 });
    }
    // listening spot at midnight
    NIGHT.listen = api.zone({
      x: 0, z: -11, r: 2.4, time: window.SQJourney?8:2.5, color: 0xfde68a,
      onDone() { api.task('listen'); LEVEL._midnight(api); }
    });

    if(window.SQJourney){
      NIGHT.song=[];
      for(const side of [-1,1]){
        const x=side*1.45;
        const notes=Array.from({length:4},(_,i)=>{
          const m=new T.Mesh(new T.SphereGeometry(.16,8,6),api.mat(0xffd257));
          m.position.set(x+side*i*.44,2.6+i*.25,-12);api.add(m);return m;
        });
        NIGHT.song.push({notes,side});
        if(!NIGHT.live)api.interact({x,z:-11,r:1.7,priority:5,label:side<0?'Sing with Paul':'Answer with Silas',available:()=>!NIGHT.quake,
          use(){if(NIGHT.quake)return;const now=api.time;
            const voice=NIGHT.song.find(v=>v.side===side);
            if(now-(voice.at??-2)<.24)return;
            voice.at=now;voice.count=(voice.count||0)+1;
            NIGHT.noteAt=now;
            const melody=side<0?[1,3,5,4]:[5,4,2,1];
            const n=NIGHT.sung||0;NIGHT.sung=n+1;api.bell(melody[(voice.count-1)%4]);
            if(NIGHT.reply===-side){
              NIGHT.pairs=(NIGHT.pairs||0)+1;
              if(NIGHT.pairs===2)api.toast('Paul and Silas · singing together!',1800);
            }
            NIGHT.reply=side;NIGHT.litUntil=now+.32;
          }});
      }
    }
    // --- the jailer, and lamps for him ---
    const jailer = person(0x166534, 0xd6d3d1); jailer.position.set(4, 0, -23.5); jailer.visible = false; api.add(jailer); NIGHT.jailer = jailer;
    (window.SQJourney?[]:[[-8, -24], [-10, -27], [-6, -28]]).forEach(([x, z]) => {
      const g = new T.Group();
      const bowl = new T.Mesh(new T.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), api.mat(0xb45309)); g.add(bowl);
      const flame = new T.Mesh(new T.ConeGeometry(0.09, 0.28, 8), new T.MeshBasicMaterial({ color: 0xfbbf24 })); flame.position.set(0.12, 0.12, 0); g.add(flame);
      const it = api.carryable({ x, z, mesh: g, name: 'lamp', to: 'the jailer', deliverTo: { x: 4, z: -23.5, r: 2.4 },
        onDeliver(p) { api.task('light'); api.servant(p, 4, 'for bringing light!'); } });
      it.blocked = () => (NIGHT.calmed ? true : 'A lamp. Wait until the shaking stops.');
      NIGHT.lamps.push(it);
    });

    // --- the jailer's house: water to wash their wounds, and food ---
    const [hx, hz] = NIGHT.HOUSE;
    api.box({ x: hx, z: hz - 6, w: 10, d: 6, h: 3.6, color: 0x9a8f78 });
    const table = new T.Mesh(new T.BoxGeometry(3, 0.15, 1.4), api.mat(0x6b4f2a)); table.position.set(hx, 0.75, hz); api.add(table);
    const homeLight = new T.PointLight(0xffd59e, 1.2, 12, 2); homeLight.position.set(hx, 3, hz); api.add(homeLight);
    if(window.SQJourney){
      NIGHT.basins=['Paul','Silas'].map((name,i)=>{
        const x=i?2.2:-2.2,z=hz;
        const bowl=new T.Mesh(new T.CylinderGeometry(.48,.29,.32,16),api.mat(0x923f2a));
        bowl.position.set(x,.35,z);api.add(bowl);
        const water=new T.Mesh(new T.CylinderGeometry(.43,.43,.05,16),api.mat(0x60bded));
        water.position.set(x,.53,z);api.add(water);
        const basin={x,z,done:false};
        api.interact({x,z,r:1.95,priority:25,label:'Wash '+name+'’s wounds',
          available:()=>NIGHT.asked&&!basin.done,
          use(p){
            if(basin.done||!NIGHT.asked)return;
            basin.done=true;water.visible=false;
            const cloth=new T.Mesh(new T.BoxGeometry(.43,.2,.24),api.mat(0xfff6df));
            cloth.position.set(.31,.93,.19);(i?NIGHT.silas:NIGHT.paul).add(cloth);
            api.task('care');api.bell(i?4:2);
            if(NIGHT.basins.every(b=>b.done)){
              NIGHT.cast?.end();NIGHT.jailer.visible=true;NIGHT.food?.forEach(m=>m.visible=true);
              api.toast('The jailer washed their wounds. Gather at the house.',3300);
            }else api.toast('Now wash '+(i?'Paul':'Silas')+'’s wounds at the other bowl.',3300);
          }});
        return basin;
      });
    }else [['water', 9, -26], ['bread', 11, -30]].forEach(([kind, x, z]) => {
      const g = new T.Group();
      if (kind === 'water') { const b = new T.Mesh(new T.CylinderGeometry(0.45, 0.3, 0.3, 14), api.mat(0x9a3412)); g.add(b); const w = new T.Mesh(new T.CircleGeometry(0.4, 14), api.mat(0x60a5fa)); w.rotation.x = -Math.PI / 2; w.position.y = 0.14; g.add(w); }
      else { const b = new T.Mesh(new T.CylinderGeometry(0.45, 0.35, 0.3, 12), api.mat(0x92400e)); g.add(b); const l = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), api.mat(0xd4a056)); l.position.y = 0.22; g.add(l); }
      const it = api.carryable({ x, z, mesh: g, name: kind === 'water' ? 'bowl of water' : 'bread', to: 'the jailer\'s table', deliverTo: { x: hx, z: hz, r: 2.6 },
        onDeliver(p) { api.task('care'); api.servant(p, 5, 'for caring for Paul and Silas!'); } });
      it.blocked = () => ((window.SQJourney?NIGHT.asked:api.taskDone('light')) ? true : 'Not yet: the jailer needs light first.');
      NIGHT.care.push(it);
    });

    // --- fragments ---
    // 1: crumbling stones along the top of the broken outer wall
    [[-15.2, 14.6, 1.0], [-13.2, 16.4, 1.8], [-15.2, 18.2, 2.6]].forEach(([x, z, top]) => api.crumble({ x, z, top }));
    api.box({ x: -15, z: 20.4, w: 2, d: 1.6, h: 3.4, color: stone });
    api.fragment({ x: -15, z: 20.4, y: 3.4 + 1.3 });
    // 2: deep in the courtyard well (the Fisherman casts a net)
    api.stump(9, 2, 0.9, 1.0);
    api.fragment({ x: 9, z: 2, y: -0.8, net: true });
    // 3: a spring up onto the inner prison roof
    api.spring({ x: 7.4, z: -14.2 });
    api.fragment({ x: 4.5, z: -19, y: 4 + 1.3 });

    // --- Golden Scroll challenge course: along the east of the street ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 39 - i * 2.9, x = 15 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 34], [0, 28], [-2, 20], [2, 16], [0, 10], [-6, 4], [6, -2], [-6, -8], [0, -26], [-4, -32], [4, -32],
      [-13.2, 16.4, 2.7], [5, 8], [-8, 26]]);
    // (no challenge corner: the night in prison is the level)
  },

  // midnight: they pray and sing; then God sends the earthquake
  _midnight(api) {
    if(NIGHT.live){LEVEL._openDoors(api,false);return;}
    if(api.storyPart?.('hymn',()=>LEVEL._openDoors(api)))return;
    LEVEL._openDoors(api,true);
  },
  _openDoors(api,read){
    const open=()=>{ api.toast(window.SQJourney?'The doors are open. Stay with the prisoners at the ring!':'🛡️ Stand firm! Shelter under the stone arches when the ground shakes. The doors are open, but nobody should run away: gather every prisoner to Paul.', 4500);
      NIGHT.quake = true; NIGHT.quakeT = 0;
      NIGHT.doors.forEach((d) => d.show(false));
      NIGHT.prisoners.forEach((p) => { p.state = window.SQJourney?'parked':'idle'; });
      NIGHT.ring.visible = true;
      NIGHT.stocks.visible = false;
      api.sfx('door');
    };
    if(!read)return open();
    api.story([
      { art: '🎵', title: 'Singing in the dark', text: 'And at midnight Paul and Silas prayed, and sang praises unto God: and the prisoners heard them.', ref: 'Acts 16:25' },
      { art: '🌍', text: 'And suddenly there was a great earthquake, so that the foundations of the prison were shaken: and immediately all the doors were opened, and every one\'s bands were loosed.', ref: 'Acts 16:26' }
    ],open);
  },

  update(api, dt) {
    if(window.SQJourney){
      for(const voice of NIGHT.song)voice.notes.forEach((m,i)=>{
        m.visible=!NIGHT.quake;
        m.scale.setScalar(api.time<(voice.at??-2)+.32?1.6:(Math.floor(api.time*2)%4===i?1:.45));
      });
      if(NIGHT.quake&&!NIGHT.calmed&&NIGHT.quakeT>=3.8&&api.near(...NIGHT.GATHER,3.5).length){
        NIGHT.calmed=true;NIGHT.shaking=false;NIGHT.ring.visible=false;
        NIGHT.stones.forEach(s=>{s.rock.visible=s.warn.visible=false;});
        NIGHT.jailer.visible=true;api.task('gather');
      }
    }
    // Hear two alternating voices as the family approaches. The quake has its own trigger.
    if(!NIGHT.live&&!NIGHT.quake&&api.near(0,-11,13).length){
      const beat=Math.floor(api.time*2);
      if(beat!==NIGHT.lastNote){
        NIGHT.lastNote=beat;
        const note=[1,3,4,0,3,2,1,0][beat%8];
        if(note)api.bell(note);
      }
    }
    // the earthquake: shaking for 4 seconds, calm for 4, until everyone is gathered
    if (NIGHT.quake && !NIGHT.calmed) {
      NIGHT.quakeT += dt;
      const was = NIGHT.shaking;
      NIGHT.shaking = (NIGHT.quakeT % 8) < 4;
      if (NIGHT.shaking && !was) api.sfx('hit');
      if (NIGHT.shaking) {
        api.activePlayers().forEach((p) => {
          if (nightUnderShelter(p.pos.x, p.pos.z)) return;                // safe under an arch
          const a = Math.sin(api.time * 7 + p.slot * 2) * Math.PI;
          api.push(p, Math.cos(a) * 3.5, Math.sin(a) * 3.5, dt);         // the Breastplate stands firm
          if (!NIGHT.toldShake) { NIGHT.toldShake = true; api.toast('🌍 The ground is shaking! Shelter under a stone arch, or stand firm with the armour of God.', 4000); }
        });
        if (Math.random() < 0.02) api.puff((Math.random() - 0.5) * 26, 0.2, -18 + Math.random() * 28, 0x9ca3af, 6);
      }
      // falling stones near players (a red ring shows where; the Shield of Faith blocks them)
      NIGHT.stones.forEach((st, i) => {
        if (!NIGHT.shaking && st.y < 0) { st.rock.visible = st.warn.visible = false; return; }
        if (st.y < 0) {
          const ps = api.activePlayers(); if (!ps.length) return;
          const p = ps[(i + Math.floor(api.time)) % ps.length];
          st.x = p.pos.x + (Math.random() - 0.5) * 7; st.z = p.pos.z + (Math.random() - 0.5) * 7; st.y = 9 + Math.random() * 6;
          if (nightUnderShelter(st.x, st.z)) st.x += 4;
        }
        st.y -= 9 * dt;
        st.rock.visible = st.warn.visible = true;
        st.rock.position.set(st.x, st.y, st.z); st.rock.rotation.x += dt * 4;
        st.warn.position.set(st.x, api.groundAt(st.x, st.z) + 0.06, st.z);
        if (st.y <= api.groundAt(st.x, st.z) + 0.35) {
          api.near(st.x, st.z, 1.3).forEach((p) => { if (!nightUnderShelter(p.pos.x, p.pos.z)) api.hit(p, st.x, st.z, 'falling', 'Bonk! A falling stone. The Shield of Faith 🛡️ blocks those, and the arches keep you safe.'); });
          api.puff(st.x, api.groundAt(st.x, st.z), st.z, 0x9ca3af, 5);
          st.y = -1;
        }
      });
    }
    // everyone gathered: the shaking stops, the jailer comes with a call for light
    if (!NIGHT.calmed && api.taskDone('gather')) {
      NIGHT.calmed = true; NIGHT.shaking = false;
      NIGHT.stones.forEach((st) => { st.rock.visible = st.warn.visible = false; });
      NIGHT.jailer.visible = true;
      api.story([
        { art: '🪔', title: 'Nobody ran away', text: 'Then he called for a light, and sprang in, and came trembling, and fell down before Paul and Silas,', ref: 'Acts 16:29' }
      ], () => api.toast('🪔 Bring lamps to the jailer!', 3000));
    }
    if (!NIGHT.asked && api.taskDone('light')) {
      NIGHT.asked = true;
      api.story([
        { art: '❓', text: 'And brought them out, and said, Sirs, what must I do to be saved?', ref: 'Acts 16:30' },
        { art: '✝️', text: 'And they said, Believe on the Lord Jesus Christ, and thou shalt be saved, and thy house.', ref: 'Acts 16:31' }
      ], () => api.toast('🏠 The jailer took Paul and Silas home. Help care for them: bring water for their wounds and bread to the table.', 4500));
      NIGHT.paul.position.set(-1.2, 0, NIGHT.HOUSE[1] - 1.4); NIGHT.silas.position.set(1.2, 0, NIGHT.HOUSE[1] - 1.4);
    }
  },

  afterEpisode(api){
    NIGHT.asked=true;NIGHT.jailer.position.set(0,0,NIGHT.HOUSE[1]-1.5);
    NIGHT.paul.position.set(-1.2,0,NIGHT.HOUSE[1]-1.4);NIGHT.silas.position.set(1.2,0,NIGHT.HOUSE[1]-1.4);
    NIGHT.jailer.visible=false;
    NIGHT.cast=api.storyCast([{name:'Jailer',robe:0x166534,scarf:0xd6d3d1},
      ...[0x99588a,0x328574,0x35598a].map((robe,i)=>({name:'Household member '+(i+1),robe,scarf:0xffe8ad}))],
      {allowSwap:true});
    api.toast('You’re the jailer and his family. Use Action by each blue bowl to wash their wounds.',4800);
  },
  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz))[0];
    const held = ps.map((p) => p.holding).find((h) => h && h.deliverTo);
    if (held) return [held.deliverTo.x, 2, held.deliverTo.z];
    if (!api.taskDone('listen')) return [0, 1.5, -11];
    if(window.SQJourney&&!api.taskDone('gather'))return [0,1,-5];
    if (!api.taskDone('gather')) {
      if (NIGHT.prisoners.some((f) => f.state === 'follow')) return [NIGHT.GATHER[0], 1.5, NIGHT.GATHER[1]];
      const idle = NIGHT.prisoners.filter((f) => f.state === 'idle').map((f) => [f.pos.x, f.pos.y + 2, f.pos.z]);
      return idle.length ? near(idle) : null;
    }
    if(NIGHT.basins&&NIGHT.asked)return near(NIGHT.basins.filter(b=>!b.done).map(b=>[b.x,1,b.z]))||null;
    const list = ((window.SQJourney?NIGHT.asked:api.taskDone('light')) ? NIGHT.care : NIGHT.lamps).filter((it) => !it.delivered && !it.holder).map((it) => [it.x, it.y + 1, it.z]);
    return list.length ? near(list) : null;
  },

  finale: {
    message: '🏠 Everyone gather at the jailer\'s house!',
    beacon: [0, 3, -31],
    inZone(p) { return Math.hypot(p.pos.x - NIGHT.HOUSE[0], p.pos.z - NIGHT.HOUSE[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !NIGHT.told) {
        NIGHT.told = true;
        if(api.storyPart?.('morning',()=>{NIGHT.endT=api.time;}))return false;
        api.story([
          { art: '🎉', text: 'And when he had brought them into his house, he set meat before them, and rejoiced, believing in God with all his house.', ref: 'Acts 16:34' },
          ...(api.shownRef('Ephesians 6:10') ? [] : [{ art: '💪', title: 'Stand firm', text: 'Finally, my brethren, be strong in the Lord, and in the power of his might.', ref: 'Ephesians 6:10' }]),
        ], () => { NIGHT.endT = api.time; });
      }
      return NIGHT.endT !== undefined && api.time - NIGHT.endT > 2;
    }
  }
};

// Acts 16:25–34. The quake is independent of song input. Paul, not the
// players, tells the frightened jailer that everyone is still there.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const r=NIGHT,build=LEVEL.build,objective=LEVEL.objective,update=LEVEL.update;
  LEVEL.approach=false;LEVEL.bounds.maxZ=85;LEVEL.spawn=[0,79];
  LEVEL.bibleConnection.passage='Acts 16:11–40';
  LEVEL.tasks.unshift({id:'street',icon:'📜',label:'Face the owners in the market',total:1});
  LEVEL.tasks.find(t=>t.id==='listen').lockedUntil='street';
  LEVEL.onPlay=api=>{
    r.cast=api.storyCast(['Paul','Silas','Companion 1','Companion 2'].map((name,i)=>({
      name,robe:[0x7c2d12,0x1e3a8a,0x356a5e,0x954945][i],scarf:0xe7e5e4
    })),{allowSwap:true,companion:(i,p)=>i===1?[p.pos.x+1.55,p.pos.z+1.07]:null});
    api.narrate('In Philippi, Lydia sold purple cloth. By the river the Lord opened her heart to Paul’s message. She and her household were baptized.','Acts 16:13–15');
  };
  const guide=api=>!r.freed?[-2,2,51]:[1,2,20];
  const song=[1,3,5,4,5,4,2,1];
  const respond=(api,p)=>{
    if(!r.chorus||r.quake||r.turn<0||r.turn>=8||r.replies.has(r.turn))return;
    const n=r.turn,side=n%2?1:-1,voice=r.song[n%2];
    r.replies.add(n);voice.at=api.time;api.bell(song[n]);
    if(r.lastSinger!==undefined&&r.lastSinger!==p.slot)r.harmonies++;
    r.lastSinger=p.slot;
    api.puff(side*1.55,2,-13.6,0xfcdb8b,6);
    if(r.replies.size===8)api.teamDiscovery('hymn','A midnight duet');
  };
  LEVEL.build=api=>{
    r.live=true;build(api);
    r.food=[];
    const T=api.THREE;
    r.listen.show(false);r.paul.visible=r.silas.visible=r.stocks.visible=false;
    // Bread reaches the table after the wounds have been washed.
    for(let i=0;i<3;i++){
      const loaf=new T.Mesh(new T.SphereGeometry(.28,10,6),api.mat(0xe2ab65));
      loaf.position.set(i*.75-.75,.96,-31.11+.17*(i%2));loaf.scale.set(1.2,.55,.92);
      loaf.visible=false;api.add(loaf);r.food.push(loaf);
    }
    const bystander=(x,z,robe,look={})=>{
      const m=api.storyPerson(robe,0xffdfb8,1,{register:false,...look});
      m.position.set(x,api.terrain(x,z),z);api.add(m);return m;
    };
    r.lydia=bystander(-4.3,74,0x802185);
    for(let k=0;k<3;k++){
      const bolt=new T.Mesh(new T.CylinderGeometry(.24,.24,1.72,9),api.texMat([0x542269,0xa04897,0x77468d][k],'cloth'));
      bolt.rotation.z=Math.PI/2;bolt.position.set(-5.85,.38+k*.23,73.8+k*.13);api.add(bolt);
    }
    r.girl=bystander(-2.7,51,0x668657,{beard:false});
    r.owners=[bystander(-1.7,22,0x8b572c,{beard:true}),bystander(3.7,22,0x5c4265,{beard:true})];
    r.judges=[bystander(-.2,18.5,0x8c2e22,{age:'elder'}),bystander(2.2,18.5,0x632c51,{beard:true})];
    // One sibling can take the high route while another takes the lane.
    r.bolts=[[-3.12,71,.81],[-1.5,67,1.56],[2.05,64,2.42],[3.42,60,1.72],[.94,56.04,1]];
    r.stalls=[[-1.4,46.3,.93],[1.7,42.7,1.81],[3.96,39,2.68],[2.02,35.42,1.91],
      [-1.66,33,2.67],[-3.8,29.3,2.2],[-1.1,25.86,1.17]];
    for(const lane of [r.bolts,r.stalls])for(const a of lane){
      const [x,z,h]=a;
      a.pad=api.box({x,z,w:2.62,d:2.6,y:0,h,tex:lane===r.bolts?'cloth':'wood',color:lane===r.bolts?0x904191:0xa26840,house:false});
      api.leaves([[x,z,h+1]]);
    }
    api.leaves([[-3.4,74],[-6,70],[-6,60],[-5,55],[-2,51],[-5,45],[-5,38],[.33,29],[1,21]]);
    api.interact({x:-2,z:51,r:3.2,priority:25,label:'Turn to the girl and speak as Paul',
      available:()=>!r.freed,
      use(){
        this.remove();r.freed=true;
        api.story([{scene:'girl',title:'On the way to prayer',text:'An enslaved girl had followed them for many days. A spirit let her tell fortunes. Paul commanded it to leave her in the name of Jesus Christ. It left that very hour.',retelling:'Acts 16:16–18'}],
          ()=>api.narrate('Her owners were furious. They had made money from her fortune-telling. They seized Paul and Silas and dragged them into the marketplace.','Acts 16:19'));
      }});
    api.interact({x:1,z:20.8,r:3.37,priority:26,label:'Hear the charge',
      available:()=>r.freed&&!r.trial,
      can:()=>api.canEnterSection()||'Put down what you are carrying.',
      use(){
        r.trial=true;this.remove();
        api.story([{scene:'court',title:'The crowd joined in',text:'The owners accused Paul and Silas of troubling the city and teaching customs the Romans could not accept. The magistrates ordered them beaten with rods. The jailer put their feet in the stocks.',retelling:'Acts 16:20–24'}],()=>{
          api.task('street');r.cast.end();r.cast=null;
          api.enterSection(null,[0,.06,-10.8],'The inner prison');
          r.paul.visible=r.silas.visible=r.stocks.visible=true;
          r.chorus=api.time;r.turn=-1;r.replies=new Set();r.harmonies=0;
          api.narrate('At midnight Paul and Silas prayed and sang to God. The prisoners listened. Tap Action when each note glows.','Acts 16:25');
        });
      }});
    r.ribbon=api.interact({x:-4.3,z:74,r:2.6,priority:22,label:'Unroll a path for the team',
      available:()=>!r.unrolled&&!r.freed,use(){
        r.unrolled=true;this.remove();r.bolts.forEach(b=>b.pad.show(false));
        r.carpet.show(true);api.sfx('bridge');
      }});
    r.carpet=api.box({x:.25,z:63.5,w:10.44,d:19.64,h:.14,y:.08,tex:'cloth',color:0x702979,hidden:true,house:false});
    r.voices=api.interact({x:0,z:-11,r:4.4,priority:35,label:()=>'Answer '+(r.turn%2?'Silas':'Paul'),
      available:()=>!!r.chorus&&!r.quake,use:p=>respond(api,p)});
    api.camZone({minX:-6,maxX:6,minZ:-15,maxZ:-8,yaw:0,height:5.6,back:8.8,focus:[0,1,-13],pull:.54});
    r.route=[[3.8,-9,1.15],[4,-12,2.3],[3,-15,3.3],[3,-23.5,2.9],[2,-26.5,1.65]].map(([x,z,h])=>
      api.box({x,z,w:2.65,d:2.55,y:h-.3,h:.3,color:0xb68149,tex:'wood',hidden:true,house:false}));
    api.interact({x:2.5,z:-7,r:2.7,vRange:3.4,priority:28,label:'Ask Paul and Silas about salvation',
      available:()=>!!r.answer,
      use(){
        this.remove();
        api.story([{scene:'stay',title:'The jailer asked',text:'And brought them out, and said, Sirs, what must I do to be saved?',ref:'Acts 16:30'},
          {scene:'stay',title:'Paul and Silas answered',text:'And they said, Believe on the Lord Jesus Christ, and thou shalt be saved, and thy house.',ref:'Acts 16:31'}],()=>{
          const done=r.answer;r.answer=null;
          r.route.forEach(p=>p.show(true));done();
        });
      }});
  };
  LEVEL.update=(api,dt)=>{
    if(!r.trial){
      for(const lane of [r.bolts,r.stalls])for(const b of lane){
        if(b.hit||!api.activePlayers().some(p=>p.onGround&&p.standingOn===b.pad.platform))continue;
        b.hit=true;api.puff(b[0],b[2],b[1],0xfbe3a9,3);
        if(lane.every(a=>a.hit))api.teamDiscovery(lane===r.bolts?'purple':'stalls',lane===r.bolts?'Purple cloth':'Market stalls');
      }
      if(!r.freed&&api.near(-2,51,15).length&&!r.heard){
        r.heard=true;
        api.narrate('Day after day, a girl followed Paul and his companions, calling out. Her owners made money from her.','Acts 16:16–18');
      }
    }
    if(r.chorus&&!r.quake){
      const age=api.time-r.chorus;
      const k=Math.floor((age-.76)/.86);
      if(k>=0&&k!==r.turn&&k<8){r.turn=k;api.bell(song[k]);}
      if(k>=8){
        r.voices.remove();api.task('listen');LEVEL._midnight(api);
        api.narrate('Suddenly an earthquake shook the prison. Every door opened and everyone’s chains came loose. Nobody fled.','Acts 16:26–28');
      }
    }
    update(api,dt);
    if(r.chorus&&!r.quake){
      if(!r.warned&&!api.near(0,-11,4.4).length){r.warned=true;api.toast('Return to the music to sing.',1600);}
      for(const [i,voice] of r.song.entries()){
        voice.notes.forEach((m,n)=>{
          const beat=n*2+i;
          m.material=api.mat(r.replies.has(beat)?0x59dcac:beat===r.turn?0xffdc62:0x8a8498);
          m.scale.setScalar(beat===r.turn?1.9:.88);
        });
        api.posePerson(i?r.silas:r.paul,{dt,expression:'listen',talking:r.turn>=0&&r.turn%2===i});
      }
    }
  };
  LEVEL.readingShot=(api,page)=>({
    girl:[-2.1,1.21,51,5.48,.28,.08],court:[.94,1.32,20,7.54,.3,-.19],
    stay:[1.16,1.08,-7.57,6.11,.28,.18],table:[0,1.06,-31.6,6,.41,.08]
  })[page.scene];
  LEVEL.animateReading=(api,page,t)=>{
    if(page.scene==='table'){
      api.readingPose(r.jailer,{place:[0,-32.52,0],expression:'wonder'});
      api.readingPose(r.paul,{expression:'listen',talking:t<2});
      api.readingPose(r.silas,{expression:'listen'});
    }
    if(page.scene==='girl'){
      if(r.cast)api.readingPose(r.cast.actors[0].mesh,{place:[-1.37,51,-.95],expression:'listen',talking:t<2});
      api.readingPose(r.girl,{expression:'listen',turn:.46});
    }
    if(page.scene==='court'){
      if(r.cast)r.cast.actors.slice(0,2).forEach((a,i)=>api.readingPose(a.mesh,{place:[i?1.67:.25,21.46,Math.PI],expression:'worry'}));
      r.owners.forEach((m,i)=>api.readingPose(m,{expression:'worry',place:[i?3.6:-1.5,21.5,i?-1.74:1.74],talking:i===0}));
    }
    if(page.scene==='stay'){
      api.readingPose(r.jailer,{place:[2.14,-7,-1.53],expression:'worry',turn:-.19});
      api.readingPose(r.paul,{place:[-.15,-7.81,1],expression:'listen',talking:t<3});
      api.readingPose(r.silas,{place:[-1.65,-8.32,.9],expression:'listen'});
    }
  };
  LEVEL.fieldEvent=(api,when,done)=>{
    if(when!=='gather')return false;
    r.jailer.position.set(2.5,0,-7);
    r.jailer.rotation.y=-.88;
    api.story([{scene:'stay',title:'We are all here!',text:'Seeing the open doors, the jailer thought the prisoners had escaped. He was about to take his own life. Paul shouted for him to stop. Everyone was still there!',retelling:'Acts 16:27–28'}],()=>{
      r.answer=done;
      api.toast('Go to the jailer and use Action to hear his question.',3600);
    });
    return true;
  };
  LEVEL.playHint=()=>!r.trial?r.freed?'Go to the owners near the prison · Action':'Look for the girl in green · Action':
    !r.quake?'Action on the gold notes · '+(r.replies?.size||0)+' / 8':r.answer?'Action beside the jailer.':r.asked&&!r.basins.every(b=>b.done)?'Take the wooden steps or go around the prison. Wash their wounds.':'';
  LEVEL.objective=api=>!r.trial?guide(api):r.answer?[2.5,1.6,-7]:objective(api);
  // Keep the landing clear of the house roof.
  LEVEL.finale.beacon=[8,2,-31];
  LEVEL.finale.inZone=p=>p.pos.x>6.4&&Math.hypot(p.pos.x-8,p.pos.z+31)<3.3&&p.pos.y<2;
  LEVEL.finale.message='Jump onto the Bible to the right of the house.';
  LEVEL.finale.onUpdate=(api,t)=>{
    if(t>.5&&!r.told){
      r.told=true;
      api.story([{scene:'table',title:'At the jailer’s house',text:'Paul and Silas spoke the word of the Lord to everyone in the house. The jailer washed their wounds. He and his family were baptized. He gave them food and rejoiced in God.',retelling:'Acts 16:32–34'},
        {title:'The next morning',text:'Paul and Silas were Roman citizens. The magistrates had beaten them without a trial. They came in person to lead them out. Paul and Silas encouraged the believers at Lydia’s house before leaving.',retelling:'Acts 16:35–40'}],()=>{r.endT=api.time;});
    }
    return r.endT!==undefined&&api.time-r.endT>1;
  };
}
