/* =====================================================================
 * LEVEL 3-4: THROUGH THE SEA  (Exodus 14–15)
 * ---------------------------------------------------------------------
 * Night. Linear walk, start → finish (players walk toward -z):
 *   West shore  (z 40..26)   the pillar of fire behind; God parts the sea (players watch)
 *   Seabed      (z 24..-60)  dry ground between two walls of water; trenches, rocks
 *   East shore  (z -62..-74) everyone safe; the sea closes; the Song of Moses
 * Tasks: help 10 travellers (families and their animals) across + pick up 4 dropped bundles on the way
 *   (three by running into them; the heavy kneading trough is carried the last stretch).
 * The chase: Pharaoh's chariots follow into the sea behind you, but the pillar of cloud stands
 * between them and the people (Exodus 14:19-20). Nobody is hurt: anyone the army reaches is carried
 * forward by the pillar. Midway God takes off their chariot wheels and they slow down (14:24-25).
 * God acts; players help. The sea opens before the kids do anything, and they walk
 * on DRY ground (Exodus 14:22), so there is no water on the seabed.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const SEA = {
  walls: [],          // the two water walls (visual)
  fish: [],
  water: null,        // the sea surface (before it parts / after it closes)
  barrier: null,
  openT: -1,          // time the parting started
  opened: false,
  closing: -1,
  travellers: [],
  bundles: [],
  pebbles: [],
  steps: [],
  SHORE: [0, -69],    // far shore camp
  army: [],           // the chariots
  armyZ: 34,          // the front of Pharaoh's army (it follows the people into the sea)
  ARMY_START: 46,
  wheels: false,
  BED: -3             // seabed height
};

function seaBedHeight(x, z) {
  let h = SEA.BED + Math.sin(x * 0.5) * Math.cos(z * 0.3) * 0.25;      // gentle sand ripples
  const trench = (zc) => Math.abs(z - zc) < 2.3;
  if (trench(-16) && !(x > 3.6 && x < 6.4)) h = -10;                   // trench 1 (rock bridge at x≈5)
  if (trench(-42)) h = -10;                                            // trench 2 (stone slab ferry)
  return h;
}

const LEVEL = {
  id: '3-4',
  bibleConnection: {"passage": "Exodus 14:13–31", "text": "The LORD opened a path through the sea for Israel and brought the waters back over Pharaoh’s pursuing army. Our crossings and bundles explore the journey on dry ground; players do not part the sea."},
  world: 'World 3-5',            // shown one later (the plagues come first in Bible order); the id stays '3-4'
  title: 'Through the Sea',
  time: 'night',
  leafIcon: '🐚',
  leafColor: 0xf9a8d4,
  leafShape: 'round',
  spawn: [0, 36],
  bounds: { minX: -19, maxX: 19, minZ: -76, maxZ: 42 },
  rim: false,                                                          // (the sea floor: no grassy bank at the edges)
  startMessage: 'The way is open! Help the families cross together. Dropped bundles are optional.',

  intro: [
    { text: 'Fear ye not, stand still, and see the salvation of the LORD, which he will shew to you to day:', ref: 'Exodus 14:13' },
    { text: 'The LORD shall fight for you, and ye shall hold your peace.', ref: 'Exodus 14:14' }
  ],

  introStory: [
    { art: '🏃', title: 'Trapped at the sea', text: 'God brought Israel out of Egypt. But Pharaoh changed his mind and chased them with his chariots. Now the sea was in front of them, and the army was behind them.' },
    { art: '📜', text: 'Fear ye not, stand still, and see the salvation of the LORD, which he will shew to you to day:', ref: 'Exodus 14:13' }
  ],

  tasks: [
    { id: 'travellers', icon: '👪', label: 'Help the travellers across', total: 10 },
    { id: 'bundles', icon: '🎒', label: 'Pick up their bundles', total: 4 }
  ],

  memoryVerse: { text: 'The LORD shall fight for you, and ye shall hold your peace.', ref: 'Exodus 14:14' },

  ending: {
    verse: { text: 'The LORD is my strength and song, and he is become my salvation: he is my God, and I will prepare him an habitation; my father\'s God, and I will exalt him.', ref: 'Exodus 15:2' },
    message: 'God made a way through the sea when there was no way.'
  },

  recall: {kind:'sea',place:'Israel at the Red Sea',answers:[
    'The LORD drove the sea back with a strong east wind all night.',
    'Israel walked on dry ground with water on both sides.', 'Moses told them to stand still and see the LORD save them.'
  ]},
  readingShot(api,page){
    if(page.scene==='behind')return [0,SEA.BED+2,SEA.armyZ+2,16,.28,Math.PI];
    if(page.ref==='Exodus 14:21' && SEA.opened)return [-3.4,2,28,11,.27];
    if(page.ref==='Exodus 14:22' && SEA.opened)return [0,SEA.BED+2,-10,23,.19];
    if(page.scene==='safe-shore' && SEA.mosesAcross)return [0,1.6,-56,23,.37,Math.PI];
    return null;
  },
  storyScene(api,page){
    if(SEA.showReturn&&page?.scene!=='safe-shore'){
      seaReturn(api,1);
      SEA.showReturn=false;
    }
    if(page?.scene==='safe-shore'&&SEA.closing>=0&&!SEA.settled){
      SEA.showReturn=true;
      seaReturn(api,0);
    }
  },
  animateReading(api,page,t,still){
    if(SEA.showReturn&&!SEA.settled)seaReturn(api,still?1:Math.min(1,t/3.25));
    if(!SEA.moses||!SQ.state.readingShot)return;
    const shore=page.scene==='safe-shore';
    if(!shore&&page.ref!=='Exodus 14:21')return;
    // Moses looks down the passage with his hand outstretched.
    const k=still?1:Math.min(1,t/1.25);
    api.readingPose(SEA.moses,{turn:.22*k,headPitch:-.1+.12*k,expression:'listen'});
    const arm=SEA.moses.userData.storyActor.arms[1];
    arm.rotation.x=-2.5+.55*k;arm.rotation.z=.2;
    if(shore)(SEA.women||[]).forEach((m,i)=>api.readingPose(m,{
      expression:'wonder',turn:.25-i*.14,headPitch:still?0:-.12*Math.cos(t+i)
    }));
  },
  quiz: [
    { q: 'What did God use to push back the sea?', ref: 'Exodus 14:21', options: ['An earthquake', 'A strong east wind', 'A giant boat'], answer: 1 },
    { q: 'How did Israel cross the sea?', ref: 'Exodus 14:22', options: ['On dry ground', 'By swimming', 'On a bridge'], answer: 0 },
    { q: 'What did Moses tell the people when they were afraid?', ref: 'Exodus 14:13', options: ['"Run away!"', '"Fear ye not, stand still, and see the salvation of the LORD"', '"Build some boats"'], answer: 1 }
  ],

  music: {
    bpm: 92,
    notes: [62, 0, 65, 0, 69, 0, 67, 65, 64, 0, 62, 0, 65, 0, 0, 0,
            69, 0, 72, 0, 70, 69, 67, 0, 65, 0, 64, 0, 62, 0, 0, 0],
    bass: [38, 38, 41, 41, 43, 43, 38, 38]
  },

  onCallText(kind, n) {                                                 // said once; after that they just come
    if (SEA.saidCall) return '';
    SEA.saidCall = true;
    return n + (n > 1 ? ' travellers are' : ' traveller is') + ' following you!';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    if (z > 30) return 2 + Math.sin(x * 0.4) * 0.15;                    // west shore
    if (z > 24) return 2 + (SEA.BED - 2) * (30 - z) / 6;               // beach slope down
    if (z > -60) return seaBedHeight(x, z);
    if (z > -66) return SEA.BED + (2 - SEA.BED) * (-60 - z) / 6;       // beach slope up
    return 2 + Math.sin(x * 0.4) * 0.15;                               // east shore
  },

  groundColor(x, z, h) {
    if (h < -6) return 0x1c140c;                                       // trench (dark so it reads at night)
    if (z > 26 || z < -62) return (Math.floor(x / 3) + Math.floor(z / 3)) % 2 ? 0xd8c690 : 0xcfbd85;
    if (Math.abs(x) > 7.6) return 0x8f7b56;                                   // darker sand at the foot of the walls
    const ripple = Math.sin(z * 1.7 + Math.sin(x * 0.45) * 2.2);                // ripple marks the water left behind
    return ripple > 0.55 ? 0xc4ae7c : (Math.floor(x / 2.5) + Math.floor(z / 2.5)) % 2 ? 0xb9a372 : 0xae976a;   // sand, but dry ground
  },

  /* ---------- build ---------- */
  landscape(k){
    // Refracted ribbons run down both faces, then turn to foam along the dry path.
    const foam=k.instances(new k.T.SphereGeometry(1,6,4),168);
    const rays=k.instances(new k.T.PlaneGeometry(1,1),56,.17);
    SEA.refraction=[foam,rays];
    k.tick((team,t)=>{
      const u=k.clamp((t-SEA.openT)/3);
      foam.visible=rays.visible=SEA.openT>=0&&SEA.closing<0;
      if(!foam.visible)return;
      const time=k.still()?0:t;
      for(let i=0;i<168;i++){
        const d=i%2?1:-1,z=23-(i>>1)*.99,phase=i*3.77+time*1.8;
        const y=SEA.BED+Math.max(0,13*u-1.4)+Math.sin(phase)*.33;
        k.place(foam,i,d*(9.28+.35*Math.cos(phase)),y,z,.7,.31,.84,0,i%3?0xbff6fa:0x79ddef);
        if(i<56)k.place(rays,i,d*8.97,SEA.BED+5.6*u,22-(i>>1)*3+.7*Math.sin(phase),.48+.3*Math.sin(phase),10*u,1,Math.PI/2,0xafffff,.24*Math.sin(phase*.45));
      }
    });
  },
  build(api) {
    const T = api.THREE;

    // --- the pillar of fire behind the people (Exodus 14:19-20) ---
    const pillar = new T.Mesh(new T.CylinderGeometry(1.2, 2, 16, 14, 1, true), new T.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }));
    pillar.position.set(-11, 10, 39); api.add(pillar);           // beside and behind the people (not in front of the camera)
    const core = new T.Mesh(new T.CylinderGeometry(0.6, 1.1, 16, 10), new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.6, depthWrite: false }));
    core.position.set(-11, 10, 39); api.add(core);
    const glow = new T.PointLight(0xffa94d, 1.4, 40, 2); glow.position.set(-6, 6, 35); api.add(glow);
    SEA.pillar = pillar;

    // --- the walls of water (solid to players; they rise when God parts the sea) ---
    [-1, 1].forEach((side) => {
      const wall = new T.Mesh(new T.BoxGeometry(10, 13, 90), new T.MeshLambertMaterial({ color: 0x163f9e, emissive: 0x0a2260, transparent: true, opacity: 0.78 }));
      wall.position.set(side * 14, SEA.BED - 6.5, -18);
      wall.scale.y = 0.01;
      api.add(wall);
      LEVEL._waterFace(api, wall, side);                                  // a moving face of water and a foaming crest (presentation)
      SEA.walls.push(wall);
      api.box({ x: side * 14, z: -18, w: 10, h: 14, d: 90, y: SEA.BED - 7, color: 0x1d4ed8 }).mesh.visible = false;
      for (let i = 0; i < 8; i++) {                                    // fish swimming in the wall
        const fish=SQ.riverFish([0x3d88ab,0xe5a35b,0x47889a][i%3],.89);
        fish.rotation.y=Math.PI/2;
        fish.visible = false; api.add(fish);
        SEA.fish.push({ mesh: fish, x: side * (9.4 + Math.random() * 0.4), y: SEA.BED + 1 + Math.random() * 8, z0: Math.random() * 90, speed: 1 + Math.random() * 1.5 });
      }
    });

    // --- the sea surface before it parts ---
    const water = new T.Mesh(new T.PlaneGeometry(40, 92), new T.MeshLambertMaterial({ color: 0x1e40af, emissive: 0x0b1f5c, transparent: true, opacity: 0.85 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 1.3, -18); water.userData.chapterWater={SQ_BEACH:1}; api.add(water);
    SEA.water = water;
    // nobody walks into the sea before God opens it
    SEA.barrier = api.box({ x: 0, z: 27.5, w: 20, h: 9, d: 1, y: SEA.BED, color: 0x1d4ed8 });
    SEA.barrier.mesh.visible = false;

    // --- trenches: falling in puts you in a bubble ---
    const trenchMsg = 'Oops, a deep trench! Use the rock bridge, the stone slab, or jump across.';
    api.hazard({ x: 0, z: -16, w: 18, d: 4.6 }, { maxY: -6, msg: trenchMsg });
    api.hazard({ x: 0, z: -42, w: 18, d: 4.6 }, { maxY: -6, msg: trenchMsg });
    api.mover({ w: 2.6, h: 0.4, d: 2.6, color: 0x8b8178, path: [[-5, SEA.BED - 0.4, -38.4], [-5, SEA.BED - 0.4, -45.6]], speed: 2, wait: 1.0 });

    // seabed rocks and coral (decoration + obstacles)
    [[-6, 14], [6, 10], [-2, 4], [7, -2], [-7, -6], [2, -26], [-3, -33], [7, -36], [-7, -50], [3, -56]].forEach(([x, z], i) => api.rock(x, z, 0.7 + (i % 3) * 0.25));
    [[-8, 18], [8, -10], [-8.2, -22], [8.2, -48]].forEach(([x, z], i) => {
      const coral = new T.Mesh(new T.ConeGeometry(0.4, 1.6, 5), api.mat([0xf472b6, 0xfb923c, 0xa78bfa][i % 3]));
      coral.position.set(x, SEA.BED + 0.8, z); api.add(coral);
    });

    // --- travellers: families resting on the seabed, and their animals ---
    const person = (robe, scarf, small) => LEVEL._traveller(api, robe, scarf, small);   // jointed travellers with a bundle on the back
    const deliver = { x: SEA.SHORE[0], z: SEA.SHORE[1], r: 7 };
    const park = () => [-8 + Math.random() * 16, api.terrain(0, -71), -70 - Math.random() * 3];
    const arrive = (p) => {
      api.task('travellers');
      if(SEA.cast&&api.taskDone('travellers')){
        SEA.cast.end();SEA.cast=null;
        SEA.moses.position.set(-2.6,api.terrain(-2.6,-66.4),-66.4);
        SEA.moses.rotation.y=0;SEA.moses.visible=true;SEA.mosesAcross=true;
        SEA.women[0].visible=true;
      }
      api.servant(p, 4);
      // (the task board counts it: no pop-up)
    };
    [[0x7c3aed, 0xfde68a, false, -4, 12], [0xb91c1c, 0xffffff, true, -3, 13], [0x0e7490, 0xfef3c7, false, 5, -4],
      [0xca8a04, 0x7c2d12, true, 6, -5], [0x15803d, 0xe5e7eb, false, -5, -30], [0x9d174d, 0xfde047, false, 4, -52]]
      .forEach(([robe, scarf, small, x, z]) => SEA.travellers.push(api.follower({ x, z, kind: 'traveller', mesh: person(robe, scarf, small), deliverTo: deliver, parkAt: park, onDeliver: arrive })));
    [['sheep', -1, 8], ['goat', 1, 7], ['sheep', -6, -24], ['cow', 6, -28]]
      .forEach(([kind, x, z]) => SEA.travellers.push(api.follower({ x, z, kind, deliverTo: deliver, parkAt: park, onDeliver: arrive })));

    if(window.SQJourney&&!LEVEL.excursion){
      // Only the ordinary campaign gets the low chase camera and the optional shortcut.
      SEA.entrance = api.camZone({minX:-8,maxX:8,minZ:10,maxZ:41,height:4.6,back:9.5,yaw:0});
      SEA.shortcut = [-12.9,-14.95,-17,-19.05].map((z,i) =>
        api.box({x:-4.7,z,w:3.1,d:2.08,y:SEA.BED-.41,h:.69,hidden:true,tex:'wood',color:i%2?0xc28f51:0xe0b473}));
      // Two members of an existing household. The optional search is a game detail.
      const parent=SEA.travellers[2],child=SEA.travellers[3];
      child.home.x=child.pos.x=-5;child.mesh.position.copy(child.pos);
      // Low ribs of stone on alternate sides. Jump across or weave around
      // them. The route leaves both existing crossings and secrets open.
      SEA.ribs=[[-3.4,-22.5,1.05,10],[1.35,-30,1.35,6],[-3.4,-36,1.2,10]];
      for(const [x,z,h,w] of SEA.ribs){
        api.rockBox({x,z,w,d:1.55,y:SEA.BED-.45,h:h+.45,color:0x967967});
        api.leaves([[x<0?3.3:-3.3,z,SEA.BED+.95],[0,z,SEA.BED+h+.95]]);
      }
      SEA.relay=seaRelay(api);
      SEA.search=[parent,child].map((f,i)=>{
        f.listenAt=[f.pos.x,f.pos.z,0,-4];
        f.pos.y=api.terrain(f.pos.x,f.pos.z);
        const ring=new T.Mesh(new T.TorusGeometry(1.15,.08,6,24),api.mat(0xffcc4d));
        ring.rotation.x=-Math.PI/2;ring.visible=false;api.add(ring);
        const spot={f,ring,found:false};
        spot.action=api.interact({x:f.pos.x,z:f.pos.z,y:f.pos.y,r:3,priority:20,
          label:i?'Call the child':'Ask who is missing',
          available:()=>ring.visible,
          use(p){
            if(spot.found||!ring.visible)return;
            spot.found=true;ring.visible=false;api.bell(i);
            f.listenAt=[i?-1:1,-4,0,-4];
            if(SEA.search.every(s=>s.found)){
              SEA.reunited=true;
              // Show the shared route on the next update.
              for(const s of SEA.search){
                api.puff(s.f.pos.x,s.f.pos.y+1,s.f.pos.z,0xffdc6b,5);
                s.f.joyT=api.time;
              }
            }else api.toast(i?'My family is across the path! Look for the gold ring.':'My child is across the path! Look for the gold ring.',3500);
          }});
        return spot;
      });
    }

    // --- bundles to carry (one heavy kneading trough, Exodus 12:34) ---
    [[3, 16, false], [-6, 0, false], [6, -24, false], [-2, -48, true]].forEach(([x, z, heavy]) => {
      const g = new T.Group();
      if (heavy) {
        const trough = new T.Mesh(new T.BoxGeometry(1.6, 0.5, 0.9), api.mat(0x7a5230)); g.add(trough);
        const cloth = new T.Mesh(new T.BoxGeometry(1.7, 0.2, 1.0), api.mat(0xe7e5e4)); cloth.position.y = 0.3; g.add(cloth);
      } else {
        const sack = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), api.mat(0xd6b98c)); sack.scale.y = 0.8; g.add(sack);
        const tie = new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 0.25, 8), api.mat(0x92400e)); tie.position.y = 0.38; g.add(tie);
      }
      // the dropped bundles lie along the way: pick each one up as you pass. The heavy kneading trough
      // (near the far shore) is carried the last stretch: the Builder's job.
      if (!heavy) { SEA.bundles.push(api.gatherable({ x, z, mesh: g, task: 'bundles', onGet(p) { api.servant(p, 6, 'for picking up a family\'s bundle!'); } })); return; }
      SEA.bundles.push(api.carryable({
        x, z, mesh: g, heavy,
        deliverTo: { x: SEA.SHORE[0], z: SEA.SHORE[1], r: 4.5 },
        onDeliver(p) { api.task('bundles'); api.servant(p, 6, 'for carrying the kneading trough!'); }
      }));
    });

    // --- armor ---
    api.armor('shield', 4, 21);
    api.armor('sandals', -4, 2);

    // --- fragments ---
    // 1: the Fisherman nets it from inside the wall of water
    api.fragment({ x: -10.4, z: -8, y: 1.5, net: true });
    // 2: coral pillars by the right wall, with loose pebbles falling (Shield of Faith helps)
    api.stump(5.5, -29.5, 1.2, 0.8);
    api.stump(7, -31.5, 2.4, 0.8);
    api.stump(8, -34, 3.6, 0.8);
    api.fragment({ x: 8, z: -34, y: SEA.BED + 3.6 + 1.4 });
    for (let i = 0; i < 3; i++) {
      const rock = new T.Mesh(new T.DodecahedronGeometry(0.35, 0), api.mat(0x94a3b8));
      const ring = new T.Mesh(new T.RingGeometry(0.4, 0.7, 16), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.5, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      api.add(rock); api.add(ring);
      SEA.pebbles.push({ rock, ring, x: 0, z: 0, y: 30 + i * 9, speed: 9 });
    }
    // 3: the Scribe reads a marker stone; hidden steps appear up a tall rock
    const marker = new T.Mesh(new T.BoxGeometry(1, 1.4, 0.3), api.mat(0xa8a29e));
    marker.position.set(4.5, SEA.BED + 0.7, -51.5); api.add(marker);
    api.box({ x: 7.6, z: -56, w: 2.6, h: 4.8, d: 2.6, y: SEA.BED, color: 0x78716c });
    [[5.2, -54.4, -1.8], [6, -56.8, -0.6], [5.6, -58.6, 0.6]].forEach(([x, z, top]) => SEA.steps.push(api.box({ x, z, w: 1.8, h: 0.5, d: 1.8, y: top - 0.5, hidden: true, color: 0xd6d3d1 })));
    api.fragment({ x: 7.6, z: -56, y: SEA.BED + 4.8 + 1.4 });
    api.interact({
      x: 4.5, z: -51, r: 2.4, vRange: 4, label: 'Read inscription',
      can: (p) => (p.role.id === 'scribe' ? true : 'Old writing on the stone. Only the Scribe can read it (press Tab / RB to switch).'),
      use(p) {
        this.remove();
        SEA.steps.forEach((s) => s.show(true));
        api.puff(6, SEA.BED + 1, -56, 0xfde047, 14);
        api.sfx('build');
        api.toast('📜 The Scribe read the stone: steps appeared beside the tall rock!', 3000);
      }
    });

    // --- Golden Scroll challenge course (coral steps along the seabed): blocks, crumbling platforms, a spring ---
    api.course([
      { x: -4.6, z: 18, top: -2.12, kind: 'block' },
      { x: -3.4, z: 14.6, top: -1.12, kind: 'float' },
      { x: -4.6, z: 11.2, top: -0.22, kind: 'crumble' },
      { x: -3.4, z: 7.8, top: 0.58, kind: 'crumble' },
      { x: -4.6, z: 4.4, top: 0.78, kind: 'float' },
      { x: -3.4, z: 1, top: 1.08, kind: 'spring' },
      { x: -4.6, z: -2.4, top: 5.28, kind: 'float' },
      { x: -3.4, z: -5.8, top: 5.88, kind: 'crumble' },
      { x: -4.6, z: -9.2, top: 6.48, kind: 'float' }
    ]);

    api.leaves([[0, 33], [0, 22], [-2, 16], [2, 10], [0, 4], [-3, -2], [3, -8], [5, -16, SEA.BED + 1], [0, -22], [-3, -28],
      [0, -36], [-5, -42, SEA.BED + 1.2], [2, -48], [-2, -54], [0, -60], [7.6, -56, SEA.BED + 5.6]]);

    // --- bonus challenge corner: spinning log and spring tower with extra leaves ---
    // camera: from the side over the two trenches, so the rock bridge and the stone ferry are easy to see
    api.camZone({ minX: -12, maxX: 12, minZ: -20, maxZ: -9, yaw: 0.55, height: 12, back: 12, focus: [5, SEA.BED, -17], pull: 0.4 });
    api.camZone({ minX: -12, maxX: 12, minZ: -46, maxZ: -35, yaw: -0.55, height: 12, back: 12, focus: [0, SEA.BED, -43], pull: 0.4 });

    // --- Pharaoh's chariots (they follow into the sea; the pillar of cloud holds them back) ---
    const chariot = (k) => {
      const g = new T.Group();
      const horse = new T.Group();
      const hm = api.animalMesh('horse'); hm.rotation.y = Math.PI; hm.scale.setScalar(1.15); horse.add(hm);   // (facing the way the chariot drives)
      horse.position.z = -1.8; g.add(horse);
      const carShape = new T.Shape(); carShape.moveTo(-0.7, 0); carShape.lineTo(0.7, 0); carShape.lineTo(0.7, 0.55); carShape.quadraticCurveTo(0, 1.1, -0.7, 0.55); carShape.lineTo(-0.7, 0);
      const car = new T.Mesh(new T.ExtrudeGeometry(carShape, { depth: 1.0, bevelEnabled: false }), api.texMat(0xb45309, 'wood')); car.position.set(0, 0.5, -0.1); g.add(car);
      const rim = new T.Mesh(new T.BoxGeometry(1.45, 0.12, 1.05), api.mat(0xfacc15)); rim.position.set(0, 1.32, 0.4); g.add(rim);
      g.wheels = [];
      [-0.8, 0.8].forEach((wx) => { const wh = new T.Mesh(new T.TorusGeometry(0.42, 0.08, 6, 14), api.mat(0x3f2a1d)); wh.rotation.y = Math.PI / 2; wh.position.set(wx, 0.45, 0.4); g.add(wh); g.wheels.push(wh); });
      const rider = api.storyPerson(0xf5f5f4, k % 3 ? 0x1d4ed8 : 0xb91c1c, 0.85, { register: false }); rider.rotation.y = Math.PI; rider.position.set(0, 0.5, 0.4);
      const ra = rider.userData.storyActor; ra.feet.forEach((f) => { f.visible = false; }); ra.arms.forEach((a) => { a.rotation.x = -1.0; });
      const helm = new T.Mesh(new T.CylinderGeometry(0.3, 0.36, 0.3, 12), api.mat(k % 3 ? 0x1d4ed8 : 0xb91c1c)); helm.position.y = 0.55; ra.head.add(helm);
      g.add(rider);
      api.add(g); return g;
    };
    for(let k=0;k<6;k++){
      const mesh=chariot(k),x=-7.5+k*3,dz=(k%2)*2.2,z=SEA.ARMY_START+6+dz;
      mesh.position.set(x,api.terrain(x,z),z);
      SEA.army.push({mesh,x,dz,bob:k});
    }
    // the pillar of cloud: between the army and the people (dark to them, light to Israel: Exodus 14:20)
    const cloud = new T.Group();
    for (let k = 0; k < 9; k++) { const c = new T.Mesh(new T.SphereGeometry(2.2 + (k % 3) * 0.5, 12, 10), new T.MeshLambertMaterial({ color: 0x9ca3af, emissive: 0x3b3b3b, transparent: true, opacity: 0.55, depthWrite: false })); c.position.set(-8 + k * 2, 2 + (k % 2) * 1.5, 0); cloud.add(c); }
    const col = new T.Mesh(new T.CylinderGeometry(2.2, 3, 22, 16, 1, true), new T.MeshBasicMaterial({ color: 0xe5e7eb, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }));
    col.position.y = 11; cloud.add(col);
    cloud.visible = false; api.add(cloud); SEA.cloud = cloud;
    LEVEL._dress(api);
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  // The inside face of a wall of water: deep blue at the foot, lighter toward the top, gently moving, with a foaming crest.
  _waterFace(api, wall, side) {
    const T = api.THREE, geo = new T.PlaneGeometry(90, 13, 45, 13), pos = geo.attributes.position, col = [];
    // Shafts of light bend with the existing moving wall. No extra surfaces.
    const sunlit = new T.Color(0x94ffff);
    for (let i = 0; i < pos.count; i++) {
      const k = (pos.getY(i) + 6.5) / 13, x = pos.getX(i) + side * k * 5;
      const beam = Math.max(0, Math.cos(x*.71) + .42*Math.sin(x*1.74) - .53);
      const c = new T.Color(0x08215a).lerp(new T.Color(0x29cdd9), k*k)
        .lerp(sunlit, .48*beam*k + .28*Math.pow(k,8));
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const face = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false, side: T.DoubleSide, emissive: 0x08204f }));
    face.userData.baseOpacity = 0.72; face.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; face.position.set(-side * 5.1, 0, 0); wall.add(face);
    // Pale ripples pick out the foot of each wall. They rise and fade with the sea.
    const lace=new T.PlaneGeometry(89,.48,90,1), vertices=lace.attributes.position;
    for(let j=0;j<vertices.count;j++){
      const x=vertices.getX(j);
      vertices.setY(j,vertices.getY(j)+.11*Math.sin(2*x)+.06*Math.sin(.72*x));
    }
    const rim=new T.Mesh(lace,new T.MeshBasicMaterial({color:0xa1eceb,side:T.DoubleSide,transparent:true,opacity:.64,depthWrite:false}));
    rim.rotation.y=face.rotation.y;rim.position.set(-side*5.42,-6.22,0);rim.userData.baseOpacity=.64;wall.add(rim);
    // Backlit ripples travel up the face as the water rises.
    face.renderOrder=1;
    const flow={value:0};face.userData.flow=flow;
    face.material.onBeforeCompile=sh=>{
      sh.uniforms.sqFlow=flow;
      sh.vertexShader='varying vec2 sqFace;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sqFace=position.xy;');
      sh.fragmentShader='varying vec2 sqFace;uniform float sqFlow;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 uvw=sqFace;
        float a=sin(uvw.x*1.72+sin(uvw.y+sqFlow))+.55*sin(uvw.x*3.1+uvw.y*.56-sqFlow);
        float b=sin(3.*uvw.y+1.8*a-sqFlow*2.);
        float glint=smoothstep(.8,1.,b)*smoothstep(-.4,1.3,a);
        float shaft=sin(uvw.x*1.05+uvw.y*.28+a*.32+sin(sqFlow*.48));
        float sun=smoothstep(-5.,6.5,uvw.y)*smoothstep(.32,1.,shaft);
        diffuseColor.rgb+=vec3(.12,.81,.94)*sun;
        diffuseColor.rgb+=vec3(.28,.6,.71)*(glint+.5*smoothstep(5.4,6.5,uvw.y+a*.51));
      `);
    };
    face.userData.base = Float32Array.from(pos.array);
    const foam = new T.Group(), fm = new T.MeshLambertMaterial({ color: 0xe8f6ff, emissive: 0x6c8aa8, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 30; i++) { const b = new T.Mesh(new T.SphereGeometry(0.55 + (i % 3) * 0.15, 8, 6), fm); b.position.set(-side * (4.6 + (i % 2) * 0.4), 6.5, -44 + i * 3.05); b.scale.y = 0.5; foam.add(b); }
    foam.userData.baseOpacity = 0.85; wall.add(foam);
    (SEA.faces = SEA.faces || []).push({ face, foam, side });
  },

  _traveller(api, robe, scarf, small) {
    const T = api.THREE, m = api.storyPerson(robe, scarf, small ? 0.7 : 1, { register: false, beard: !small && robe % 3 === 0 }), a = m.userData.storyActor;
    const pack = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), api.texMat(0xc9ab7a, 'cloth')); pack.scale.set(1, 0.8, 0.7); pack.position.set(0, 0.85, -0.38); a.body.add(pack);
    return m;
  },

  _dress(api) {
    const T = api.THREE, g = new T.Group(), B = SEA.BED;
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    // seaweed left lying on the dry seabed, shells and starfish
    const weed = [0x6b5a2a, 0x4f5f2c, 0x7a5c32].map((c) => new T.MeshLambertMaterial({ color: c }));
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, x = side * (7.4 + (i % 3) * 0.5), z = 20 - i * 3.1;
      if (Math.abs(z + 16) < 3 || Math.abs(z + 42) < 3) continue;
      for (let k = 0; k < 3; k++) { const w = M(new T.ConeGeometry(0.08, 0.9 + k * 0.25, 4), weed[(i + k) % 3], x + k * 0.18 - 0.18, api.terrain(x, z) + 0.4, z + k * 0.12); w.rotation.set(0.5 * side, 0, (k - 1) * 0.35); }
    }
    const shellMat = [0xf5e1c8, 0xf4b6c2, 0xe8d5b0].map((c) => new T.MeshLambertMaterial({ color: c })), star = new T.MeshLambertMaterial({ color: 0xe0773b });
    for (let i = 0; i < 22; i++) {
      const x = Math.sin(i * 7.3) * 6.5, z = 20 - i * 3.6; if (Math.abs(z + 16) < 3 || Math.abs(z + 42) < 3) continue;
      const y = api.terrain(x, z) + 0.06;
      if (i % 4 === 0) { for (let a = 0; a < 5; a++) { const arm = M(new T.ConeGeometry(0.07, 0.32, 4), star, x + Math.sin(a * 1.257) * 0.13, y, z + Math.cos(a * 1.257) * 0.13); arm.rotation.set(Math.PI / 2, 0, -a * 1.257); arm.rotation.order = 'ZXY'; } }
      else { const sh = M(new T.SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), shellMat[i % 3], x, y, z); sh.scale.set(1, 0.6, 1.2); }
    }
    api.scenery(g);
    // Moses: he stretches out his hand over the sea (Exodus 14:21), and again from the far side when it returns (14:27)
    const moses = api.storyPerson(0x7c5a3a, 0xe7dcc2, 1.05, { witness:'Moses', beard: true, age: 'elder', staff: true, register: false });
    moses.position.set(-3.4, api.terrain(-3.4, 33.2), 33.2); moses.rotation.y = Math.PI; api.add(moses); SEA.moses = moses;
    // Miriam and the women wait on the far shore with timbrels (Exodus 15:20)
    SEA.women = [[-5.5, -72.5, 0x9d174d], [-3.8, -73.4, 0x0e7490], [-7.2, -73.6, 0xb45309]].map(([x, z, robe], i) => {
      const w = api.storyPerson(robe, 0xf3e7c8, 0.96, { register: false, beard:false }); w.position.set(x, api.terrain(x, z), z); w.rotation.y = 0.2; api.add(w);
      const t=seaTimbrel(api);
      t.position.set(0,-.05,.12);w.userData.storyActor.hands[1].add(t);
      return w;
    });
    // a family elder who knows what to do (optional; just for our game)
    const elder = api.storyPerson(0x5b4636, 0xe9dcc0, 1, { beard: true, age: 'elder', cane: true }); elder.position.set(3.4, api.terrain(3.4, 33.6), 33.6); elder.rotation.y = -2.6; api.add(elder); SEA.elder = elder;
    SEA.elderTalk = api.conversation({
      person: elder, speaker: 'A family elder', label: 'Talk with the elder',
      clue(api) {
        if (!SEA.opened) return { text: 'Stand still and watch what the LORD will do.' };
        if(SEA.search)return {text:'Walk through the dry passage. Families join as you pass. Gold rings mark a family you can help.',at:[0,1,-5]};
        const t = SEA.travellers.find((f) => f.state === 'idle');
        if (t) return { text: 'Tired families are resting on the seabed. Call them and lead them across to the far shore.', at: [t.pos.x, t.pos.y + 1.5, t.pos.z] };
        const b = SEA.bundles.find((x) => !x.delivered && !x.got && !x.holder);
        if (b) return { text: 'Some bundles were dropped on the way. Pick them up as you go.', at: [b.x, b.y + 1, b.z] };
        return { text: 'Everyone is across! Up onto the far shore.', at: [SEA.SHORE[0], api.terrain(0, SEA.SHORE[1]) + 1, SEA.SHORE[1]] };
      }
    });
  },

  _poses(api, dt, k) {
    const t = api.time;
    (SEA.faces || []).forEach(({ face, foam }, j) => {
      face.userData.flow.value=SQ.state.gentleMotion?0:t;
      const p = face.geometry.attributes.position, base = face.userData.base;
      for (let i = 0; i < p.count; i++) p.setZ(i, base[i * 3 + 2] + Math.sin(base[i * 3] * 0.35 + t * 1.4 + j) * Math.cos(base[i * 3 + 1] * 0.5 + t) * 0.18);
      p.needsUpdate = true;
      foam.children.forEach((b, i) => { b.position.y = 6.5 + Math.sin(t * 2 + i * 1.3) * 0.18; });
    });
    SEA.travellers.forEach((f) => { if (f.mesh.userData.storyActor) api.posePerson(f.mesh, { dt, stride: f.walkAmt || 0, expression: f.state === 'idle' ? 'worry' : 'calm' }); });
    SEA.army.forEach((c) => { const r = c.mesh.children.find((o) => o.userData && o.userData.storyActor); if (r) { r.userData.storyActor.body.rotation.z = SEA.wheels ? Math.sin(t * 5 + c.bob) * 0.15 : 0; } });
    const m = SEA.moses; if (!m) return;
    const ps = api.activePlayers();
    if (!SEA.mosesAcross && SEA.opened && ps.length && ps.every((p) => p.pos.z < 0)) { SEA.mosesAcross = true; m.position.set(-2.6, api.terrain(-2.6, -66.4), -66.4); m.rotation.y = 0; }   // (out of sight, behind the family)
    const a = m.userData.storyActor, raise = (!SEA.opened && k < 1) || SEA.closing >= 0;
    api.posePerson(m, { dt, expression: raise ? 'wonder' : 'calm' });
    if (raise) { a.arms[1].rotation.x = -2.5; a.arms[1].rotation.z = 0.2; }                   // his hand (and rod) stretched out over the sea
    (SEA.women || []).forEach((w, i) => api.posePerson(w, { dt, expression: SEA.closing >= 0 ? 'wonder' : 'calm', cheer: SEA.closing >= 0 && t % 3 < 1.5 + i * 0.3 }));
    if (SEA.elder) api.posePerson(SEA.elder, { dt, expression: SEA.opened ? 'wonder' : 'worry' });
  },

  _call(api,text,voice) {
    api.toast(text,3200);
    if(SQ.Speech.on()&&!SQ.Speech.active)SQ.Speech.say(text,voice);
  },

  update(api, dt) {
    if(SEA.entrance){
      const team=api.activePlayers();
      const low=!SQ.state.gentleMotion && team.every(p=>p.pos.y<4&&Math.abs(p.pos.x)<8);
      SEA.entrance.height=low?4.6:10;
      SEA.entrance.back=low?9.5:13;
    }
    if(window.SQJourney&&SEA.opened){
      // A stranded follower used to sample the trench floor seven metres
      // down. Animate its own crossing without altering player collision.
      if(SEA.search)for(const f of SEA.travellers){
        if(f.state!=='follow')continue;
        const {x,z}=f.pos;
        for(const gap of [-16,-42]){
          const t=Math.abs(z-gap)/3.15;
          if(t>=1||gap===-16&&(Math.abs(x-5)<1.32||SEA.bridgeReady&&Math.abs(x+4.7)<1.54))continue;
          if(gap===-42&&Math.abs(x+5)<1.3&&api.groundAt(x,z,SEA.BED+.3)>SEA.BED-1)continue;
          if(gap===-42&&SEA.relay.open&&Math.abs(x)<1.8){
            f.pos.y=f.mesh.position.y=SEA.BED+.18;
            continue;
          }
          const y=SEA.BED+1.12*(1-t*t);
          f.pos.y=Math.max(f.pos.y,y);f.mesh.position.y=Math.max(f.mesh.position.y,y);
        }
        for(const [cx,cz,h,w] of SEA.ribs){
          const t=Math.abs(z-cz)/2;
          if(t>=1||Math.abs(x-cx)>w/2+.2)continue;
          const y=SEA.BED+(h+.35)*(1-t*t);
          f.pos.y=Math.max(y,f.pos.y);f.mesh.position.y=Math.max(y,f.mesh.position.y);
        }
      }
      // Whole households join on the way past. No one has to backtrack for livestock.
      const players=api.activePlayers();
      if(SEA.search){
        SEA.relay.update(players);
        if(SEA.cast)SEA.women[0].visible=!SEA.cast.actors[1].player;
        const z=Math.min(Infinity,...players.map(p=>p.pos.z));
        // Calling a traveler normally also counts, even if a sibling used the other ring.
        for(const s of SEA.search)if(s.f.state==='follow')s.found=true;
        if(!SEA.joined?.has(1)&&SEA.search.every(s=>s.found))SEA.reunited=true;
        if(SEA.reunited&&!SEA.bridgeReady){
          SEA.bridgeReady=true;
          for(const board of SEA.shortcut){
            board.show(true);
            api.puff(board.mesh.position.x,SEA.BED+.5,board.mesh.position.z,0xffdc6b,4);
          }
          LEVEL._call(api,'Together again! Try the wooden shortcut on the left.','Miriam');
        }
        const visible=z<=5&&z>-10&&!SEA.joined?.has(1)&&!SEA.reunited;
        if(visible&&!SEA.spotted){
          SEA.spotted=true;api.toast('Just for our game · Help a family find each other. Press Action at both gold rings, or keep crossing.',4700);
        }
        for(const s of SEA.search){
          const {x,y,z}=s.f.pos;
          s.ring.visible=visible&&!s.found&&s.f.state==='idle';
          s.ring.position.set(x,y+.13,z);
          Object.assign(s.action,{x,y,z});
        }
      }
      for(const [i,indices] of [[0,1,6,7],[2,3],[4,8,9],[5]].entries()){
        const family=indices.map(n=>SEA.travellers[n]);
        const leader=players.find(p=>p.pos.z<=family[0].home.z+3||i===1&&SEA.reunited);
        if(i===1&&SEA.search&&!SEA.reunited&&!players.some(p=>p.pos.z<=-10))continue;
        if(!leader)continue;
        for(const f of family)if(f.state==='idle'){f.state='follow';f.leader=leader;f.joyT=api.time;}
        SEA.joined??=new Set();
        if(!SEA.joined.has(i)){
          SEA.joined.add(i);api.bell(i%3);
          if(i===1&&!SEA.lookedBack){
            SEA.lookedBack=true;
            if(!SEA.search)api.story([{scene:'behind',title:'Look behind you',text:'Pharaoh’s horses and chariots followed Israel into the sea. The LORD threw the army into confusion and troubled their wheels. (Exodus 14:23–25)'}]);
          }
          if(i===2&&SEA.relay)api.toast(SEA.relay.open?'The center bridge is down!':'The left stone moves. Or jump the gap!',2600);
          else if(i!==1||!SEA.reunited)LEVEL._call(api,['A family is crossing with you!','Chariots behind us! Take the rock bridge on the right.','Jump the gap or ride the stone on the left!','The last family is with you. Reach the shore!'][i],'Miriam');
        }
      }
    }
    const T = api.THREE;
    // God parts the sea as soon as the story cards are closed (players only watch)
    if (SEA.openT < 0) SEA.openT = api.time;
    const k = Math.min(1, (api.time - SEA.openT) / 3);
    if (!SEA.opened) {
      SEA.walls.forEach((w) => { w.scale.y = Math.max(0.01, k); w.position.y = SEA.BED - 6.5 + 13 * k; });
      SEA.water.position.y = 1.3 - k * 6;
      if (k >= 1) {
        SEA.opened = true;
        SEA.water.visible = false;
        SEA.barrier.show(false);
        SEA.fish.forEach((f) => { f.mesh.visible = true; });
        api.sfx('door');
        if(!SEA.search){
          api.story([
            { art: '🌊', title: 'God parted the sea', text: 'And Moses stretched out his hand over the sea; and the LORD caused the sea to go back by a strong east wind all that night, and made the sea dry land, and the waters were divided.', ref: 'Exodus 14:21' },
            { art: '🚶', text: 'And the children of Israel went into the midst of the sea upon the dry ground: and the waters were a wall unto them on their right hand, and on their left.', ref: 'Exodus 14:22' }
          ], () => {
            api.toast('Help the families and carry the dropped bundles across.',4500);
          });
        }else{
          SEA.moses.visible=false;
          SEA.cast=api.storyCast([
            {name:'Moses',robe:0x7c5a3a,scarf:0xe7dcc2,look:{age:'elder',staff:true}},
            {name:'Miriam',robe:0x9d174d,scarf:0xf3e7c8,look:{beard:false}},
            {name:'Aaron',robe:0x315781,scarf:0xefe5da,look:{age:'elder'}},
            {name:'Israelite',robe:0x237855,scarf:0xeed9ba}
          ],{allowSwap:true});
          LEVEL._call(api,'The LORD opened the sea! Run down the dry path.','Miriam');
        }
      }
    }
    // --- the chase: the army follows into the sea; the pillar of cloud stays between ---
    if (SEA.opened && SEA.closing < 0) {
      if (!SEA.chaseOn) { SEA.chaseOn = true; SEA.armyZ = SEA.ARMY_START; SEA.cloud.visible = true; }
      // a steady pace; slower once God troubles their wheels; never right on top of the slowest family
      // A family still exploring the wheel path can take its time. Once anyone
      // starts the crossing, the normal chase and catch-up rules apply.
      const hunt=SQ.state.fieldPlay?.hunt;
      const exploring=hunt?.near&&!hunt.entered&&api.activePlayers().every(p=>p.pos.z>=29);
      // Keep the pursuit in view without forcing a slower sibling off a ledge.
      const rear = Math.max(-65,...api.activePlayers().map(p=>p.pos.z));
      const pursuit = SEA.search ? Math.min(8,Math.max(.42,(SEA.armyZ-rear-7)*1.45)) : .42;
      const speed = exploring ? 0 : SEA.wheels ? 0.22 : pursuit;
      SEA.armyZ = Math.max(-58, SEA.armyZ - speed * dt);
      const front = SEA.armyZ;
      SEA.army.forEach((c) => {
        const z = front + 6 + c.dz, y = api.terrain(c.x, z);
        c.mesh.position.set(c.x + Math.sin(api.time * 0.7 + c.bob) * 0.3, y + Math.abs(Math.sin(api.time * 6 + c.bob)) * (SEA.wheels ? 0.18 : 0.06), z);
        c.mesh.rotation.z = SEA.wheels ? Math.sin(api.time * 5 + c.bob) * 0.12 : 0;   // wobbling, wheels coming off
        c.mesh.wheels.forEach((w) => { w.rotation.x += dt * (SEA.wheels ? 1 : 4); });
      });
      SEA.cloud.position.set(0, api.terrain(0, front + 2.5), front + 2.5);
      // anyone the army reaches is carried forward by the pillar (no harm, no lost progress)
      api.activePlayers().forEach((p) => {
        if (p.pos.z > front) {
          const lead = api.activePlayers().filter((q) => q !== p && q.pos.z < front - 4).sort((a, b) => a.pos.z - b.pos.z)[0];
          if (p.holding) { /* carrying something: keep it, just move forward */ }
          p.pos.z = front - 3; p.pos.y = api.groundAt(p.pos.x, p.pos.z) + 0.2; p.vel.set(0, 0, 0);
          if (lead) { p.pos.x = lead.pos.x + 1; p.pos.z = Math.min(front - 3, lead.pos.z + 1.5); p.pos.y = api.groundAt(p.pos.x, p.pos.z) + 0.2; }
          // Never deposit a child on the floor of either trench.
          if(p.pos.y<SEA.BED-1){
            p.pos.x=0;p.pos.z=p.pos.z<-29?-46:-20;
            p.pos.y=api.groundAt(0,p.pos.z)+.2;
          }
          api.puff(p.pos.x, p.pos.y + 1, p.pos.z, 0xe5e7eb, 10);
          if (!SEA.toldCaught) { SEA.toldCaught = true; api.toast('☁️ The pillar of cloud carried you forward! Keep going: the army is behind you.', 3800); }
        }
      });
      SEA.travellers.forEach((f) => {
        if (f.state !== 'idle' || f.pos.z < front) return;
        f.pos.z = front - 4; f.home.z = front - 4; f.pos.y = api.terrain(f.pos.x, f.pos.z); f.mesh.position.copy(f.pos);
        api.puff(f.pos.x, f.pos.y + 1, f.pos.z, 0xe5e7eb, 8);
      });
      SEA.bundles.forEach((b) => {
        if (b.delivered || b.got || b.holder || b.z < front) return;
        b.z = front - 4; b.y = api.groundAt(b.x, b.z); b.mesh.position.set(b.x, b.y + 0.3, b.z);
        if (b.shadow) b.shadow.position.set(b.x, b.y + 0.025, b.z);
        if (b.inter) { b.inter.x = b.x; b.inter.z = b.z; b.inter.y = b.y; }
      });
      // a warning, once, when the army is close behind someone
      if (!SEA.toldNear && api.activePlayers().some((p) => p.pos.z > front - 8)) {
        SEA.toldNear = true;
        api.toast('🐎 Pharaoh\'s chariots are coming! The pillar of cloud holds them back. Keep moving!', 4000);
      }
      // God troubles the chariots (Exodus 14:24-25)
      if (!SEA.wheels && front < -16) {
        SEA.wheels = true;
        if(SEA.search)LEVEL._call(api,'The LORD troubled their wheels! Keep going!','Miriam');
        else api.toast('🛞 God took off their chariot wheels, so they drove heavily (Exodus 14:25)!', 4000);
      }
    }
    LEVEL._poses(api, dt, k);
    // fish swim along the walls
    SEA.fish.forEach((f) => {
      const z = 26 - ((f.z0 + api.time * f.speed) % 88);
      f.mesh.userData.fin.rotation.y=SQ.state.gentleMotion?0:Math.sin(api.time*5+f.z0)*.37;
      const beat=SQ.state.gentleMotion?0:Math.sin(api.time*5+f.z0);
      f.mesh.rotation.y=Math.PI/2+.083*beat;
      f.mesh.rotation.z=SQ.state.gentleMotion?0:.12*Math.cos(api.time*2+f.z0);
      f.mesh.position.set(f.x, f.y + Math.sin(api.time * 2 + f.z0) * 0.2, z);
    });
    SEA.pillar.rotation.y += dt * 0.5;
    // loose pebbles fall near the coral pillars (only when someone is close)
    const near = api.activePlayers().some((p) => Math.hypot(p.pos.x - 7, p.pos.z + 32) < 8);
    SEA.pebbles.forEach((d) => {
      d.rock.visible = d.ring.visible = near;
      if (!near) return;
      if (d.x === 0) { d.x = 5 + Math.random() * 4; d.z = -36 + Math.random() * 8; }
      d.y -= d.speed * dt;
      const gy = api.groundAt(d.x, d.z);
      d.rock.position.set(d.x, d.y, d.z); d.rock.rotation.x += dt * 5;
      d.ring.position.set(d.x, gy + 0.06, d.z);
      if (d.y <= gy + 0.4) {
        api.near(d.x, d.z, 1.4).forEach((p) => api.hit(p, d.x, d.z, 'falling', 'Bonk! A loose pebble. The Shield of Faith 🛡️ blocks those.'));
        api.puff(d.x, gy, d.z, 0x94a3b8, 5);
        d.x = 5 + Math.random() * 4; d.z = -36 + Math.random() * 8; d.y = 24 + Math.random() * 10;
      }
    });
    // Finishing or skipping the reading leaves a closed sea behind the family.
    if(SEA.closing>=0&&!SEA.showReturn&&!SEA.settled)seaReturn(api,1);
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length || !SEA.opened) return null;
    if(SEA.search?.some(s=>s.found)&&!SEA.reunited){
      const missing=SEA.search.find(s=>s.ring.visible);
      if(missing)return [missing.f.pos.x,missing.f.pos.y+1.3,missing.f.pos.z];
    }
    if(SEA.search){
      const front=Math.min(...ps.map(p=>p.pos.z));
      if(front> -12)return SEA.bridgeReady?[-4.7,-2,-13]:[5,-2,-12.6];
      if(front> -19)return [SEA.bridgeReady?-4.7:5,-2,-20];
      const rib=SEA.ribs.slice(0,3).find(([,z])=>z<front-.5);
      if(rib)return [rib[0]<0?3.3:-3.3,-2,rib[1]];
      if(front> -39)return [SEA.relay.open?0:-5,-2,-38];
      if(front> -46)return [0,-2,-47];
    }
    if(window.SQJourney)return [0,4,-69];
    if (ps.some((p) => p.holding)) return [SEA.SHORE[0], api.terrain(0, SEA.SHORE[1]) + 1, SEA.SHORE[1]];
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length;
    const cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const todo = [];
    SEA.travellers.forEach((f) => { if (f.state === 'idle') todo.push([f.pos.x, f.pos.y + 1.5, f.pos.z]); });
    if(!window.SQJourney)SEA.bundles.forEach((b) => { if (!b.delivered && !b.got && !b.holder) todo.push([b.x, b.y + 1, b.z]); });
    if (!todo.length) return [SEA.SHORE[0], api.terrain(0, SEA.SHORE[1]) + 1, SEA.SHORE[1]];   // lead followers home
    todo.sort((a, b) => Math.hypot(a[0] - cx, a[2] - cz) - Math.hypot(b[0] - cx, b[2] - cz));
    return todo[0];
  },

  finale: {
    message: '🏖️ Everyone up onto the far shore!',
    beacon: [0, 4, -69],
    inZone(p) { return p.pos.z < -65; },
    onUpdate(api, t) {
      if (t > 0.5 && SEA.closing < 0) { SEA.closing = api.time; LEVEL._poses(api,0,1); }
      if (SEA.closing >= 0 && !SEA.toldEnd) {
        SEA.toldEnd = true;
        api.story([
          { scene:'safe-shore', art: '✝️', title: 'God makes a way', text: 'The LORD saved Israel. When the sea returned, Pharaoh\'s pursuing army drowned; none of that army survived (Exodus 14:28–30). God judged Egypt and rescued His people. Through Jesus, God makes the way for us back to Him.' },
          { art: '📜', text: 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.', ref: 'John 14:6' }
        ], () => {
          const finish=()=>{SEA.endT=api.time;};
          if(!api.storyPart?.('shoreSong',finish))finish();
        });
      }
      return SEA.endT !== undefined && api.time - SEA.endT > 2;
    }
  }
};

function seaTimbrel(api){
  const T=api.THREE;
  const shell=new T.Mesh(new T.CylinderGeometry(.26,.26,.08,16),api.texMat(0xecbe77,'wood'));
  shell.rotation.x=Math.PI/2;
  const rim=new T.Mesh(new T.TorusGeometry(.25,.036,5,16),api.mat(0xaf5535));
  rim.rotation.x=Math.PI/2;rim.position.y=-.035;shell.add(rim);
  return shell;
}

// A crossing puzzle invented for this game. Someone can go ahead to lower
// the planks while a sibling leads the families. A solo runner can do both.
// The stone ferry and the running jump are always available.
function seaRelay(api){
  const T=api.THREE,B=SEA.BED;
  const rail={open:false,n:0};
  const way=SEA.ribs.map(([_,z,h],i)=>{
    const x=[-3.1,2.65,-2.8][i],top=B+h;
    const mat=new T.MeshBasicMaterial({color:0xffd254});
    const loop=new T.Mesh(new T.TorusGeometry(.77,.095,6,21),mat);
    loop.position.set(x,top+.09,z);loop.rotation.x=-Math.PI/2;api.add(loop);
    const pin=new T.Mesh(new T.BoxGeometry(.68,.16,.66),api.texMat(0x926145,'wood'));
    pin.position.set(x,top+.12,z);api.add(pin);
    return {x,z,top,mat,pin,hit:false};
  });
  const boards=Array.from({length:7},(_,i)=>api.box({x:0,z:-38.91-1.03*i,y:B-.27,
    w:3.65,d:1.05,h:.45,hidden:true,tex:'wood',color:i%2?0xbf8a3c:0xe3aa58}));
  const stones=[[-3.89,-49,1.1],[-5.97,-52.3,2.24],[-3.4,-55.9,3.33],[-5.7,-59,4.64],[-3.25,-62.2,5.54]];
  for(const [x,z,h] of stones){
    const y=api.terrain(x,z)-.4;
    api.rockBox({x,z,y,w:2.62,h:B+h-y,d:2.58,color:0x986e69});
    SEA.ribs.push([x,z,h,2.62]);
  }
  api.leaves(stones.map(([x,z,h])=>[x,z,B+h+1.04]));
  const drum=seaTimbrel(api);
  drum.position.set(-5.7,B+5.64,-59);drum.scale.setScalar(2.2);api.add(drum);
  rail.update=team=>{
    if(SEA.closing>=0)return;
    const front=Math.min(Infinity,...team.map(p=>p.pos.z));
    if(!rail.told&&front<=-16&&front>-25){
      rail.told=true;
      api.toast('Just for our game · Land on two gold switches to lay a bridge for the families.',3600);
    }
    for(const s of way){
      if(s.hit||!team.some(p=>p.onGround&&!p.carriedBy&&Math.abs(p.pos.y-s.top)<.24&&Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<1.03))continue;
      s.hit=true;s.mat.color.setHex(0x62ecb4);s.pin.position.y=s.top;
      api.puff(s.x,s.top+.25,s.z,0xfde68a,7);api.bell(rail.n++);
      if(rail.n===2){
        rail.open=true;
        for(const b of boards){b.show(true);api.puff(0,B+.3,b.mesh.position.z,0xf7deaf,3);}
        api.toast('The bridge is down! Lead everyone through the middle.',2900);
      }else if(rail.n===1)api.toast('One more switch! Anyone can land on it.',2200);
      else api.teamDiscovery('sea-relay','Pathfinder of the sea');
    }
    if(!rail.sawDrum&&front<=-43&&front>-53){
      rail.sawDrum=true;api.toast('Bonus · Jump along the left ridge to bring a timbrel to shore.',3000);
    }
    if(!rail.found){
      drum.rotation.y=SQ.state.gentleMotion?0:Math.sin(api.time*2)*.53;
      if(team.some(p=>Math.hypot(p.pos.x+5.7,p.pos.z+59,p.pos.y-B-4.64)<1.34)){
        rail.found=true;drum.visible=false;
        api.puff(-5.7,B+5.64,-59,0xffeba3,10);
        api.teamDiscovery('sea-timbrel','Timbrel for the shore');
        // Take the game prop to the far bank. Miriam already has her own.
        drum.scale.setScalar(1);drum.position.set(0,0,.11);
        SEA.travellers[5].mesh.userData.storyActor.hands[1].add(drum);
        drum.visible=true;
      }
    }
  };
  return rail;
}

// The same walls the family walked between fold back into the sea.
// Only the safe-shore reading advances this shot. The controls never cause it.
function seaReturn(api,u){
  const T=api.THREE;
  const smooth=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v);};
  const fold=smooth(u/.64),sink=smooth((u-.26)/.66);
  if(!SEA.breakers){
    const foam=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xc5f6fa}),280);
    foam.frustumCulled=false;api.add(foam);
    for(const m of SEA.refraction||[])m.visible=false;
    // The sea has closed. Leave the actual completion and collectible records alone.
    const keep=new Set([...SEA.walls,SEA.water,SEA.cloud,SEA.pillar,foam,...SEA.army.map(c=>c.mesh)]);
    for(const m of SQ.state.scene.children){
      const {x,y,z}=m.position;
      if(!keep.has(m)&&!m.isLight&&!m.isCamera&&!m.isInstancedMesh&&
          z>-64&&z<27&&Math.abs(x)<12&&y>-4&&y<13&&(m.isMesh||m.isGroup||m.isSprite)&&
          (x!==0||z!==0))m.visible=false;
    }
    for(const f of [...SQ.state.fragments,...SQ.state.leaves])if(f.z>-64&&f.z<27)f.mesh.visible=false;
    // Ripples cover submerged pickups and carry the last surge toward shore.
    const g=new T.PlaneGeometry(66,92,52,83),a=g.attributes.position;
    const tones=new T.BufferAttribute(new Float32Array(a.count*3),3);
    g.setAttribute('color',tones);
    const tide=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:36}));
    tide.rotation.x=-Math.PI/2;tide.position.z=-18;api.add(tide);
    SEA.breakers={foam,dot:new T.Object3D(),tide};
  }
  const {foam,dot,tide}=SEA.breakers;
  SEA.water.visible=true;
  SEA.water.position.y=-4.7+6*smooth(u/.76);
  SEA.water.material.opacity=0;
  SEA.water.material.depthWrite=false;
  tide.position.y=SEA.water.position.y;
  const {position:a,color:tones}=tide.geometry.attributes;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),z=a.getY(i),travel=z*.87-u*14;
    const ripple=.23*Math.sin(travel+x*.42)+.16*Math.sin(x*.63-z*.3+u*8);
    const crest=Math.exp(-Math.pow((Math.abs(x)-(9*(1-fold)+14*smooth((u-.6)/.45)))/1.6,2));
    const c=crest*(1-smooth((u-.67)/.33));
    const spray=c*Math.max(0,Math.sin(z*2.4+x*1.53+u*25));
    a.setZ(i,ripple+c*.91+spray*.39);
    tones.setXYZ(i,.017+c*.38+spray*.41,.115+.12*ripple+c*.58+spray*.24,.24+.21*ripple+c*.54+spray*.21);
  }
  a.needsUpdate=tones.needsUpdate=true;
  for(const [i,w] of SEA.walls.entries()){
    const side=i?1:-1;
    w.scale.x=1+.9*fold;
    w.position.x=side*(14-4.5*fold);
    const h=13-8.9*sink;
    w.scale.y=h/13;w.position.y=SEA.BED+h/2;
    w.visible=u<.93;
    w.material.opacity=.78*(1-smooth((u-.69)/.24));
  }
  for(const f of SEA.fish)f.mesh.visible=false;
  if(u>=.58){
    if(!SEA.crashed&&u<1)api.sfx('thunder');
    SEA.crashed=true;
    for(const c of SEA.army)c.mesh.visible=false;
    SEA.cloud.visible=false;
    SEA.pillar.visible=false;
  }
  foam.visible=u<1;
  if(foam.visible){
    for(let i=0;i<foam.count;i++){
      const side=i%2?1:-1,z=-62+88*((i*.61803)%1);
      const splash=Math.max(0,1-Math.abs(u-.64)*3.4);
      const height=10-8.9*sink+Math.sin(i*2+u*14)*.34+4*splash*((i*.77)%1);
      dot.position.set(side*(9*(1-fold)+.56*Math.sin(i+u*8)+splash*(i%9)*.32),height,z);
      dot.scale.set(.55+splash*.42,.37+splash*.46,.62+(i%5)*.12).multiplyScalar(1-smooth((u-.8)/.2));
      dot.updateMatrix();foam.setMatrixAt(i,dot.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  }
  if(u===1)SEA.settled=true;
}
