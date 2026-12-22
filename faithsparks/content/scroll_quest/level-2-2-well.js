/* =====================================================================
 * LEVEL 2-2: WATER AT THE WELL  (Genesis 24)
 * ---------------------------------------------------------------------
 * Evening outside the city of Nahor, north (z 40) to south (z -40):
 *   The camels (z 20..10)   ten thirsty camels kneel by the trough
 *   The well   (pit, z 6..-4) go DOWN to the well by the winding ramp or the slow lift
 *   The city   (z -16..-40) lead camels to Laban's house
 * Campaign continues through the caravan road to Isaac's field.
 * Standalone fallback uses five jars and three camel deliveries.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const WELL = {
  jars: [],
  camels: [],
  FLOOR: -4,
  TROUGH: [0, 12],
  HOUSE: [-6, -30],
  sawWell: false,
  watered: false
};

function wellPit(x, z) { return x > -6.2 && x < 6.2 && z > -4.4 && z < 6.2; }
function wellTrench(x, z) { return x > -9.2 && x < -6.2 && z > -4.4 && z < 8; }
function wellShaft(x, z) { return x > 6.2 && x < 8.2 && z > -0.2 && z < 2.6; }

const LEVEL = {
  id: '2-2',
  bibleConnection: {"passage": "Genesis 24:10–27", "text": "Abraham’s servant prayed for guidance, and Rebekah willingly drew water for him and his camels. Our well and camel tasks let us practise generous service while remembering that God guided the meeting."},
  world: 'World 2-3',
  title: 'Water at the Well',
  town: true,                 // houses get doors, windows, awnings (engine house kit)
  time: 'sunset',
  leafIcon: '💧',
  leafColor: 0x60a5fa,
  leafShape: 'round',
  spawn: [0, 36],
  finishTheme:'welcome',
  bounds: { minX: -19, maxX: 19, minZ: -40, maxZ: 40 },
  approach: ['stones', 'meadow:ox', 'crumbles'],   // the road into Nahor (engine: the way in)
  startMessage: 'Ten tired camels need water! Go down to the well.',

  intro: [
    { text: 'And when she had done giving him drink, she said, I will draw water for thy camels also, until they have done drinking.', ref: 'Genesis 24:19' },
    { text: 'For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.', ref: 'Mark 10:45' }
  ],

  introStory: [
    { art: '🙏', text: 'And he said, O LORD God of my master Abraham, I pray thee, send me good speed this day, and shew kindness unto my master Abraham.', ref: 'Genesis 24:12' },
    { art: '🏺', text: 'And it came to pass, before he had done speaking, that, behold, Rebekah came out, who was born to Bethuel, son of Milcah, the wife of Nahor, Abraham\'s brother, with her pitcher upon her shoulder.', ref: 'Genesis 24:15' }
  ],

  tasks: [
    { id: 'water', icon: '🏺', label: 'Water the camels', total: 5 },
    { id: 'camels', icon: '🐪', label: 'Lead or ride camels to Laban\'s house', total: 3, lockedUntil: 'water' }
  ],

  memoryVerse: { text: 'For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.', ref: 'Mark 10:45' },

  ending: {
    verse: { text: 'And they called Rebekah, and said unto her, Wilt thou go with this man? And she said, I will go.', ref: 'Genesis 24:58' },
    message: 'Rebekah served gladly, and God led the way. Serve others with joy!'
  },

  quiz: [
    { q: 'What did the servant ask God for?', ref: 'Genesis 24:12', options: ['Good speed and kindness for Abraham', 'A faster camel', 'Gold and silver'], answer: 0 },
    { q: 'What did Rebekah offer to do?', ref: 'Genesis 24:19', options: ['Sell him bread', 'Draw water for his camels too', 'Show him the way home'], answer: 1 },
    { q: 'What did Rebekah say when they asked if she would go?', ref: 'Genesis 24:58', options: ['"Maybe tomorrow"', '"No"', '"I will go"'], answer: 2 }
  ],

  music: {
    bpm: 92,
    notes: [62, 0, 66, 0, 69, 0, 67, 66, 64, 0, 62, 0, 61, 0, 62, 0,
            66, 0, 69, 0, 71, 69, 67, 66, 64, 0, 66, 0, 62, 0, 0, 0],
    bass: [38, 38, 45, 45, 43, 43, 38, 38]
  },

  onCallText() {                                                       // said once; after that the camel's walk says it
    if (WELL.saidCall) return '';
    WELL.saidCall = true;
    return 'The camel gets up and follows you to Laban\'s house!';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    if (wellPit(x, z) || wellShaft(x, z)) return WELL.FLOOR;
    if (wellTrench(x, z)) return WELL.FLOOR * Math.max(0, Math.min(1, (8 - z) / 10));   // the winding ramp down
    return Math.sin(x * 0.35) * Math.cos(z * 0.25) * 0.2 + Math.max(0, Math.abs(x) - 16) * 1.2;
  },

  groundColor(x, z, h) {
    if (wellPit(x, z) || wellShaft(x, z)) return 0x9c8a6e;
    if (wellTrench(x, z)) return (Math.floor(z) % 2) ? 0xb8a27e : 0xae9874;
    if (z < -16) return 0xc9b48a;
    return 0xb9a46f;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const F = WELL.FLOOR;
    WELL.live=!!window.SQJourney&&!LEVEL.excursion;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)
    const camelMesh = (kneel) => api.animalMesh('camel', { kneel });     // friendly round camels (engine); resting ones fold their legs
    const wall = (x, z, w, d) => api.box({ x, z, w, d, h: 0.3 - (F - 0.5), y: F - 0.5, color: 0xa8a29e });   // stone walls, a low curb at the top

    // --- the well courtyard: walls, ramp, lift ---
    wall(0.9, 6.4, 15.0, 0.4);                 // north wall of the pit (and shaft)
    wall(-0.5, -4.6, 17.8, 0.4);               // south wall (pit, trench and shaft)
    wall(6.4, -2.2, 0.4, 4.0);                 // east wall, below the lift opening
    wall(6.4, 4.4, 0.4, 3.6);                  // east wall, above the lift opening
    wall(7.3, -0.4, 1.8, 0.4); wall(7.3, 2.8, 1.8, 0.4); wall(8.4, 1.2, 0.4, 3.6);   // lift shaft
    wall(-9.4, 1.8, 0.4, 12.4);                // outer wall of the ramp
    wall(-6.4, 2.2, 0.4, 8.0);                 // between the ramp and the pit (open at the bottom)
    WELL.lift = api.mover({ w: 1.8, h: 0.35, d: 2.6, color: 0x8b5e34, path: [[7.3, F - 0.35, 1.2], [7.3, -0.05, 1.2]], speed: 2, wait: 1.4 });
    api.stump(0, 1, 1.0, 1.1);                 // the well
    const water = new T.Mesh(new T.CircleGeometry(0.85, 16), new T.MeshLambertMaterial({ color: 0x2563eb })); water.rotation.x = -Math.PI / 2; water.position.set(0, F + 0.7, 1); api.add(water);
    const beam = new T.Mesh(new T.BoxGeometry(2.6, 0.15, 0.15), api.mat(0x6b4f2a)); beam.position.set(0, F + 2.3, 1); api.add(beam);
    [-1.2, 1.2].forEach((dx) => { const post = new T.Mesh(new T.BoxGeometry(0.15, 2.3, 0.15), api.mat(0x6b4f2a)); post.position.set(dx, F + 1.15, 1); api.add(post); });
    const reb = person(0xbe185d, 0xfde68a); reb.position.set(-1.8, F, 2.4); api.add(reb); WELL.rebekah = reb;
    if(WELL.live){
      reb.visible=false;
      const ring=WELL.ring=new T.Mesh(new T.RingGeometry(1.42,1.7,40),new T.MeshBasicMaterial({color:0xffbc23,toneMapped:false}));
      ring.rotation.x=-Math.PI/2;ring.position.set(0,F+.09,1);api.add(ring);
      api.interact({x:0,z:1,y:F,r:2.65,vRange:1.2,priority:16,label:'Draw water as Rebekah',
        use(p){
          this.remove();ring.visible=false;WELL.lead=p;WELL.cast.tick(0);
          const ready=()=>{
            WELL.sawWell=true;
            WELL.jars.forEach(j=>j.mesh.visible=true);
            api.toast('Bring a jar up to the servant in green.',3000);
          };
          api.narrate('Before the servant finished praying, Rebekah came to draw water. He asked for a drink.','Genesis 24:15–17');ready();
        }});
    }

    // --- water jars at the bottom of the well courtyard ---
    const jarMesh = (big) => { const g = new T.Group(); const j = new T.Mesh(new T.CylinderGeometry(big ? 0.38 : 0.28, big ? 0.5 : 0.38, big ? 0.95 : 0.7, 12), api.mat(big ? 0x9a3412 : 0xc2410c)); g.add(j); return g; };
    const jars=WELL.live?[[-3.9,-2.8,false],[4.4,1.2,false]]:[[-4, 4.4, false], [-3.8, -2.6, true], [-1, 4.8, false], [2.2, 4.8, false], [-1.8, -3, true]];
    jars.forEach(([x, z, heavy]) => {
      WELL.jars.push(api.carryable({
        x, z, mesh: jarMesh(heavy), heavy, name: 'water jar', to: 'the camels\' trough',
        deliverTo: { x: WELL.TROUGH[0], z: WELL.TROUGH[1], r: 3 },
        onDeliver(p) {
          api.task('water');
          if(WELL.live){
            WELL.journey.water(api.taskCount('water'));
            return;
          }
          api.servant(p, 5, 'for serving thirsty camels!');
          WELL.troughWater.scale.y = Math.min(1, api.taskCount('water') / jars.length); WELL.troughWater.visible = true;
          // (the task board counts it: no pop-up)
        }
      }));
    });

    if(WELL.live)for(const j of WELL.jars){
      j.mesh.visible=false;
      j.blocked=()=>WELL.sawWell||'Draw water at the gold ring first.';
    }
    // --- the trough and the ten camels ---
    const [tx, tz] = WELL.TROUGH;
    api.box({ x: tx, z: tz - 1.6, w: 5, d: 1, h: 0.7, color: 0x78716c });
    WELL.troughWater = new T.Mesh(new T.BoxGeometry(4.6, 0.5, 0.6), new T.MeshLambertMaterial({ color: 0x3b82f6 }));
    WELL.troughWater.position.set(tx, 0.45, tz - 1.6); WELL.troughWater.visible = false; api.add(WELL.troughWater);
    const servant = person(0x4d7c0f, 0xf5f5f4, 1, { beard: 0x57534e, belt: 0x6b4a2b }); servant.position.set(tx + 3.4, api.terrain(tx + 3.4, tz), tz); api.add(servant);
    WELL.servant=servant;
    const resting=[[-6,15],[-3,17],[3,17],[6,15],[-7,19],[7,19],[-4,21]];
    const saddled=[[0,18.5],[4,21],[-1,22.5]];
    if(WELL.live)saddled.push(resting.pop());
    WELL.resting=[];
    resting.forEach(([x, z]) => {
      const c = camelMesh(true); WELL.resting.push(c);c.position.set(x, api.terrain(x, z), z); c.rotation.y = Math.atan2(tx - x, tz - z); api.add(c);
    });
    saddled.forEach(([x, z]) => {
      const c = api.follower({
        x, z, kind: 'camel', mesh: camelMesh(false), ride: true, seat: 1.45, rideSpeed: 1.4,   // climb on and ride (Y), or call it to follow (B)
        deliverTo: { x: WELL.HOUSE[0], z: WELL.HOUSE[1] + 5, r: 3.2 },
        parkAt: (f) => { const i = WELL.camels.indexOf(f); return [WELL.HOUSE[0] + 4 + i * 1.6, api.terrain(0, WELL.HOUSE[1] + 4), WELL.HOUSE[1] + 4]; },
        onDeliver(p) {
          if(WELL.live){WELL.journey.arrive(p);return;}
          api.task('camels');
          api.servant(p, 4, 'for caring for the camels!');
          // (the task board counts it: no pop-up)
        }
      });
      c.state = 'parked';
      WELL.camels.push(c);
    });

    // --- the city of Nahor ---
    api.box({ x: -11, z: -16, w: 16, d: 0.8, h: 3.2, color: 0xd6c39c });
    api.box({ x: 11, z: -16, w: 16, d: 0.8, h: 3.2, color: 0xd6c39c });
    [[-3.6, -16], [3.6, -16]].forEach(([x, z]) => api.box({ x, z, w: 1.4, d: 1.4, h: 4.2, color: 0xc9b48a }));   // gate towers
    const [hx, hz] = WELL.HOUSE;
    api.box({ x: hx, z: hz - 4, w: 8, d: 5, h: 3.6, color: 0xe7d6b0 });
    const door = new T.Mesh(new T.BoxGeometry(1.4, 2.2, 0.1), api.mat(0x78350f)); door.position.set(hx, 1.1, hz - 1.45); api.add(door);
    const laban = person(0x7c3aed, 0xf5f5f4, 1, { beard: true, stripes: 0xf5f5f4 }); laban.position.set(hx - 2.6, api.terrain(hx - 2.6, hz - 0.6), hz - 0.6); api.add(laban);
    [[8, -26], [-14, -24], [10, -34], [-14, -36], [4, -38]].forEach(([x, z]) => api.box({ x, z, w: 4.4, d: 4.4, h: 3, color: 0xd8c39c }));
    [[-10, 38], [15, 26], [-16, 6], [16, 8], [-10, 27]].forEach(([x, z]) => api.tree(x, z, 1.1, 0x4d7c0f));

    // An imagined caravan helper explains the next task without requiring a particular role.
    const guide=api.person(0x853e6d,0xe2cc99,.95,{beard:true});guide.position.set(-3.8,api.terrain(-3.8,12),12);api.add(guide);
    WELL.guide=api.conversation({person:guide,label:'Ask about the water jars',speaker:'A caravan helper',clue(){
      if(WELL.live&&!WELL.sawWell)return {text:'Go down the ramp on the left. Use Action in the gold ring by the well.',at:[-7.8,1,7.5]};
      if(WELL.live)return {text:WELL.journey.hint,at:LEVEL.objective(api)};
      if(!api.taskDone('water')){const j=WELL.jars.find(j=>!j.delivered&&!j.holder);return j?{text:'Take a water jar up the ramp to the camels’ trough.',at:[j.x,j.y+1,j.z]}:{text:'Carry the jars to the camels’ trough.',at:[WELL.TROUGH[0],1.5,WELL.TROUGH[1]]};}
      const camel=WELL.camels.find(c=>c.state==='idle');return camel?{text:'The camels have water. Call them, or ride one, to the house.',at:[camel.pos.x,camel.pos.y+1,camel.pos.z]}:{text:'Guide the camels to the house ahead.',at:[WELL.HOUSE[0],2,WELL.HOUSE[1]+5]};
    }});
    WELL.ropeKit=api.ropeKit({x:-3.8,z:17,y:api.terrain(-3.8,17)});
    WELL.travelPocket=api.secretPocket({id:'caravan-store',name:'The caravan storeroom',x:-11,z:18,y:1,w:5,d:5});
    api.box({x:-11,z:22,w:3,d:2.5,h:.5,color:0xb99259,tex:'wood',house:false});
    WELL.storeRope=api.ropeAnchor({from:[-3.8,api.terrain(-3.8,20),20],to:[-11,1,18],arc:3.5,label:'Swing to the caravan store'});
    api.ropeAnchor({from:[-11,1,18],to:[-3.8,api.terrain(-3.8,20),20],arc:3.5,label:'Swing back to the road'});
    api.leaves([[-11,20,2],[-11,18,2],[-11.8,17,2]]);

    // --- fragment 1: the turning beam of a water-wheel by the road (kept away from the jar routes) ---
    api.sweeper({ x: 10, z: -8, length: 5.4, speed: 1.5 });
    api.fragment({ x: 10, z: -8, y: api.terrain(10, -8) + 1.3 });

    // --- fragment 2: at the bottom of the well (the Fisherman casts a net) ---
    api.fragment({ x: 0, z: 1, y: F - 1.5, net: true });

    // --- fragment 3: a spring, a ledge and a crumbling step up to the gate tower ---
    api.spring({ x: 13, z: -13.6 });
    api.box({ x: 13, z: -16.4, w: 2.2, d: 2.2, h: 0.4, y: 4.1, color: 0xb59a6d });
    api.crumble({ x: 13, z: -18.8, top: 4.8 });
    api.box({ x: 13, z: -21.4, w: 2.4, d: 2.4, h: 5.0 - api.terrain(13, -21.4), color: 0xc9b48a });
    api.fragment({ x: 13, z: -21.4, y: 5.0 + 1.3 });

    // --- Golden Scroll challenge course: up the west side ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 32 - i * 2.9, x = -14.5 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 30], [4, 26], [-3, 26], [-7.8, 6], [-7.8, 2, -2.4 + 1], [-7.8, -2, F + 1], [7.3, 1.2, 1], [-4.5, 1, F + 1], [4.5, 4, F + 1],
      [0, -8], [0, -20], [-6, -22], [6, -24], [13, -16.4, 5.4], [-14.8, 32, 1.9]]);
    // camera: look down into the well and along the ramp
    api.camZone({ minX: -10, maxX: 9, minZ: -5, maxZ: 8, yaw: 0, height: 13, back: 10, focus: [-2, WELL.FLOOR, 1], pull: 0.35 });
  },

  onPlay(api){
    if(!WELL.live)return;
    WELL.journey=wellCaravan(api);
    WELL.cast=api.storyCast([
      {name:'Rebekah',robe:0xbe185d,scarf:0xfde68a,look:{beard:false}},
      ...[0x47847b,0xab6134,0x4258a3].map((robe,i)=>({name:'Young woman '+(i+1),robe,scarf:0xf5e8bb,look:{beard:false}}))
    ],{allowSwap:true,assign(i,party){
      if(!party.includes(WELL.lead))WELL.lead=party[0];
      return i===0?WELL.lead:party.filter(p=>p!==WELL.lead)[i-1];
    },pose:(i,p)=>p.holding?{grip:[[-.32,.83,.55],[.32,.83,.55]]}:{}});
  },
  playHint(){
    if(!WELL.cast)return '';
    if(!WELL.sawWell)return 'Go down the ramp. Action at the well.';
    if(WELL.journey.stage===0&&WELL.onLift)return 'Ride up. Step out to the right.';
    return WELL.journey.hint;
  },
  update(api, dt) {
    if(WELL.live){
      WELL.journey.update(dt);
      if(WELL.journey.stage===0){
        // Park below between trips. Walk on with either jar. A sibling
        // can ride up as well, and nobody is left waiting in the shaft.
        const l=WELL.lift;
        const onLift=api.activePlayers().some(p=>p.standingOn===l.platform&&p.onGround&&!p.carriedBy);
        if(WELL.onLift!==onLift){WELL.onLift=onLift;api.refreshHUD();}
        if(l.seg===0&&l.segT===0&&!onLift)l.waitT=.32;
      }
      WELL.journey.updateRope();
      return;
    }
    // reaching the bottom of the well: Rebekah's kindness
    if (!WELL.sawWell && api.activePlayers().some((p) => wellPit(p.pos.x, p.pos.z) && p.pos.y < WELL.FLOOR + 0.5)) {
      WELL.sawWell = true;
      api.story([
        { art: '💛', text: 'And when she had done giving him drink, she said, I will draw water for thy camels also, until they have done drinking.', ref: 'Genesis 24:19' }
      ], () => api.toast('🐪 Ten thirsty camels! Help Rebekah carry the jars up the ramp, or ride the slow lift.', 4000));
    }
    // Rebekah hurries back and forth by the well
    WELL.rebekah.position.x = -1.8 + Math.sin(api.time * 0.8) * 1.2;
    if (!WELL.watered && api.taskDone('water')) {
      WELL.watered = true;
      WELL.camels.forEach((c) => { c.state = 'idle'; });
      api.story([
        { art: '🙌', text: 'And he said, Blessed be the LORD God of my master Abraham, who hath not left destitute my master of his mercy and his truth: I being in the way, the LORD led me to the house of my master\'s brethren.', ref: 'Genesis 24:27' },
      ], () => api.toast('🏠 God answered the prayer! Now bring three camels through the city gate to Laban\'s house. Climb on one and ride it (Y); call the others to follow (B). Rebekah rode a camel too (Genesis 24:61).', 5500));
    }
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    if(WELL.live&&!WELL.sawWell)return cz>6&&ps.every(p=>p.pos.y>-1)?[-7.8,1,7.5]:[0,WELL.FLOOR+1,1];
    if(WELL.live&&api.taskDone('water'))return WELL.journey.target(ps);
    if (!api.taskDone('water')) {
      const held = ps.find((p) => p.holding && WELL.jars.indexOf(p.holding) >= 0);
      if (held){
        if(held.pos.y< -1)return held.pos.x>2?[7.3,1,1.2]:[-7.8,1,7];
        if(WELL.live&&!api.taskCount('water'))return [3.4,1,12];
        return [WELL.TROUGH[0],2,WELL.TROUGH[1]];
      }
      const j = WELL.jars.filter((it) => !it.delivered && !it.holder).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0];
      if (!j) return null;
      if(WELL.live&&api.taskCount('water')===1&&cz>7&&ps.every(p=>p.pos.y> -1))return [j.x,1,6.4];
      return cz > 6 && ps.every((p) => p.pos.y > -1) ? [-7.8, 1, 7.5] : [j.x, j.y + 1, j.z];
    }
    if (WELL.camels.some((c) => c.state === 'follow' || c.state === 'ridden')) return [WELL.HOUSE[0], 2, WELL.HOUSE[1] + 5];
    const c = WELL.camels.find((cc) => cc.state === 'idle');
    return c ? [c.pos.x, c.pos.y + 3, c.pos.z] : null;
  },

  finale: {
    message: '🏠 Everyone gather at Laban\'s house!',
    beacon: [-6, 3, -25],
    inZone(p) { return Math.hypot(p.pos.x - WELL.HOUSE[0], p.pos.z - (WELL.HOUSE[1] + 4)) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !WELL.told) {
        WELL.told = true;
        if(WELL.live){
          api.story([{title:'Isaac and Rebekah · Genesis 24:64–67',text:'The servant told Isaac all he had done. Rebekah became Isaac’s wife. Isaac loved her and was comforted after his mother’s death.'}],()=>{WELL.endT=api.time;});return false;
        }
        api.story([
          { art: '🚶‍♀️', text: 'And they called Rebekah, and said unto her, Wilt thou go with this man? And she said, I will go.', ref: 'Genesis 24:58' },
          { art: '✝️', title: 'God keeps His promise', text: 'God was building Abraham\'s family, just as He promised. Many years later, Jesus would be born into this very family.' },
          { art: '💛', text: 'For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.', ref: 'Mark 10:45' }
        ], () => { WELL.endT = api.time; });
      }
      return WELL.endT !== undefined && api.time - WELL.endT > 2;
    }
  }
};

// Begin among the ten camels after the servant's prayer.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.approach=false;
  LEVEL.spawn=[0,25];LEVEL.bounds.minZ=-107;
  LEVEL.finale.beacon=[0,2,-100];
  LEVEL.finale.message='Gather near Isaac’s field.';
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x,p.pos.z+100)<5;
  LEVEL.bibleConnection.passage='Genesis 24:1–67';
}

// Rebekah serves the man first. Two loads and two tilting channels stand
// for many trips. The journey to Isaac starts only after her answer.
function wellCaravan(api){
  const w=WELL,T=api.THREE,trip={stage:0,hint:'Carry the first jar to the man in green.'};
  const say=(hint,text,ref)=>{
    trip.hint=hint;SQ.state.objectiveTimer=0;api.refreshHUD();
    if(text)api.narrate(text,ref);
  };
  // A visible counterweight is a way to read the lift remotely. Stone
  // shelves offer a running descent back to the well after the first drink.
  const ropeGroup=new T.Group(),weight=new T.Group(),lift=w.lift;
  lift.o.speed=3.65;lift.o.wait=1.25;
  const timber=api.texMat(0x834d32,'wood'),rope=api.mat(0xffe5ad);
  for(const z of [.05,2.35]){
    const pole=new T.Mesh(new T.CylinderGeometry(.075,.105,7,6),timber);
    pole.position.set(7.95,-.5,z);ropeGroup.add(pole);
  }
  const beam=new T.Mesh(new T.BoxGeometry(.22,.26,2.78),timber);
  beam.position.set(7.95,3,1.2);ropeGroup.add(beam);
  const wheel=new T.Mesh(new T.TorusGeometry(.4,.105,6,16),rope);
  wheel.position.set(7.9,3,1.2);api.add(wheel);
  const plumb=new T.Mesh(new T.CylinderGeometry(.19,.3,.52,8),api.mat(0xb97034));
  weight.add(plumb);weight.position.set(8.32,1.5,1.2);api.add(weight);
  const lines=[7.5,8.3].map(x=>{
    const line=new T.Mesh(new T.CylinderGeometry(.036,.036,1,5),rope);
    api.add(line);line.position.set(x,1,1.2);return line;
  });
  trip.updateRope=()=>{
    const y=lift.platform.top;wheel.rotation.z=-y*2.4;
    weight.position.y=-2.3-y;
    for(let i=0;i<2;i++){
      const v=i?weight.position.y:y;
      lines[i].position.y=(3+v)/2;lines[i].scale.y=3-v;
    }
  };
  trip.updateRope();
  for(const [x,z,top] of [[3.6,5.22,-1.32],[2.8,3.3,-2.63]]){
    api.box({x,z,w:2.5,d:1.65,y:w.FLOOR,h:top-w.FLOOR,color:0xad8862,tex:'stone',house:false});
    for(const d of [-1,1]){
      const stripe=new T.Mesh(new T.BoxGeometry(.43,.04,.15),api.mat(0x71ebff));
      stripe.position.set(x+d*.19,top+.04,z);stripe.rotation.y=-d*.53;ropeGroup.add(stripe);
    }
  }
  api.scenery(ropeGroup);
  // A rope crossing becomes available AFTER the water trips. Nothing
  // closes off the well below. The original ramp and left road stay open.
  const crossing=trip.crossing=[
    [-.12,7.94,.64],[-1.5,4.02,1.06],[.62,.08,1.46],[-1.41,-3.97,1.03],[.17,-8.08,.57]
  ].map(([x,z,y],i)=>{
    const deck=api.box({x,z,y:y-.25,w:3.12,d:2.68,h:.25,color:0xb77e43,tex:'wood',hidden:true,house:false});
    for(const d of [-1,1]){
      const band=new T.Mesh(new T.BoxGeometry(.18,.32,2.73),api.mat(0x8ddbf1));
      band.position.set(d*1.16,.01,0);deck.mesh.add(band);
      const arrow=new T.Mesh(new T.BoxGeometry(.89,.055,.25),api.mat(0xfde8b6));
      arrow.position.set(d*.31,.16,.34);arrow.rotation.y=-d*.68;deck.mesh.add(arrow);
    }
    return {...deck,x,y,z,i};
  });
  const suspension=new T.Group();
  for(const side of [-1,1]){
    const points=crossing.map(d=>new T.Vector3(d.x+side*1.16,d.y-.21,d.z));
    const line=new T.CatmullRomCurve3(points);
    suspension.add(new T.Mesh(new T.TubeGeometry(line,28,.061,5,false),rope));
    for(const end of [points[0],points[4]]){
      const post=new T.Mesh(new T.CylinderGeometry(.11,.14,1.1,7),timber);
      post.position.set(end.x,.34,end.z);suspension.add(post);
    }
  }
  suspension.visible=false;api.add(suspension);
  const lanes=[];
  for(const side of [-1,1]){
    const x=2.2*side,z=12.5,spout=new T.Group();
    spout.position.set(x,.78,10.65);spout.rotation.y=side*.52;api.add(spout);
    const piece=(dx,y,width,h,color)=>{
      const m=new T.Mesh(new T.BoxGeometry(width,h,4),api.mat(color));
      m.position.set(dx,y,2);spout.add(m);return m;
    };
    piece(0,0,.72,.14,0x925234);
    for(const sign of [-1,1])piece(.4*sign,.14,.09,.3,0xc19256);
    const water=piece(0,.11,.68,.09,0x64d5fe);water.visible=false;
    const ring=new T.Mesh(new T.RingGeometry(.92,1.13,28),new T.MeshBasicMaterial({color:0xffdc78,side:T.DoubleSide}));
    ring.position.set(x,api.terrain(x,z)+.1,z);ring.rotation.x=-Math.PI/2;api.add(ring);ring.visible=false;
    const lane={x,z,spout,water,ring,open:false};lanes.push(lane);
    api.interact({x,z,r:1.65,priority:20,label:'Tip the water channel',available:()=>trip.stage===1&&!lane.open,
      use(){
        lane.open=true;ring.visible=false;water.visible=true;api.bell(side<0?1:2);
        api.puff(x,.82,z,0x7dd3fc,9);
        if(lanes.every(l=>l.open)){
          w.watered=true;trip.stage=2;
          crossing.forEach(d=>d.show(true));suspension.visible=true;
          say('Jump the blue planks or take the left road to the city gate.','Rebekah kept drawing until all ten camels finished drinking. She told the servant she was Bethuel’s daughter. He bowed and worshiped the LORD.','Genesis 24:19–27');
          // Keep the caravan on the road, even when a player takes the
          // rope bridge, doubles back for the scroll, or rejoins a sibling.
          for(const [i,c] of w.camels.entries()){
            const side=i%2?.94:-.94,row=Math.floor(i/2);
            const road=[[-11.6+side,13.9+row*1.7],[-11.6+side,-8.8+row*1.8],
              [side,-13+row*1.65],[side,-20+row*1.6],[-.5+side,-26+row*2.2]];
            let at=0;
            c.state='follow';c.leader=api.activePlayers()[0];c.deliverTo=null;
            c.guidePair=()=>{
              const [x,z]=road[at];
              if(at<road.length-1&&Math.hypot(c.pos.x-x,c.pos.z-z)<1.2&&
                 api.activePlayers().some(q=>!q.bubble&&q.pos.z<[11,2,-7,-13][at]))at++;
              return road[at];
            };
            c.rideWhen=()=>trip.stage>=3||'Visit the family first.';
          }
        }else say('Open the other channel. A friend can help.');
      }});
  }
  // The servant stands by the trough. Once he has drunk, a second jar
  // goes to the center instead. Either sibling can deliver either jar.
  for(const jar of w.jars)jar.deliverTo={x:3.4,z:12,r:2};
  trip.water=n=>{
    if(n===1){
      for(const j of w.jars)if(!j.delivered)j.deliverTo={x:0,z:12,r:2.8};
      say('Jump down the blue steps. Ride the lift with the other jar.','Rebekah gave him a drink. Then she offered to draw water for his camels too.','Genesis 24:18–19');
    }else{
      trip.stage=1;w.troughWater.visible=true;
      lanes.forEach(l=>l.ring.visible=true);say('Use Action at both gold rings to tip the channels.');
    }
  };
  const house=[-6,-28];
  const marker=new T.Mesh(new T.RingGeometry(1.3,1.6,36),new T.MeshBasicMaterial({color:0xfbd65b,side:T.DoubleSide}));
  marker.position.set(house[0],.19,house[1]);marker.rotation.x=-Math.PI/2;marker.visible=false;api.add(marker);
  trip.arrive=()=>{
    if(trip.stage===2&&!trip.welcome){
      trip.welcome=true;marker.visible=true;
      w.servant.position.set(-3.3,api.terrain(-3.3,-29),-29);
      say('Meet the family at the gold ring.','Laban welcomed them. The servant explained his mission. Her family asked Rebekah if she would go.','Genesis 24:29–58');
    }
  };
  api.interact({x:house[0],z:house[1],r:2.4,priority:22,label:'Rebekah answers “I will go”',
    available:()=>trip.welcome&&trip.stage===2,
    use(){
      trip.stage=3;marker.visible=false;
      say('Jump the logs or follow the blue gaps to the field.','Rebekah said, “I will go.” Her family blessed her. She and her young women rode away with the servant.','Genesis 24:58–61');
      for(const [i,c] of w.camels.entries()){
        c.guidePair=null;
        // An early arrival or a distant sibling must not strand a mount
        // outside the city when Rebekah sets out with her companions.
        if(c.pos.z> -20||Math.abs(c.pos.x)>4){
          const x=i%2?.44:-1.44,z=-26+Math.floor(i/2)*2.2;
          c.pos.set(x,api.terrain(x,z),z);c.mesh.position.copy(c.pos);
        }
        c.deliverTo={x:0,z:-94,r:4};
        c.parkAt=[6+i*1.6,0,-94];
        c.state='idle';c.home.copy(c.pos);c.mesh.visible=true;
      }
      api.checkpoint({x:-4,z:-25,label:'Caravan road'});
    }});
  const path=[[0,-39],[-8,-52],[8,-66],[-7,-78],[0,-91]];
  trip.gates=[];
  const fittings=new T.Group(),box=new T.BoxGeometry(1,1,1);
  const plank=(x,y,z,a,b,c,color)=>{
    const m=new T.Mesh(box,api.mat(color));m.position.set(x,y,z);m.scale.set(a,b,c);fittings.add(m);
  };
  for(const [i,[x,z]] of path.entries()){
    if(i===0||i===4)continue;
    for(const side of [-1,1]){
      const edge=x+side*4.1;
      plank(edge,1.65,z,.24,3.6,.24,0x794728);
      for(let j=0;j<4;j++)plank(edge+side*.64,3.22-.28*j,z,1.25,.29,.1,j%2?0xffdfad:0xaf3947);
      const end=side*18,width=Math.abs(end-edge);
      api.rockBox({x:(edge+end)/2,y:-.3,z,w:width,h:2.15,d:2.8,color:0xbc855c});
      const boulder=new T.Mesh(new T.DodecahedronGeometry(1,0),api.mat(0xb27c50));
      boulder.scale.set(width*.47,2.8,2.3);boulder.position.set((edge+end)/2,.26,z);fittings.add(boulder);
    }
    // A blue pennant marks the opening. A jump over the fallen trunk
    // is faster, but a child on foot can still take the side gap.
    const side=i===2?-1:1,gate={x:x-.94*side,z,hit:false};trip.gates.push(gate);
    const body=api.box({x:gate.x,z,w:4.12,d:.98,h:.94,y:-.13,color:0x9e6a3e,tex:'wood',house:false});body.mesh.visible=false;
    const trunk=new T.Mesh(new T.CylinderGeometry(.48,.44,4.15,10),timber);
    trunk.position.set(gate.x,.34,z);trunk.rotation.z=Math.PI/2;fittings.add(trunk);
    for(const s of [-1,1]){
      const ring=new T.Mesh(new T.TorusGeometry(.46,.065,6,12),rope);
      ring.position.set(gate.x+s*1.62,.34,z);ring.rotation.y=Math.PI/2;fittings.add(ring);
    }
    plank(x+side*2.38,.05,z,.93,.09,.72,0x67d6d9);
    api.tree(x+5,z-4,1,0x55804a);
  }
  api.scenery(fittings);
  const dots=[];
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i];
    for(let k=0;k<5;k++)dots.push([a+(x-a)*k/5,b+(z-b)*k/5]);
  }
  api.leaves(dots);
  api.clothTent({x:-10,z:-100,color:0x407783,glow:true});
  // Frame the meeting with low grain. Keep the riders and the finish clear.
  const grain=[];
  for(const side of [-1,1])for(let row=0;row<8;row++)for(let i=0;i<35;i++){
    const x=side*(6+row*.87+.12*Math.sin(i)),z=-86-i*.56+.15*Math.sin(row+i);
    if(side<0&&z< -97||side>0&&Math.abs(z+94)<2)continue;
    grain.push([x,api.terrain(x,z),z]);
  }
  for(const [geo,color,dy] of [[new T.CylinderGeometry(.025,.045,.76,4),0xb89542,.38],[new T.OctahedronGeometry(.12),0xffdb7c,.82]]){
    const field=new T.InstancedMesh(geo,api.mat(color),grain.length),stem=new T.Object3D();
    grain.forEach(([x,y,z],i)=>{
      const h=.9+.15*Math.sin(i*2.7);
      stem.position.set(x,y+dy*h,z);stem.scale.y=h*(dy>.5?1.8:1);
      stem.updateMatrix();field.setMatrixAt(i,stem.matrix);
    });
    api.add(field);
  }
  api.tree(-14,-102,1.4,0x728640);api.tree(14,-99,1.2,0x687b44);
  const isaac=api.storyPerson(0x30537c,0xffdd9c,1,{beard:true,register:false});
  isaac.position.set(-3,api.terrain(-3,-95),-95);api.add(isaac);
  api.interact({x:-3,z:-95,r:2.75,priority:22,label:'Ask the servant who is in the field',
    available:()=>trip.stage===4,
    use(){
      trip.stage=5;marker.visible=false;
      w.cast.end();w.cast=null;
      api.narrate('The servant said it was his master. Rebekah covered herself with her veil.','Genesis 24:65');
      api.task('camels');
    }});
  trip.target=ps=>{
    if(trip.stage===1){const l=lanes.find(l=>!l.open);return l?[l.x,1,l.z]:null;}
    if(trip.stage===2){
      const lead=ps.reduce((a,b)=>a.pos.z<b.pos.z?a:b).pos;
      if(trip.welcome||lead.z< -16)return [-6,1,-28];
      if(lead.z> -7&&Math.abs(lead.x)<6&&lead.y>-.65){
        const next=crossing.find(b=>b.z<lead.z-1);
        return next?[next.x,next.y+1,next.z]:[0,1,-17];
      }
      if(lead.z>7&&lead.x> -10)return [-11,1,11];
      if(lead.z> -7)return [-11,1,-8];
      return [0,1,-17];
    }
    if(trip.stage===4)return [-3,1,-95];
    if(trip.stage===3){
      const front=Math.min(...ps.map(p=>p.pos.z));
      const [x,z]=path.find(a=>a[1]<front-.5)||path[4];return [x,1,z];
    }
    return null;
  };
  trip.update=dt=>{
    const ps=api.activePlayers();
    for(const l of lanes)if(l.open)l.spout.rotation.x=Math.min(.155,l.spout.rotation.x+dt*.4);
    for(const [i,c] of w.resting.entries())if(lanes[i%2].open)c.rotation.x=.065+.03*Math.sin(api.time*2+i);
    if(trip.stage===2){
      for(const c of w.camels)if(!c.leader?.joined||c.state==='idle'){
        c.state='follow';c.leader=ps[0];
      }
      for(const d of crossing)if(!d.landed){
        const p=ps.find(q=>!q.bubble&&q.onGround&&q.standingOn===d.platform);
        if(!p)continue;
        d.landed=true;api.bell(d.i+1);api.puff(d.x,d.y+.1,d.z,0x93ddff,6);
        if(crossing.every(b=>b.landed)){
          if(api.teamDiscovery('well-crossing','Five planks over the well'))api.toast('All five blue planks!',1800);
        }
      }
      if(api.near(-6,-26,4.8).length)trip.arrive();
    }
    if(trip.stage!==3)return;
    const lead=ps.filter(p=>p.pos.z< -32).sort((a,b)=>a.pos.z-b.pos.z)[0];
    if(!lead)return;
    for(const g of trip.gates)if(!g.hit){
      const jumper=ps.find(p=>!p.onGround&&p.pos.y>.84&&Math.abs(p.pos.x-g.x)<2.08&&Math.abs(p.pos.z-g.z)<.69);
      if(!jumper)continue;
      g.hit=true;const n=trip.gates.filter(g=>g.hit).length;
      api.puff(g.x,1,g.z,0xffcb73,8);api.bell(n+1);api.servant(jumper,1);
      if(n===3){api.teamDiscovery('caravan-leaps','Caravan leaps');api.toast('Three clean leaps on the road to Isaac!',2000);}
    }
    for(const c of w.camels)if(c.state==='idle'){c.state='follow';c.leader=lead;}
    if(lead.pos.z< -90){
      trip.stage=4;
      w.servant.position.set(-1.2,api.terrain(-1.2,-94),-94);
      w.servant.rotation.y=-.8;
      for(const p of ps)if(p.riding)SQ._dismount(p);
      marker.position.set(-3,isaac.position.y+.16,-95);marker.visible=true;
      say('Action by the man in blue. Who is he?','At evening Isaac went out into the field. Rebekah saw him and got down from her camel.','Genesis 24:63–64');
    }
  };
  return trip;
}
