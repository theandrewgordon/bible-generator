/* =====================================================================
 * LEVEL 2-4: THE LORD WILL PROVIDE  (Genesis 22)
 * ---------------------------------------------------------------------
 * Mount Moriah: three switchback ramps climb from the foot (north, z 40) to the top (south).
 *   Terraces: foot (h 0), first terrace (h 3.5), second terrace (h 7), the top (h 10.5).
 *   Abraham and Isaac walk slowly up the path ahead of you (they wait for you). Quiet, no rush.
 * Tasks: gather 4 bundles along the path; help build the altar.
 * Told gently: God provides a ram in Isaac's place. Thread: Jesus is the Lamb God provided.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const MORIAH = {
  wood: [],
  H: [0, 3.5, 7, 10.5],
  BANDS: [[20, 12, 9, 13], [2, -6, -13, -9], [-16, -24, 9, 13]],   // [north z, south z, lane min x, lane max x]
  ALTAR: [0, -31],
  THICKET: [5.95, -34.5],
  PATH: [[2, 31], [11, 23], [11, 9], [-11, 4], [-11, -9], [11, -14], [11, -27], [-1.5, -29.5]],
  walkers: null,
  climbed: false,
  built: false
};

function moriahTier(z) {           // which terrace / band a z position is in
  const B = MORIAH.BANDS;
  if (z >= B[0][0]) return { lo: 0 };
  for (let k = 0; k < 3; k++) {
    if (z >= B[k][1]) return { band: k, lo: MORIAH.H[k], hi: MORIAH.H[k + 1], t: (B[k][0] - z) / (B[k][0] - B[k][1]) };
    if (k < 2 && z >= B[k + 1][0]) return { lo: MORIAH.H[k + 1] };
  }
  return { lo: MORIAH.H[3] };
}

const LEVEL = {
  id: '2-4',
  bibleConnection: {"passage": "Genesis 22:1–14", "text": "God tested Abraham, stopped him from killing Isaac, and provided a ram in Isaac’s place. Our wood and altar tasks explore the climb. The rescue is God’s provision, not a reward for completing the course."},
  world: 'World 2-2',            // shown as 2-2 (Genesis 22, before the well in 24); the id stays '2-4'
  title: 'The LORD Will Provide',
  time: 'day',
  artDirection:{checkpointSigns:false},
  playHint(){
    if(MORIAH.ascent?.hint)return MORIAH.ascent.hint;
    if(MORIAH.cast&&MORIAH.ram.visible)return MORIAH.search.open>.64?'Action · Look at the horns':'Find the rustling branches.';
    return MORIAH.hint;
  },
  leafIcon: '🌿',
  leafColor: 0x84cc16,
  spawn: [0, 36],
  bounds: { minX: -18, maxX: 18, minZ: -40, maxZ: 40 },
  approach: ['ledge', 'stones', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Walk over the bundles. Follow the striped banners uphill.',

  intro: [
    { text: 'And Abraham said, My son, God will provide himself a lamb for a burnt offering: so they went both of them together.', ref: 'Genesis 22:8' },
    { text: 'The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world.', ref: 'John 1:29' }
  ],

  introStory: [
    { art: '⛰️', title: 'A hard test', text: 'God tested Abraham, to show whether Abraham trusted Him completely, even with Isaac, the son God had promised.' },
    { art: '💔', text: 'And he said, Take now thy son, thine only son Isaac, whom thou lovest, and get thee into the land of Moriah; and offer him there for a burnt offering upon one of the mountains which I will tell thee of.', ref: 'Genesis 22:2' }
  ],

  tasks: [
    { id: 'wood', icon: '🪵', label: 'Gather wood on the way up', total: 4 },
    { id: 'altar', icon: '🪨', label: 'Help build the altar', total: 1, lockedUntil: 'wood' }
  ],

  memoryVerse: { text: 'The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world.', ref: 'John 1:29' },

  ending: {
    verse: { text: 'And Abraham called the name of that place Jehovah-jireh: as it is said to this day, In the mount of the LORD it shall be seen.', ref: 'Genesis 22:14' },
    message: 'God provided a ram in Isaac\'s place. He gave Jesus, the Lamb, in ours.'
  },

  quiz: [
    { q: 'What did Isaac ask his father on the way?', ref: 'Genesis 22:7', options: ['"Where is the lamb?"', '"Are we lost?"', '"Can we go home?"'], answer: 0 },
    { q: 'What did God provide instead of Isaac?', ref: 'Genesis 22:13', options: ['A dove', 'A ram caught in a thicket', 'A golden calf'], answer: 1 },
    { q: 'Who is the Lamb of God?', ref: 'John 1:29', options: ['Isaac', 'Abraham', 'Jesus'], answer: 2 }
  ],

  music: {
    bpm: 72,
    notes: [62, 0, 0, 65, 64, 0, 62, 0, 60, 0, 0, 62, 57, 0, 0, 0,
            62, 0, 0, 65, 67, 0, 69, 0, 67, 0, 65, 64, 62, 0, 0, 0],
    bass: [38, 38, 41, 41, 36, 36, 38, 38]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    const tr = moriahTier(z);
    let h = tr.lo;
    if (tr.band !== undefined) {
      const B = MORIAH.BANDS[tr.band];
      h = (x > B[2] && x < B[3]) ? tr.lo + (tr.hi - tr.lo) * tr.t : tr.hi;   // the ramp lane, or the cliff
    }
    return h + Math.sin(x * 0.5) * Math.cos(z * 0.4) * 0.12 + Math.max(0, Math.abs(x) - 15.5) * 1.5;
  },

  groundColor(x, z, h) {
    if(z>40&&LEVEL.track&&Math.abs(x-LEVEL.track(z))<2.6)return 0xb59a6d;
    const tr = moriahTier(z);
    if (tr.band !== undefined) { const B = MORIAH.BANDS[tr.band]; return (x > B[2] && x < B[3]) ? 0xb59a6d : 0x8a7f6e; }
    if (h > 9) return Math.hypot(x - MORIAH.ALTAR[0], z - MORIAH.ALTAR[1]) < 3.2 ? 0xa59c7a : 0x9c9a6a;   // the top, worn bare round the altar place
    if (Math.abs(z - 31 + (x - 2) * 0.9) < 1.3 && z > 20) return 0xa8946a;                                // the track from the foot to the first ramp
    for(const [low,,left,right] of MORIAH.BANDS){
      const middle=(left+right)/2;
      if(Math.abs(x)<=11.75&&Math.abs(z-(low+2.55+Math.abs(x-middle)*.14))<1.2)return 0xb29868;
    }
    return Math.sin(x * 1.3) * Math.cos(z * 1.1) > 0.4 ? 0x7d8c52 : 0x86955a;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE, H = MORIAH.H;
    const person = (robe, scarf, s, o) => api.storyPerson(robe, scarf, s, o);   // jointed story people (engine)
    const woodMesh = (big) => {
      const g = new T.Group();
      for (let i = 0; i < (big ? 5 : 3); i++) { const l = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 1.1, 6), api.mat(0x8b5e34)); l.rotation.z = Math.PI / 2; l.position.set(0, (i % 2) * 0.16, (i - 1) * 0.18); g.add(l); }
      const rope = new T.Mesh(new T.BoxGeometry(0.08, 0.4, 0.6), api.mat(0xd6b98c)); g.add(rope);
      return g;
    };

    // --- the cliffs between terraces: stone walls, open only at the ramp lanes ---
    MORIAH.cliffs = [];
    MORIAH.BANDS.forEach(([zn, zs, l0, l1], k) => {
      const lo = H[k] - 0.5, top = H[k + 1] + 0.3, hgt = top - lo;
      MORIAH.cliffs.push(api.box({ x: (-18 + l0) / 2, z: zn - 0.3, w: l0 + 18, d: 0.6, h: hgt, y: lo, color: 0x9a8f80 }));
      MORIAH.cliffs.push(api.box({ x: (18 + l1) / 2, z: zn - 0.3, w: 18 - l1, d: 0.6, h: hgt, y: lo, color: 0x9a8f80 }));
      MORIAH.cliffs.push(api.box({ x: l0 - 0.3, z: (zn + zs) / 2, w: 0.6, d: zn - zs, h: hgt, y: lo, color: 0x9a8f80 }));
      MORIAH.cliffs.push(api.box({ x: l1 + 0.3, z: (zn + zs) / 2, w: 0.6, d: zn - zs, h: hgt, y: lo, color: 0x9a8f80 }));
    });
    [[-13, 36], [14, 30], [-15, 8], [15, 4], [-15.5, -14], [6, -20], [-15, -37], [14, -34]].forEach(([x, z]) => api.tree(x, z, 0.9, 0x557a32));
    [[-4, 26], [6, 16], [-6, 6], [4, -2], [-2, -12], [-8, -14]].forEach(([x, z]) => api.rock(x, z, 0.5));

    // --- Abraham and Isaac (they walk ahead and wait for you) ---
    const abraham = person(0x7c2d12, 0xf5f5f4, 1, { age: 'elder', beard: true });
    const isaac = person(0x1d4ed8, 0xfde68a, 0.75);
    const iw = woodMesh(false); iw.position.set(0, 0.95, -0.42); iw.scale.setScalar(0.8); isaac.userData.storyActor.body.add(iw);   // "laid it upon Isaac his son" (Genesis 22:6)
    isaac.userData.firewood=iw;
    api.add(abraham); api.add(isaac);
    MORIAH.walkers = { abraham, isaac, i: 0, x: MORIAH.PATH[0][0], z: MORIAH.PATH[0][1] };

    // --- bundles of wood along the way up: gather each as you pass (one climb, not four trips) ---
    if(window.SQJourney&&!LEVEL.excursion)MORIAH.ascent=moriahSaddle(api,woodMesh);
    else [[-6, 29], [11, 16], [-11, -2], [11, -20]].forEach(([x, z]) => {
      MORIAH.wood.push(api.gatherable({
        x, z, mesh: woodMesh(false), task: 'wood',
        onGet(p) {
          api.servant(p, 5, 'for gathering wood!');
          MORIAH.pile.children[Math.min(3, api.taskCount('wood') - 1)].visible = true;   // the pile on top grows
        }
      }));
    });

    // --- the top: wood pile, altar, the thicket ---
    const [ax, az] = MORIAH.ALTAR;
    const pile = new T.Group();
    for (let i = 0; i < 4; i++) { const w = woodMesh(false); w.position.set(-1.6 + (i % 2) * 0.6, 0.15 + Math.floor(i / 2) * 0.3, 1.4); w.visible = false; pile.add(w); }
    pile.position.set(ax, H[3], az); api.add(pile); MORIAH.pile = pile;
    const altar = new T.Group();
    // a rough altar of field stones, with the wood laid in order on top (Genesis 22:9)
    for (let i = 0; i < 14; i++) { const row = i < 6 ? 0 : i < 11 ? 1 : 2, n = [6, 5, 3][row], k = i - [0, 6, 11][row]; const st = new T.Mesh(new T.DodecahedronGeometry(0.34, 0), api.texMat([0x9c9584, 0x8f8878, 0xa8a090][i % 3], 'stone')); st.scale.set(1.2, 0.75, 1); st.position.set((k - (n - 1) / 2) * 0.55, 0.22 + row * 0.38, (i % 2) * 0.18 - 0.09); st.rotation.set(i, i * 1.7, 0); altar.add(st); }
    for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.09, 0.1, 1.5, 6), api.texMat(0x8b5e34, 'bark')); l.rotation.z = Math.PI / 2; l.rotation.y = (i % 2) * 0.25; l.position.set(0, 1.2 + (i > 2 ? 0.17 : 0), (i % 3 - 1) * 0.22); altar.add(l); }
    altar.position.set(ax, H[3], az - 1); altar.visible = false; api.add(altar); MORIAH.altar = altar;
    MORIAH.altarZone = api.zone({
      x: ax, z: az, r: 2, time: 3,
      ...(MORIAH.ascent?{action:'Help set the wood in order',working:'Laying the wood'}:{}), color: 0xfacc15, hidden: true,
      onDone(helpers) {
        MORIAH.built = true; altar.visible = true;pile.visible=false;
        if(!MORIAH.cast)api.task('altar');
        api.sfx('build');
        helpers.forEach((p) => api.servant(p, 4, 'for helping build the altar!'));
        LEVEL._provide(api);
      }
    });
    // Follow the small undulations at the summit so the entire gold
    // circle remains visible from the side camera.
    for(const mesh of [MORIAH.altarZone.ring,MORIAH.altarZone.fill]){
      const a=mesh.geometry.attributes.position;
      for(let i=0;i<a.count;i++)a.setZ(i,api.terrain(ax+a.getX(i),az-a.getY(i))-MORIAH.altarZone.y);
      a.needsUpdate=true;mesh.geometry.computeBoundingSphere();
    }
    const thicket = new T.Group();
    // a tangled thicket: dark leafy clumps and bare thorny branches
    for (let i = 0; i < 7; i++) { const b = new T.Mesh(new T.SphereGeometry(0.62 + (i % 3) * 0.12, 9, 7), api.mat([0x3f6212, 0x365314, 0x4d6b1f][i % 3])); b.scale.y = 0.75; b.position.set(Math.cos(i * 0.9) * 1.0, 0.45 + (i % 2) * 0.35, Math.sin(i * 0.9) * 0.65); thicket.add(b); }
    for (let i = 0; i < 9; i++) { const tw = new T.Mesh(new T.CylinderGeometry(0.025, 0.04, 1.3, 4), api.texMat(0x5b4630, 'bark')); tw.position.set(Math.cos(i * 1.7) * 0.9, 0.9 + (i % 3) * 0.2, Math.sin(i * 1.7) * 0.7); tw.rotation.set(Math.sin(i) * 0.9, i, Math.cos(i * 2) * 0.9); thicket.add(tw); }
    thicket.position.set(MORIAH.THICKET[0], H[3], MORIAH.THICKET[1]); api.add(thicket);
    // the ram: a woolly sheep with curled horns, caught in the thicket by his horns (Genesis 22:13)
    const ram = api.animalMesh('sheep'); ram.scale.setScalar(1.38);
    const head=ram.getObjectByName('head');
    // A tapered curl on each side of the actual skull. The tip turns
    // forward alongside the cheek rather than joining into a full circle.
    for(const side of [-1,1]){
      const points=[];
      for(let k=0;k<=18;k++){
        const t=k/18,a=t*Math.PI*1.65,r=.32-.165*t;
        points.push(new T.Vector3(side*(.17+.22*Math.sin(t*Math.PI*.65)),.025+r*Math.cos(a),-.04-r*Math.sin(a)));
      }
      const curve=new T.CatmullRomCurve3(points);
      const geo=new T.TubeGeometry(curve,36,.1,8,false),pos=geo.attributes.position;
      for(let k=0;k<=36;k++){
        const t=k/36,mid=curve.getPointAt(t);
        for(let j=0;j<9;j++){
          const n=k*9+j;
          const v=new T.Vector3().fromBufferAttribute(pos,n);
          v.sub(mid).multiplyScalar((1-.82*t)*(k%3===0?1.09:1)).add(mid);
          pos.setXYZ(n,v.x,v.y,v.z);
        }
      }
      geo.computeVertexNormals();
      const horn=new T.Mesh(geo,api.texMat(0xedbf78,'bark'));
      horn.name='curled-horn';head.add(horn);
    }
    [[0.4, 1.05, 0.55, 0.8], [-0.35, 1.0, 0.6, -0.7]].forEach(([x, y, z, r]) => { const tw = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 1.0, 4), api.texMat(0x5b4630, 'bark')); tw.position.set(x, y, z); tw.rotation.set(0.3, 0, r); ram.add(tw); });   // branches round his horns
    ram.position.set(MORIAH.THICKET[0] - 0.4, H[3], MORIAH.THICKET[1] + 1.2); ram.rotation.y = -1.23; ram.visible = false; api.add(ram); MORIAH.ram = ram;

    if(window.SQJourney&&!LEVEL.excursion){
      MORIAH.search=thornCover(api,ram);
      api.interact({x:ram.position.x,z:ram.position.z,r:2.35,priority:14,
        label:'Look at the ram’s horns',available:()=>ram.visible&&!MORIAH.spotted&&!!MORIAH.cast,
        use(p){
          MORIAH.spotted=true;
          MORIAH.spotter=p.slot;
          api.task('altar');
        }});
    }

    // --- fragment 1: a rock pillar at the foot (only the Scribe jumps that high) ---
    api.box({ x: -14, z: 28.6, w: 1.8, d: 1.8, h: 0.8 - api.terrain(-14, 28.6) + 0.2, y: api.terrain(-14, 28.6) - 0.2, color: 0x8a8f98 });
    api.box({ x: -14, z: 26.2, w: 1.8, d: 1.8, h: 3.8 + 0.2 - api.terrain(-14, 26.2), y: api.terrain(-14, 26.2) - 0.2, color: 0x8a8f98 });
    api.fragment({ x: -14, z: 26.2, y: 3.8 + 1.3 });

    // --- fragment 2: crumbling ledges on the first terrace ---
    [[-14, 10, 1.0], [-12.2, 8, 1.8], [-14, 6, 2.6]].forEach(([x, z, r]) => api.crumble({ x, z, top: H[1] + r }));
    api.box({ x: -14, z: 3.8, w: 2, d: 1.6, h: 3.4, y: H[1], color: 0x8a8f98 });
    api.fragment({ x: -14, z: 3.8, y: H[1] + 3.4 + 1.3 });

    // --- fragment 3: a spring to a high rock on the second terrace ---
    const sp = api.spring({ x: -12, z: -9 });
    api.box({ x: -12, z: -11.6, w: 2.4, d: 2.4, h: 0.4, y: sp.platform.top + 4.2 - 0.4, color: 0x8a8f98 });
    api.fragment({ x: -12, z: -11.6, y: sp.platform.top + 4.2 + 1.3 });

    // --- Golden Scroll challenge course: from the foot up toward the first cliff ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 36 - i * 2.9, x = -9 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 30], [11, 18], [11, 14], [0, 8], [-11, -2], [-11, -4], [0, -10], [11, -20], [11, -22], [-6, -28], [6, -27],
      [-14, 10, H[1] + 1.9], [-12, -11.6, sp.platform.top + 5.1], [-14, 28.6, 1.7]]);
    // camera: from the side on the ramps between the terraces, so the climb reads clearly
    api.camZone({ minX: 7, maxX: 15, minZ: 11, maxZ: 21, yaw: 0.8, height: 10, back: 12, focus: [11, H[1], 11], pull: 0.4 });
    api.camZone({ minX: -15, maxX: -7, minZ: -7, maxZ: 3, yaw: -0.8, height: 10, back: 12, focus: [-11, H[2], -7], pull: 0.4 });
    api.camZone({ minX: 7, maxX: 15, minZ: -25, maxZ: -15, yaw: 0.8, height: 10, back: 12, focus: [11, H[3], -26], pull: 0.4 });
    MORIAH.summit=api.camZone({minX:-8,maxX:8,minZ:-39,maxZ:-27,yaw:-.28,
      height:8,back:13,focus:[1,11,-32],pull:.38});
    LEVEL._dress(api);
    MORIAH.highestPass=-1;MORIAH.hint='';
    moriahTrail(api);
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  _dress(api) {
    const T = api.THREE, g = new T.Group(), H = MORIAH.H;
    const M = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
    MORIAH.cliffs.forEach((c) => { c.mesh.material = api.texMat(0x9a8f80, 'stone'); });
    // loose stones along the outer edge of each ramp lane, so the way up reads at a glance
    MORIAH.BANDS.forEach(([zn, zs, l0, l1], k) => { for (let z = zn - 1; z > zs + 0.5; z -= 1.6) [l0 + 0.55, l1 - 0.55].forEach((x, j) => { const t = (zn - z) / (zn - zs), y = H[k] + (H[k + 1] - H[k]) * t; const st = M(new T.DodecahedronGeometry(0.2 + ((z * 7 + j) % 3) * 0.04, 0), api.texMat(0xa39a88, 'stone'), x, y + 0.1, z); st.scale.y = 0.6; }); });
    // the land of Moriah: far hills all round
    [[-40, 14, 44, 40, 5], [40, -4, 46, 44, 6], [-36, -58, 60, 34, 7], [34, -60, 52, 36, 6], [0, -78, 80, 36, 8]].forEach(([x, z, w, d, h], i) => { const m = api.rockMass({ x, z, w, d, h, color: [0x7f845a, 0x8a8660, 0x77805a][i % 3], seed: i * 1.7 }); m.position.y = -2.5; });   // low rolling hills, not peaks
    // the place at the top: a few rocks and one gnarled tree beside the altar place
    [[-3.6, -33.2], [3.2, -28.4], [-4.2, -28.6]].forEach(([x, z], i) => { const r = M(new T.DodecahedronGeometry(0.45 + i * 0.1, 0), api.texMat(0x9c9584, 'stone'), x, H[3] + 0.2, z); r.scale.y = 0.6; });
    api.scenery(g);
    const tree = api.model('CommonTree_5', 4.2); if (tree) { const t = new T.Group(); t.position.set(-6.2, H[3], -35.4); t.add(tree); api.add(t); api.fadeScenery(t, 2.4); }
    // Abraham carries the fire (a little pot of coals, 22:6)
    const a = MORIAH.walkers.abraham.userData.storyActor, pot = new T.Group();
    pot.add(new T.Mesh(new T.CylinderGeometry(0.12, 0.09, 0.16, 10), api.texMat(0x8a4a2a, 'clay')));
    const coal = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: 0xff8a3a })); coal.position.y = 0.08; pot.add(coal);
    pot.position.set(0, -0.12, 0.08); a.hands[1].add(pot);
    // the two young men wait at the foot with the donkey (22:3, 22:5); one is happy to talk (optional; just for our game)
    const donkey = api.animalMesh('donkey'); donkey.position.set(6.4, api.terrain(6.4, 37.6), 37.6); donkey.rotation.y = -2.2; api.add(donkey); MORIAH.donkey = donkey;
    MORIAH.servants = [[4.8, 36.4, 0x6b5a3a], [7.4, 35.6, 0x4f5f6b]].map(([x, z, robe], i) => { const m = api.storyPerson(robe, 0xe6d8b6, 1, { beard: i === 0 }); m.position.set(x, api.terrain(x, z), z); m.rotation.y = Math.PI - 0.4; api.add(m); return m; });
    MORIAH.servantTalk = api.conversation({
      available:()=>!MORIAH.ascent||MORIAH.donkey.position.z<40,
      person: MORIAH.servants[0], speaker: 'Abraham\'s young man', label: 'Talk with the young man',
      clue(api) {
        if(MORIAH.ascent&&!api.taskDone('wood'))return {text:'The donkey stays with us. Take the wood, then jump up the striped passes.',at:LEVEL.objective(api)};
        if (!api.taskDone('wood')) return {text:'We wait with the donkey. Find the wood by the striped paths. A rope opens below each climb.',at:LEVEL.objective(api)};
        if (!api.taskDone('altar')) return { text: 'The wood is at the top now. Abraham is building the altar.', at: [MORIAH.ALTAR[0], MORIAH.H[3] + 1.5, MORIAH.ALTAR[1]] };
        return { text: 'They are coming back down together!' };
      }
    });
  },

  _poses(api, dt, moved) {
    const W = MORIAH.walkers, t = api.time, walking = moved > 0.4, provided = MORIAH.ram && MORIAH.ram.visible;
    [W.abraham, W.isaac].forEach((m, i) => {
      api.posePerson(m, { dt, stride: walking ? 0.8 : 0, expression: provided ? 'wonder' : i ? 'listen' : 'calm', headPitch: provided ? -0.25 : 0 });
      if (i === 1 && m.userData.firewood.visible) { const a = m.userData.storyActor; a.arms.forEach((arm) => { arm.rotation.x = -2.6; arm.rotation.z *= 0.3; }); }   // both hands up, steadying the wood on his back
    });
    if (provided && MORIAH.endT === undefined) { const a = W.abraham.userData.storyActor; a.arms[0].rotation.x = -2.2; }   // Abraham lifts a hand to the LORD
    (MORIAH.servants || []).forEach((m) => api.posePerson(m, { dt, expression: 'calm' }));
  },

  // God provides: told gently on story cards
  _provide(api) {
    api.music(false);
    const pages=[
      { art: '✋', bridge:{title:'God stopped Abraham',passage:'Genesis 22:9–11',
        text:'Abraham bound Isaac and laid him on the altar. He took the knife to kill his son. The angel of the LORD called to him from heaven.'},
        text: 'And he said, Lay not thine hand upon the lad, neither do thou any thing unto him: for now I know that thou fearest God, seeing thou hast not withheld thy son, thine only son from me.', ref: 'Genesis 22:12' },
      { art: '🐏', text: 'And Abraham lifted up his eyes, and looked, and behold behind him a ram caught in a thicket by his horns: and Abraham went and took the ram, and offered him up for a burnt offering in the stead of his son.', ref: 'Genesis 22:13' }
    ];
    // The angel stops Abraham before the family can explore the thicket.
    api.story(MORIAH.cast?pages.slice(0,1):pages, () => {
      MORIAH.ram.visible=true;
      if(MORIAH.ascent)MORIAH.ascent.hint='';
      if(MORIAH.cast){
        api.sfx('bleat');
        api.toast('Abraham looked up. What’s moving behind the leaves?',3200);
      }
      if(!SQ.state.gentleMotion)Object.assign(MORIAH.summit,{height:4.4,back:10.5,yaw:-.18,focus:[1.7,10.85,-32],pull:.68});
      api.music(true);
    });
  },

  onPlay(api){
    if(!window.SQJourney||LEVEL.excursion)return;
    const w=MORIAH.walkers;
    MORIAH.cast=api.storyCast([{name:'Isaac',model:w.isaac},{name:'Abraham',model:w.abraham}],{
      allowSwap:true,companion:(i,p)=>i===1?[p.pos.x+1.15,p.pos.z+.8]:null
    });
  },
  fieldEvent(api,when,done){
    if(when!=='altar'||!MORIAH.ascent)return false;
    api.narrate('Abraham offered the ram instead of Isaac. He called the place “The LORD Will Provide.”','Genesis 22:13–14');
    done?.();return true;
  },
  afterEpisode(){
    MORIAH.cast?.end();MORIAH.cast=null;
    MORIAH.ram.visible=false;
  },
  update(api, dt) {
    if(MORIAH.cast&&MORIAH.ram.visible)MORIAH.search.update(api.activePlayers(),dt);
    // Abraham and Isaac walk slowly up the path, waiting when nobody is near
    const W = MORIAH.walkers, P = MORIAH.PATH;
    const ps=api.activePlayers();
    moriahPasses(api,ps);
    MORIAH.ascent?.update(ps,dt);
    if(!MORIAH.cast&&!MORIAH.spotted){
      P.forEach(([px, pz], k) => { if (k > (MORIAH.reached || 0) && api.near(px, pz, 4).length) MORIAH.reached = k; });   // how far up anyone has walked
      if (W.i < P.length - 1) {
        const ahead = (MORIAH.reached || 0) > W.i;
        if (ahead || api.near(W.x, W.z, 11).length > 0) {
          const [tx, tz] = P[W.i + 1], dx = tx - W.x, dz = tz - W.z, d = Math.hypot(dx, dz);
          // Catch up along the path when the family runs ahead. Stay at
          // walking pace for a child exploring alongside the two travellers.
          const lead=(MORIAH.reached||0)-W.i;
          const sp=(lead>=2?12:lead===1?8:2.4)*dt;
          if (d <= sp) { W.x = tx; W.z = tz; W.i++; } else { W.x += dx / d * sp; W.z += dz / d * sp; }
          W.face = Math.atan2(dx, dz);
        }
      }
      const fx = Math.sin(W.face ?? Math.PI), fz = Math.cos(W.face ?? Math.PI);
      const moved = W.lastX === undefined ? 0 : Math.hypot(W.x - W.lastX, W.z - W.lastZ) / Math.max(dt, 1e-3); W.lastX = W.x; W.lastZ = W.z;
      const top=W.i>=P.length-2;
      const settle=top?Math.min(1,Math.max(0,(6-W.x)/7.5)):0;
      const bx=W.x-settle, bz=W.z-2.7*settle;
      W.abraham.position.set(bx,api.terrain(bx,bz),bz);
      W.abraham.rotation.y=(W.face||0)*(1-settle)+settle*(MORIAH.ram.visible?1.7:.9);
      const ix = W.x - fx * 1.2 + fz * 0.6, iz = W.z - fz * 1.2 - fx * 0.6;
      const sx=ix+(2.35-ix)*settle,sz=iz+(-32.05-iz)*settle;
      W.isaac.position.set(sx,api.terrain(sx,sz),sz);
      W.isaac.rotation.y=(W.face||0)*(1-settle)+settle*(MORIAH.ram.visible?2.12:-.9);
      LEVEL._poses(api, dt, moved);
    }
    // Set each course of stones in place as the shared ring fills.
    const m=MORIAH,z=m.altarZone;
    if(z.progress>0){
      m.altar.visible=true;
      m.altar.children.forEach((stone,i)=>{stone.visible=z.done||i<Math.floor(z.progress*19);});
      if(z.progress>.74)m.pile.visible=false;
      W.isaac.userData.firewood.visible=false;
    }
    // on the first terrace: Isaac's question
    if (!MORIAH.ascent&&!MORIAH.climbed && api.activePlayers().some((p) => p.pos.y > MORIAH.H[1] - 0.3 && p.pos.z < 12)) {
      MORIAH.climbed = true;
      if(MORIAH.cast&&api.storyPart('ascent',()=>{}))return;
      api.story([
        { art: '❓', text: 'And Isaac spake unto Abraham his father, and said, My father: and he said, Here am I, my son. And he said, Behold the fire and the wood: but where is the lamb for a burnt offering?', ref: 'Genesis 22:7' },
        { art: '🐑', text: 'And Abraham said, My son, God will provide himself a lamb for a burnt offering: so they went both of them together.', ref: 'Genesis 22:8' }
      ]);
    }
    if (!MORIAH.zoneShown && api.taskDone('wood')) {
      MORIAH.zoneShown = true; MORIAH.altarZone.show(true);
      api.toast(MORIAH.ascent?'Use Action at the altar to arrange the wood.':'Stand in the gold ring at the top.', 2600);
    }
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if(MORIAH.cast&&MORIAH.ram.visible)return MORIAH.search.time>7?[MORIAH.ram.position.x,MORIAH.H[3]+1.5,MORIAH.ram.position.z]:null;
    if(!api.taskDone('altar'))return moriahGoal(api,ps[0]);
    return null;
  },

  finale: {
    message: '🐏 Everyone gather at the altar on the mountain top.',
    beacon: [0, 13, -31],
    inZone(p) { return Math.hypot(p.pos.x - MORIAH.ALTAR[0], p.pos.z - MORIAH.ALTAR[1]) < 6; },
    onUpdate(api, t) {
      api.finishCaption(false,false);
      if (t > 1.5 && !MORIAH.told) {
        MORIAH.told = true;
        api.story([
          { art: '✝️', title: 'The Lamb God provided', text: 'Jehovah-jireh means "the LORD will provide." God provided a ram in Isaac\'s place. Many years later God gave His own Son: Jesus is the Lamb who took our place, for our sin.' },
          ...(api.shownRef('John 1:29') ? [] : [{ art: '🐑', text: 'The next day John seeth Jesus coming unto him, and saith, Behold the Lamb of God, which taketh away the sin of the world.', ref: 'John 1:29' }])
        ], () => { MORIAH.endT = api.time; });
      }
      return MORIAH.endT !== undefined && api.time - MORIAH.endT > 2;
    }
  }
};

// Each section is a return route, unlocked by walking up the original
// switchback and finding its bundle. The family never needs to use a rope.
function moriahTrail(api){
  const T=api.THREE,m=MORIAH,g=new T.Group();
  const ivory=api.mat(0xffedb7),teal=api.mat(0x136963),gold=api.mat(0xf1b953);
  const dark=api.texMat(0x806046,'wood'),stone=api.texMat(0xb6a584,'stone');
  const cube=new T.BoxGeometry(1,1,1);
  function bar(group,x,y,z,w,h,d,mat){
    const a=new T.Mesh(cube,mat);a.position.set(x,y,z);a.scale.set(w,h,d);group.add(a);return a;
  }
  function arrow(x,z,dx,dz){
    const a=new T.Group();
    a.position.set(x,api.terrain(x,z)+.092,z);a.rotation.y=Math.atan2(dx,dz);
    for(const side of [-1,1]){
      bar(a,side*.32,0,0,.98,.05,.38,teal).rotation.y=side*.59;
      bar(a,side*.32,.04,0,.86,.034,.19,ivory).rotation.y=side*.59;
    }
    g.add(a);
  }
  // Each sibling keeps a separate visible length of rope in flight.
  // The shared anchor still owns movement, landing and cancellation.
  m.lines=Array.from({length:4},()=>{
    const line=new T.Mesh(new T.CylinderGeometry(.042,.042,1,6),api.mat(0xffd67a));
    line.visible=false;api.add(line);return line;
  });
  m.passes=m.BANDS.map(([low,high,left,right],i)=>{
    const x=(left+right)/2,side=Math.sign(x),color=[0x19736e,0x405992,0x97412a][i];
    const cloth=api.texMat(color,'cloth');
    // Waymarks use both a colour and a count of broad ivory stripes.
    for(const edge of [left-.3,right+.3]){
      const y=m.H[i],z=low+.14;
      bar(g,edge,y+2,z,.23,4.18,.23,dark);
      bar(g,edge,y+4.1,z,.36,.17,.36,gold);
      bar(g,edge,y+2.65,z+.15,.8,1.9,.09,cloth);
      for(let k=0;k<=i;k++)bar(g,edge,y+2.58+(k-i/2)*.36,z+.21,.81,.15,.05,ivory);
    }
    for(let j=0;j<4;j++){
      const z=low-1.25-j*1.65;
      for(const edge of [x-1.34,x+1.34]){
        const a=bar(g,edge,api.terrain(edge,z)+.04,z,.19,.07,1.35,ivory);
        a.rotation.x=Math.atan(3.5/8);
      }
    }
    // Inset blocks break up the long cliff face. They have no collision.
    for(let j=-16;j<=16;j+=4){
      if(j>left-1.8&&j<right+1.8)continue;
      bar(g,j,m.H[i]+1.85,low+.03,.46,3.65,.23,stone);
      bar(g,j,m.H[i]+3.64,low+.06,.75,.26,.32,stone);
    }
    for(const tx of [-6,-2,2,6])arrow(tx,low+2.55+Math.abs(tx-x)*.14,side,-.14);
    arrow(x,low+1.35,0,-1);
    arrow(x-side*1.75,high-1.55,-side,-.38);
    const pennant=new T.Group();
    pennant.position.set(x+side*1.7,api.terrain(x+side*1.7,high-1.1),high-1.1);
    bar(pennant,0,1,0,.12,2,.12,dark);
    bar(pennant,.5,1.65,0,1,.65,.09,cloth);
    for(let j=0;j<=i;j++)bar(pennant,.48+(j-i/2)*.25,1.65,.06,.12,.58,.05,ivory);
    api.add(pennant);
    const medallion=bar(pennant,0,2.22,0,.34,.34,.21,gold);
    medallion.rotation.z=Math.PI/4;medallion.visible=false;
    return {i,x,low,high,medallion,rope:null};
  });
  api.scenery(g);
}

function moriahOpenPass(api,pass){
  const T=api.THREE,z=pass.low;
  const start=[0,api.terrain(0,z+4.5),z+4.5];
  const end=[0,api.terrain(0,z-3.9),z-3.9];
  const a=api.ropeAnchor({from:start,to:end,fixedRope:true,arc:3.85,duration:1.17,label:'Swing up to the next terrace'});
  pass.rope=a;pass.medallion.visible=true;
  const hook=new T.Vector3(start[0],start[1]+1.5,start[2]+.85);
  const cord=new T.Mesh(new T.CylinderGeometry(.044,.05,a.pivot.distanceTo(hook),7),api.texMat(0xc89047,'weave'));
  cord.position.copy(hook).lerp(a.pivot,.5);
  cord.quaternion.setFromUnitVectors(cord.up,a.pivot.clone().sub(hook).normalize());
  api.add(cord);pass.cord=cord;
  const mat=new T.Mesh(new T.CylinderGeometry(1.35,1.4,.13,24),api.texMat(0x146b68,'weave'));
  mat.position.set(...start);api.add(mat);
  const edge=new T.Mesh(new T.TorusGeometry(1.22,.052,6,32),api.mat(0xffd575));
  edge.rotation.x=Math.PI/2;edge.position.y=.09;mat.add(edge);
  api.bell(pass.i+1);
}

function moriahPasses(api,ps){
  const m=MORIAH;
  let hint='';
  for(const line of m.lines)line.visible=false;
  for(const p of ps){
    const a=p.ropeSwing?.anchor;
    if(!a?.o.fixedRope)continue;
    const line=m.lines[p.slot],hand=p.pos.clone();hand.y+=1.55;
    line.visible=true;line.position.copy(a.pivot).lerp(hand,.5);
    line.scale.y=hand.distanceTo(a.pivot);
    line.quaternion.setFromUnitVectors(line.up,a.pivot.clone().sub(hand).normalize());
  }
  for(const pass of m.passes){
    const {i,low,high,x}=pass;
    if(!pass.rope&&m.wood[i+1].got&&ps.some(p=>p.onGround&&!p.carriedBy&&
      p.pos.z<=high&&p.pos.y>m.H[i+1]-.35)){
      moriahOpenPass(api,pass);
      // Only advance once. A returning player cannot farm hearts by
      // crossing a flag repeatedly or move a summit checkpoint downhill.
      if(i>m.highestPass&&!m.built){
        m.highestPass=i;
        api.checkpoint({x,z:high-1.1,label:'Mountain path '+(i+1)});
      }
    }
    if(pass.rope){
      pass.cord.visible=!ps.some(p=>p.ropeSwing?.anchor===pass.rope);
      if(ps.some(p=>p.pos.z>=low&&p.pos.z<low+9&&Math.abs(p.pos.x)<5.5))hint='Teal mat · Swing back up';
    }else if(!hint&&ps.some(p=>p.pos.z>low&&p.pos.z<low+10)){
      hint='Path '+(i+1)+' · Look for '+(i+1)+(i?' stripes':' stripe');
    }
  }
  if(!m.wood[0].got&&ps.some(p=>p.pos.z<28))hint='First bundle · Near the donkey camp';
  if(m.built)hint='';
  if(m.hint!==hint){m.hint=hint;api.refreshHUD();}
}

// A waypoint on the correct side of a switchback prevents the arrow
// from aiming straight through the wall toward a missed bundle.
function moriahGoal(api,p){
  const m=MORIAH,wood=m.wood.find(w=>!w.got);
  const [x,z]=wood?[wood.x,wood.z]:m.ALTAR;
  const point=(x,z)=>[x,api.terrain(x,z)+1.45,z];
  if(!p||!m.passes)return point(x,z);
  const here=p.pos;
  // If a player took a side route onto the cliff above a missed
  // bundle, approach the mouth from the upper terrace, not through rock.
  const own=m.passes.find(b=>here.z<=b.low&&here.z>=b.high);
  if(own&&Math.abs(here.x-own.x)>2.2&&z>=own.high&&z<=own.low){
    return point(own.x,own.high-1.2);
  }
  if(own&&Math.abs(here.x-own.x)<=2.2){
    if(z>own.low)return point(own.x,own.low+1.35);
    if(z<own.high)return point(own.x,own.high-1.2);
  }
  if(here.z>z){
    for(const pass of m.passes){
      if(here.z<=pass.low||z>=pass.low)continue;
      if(pass.rope&&!p.ropeSwing&&here.z<pass.low+11&&Math.abs(here.x)<6)return point(0,pass.low+4.5);
      if(!p.ropeSwing&&Math.abs(here.x-pass.x)>2.2)return point(pass.x,pass.low+1.3);
      if(!p.ropeSwing&&z<pass.high)return point(pass.x,pass.high-1.2);
      break;
    }
  }else{
    for(let i=m.passes.length-1;i>=0;i--){
      const pass=m.passes[i];
      if(here.z>=pass.high||z<=pass.high)continue;
      if(Math.abs(here.x-pass.x)>2.2)return point(pass.x,pass.high-1.15);
      if(z>pass.low)return point(pass.x,pass.low+1.35);
      break;
    }
  }
  return point(x,z);
}

// One load of wood, carried all the way to the altar. The three passes
// give the family a shared route. The angel's intervention is never timed.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.approach=false;
  const path=[[-4,78],[-4,72],[5,65],[5,59],[-5,53],[-5,48],[5,41],[6.4,37.6]];
  const end=path.length-1;
  LEVEL.track=z=>{
    for(let i=1;i<=end;i++){
      const [x0,z0]=path[i-1],[x1,z1]=path[i];
      if(z>=z1)return x0+(x1-x0)*Math.max(0,(z0-z)/(z0-z1));
    }
    return 6.4;
  };
  LEVEL.path=path;
  LEVEL.bounds.maxZ=82;LEVEL.spawn=[-4,78];
  LEVEL.tasks[0].label='Take the wood and climb three passes';
}
// Searching only starts after the angel has spoken. The quiet look
// through the thorns works without sound, without a timer and with any role.
function thornCover(api,ram){
  const T=api.THREE,search={time:0,open:0};
  const fans=[-1,1].map(side=>{
    const fan=new T.Group();fan.position.copy(ram.position);
    fan.position.x+=side*1.46-.45;fan.position.z+=.94;
    for(let n=0;n<5;n++){
      const twig=new T.Group(),h=1.2+.25*n;
      twig.rotation.set(-.21*n,.14*side*n,side*(.92-n*.31));
      const branch=new T.Mesh(new T.CylinderGeometry(.025,.07,h,6),api.mat(0x6c472e));
      branch.position.y=h/2;twig.add(branch);
      for(let j=0;j<4;j++){
        const leaf=new T.Mesh(new T.DodecahedronGeometry(.37,0),api.mat([0x5c782c,0x758839,0x889c46,0x3d602c][j]));
        leaf.position.set((j%2?1:-1)*.19,h*(.42+.19*j),0);
        leaf.scale.set(1.26,.69,.9);leaf.rotation.z=j%2?.48:-.48;twig.add(leaf);
      }
      fan.add(twig);
    }
    api.scenery(fan);return {fan,side};
  });
  search.update=(team,dt)=>{
    search.time+=dt;
    const near=team.some(p=>Math.hypot(p.pos.x-ram.position.x,p.pos.z-ram.position.z)<3.88);
    if(near||search.open){
      const first=!search.open;
      search.open=Math.min(1,search.open+(SQ.state.gentleMotion?1:dt*2.7));
      if(first)api.sfx('bleat');
      if(!SQ.state.gentleMotion&&search.open<1){
        Object.assign(MORIAH.summit,{height:3.6,back:8,yaw:-.3,focus:[4,11.7,-33],pull:.56});
      }
    }
    const a=search.open;
    for(const {fan,side} of fans){
      const stir=SQ.state.gentleMotion?0:.095*Math.sin(search.time*13)*Math.pow(Math.sin(search.time*1.74),4);
      fan.rotation.z=stir-side*a*1.04;
      fan.position.x=ram.position.x+side*(1.46+a*.54)-.45;
    }
    if(!search.rustled&&search.time>3.2&&!a){search.rustled=true;api.sfx('bleat');}
    if(a===1&&!search.seen){search.seen=true;api.refreshHUD();}
  };
  return search;
}

function moriahSaddle(api,woodMesh){
  const m=MORIAH,T=api.THREE,trail={hint:'Use Action beside the donkey to take the wood.'};
  const load=woodMesh(true),wood={x:3.1,z:34,got:false};
  m.wood.push(wood);load.position.set(wood.x,api.terrain(wood.x,wood.z)+.36,wood.z);api.add(load);
  m.walkers.isaac.userData.firewood.visible=false;
  api.interact({x:wood.x,z:wood.z,r:2.35,priority:8,label:'Take the wood as Isaac',
    available:()=>!wood.got,
    use(){
      wood.got=true;load.visible=false;m.walkers.isaac.userData.firewood.visible=true;
      api.task('wood');api.sfx('build');
      api.narrate('Abraham put the wood on Isaac. He took the fire and the knife. The two walked on together.','Genesis 22:5–6');
    }});
  const crags=new T.Group();
  for(const [i,[low,high,left,right]] of m.BANDS.entries()){
    const x=(left+right)/2,y=m.H[i],width=right-left;
    const turn={x,z:high-.9,got:false};m.wood.push(turn);
    // A low first sill, then a staggered pair and a narrow final saddle.
    const steps=[[[0,2,1.9,3.94]],[[.54,1.3,1.65,2.8],[-.54,5.5,3.6,2.8]],
      [[-.6,1.2,1.6,2.7],[.6,4.5,3.15,2.65],[0,7.4,4.45,3.7]]][i];
    for(const [dx,d,h,w] of steps){
      const z=low-d,base=api.terrain(x,z)-.7;
      api.rockBox({x:x+dx,z,w,h:y+h-base,d:2.15,y:base,color:0x9c825e});
      for(let j=-1;j<=1;j++){
        const stripe=new T.Mesh(new T.BoxGeometry(.22,.05,.55),api.mat(0xffdf8f));
        stripe.position.set(x+dx+j*.39,y+h+.045,z);crags.add(stripe);
      }
    }
    const track=new T.Mesh(new T.RingGeometry(1,1.24,24),new T.MeshBasicMaterial({color:0xffdc73,side:T.DoubleSide}));
    track.rotation.x=-Math.PI/2;track.position.set(x,api.terrain(x,turn.z)+.12,turn.z);
    api.add(track);turn.ring=track;track.visible=false;
    turn.span=width/2;
  }
  // Leave a winding ground path between each pair of climbs. The
  // striped crags carry a direct line of jumps across the two saddles.
  for(const [x,z,k,w] of [[5,8,1,3.8],[.8,6.4,1,3.2],[-3.8,5,1,3.4],[-5.4,-10,2,3.6],[-1,-12,2,3],[3.2,-13.6,2,3.6]]){
    const h=k===1?.85:1.24;
    api.rockBox({x,z,y:m.H[k]-.18,w,d:2.4,h:h+.18,color:0xa28361});
    for(let j=-1;j<=1;j++){
      const s=new T.Mesh(new T.BoxGeometry(.5,.05,.13),api.mat(0xf3da99));
      s.position.set(x,m.H[k]+h+.04,z+j*.34);crags.add(s);
    }
  }
  api.scenery(crags);
  const lines=[
    ['Isaac asked his father, “Where is the lamb for a burnt offering?”','Genesis 22:7'],
    ['Abraham answered that God would provide the lamb. They went on together.','Genesis 22:8'],
    ['They reached the place God had shown Abraham. There he built an altar and arranged the wood.','Genesis 22:9']
  ];
  const {track,path}=LEVEL;
  const walls=new T.Group();
  for(let i=0;i<8;i++){
    const z=45+i*4.2,x=track(z),side=i%2?1:-1;
    const tx=i===6?10.5:x+side*5.5;
    const rock=new T.Mesh(new T.DodecahedronGeometry(1,0),api.mat(i%2?0x947259:0xb48968));
    rock.scale.set(2.9,2.2+i%3,2.4);rock.position.set(tx,.2,z);walls.add(rock);
    if(i%2===1)api.tree(-side*13,z,.72,0x6a8041);
  }
  // A longer winding caravan track and an optional jumping line above the wash.
  const ledges=[[-10,70,1],[-12,66,2],[-11,62,3.1],[-9,58,4.15],[-7,54,3.15]];
  for(const [x,z,top] of ledges)api.rockBox({x,z,w:3.1,d:3.2,h:top-api.terrain(x,z),color:0xb78252});
  api.discovery({id:'moriah-daybreak',name:'Third-day lookout',x:-9,z:58,y:4.15,r:1.55,vRange:.6});
  api.leaves([...path.slice(1,-1),...ledges.map(([x,z,h])=>[x,z,h+1])]);
  for(let z=40;z<=78;z+=2){
    const marker=new T.Mesh(new T.CylinderGeometry(.16,.24,.28,6),api.mat(0xf3d6a3));
    const x=track(z)+2.6;marker.position.set(x,api.terrain(x,z)+.08,z);walls.add(marker);
  }
  api.scenery(walls);
  let front=78,stopped=false;
  const hint=text=>{if(trail.hint!==text){trail.hint=text;api.refreshHUD();}};
  trail.update=(ps,dt)=>{
    if(!stopped){
      front=Math.max(37.6,Math.min(front,...ps.map(p=>p.pos.z)));
      if(front<=39.5){
        stopped=true;front=37.6;api.checkpoint({x:2.5,z:35,label:'Third day'});
        api.narrate('On the third day Abraham saw the place. He told the two young men to wait with the donkey.','Genesis 22:4–5');
      }
      [m.donkey,...m.servants].forEach((actor,i)=>{
        const z=front+[0,-1.2,-2][i],x=track(front)+[0,-1.6,1][i];
        const speed=Math.min(1,Math.hypot(actor.position.x-x,actor.position.z-z)/Math.max(.001,dt*6));
        actor.position.set(x,api.terrain(x,z),z);
        actor.rotation.y=stopped?Math.PI-.4:Math.atan2(track(front-1)-x+[0,-1.6,1][i],-1);
        if(i)api.posePerson(actor,{dt,stride:speed});
        else for(const leg of actor.children)if(leg.name==='leg')leg.rotation.x=.47*speed*Math.sin(api.time*12+leg.userData.phase);
      });
    }
    if(!wood.got){
      hint(stopped?'Use Action beside the donkey to take the wood.':'Follow the donkey or jump along the ledges on the left.');
      return;
    }
    const next=m.wood.findIndex(w=>!w.got);
    for(let i=1;i<=3;i++)m.wood[i].ring.visible=next===i;
    if(next>0){
      const w=m.wood[next];
      hint('Jump over the striped rocks to the gold mark · Pass '+next+'/3');
      if(ps.some(p=>!p.carriedBy&&p.onGround&&Math.abs(p.pos.x-w.x)<=w.span&&Math.abs(p.pos.z-w.z)<1.65&&Math.abs(p.pos.y-m.H[next])<.5)){
        w.got=true;w.ring.visible=false;api.task('wood');api.bell(next);
        api.narrate(...lines[next-1]);
        if(next===3)m.pile.children.forEach(c=>c.visible=true);
      }
    }else hint(m.built?'':'Use Action in the altar ring. Stay to lay the wood.');
  };
  return trail;
}
