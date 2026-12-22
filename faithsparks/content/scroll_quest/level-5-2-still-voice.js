/* =====================================================================
 * LEVEL 5-2: THE STILL SMALL VOICE  (1 Kings 18-19)
 * ---------------------------------------------------------------------
 * After God sent fire on Mount Carmel, Queen Jezebel threatened Elijah. He ran, afraid and worn out.
 * North to south:
 *   The wilderness (z 34..6)  lead Elijah to the juniper tree; Jezebel's messengers ride back and
 *                             forth looking for him (a bump: they push you aside, never harm)
 *   The juniper tree           bring him the bread and water God provided
 *   Mount Horeb (z -2..-40)    climb through a great wind, an earthquake and a fire.
 *                             The LORD was not in them. At the top, by the cave: be still and listen.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const VOICE = {
  TREE: [0, 6],
  CAVE: [0, -37],
  riders: [],
  food: [],
  fires: [],
  passed: { wind: false, quake: false, fire: false },
  gustT: 0,
  quiet: false,
  elapsed: 0, shell: []
};

function voiceDress(api,top){
  const T=api.THREE,rim=new T.Group();rim.name='horeb-eroded-mouth';rim.position.set(0,top,-37);
  const stone=(x,y,z,sx,sy,sz,color)=>{const m=new T.Mesh(new T.DodecahedronGeometry(.5,0),api.texMat(color,'stone'));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;rim.add(m);};
  [-1,1].forEach(sd=>{for(let j=0;j<4;j++)stone(sd*(2.7+(j%2)*.12),j===3?3.4:.65+j*1.0,.02,1.7,j===3?1.2:1.3,.75,j%2?0x8a8274:0x6c685e);});
  [-1.1,0,1.1].forEach((x,i)=>stone(x,4.4+(i%2)*.12,-.03,1.8,.65,.75,0x8b8375));
  api.scenery(rim);api.fadeScenery(rim,2.7);VOICE.rim=rim;
  const bounce=new T.PointLight(0xb7cee0,.8,9,2);bounce.position.set(0,top+2.3,-36.6);api.add(bounce);VOICE.bounce=bounce;
}
function voiceFlame(api){
  const T=api.THREE,g=new T.Group();g.name='horeb-shaped-flame';
  const shape=new T.Shape();shape.moveTo(-.7,-.9);shape.bezierCurveTo(-1,-.25,-.22,-.1,-.35,.3);shape.quadraticCurveTo(.1,.02,.02,.9);shape.bezierCurveTo(.42,.5,.42,.07,.65,-.12);shape.quadraticCurveTo(.95,-.8,.3,-.9);shape.closePath();
  [0,Math.PI/2].forEach((angle,i)=>{const m=new T.Mesh(new T.ShapeGeometry(shape,12),new T.MeshBasicMaterial({color:i?0xffd174:0xe78b45,transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}));m.rotation.y=angle;m.scale.setScalar(i?.78:1);g.add(m);});return g;
}
function voiceAct(api,dt){
  VOICE.elapsed+=dt;const e=VOICE.elijah,a=e.mesh.userData.storyActor,rest=VOICE.resting;
  if(VOICE.returnAt!==undefined){const u=Math.min(1,(VOICE.elapsed-VOICE.returnAt)/1.6);e.pos.set(1.4+u,api.terrain(1.4+u,-36.4+u*2.6),-36.4+u*2.6);e.mesh.position.copy(e.pos);e.mesh.rotation.y=Math.atan2(1,2.6);VOICE.returned=u===1;}
  api.posePerson(e.mesh,{dt,stride:e.state==='follow'?.45:VOICE.returnAt!==undefined&&!VOICE.returned?.5:0,headPitch:rest?.12:VOICE.quiet?0:.3,expression:rest?'calm':VOICE.quiet?'listen':'worry',talking:rest?false:undefined});
  const nearTree=api.activePlayers().some(p=>Math.hypot(p.pos.x-VOICE.TREE[0],p.pos.z-VOICE.TREE[1])<10);VOICE.treeShade.traverse(m=>{if(m.isMesh){const want=rest&&nearTree?.25:1;m.material.opacity+=(want-m.material.opacity)*Math.min(1,dt*6);m.material.depthWrite=m.material.opacity>.95;}});
  a.rig.rotation.z=rest?Math.PI/2:0;a.rig.position.set(rest?.25:0,rest?.45:0,0);if(rest)a.eyes.scale.y=.12;
}

const LEVEL = {
  id: '5-2',
  bibleConnection: {"passage": "1 Kings 18:39; 19:1–18", "text": "Jezebel threatened to kill Elijah. God gave him food and rest, then sent him back to serve. Just for our game: help him and climb toward Horeb. God’s care was His gift."},
  world: 'World 5-2',
  title: 'The Still Small Voice',
  reactive:false,life:false,
  artDirection:{textureStrength:.3,storyPlants:14,checkpointSigns:false},
  decor:{grass:25,flowers:3,pebbles:18,plants:false},
  leafIcon: '🍞',
  leafColor: 0xe9c46a,
  leafShape: 'round',
  spawn: [2, 32],
  bounds: { minX: -20, maxX: 20, minZ: -42, maxZ: 36 },
  approach: ['ledge', 'meadow:lion', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Jezebel wanted Elijah dead. Find him and lead him to the juniper tree.',

  intro: [
    { text: 'And after the earthquake a fire; but the LORD was not in the fire: and after the fire a still small voice.', ref: '1 Kings 19:12' },
    { text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.', ref: 'Psalm 46:10' }
  ],

  introStory: [
    { art: '🙌', title: 'Fire on Carmel', text: 'And when all the people saw it, they fell on their faces: and they said, The LORD, he is the God; the LORD, he is the God.', ref: '1 Kings 18:39' }
  ],

  tasks: [
    { id: 'tree', icon: '🌳', label: 'Lead Elijah to the juniper tree', total: 1 },
    { id: 'food', icon: '🍞', label: 'Bring the bread and water', total: 2, lockedUntil: 'tree' },
    { id: 'climb', icon: '⛰️', label: 'Climb Mount Horeb: wind, earthquake, fire', total: 3, lockedUntil: 'food' },
    { id: 'listen', icon: '🤫', label: 'Be still and listen', total: 1, lockedUntil: 'climb' }
  ],

  memoryVerse: { text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.', ref: 'Isaiah 40:31' },

  ending: {
    verse: { text: 'And after the earthquake a fire; but the LORD was not in the fire: and after the fire a still small voice.', ref: '1 Kings 19:12' },
    message: 'God cared for Elijah and sent him back to serve. He was not alone. Elisha would follow him as prophet. Jesus invites the weary to come to Him.'
  },

  quiz: [
    { q: 'What did God give Elijah under the juniper tree?', ref: '1 Kings 19:6', options: ['A sword', 'Bread and water', 'A horse'], answer: 1, explain:'God provided food and rest for tired Elijah. His care was a gift.' },
    { q: 'Was the LORD in the great wind?', ref: '1 Kings 19:11', options: ['Yes', 'No'], answer: 1, explain:'The LORD was not in that great wind or the earthquake. After the fire came a still small voice.' },
    { q: 'How did God speak to Elijah on the mountain?', ref: '1 Kings 19:12', options: ['With a still small voice', 'With thunder', 'Through a letter'], answer: 0, explain:'God also sent Elijah back to serve and named Elisha to follow him as prophet (1 Kings 19:15–16).' }
  ],

  music: {
    bpm: 80,
    notes: [62, 0, 66, 0, 69, 0, 67, 66, 64, 0, 62, 0, 59, 0, 0, 0,
            62, 0, 64, 66, 67, 0, 66, 64, 62, 0, 61, 0, 62, 0, 0, 0],
    bass: [38, 38, 43, 43, 45, 45, 38, 38]
  },

  onCallText() {                                                 // said once; after that they just come
    if (VOICE.saidCall) return '';
    VOICE.saidCall = true;
    return 'Elijah walks slowly behind you.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.3) * Math.cos(z * 0.24) * 0.12;
    if (z < -2) h += Math.min(10, (-2 - z) * 0.29);                       // Mount Horeb rises to the south
    h += Math.max(0, Math.abs(x) - 15) * 1.1;
    const pd = Math.hypot(x + 12, z - 14);                              // a little oasis pool
    if (pd < 2.8) h -= 1.8 * Math.min(1, (2.8 - pd) / 1);
    return h;
  },

  groundColor(x, z, h) {
    if(VOICE.journey&&z< -44)return Math.abs(x)%4<2?0x91643d:0xb88d5e;
    if (Math.hypot(x + 12, z - 14) < 2.6 && h < -0.8) return 0x3b82c4;
    if(z< -36&&Math.abs(x)<1.6)return 0x776f65;
    if (z < -2) return 0x928a7c;   // the mountain
    return 0xceba94;                // wilderness sand
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)

    // --- Elijah (with his mantle) ---
    VOICE.live=!!window.SQJourney&&!LEVEL.excursion;
    const eli=api.storyPerson(0x886248,0xb29570,1,{age:'elder',beard:true,register:!VOICE.live});
    const mantle=new T.Mesh(new T.CylinderGeometry(.34,.5,.72,20,1,true,.65,Math.PI*2-1.3),api.texMat(0x68675d,'cloth',{side:T.DoubleSide}));mantle.position.set(0,.78,-.03);eli.userData.storyActor.body.add(mantle);VOICE.mantle=mantle;
    if(VOICE.live){VOICE.prophet=eli;horebJourney(api);flightToBeersheba(api);}
    else VOICE.elijah = api.follower({ x: 0, z: 30, kind:'Elijah',noSquash:true,mesh:eli,
      deliverTo: { x: VOICE.TREE[0], z: VOICE.TREE[1], r: 2.6 },
      parkAt: [VOICE.TREE[0] + 0.8, api.terrain(0, 6), VOICE.TREE[1] - 0.6],
      onDeliver(p) {
        api.task('tree'); api.servant(p, 5, 'for caring for Elijah!');
        VOICE.resting=true;const a=eli.userData.storyActor;a.rig.rotation.z=Math.PI/2;a.rig.position.set(.25,.45,0);
        api.story([
          { art: '😴', text: 'And as he lay and slept under a juniper tree, behold, then an angel touched him, and said unto him, Arise and eat.', ref: '1 Kings 19:5' }
        ], () => api.toast('🍞 God sent bread baked on hot stones and a jar of water. Bring them to Elijah!', 4000));
      } });

    // --- the juniper tree (a broom bush) ---
    const [tx, tz] = VOICE.TREE;
    const trunk = new T.Mesh(new T.CylinderGeometry(0.18, 0.25, 1.4, 8), api.mat(0x6b4f2a)); trunk.position.set(tx, api.terrain(tx, tz) + 0.7, tz); api.add(trunk);
    const shade=new T.Group();shade.name='juniper-soft-canopy';shade.position.set(tx,api.terrain(tx,tz),tz);
    [[0,1.8,0,1.4],[.8,1.5,.3,1],[-.7,1.6,-.2,1.1]].forEach(([dx,dy,dz,r])=>{const b=new T.Mesh(new T.SphereGeometry(r,14,10),new T.MeshLambertMaterial({color:0x6b8e4e,transparent:true}));b.position.set(dx,dy,dz);shade.add(b);});api.scenery(shade);VOICE.treeShade=shade;
    VOICE.treeView=api.camZone({minX:-7,maxX:7,minZ:1,maxZ:13,yaw:-.5,height:9,back:13,focus:[.8,.5,5.4],pull:.2});
    // the bread on hot stones and the jar of water
    if(VOICE.live){
      const ring=VOICE.restRing=new T.Mesh(new T.RingGeometry(1.6,1.8,40),api.mat(0xffd15a));
      ring.position.set(0,api.terrain(0,8)+.08,8);ring.rotation.x=-Math.PI/2;api.add(ring);
      api.interact({x:0,z:8,r:2.6,priority:16,label:'Rest as Elijah under the tree',use(p){
        this.remove();ring.visible=false;VOICE.lead=p;VOICE.cast.tick(0);api.task('tree');
      }});
    }else [['bread', 5, 9], ['water', -5, 4]].forEach(([kind, x, z]) => {
      const g = new T.Group();
      if (kind === 'bread') { const b = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.14, 12), api.mat(0xd4a056)); g.add(b); }
      else { const j = new T.Mesh(new T.CylinderGeometry(0.22, 0.3, 0.6, 12), api.mat(0xa16207)); g.add(j); }
      const it = api.carryable({ x, z, mesh: g, name: kind === 'bread' ? 'bread cake' : 'jar of water', to: 'Elijah',
        deliverTo: { x: tx, z: tz, r: 2.4 },
        onDeliver(p) {
          api.task('food'); api.servant(p, 4);
          if (api.taskDone('food')) LEVEL._strength(api);
        } });
      it.blocked = () => (api.taskDone('tree') ? true : 'Food for Elijah. Bring him to the juniper tree first.');
      VOICE.food.push(it);
    });

    // --- Jezebel's messengers riding back and forth (a bump, never harm) ---
    [[24, 13, 3.4], [15, 10, 2.8]].forEach(([z, amp, sp], i) => {
      const g = new T.Group();
      if(VOICE.live){g.add(api.animalMesh('horse'));}else{
      const horse = new T.Mesh(new T.BoxGeometry(0.7, 0.8, 1.8), api.mat(0x3f2a14)); horse.position.y = 0.9; g.add(horse);
      const neck = new T.Mesh(new T.BoxGeometry(0.4, 0.8, 0.4), api.mat(0x3f2a14)); neck.position.set(0, 1.4, 0.8); neck.rotation.x = -0.4; g.add(neck);
      }
      const rider = person(0x7f1d1d, 0x111827, 0.8); rider.position.y = 1.1; g.add(rider);
      api.add(g); VOICE.riders.push({ g, z, amp, sp, t: i * 3 });
    });

    // --- Mount Horeb: fire patches on the slope (only during the fire) ---
    [[-6, -25], [3, -26.5], [9, -25.5], [-2, -28.5], [6, -29.5], [-9, -29]].forEach(([x, z]) => {
      const flame=voiceFlame(api);
      flame.position.set(x, api.terrain(x, z) + 0.9, z); api.add(flame);
      const hz = api.hazard({ x, z, r: 1.1 }, { msg: 'Too hot! Find a way around the fire.' });
      VOICE.fires.push({ flame, hz, x, z });
    });
    // the cave near the top
    const [cx, cz] = VOICE.CAVE;
    const top = api.terrain(cx, cz);
    VOICE.shell.push(api.rockBox({ x: cx - 3.2, z: cz - 1.5, w: 3, d: 3, h: 4, y: top, color: 0x6b6355 }));
    VOICE.shell.push(api.rockBox({ x: cx + 3.2, z: cz - 1.5, w: 3, d: 3, h: 4, y: top, color: 0x6b6355 }));
    [-1,0,1].forEach((side,i)=>{
      const h=[4.45,5,4.6][i],x=cx+side*9.4/3;
      VOICE.shell.push(api.rockBox({x,z:cz-2.4,w:9.4/3,d:1.2,h,y:top,color:0x5f584b}));
      const roof=api.rockBox({x,z:cz-1.5,w:9.4/3,d:3,h:h-4,y:top+4,color:0x6b6355});VOICE.shell.push(roof);api.fadeScenery(roof.mesh,2);
    });
    voiceDress(api,top);
    VOICE.listenZone = api.zone({ x: cx, z: cz + 2, r: 2.6, time: 4, color: 0xe0f2fe, hidden: true,
      onDone(helpers) {
        if(VOICE.live){
          VOICE.lead=helpers[0];VOICE.cast.tick(0);
          VOICE.heard=true;api.task('listen');api.music(true);
          api.story([{title:'A still small voice',text:'The LORD was not in the fire. Elijah heard a still small voice, wrapped his face in his mantle and went to the cave entrance.',retelling:'1 Kings 19:12–13'},
            {title:'You are not alone',text:'Elijah thought he was the only one left. The LORD had kept seven thousand in Israel who had never bowed to Baal. He sent Elijah back and chose Elisha to follow him.',retelling:'1 Kings 19:14–18'}],()=>{
            api.checkpoint({x:6,z:-36,label:'Beyond Horeb'});
            api.toast('Later, in the fields. Take the path right of the cave to find Elisha.',4400);
          });
          return;
        }
        api.task('listen'); helpers.forEach((p) => api.servant(p, 5, 'for being still before God!')); } });

    // --- fragments ---
    // 1: the oasis pool (the Fisherman nets it)
    api.hazard({ x: -12, z: 14, r: 2.4 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The pool is deep (the Fisherman can wade).' });
    api.fragment({ x: -12, z: 14, y: 0.2, net: true });
    // 2: crumbling stones up a rock pillar in the wilderness
    [[13, 22, 1.1], [14.4, 19.6, 2.1], [13, 17.4, 3.1]].forEach(([x, z, t]) => api.crumble({ x, z, top: api.terrain(x, z) + t }));
    api.box({ x: 12.6, z: 14.8, w: 2.4, d: 2.4, h: 4.0, color: 0xb59a6d });
    api.fragment({ x: 12.6, z: 14.8, y: api.terrain(12.6, 14.8) + 4.0 + 1.3 });
    // 3: a spring up to a ledge on the mountainside
    const ly = api.terrain(-11, -18);
    api.box({ x: -11, z: -20.6, w: 2.4, d: 2.4, h: 4.0, y: ly, color: 0x7a7060 });
    api.spring({ x: -11, z: -17.4, top: api.terrain(-11, -16.6) + 0.35 });
    api.fragment({ x: -11, z: -20.6, y: ly + 4.0 + 1.3 });

    // --- Golden Scroll challenge course: west of the wilderness ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 34 - i * 2.9, x = -17 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 26], [-4, 20], [4, 18], [0, 12], [-6, 8], [6, 2], [0, -6], [-4, -12], [4, -18], [0, -22], [-4, -27], [5, -33], [14.4, 19.6, 2.9]]
      .map(([x, z, y]) => (y !== undefined ? [x, z, y] : [x, z, api.terrain(x, z) + 1])));
    // camera: frame the cave on the mountain where Elijah listens
    VOICE.caveView=api.camZone({ minX: VOICE.CAVE[0] - 6, maxX: VOICE.CAVE[0] + 6, minZ: VOICE.CAVE[1] - 5, maxZ: VOICE.CAVE[1] + 7, yaw: 0.5, height: 10, back: 12, focus: [VOICE.CAVE[0], api.terrain(VOICE.CAVE[0], VOICE.CAVE[1]) + 1, VOICE.CAVE[1]], pull: 0.4 });
    if(!VOICE.live)VOICE.conversation=api.conversation({person:eli,label:'Whisper with Elijah',speaker:'Elijah',available:()=>VOICE.quiet,clue(){
      return {text:VOICE.endT===undefined?'Gather beside the cave. The wind, earthquake and fire are over.':'God told me to return. I am not alone; Elisha will follow me as prophet.',at:[VOICE.CAVE[0],api.terrain(...VOICE.CAVE)+1,VOICE.CAVE[1]+2]};
    }});
  },

  onPlay(api){
    if(!VOICE.live)return;
    api.narrate('Jezebel sent a messenger. She threatened to kill Elijah by the next day. He fled for his life.','1 Kings 19:1–3');
    VOICE.cast=api.storyCast([{name:'Elijah',model:VOICE.prophet}],{
      allowSwap:true,assign(i,party){
        if(!party.includes(VOICE.lead))VOICE.lead=party[0];
        return VOICE.lead;
      },pose:()=>({expression:VOICE.climbing?'listen':'worry',headPitch:VOICE.climbing?0:.21})});
    LEVEL.finale.message='Jump onto a Bible page to finish together.';
  },
  fieldEvent(api,when,done){
    if(!VOICE.live||when!=='tree')return false;
    VOICE.meals=done;VOICE.provisions.visible=true;
    VOICE.flight.angel.visible=true;VOICE.flight.touched=api.time;
    api.narrate('Elijah was afraid and asked to die. He fell asleep. An angel touched him and told him to get up and eat.','1 Kings 19:3–6');
    return true;
  },
  afterEpisode(api){
    VOICE.climbing=true;api.refreshHUD();
    api.checkpoint({x:0,z:5,label:'Under the tree'});
    api.toast('Climb the slope. Our route pictures the wind, earthquake and fire at Horeb.',4300);
  },
  playHint(){
    if(!VOICE.cast)return '';
    if(VOICE.flight&&!VOICE.flight.left&&!VOICE.meals)return 'Escape through a gap or take the high road. Meet the servant at the well.';
    if(VOICE.heard)return 'Go right around the cave. Find Elisha beside the oxen.';
    if(VOICE.meals&&!VOICE.climbing)return 'Eat and drink twice near the tree. Use Action.';
    if(!VOICE.climbing)return 'Dodge the riders. Use Action by the tree.';
    if(VOICE.quiet)return 'Stay in the light at the cave entrance.';
    return 'Head uphill together. The extra climbers are just for our game.';
  },
  _strength(api) {
    api.story([
      { art: '⛰️', text: 'And he arose, and did eat and drink, and went in the strength of that meat forty days and forty nights unto Horeb the mount of God.', ref: '1 Kings 19:8' }
    ], () => { api.toast('🌬️ Climb Mount Horeb. Stay together through what comes: wind, earthquake, fire.', 4000);
      const e = VOICE.elijah; e.state = 'parked';
      VOICE.resting=false;const a=e.mesh.userData.storyActor;a.rig.rotation.z=0;a.rig.position.set(0,0,0);e.mesh.rotation.z=0; e.pos.set(VOICE.CAVE[0] + 1.4, api.terrain(VOICE.CAVE[0], VOICE.CAVE[1]), VOICE.CAVE[1] + 0.6); e.mesh.position.copy(e.pos);
      VOICE.climbing = true;
    });
  },

  update(api, dt) {
    if(!VOICE.live)voiceAct(api,dt);
    else VOICE.flight.tick(dt);
    const ps = api.activePlayers();
    // messengers ride back and forth
    VOICE.riders.forEach((r) => {
      r.t += dt;
      const x = Math.sin(r.t * r.sp / r.amp) * r.amp, dir = Math.cos(r.t * r.sp / r.amp);
      r.g.position.set(x, api.terrain(x, r.z), r.z); r.g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      api.near(x, r.z, 1.3).forEach((p) => api.hit(p, x, r.z, 'bump', 'A messenger rides past! Wait for a gap, then go.'));
    });
    // the mountain: wind, earthquake, fire, one after another as you climb
    const lead = ps.length ? Math.min(...ps.map((p) => p.pos.z)) : 99;
    const zone = (a, b) => ps.filter((p) => p.pos.z < a && p.pos.z > b);
    if (VOICE.climbing && !VOICE.quiet) {
      // 1. a great and strong wind (Breastplate stands firm)
      if (!VOICE.passed.wind) {
        VOICE.gustT += dt;
        const gust = (VOICE.gustT % 5) < 2;
        if (gust) zone(-6, -16).forEach((p) => api.push(p, 6, 0, dt));
        if (gust && Math.random() < 0.3) api.puff(-12 + Math.random() * 8, api.terrain(0, -11) + 1, -8 - Math.random() * 8, 0xe5e7eb, 4);
        if (lead < -16.5) LEVEL._passed(api, 'wind');
      } else if (!VOICE.passed.quake) {
        // 2. an earthquake
        const a = Math.sin(api.time * 7) * Math.PI;
        zone(-15, -24).forEach((p) => api.push(p, Math.cos(a + p.slot) * 3.5, Math.sin(a + p.slot) * 3.5, dt));
        if (Math.random() < 0.15) api.puff((Math.random() - 0.5) * 20, api.terrain(0, -20) + 0.3, -17 - Math.random() * 6, 0x9ca3af, 5);
        if (lead < -24.5) LEVEL._passed(api, 'quake');
      } else if (!VOICE.passed.fire) {
        VOICE.fires.forEach((f) => { f.flame.scale.y = 1 + Math.sin(api.time * 10 + f.x) * 0.2; });
        if (lead < -32) LEVEL._passed(api, 'fire');
      }
    }
    if (!VOICE.climbing || VOICE.passed.wind && VOICE.passed.quake && VOICE.passed.fire) VOICE.fires.forEach((f) => { f.flame.visible = false; f.hz.on = false; });
    else if (VOICE.passed.quake) VOICE.fires.forEach((f) => { f.flame.visible = true; f.hz.on = true; });
    else VOICE.fires.forEach((f) => { f.flame.visible = false; f.hz.on = false; });
  },

  _passed(api, what) {
    VOICE.passed[what] = true;
    api.task('climb'); api.sfx('coin');
    api.activePlayers().forEach((p) => api.servant(p, 2));
    if (what === 'wind') api.toast('🌬️ A great wind... but the LORD was not in the wind.', 3000);
    if (what === 'quake') api.toast('🌍 An earthquake... but the LORD was not in the earthquake.', 3000);
    if (what === 'fire') {
      VOICE.quiet=true;VOICE.listenZone.show(true);api.music(false);api.refreshHUD();
      api.story([
        { art: '🌬️', text: 'And he said, Go forth, and stand upon the mount before the LORD. And, behold, the LORD passed by, and a great and strong wind rent the mountains, and brake in pieces the rocks before the LORD; but the LORD was not in the wind: and after the wind an earthquake; but the LORD was not in the earthquake:', ref: '1 Kings 19:11' }
      ], () => api.toast('🤫 After the fire, everything went quiet. Stand still by the cave and listen.', 4500));
    }
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const held = ps.map((p) => p.holding).find((h) => h && h.deliverTo);
    if (held) return [held.deliverTo.x, 1.5, held.deliverTo.z];
    if(VOICE.live&&VOICE.heard)return ps[0].pos.z> -40?[7,11,-39]:[3,11,-54];
    if(VOICE.live&&!VOICE.flight.left&&!VOICE.meals)return [0,1,43];
    if(VOICE.live&&!VOICE.climbing)return VOICE.meals?[3,1,6]:[0,1.5,8];
    const e = VOICE.elijah;
    if (!api.taskDone('tree')) return e.state === 'follow' ? [VOICE.TREE[0], 1.5, VOICE.TREE[1]] : [e.pos.x, e.pos.y + 2, e.pos.z];
    if (!api.taskDone('food')) { const f = VOICE.food.find((it) => !it.delivered && !it.holder); return f ? [f.x, f.y + 1, f.z] : null; }
    const c = VOICE.CAVE, y = api.terrain(c[0], c[1]);
    return api.taskDone('listen') ? null : [c[0], y + 1.5, c[1] + 2];
  },

  finale: {
    message: '⛰️ Everyone gather by the cave with Elijah.',
    beacon: [VOICE.CAVE[0], 13, VOICE.CAVE[1] + 2],
    inZone(p) { return Math.hypot(p.pos.x - VOICE.CAVE[0], p.pos.z - (VOICE.CAVE[1] + 2)) < 6; },
    onUpdate(api, t) {
      if(VOICE.live){
        if(t>.45&&!VOICE.done){
          VOICE.done=true;
          api.story([{art:'🫂',title:'Jesus invites the weary',text:'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',ref:'Matthew 11:28',connection:{passage:'Matthew 11:28',text:'Many years later, Jesus gave this invitation.'}}],()=>{VOICE.endT=api.time;});
        }
        return VOICE.endT!==undefined&&api.time-VOICE.endT>.6;
      }
      if(!VOICE.gathered){const ps=api.players();if(!ps.length||!ps.every(p=>!p.bubble&&LEVEL.finale.inZone(p)))return false;VOICE.gathered=true;api.finishCaption(false,false);Object.assign(VOICE.caveView,{minX:-8,maxX:8,minZ:-42,maxZ:-29,yaw:.35,height:10,back:19,focus:[0,api.terrain(0,-37)+1,-36],pull:.3});}
      if (t > 0.5 && !VOICE.done) {
        VOICE.done = true;
        api.story([
          { art: '🤫', text: 'And after the earthquake a fire; but the LORD was not in the fire: and after the fire a still small voice.', ref: '1 Kings 19:12' },
          { art: '💛', title: 'Not alone', text: 'Yet I have left me seven thousand in Israel, all the knees which have not bowed unto Baal, and every mouth which hath not kissed him.', ref:'1 Kings 19:18',connection:{passage:'1 Kings 19:15–16',text:'God sent Elijah back to serve and named Elisha to follow him as prophet.'} },
          { art: '🫂', title:'Jesus invites the weary', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', ref:'Matthew 11:28',connection:{passage:'Matthew 11:28',text:'Many years later, Jesus gave this invitation.'} }
        ],()=>{VOICE.endT=api.time;VOICE.returnAt=VOICE.elapsed;api.music(true);});
      }
      return VOICE.endT !== undefined && api.time - VOICE.endT > 2;
    }
  }
};

// Time and distance are compressed between Horeb and the plowed field.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  VOICE.journey=true;
  LEVEL.approach=false;LEVEL.spawn=[0,72];LEVEL.bounds.maxZ=77;
  LEVEL.tasks[0].label='Rest under the tree';
  LEVEL.tasks[1].label='Eat and drink twice';
  LEVEL.startMessage='Jezebel threatened to kill Elijah. Run to the tree and rest.';
  LEVEL.bibleConnection.passage='1 Kings 18:39; 19:1–21';
  LEVEL.bounds.minZ=-69;
  LEVEL.tasks.push({id:'mantle',icon:'🌾',label:'Find Elisha in the field',total:1,lockedUntil:'listen'});
  Object.assign(LEVEL.finale,{beacon:[1,12,-61],inZone:p=>Math.hypot(p.pos.x-1,p.pos.z+61)<4});
}
function horebJourney(api){
  const r=VOICE,T=api.THREE,food=r.provisions=new T.Group();
  api.add(food);food.visible=false;
  const bread=new T.Mesh(new T.CylinderGeometry(.46,.48,.16,16),api.mat(0xe0a157));
  bread.position.set(2.7,.24,6);food.add(bread);
  const jar=new T.Mesh(new T.SphereGeometry(.35,12,9),api.mat(0xb36443));
  jar.position.set(3.7,.46,6);jar.scale.y=1.4;food.add(jar);
  api.interact({x:3,z:6,r:1.85,priority:25,label:'Eat the cake and drink',
    available:()=>!!r.meals&&!r.climbing,use(){
      api.task('food');
      if(!api.taskDone('food')){
        VOICE.flight.touched=api.time;
        this.label='Eat and drink a second time';
        api.narrate('He ate and drank and lay down. The angel of the LORD touched him a second time. The journey was too much for him.','1 Kings 19:6–7');
        return;
      }
      this.remove();food.visible=false;r.flight.angel.visible=false;r.meals();
      api.narrate('Strengthened by that food, Elijah traveled forty days and forty nights to Horeb.','1 Kings 19:8');
    }});
  for(const [x,z] of [[-1,-9],[3,-14],[-1,-19],[1,-23]]){
    api.rockBox({x,z,w:4.4,d:1.8,h:1.05,y:api.terrain(x,z)-.28,color:0xab835b});
  }
  api.leaves([[6,-36,11],[7,-40,11],[7,-44,11],[5,-49,11]]);
  const furrows=new T.Group(),soil=api.texMat(0x805030,'dirt');
  for(let i=-5;i<=5;i++){
    const row=new T.Mesh(new T.BoxGeometry(.4,.09,9),soil);
    row.position.set(i*1.35,api.terrain(i*1.35,-50)+.04,-50);
    furrows.add(row);
  }
  api.scenery(furrows);
  const elisha=api.storyPerson(0x386f61,0xeacda2,1,{beard:true,register:false});
  elisha.position.set(3,api.terrain(3,-55),-55);api.add(elisha);
  for(const x of [-1,1]){
    const ox=api.animalMesh('ox');ox.position.set(x,api.terrain(x,-54),-54);api.add(ox);
  }
  const yoke=new T.Mesh(new T.BoxGeometry(2.8,.13,.2),api.texMat(0x906134,'wood'));
  yoke.position.set(0,11.1,-53.5);api.add(yoke);
  api.interact({x:3,z:-54,y:10,r:2.5,priority:22,label:'Cast Elijah’s mantle over Elisha',
    available:()=>r.heard&&!!r.cast,use(){
      this.remove();elisha.userData.storyActor.body.add(r.mantle);
      r.flight.called=elisha;
      api.narrate('Elisha was plowing with the last of twelve pairs of oxen. Elijah cast his mantle over him. Elisha later slaughtered the oxen, fed the people and went with Elijah to serve him.','1 Kings 19:19–21');
      r.cast.end();r.cast=null;api.task('mantle');
    }});
}


// A compressed flight from Jezebel to Beersheba (1 Kings 19:1–4).
// The two city routes, ribbons and riders are parts of the game.
function flightToBeersheba(api){
  const T=api.THREE,v=VOICE;
  const person=(name,x,z,robe,scarf)=>{
    const actor=api.storyPerson(robe,scarf,1,{beard:true,register:false});
    actor.name=name;actor.position.set(x,api.terrain(x,z),z);api.add(actor);return actor;
  };
  const messenger=person('Jezebel’s messenger',2.5,68,0x762728,0x302e42);
  const servant=person('Elijah’s servant',-1.8,69,0x3f6c70,0xe6d097);
  const angel=person('Messenger under the tree',1.91,6.68,0xfff7d6,0xefcd7f);
  angel.visible=false;angel.rotation.y=-.98;
  const s=v.flight={angel,servant,route:[],left:false,marks:0};
  const high=[[-3,66,1.1],[-5,61,2.05],[-3.5,56.1,2.8],[0,51.4,2.1],[2.9,47.4,1.05]];
  // Two gatehouses have walkable openings offset in opposite directions.
  for(const [i,[z,hole]] of [[61,3.5],[51.4,-5.4]].entries()){
    for(const [l,r] of [[-19,hole-2.55],[hole+2.55,19]]){
      // Break the wall where the raised road passes through it.
      const roof=high[1+2*i][0];
      for(const [lo,hi] of [[l,Math.min(r,roof-2)],[Math.max(l,roof+2),r]]){
        if(hi-lo<.1)continue;
        // Split long walls into short sections so one child behind the
        // parapet fades only that section, including on the west path.
        const count=Math.ceil((hi-lo)/4.6),w=(hi-lo)/count;
        for(let k=0;k<count;k++){
          const wall=api.rockBox({x:lo+(k+.5)*w,z,w,d:2.3,h:4.3,color:i?0xc19361:0xbb8555});
          api.fadeScenery(wall.mesh,Math.hypot(w/2,2.16));
        }
      }
    }
    for(const side of [-1,1]){
      const x=hole+side*3.6;
      const tower=api.box({x,z,w:2,d:3.4,h:5.3,house:false,color:0xc39967,tex:'stone'});api.fadeScenery(tower.mesh,2.8);
      const flag=new T.Mesh(new T.BoxGeometry(1.1,2.8,.09),api.texMat(i?0x287472:0x873a29,'cloth'));
      flag.position.set(x,3.56,z+1.76);api.add(flag);api.fadeScenery(flag,2);
    }
  }
  for(const [i,[x,z,h]] of high.entries()){
    const ledge=api.rockBox({x,z,w:4,d:3.3,h,color:0xd5af75});
    const runner=new T.Mesh(new T.BoxGeometry(2.85,.048,3.2),api.texMat(0x397e80,'cloth'));
    runner.position.set(x,ledge.platform.top+.026,z);api.add(runner);
    const strip=new T.Mesh(new T.BoxGeometry(2.85,.026,.17),api.mat(0xffde8a));
    strip.position.set(x,ledge.platform.top+.058,z+1.13);api.add(strip);
    s.route.push({i,ledge,strip});
    api.leaves([[x,z,ledge.platform.top+1]]);
  }
  for(const [x,z] of [[3.5,64],[3.5,59],[0,58.6],[-7,58.6],[-7,54.1],[-5.4,49],[0,43]])api.leaves([[x,z,api.terrain(x,z)+1]]);
  const well=new T.Mesh(new T.CylinderGeometry(1.22,1.37,1.07,16,1,true),api.texMat(0x996b3d,'stone',{side:T.DoubleSide}));
  well.position.set(-2.6,.52,42);api.add(well);
  const lip=new T.Mesh(new T.TorusGeometry(1.22,.13,6,16),api.texMat(0xd2b48c,'stone'));
  lip.position.set(-2.6,1.08,42);lip.rotation.x=Math.PI/2;api.add(lip);
  api.camZone({minX:-14,maxX:14,minZ:44,maxZ:74,height:13.6,back:11.5,yaw:.04,focus:[0,.4,55],pull:.05});
  api.camZone({minX:-8,maxX:9,minZ:-57,maxZ:-46,height:6.5,back:9.2,yaw:.37,focus:[1,10.5,-53],pull:.23});
  const wind=[];
  for(let j=0;j<3;j++){
    const g=new T.Group();
    for(let i=0;i<4;i++){
      const sliver=new T.Mesh(new T.BoxGeometry(1.6+.2*i,.048,.066),api.mat(0xdad9c9));
      sliver.position.set(i*.54,i*.24,0);g.add(sliver);
    }
    api.add(g);wind.push(g);g.visible=false;
  }
  s.tick=dt=>{
    const party=api.activePlayers();
    if(!party.length)return;
    const p=party.find(p=>p===v.lead)||party[0];
    if(!s.left){
      const z=Math.max(41.8,Math.min(69,p.pos.z+2));
      const x=z>56?3.5:z>48?-5.4:-1;
      const k=Math.min(1,dt*3.7);
      servant.position.x+=(x-servant.position.x)*k;servant.position.z+=(z-servant.position.z)*k;
      servant.position.y=api.terrain(servant.position.x,servant.position.z);
      servant.rotation.y=Math.PI;
      api.posePerson(servant,{dt,stride:p.pos.z>45?.88:.3,expression:'worry'});
      if(p.pos.z<42.5){
        s.left=true;messenger.visible=false;servant.rotation.y=.07;
        api.narrate('Elijah left his servant in Beersheba. He went another day into the wilderness alone.','1 Kings 19:3–4');
        api.refreshHUD();
      }
    }
    for(const a of s.route){
      if(a.mark||!party.some(q=>q.onGround&&q.standingOn===a.ledge.platform))continue;
      a.mark=true;a.strip.material=api.mat(0x80ffbb);s.marks++;api.bell(a.i%3);
      if(s.marks===5&&api.teamDiscovery('beersheba','The high road'))api.toast('Beersheba · All five rooftops!',1900);
    }
    if(angel.visible){
      const h=Math.max(0,1-(api.time-s.touched)/1.45);
      angel.rotation.y=Math.atan2(p.pos.x-angel.position.x,p.pos.z-angel.position.z);
      api.posePerson(angel,{dt,talking:h>0,grip:h>0?[null,[.16,1,.65]]:null});
    }
    wind.forEach((g,i)=>{
      g.visible=v.climbing&&!v.passed.wind&&v.gustT%5<2;
      if(g.visible){
        const z=-8-i*3.25,x=api.settings.gentle?-4:((api.time*11+i*4)%19)-10;
        g.position.set(x,api.terrain(x,z)+1,z);
      }
    });
    if(s.called){
      const m=s.called,dx=p.pos.x-m.position.x,dz=p.pos.z-m.position.z,d=Math.hypot(dx,dz);
      if(d<1.35&&p.pos.z< -52){
        const x=p.pos.x-1.78,z=p.pos.z-.18;
        m.position.set(x,api.terrain(x,z),z);m.rotation.y=1.24;
      }else if(d>1.92&&p.pos.z< -52){
        const f=Math.min(d-1.88,dt*4)/d;
        m.position.x+=dx*f;m.position.z+=dz*f;m.position.y=api.terrain(m.position.x,m.position.z);
        m.rotation.y=Math.atan2(dx,dz);api.posePerson(m,{dt,stride:.8});
      }else api.posePerson(m,{dt,expression:'listen'});
    }
  };
}
