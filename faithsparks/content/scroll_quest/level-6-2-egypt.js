/* =====================================================================
 * LEVEL 6-2: THE NIGHT ROAD TO EGYPT  (Matthew 2:13-15)
 * ---------------------------------------------------------------------
 * Night in Bethlehem. An angel warned Joseph in a dream: take the young child and his mother and
 * go to Egypt. North (Joseph's house) to south (the road out of town).
 *   1. Pack for the journey: carry three bundles to the donkey by the door.
 *   2. Lead the donkey (Mary rides it, holding the child; Jesus is never shown) through the back
 *      lanes. King Herod's soldiers search with lanterns: keep out of their light. If one sees you,
 *      you simply slip back to the last safe corner (never caught). Out before dawn for a bonus.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const EGYPT = {
  HOUSE: [0, 28],
  DONKEY0: [4.5, 25.5],
  EXIT: [0, -31],
  CHECKS: [[2, 24], [0, 5], [0, -8], [0, -21]],   // safe corners (always 3.5+ from a patrol line)
  blocks: [],                  // houses (also block the soldiers' view): [minX, maxX, minZ, maxZ]
  bundles: [],
  soldiers: [],
  spotted: 0
};

function egyptBlocked(ax, az, bx, bz) {
  for (let k = 1; k < 8; k++) {
    const x = ax + (bx - ax) * k / 8, z = az + (bz - az) * k / 8;
    if (EGYPT.blocks.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3])) return true;
  }
  return false;
}

const LEVEL = {
  id: '6-2',
  bibleConnection: {"passage": "Matthew 2:13–23", "text": "God warned Joseph to flee with Mary and Jesus because Herod sought to kill the child. Herod’s cruel killing of Bethlehem’s boys is told in the story. The lantern patrols and escape route are just for our game."},
  world: 'World 6-3',
  title: 'The Night Road to Egypt',
  town: true,                 // houses get doors, windows, awnings (engine house kit)
  time: 'night',
  leafIcon: '⭐',
  reactive: false,                    // soldiers searching: nobody turns to look at you (stealth stays clear)
  leafColor: 0xfde68a,
  leafShape: 'round',
  spawn: [-2, 26],
  bounds: { minX: -21, maxX: 21, minZ: -34, maxZ: 34 },
  approach: ['stones', 'meadow:lion', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Quick and quiet! Carry the bundles to the donkey by the door.',

  intro: [
    { text: 'When he arose, he took the young child and his mother by night, and departed into Egypt:', ref: 'Matthew 2:14' },
    { text: 'The LORD shall preserve thy going out and thy coming in from this time forth, and even for evermore.', ref: 'Psalm 121:8' }
  ],

  introStory: [
    { art: '🎁', text: 'And when they were come into the house, they saw the young child with Mary his mother, and fell down, and worshipped him: and when they had opened their treasures, they presented unto him gifts; gold, and frankincense, and myrrh.', ref: 'Matthew 2:11' },
    { art: '💤', text: 'And when they were departed, behold, the angel of the Lord appeareth to Joseph in a dream, saying, Arise, and take the young child and his mother, and flee into Egypt, and be thou there until I bring thee word: for Herod will seek the young child to destroy him.', ref: 'Matthew 2:13' }
  ],

  tasks: [
    { id: 'pack', icon: '🎒', label: 'Pack the bundles onto the donkey', total: 3 },
    { id: 'road', icon: '🫏', label: 'Lead the donkey out of Bethlehem', total: 1, lockedUntil: 'pack' }
  ],

  memoryVerse: { text: 'The LORD shall preserve thy going out and thy coming in from this time forth, and even for evermore.', ref: 'Psalm 121:8' },

  ending: {
    verse: { text: 'And was there until the death of Herod: that it might be fulfilled which was spoken of the Lord by the prophet, saying, Out of Egypt have I called my son.', ref: 'Matthew 2:15' },
    message: 'Joseph obeyed God right away, and God kept His Son safe, just as He had promised.'
  },

  quiz: [
    { q: 'How did God warn Joseph?', ref: 'Matthew 2:13', options: ['An angel in a dream', 'A letter', 'A soldier told him'], answer: 0 },
    { q: 'When did Joseph leave?', ref: 'Matthew 2:14', options: ['Next week', 'By night, right away', 'After a big party'], answer: 1 },
    { q: 'Where did they go?', ref: 'Matthew 2:14', options: ['Rome', 'Egypt', 'Nineveh'], answer: 1 }
  ],

  music: {
    bpm: 76,
    notes: [64, 0, 67, 0, 71, 0, 69, 67, 66, 0, 62, 0, 64, 0, 0, 0,
            67, 0, 71, 72, 71, 0, 69, 67, 66, 0, 64, 0, 62, 64, 0, 0],
    bass: [40, 40, 45, 45, 42, 42, 40, 40]
  },

  onCallText() {                                                 // said once; after that they just come
    if (EGYPT.live)return '';
    if (EGYPT.saidCall) return '';
    EGYPT.saidCall = true;
    return 'The donkey follows you, with Mary and the little child.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.3) * Math.cos(z * 0.22) * 0.1;
    h += Math.max(0, Math.abs(x) - 18) * 1.2;
    const wd = Math.hypot(x + 14, z - 19);                              // the well
    if (wd < 1.2) h -= 2.5;
    return h;
  },

  groundColor(x, z) {
    if (z < -26) return 0x8a7b5e;
    return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0x8a8070 : 0x827868;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)

    // --- Bethlehem: houses make the lanes (they also hide you from the soldiers) ---
    const house = (x, z, w, d, h) => { api.box({ x, z, w, d, h, color: 0x9c8f78 }); EGYPT.blocks.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); };
    house(0, 31, 8, 4, 3.4);                                             // Joseph's house
    [[-10, 26, 5, 5, 3], [12, 26, 6, 5, 3.2], [-5, 16, 7, 4, 3], [7, 16, 6, 4, 3.4], [-13, 8, 6, 5, 3], [11, 6, 7, 4, 3],
     [-3, 2, 6, 4, 3.2], [-9, -6, 6, 5, 3], [8, -8, 6, 6, 3.2], [-2, -12, 5, 3, 3], [-12, -18, 6, 5, 3], [10, -20, 6, 5, 3],
     [-4, -24, 5, 3, 3]].forEach(([x, z, w, d, h]) => house(x, z, w, d, h));
    const lamp = new T.PointLight(0xffd59e, 1.0, 9, 2); lamp.position.set(0, 2.4, 27.5); api.add(lamp);
    EGYPT.live=!!window.SQJourney&&!LEVEL.excursion;

    if(EGYPT.live){
      // In the campaign the family leaves at once. The child stays in Mary's
      // arms throughout, even if another controller connects or goes away.
      const ring=EGYPT.ring=new T.Mesh(new T.RingGeometry(1.35,1.54,40),api.mat(0xffda72));
      ring.rotation.x=-Math.PI/2;ring.position.set(1,.14,26);api.add(ring);
      const shawl=EGYPT.shawl=new T.Group();
      for(let i=-1;i<=1;i++){
        const fold=new T.Mesh(new T.SphereGeometry(.23,12,8),api.mat(i?0xf5e5ce:0xdfbd87));
        fold.position.set(i*.18,.04*i,0);fold.scale.y=1.08;shawl.add(fold);
      }
      shawl.position.set(0,.96,.45);
      api.interact({x:1,z:26,r:2.45,priority:16,label:'Take Mary and Jesus out by night',
        use(){
          this.remove();ring.visible=false;api.task('pack');
          api.toast('The patrols are for our game. Jump the gold light or wait in shadow!',4900);
        }});
    }else{
      const joseph = person(0x7c5a3a, 0xe7e5e4, 1, { beard: true, belt: 0x6b4a2b }); joseph.position.set(2.2, 0, 27); api.add(joseph); EGYPT.joseph = joseph;

      // --- the donkey, with Mary riding and holding the child (only Mary is shown) ---
      const dk = new T.Group();
      const beast = api.animalMesh('donkey'); dk.add(beast);                    // a round donkey with walking legs
      const back = beast.userData.back || 1.08, up = back - 1.15 + 0.05;
      const mary = person(0x1d4ed8, 0xe0e7ff, 0.75); mary.position.set(0, 1.15 + up, -0.1); dk.add(mary);
      const shawl = new T.Mesh(new T.SphereGeometry(0.3, 10, 8), api.mat(0xe0e7ff)); shawl.scale.set(1, 0.7, 0.8); shawl.position.set(0, 1.85 + up, 0.2); dk.add(shawl);   // her shawl wrapped round the child
      const packs = new T.Group(); packs.visible = false; dk.add(packs); EGYPT.packs = packs;
      EGYPT.donkey = api.follower({ x: EGYPT.DONKEY0[0], z: EGYPT.DONKEY0[1], kind: 'donkey', mesh: dk,
        deliverTo: { x: EGYPT.EXIT[0], z: EGYPT.EXIT[1], r: 3 },
        parkAt: [EGYPT.EXIT[0], 0, EGYPT.EXIT[1] - 1.5],
        onDeliver(p) {
          api.task('road'); api.servant(p, 6, 'for keeping the little family safe!');
          if (EGYPT.cd && !EGYPT.cd.over) { EGYPT.cd.stop(); api.activePlayers().forEach((q) => api.servant(q, 4, 'out before dawn!')); }
        } });
      EGYPT.donkey.callable = () => (api.taskDone('pack') ? true : 'Mary waits on the donkey. Pack the bundles first.');
      EGYPT.donkey.state = 'parked';

      // --- bundles to pack ---
      [['food sack', 0xa16207, -3, 27], ['water skin', 0x7c2d12, -6, 22], ['gifts chest', 0xd4a017, 5, 21]].forEach(([name, col, x, z], k) => {
        const m = new T.Mesh(name === 'gifts chest' ? new T.BoxGeometry(0.7, 0.45, 0.5) : new T.SphereGeometry(0.35, 10, 8), api.mat(col));
        EGYPT.bundles.push(api.carryable({ x, z, mesh: m, name, to: 'the donkey',
          deliverTo: { x: EGYPT.DONKEY0[0], z: EGYPT.DONKEY0[1], r: 2.2 },
          onDeliver(p) {
            api.task('pack'); api.servant(p, 3);
            const b = new T.Mesh(new T.BoxGeometry(0.35, 0.35, 0.45), api.mat(col)); b.position.set(k === 1 ? 0.5 : -0.5, 1.1, -0.5 + k * 0.3); packs.add(b); packs.visible = true;
            if (api.taskDone('pack')) LEVEL._go(api);   // (the task board counts the others: no pop-up)
          } }));
      });

    }

    // --- Herod's soldiers with lanterns ---
    [[20, 12, 2.2], [11, 12, 2.6], [-1, 11, 2.0], [-15, 12, 2.4], [-27, 12, 2.2]].forEach(([z, amp, sp], i) => {
      const m = person(0x7f1d1d, 0x9ca3af); api.add(m);
      const lt = new T.PointLight(0xffb347, 0.9, 7, 2); lt.position.set(0.5, 1.6, 0.4); m.add(lt);
      const cone = new T.Mesh(new T.CircleGeometry(6, 18, -0.6, 1.2), new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }));
      cone.rotation.x = -Math.PI / 2; api.add(cone);
      EGYPT.soldiers.push({ m, cone, z, amp, sp, t: i * 2.1, x: 0, dir: 1 });
    });

    if(EGYPT.live)egyptReturn(api);
    // --- fragments ---
    // 1: down the old well (the Fisherman casts a net)
    api.stump(-14, 19, 0.9, 1.1);
    api.fragment({ x: -14, z: 19, y: -1.4, net: true });
    // 2: crumbling stones onto a rooftop
    [[16, 12, 1.2], [17.4, 9.6, 2.3], [16, 7.2, 3.3]].forEach(([x, z, t]) => api.crumble({ x, z, top: api.terrain(x, z) + t }));
    api.fragment({ x: 13, z: 6, y: 3 + 1.3 });
    // 3: a spring up onto the watchtower by the road out
    api.box({ x: 14, z: -28, w: 2.4, d: 2.4, h: 4.2, color: 0x8a7f6a });
    api.spring({ x: 14, z: -24.8 });
    api.fragment({ x: 14, z: -28, y: 4.2 + 1.3 });

    // --- Golden Scroll challenge course: along the west edge ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 2 - i * 2.9, x = -19.5 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 22], [-4, 20], [4, 11], [-7, 11], [2, 4], [4, -2], [-4, -2], [2, -16], [-6, -14], [4, -26], [17.4, 9.6, 3.1], [-16, 2]]);
    // (no challenge corner: the quiet night journey is the level)
  },

  onPlay(api){
    if(!EGYPT.live)return;
    const mary=api.storyPerson(0x335d9d,0xddeaff,1,{beard:false,skin:0xb5794e,register:false});
    mary.add(EGYPT.shawl);
    EGYPT.cast=api.storyCast([
      {name:'Joseph',robe:0x8e5b31,scarf:0xcbd4ba,look:{skin:0xa86b42}},
      {name:'Mary',model:mary}
    ],{allowSwap:true,companion(i,p){
      if(i!==1)return null;
      if(EGYPT.ring.visible)return [1.9,26.5];
      const {x,z}=p.pos;
      return egyptBlocked(x,z,x+.86,z+.59)?[x-.6,z]:[x+.86,z+.59];
    },pose:i=>i===1?{grip:[[-.34,.93,.5],[.34,.97,.5]],expression:'worry'}:{expression:'listen'}});
    LEVEL.finale.message='Jump onto a Bible page to finish together.';
  },
  playHint(){
    if(!EGYPT.cast)return '';
    if(EGYPT.stayed)return 'Turn left toward Galilee. Climb to Nazareth.';
    if(EGYPT.depart)return 'Cross the rocky path. Use Action at the shelter in Egypt.';
    return EGYPT.ring.visible?'Use Action by the house to leave.':'Slip behind guards. Jump the moving pools of light.';
  },
  fieldEvent(api,when,done){
    if(!EGYPT.live||when!=='road')return false;
    EGYPT.depart=done;
    api.checkpoint({x:0,z:-31,label:'Road to Egypt'});
    api.narrate('Joseph took the child and his mother by night and left for Egypt. Cross the rocky path to find shelter.','Matthew 2:14');
    return true;
  },
  _go(api) {
    api.story([
      { art: '🫏', text: 'When he arose, he took the young child and his mother by night, and departed into Egypt:', ref: 'Matthew 2:14' }
    ], () => { api.toast('🏮 Call the donkey and lead it through the back lanes. Keep out of the soldiers\' lantern light, and get out of town before the sun comes up!', 4500);
      EGYPT.donkey.state = 'idle';
      EGYPT.joseph.visible = false;
      EGYPT.cd = api.countdown({ seconds: 180, label: '🌅 Before dawn', onEnd: () => api.toast('The sun is rising. Keep going, quietly: God is watching over them.', 2600) });
    });
  },

  update(api, dt) {
    const ps = api.activePlayers();
    const seen = {};
    EGYPT.soldiers.forEach((s) => {
      s.t += dt;
      const x = Math.sin(s.t * s.sp / s.amp) * s.amp, v = Math.cos(s.t * s.sp / s.amp);
      s.x = x; s.dir = v >= 0 ? 1 : -1;
      s.m.position.set(x, api.terrain(x, s.z), s.z); s.m.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      s.cone.position.set(x, api.terrain(x, s.z) + 0.08, s.z); s.cone.rotation.z = s.dir > 0 ? 0 : Math.PI;
      if (!api.taskDone('pack') || api.taskDone('road')) return;          // they only matter on the way out
      ps.forEach((p) => {
        const dx = p.pos.x - x, dz = p.pos.z - s.z, d = Math.hypot(dx, dz);
        if (d > 6 || d < 0.01) return;
        if (Math.acos(Math.max(-1, Math.min(1, (dx * s.dir) / d))) > 0.6 || egyptBlocked(x, s.z, p.pos.x, p.pos.z)) return;
        seen[p.slot] = s;
      });
    });
    if(EGYPT.live){
      const unsafe=api.taskDone('pack')&&!api.taskDone('road');
      for(const beam of EGYPT.lights){
        beam.mesh.visible=unsafe;
        if(!unsafe)continue;
        const x=beam.x+Math.sin(api.time*beam.rate+beam.phase)*4.8;
        beam.mesh.position.x=x;
        for(const p of ps){
          if(!p.onGround||p.pos.y>.4||Math.abs(p.pos.z-beam.z)>1.13||Math.abs(p.pos.x-x)>3.58)continue;
          if(api.settings.gentle)seen[p.slot]=beam.guard;
          else {LEVEL._spotted(api,p);delete seen[p.slot];}
        }
      }
    }
    LEVEL._watch(api, ps, seen, dt);
    if(EGYPT.live&&api.taskDone('pack')&&!api.taskDone('road')&&
      ps.some(p=>Math.hypot(p.pos.x-EGYPT.EXIT[0],p.pos.z-EGYPT.EXIT[1])<3.4)){
      if(!EGYPT.spotted)api.teamDiscovery('bethlehem-night','Quiet as a shadow');
      api.task('road');
    }
  },

  // gentle: a soldier has to see you for most of a second (his cone turns orange: hide!) before you slip back
  _watch(api, ps, seen, dt) {
    EGYPT.soldiers.forEach((s) => { s.cone.material.color.setHex(0xffd27a); s.cone.material.opacity = 0.28; });
    ps.forEach((p) => {
      const s = seen[p.slot];
      if (!s) { p._seen = 0; return; }
      if (!p._seen && !EGYPT.toldLook) { EGYPT.toldLook = true; api.toast('👀 Careful! When a cone turns orange, he is looking your way: duck behind something!', 3000); }
      p._seen = (p._seen || 0) + dt;
      s.cone.material.color.setHex(0xf97316); s.cone.material.opacity = 0.45;
      if (p._seen > (api.settings.gentle ? 1.8 : 0.8)) { p._seen = 0; LEVEL._spotted(api, p); }   // gentler sneaking: more time to hide
    });
  },

  _spotted(api, p) {
    if(EGYPT.live){
      // Give a child time to get through the same sweep on the next try.
      if(p.shadowUntil>api.time)return;
      p.shadowUntil=api.time+1.65;
    }
    const back = EGYPT.CHECKS.filter((c) => c[1] > p.pos.z + 1).sort((a, b) => a[1] - b[1])[0] || EGYPT.CHECKS[0];
    p.pos.set(back[0], api.groundAt(back[0], back[1]), back[1]); p.vel.set(0, 0, 0); p.lastSafe.copy(p.pos);
    const d = EGYPT.donkey;
    if (d?.state === 'follow' && d.leader === p) { d.pos.set(back[0] - 1, api.groundAt(back[0], back[1]), back[1] + 1.6); d.mesh.position.copy(d.pos); }
    EGYPT.spotted++;
    api.sfx('bubble');
    if(EGYPT.live){api.toast('Back in shadow. Jump over gold or slip round the side.',2000);return;}
    api.toast('🏮 A soldier\'s lantern! You slipped back into the shadows. Wait for him to turn away.', 2600);
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if(EGYPT.live&&EGYPT.stayed)return [-8,4,-68];
    if(EGYPT.live&&EGYPT.depart)return [5,3,-48];
    if(EGYPT.live)return EGYPT.ring.visible?[1,1.5,26]:[EGYPT.EXIT[0],1.5,EGYPT.EXIT[1]];
    const held = ps.map((p) => p.holding).find((h) => h && h.deliverTo);
    if (held) return [held.deliverTo.x, 2, held.deliverTo.z];
    if (!api.taskDone('pack')) { const b = EGYPT.bundles.find((it) => !it.delivered && !it.holder); return b ? [b.x, b.y + 1, b.z] : null; }
    const d = EGYPT.donkey;
    if (d.state !== 'follow') return [d.pos.x, d.pos.y + 2.2, d.pos.z];
    return [EGYPT.EXIT[0], 1.5, EGYPT.EXIT[1]];
  },

  finale: {
    message: '🌄 Everyone gather on the road out of town.',
    beacon: [EGYPT.EXIT[0], 3, EGYPT.EXIT[1]],
    inZone(p) { return Math.hypot(p.pos.x - EGYPT.EXIT[0], p.pos.z - EGYPT.EXIT[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !EGYPT.done) {
        EGYPT.done = true;
        if(EGYPT.live){
          api.story([{art:'🏡',text:'And he came and dwelt in a city called Nazareth: that it might be fulfilled which was spoken by the prophets, He shall be called a Nazarene.',ref:'Matthew 2:23'}],()=>{EGYPT.endT=api.time;});
          return false;
        }
        api.story([
          { art: '🏜️', title: 'Safe in Egypt', text: 'Joseph, Mary and the little child travelled all the way to Egypt. God kept them safe there.' },
          { art: '📜', text: 'And was there until the death of Herod: that it might be fulfilled which was spoken of the Lord by the prophet, saying, Out of Egypt have I called my son.', ref: 'Matthew 2:15' },
          { art: '🏡', text: 'And he came and dwelt in a city called Nazareth: that it might be fulfilled which was spoken by the prophets, He shall be called a Nazarene.', ref: 'Matthew 2:23' },
          { art: '💛', text: 'For he shall give his angels charge over thee, to keep thee in all thy ways.', ref: 'Psalm 91:11' }
        ], () => { EGYPT.endT = api.time; });
      }
      return EGYPT.endT !== undefined && api.time - EGYPT.endT > 2;
    }
  }
};

// Follow the dream immediately at the house. The older standalone
// challenge keeps its platform course and packing route.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.approach=false;
  LEVEL.startMessage='Joseph, take Mary and Jesus out by night.';
  LEVEL.tasks[0]={...LEVEL.tasks[0],total:1,label:'Leave the house at night'};
  LEVEL.tasks[1]={...LEVEL.tasks[1],icon:'🏮',label:'Slip through the shadowed lanes'};
  LEVEL.spawn=[-1.6,26];
  LEVEL.bounds.minZ=-83;
  LEVEL.tasks.push({id:'stay',label:'Find shelter in Egypt',icon:'🏜️',total:1,lockedUntil:'road'},
    {id:'home',label:'Take the Galilee path to Nazareth',icon:'🏡',total:1,lockedUntil:'stay'});
  Object.assign(LEVEL.finale,{beacon:[-6,2,-76],inZone:p=>Math.hypot(p.pos.x+6,p.pos.z+76)<5});
}


// The landscape compresses years of travel. No pursuit or timer during the account of the children.
function egyptReturn(api){
  const D=EGYPT,T=THREE;
  // Sentries look across three choke points. The pavement itself shows
  // the exact footprint. A side alley, a gap in the sweep or one jump works.
  D.lights=[[.7,20,0,1.05,0],[1,-1,2,1.35,.94],[1.5,-15,3,1.57,1.36]].map(([x,z,n,rate,phase])=>{
    const mesh=new T.Group();mesh.position.set(x,.14,z);mesh.visible=false;api.add(mesh);
    const mat=new T.MeshBasicMaterial({color:0xffaf36,transparent:true,opacity:.42,depthWrite:false});
    const floor=new T.Mesh(new T.BoxGeometry(7.16,.025,2.26),mat);mesh.add(floor);
    const edge=new T.MeshBasicMaterial({color:0xffe88c});
    for(const side of [-1,1]){
      const line=new T.Mesh(new T.BoxGeometry(7.16,.04,.1),edge);
      line.position.set(0,.01,side*1.08);mesh.add(line);
    }
    for(let i=-1;i<=1;i++){
      const flash=new T.Mesh(new T.OctahedronGeometry(.26),edge);
      flash.position.set(i*2.25,.16,0);flash.scale.set(1.4,.34,1.9);mesh.add(flash);
    }
    return {mesh,x,z,guard:D.soldiers[n],rate,phase};
  });
  for(const [x,z,h] of [[1,8,1],[-.2,-6,1.2],[3,-19,1.2],[-1,-35,1],[1,-38,2],[4,-41,3],[6,-44,2],
    [5,-48,1],[2,-57,1],[-1,-60,2],[-4,-63,3],[-7,-66,3],[-8,-69,3]]){
    api.rockBox({x,z,y:-.15,w:3.5,d:3.5,h:h+.15,color:z< -54?0x988759:0xbb8558});
    api.leaves([[x,z,h]]);
  }
  for(const [x,z,w,h] of [[8,-50,4,4],[-10,-45,5,3],[10,-60,5,4],[-12,-70,4,5],[1,-69,4,4]]){
    api.box({x,z,w,d:4,h,color:0xe0b57f});
  }
  api.interact({x:5,z:-48,y:1,r:2,vRange:.85,priority:25,label:'Stay in Egypt',
    available:()=>!!D.depart&&!D.stayed,use(){
      this.remove();D.stayed=true;api.task('stay');
      api.story([{title:'Weeping in Bethlehem',text:'Herod was furious. He ordered the killing of the boys two years old and under in Bethlehem and the surrounding area. Their families mourned.',retelling:'Matthew 2:16–18'},
        {title:'After Herod died',text:'An angel told Joseph in a dream to return to Israel. Joseph feared Archelaus, who now ruled Judea. Warned in another dream, he went to Galilee.',retelling:'Matthew 2:19–22'}],()=>{
          api.checkpoint({x:4,z:-52,label:'On the way home'});
          api.toast('Take the left path. Climb to Nazareth.',3400);
        });
    }});
  api.interact({x:-8,z:-69,y:3,vRange:1,r:2,priority:25,label:'Make a home in Nazareth',
    available:()=>D.stayed&&!D.home,use(){
      D.home=true;this.remove();D.cast.end();D.cast=null;D.depart();api.task('home');
      api.narrate('The family settled in Nazareth, a town in Galilee.','Matthew 2:23');
    }});
}
