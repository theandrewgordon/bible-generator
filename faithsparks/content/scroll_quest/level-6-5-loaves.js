/* =====================================================================
 * LEVEL 6-5: ENOUGH FOR EVERYONE  (John 6:1-14, 6:35)
 * ---------------------------------------------------------------------
 * A grassy hillside by the Sea of Galilee. Start at the shore, walk uphill toward -z:
 *   Shore     (z 40..30)   the lake behind (Fisherman fragment, boat ride to an island)
 *   Hillside  (z 30..-30)  five grassy clearings with coloured flags; families wander
 *   Hilltop   (z -32..-44) Jesus teaching, two disciples, the baskets
 * Tasks, in order: bring the boy with the loaves and fishes up the hill; run through each family's ring
 * on the way and they sit down (no separate errands);
 * then (Jesus gives thanks) ONE serving run downhill: carry a basket that never runs out past every group;
 * then gather the 12 baskets of leftovers along the way back up to the hilltop.
 * Jesus multiplies the food; the kids serve, like the disciples did.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const LOAF = {
  boy: null,
  families: [],
  clearings: [],
  baskets: [],
  crumbs: [],
  thanked: false,
  gatherOpen: false,
  HILL: [0, -38],
  COLORS: [0xdc2626, 0x2563eb, 0x16a34a, 0xca8a04, 0x9333ea],
  SPOTS: [[-10, 14], [10, 6], [-9, -8], [9, -16], [-2, -24]]
};

function hillHeight(z) { return z >= 30 ? 0 : Math.min(8.4, (30 - z) * 0.12); }

// after the boy is on the hill and everyone is seated: Jesus gives thanks, food is ready
function loafThanks(api) {
  if(window.SQJourney&&!LOAF.lunchShown)return;
  if (LOAF.thanked || !api.taskDone('lad') || !api.taskDone('seat')) return;
  LOAF.thanked = true;
  LOAF.baskets.forEach((b) => { b.mesh.visible = true; b.inter.alive = true; b.blocked = null; });
  api.sfx('fanfare');
  if(window.SQJourney){
    api.toast('Take a basket. Give bread to a disciple or walk to a family.',3600);
    return;
  }
  api.story([
    { art: '🙏', title: 'Jesus gives thanks', text: 'And Jesus took the loaves; and when he had given thanks, he distributed to the disciples, and the disciples to them that were set down; and likewise of the fishes as much as they would.', ref: 'John 6:11' }
  ], () => api.toast('🧺 Pick up a basket and walk down the hill past every group. However much you hand out, the basket stays full! Only Jesus can do that.', 4500));
}

function loafGather(api) {
  if (LOAF.gatherOpen) return;
  LOAF.gatherOpen = true;
  LOAF.crumbs.forEach((c) => { c.g.visible = true; });
  if(window.SQJourney){
    LOAF.returnTime=0;
    // Optional team route. Each hoop banks one row of three baskets.
    const T=api.THREE;
    LOAF.hoops=[[-5,7],[2,-3],[-3,-14],[1,-26]].map(([x,z])=>{
      const ring=new T.Mesh(new T.TorusGeometry(1.36,.105,6,26),api.mat(0xffbe23));
      ring.position.set(x,api.terrain(x,z)+2.1,z);
      api.add(ring);
      return {x,z,ring};
    });
    LOAF.leaps=0;
  }
  api.story([
    { art: '🍞', title: 'Nothing wasted', text: 'When they were filled, he said unto his disciples, Gather up the fragments that remain, that nothing be lost.', ref: 'John 6:12' }
  ], () => api.toast(window.SQJourney?'Jump through gold hoops to gather faster! Or meet the disciples on the hill.':'⛰️ Gather the leftovers on your way back up the hill to Jesus.', 3500));
}

const LEVEL = {
  id: '6-5',
  bibleConnection: {"passage": "John 6:1–13", "text": "Jesus fed a great crowd with a boy’s five loaves and two fish, and twelve baskets remained. Our seating, serving and gathering tasks explore helping the crowd. Jesus supplies the food; players do not multiply it."},
  world: 'World 6-6',
  title: 'Enough for Everyone',
  leafIcon: '🌾',
  leafColor: 0xeab308,
  leafShape: 'round',
  spawn: [-2, 35],
  bounds: { minX: -19, maxX: 19, minZ: -46, maxZ: 52 },
  startMessage: 'Find the boy with the loaves and fishes and bring him up the hill to the disciples!',

  intro: [
    { text: 'There is a lad here, which hath five barley loaves, and two small fishes: but what are they among so many?', ref: 'John 6:9' },
    { text: 'And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.', ref: 'John 6:35' }
  ],

  introStory: [
    { art: '⛰️', title: 'A great crowd', text: 'When Jesus then lifted up his eyes, and saw a great company come unto him, he saith unto Philip, Whence shall we buy bread, that these may eat?', ref: 'John 6:5' },
    { art: '🧺', text: 'There is a lad here, which hath five barley loaves, and two small fishes: but what are they among so many?', ref: 'John 6:9' }
  ],

  tasks: [
    { id: 'lad', icon: '🧒', label: 'Bring the boy up the hill', total: 1 },
    { id: 'seat', icon: '🌿', label: 'Help the families sit on the grass', total: 5 },
    { id: 'serve', icon: '🧺', label: 'Walk the food past every group', total: 5, lockedUntil: 'seat' },
    { id: 'gather', icon: '🍞', label: 'Gather up the leftovers', total: 12, lockedUntil: 'serve' }
  ],

  memoryVerse: { text: 'And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.', ref: 'John 6:35' },

  ending: {
    verse: { text: 'And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.', ref: 'John 6:35' },
    message: 'A small lunch in Jesus\' hands fed thousands, with twelve baskets left over.'
  },

  quiz: [
    { q: 'What did the boy have?', ref: 'John 6:9', options: ['Five barley loaves and two small fishes', 'Ten loaves and five fishes', 'A basket of apples'], answer: 0 },
    { q: 'What did Jesus do before the food was handed out?', ref: 'John 6:11', options: ['He sent everyone home', 'He gave thanks', 'He bought more bread'], answer: 1 },
    { q: 'How many baskets of leftovers were gathered?', ref: 'John 6:13', options: ['Two', 'Five', 'Twelve'], answer: 2 }
  ],

  music: {
    bpm: 108,
    notes: [67, 0, 69, 71, 72, 0, 71, 69, 67, 0, 64, 0, 67, 0, 0, 0,
            72, 0, 74, 76, 77, 0, 76, 74, 72, 0, 71, 0, 72, 0, 0, 0],
    bass: [43, 43, 48, 48, 45, 45, 43, 43]
  },

  onCallText(kind) { return kind === 'boy' ? 'The boy follows you with his lunch! Run through the coloured rings on the way up: the families will sit down.' : ''; },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = hillHeight(z) + Math.sin(x * 0.35) * Math.cos(z * 0.25) * 0.25;
    for (const [cx, cz] of LOAF.SPOTS) {                               // flat grassy clearings
      const d = Math.hypot(x - cx, z - cz);
      if (d < 4.5) { const flat = hillHeight(cz); const k = Math.min(1, (4.5 - d) / 1.5); h = h * (1 - k) + flat * k; }
    }
    const dh = Math.hypot(x - LOAF.HILL[0], z - LOAF.HILL[1]);          // the hilltop (ramps up gently)
    if (dh < 9) h = Math.max(h, 8.4 - Math.max(0, dh - 4) * 0.5);
    if (z > 40) h -= 2.6 * Math.min(1, (z - 40) / 1.5);                // the lake
    if (Math.hypot(x - 12, z - 47.5) < 2.6) h = 0.5;                   // a little island
    return h;
  },

  groundColor(x, z, h) {
    if (h < -1) return 0x2b7bc0;
    if (z > 37) return 0xd9c79b;                                       // shore
    for (const [cx, cz] of LOAF.SPOTS) if (Math.hypot(x - cx, z - cz) < 3.6) return 0x7ed957;
    return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0x5fb94e : 0x56ad46;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)

    // --- the lake behind the start ---
    const lake = new T.Mesh(new T.PlaneGeometry(60, 14), new T.MeshLambertMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }));
    lake.rotation.x = -Math.PI / 2; lake.position.set(0, -0.7, 47); api.add(lake);
    api.hazard({ x: 0, z: 47, w: 60, d: 13 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The lake is deep (the Fisherman can wade). Ride the boat to the island.' });
    api.fragment({ x: -10, z: 46, y: 0.6, net: true });                 // fragment 1: the Fisherman nets it
    api.mover({ w: 2.2, h: 0.4, d: 3.2, color: 0x7a5230, path: [[3, -0.25, 41.4], [9.6, -0.25, 46.4]], speed: 1.6, wait: 1.4 });
    api.fragment({ x: 12, z: 47.5, y: 0.5 + 1.3 });                     // fragment 2: on the island

    // --- the hilltop: Jesus is teaching here ---
    const hx = LOAF.HILL[0], hz = LOAF.HILL[1];
    const seat = new T.Mesh(new T.CylinderGeometry(1.2, 1.4, 0.6, 10), api.mat(0xa8a29e));
    seat.position.set(hx, 8.7, hz - 3); api.add(seat);
    const glow = new T.Mesh(new T.CylinderGeometry(1.4, 1.8, 9, 14, 1, true), new T.MeshBasicMaterial({ color: 0xfff7d6, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false }));
    glow.position.set(hx, 13, hz - 3); api.add(glow);
    LOAF.glow = glow;
    if(window.SQJourney){
      const teacher=LOAF.teacher=api.storyPerson(0xfffaf0,0x853d32,1.08,{beard:true,skin:0xab6c46,hair:0x402418,register:false});
      teacher.position.set(hx,9,hz-3);api.add(teacher);
      glow.material.opacity=.065;
    }else [[-2.6, 0x0e7490], [2.6, 0x92400e]].forEach(([dx, robe]) => {
      const d = person(robe, 0xf5f5f4); d.position.set(hx + dx, 8.4, hz); d.rotation.y = Math.PI; api.add(d);
    });

    // --- the boy with his lunch ---
    const boy = window.SQJourney?api.storyPerson(0x65a30d,0xfef3c7,.79,{age:'child',beard:false,register:false}):person(0x65a30d, 0xfef3c7, 0.7);
    const lunch = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.2, 10), api.mat(0xb45309)); lunch.position.set(0.3, 0.6, 0.2); boy.add(lunch);
    LOAF.lunch=lunch;
    LOAF.boy = api.follower({
      x: 7, z: 31, kind: 'boy', mesh: boy,
      deliverTo: { x: hx, z: hz, r: 4.5 },
      parkAt: [hx - 1, 8.4, hz - 1.2],
      onDeliver(p) {
        api.task('lad');
        api.servant(p, 8, 'for bringing the boy to Jesus!');
        api.toast('🧒 The boy brings his five loaves and two fishes to Jesus.', 3000);
        loafThanks(api);
      }
    });

    // --- the grassy clearings and the families ---
    const flagFor = (i) => {
      const [x, z] = LOAF.SPOTS[i];
      const y = api.terrain(x, z);
      const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 3, 6), api.mat(0x5c3d22)); pole.position.set(x + 3, y + 1.5, z); api.add(pole);
      const flag = new T.Mesh(new T.BoxGeometry(1.1, 0.7, 0.05), api.mat(LOAF.COLORS[i])); flag.position.set(x + 3.55, y + 2.6, z); api.add(flag);
      const ring = new T.Mesh(new T.RingGeometry(3.2, 3.5, 32), new T.MeshBasicMaterial({ color: LOAF.COLORS[i], transparent: true, opacity: 0.5, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.05, z); api.add(ring);
      LOAF.clearings.push({ ring, x, z, y, seated: false, fed: false, color: LOAF.COLORS[i], i });
    };
    for (let i = 0; i < 5; i++) flagFor(i);
    if(window.SQJourney){
      // Groups of seated listeners, in three shared draws for the entire hillside.
      const seats=[];
      for(const c of LOAF.clearings)for(let i=0;i<24;i++){
        const a=i*Math.PI/12,r=4.4+.83*(i%2);
        const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;
        if(Math.abs(x)<2.8||Math.abs(x)>17||Math.abs(Math.sin(a))<.21)continue;
        seats.push({x,z,y:api.terrain(x,z),color:c.color,s:.64+.09*(i%4)});
      }
      const m=new T.Object3D();
      function crowd(geo,dy,color){
        const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),seats.length);
        seats.forEach((v,i)=>{
          m.position.set(v.x,v.y+dy*v.s,v.z);m.scale.setScalar(v.s);m.updateMatrix();
          batch.setMatrixAt(i,m.matrix);batch.setColorAt(i,new T.Color(color(v,i)));
        });api.add(batch);
      }
      crowd(new T.CylinderGeometry(.23,.4,.72,8),.36,(v,i)=>i%3?v.color:0x997651);
      crowd(new T.SphereGeometry(.235,8,6),.88,(v,i)=>[0xb57e53,0x945535,0xd59b6b][i%3]);
      crowd(new T.CylinderGeometry(.26,.27,.21,10),1.02,(v,i)=>i%2?0xffebbe:0x6a432e);
    }
    // each family waits just beside its own clearing: run through the ring on your way up and they come and sit
    const starts = LOAF.SPOTS.map(([cx, cz]) => [cx + (cx < 0 ? -4.4 : 4.4), cz + 1.2]);
    starts.forEach(([x, z], i) => {
      const g = new T.Group();
      [[0, 0, 1], [0.7, 0.3, 0.8], [-0.6, 0.4, 0.65]].forEach(([dx, dz, s], k) => {
        const m = person(LOAF.COLORS[i], k ? 0xf5f5f4 : 0xfde68a, s, k ? { hair: 0x2a1a0e } : { beard: true });   // a father and two children
        m.position.set(dx, 0, dz); g.add(m);
      });
      const c = LOAF.clearings[i];
      LOAF.families.push(api.follower({
        x, z, kind: 'family', mesh: g, call: false,
        deliverTo: { x: c.x, z: c.z, r: 3 },
        parkAt: [c.x, c.y, c.z],
        onDeliver(p) {
          c.seated = true;
          g.children.forEach((m) => { m.scale.y = 0.7; });           // sitting down on the grass
          api.task('seat');
          api.servant(p, 5);
          if (api.taskCount('seat') === 1) {
            api.verse('Sit down on the grass', 'And Jesus said, Make the men sit down. Now there was much grass in the place. So the men sat down, in number about five thousand.', 'John 6:10');
          }                                                             // (the task board counts the others: no pop-up)
          loafThanks(api);
        }
      }));
    });

    // --- two baskets of food that never run out (appear after Jesus gives thanks) ---
    LOAF.baskets = (window.SQJourney?[0,1,2,3]:[0,1]).map((i) => {
      const g = new T.Group();
      const b = new T.Mesh(new T.CylinderGeometry(0.62, 0.46, 0.55, 14), api.mat(0xb45309)); g.add(b);
      [[0, 0], [0.22, 0.12], [-0.2, 0.14], [0.05, -0.22]].forEach(([dx, dz], k) => { const bread = new T.Mesh(k === 3 ? new T.BoxGeometry(0.5, 0.12, 0.16) : new T.SphereGeometry(0.24, 8, 6), api.mat(k === 3 ? 0x94a3b8 : 0xe8b86d)); bread.scale.y = k === 3 ? 1 : 0.6; bread.position.set(dx, 0.32, dz); g.add(bread); });
      if(LOAF.teacher){
        g.scale.setScalar(.84);
        const rim=new T.Mesh(new T.TorusGeometry(.616,.044,6,20),api.mat(0xe4ae61));
        rim.rotation.x=Math.PI/2;rim.position.y=.265;b.add(rim);
        const fish=g.children[4];
        fish.geometry.dispose();fish.geometry=new T.SphereGeometry(.25,10,7);fish.scale.set(1,.48,.39);
        fish.material=api.mat(0x629bae);fish.position.y=.42;
        const tail=new T.Mesh(new T.ConeGeometry(.31,.2,3),api.mat(0x346e88));
        tail.rotation.z=-Math.PI/2;tail.position.x=-.27;fish.add(tail);
        for(const side of [-1,1]){
          const eye=new T.Mesh(new T.SphereGeometry(.035,6,5),api.mat(0x191b36));
          eye.position.set(.15,.07,side*.19);fish.add(eye);
        }
      }
      const it = api.carryable({ x: LOAF.HILL[0] - 1.5 + (i%2)*3, z: LOAF.HILL[1] + 3.2 + Math.floor(i/2)*1.9, mesh: g, name: 'basket of food', to: 'walk it past every group' });
      it.mesh.visible = false; it.inter.alive = false;
      it.blocked = () => 'Wait: Jesus has not given thanks yet.';
      return it;
    });

    // --- leftover pieces to gather (appear after everyone has eaten): 12 small baskets ---
    // they lie along the trail from the lowest group back up to the hilltop: one walk, not twelve errands
    const trail = LOAF.SPOTS.map(([x, z]) => [x, z]).concat([[LOAF.HILL[0], LOAF.HILL[1] + 5]]);
    const segs = []; let total = 0;
    for (let k = 0; k < trail.length - 1; k++) { const d = Math.hypot(trail[k + 1][0] - trail[k][0], trail[k + 1][1] - trail[k][1]); segs.push([trail[k], trail[k + 1], d]); total += d; }
    for (let i = 0; i < 12; i++) {
      let t = (i + 0.5) / 12 * total, x = 0, z = 0;
      for (const [a0, a1, d] of segs) { if (t <= d) { x = a0[0] + (a1[0] - a0[0]) * t / d; z = a0[1] + (a1[1] - a0[1]) * t / d; break; } t -= d; }
      const g = new T.Group();
      const b = new T.Mesh(new T.CylinderGeometry(0.28, 0.22, 0.28, 10), api.mat(0xa16207)); g.add(b);
      const piece = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), api.mat(0xe8b86d)); piece.position.y = 0.18; g.add(piece);
      g.position.set(x, api.terrain(x, z) + 0.3, z); g.visible = false; api.add(g);
      LOAF.crumbs.push({ g, x, z, got: false });
    }

    // --- rock climb on the hillside (fragment 3) ---
    [[-14, -14, 1.2], [-15.5, -17, 2.4], [-14, -20, 3.6]].forEach(([x, z, h]) => api.stump(x, z, h, 0.9));
    api.fragment({ x: -14, z: -20, y: api.terrain(-14, -20) + 3.6 + 1.4 });

    // rocks and a few trees for shape
    [[-6, 26], [6, 12], [-4, 4], [5, -6], [-12, -24], [12, -28]].forEach(([x, z], i) => api.rock(x, z, 0.6 + (i % 3) * 0.2));
    [[-16, 30], [16, 24], [-17, 0], [17, -10], [-16, -30], [15, -36]].forEach(([x, z]) => api.tree(x, z, 1.0, 0x3f8f3a));

    api.armor('sandals', -6, 32);

    // --- Golden Scroll challenge course (above the hillside): blocks, crumbling platforms, a spring ---
    api.course([
      { x: -16, z: 19.4, top: 2.29, kind: 'block' },
      { x: -12.6, z: 20.6, top: 3.29, kind: 'float' },
      { x: -9.2, z: 19.4, top: 4.19, kind: 'crumble' },
      { x: -5.8, z: 20.6, top: 4.99, kind: 'crumble' },
      { x: -2.4, z: 19.4, top: 5.19, kind: 'float' },
      { x: 1, z: 20.6, top: 5.49, kind: 'spring' },
      { x: 4.4, z: 19.4, top: 9.69, kind: 'float' },
      { x: 7.8, z: 20.6, top: 10.29, kind: 'crumble' },
      { x: 11.2, z: 19.4, top: 10.89, kind: 'float' }
    ]);

    api.leaves([[0, 30], [2, 24], [-2, 18], [0, 12], [3, 6], [-3, 0], [0, -6], [3, -12], [-1, -18], [0, -30], [-15.5, -17],
      [5, 40.3, 1], [8, 44, 1], [-6, 38], [14, 0], [-15, 10]]);

    // --- bonus challenge corner: spinning log and spring tower with extra leaves ---
    // (no challenge corner: serving the crowd is the level)
  },

  onPlay(api){
    if(!LOAF.teacher)return;
    loafRidge(api);
    LOAF.cast=api.storyCast([
      {name:'Andrew',robe:0x0e7490,scarf:0xf5f5f4},
      {name:'Philip',robe:0x92400e,scarf:0xf5f5f4},
      {name:'Disciple 1',robe:0x476a32,scarf:0xf4b868},
      {name:'Disciple 2',robe:0x7e478f,scarf:0xd8b9ef},
      {name:'Boy',model:LOAF.young}
    ],{allowSwap:true,assign(i,party){
      if(LOAF.carrier){
        if(!party.includes(LOAF.carrier)&&party.length)LOAF.carrier=party[0];
        return i===4?LOAF.carrier:party.filter(q=>q!==LOAF.carrier)[i];
      }
      if(!party.includes(LOAF.andrew))LOAF.andrew=party[0];
      return i<party.length?party[(party.indexOf(LOAF.andrew)+i)%party.length]:undefined;
    },pose:(i,p)=>({expression:LOAF.thanked?'wonder':'listen',
      grip:i===4?[[-.32,.82,.44],[.32,.82,.44]]:LOAF.baskets.includes(p.holding)?[[-.37,.92,.42],[.37,.92,.42]]:null})});
  },
  playHint(){
    if(!LOAF.cast)return '';
    if(LOAF.carrier)return 'Take the lunch uphill! Jump for flags or run to the groups.';
    if(LOAF.serveReady)return 'Use Action by Jesus to receive the bread and fish.';
    if(!LOAF.thanked)return LOAF.boy.state==='idle'?'Meet the boy on the right. Call him to play as him.':'Jump for a flag or run to the group.';
    return LOAF.gatherOpen?LOAF.hoops ? `Uphill · Jump through gold hoops for a team bonus ${LOAF.leaps}/4` : 'Return uphill with the leftovers.':'Carry a basket · Use Action by a disciple or visit a family.';
  },
  update(api, dt) {
    LOAF.walkHills?.(dt);
    LOAF.distribute?.(dt);
    for(const basket of LOAF.baskets)if(basket.refillAt!==undefined){
      const t=api.time-basket.refillAt;
      basket.mesh.children.slice(1).forEach((m,i)=>m.visible=t>.08+i*.09);
      if(t>1){basket.mesh.children.slice(1).forEach(m=>m.visible=true);delete basket.refillAt;}
    }
    if(LOAF.teacher){
      api.posePerson(LOAF.teacher,{dt,expression:'listen',headPitch:LOAF.serveReady?.25:.09,grip:LOAF.thanked||LOAF.serveReady?[[-.32,.84,.44],[.32,.84,.44]]:null});
      api.posePerson(LOAF.boy.mesh,{dt,stride:LOAF.boy.state==='follow'?.65:0,expression:LOAF.thanked?'wonder':'listen'});
    }else LOAF.glow.material.opacity = 0.18 + Math.sin(api.time * 1.5) * 0.05;
    // run through a family's ring: they come in and sit down on the grass
    LOAF.families.forEach((f, i) => {
      const c = LOAF.clearings[i];
      if (f.state !== 'idle' || c.seated) return;
      const p = api.activePlayers().find((q) => Math.hypot(q.pos.x - c.x, q.pos.z - c.z) < 3.6);
      if (p) { f.state = 'follow'; f.leader = p; f.joyT = api.time; }
    });
    // the serving run: whoever carries a basket feeds a seated group by walking into its ring
    if (LOAF.thanked && !api.taskDone('serve')) {
      api.activePlayers().forEach((p) => {
        if (!p.holding || LOAF.baskets.indexOf(p.holding) < 0) return;
        LOAF.clearings.forEach((c) => {
          if (c.fed || c.runner || !c.seated || Math.hypot(p.pos.x - c.x, p.pos.z - c.z) > 3.6) return;
          feedFamily(api,c,p,p.holding);
        });
      });
    }
    if (!LOAF.gatherOpen) return;
    if(window.SQJourney){
      // A continuous return. The helpers gather behind the lead and catch missed rows.
      const team=api.activePlayers();
      LOAF.hoops?.forEach(({ring,x,z},i)=>{
        if(!ring.visible)return;
        ring.position.y=api.terrain(x,z)+2.1+.11*Math.sin(4*api.time+i);
        const jumper=team.find(p=>!p.onGround&&p.pos.y>api.terrain(x,z)+.72&&Math.hypot(p.pos.x-x,p.pos.z-z)<1.5);
        if(!jumper)return;
        ring.visible=false;
        LOAF.leaps++;
        api.puff(x,ring.position.y,z,0xffce49,15);
        api.servant(jumper,4,'for the basket relay!');
        api.sfx('coin');
        for(const c of LOAF.crumbs.slice(3*i,3*i+3))c.relay=jumper;
        if(LOAF.leaps===4)api.toast('Team relay complete! All four hoops!',2300);
      });
      if(team.some(p=>Math.hypot(p.pos.x-LOAF.HILL[0],p.pos.z-LOAF.HILL[1])<8))LOAF.returnTime+=dt;
    }
    LOAF.crumbs.forEach((c, i) => {
      if (c.got) return;
      c.g.rotation.y += dt * 2;
      c.g.position.y = api.terrain(c.x, c.z) + 0.3 + Math.sin(api.time * 3 + i) * 0.08;
      const p=c.relay||api.near(c.x,c.z,window.SQJourney?5:1.3)[0]||
        (window.SQJourney&&LOAF.returnTime>=(i+1)*.25?api.activePlayers()[0]:null);
      if (!p) return;
      c.got = true; c.g.visible = false;
      api.task('gather');
      if(window.SQJourney){
        const n=api.taskCount('gather'),basket=new api.THREE.Mesh(new api.THREE.CylinderGeometry(.36,.27,.46,12),api.texMat(0xb97836,'wood'));
        const x=LOAF.HILL[0]+(n%6-2.5)*.86,z=LOAF.HILL[1]+(n<=6?-1.46:-2.43);
        basket.position.set(x,api.terrain(x,z)+.23,z);
        const loaf=new api.THREE.Mesh(new api.THREE.SphereGeometry(.29,10,7),api.mat(0xf3be6e));loaf.position.y=.21;basket.add(loaf);api.add(basket);
        if(n===12){
          LOAF.hoops?.forEach(h=>h.ring.visible=false);
          LOAF.cast?.end();LOAF.cast=null;api.refreshHUD();
          api.toast('Every family ate. Twelve baskets left over!',3500);
        }
      }
      api.sfx('coin'); api.puff(c.x, c.g.position.y, c.z, 0xe8b86d, 8);
      if(!window.SQJourney||api.near(c.x,c.z,3).includes(p))api.servant(p, 1);
    });
  },

  episodeReady(api){return api.taskDone('lad');},
  onAndrew(p){LOAF.andrew=p;},
  afterEpisode(api){
    LOAF.cast?.tick(0);api.refreshHUD();
    LOAF.lunch.visible=false;LOAF.lunchShown=true;loafThanks(api);
  },
  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length;
    const cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz))[0];
    const hill = [LOAF.HILL[0], 9.5, LOAF.HILL[1]];
    const holder = ps.find((p) => p.holding && LOAF.baskets.indexOf(p.holding) >= 0);
    if (holder && !api.taskDone('serve')) {
      const rows=LOAF.clearings.filter(c=>!c.fed&&!c.runner);
      const targets=rows.map(c=>[c.x,c.y+1,c.z]);
      for(const c of rows)if(c.helper)targets.push([c.helper.x,c.helper.y+1,c.helper.z]);
      if(targets.length)return near(targets);
      return null;
    }
    const b = LOAF.boy;
    if(LOAF.serveReady)return hill;
    if (b.state === 'idle') return [b.pos.x, b.pos.y + 1.5, b.pos.z];
    const rings = LOAF.clearings.filter((c) => !c.seated);
    const ahead = rings.filter((c) => c.z < cz + 3).map((c) => [c.x, c.y + 1, c.z]);   // the next ring on the way up
    if(LOAF.carrier){
      const flag=LOAF.flags.find(a=>!a.c.seated&&a.z<LOAF.carrier.pos.z+2);
      return flag?[flag.x,flag.y+1,flag.z]:hill;
    }
    if (b.state === 'follow') return ahead.length ? near(ahead) : hill;
    if (rings.length) return near(rings.map((c) => [c.x, c.y + 1, c.z]));
    if (LOAF.thanked && !api.taskDone('serve')) {
      const bk = LOAF.baskets.filter((it) => !it.delivered && !it.holder).map((it) => [it.x, it.y + 1, it.z]);
      if (bk.length) return near(bk);
    }
    if(window.SQJourney&&LOAF.gatherOpen)return hill;
    if (LOAF.gatherOpen) {
      const cr = LOAF.crumbs.filter((c) => !c.got).map((c) => [c.x, api.terrain(c.x, c.z) + 1, c.z]);
      if (cr.length) return near(cr);
    }
    return hill;
  },

  finale: {
    message: '⛰️ Everyone gather on the hilltop!',
    beacon: [0, 10, -38],
    inZone(p) { return Math.hypot(p.pos.x - LOAF.HILL[0], p.pos.z - LOAF.HILL[1]) < 6.5 && p.pos.y > 7.5; },
    onUpdate(api, t) {
      if (t > 0.5 && !LOAF.told) {
        LOAF.told = true;
        if(LOAF.teacher){
          LOAF.teacher.visible=LOAF.glow.visible=false;
          api.story([{title:'Alone on the mountain',text:'The people wanted to take Jesus by force and make Him king. He went off again, alone on the mountain.',retelling:'John 6:14–15'}],()=>{LOAF.endT=api.time;});
          return false;
        }
        api.sfx('win');
        api.story([
          { art: '🧺', title: 'Twelve baskets left over', text: 'Therefore they gathered them together, and filled twelve baskets with the fragments of the five barley loaves, which remained over and above unto them that had eaten.', ref: 'John 6:13' },
          ...(api.shownRef('John 6:35') ? [] : [{ art: '✝️', title: 'The bread of life', text: 'And Jesus said unto them, I am the bread of life: he that cometh to me shall never hunger; and he that believeth on me shall never thirst.', ref: 'John 6:35' }]),
          { art: '💛', text: 'Bread fills us for a day. Jesus gives what we need most and forever: Himself. Anyone who comes to Him is welcome.' }
        ], () => { LOAF.endT = api.time; });
      }
      return LOAF.endT !== undefined && api.time - LOAF.endT > 2;
    }
  }
};


if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.tasks[0].label='Bring the boy’s lunch up the hill';
  LEVEL.tasks.find(t=>t.id==='serve').label='Serve five groups with the disciples';
  LEVEL.fieldEvent=(api,when,done)=>{
    if(when!=='seat')return false;
    LOAF.serveReady=done;LOAF.lunch.visible=false;
    LOAF.teacher.userData.storyActor.rig.add(LOAF.tray);LOAF.tray.position.set(0,.94,.46);
    api.narrate('Jesus took the loaves and gave thanks. The disciples received bread and fish to serve the people.','John 6:11');
    api.refreshHUD();
    return true;
  };
}

// The flag route is optional. A family can split between the flags and
// the grass. Neither route creates food or affects the amount Jesus gives.
function loafRidge(api){
  const r=LOAF,T=api.THREE;
  const boy=r.young=api.storyPerson(0x65a30d,0xfef3c7,1.08,{age:'child',beard:false,register:false});
  const lunch=r.tray=new T.Group();boy.userData.storyActor.rig.add(lunch);lunch.position.set(0,.77,.55);lunch.scale.setScalar(.79);
  const tray=new T.Mesh(new T.CylinderGeometry(.53,.37,.26,16),api.texMat(0xb6713b,'weave'));lunch.add(tray);
  for(let j=0;j<5;j++){
    const angle=j*Math.PI*.4;
    const loaf=new T.Mesh(new T.SphereGeometry(.175,9,6),api.mat(0xf2bd63));loaf.scale.y=.66;
    loaf.position.set(.31*Math.cos(angle),.16,.31*Math.sin(angle));lunch.add(loaf);
  }
  for(const side of [-1,1]){
    const fish=SQ.riverFish(0x86c0dd,.43);fish.position.set(0,.33,side*.14);lunch.add(fish);
  }
  r.flags=[[-3,14],[3,6],[-3,-7],[3,-16],[1.9,-23.6]].map(([x,z],i)=>{
    const c=r.clearings[i],y=api.terrain(x,z)+1;
    const sign=new T.Group();sign.position.set(x,y+.68,z);api.add(sign);
    const disk=new T.Mesh(new T.TorusGeometry(1,.082,7,20),api.mat(c.color));
    disk.position.set(0,.42,0);sign.add(disk);
    const pole=new T.Mesh(new T.CylinderGeometry(.05,.05,1.65,6),api.mat(0x805636));pole.position.set(0,.36,0);sign.add(pole);
    const banner=new T.Mesh(new T.BoxGeometry(.84,.57,.08),api.mat(c.color));
    banner.position.set(c.x>x?.42:-.42,.68,.01);sign.add(banner);
    return {x,y,z,c,sign};
  });
  loafDisciples(api);
  r.walkHills=dt=>{
    if(LEVEL.excursion)return;
    if(r.boy.state==='follow'&&!r.carrier){
      r.boy.state='parked';r.boy.mesh.visible=false;
      r.carrier=r.boy.leader||api.activePlayers()[0];r.andrew=r.carrier;
      api.narrate('Andrew found a boy with five barley loaves and two fish. In our game you can take his lunch up the hill.','John 6:8–9');
      api.refreshHUD();
    }
    if(r.carrier&&!r.carrier.bubble&&Math.hypot(r.carrier.pos.x,r.carrier.pos.z+38)<4.15){
      const p=r.carrier;r.carrier=null;
      r.boy.mesh.visible=true;r.boy.state='delivered';
      r.boy.pos.set(-1,8.4,-39.2);r.boy.mesh.position.copy(r.boy.pos);
      r.boy.onDeliver(p);api.refreshHUD();
    }
    for(const a of r.flags){
      const {c,sign}=a;
      if(c.seated){sign.visible=false;continue;}
      const p=api.near(a.x,a.z,1.55).find(p=>!p.onGround&&p.pos.y>a.y-.33);
      if(!p)continue;
      const f=r.families[c.i];
      f.state='delivered';f.onDeliver(p);sign.visible=false;
      api.bell(c.i+1);api.puff(a.x,a.y+.36,a.z,c.color,6);
    }
  };
  api.interact({x:0,z:-38,y:8.4,r:4.8,priority:32,sceneAction:true,
    label:'Receive the food from Jesus',available:()=>!!r.serveReady,
    use(p){
      if(!r.serveReady)return;
      const next=r.serveReady;r.serveReady=null;r.tray.visible=false;this.remove();r.andrew=p;
      next();api.refreshHUD();
    }});
  api.camZone({minX:-1,maxX:14,minZ:23,maxZ:35,height:6.85,back:11.4,yaw:.19,focus:[5,1.8,29],pull:.32});
  api.camZone({minX:-6,maxX:6,minZ:-42,maxZ:-34,height:5.8,back:9.4,yaw:.29,focus:[0,9.1,-39],pull:.5});
}

// The food has already been given. The relay only changes how it gets
// to the five groups. A handoff reserves one family until the runner arrives.
function feedFamily(api,c,p,basket){
  if(c.fed||!c.seated||!LOAF.thanked)return;
  if(c.helper){
    c.helper.mat.visible=false;c.helper.inter.remove();
    if(!c.runner)c.helper.person.visible=false;
  }
  c.fed = true;
  if(window.SQJourney){
    c.ring.material.color.setHex(0x91ff97);c.ring.material.opacity=.85;
    const T=api.THREE,meal=new T.Group();
    meal.position.set(c.x,c.y+.1,c.z+1.27);
    const mat=new T.Mesh(new T.BoxGeometry(2,.04,1),api.mat(0xe5d09d));meal.add(mat);
    for(let j=-1;j<=1;j++){
      const loaf=new T.Mesh(new T.SphereGeometry(.26,10,7),api.mat(0xca803a));
      loaf.position.set(j*.6,.14,0);loaf.scale.set(1,.56,.78);meal.add(loaf);
    }
    api.scenery(meal);
    basket.refillAt=api.time;
    basket.mesh.children.slice(1).forEach(m=>m.visible=false);
  }
  api.task('serve'); api.servant(p, 6, 'for serving food!'); api.sfx('coin');
  api.puff(c.x, c.y + 1, c.z, 0xe8b86d, 14);
  if (api.taskCount('serve') === 1) api.toast('🧺 Everyone in that group eats, and the basket is still full!', 3000);   // (said once: the miracle)
  if (api.taskDone('serve')) loafGather(api);
}

function loafDisciples(api){
  const r=LOAF,T=api.THREE;
  const cloth=new T.PlaneGeometry(2.65,2.08);
  const bread=new T.SphereGeometry(.26,9,6);
  const hand=[[-.23,.95,.44],[.23,.95,.44]];
  r.helpers=r.clearings.map(c=>{
    // Room for four abreast without a sibling accidentally crossing the top family’s ring.
    const x=c.i===4?3.7:Math.sign(c.x)*1.72,z=c.z,y=api.terrain(x,z);
    const person=api.storyPerson(c.color,0xffedbf,.96,{beard:c.i%2===0,skin:c.i%2?0xb47c4a:0x945535,register:false});
    // Leave the cloth clear for the carrier, including at the narrow top group.
    const startX=x+Math.sign(c.x-x)*1.65,startZ=z+(c.i===4?1.52:.55);
    person.position.set(startX,api.terrain(startX,startZ),startZ);
    person.rotation.y=Math.atan2(x-startX,-2.15);
    const loaf=new T.Mesh(bread,api.mat(0xd6984d));loaf.scale.set(1,.62,.91);
    loaf.position.set(0,1.02,.56);person.userData.storyActor.rig.add(loaf);
    const mat=new T.Mesh(cloth,api.texMat(c.color,'cloth'));
    mat.position.set(x,y+.085,z);mat.rotation.x=-Math.PI/2+Math.atan(.12);
    for(const side of [-1,1]){
      const edge=new T.Mesh(new T.PlaneGeometry(2.6,.117),api.mat(0xffecac));
      edge.position.set(0,side*.76,.012);mat.add(edge);
    }
    person.visible=mat.visible=loaf.visible=false;api.add(mat);api.add(person);
    const h=c.helper={x,y,z,startX,startZ,person,mat,c,loaf};
    h.inter=api.interact({x,y,z,r:2.95,vRange:2.9,priority:24,whileHolding:true,
      label:'Pass bread to the disciple',
      available:p=>r.thanked&&c.seated&&!c.fed&&!c.runner&&r.baskets.includes(p.holding),
      use(p){
        if(!this.available(p))return;
        c.runner={p,basket:p.holding,start:api.time};
        h.mat.visible=false;loaf.visible=true;
        api.bell(c.i+1);api.puff(x,y+1,z,c.color,6);
      }});
    return h;
  });
  r.distribute=dt=>{
    if(!r.thanked)return;
    for(const h of r.helpers){
      const {person,mat,c,x,z,startX,startZ}=h;
      if(c.fed)continue;
      const run=c.runner;
      mat.visible=!run;
      person.visible=!!run||api.near(x,z,26).length>0;
      if(!person.visible)continue;
      if(!run){
        api.posePerson(person,{dt,expression:'listen',grip:hand});
        continue;
      }
      const t=Math.min(1,(api.time-run.start)/.95);
      const dst=c.x-Math.sign(c.x-x)*1.8;
      person.position.x=startX+(dst-startX)*t;
      person.position.z=startZ+(z+.64-startZ)*t;
      person.position.y=api.terrain(person.position.x,person.position.z);
      person.rotation.y=Math.atan2(dst-startX,z+.64-startZ);
      api.posePerson(person,{dt,expression:'joy',stride:t<1?.88:0,grip:hand});
      if(t===1){
        h.loaf.visible=false;
        feedFamily(api,c,run.p,run.basket);
        c.runner=null;
      }
    }
  };
}
