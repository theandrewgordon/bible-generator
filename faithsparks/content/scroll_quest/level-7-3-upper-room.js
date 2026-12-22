/* =====================================================================
 * LEVEL 7-3: THE UPPER ROOM  (Luke 22:7-20; John 13:1-17, 34)
 * ---------------------------------------------------------------------
 * Jerusalem at sunset. Walk toward -z:
 *   City gate   (z 40..30)   Scribe reads the gate inscription (hidden steps, fragment)
 *   Streets     (z 30..-30)  follow the man with the water pitcher; the well (Fisherman);
 *                            the olive press with its turning beam (fragment)
 *   The house   (z -32..-44) outside stairs up to the large upper room
 * Tasks: follow the man to the house, picking up 5 things on the way (they go on the table when you
 *   reach the upper room); light 4 lamps.
 * The campaign plays the supper. Standalone play uses the original cards.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const ROOM = {
  guide: null,           // the man carrying a pitcher of water
  path: [[0, 31], [0, 20], [-7, 14], [-7, 2], [4, -4], [4, -18], [-2, -24], [-2, -31.6]],
  seg: 0,
  arrived: false,
  items: [],
  lamps: [],
  steps: [],
  TOP: 3.6,              // floor height of the upper room
  TABLE: [0, -38]
};

function inUpperRoom(p) { return p.pos.y > ROOM.TOP - 0.4 && Math.abs(p.pos.x) < 6 && p.pos.z < -32.8 && p.pos.z > -43.2; }

const LEVEL = {
  id: '7-3',
  bibleConnection: {"passage": "Luke 22:7–20; John 13:1–17", "text": "Jesus shared the Passover meal, spoke of His body and blood, and washed His disciples’ feet. Our table route and lamps imagine preparing the room. His service points ahead to His willing death for us."},
  world: 'World 7-3',
  title: 'The Upper Room',
  town: true,                 // houses get doors, windows, awnings (engine house kit)
  time: 'sunset',
  leafIcon: '🌿',
  leafColor: 0x4d7c0f,
  spawn: [0, 39],
  bounds: { minX: -19, maxX: 19, minZ: -48, maxZ: 44 },
  approach: ['stones', 'crumbles', 'ledge'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Follow the man carrying the water pitcher. He will lead you to the house!',

  intro: [
    { text: 'And he sent Peter and John, saying, Go and prepare us the passover, that we may eat.', ref: 'Luke 22:8' },
    { text: 'A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.', ref: 'John 13:34' }
  ],

  introStory: [
    { art: '🏙️', title: 'Getting ready', text: 'And he sent Peter and John, saying, Go and prepare us the passover, that we may eat.', ref: 'Luke 22:8' }
  ],

  tasks: [
    { id: 'follow', icon: '🏺', label: 'Follow the man with the water pitcher', total: 1 },
    { id: 'prepare', icon: '🧺', label: 'Pick up things for the table on the way', total: 5 },
    { id: 'lamps', icon: '🪔', label: 'Light the lamps', total: 4 }
  ],

  memoryVerse: { text: 'For I have given you an example, that ye should do as I have done to you.', ref: 'John 13:15' },

  ending: {
    verse: { text: 'A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.', ref: 'John 13:34' },
    message: 'Jesus, the Lord of all, served His friends, and then gave His life for them.'
  },

  quiz: [
    { q: 'Who did the disciples follow to find the house?', ref: 'Luke 22:10', options: ['A Roman soldier', 'A man bearing a pitcher of water', 'A shepherd with his sheep'], answer: 1 },
    { q: 'What did Jesus do with a towel and a basin?', ref: 'John 13:5', options: ['He cleaned the table', 'He fed the animals', 'He washed the disciples\' feet'], answer: 2 },
    { q: 'What did Jesus say about the bread?', ref: 'Luke 22:19', options: ['"This is my body which is given for you"', '"Save it for tomorrow"', '"Give it to the birds"'], answer: 0 }
  ],

  music: {
    bpm: 88,
    notes: [64, 0, 67, 0, 69, 0, 71, 69, 67, 0, 64, 0, 62, 0, 0, 0,
            64, 0, 67, 69, 71, 0, 72, 71, 69, 0, 67, 0, 64, 0, 0, 0],
    bass: [40, 40, 45, 45, 43, 43, 40, 40]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) { return Math.sin(x * 0.3) * Math.cos(z * 0.2) * 0.12; },

  groundColor(x, z, h) {
    if (Math.abs(x) < 3.5 || (z > 26 && z < 34)) return (Math.floor(x / 1.5) + Math.floor(z / 1.5)) % 2 ? 0xb8a07a : 0xae956e;   // paved street
    return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xc7b08a : 0xbca57f;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const stone = 0xd8c39c, dark = 0xb59f78;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)

    // --- city gate (Scribe reads the inscription: hidden steps up the right tower) ---
    [-8, 8].forEach((x) => api.box({ x, z: 36, w: 4, d: 4, h: 6, color: dark }));
    const arch = new T.Mesh(new T.BoxGeometry(12, 1.2, 4), api.mat(dark)); arch.position.set(0, 6.6, 36); api.add(arch);
    const plaque = new T.Mesh(new T.BoxGeometry(1.6, 1, 0.15), api.mat(0xa8a29e)); plaque.position.set(5.9, 1.8, 33.9); api.add(plaque);
    [[11.4, 34.6, 1.2], [11.4, 37.2, 2.4], [11.4, 39.8, 3.6], [8.8, 40.4, 4.8]].forEach(([x, z, top]) =>
      ROOM.steps.push(api.box({ x, z, w: 1.8, h: 0.4, d: 1.8, y: top - 0.4, hidden: true, color: 0xcbb994 })));
    api.fragment({ x: 8, z: 36, y: 6 + 1.3 });
    api.interact({
      x: 5.9, z: 33.4, r: 2.4, vRange: 3, label: 'Read inscription',
      can: (p) => (p.role.id === 'scribe' ? true : 'Old writing on the gate. Only the Scribe can read it (Tab / RB to switch).'),
      use(p) {
        this.remove();
        ROOM.steps.forEach((s) => s.show(true));
        api.sfx('build'); api.puff(11, 3, 37, 0xfde047, 12); api.servant(p, 3);
        api.toast('📜 The Scribe read the inscription: steps appeared up the gate tower!', 3000);
      }
    });

    // --- houses and stalls along the streets ---
    const house = (x, z, w, d, h) => {
      api.box({ x, z, w, d, h, color: stone });
      const lip = new T.Mesh(new T.BoxGeometry(w + 0.2, 0.2, d + 0.2), api.mat(dark)); lip.position.set(x, h, z); api.add(lip);
    };
    [[-14, 24, 6, 7, 4], [-14, 6, 6, 8, 3.6], [-14, -10, 6, 7, 4.2], [14, 26, 6, 6, 3.4], [14, 8, 6, 8, 4], [12, -26, 6, 7, 3.8], [-13, -28, 6, 6, 3.4]]
      .forEach(([x, z, w, d, h]) => house(x, z, w, d, h));
    [[6, 14, 0xb45309], [-6, 22, 0x2563eb], [7, 0, 0x16a34a], [-5, -16, 0x9333ea]].forEach(([x, z, cloth]) => {
      api.box({ x, z, w: 3.4, h: 1, d: 1.5, color: 0x8b5e34 });
      const aw = new T.Mesh(new T.BoxGeometry(3.8, 0.1, 2), api.mat(cloth)); aw.position.set(x, 2.2, z); api.add(aw);
    });

    // --- the well (the Fisherman nets a fragment from the bottom) ---
    api.stump(9, -12, 0.9, 1.1);
    const water = new T.Mesh(new T.CircleGeometry(0.85, 16), new T.MeshBasicMaterial({ color: 0x0c1a2e })); water.rotation.x = -Math.PI / 2; water.position.set(9, 0.92, -12); api.add(water);
    api.fragment({ x: 9, z: -12, y: -1.6, net: true });

    // --- the olive press: a turning beam (sweeper) guards a fragment beside the millstone ---
    const mill = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 0.5, 16), api.mat(0x9ca3af)); mill.position.set(-10, 0.25, -14); api.add(mill);
    api.sweeper({ x: -10, z: -14, length: 7, speed: 1.5 });
    api.fragment({ x: -10, z: -11.8, y: 1.1 });

    // --- the house with the large upper room ---
    api.box({ x: 0, z: -38, w: 12, d: 10, h: ROOM.TOP, color: stone });
    const door = new T.Mesh(new T.BoxGeometry(1.4, 2.2, 0.1), api.mat(0x3f2a16)); door.position.set(-2, 1.1, -32.95); api.add(door);
    for (let i = 0; i < 8; i++) api.box({ x: -6.9, z: -33.6 - i * 0.9, w: 1.6, d: 0.9, h: (i + 1) * ROOM.TOP / 8, color: 0xc2ad84 });
    const wall = (x, z, w, d) => api.box({ x, z, w, d, h: 1.1, y: ROOM.TOP, color: dark });
    wall(0, -42.8, 12, 0.4);                                           // back
    wall(5.8, -38, 0.4, 10);                                           // right
    wall(-5.8, -36.2, 0.4, 6.4);                                       // left (gap near the stairs)
    [[-5.8, -33.2], [5.8, -33.2], [-5.8, -42.8], [5.8, -42.8]].forEach(([x, z]) => {
      const pillar = new T.Mesh(new T.BoxGeometry(0.5, 2.8, 0.5), api.mat(dark)); pillar.position.set(x, ROOM.TOP + 1.4, z); api.add(pillar);
    });
    api.box({ x: ROOM.TABLE[0], z: ROOM.TABLE[1], w: 5, d: 1.4, h: 0.55, y: ROOM.TOP, color: 0x7a5230 });
    for (let i = 0; i < 6; i++) {
      [-1.3, 1.3].forEach((dz) => {
        const c = new T.Mesh(new T.BoxGeometry(0.7, 0.2, 0.7), api.mat([0xb91c1c, 0x1d4ed8, 0x15803d][i % 3])); c.position.set(-2.1 + i * 0.84, ROOM.TOP + 0.1, ROOM.TABLE[1] + dz); api.add(c);
      });
    }
    // things that appear on the table as they are brought
    const onTable = [];
    [[-1.8, 0x2563eb], [-0.9, 0xf5f5f4], [0, 0xd6a35c], [0.9, 0x7f1d1d], [1.8, 0xca8a04]].forEach(([dx, col]) => {
      const m = new T.Mesh(new T.CylinderGeometry(0.2, 0.18, 0.35, 10), api.mat(col)); m.position.set(dx, ROOM.TOP + 0.75, ROOM.TABLE[1]); m.visible = false; api.add(m); onTable.push(m);
    });

    // --- the five things to carry up ---
    const makeItem = (kind) => {
      const g = new T.Group();
      if (kind === 'jar') { const j = new T.Mesh(new T.CylinderGeometry(0.35, 0.5, 1.0, 12), api.mat(0xb45309)); g.add(j); }
      else if (kind === 'basin') { const b = new T.Mesh(new T.CylinderGeometry(0.55, 0.4, 0.3, 14), api.mat(0x94a3b8)); g.add(b); const tw = new T.Mesh(new T.BoxGeometry(0.9, 0.08, 0.4), api.mat(0xf5f5f4)); tw.position.y = 0.2; g.add(tw); }
      else if (kind === 'bread') { const b = new T.Mesh(new T.CylinderGeometry(0.5, 0.38, 0.35, 12), api.mat(0xa16207)); g.add(b); const l = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), api.mat(0xe8b86d)); l.scale.y = 0.5; l.position.y = 0.22; g.add(l); }
      else if (kind === 'cup') { const c = new T.Mesh(new T.CylinderGeometry(0.22, 0.12, 0.4, 12), api.mat(0xa8a29e)); g.add(c); }
      else { const o = new T.Mesh(new T.SphereGeometry(0.35, 10, 8), api.mat(0xca8a04)); o.scale.y = 1.2; g.add(o); }
      return g;
    };
    const names = { jar: 'water jar', basin: 'basin and towel', bread: 'bread', cup: 'cup', oil: 'lamp oil' };
    if(window.SQJourney)onTable.forEach(m=>m.visible=true);
    else [['jar', 10.6, -12.2, true], ['basin', -4, 8, false], ['bread', 6, 12, false], ['cup', -11.6, -3, false], ['oil', 3, -24, false]].forEach(([kind, x, z, heavy], i) => {
      const it = api.gatherable({ x, z, mesh: makeItem(kind), task: 'prepare', onGet(p) { api.servant(p, 5, 'for getting the room ready!'); } });
      it.slot = onTable[i];                                         // set on the table once someone is in the upper room
      ROOM.items.push(it);
    });

    // --- lamps in the upper room ---
    [[-4.4, -34.6], [4.4, -34.6], [-4.4, -41.4], [4.4, -41.4]].forEach(([x, z]) => {
      const stand = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 1.2, 6), api.mat(0x6b4a2b)); stand.position.set(x, ROOM.TOP + 0.6, z); api.add(stand);
      const flame = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: 0x57534e })); flame.position.set(x, ROOM.TOP + 1.32, z); api.add(flame);
      const L = { x, z, flame, lit: false };
      if(window.SQJourney){flame.material.color.setHex(0xffce62);flame.scale.y=1.5;L.lit=true;}
      else L.zone = api.zone({
        x, z, y: ROOM.TOP, r: 1.3, time: 1.2, color: 0xfacc15,
        onDone(helpers) {
          L.lit = true; flame.material.color.setHex(0xfde047); flame.scale.set(1, 1.6, 1);
          api.puff(x, ROOM.TOP + 1.3, z, 0xfde047, 8); api.task('lamps');
          helpers.forEach((p) => api.servant(p, 2));
        }
      });
      ROOM.lamps.push(L);
    });

    if(window.SQJourney){
      if(!LEVEL.excursion){
        LEVEL.procession(api);
        const teacher=ROOM.teacher=api.storyPerson(0xfff8dc,0x903729,1.05,{beard:true,register:false});
        teacher.position.set(-1.65,ROOM.TOP,-35.5);teacher.visible=false;api.add(teacher);
        LEVEL.friendsAtTable(api);
        ROOM.wash=makeItem('basin');ROOM.wash.visible=false;api.add(ROOM.wash);
        onTable[2].visible=onTable[3].visible=false;
        for(const [kind,x] of [['bread',-1.65],['cup',1.65]]){
          const item=ROOM[kind]=makeItem(kind);
          item.position.set(x,ROOM.TOP+.77,-38);item.scale.setScalar(kind==='bread'?1.1:1.65);api.add(item);
          api.interact({x,y:ROOM.TOP,z:-38,r:2.25,priority:20,
            label:kind==='bread'?'Remember the bread':'Remember the cup',
            available:()=>ROOM.meal===kind,
            use(){
              if(kind==='bread'){
                ROOM.meal='cup';
                api.story([{title:'The bread',text:'And he took bread, and gave thanks, and brake it, and gave unto them, saying, This is my body which is given for you: this do in remembrance of me.',ref:'Luke 22:19'}]);
              }else{
                ROOM.meal='signal';
                api.story([{title:'The cup',text:'Likewise also the cup after supper, saying, This cup is the new testament in my blood, which is shed for you.',ref:'Luke 22:20'}],
                  ()=>api.narrate('Jesus was troubled. One of them would betray him. Peter signaled to the disciple Jesus loved.','John 13:21–24'));
              }
            }});
        }
      }
      const towel=makeItem('basin');towel.position.set(-3.9,ROOM.TOP+.42,-36);api.add(towel);
      api.interact({x:-3.9,y:ROOM.TOP,z:-36,r:2.4,label:'Take the basin and towel',
        available:()=>ROOM.arrived&&!api.taskDone('prepare'),use(){
          api.task('prepare');towel.visible=false;api.sfx('pickup');
          api.toast('Come to the table. Jesus is taking the place of a servant.',3500);
        }});
      api.interact({x:0,z:ROOM.TABLE[1]+1.45,y:ROOM.TOP,r:2.35,label:'Sit at supper',
        available:()=>api.taskDone('prepare')&&!api.taskDone('lamps'),use(){api.task('lamps');if(LEVEL.liveOpening)LEVEL.fieldEvent(api,'lamps');}});
    }
    // --- the man with the water pitcher ---
    const man = person(0x854d0e, 0xf5f5f4, 1, { beard: true });
    const pitcher = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 0.55, 10), api.mat(0x1d4ed8)); pitcher.position.set(0, 1.9, 0); man.add(pitcher);
    man.position.set(ROOM.path[0][0], api.terrain(ROOM.path[0][0], ROOM.path[0][1]), ROOM.path[0][1]);
    api.add(man);
    if(ROOM.king)man.visible=false;
    ROOM.guide = { mesh: man, x: ROOM.path[0][0], z: ROOM.path[0][1] };

    // --- Golden Scroll challenge course up the side alley ---
    api.course([
      { x: -9, z: 19, top: 1.04, kind: 'block' },
      { x: -8.2, z: 15.6, top: 2.04, kind: 'float' },
      { x: -9, z: 12.2, top: 2.94, kind: 'crumble' },
      { x: -8.2, z: 8.8, top: 3.74, kind: 'crumble' },
      { x: -9, z: 5.4, top: 3.94, kind: 'float' },
      { x: -8.2, z: 2, top: 4.24, kind: 'spring' },
      { x: -9, z: -1.4, top: 8.44, kind: 'float' },
      { x: -8.2, z: -4.8, top: 9.04, kind: 'crumble' },
      { x: -9, z: -8.2, top: 9.64, kind: 'float' }
    ]);

    api.leaves([[0, 34], [0, 26], [-3, 18], [-7, 10], [-6, 4], [2, -2], [4, -10], [3, -16], [0, -22], [-2, -28],
      [8.8, 40.4, 5.8], [-10, -16.5], [-12, -11], [12, -16], [-7, -38, 2.2]]);
  },

  friendsAtTable(api){
    const r=ROOM;
    const places=[[-3.12,-39.1],[-4.52,-38.27],[-1.19,-40.4],[.3,-40.6],[1.75,-40.5],[3.25,-39.8],[4.2,-38.35],[4.15,-36.8],[3.42,-35.3],[-4.2,-40.65],[4.58,-40.99]];
    r.guests=places.map(([x,z],i)=>{
      const color=[0x468088,0x8b5441,0x92722f,0x507042,0x324d87,0x794971][i%6];
      const m=i<2?api.storyPerson(color,0xf1d5a1,.96,{beard:!!i,register:false}):api.crowdPerson(i+18,color,0xf0d3a1);
      m.position.set(x,r.TOP,z);m.rotation.y=Math.atan2(-x,-38-z);m.visible=false;api.add(m);
      return m;
    });
    [r.friend,r.judas]=r.guests;
    api.interact({x:-2.4,z:-39.85,y:r.TOP,r:2.12,priority:25,label:'Signal to the disciple Jesus loved',
      available:()=>r.meal==='signal',
      use(){
        r.meal='night';r.leftAt=api.time;
        api.narrate('The disciple asked who it was. Jesus dipped a piece of bread and gave it to Judas Iscariot. Satan entered Judas. He went out into the night.','John 13:25–30');
        api.darkness(.39);
      }});
  },
  leaving(api,dt){
    const r=ROOM,t=api.time-r.leftAt,man=r.judas;
    // Down the real stairs, without leaving the upper room camera.
    const path=[[-4.52,-38.27],[-4.6,-40.65],[-6.9,-40.4],[-6.9,-36],[-6.9,-32]];
    const u=Math.max(0,Math.min(3.999,(t-.7)*1.44)),a=path[Math.floor(u)],b=path[Math.ceil(u)||1],k=u%1;
    const z=a[1]+(b[1]-a[1])*k;
    man.position.set(a[0]+(b[0]-a[0])*k,u<2?r.TOP:Math.max(0,r.TOP+(Math.min(0,-40-z))*.46),z);
    man.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
    api.posePerson(man,{dt,stride:t>.7?.81:0,headPitch:.22,expression:'worry'});
    if(t<3.5)return;
    man.visible=false;r.meal='done';r.focus.pull=0;r.focus.height=10;r.focus.back=14;
    r.cast?.end();r.cast=null;api.task('supper');
    api.narrate('Jesus told them to love one another as he loved them. After singing a hymn they went out to the Mount of Olives.','John 13:34 · Matthew 26:30');
  },
  procession(api){
    const T=api.THREE,r=ROOM;
    r.entry='colt';
    // The messengers are not named in the account of the colt. Peter and
    // John are named later when Jesus sends them to prepare Passover.
    const actor=(x,z,robe,scarf,beard=true)=>{
      const m=api.storyPerson(robe,scarf,1,{beard,register:false});
      m.position.set(x,api.terrain(x,z),z);api.add(m);return m;
    };
    const c=r.colt=api.animalMesh('donkey');api.add(c);
    c.position.set(-7,api.terrain(-7,68),68);c.rotation.y=.9;
    r.king=actor(1,59,0xfff8dc,0x903729);
    r.owner=actor(-9.35,67.9,0x547c8b,0xf7cf8c);
    r.owner.rotation.y=1.25;
    api.box({x:-11,z:64,w:5,d:4,h:3.4,color:0xeac994});
    api.box({x:10,z:69,w:5.4,d:6,h:3.2,color:0xd09464});
    for(const [x,z] of [[-10,77],[8,60],[9,79],[-10,54]])api.tree(x,z,1.16,0x617d51);
    const tether=r.tether=new T.Mesh(new T.TorusGeometry(.49,.053,7,16),api.texMat(0xe4bf77,'wood'));
    tether.position.set(-6.95,1.05,68);tether.rotation.x=Math.PI*.5;api.add(tether);
    r.terraces=[[-2,65,.87],[1.6,63,1.74],[4.4,59,2.5]].map(([x,z,h])=>{
      api.box({x,z,w:2.9,d:2.9,h,y:0,house:false,color:0xc69963,tex:'stone'});
      api.leaves([[x,z,h+.83]]);return {x,z,h};
    });
    r.procession=[];api.camZone({minX:-6,maxX:6,minZ:40,maxZ:58,height:6.85,back:12.75,yaw:.13});
    r.palms=[53,47,41].map((z,i)=>{
      const side=i===1?-1:1,x=side*2.55;
      api.box({x,z,y:0,w:2.85,d:2.8,h:.72,tex:'stone',house:false,color:0xc3a470});
      const cloak=new T.Mesh(new T.BoxGeometry(2.4,.08,2.7),api.texMat([0x267e80,0x8c4e9d,0xb43b2c][i],'cloth'));
      cloak.position.set(0,.13,z);api.add(cloak);cloak.visible=false;
      const stripe=new T.Mesh(new T.BoxGeometry(2.4,.018,.2),api.mat(0xffd473));
      stripe.position.set(0,.05,.88);cloak.add(stripe);
      const disk=new T.Mesh(new T.RingGeometry(.83,1.08,24),api.mat(0xffda55));
      disk.rotation.x=-Math.PI/2;disk.position.set(x,.75,z);api.add(disk);
      for(const s of [-1,1]){
        const m=api.crowdPerson(3*i+(s+1),[0x395f9b,0x853622,0xb59539][i],0xeed4ae);
        m.position.set(s*4.85,api.terrain(s*4.85,z),z);m.rotation.y=-s*1.2;api.add(m);
        const palm=new T.Group();
        palm.position.set(s*3.95,1.1,z+.24);api.add(palm);
        const stem=new T.Mesh(new T.CylinderGeometry(.027,.036,1.85,5),api.mat(0xbfc64d));
        stem.position.y=.84;palm.add(stem);
        for(let k=0;k<5;k++)for(const f of [-1,1]){
          const blade=new T.Mesh(new T.ConeGeometry(.11,.66-.055*k,4),api.mat(k%2?0x509131:0x75ac46));
          blade.rotation.z=-f*.86;blade.position.set(f*(.215-.02*k),.66+k*.245,0);palm.add(blade);
        }
        r.procession.push({m,palm,s});
      }
      return {x,z,cloak,disk};
    });
    api.interact({x:-7,z:68,r:2.95,priority:24,label:'Untie the colt',
      available:()=>r.entry==='colt',
      use(){
        r.entry='lead';r.tether.visible=false;
        api.narrate('The owners asked why they were untying it. The disciples answered, “The Lord hath need of him.”','Luke 19:30–34');
      }});
    // A winding high line follows the blue jar. The open street works too.
    r.channel=[[-2.9,23,1],[-3.3,18.6,1.95],[-3.9,14.15,2.95],[-4.3,9.5,3.25],[-3.25,4.7,2.5],[-.55,.6,1.55],
      [.8,-3.7,.85],[.9,-8.3,1.66],[.55,-13.1,2.55],[.8,-17.8,3.05],[-1.55,-21.9,2.2],[-3.5,-26,1.35]].map(([x,z,h],i)=>{
      api.box({x,z,y:h-.35,w:2.94,d:3.24,h:.35,tex:'stone',house:false,color:0x91abb9});
      api.box({x,z,y:0,w:1.3,d:1.64,h:h-.35,tex:'stone',house:false,color:0xbd9871});
      const strip=new T.Mesh(new T.BoxGeometry(1.54,.04,3.2),api.mat(i%2?0x2c919d:0x469aba));
      strip.position.set(x,h+.025,z);api.add(strip);
      api.leaves([[x,z,h+.98]]);return {x,z,h,strip};
    });
  },
  onPlay(api) {
    if (!window.SQJourney || LEVEL.excursion) return;
    ROOM.cast=api.storyCast(['Disciple 1','Disciple 2','Helper 1','Helper 2'].map((name,i)=>({
      name,robe:[0x1e3a8a,0x984736,0x587248,0x694b88][i],scarf:0xeee1ca
    })),{allowSwap:true});
    api.narrate('Jesus sent two disciples into the village. They would find a young donkey no one had ridden.','Luke 19:29–31');
  },
  intoJerusalem(api,dt){
    const r=ROOM,ps=api.activePlayers(),c=r.colt,k=r.king;
    const walk=(x,z)=>{
      const d=Math.hypot(x-c.position.x,z-c.position.z),n=d>.01?Math.min(1,dt*9.5/d):0;
      if(d>.12)c.rotation.y=Math.atan2(x-c.position.x,z-c.position.z);
      c.position.x+=(x-c.position.x)*n;c.position.z+=(z-c.position.z)*n;
      c.position.y=api.terrain(c.position.x,c.position.z);
      for(const leg of c.children)if(leg.name==='leg'){
        const a=api.time*13+leg.userData.phase;
        leg.rotation.x=d>.3?.5*Math.sin(a):0;
        leg.children[0].rotation.x=d>.3?Math.max(0,Math.cos(a))*.55:0;
      }
      return d;
    };
    if(!ps.length||r.entry==='colt')return;
    if(r.entry==='lead'){
      const lead=ps.reduce((a,b)=>Math.hypot(a.pos.x-1,a.pos.z-59)<Math.hypot(b.pos.x-1,b.pos.z-59)?a:b);
      const near=Math.hypot(lead.pos.x-1,lead.pos.z-59)<4.4;
      const d=walk(near?0:lead.pos.x-1.35,near?59:lead.pos.z+1.6);
      if(near&&d<.65){
        r.entry='palms';c.rotation.y=Math.PI;
        api.narrate('They put their cloaks on the colt and set Jesus on it. The crowd praised the King. Jump on the gold stones to spread cloaks along the road.','Luke 19:35–38 · John 12:12–15');
      }
      return;
    }
    const front=Math.min(...ps.map(p=>p.pos.z));
    walk(0,Math.max(39,Math.min(c.position.z,front+2.3)));
    k.position.copy(c.position);k.position.y+=(c.userData.back||1.12)-.14;
    k.rotation.y=Math.PI;api.posePerson(k,{dt,expression:'listen',headPitch:.1});
    k.userData.storyActor.feet.forEach(m=>m.visible=false);
    for(const {m,palm,s} of r.procession)palm.rotation.z=s*(.16+.34*Math.sin(api.time*4+m.position.z));
    for(const b of r.palms){
      const jump=ps.some(p=>p.onGround&&Math.abs(p.pos.y-.72)<.14&&Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.63);
      if(jump&&!b.hit){
        b.hit=true;b.disk.visible=false;api.sfx('chime');
        if(r.palms.every(t=>t.hit))api.teamDiscovery('palm-street','Three cloaks');
      }
      if(jump||c.position.z<b.z+.85)b.cloak.visible=true;
    }
    if(front>39.7||c.position.z>39.6||!api.canEnterSection())return;
    r.entry=null;
    for(const {m,palm} of r.procession)m.visible=palm.visible=false;
    r.palms.forEach(b=>b.disk.visible=false);
    c.visible=false;k.visible=false;r.guide.mesh.visible=true;
    api.task('gate');
    LEVEL.preparation(api);
    api.story([{title:'The King wept over Jerusalem',text:'Jesus saw the city and wept over it. Its enemies would destroy it. Later, he sent Peter and John to get the Passover meal ready. They would meet a man carrying water.',retelling:'Luke 19:41–44 · Luke 22:7–13'}]);
  },
  preparation(api){
    ROOM.cast = api.storyCast(['Peter','John','Game helper 1','Game helper 2'].map((name,i) => ({
      name, robe:[0x1e3a8a,0x984736,0x587248,0x694b88][i], scarf:0xeee1ca, look:{beard:i===0}
    })), {allowSwap:true});
  },
  fieldEvent(api,when){
    if(!ROOM.teacher||when!=='lamps')return false;
    LEVEL.hideCheckpoint=true;ROOM.meal='basin';ROOM.knelt=api.time;
    const count=12-api.activePlayers().length;
    ROOM.guests.forEach((m,i)=>{m.visible=i<count;});
    ROOM.teacher.visible=true;
    ROOM.focus=api.camZone({minX:-5,maxX:5,minZ:-42,maxZ:-33,focus:[0,4.4,-37],height:6,back:9,pull:.83});
    ROOM.wash.visible=true;ROOM.wash.position.set(-.85,ROOM.TOP+.16,-36);
    api.toast('Jesus took a towel and began to wash the disciples’ feet.',3500);
    return true;
  },
  playHint(){
    if(ROOM.entry)return ({colt:'Action by the colt on the left',lead:'Lead the colt to Jesus by the steps',palms:'Go to the gate · Jump on the three gold stones to spread cloaks'})[ROOM.entry];
    if(ROOM.king&&!ROOM.arrived)return 'Follow the water jar · Street or blue ledges';
    return ({basin:'Watch Jesus serve.',bread:'Action by the bread on the left.',cup:'Action by the cup on the right.',signal:'Go around the table · Signal with Action',night:'Judas leaves the room.'})[ROOM.meal]||'';
  },
  update(api, dt) {
    if(ROOM.entry)return LEVEL.intoJerusalem(api,dt);
    if(ROOM.channel&&!ROOM.arrived){
      for(const b of ROOM.channel)if(!b.lit&&api.near(b.x,b.z,1.8).some(p=>p.onGround&&Math.abs(p.pos.y-b.h)<.1)){
        b.lit=true;b.strip.material=api.mat(0x78dbb6);
        if(ROOM.channel.every(t=>t.lit))api.teamDiscovery('jar-path','Twelve blue ledges');
      }
    }
    if(ROOM.teacher){
      if(ROOM.meal==='night')LEVEL.leaving(api,dt);
      if(ROOM.meal){
        api.posePerson(ROOM.friend,{dt,expression:'worry',headPitch:ROOM.meal==='night'?.34:.05});
        if(ROOM.meal!=='night')api.posePerson(ROOM.judas,{dt,expression:'listen'});
      }
      const m=ROOM.teacher,kneel=ROOM.meal==='basin';
      const a=m.userData.storyActor;
      const stand=ROOM.knelt===undefined?0:Math.min(1,Math.max(0,(api.time-ROOM.knelt-3.4)*1.6));
      m.position.x=-1.65-1.58*stand;
      m.position.z=-35.5-1.5*stand;
      m.rotation.y=2.15-.97*stand;
      api.posePerson(m,{dt,expression:'listen',headPitch:kneel?.5:0,talking:!!ROOM.meal&&!kneel});
      a.rig.position.y=kneel?-.33:0;
      a.feet.forEach(f=>f.visible=!kneel);
      if(kneel){
        a.arms.forEach(arm=>arm.rotation.x=-.8);
        if(api.time-ROOM.knelt>3.4){
          ROOM.meal='bread';
          api.story([{title:'A servant’s work',text:'Peter would never let Jesus wash his feet! Jesus said Peter could have no part with him unless he did. Then Peter asked him to wash his hands and head too. Jesus set an example of serving one another.',retelling:'John 13:6–15'}]);
        }
      }
      for(const kind of ['bread','cup'])ROOM[kind].position.y=ROOM.TOP+.77+(ROOM.meal===kind?.32+.06*Math.sin(api.time*3):0);
    }
    // the man walks ahead along the street, waits for the group, then goes into the house
    ROOM.items.forEach((it) => { if (it.got && !it.slot.visible && api.activePlayers().some(inUpperRoom)) { it.slot.visible = true; api.puff(it.slot.position.x, it.slot.position.y, it.slot.position.z, 0xfde68a, 6); } });
    const G = ROOM.guide;
    if (!ROOM.arrived) {
      const near = api.activePlayers().some((p) => Math.hypot(p.pos.x - G.x, p.pos.z - G.z) < (ROOM.king?10:7));
      const tgt = ROOM.path[Math.min(ROOM.seg + 1, ROOM.path.length - 1)];
      const dx = tgt[0] - G.x, dz = tgt[1] - G.z, d = Math.hypot(dx, dz);
      if (near && d > 0.05) {
        // The guide keeps pace with a running party but still waits at bends.
        const ahead=api.activePlayers().some(p=>p.pos.z<=G.z+1.5&&Math.hypot(p.pos.x-G.x,p.pos.z-G.z)<10);
        const pace=ROOM.king?(ahead?9.3:6):3.4;
        const step = Math.min(d, pace * dt);
        G.x += dx / d * step; G.z += dz / d * step;
        G.mesh.rotation.y = Math.atan2(dx, dz);
        G.mesh.position.y = api.terrain(G.x, G.z) + Math.abs(Math.sin(api.time * 8)) * 0.06;
      } else if (!near) {
        G.mesh.rotation.y += dt * 1.5;                                 // looks around for you
      }
      if (d <= 0.05 && ROOM.seg < ROOM.path.length - 2) ROOM.seg++;
      G.mesh.position.x = G.x; G.mesh.position.z = G.z;
      if (ROOM.seg >= ROOM.path.length - 2 && d <= 0.05 && near && (!ROOM.teacher||G.z<=-31.5)) {
        ROOM.arrived = true;
        G.mesh.visible = false;
        if(ROOM.teacher)ROOM.teacher.visible=true;
        api.task('follow');
        api.activePlayers().forEach((p) => api.servant(p, 3));
        api.sfx('door');
        api.verse('The large upper room', 'And he shall shew you a large upper room furnished: there make ready.', 'Luke 22:12');
      }
    }
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const G = ROOM.guide;
    if(ROOM.entry)return ({colt:[-7,2,68],lead:[1,2,59],palms:[0,2,38]})[ROOM.entry];
    if (!ROOM.arrived) return [G.x, api.terrain(G.x, G.z) + 2.6, G.z];
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    if(window.SQJourney){
      if(ROOM.meal==='signal')return [-2.4,ROOM.TOP+1.5,-39.5];
      if(ROOM.meal==='night'||ROOM.meal==='done')return null;
      if(ROOM.meal==='bread'||ROOM.meal==='cup')return [ROOM[ROOM.meal].position.x,ROOM.TOP+1.5,-38];
      if(!ps.some(inUpperRoom))return [-6.9,2,-36];
      return api.taskDone('prepare')?[0,ROOM.TOP+1,ROOM.TABLE[1]+1.45]:[-3.9,ROOM.TOP+1,-36];
    }
    const it = ROOM.items.filter((i) => !i.got).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0];
    if (it) return [it.x, it.y + 1, it.z];
    const L = ROOM.lamps.find((l) => !l.lit);
    if (L) return ps.some(inUpperRoom) ? [L.x, ROOM.TOP + 0.5, L.z] : [-6.9, 2, -36];
    return null;
  },

  finale: {
    message: '🕯️ Everyone come into the upper room!',
    beacon: [0, 5.5, -38],
    inZone: inUpperRoom,
    onUpdate(api, t) {
      if (t > 0.5 && !ROOM.told) {
        ROOM.told = true;
        api.story([
          { art: '🧺', title: 'Jesus washes their feet', text: 'He riseth from supper, and laid aside his garments; and took a towel, and girded himself. After that he poureth water into a bason, and began to wash the disciples\' feet, and to wipe them with the towel wherewith he was girded.', ref: 'John 13:4–5' },
          ...(api.shownRef('John 13:15') ? [] : [{ art: '📜', title: 'Jesus did a servant\'s job', text: 'If I then, your Lord and Master, have washed your feet; ye also ought to wash one another\'s feet. For I have given you an example, that ye should do as I have done to you.', ref: 'John 13:14–15' }]),
          { art: '🍞', title: 'The bread', text: 'And he took bread, and gave thanks, and brake it, and gave unto them, saying, This is my body which is given for you: this do in remembrance of me.', ref: 'Luke 22:19' },
          { art: '🍷', title: 'The cup', text: 'Likewise also the cup after supper, saying, This cup is the new testament in my blood, which is shed for you.', ref: 'Luke 22:20' },
          { art: '🐑', title: 'The true Passover Lamb', text: 'Remember the Passover lamb in Egypt? Its blood on the door meant God\'s people were safe. Jesus is the true Lamb: "Christ our passover is sacrificed for us" (1 Corinthians 5:7). He was about to give His life for us.' },
          { art: '❤️', text: 'A new commandment I give unto you, That ye love one another; as I have loved you, that ye also love one another.', ref: 'John 13:34' }
        ].slice(window.SQJourney?4:0), () => { ROOM.endT = api.time; });
      }
      return ROOM.endT !== undefined && api.time - ROOM.endT > 2;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;delete LEVEL.approach;LEVEL.spawn=[0,78];LEVEL.bounds.maxZ=84;
  LEVEL.tasks[0].lockedUntil='gate';
  LEVEL.tasks.unshift({id:'gate',label:'Bring the colt and go to Jerusalem',icon:'🌿',total:1});
  LEVEL.tasks.push({id:'supper',label:'Share the meal and hear the warning',icon:'🍞',total:1,lockedUntil:'lamps'});
}
