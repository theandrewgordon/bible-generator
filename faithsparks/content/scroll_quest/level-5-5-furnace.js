/* =====================================================================
 * LEVEL 5-5: THE FIERY FURNACE  (Daniel 3)
 * ---------------------------------------------------------------------
 * The plain of Dura in Babylon. The king's golden image stands at the south end; the furnace is
 * to the east (the exterior stays hazardous, with a separate playable scene inside).
 *   1. Daily work: pick up the brick stacks left across the square on the way from the kiln to the
 *      builders (God's people sought the good of the city they lived in, Jeremiah 29:7). The route
 *      weaves across the guards' patrol lines: keep out of their way.
 *   2. The music plays and everyone bows to the image... except Shadrach, Meshach and Abed-nego.
 *      Play the friends and stand firm.
 *   3. They are thrown into the furnace (told on cards). The king sees FOUR walking in the fire:
 *      the fourth is shown only as light. Bring the king's officials to see them come out unharmed.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const FURN = {
  IMAGE: [0, -20],
  FURNACE: [14, -8],
  BUILD: [-14, 10],
  STAND: [0, -9],              // where the three friends stand
  bricks: [],
  guards: [],
  crowd: [],
  three: [],
  officials: [],
  bowed: false,
  inFire: false,
  out: false
};

const LEVEL = {
  id: '5-5', storyLevel:true,
  bibleConnection: {"passage": "Daniel 3", "text": "The three friends refused the king’s idol even under threat of death. They were thrown into the furnace, and God delivered them. Our brickwork and gathering tasks explore the setting; their trust did not depend on a promise of an easy escape."},
  world: 'World 5-5',
  title: 'The Fiery Furnace',
  leafIcon: '🔥',
  leafColor: 0xfb923c,
  leafShape: 'round',
  spawn: [0, 28],
  bounds: { minX: -23, maxX: 23, minZ: -28, maxZ: 34 },
  approach: ['stones', 'log', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: "God told His people to seek the city’s peace (Jeremiah 29:7). Collect bricks for the builders. Watch the guards!",

  intro: [
    { text: 'If it be so, our God whom we serve is able to deliver us from the burning fiery furnace, and he will deliver us out of thine hand, O king.', ref: 'Daniel 3:17' },
    { text: 'When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned; neither shall the flame kindle upon thee.', ref: 'Isaiah 43:2' }
  ],

  introStory: [
    { art: '🏛️', title: 'Story Level · Far from home', text: 'God\'s people had been carried away to Babylon. Three young men, Shadrach, Meshach and Abed-nego, served there, but they still worshipped only the LORD.' }
  ],

  tasks: [
    { id: 'bricks', icon: '🧱', label: 'Pick up bricks on the way to the builders', total: 4 },
    { id: 'stand', icon: '🧍', label: 'Stand firm as the three friends', total: 1, lockedUntil: 'bricks' },
    { id:'walk', icon:'✨', label:'Walk free and answer the king', total:3, lockedUntil:'stand' },
    { id: 'see', icon: '👀', label: 'Bring the officials to see', total: 4, lockedUntil: 'walk' }
  ],

  memoryVerse: { text: 'When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned; neither shall the flame kindle upon thee.', ref: 'Isaiah 43:2' },

  ending: {
    verse: { text: 'Blessed be the God of Shadrach, Meshach, and Abed-nego, who hath sent his angel, and delivered his servants that trusted in him,', ref: 'Daniel 3:28' },
    message: 'They would not bow to anyone but God, even if it cost them everything. And God was with them in the fire.'
  },

  quiz: [
    { q: 'What did everyone have to do when the music played?', ref: 'Daniel 3:5', options: ['Dance', 'Bow down to the golden image', 'Go home'], answer: 1 },
    { q: 'What did the three friends say?', ref: 'Daniel 3:18', options: ['"We will bow just once"', '"We will not serve thy gods"', '"Let us run away"'], answer: 1 },
    { q: 'How many men did the king see walking in the fire?', ref: 'Daniel 3:25', options: ['Three', 'Four', 'None'], answer: 1 }
  ],

  music: {
    bpm: 100,
    notes: [62, 0, 65, 69, 70, 0, 69, 65, 67, 0, 64, 0, 65, 0, 0, 0,
            69, 0, 70, 72, 74, 0, 72, 70, 69, 0, 65, 0, 62, 0, 0, 0],
    bass: [38, 38, 43, 43, 41, 41, 38, 38]
  },

  onCallText(kind, n) {                                                 // said once; after that they just come
    if (FURN.saidCall) return '';
    FURN.saidCall = true;
    return n > 1 ? n + ' officials come with you to see.' : 'An official comes with you to see.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.27) * Math.cos(z * 0.21) * 0.1;
    if (x < -19) h -= 2.4 * Math.min(1, (-19 - x) / 1.5);                // a canal of the river
    return h;
  },

  groundColor(x, z, h) {
    if (h < -1) return 0x2f7fb8;
    if (Math.abs(x) < 2.4 && z > -17 && z < 20) return (Math.floor(z / 1.2)) % 2 ? 0xe2cfa4 : 0xd8c497;                 // the processional way to the image
    if (Math.abs(x) < 16 && z > -16 && z < 20) return (Math.floor(x / 2) + Math.floor(z / 2)) % 2 ? 0xd2b98b : 0xc8af81;   // the square
    return 0xbfa678;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => api.person(robe, scarf, s, o);   // friendly round townsfolk (engine)

    if(FURN.journey){
      const F=FURN;
      api.camZone({minX:1,maxX:6,minZ:-16,maxZ:-10,yaw:.45,back:9,height:6,focus:[3,1,-13],pull:.36});
      api.interact({x:3,z:-12,r:2.75,priority:42,sceneAction:true,label:'Answer the king together',
        available:p=>!!F.answer&&p.storyName!=='Witness',
        use(){this.remove();F.answer();F.answer=null;}});
      api.interact({x:7,z:-10,r:3,priority:41,sceneAction:true,label:'Show the officials your clothes',
        available:()=>F.out&&!F.checked,use(){F.checked=true;this.remove();}});
      F.beats=[];
      // The musicians' steps give a route over the moving guards.
      for(const [x,z,h] of [[-9,6,1],[-7,3,1.65],[-4,1,1.2],[-2,-2,1.4]]){
        api.rockBox({x,z,y:0,w:2.5,d:2.4,h,color:0xd99654});
        api.leaves([[x,z,h]]);
        const pad=new T.Mesh(new T.RingGeometry(.68,.86,24),new T.MeshBasicMaterial({color:0xffe88f}));
        pad.position.set(x,h+.065,z);pad.rotation.x=-Math.PI/2;api.add(pad);
        F.beats.push({pad,x,z,h});

      }
    }

    // --- the golden image (an idol: only scenery) ---
    const [ix, iz] = FURN.IMAGE;
    FURN.base = api.box({ x: ix, z: iz, w: 6, d: 6, h: 1.6, color: 0xb8a37a });
    // (the tall, narrow image: "threescore cubits, and the breadth thereof six cubits", Daniel 3:1)
    // musicians by the image: horn, harp, pipe and drum (Daniel 3:5)
    FURN.musicians = [[-5, -15, 'horn'], [5, -15, 'harp'], [-6.5, -16.5, 'pipe'], [6.5, -16.5, 'drum']].map(([x, z, kind], i) => {
      const m = api.storyPerson([0x7c3aed, 0x9d174d, 0x0e7490, 0x854d0e][i], 0xfde68a, 1, { beard: i % 2 === 0 }); m.position.set(x, 0, z); m.rotation.y = Math.atan2(-x, 4); api.add(m);
      LEVEL._instrument(api, m, kind); return m;
    });

    // --- the furnace (watched from a distance; the heat keeps everyone back) ---
    const [fx, fz] = FURN.FURNACE;
    const body=api.box({ x: fx + 2, z: fz, w: 5, d: 6, h: 5, color: 0x7c4a2d });body.mesh.visible=false;
    // A barrel-vault kiln with masonry rings; the existing solid and heat boundary remain.
    const profile=new T.Shape();profile.moveTo(-3,0);profile.lineTo(3,0);profile.lineTo(3,2);profile.absellipse(0,2,3,3,0,Math.PI,false);profile.closePath();
    const vent=new T.Path();vent.moveTo(-1.1,.1);vent.lineTo(-1.1,1.4);vent.absellipse(0,1.4,1.1,1.1,Math.PI,0,true);vent.lineTo(1.1,.1);vent.closePath();profile.holes.push(vent);
    const kilnGeo=new T.ExtrudeGeometry(profile,{depth:5,bevelEnabled:false,curveSegments:16});const kiln=new T.Mesh(kilnGeo,api.texMat(0x975c3d,'brick'));kiln.position.set(fx-.5,0,fz);kiln.rotation.y=Math.PI/2;kiln.material=kiln.material.clone();
    kiln.material.onBeforeCompile=sh=>{
      sh.uniforms.sqHeat=SQ.state.landscape?.wind||{value:0};
      sh.vertexShader='varying vec3 sqBrick;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sqBrick=position;');
      sh.fragmentShader='varying vec3 sqBrick;uniform float sqHeat;\n'+sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
        float radius=length(vec3(sqBrick.x,max(0.,sqBrick.y-1.36),sqBrick.z*.65));
        float pulse=.86+.09*sin(sqHeat*5.+sqBrick.x)+.05*sin(8.*sqHeat+sqBrick.y*4.);
        outgoingLight+=vec3(1.,.27,.018)*pulse*(1.-smoothstep(.94,2.54,radius));
        gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
    };
    kiln.castShadow=true;kiln.receiveShadow=true;kiln.userData.landmark='vaulted-kiln';api.add(kiln);
    [-2.5,2.5].forEach(dz=>{const buttress=new T.Mesh(new T.BoxGeometry(4.8,2.2,.38),api.texMat(0x75432e,'brick'));buttress.position.set(fx+2,1.1,fz+dz);api.add(buttress);});
    const mouthShape=new T.Shape();mouthShape.moveTo(-1.1,-1.2);mouthShape.lineTo(1.1,-1.2);mouthShape.lineTo(1.1,.1);mouthShape.absellipse(0,.1,1.1,1.1,0,Math.PI,false);mouthShape.closePath();
    const mouth = new T.Mesh(new T.ShapeGeometry(mouthShape), new T.MeshBasicMaterial({ color: 0xff8a1f,transparent:true,opacity:.32,depthWrite:false })); mouth.position.set(fx - 0.52, 1.3, fz); mouth.rotation.y = -Math.PI / 2; api.add(mouth); FURN.mouth = mouth;
    const back=new T.Mesh(new T.ShapeGeometry(mouthShape),new T.MeshBasicMaterial({color:0x2b160e}));back.position.set(fx+4.4,1.3,fz);back.rotation.y=-Math.PI/2;api.add(back);
    const glow = new T.PointLight(0xff7a18, 2.2, 14, 2); glow.position.set(fx - 1.5, 1.6, fz); api.add(glow); FURN.glow = glow;
    api.hazard({ x: fx - 1.6, z: fz, r: 2.2 }, { msg: 'Too hot! Stay back from the furnace.' });
    const heatRing = new T.Mesh(new T.RingGeometry(2.0, 2.3, 28), new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.5, side: T.DoubleSide }));
    heatRing.rotation.x = -Math.PI / 2; heatRing.position.set(fx - 1.6, 0.07, fz); api.add(heatRing);
    // the four in the fire (hidden until then): three friends, and a fourth shown only as light
    const inFire = new T.Group();
    const fourth = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 1.6, 12, 1, true), new T.MeshBasicMaterial({ color: 0xfffbea, transparent: true, opacity: 0.85, depthWrite: false }));
    fourth.position.set(0.5, 0.8, 0.4); inFire.add(fourth);
    inFire.position.set(fx - 0.2, 0.3, fz); inFire.visible = false; api.add(inFire); FURN.inFire = inFire; FURN.fourth = fourth;

    // --- the three friends ---
    [['Shadrach', 0x1d4ed8, -1.4], ['Meshach', 0x15803d, 0], ['Abed-nego', 0xb91c1c, 1.4]].forEach(([name, robe, dx]) => {
      const m = api.storyPerson(robe, 0xfef3c7, 1, { register: false }); m.position.set(FURN.STAND[0] + dx, 0, FURN.STAND[1]); m.rotation.y = Math.PI; api.add(m); FURN.three.push(m);
    });
    // the crowd (they bow when the music plays)
    const robes = [0xb91c1c, 0x0e7490, 0xca8a04, 0x15803d, 0x9d174d, 0x475569, 0x92400e, 0x7c3aed];
    for (let i = 0; i < 16; i++) {
      const x = -10 + (i % 8) * 2.9, z = -4 + Math.floor(i / 8) * 2.6 + (i % 2) * 0.5;
      if (Math.abs(x) < 3) continue;
      const m = api.crowdPerson(i, robes[i % robes.length], 0xf5f5f4); m.position.set(x, api.terrain(x, z), z); m.rotation.y = Math.PI; api.add(m); FURN.crowd.push(m);
    }
    FURN.standZone = api.zone({ x: FURN.STAND[0], z: FURN.STAND[1] + 2.2, r: 2.4, time: window.SQJourney&&!LEVEL.excursion?1.2:3, color: 0x93c5fd, hidden: true,
      onDone(helpers) { api.task('stand'); helpers.forEach((p) => api.servant(p, 5, 'for standing with them!')); LEVEL._stood(api); } });

    // --- daily work: bricks to the builders ---
    const [bx, bz] = FURN.BUILD;
    FURN.stacks = [[-16, 8, 1.2], [-12, 8, 1.6], [-16, 12, 2.0], [-12, 12, 1.0]].map(([x, z, h]) => api.box({ x, z, w: 1.8, d: 1.8, h, color: 0xb45309 }));
    const builder = api.storyPerson(0x92400e, 0xfde68a, 1, { beard: true }); builder.position.set(bx, 0, bz + 3); api.add(builder); FURN.builder = builder;
    // the stacks lie on a weaving route kiln → builders, across the patrol lines (z 14 and 4)
    [[12, 24], [8, 12], [0, 6], [-6, 16]].forEach(([x, z]) => {
      const g = new T.Group();
      for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(0.7, 0.22, 0.38), api.mat(0xc2410c)); b.position.y = k * 0.24; b.rotation.y = k * 0.4; g.add(b); }
      FURN.bricks.push(api.gatherable({ x, z, mesh: g, task: 'bricks', onGet(p) { api.servant(p, 3, 'for helping the city!'); } }));
    });

    // --- guards on patrol across the square (a bump, never harm) ---
    [[4, -14, 3.2], [14, 14, 2.6], [-2, 13, 3.6]].forEach(([z, x0, sp], i) => {
      const m = api.storyPerson(0x1f2937, 0x9ca3af, 1.04, { beard: true, register: false }); api.add(m);
      const a = m.userData.storyActor, spear = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 2.4, 6), api.texMat(0x6b4f2a, 'wood')); spear.position.set(0, 0.55, 0.05); a.hands[1].add(spear);
      const tip = new T.Mesh(new T.ConeGeometry(0.07, 0.26, 6), api.texMat(0x9a958c, 'bronze')); tip.position.set(0, 1.85, 0.05); a.hands[1].add(tip);
      const helm = new T.Mesh(new T.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), api.texMat(0x8c8678, 'bronze')); helm.position.y = 0.3; a.head.add(helm);
      FURN.guards.push({ m, z, x0, sp, t: i * 2 });
    });

    // --- the king's officials (after the fire): bring them to see ---
    [[-14, 22], [17, 4], [-14, -10], [15, 28]].forEach(([x, z], i) => {
      const f = api.follower({ x, z, kind: 'official', mesh: api.storyPerson([0x6d28d9, 0x0f766e, 0x9f1239, 0x854d0e][i], 0xfacc15, 1, { beard: true, register: false }),
        deliverTo: { x: fx - 5.5, z: fz + 1, r: 3 },
        parkAt: (fo) => { const k = FURN.officials.indexOf(fo); return [fx - 6.5 - (k % 2) * 1.3, 0, fz - 1.5 + k * 1.1]; },
        onDeliver(p) { api.task('see'); api.servant(p, 4); } });
      f.callable = () => (FURN.out ? true : 'An official of the king. Not now.');
      FURN.officials.push(f);
    });

    // --- fragments ---
    // 1: the canal (the Fisherman nets it)
    api.hazard({ x: -21.5, z: 3, w: 5, d: 62 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! The canal is deep (the Fisherman can wade).' });
    api.fragment({ x: -21, z: -2, y: 0.2, net: true });
    // 2: crumbling stones up a stepped tower (ziggurat) in the south-west
    [[-14, -18, 1.1], [-16, -20, 2.1], [-14, -22, 3.1]].forEach(([x, z, t]) => api.crumble({ x, z, top: api.terrain(x, z) + t }));
    FURN.tower = api.box({ x: -16.4, z: -24.4, w: 2.6, d: 2.6, h: 4.0, color: 0xc0a06c });
    api.fragment({ x: -16.4, z: -24.4, y: 4.0 + 1.3 });
    // 3: a spring onto a watchtower
    FURN.watch = api.box({ x: -8, z: 27, w: 2.4, d: 2.4, h: 4.3, color: 0xb59a6d });
    api.spring({ x: -8, z: 23.8 });
    api.fragment({ x: -8, z: 27, y: 4.3 + 1.3 });

    // --- Golden Scroll challenge course: east edge ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    api.course(plan.map(([kind, rise], i) => {
      const z = 32 - i * 2.9, x = 21 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    }));

    api.leaves([[0, 22], [6, 18], [-6, 18], [0, 10], [8, 8], [-8, 6], [12, 0], [-12, -2], [4, -12], [-4, -12], [-16, -20, 3.0], [-14, 22], [17, 4], [-14, -10]]);
    // (no challenge corner: the level is about the three who stood)
    LEVEL._dress(api);
    LEVEL._chamber(api);
  },

  /* ---------- presentation only: nothing here is solid, and no rule changes ---------- */
  _instrument(api, m, kind) {
    const T = api.THREE, a = m.userData.storyActor, brass = api.texMat(0xd4a017, 'gold'), wood = api.texMat(0x7a4e2c, 'wood');
    const g = new T.Group(); a.hands[1].add(g);
    if (kind === 'horn') { const h = new T.Mesh(new T.ConeGeometry(0.13, 0.8, 10, 1, true), brass); h.material = brass.clone(); h.material.side = T.DoubleSide; h.rotation.x = -1.3; h.position.set(0, 0.05, 0.35); g.add(h); }
    if (kind === 'pipe') { const h = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.6, 8), wood); h.rotation.x = -1.2; h.position.set(0, 0.05, 0.28); g.add(h); }
    if (kind === 'harp') { const f = new T.Mesh(new T.TorusGeometry(0.28, 0.035, 6, 16, Math.PI * 1.3), wood); f.position.set(0, 0.1, 0.25); f.rotation.y = Math.PI / 2; g.add(f); const st = new T.Mesh(new T.BoxGeometry(0.01, 0.4, 0.3), new T.MeshLambertMaterial({ color: 0xf5e6c8, transparent: true, opacity: 0.6 })); st.position.set(0, 0.1, 0.25); g.add(st); }
    if (kind === 'drum') { const d = new T.Mesh(new T.CylinderGeometry(0.26, 0.26, 0.3, 14), wood); d.position.set(-0.1, -0.05, 0.3); g.add(d); }
    a.instrument = kind;
  },

  _dress(api) {
    const T = api.THREE, g = new T.Group();
    const M = (geo, mat, x, y, z, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (parent || g).add(m); return m; };
    const B = (w, h, d, mat, x, y, z, parent) => M(new T.BoxGeometry(w, h, d), mat, x, y, z, parent);
    const gold = new T.MeshLambertMaterial({ color: 0xf2c230, emissive: 0x5a4000 }), stone = api.texMat(0xc2ad84, 'stone'), brick = api.texMat(0xb05a2c, 'brick'), mud = api.texMat(0xc9ac7a, 'brick');
    const [ix, iz] = FURN.IMAGE;
    // the golden image: a tall, narrow figure on a stepped base (an idol: scenery only)
    FURN.base.mesh.material = stone;
    B(4.6, 0.8, 4.6, stone, ix, 2.0, iz); B(3.4, 0.7, 3.4, api.texMat(0xd2bd92, 'stone'), ix, 2.75, iz);
    const statue = new T.Group(); statue.position.set(ix, 3.1, iz); api.add(statue); FURN.image = statue;      // (its own few meshes, not batched)
    const robe = [[0, 0], [1.25, 0], [1.05, 2], [0.85, 5], [0.8, 7.6], [0.95, 8.6], [0.62, 9.3], [0, 9.35]].map(([r, y]) => new T.Vector2(r, y));
    M(new T.LatheGeometry(robe, 18), gold, 0, 0, 0, statue).userData.landmark = 'golden-image';
    B(2.5, 0.55, 0.9, gold, 0, 8.55, 0, statue);                                               // shoulders
    [-1, 1].forEach((sd) => { const arm = M(new T.CylinderGeometry(0.22, 0.28, 3.2, 10), gold, sd * 1.15, 7.2, 0.15, statue); arm.rotation.z = sd * 0.08; });
    M(new T.SphereGeometry(0.72, 16, 12), gold, 0, 10.0, 0, statue);
    M(new T.CylinderGeometry(0.62, 0.52, 0.65, 12), gold, 0, 10.8, 0, statue);                    // a tall crown
    M(new T.CylinderGeometry(0.5, 0.55, 0.9, 12), gold, 0, 8.7 + 0.9, 0.38, statue).scale.set(1, 1, 0.5);   // beard
    // the furnace: firewood, flames in the mouth, a chimney
    const [fx, fz] = FURN.FURNACE;
    B(1.1, 2.4, 1.1, brick, fx + 3.6, 5.6, fz);
    for (let i = 0; i < 9; i++) { const l = M(new T.CylinderGeometry(0.14, 0.14, 1.8, 7), api.texMat(0x6b4426, 'bark'), fx + 4.9 + (i % 3) * 0.3, 0.16 + Math.floor(i / 3) * 0.27, fz + 3.6 + (i % 2) * 0.1); l.rotation.x = Math.PI / 2; }
    // Babylon's walls far beyond the image, with a blue glazed gate
    const far = api.texMat(0xb79d73, 'brick'), blue = api.texMat(0x2456a6, 'brick');
    B(90, 7, 3, far, 0, 3.5, -46);
    for (let x = -42; x <= 42; x += 9) B(3.4, 10, 3.8, far, x, 5, -45.8);
    B(9, 12, 4.2, blue, 0, 6, -45.6); B(3.2, 6, 4.4, new T.MeshLambertMaterial({ color: 0x1b140d }), 0, 3, -45.5);
    [-1, 1].forEach((sd) => B(3, 13, 4.6, blue, sd * 5.2, 6.5, -45.6));
    for (let x = -3.5; x <= 3.6; x += 1.4) B(0.6, 0.5, 0.06, gold, x, 9.5, -43.35);
    // dressing on the existing solids
    FURN.stacks.forEach((h) => { h.mesh.material = brick; });
    [FURN.tower, FURN.watch].forEach((h) => { h.mesh.material = mud; });
    B(3.0, 0.3, 3.0, api.texMat(0x9c7f55, 'brick'), -16.4, 3.85, -24.4); B(2.8, 0.3, 2.8, api.texMat(0x9c7f55, 'brick'), -8, 4.15, 27);
    api.scenery(g);
    // flames: a few bright tongues that flicker in the mouth (no light added)
    FURN.flames = [];
    const flameMat = [0xffb347, 0xff7a18, 0xffe08a].map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false }));
    for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.ConeGeometry(0.28 + (i % 3) * 0.08, 1.2 + (i % 2) * 0.5, 8), flameMat[i % 3]); f.position.set(fx - 0.2, 0.6, fz - 0.8 + i * 0.27); api.add(f); FURN.flames.push(f); }
    // palms along the canal
    [['PalmTree_1', -18.2, 18, 7], ['PalmTree_3', -18.6, 2, 6.5], ['PalmTree_2', -18.2, -14, 7], ['PalmTree_4', 19.2, -18, 6.5], ['PalmTree_1', 17.6, 24, 6]].forEach(([n, x, z, h]) => { const m = api.model(n, h); if (!m) return; const t = new T.Group(); t.position.set(x, api.terrain(x, z), z); t.rotation.y = x * 1.3; t.add(m); api.add(t); api.fadeScenery(t, 2.6); });
    // King Nebuchadnezzar by the image, then at the furnace (Daniel 3:24)
    const king = api.storyPerson(0x7e22ce, 0xfacc15, 1.08, { beard: true, register: false });
    const a = king.userData.storyActor, crown = new T.Mesh(new T.CylinderGeometry(0.31, 0.34, 0.24, 14, 1, true), api.texMat(0xe0a92e, 'gold')); crown.material = crown.material.clone(); crown.material.side = T.DoubleSide; crown.position.y = 0.62; a.head.add(crown);
    king.position.set(2.8, 0, -13.6); king.rotation.y = 0.2; api.add(king); FURN.king = king;
    // a builder who knows the work (optional; just for our game)
    FURN.builderTalk = api.conversation({
      person: FURN.builder, speaker: 'Builder', label: 'Talk with the builder',
      clue(api) {
        if (!window.SQJourney&&!api.taskDone('bricks')) { const b = FURN.bricks.find((it) => !it.got); return { text: 'Bricks are stacked across the square. Pick them up on your way here, and keep clear of the guards.', at: b ? [b.x, b.y + 1, b.z] : undefined }; }
        if(window.SQJourney&&!FURN.musicStarted)return {text:'Go to the square for the king’s command.',at:[-14,1,10]};
        if(window.SQJourney&&FURN.out)return {text:'The officials are examining their clothes.',at:[7,1,-10]};
        if (!api.taskDone('stand')) return { text: 'Everyone bowed... but three men are still standing. Play the friends and stand firm.', at: [FURN.STAND[0], 1.5, FURN.STAND[1] + 2.2] };
        if (!FURN.out) return { text: 'Stay back from the furnace. Watch!' };
        const o = FURN.officials.find((f) => f.state === 'idle');
        return o ? { text: 'The king wants his officials to see. Bring them to the furnace.', at: [o.pos.x, o.pos.y + 2, o.pos.z] } : { text: 'The fire did not hurt them at all!' };
      }
    });
  },

  _poses(api, dt) {
    const t = api.time;
    (FURN.flames || []).forEach((f, i) => { f.scale.set(1, 0.8 + Math.abs(Math.sin(t * (7 + i) + i)) * 0.6, 1); f.position.x = FURN.FURNACE[0] - 0.2 + Math.sin(t * 5 + i) * 0.08; });
    const playing = FURN.musicStarted && !FURN.bowed;
    (FURN.musicians || []).forEach((m, i) => {
      const a = m.userData.storyActor;
      if (FURN.bowed && !FURN.inFireT) { a.body.rotation.x += (0.9 - a.body.rotation.x) * Math.min(1, dt * 4); return; }   // they bow with the crowd
      a.body.rotation.x += (0 - a.body.rotation.x) * Math.min(1, dt * 4);
      api.posePerson(m, { dt, expression: 'calm' });
      if (playing || !FURN.musicStarted) { a.arms[1].rotation.x = -1.2 + (a.instrument === 'drum' ? Math.abs(Math.sin(t * 6)) * 0.5 : Math.sin(t * 3 + i) * 0.08); a.arms[0].rotation.x = a.instrument === 'drum' ? -0.6 - Math.abs(Math.sin(t * 6 + 1.5)) * 0.5 : -1.1; }
    });
    FURN.three.forEach((m) => api.posePerson(m, { dt, expression: FURN.out ? 'wonder' : 'calm', cheer: FURN.out && FURN.endT === undefined && t % 5 < 1.6 }));
    if (FURN.builder) api.posePerson(FURN.builder, { dt, expression: 'calm' });
    FURN.officials.forEach((f) => api.posePerson(f.mesh, { dt, stride: f.walkAmt || 0, expression: FURN.out ? 'wonder' : 'calm' }));
    const k = FURN.king;
    if (k) {
      if (FURN.inFireT !== undefined && !k.moved) { k.moved = true; k.position.set(FURN.FURNACE[0] - 5.4, 0, FURN.FURNACE[1] - 3.6); k.rotation.y = Math.PI / 2 + 0.3; }   // the king comes to the furnace
      api.posePerson(k, { dt, expression: FURN.inFireT !== undefined ? 'wonder' : 'calm', talking: FURN.out && t % 4 < 2 });
    }
  },

  playHint(){return FURN.hint;},
  _chamber(api){
    const T=api.THREE,F=FURN,room=F.inFire;
    room.position.set(2.4,0,26);
    const brick=api.texMat(0x923f2c,'stone'),trim=api.mat(0xec8745);
    function block(x,y,z,w,h,d,mat=brick){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
      m.position.set(x,y,z);room.add(m);return m;
    }
    // The outside gallery has its own lane. The witness never enters the fire.
    block(0,5,-4.4,28,11,1);
    for(const side of [-1,1])block(side*9.7,3.7,0,2.8,8.4,9);
    block(0,6,-3.6,25,.36,1,trim);
    block(-6,.04,0,2.7,.12,8,api.mat(0xe4b980));
    for(let i=-3;i<=3;i++){
      block(i*2.4,2.6,-3.72,.46,5.6,.6,trim);
      block(i*2.4,5.5,-3.72,.87,.3,.8,trim);
    }
    for(const x of [-4.55,6.25]){
      block(x,.36,0,.24,.8,8,trim);
      for(const z of [-3,3])if(x<0||z<0||!F.journey)block(x,1.2,z,.5,2.5,.54);
    }
    // A broad lit doorway at the right opens only after the king calls.
    for(const z of [-1.7,1.7])block(6,1.95,z,.57,3.9,.54,trim);
    block(6,4,0,.62,.46,4,trim);
    F.door=block(6,1.94,0,.2,3.8,2.9,new T.MeshBasicMaterial({color:0xffed9e,transparent:true,opacity:.65}));
    F.door.visible=false;
    const geo=new T.SphereGeometry(.5,9,10),mats=[0xf45520,0xff9a25,0xffdb52].map(color=>new T.MeshBasicMaterial({color}));
    const pts=geo.attributes.position;
    for(let k=0;k<pts.count;k++){
      const y=pts.getY(k),taper=1-1.3*y;
      pts.setXYZ(k,pts.getX(k)*taper+Math.sin(7*y)*.085,y,pts.getZ(k)*taper);
    }
    F.tongues=[];
    for(let i=0;i<31;i++){
      const m=new T.Mesh(geo,mats[i%3]);room.add(m);
      m.position.set(-4+i*.33,0,-3.2+(i%3)*.26);F.tongues.push(m);
    }
    const light=new T.PointLight(0xffbc6a,3,13);light.position.set(1,3,-1);room.add(light);
    F.fourth.scale.set(1.35,1.55,1.35);
    const core=new T.Mesh(new T.SphereGeometry(.42,18,16),new T.MeshBasicMaterial({color:0xfffbd4}));
    // A figure made of light, with no invented face, name or costume.
    core.scale.set(.49,1.04,.45);F.fourth.add(core);
    const halo=new T.Mesh(new T.SphereGeometry(.17,12,8),core.material);
    halo.position.y=.52;F.fourth.add(halo);
    F.lightSteps=[];
    for(const side of [-1,1])for(const arm of [false,true]){
      const beam=new T.Mesh(new T.SphereGeometry(1,8,6),core.material);
      beam.scale.set(.062,arm?.27:.255,.063);
      beam.position.set(side*(arm?.229:.106),arm?.015:-.512,0);
      beam.rotation.z=arm?side*.24:0;F.fourth.add(beam);F.lightSteps.push(beam);
    }
    const spark=new T.BufferGeometry();
    spark.setAttribute('position',new T.BufferAttribute(new Float32Array(84*3),3));
    F.embers=new T.Points(spark,new T.PointsMaterial({color:0xffd466,size:.089,depthWrite:false,transparent:true,opacity:.87}));
    F.embers.frustumCulled=false;F.inFire.add(F.embers);
    for(let i=0;i<8;i++){
      const ray=new T.Mesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xfff9bb}));
      ray.position.set(Math.cos(i*2.4)*.49,i*.23-.79,Math.sin(i*2.4)*.48);
      ray.scale.set(.34,1,.34);F.fourth.add(ray);
    }
    const ring=F.mark=new T.Mesh(new T.TorusGeometry(1,.095,8,40),new T.MeshBasicMaterial({color:0xffef9a}));
    ring.rotation.x=Math.PI/2;room.add(ring);
    F.path=[[-.25,25.2],[4.1,27.6],[7.6,26]];
    if(F.journey){
      // From the dropped bindings across the live flames, to the mouth.
      // Only three went in. The fourth is present before the first input.
      F.path=[[-.6,24.65],[5.95,27.65],[2.65,24.65],[7.62,26]];
      ring.visible=false;
      F.bonds=[];
      for(const actor of F.three){
        const pair=new T.Group();actor.add(pair);
        for(const y of [.69,.81]){
          const loop=new T.Mesh(new T.TorusGeometry(.52,.055,5,18,Math.PI*1.82),api.texMat(0x86532c,'wood'));
          loop.rotation.x=Math.PI/2;loop.position.y=y;pair.add(loop);
        }
        pair.visible=false;F.bonds.push(pair);
      }
      F.coals=[];
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        const tip=new T.Mesh(geo,mats[(i+j)%3]);room.add(tip);
        tip.position.set(-2.88+j*3.17,0,-1.04+i*.83);
        F.coals.push(tip);
      }
      // Warm light follows the figure across the furnace.
      api.addGlow(F.fourth,0xffdd6e,3.1,.72);
      F.fourth.material.color.setHex(0xffefbd);
      F.fourth.scale.set(1.36,1.38,1.36);
      F.lead=new T.Vector2(2.4,25.5);
      F.kingWalk=0;
      block(6.9,.06,0,1.5,.16,3.36,trim);
    }
    F.view=api.camZone({minX:-5,maxX:8.8,minZ:22,maxZ:30,height:8,back:13,yaw:0,focus:[2.4,1,26],pull:0});
    F.witness=api.storyPerson(0x7043ab,0xf4cb56,1,{register:false});F.witness.visible=false;api.add(F.witness);
    api.interact({x:-3.6,z:24,y:0,r:1.55,priority:40,sceneAction:true,label:'Tell the king what you see',
      available:p=>F.inside&&p.storyName==='Witness'&&!F.reported,
      use(){F.reported=true;api.toast('I see four walking free! Their ropes are gone!',3000);api.sfx('page');}});
  },
  _takeParts(api){
    const F=FURN;
    if(!api.canEnterSection()){F.waiting=true;return;}
    F.waiting=false;
    LEVEL.sceneActionsOnly=true;
    F.cast=api.storyCast(['Shadrach','Meshach','Abed-nego','Witness'].map((name,i)=>({name,model:F.three[i]||F.witness})),{
      companion(i,p){
        if(i===3)return null;
        const x=p.pos.x+(i===1?-1.55:1.55);
        return F.inside?[Math.max(-1.5,Math.min(7.7,x)),Math.min(28.7,p.pos.z+1.2)]:[x,p.pos.z+1.15];
      }
    });
    F.hint=F.journey?'Stay upright before the image. Bonus: jump across all four musical steps.':'Stay standing in the circle. The crowd is bowing to the image.';
    F.standZone.show(true);api.refreshHUD();
  },
  _enter(api){
    const F=FURN;
    if(!api.enterSection({minX:-4.55,maxX:8.05,minZ:23.85,maxZ:28.85},[2.4,.12,28],'Inside the furnace')){
      F.pending=true;return;
    }
    F.pending=false;F.inside=true;F.inFire.visible=true;F.inFireT=api.time;F.point=0;LEVEL.hideCheckpoint=true;
    F.hidden=[];
    for(const j of SQ.state.jars)if(j.x>-5&&j.x<9&&j.z>21&&j.z<31){
      j.inBackstage=true;
      for(const mesh of [j.mesh,j.blob])if(mesh?.visible){mesh.visible=false;F.hidden.push(mesh);}
    }
    F.view.pull=.94;F.view.height=7;F.view.back=12;
    if(F.journey){
      for(const pair of F.bonds)pair.visible=true;
      F.view.height=6.65;F.view.back=11.03;
    }
    F.crowd.forEach(m=>{m.rotation.x=0;m.position.y=0;});
    F.hint=F.journey?'Walk through the fire with the fourth figure. The flames cannot hurt you.':'Walk to the golden circles. God has kept the friends safe.';
    api.toast(api.players().length===4?'P4 · Walk the outside gallery and tell the king.':'Look at the ropes! The three friends are walking free.',3600);
    api.refreshHUD();LEVEL._walk(api);
  },
  _walk(api){
    const F=FURN,t=api.time-F.inFireT;
    F.tongues.forEach((m,i)=>{
      m.scale.y=1.4+.6*Math.sin(6*t+i)+.31*(i%5);
      m.position.y=m.scale.y*.5;m.rotation.z=Math.sin(i+4*t)*.15;
    });
    if(!F.journey)F.fourth.position.set(.5+Math.sin(t*.86)*1.5,1.3,-1.7);
    const clock=SQ.state.gentleMotion?0:t;
    F.fourth.material.opacity=.14+.055*Math.sin(3*clock);
    if(!F.journey)F.fourth.rotation.y=1.04*Math.cos(clock*.86);
    F.lightSteps.forEach((limb,i)=>limb.rotation.x=(i===0||i===3?1:-1)*.46*Math.sin(clock*4.3));
    const sparks=F.embers.geometry.attributes.position;
    for(let j=0;j<sparks.count;j++){
      const u=(j*.7341+clock*(.26+.016*(j%6)))%1;
      sparks.setXYZ(j,-4.2+j*3.671%10+.22*Math.sin(j+clock*3),u*5.8,-3.2+j*1.17%2.43);
    }
    sparks.needsUpdate=true;
    const [x,z]=F.path[F.point];F.mark.position.set(x-2.4,.17,z-26);
    if(F.journey)LEVEL._firelight(api,t,clock,x,z);
    const group=api.players().filter(p=>!p.bubble?.crew);
    for(let i=0;i<group.length;i++){
      const p=group[i];
      p.pos.x=i===3?Math.min(-2.75,p.pos.x):Math.max(-1.55,p.pos.x);
      p.shadow.position.x=p.pos.x;
    }
    if(F.calling||!group.slice(0,3).some(p=>!p.bubble&&p.onGround&&Math.hypot(p.pos.x-x,p.pos.z-z)<1.22))return;
    if(F.journey&&F.point===0){
      api.task('walk');F.point++;F.hint='Cross the flames. Look for the king beyond the door.';
      api.narrate('Nebuchadnezzar jumped up in amazement. Hadn’t they tied up three men and thrown them into the fire? His counselors said yes.','Daniel 3:24');
      api.refreshHUD();return;
    }
    if(F.journey&&F.point===1){
      F.point++;F.hint='Four walking free! Stay with the figure of light until the king calls.';
      api.narrate('The king saw four men walking in the fire, loose and unharmed.','Daniel 3:25');
      api.refreshHUD();return;
    }
    if(F.point===0){
      api.task('walk');F.point++;api.sfx('page');F.hint='Three were thrown in. How many does the king see? Walk to the next circle.';api.refreshHUD();
    }else if(F.point===F.path.length-2){
      api.task('walk');F.calling=true;
      api.story([{art:'👑',title:'Come out!',text:'Shadrach, Meshach, and Abed-nego, ye servants of the most high God, come forth, and come hither.',ref:'Daniel 3:26'}],()=>{
        F.point=F.path.length-1;F.calling=false;F.door.visible=true;F.hint='The king has called. Walk to the bright door on the right.';api.refreshHUD();
      });
    }else if(api.enterSection(null,[7,.1,-5.2],'Outside the furnace')){
      api.task('walk');F.inside=false;F.out=true;F.inFire.visible=false;F.view.pull=0;LEVEL.hideCheckpoint=false;F.hint='';
      if(F.journey){
        for(const pair of F.bonds)pair.visible=false;
        F.king.position.set(8.6,0,-11.6);F.king.rotation.y=.35;
      }
      F.hidden.forEach(m=>m.visible=true);
      for(const j of SQ.state.jars)delete j.inBackstage;
      if(window.SQJourney){
        F.officials.forEach((f,i)=>{
          f.state='parked';f.pos.set(6.1+i*.8,0,-11);f.mesh.position.copy(f.pos);
          f.mesh.rotation.y=.45;
        });
        F.three.forEach((m,i)=>{m.visible=true;m.position.set(9.8,0,-9.4+i*1.4);});
        F.hint='Use Action by the officials to show them your clothes.';
        api.toast(F.hint,4000);api.refreshHUD();return;
      }
      F.cast.end();LEVEL.sceneActionsOnly=false;
      F.three.forEach((m,i)=>{m.visible=true;m.position.set(9.8,0,-9.4+i*1.4);m.rotation.y=-Math.PI/2;});
      F.hint='Daniel 3:27 · Their hair and coats did not burn. They did not even smell of smoke!';
      api.refreshHUD();api.toast('Back as travelers! Call the officials to see the three friends.',3400);
    }
  },

  _firelight(api,t,clock,x,z){
    const F=FURN;
    // Bindings drop without any player condition, even if nobody moves.
    const fall=Math.max(0,Math.min(1,(t-.32)/.84));
    for(const pair of F.bonds){
      if(fall===1&&pair.parent!==F.inFire){
        F.inFire.attach(pair);
        pair.position.y=-.55;pair.rotation.set(.04,Math.random()*3,.03);
      }else if(fall<1){
        pair.scale.setScalar(1+.24*fall);
        pair.position.y=-.6*fall*fall;
      }
    }
    for(const [i,m] of F.coals.entries()){
      const k=.5+.5*Math.sin(i*.83+clock*3.33);
      m.scale.set(.47,.63+1.02*k,.49);
      m.rotation.z=.18*Math.sin(clock*4+i);
      m.position.y=.5*m.scale.y;
    }
    const dt=Math.min(.08,Math.max(0,t-(F.clock||0)));F.clock=t;
    if(F.point===F.path.length-1){x=5.5;z=24.4;}
    const dx=x-F.lead.x,dz=z-F.lead.y,d=Math.hypot(dx,dz);
    const k=Math.min(1,dt*4.25/(d||1));
    F.lead.x+=dx*k;F.lead.y+=dz*k;
    F.fourth.position.set(F.lead.x-2.4,1.12+.04*Math.sin(clock*3),F.lead.y-26-.51);
    F.fourth.rotation.y=d>.14?Math.atan2(dx,dz):.25;
    if(F.point>0){
      F.kingWalk=Math.min(1,F.kingWalk+dt*.63);
      const w=F.kingWalk;
      F.king.position.set(10.27-.69*w,.13,24.4+3.93*w);
      F.king.rotation.y=-1.55-.45*w;
      api.posePerson(F.king,{dt,expression:'wonder',stride:w<1?.72:0,talking:F.point>1,
        grip:w===1?[[.26,1.27,.49],[-.26,1.27,.49]]:null});
      F.view.focus[0]=2.4+.63*w;F.view.back=11.03+.95*w;
    }
  },

  // the bricks are done: the music plays, everyone must bow
  _music(api) {
    if (FURN.musicStarted) return; FURN.musicStarted = true;
    api.story([
      { art: '🎺', title: 'The king\'s golden image', text: 'That at what time ye hear the sound of the cornet, flute, harp, sackbut, psaltery, dulcimer, and all kinds of musick, ye fall down and worship the golden image that Nebuchadnezzar the king hath set up:', ref: 'Daniel 3:5' }
    ], () => { api.toast('🧍 You play the three friends. Stand in the circle without bowing!', 4500);
      FURN.bowed = true;
      FURN.crowd.forEach((m) => { m.rotation.x = -0.9; m.position.y = -0.2; });
      LEVEL._takeParts(api);
      api.sfx('fanfare');
    });
  },

  // they stood firm; the furnace; four in the fire
  _stood(api) {
    FURN.standZone.show(false);
    const pages=[
      { art:'👑',title:'The king demanded they bow. The friends answered', text: 'If it be so, our God whom we serve is able to deliver us from the burning fiery furnace, and he will deliver us out of thine hand, O king.', ref: 'Daniel 3:17' },
      { art: '✋', text: 'But if not, be it known unto thee, O king, that we will not serve thy gods, nor worship the golden image which thou hast set up.', ref: 'Daniel 3:18' },
      { art: '🔥', title: 'Seven times hotter! The heat killed the soldiers who threw them in. Then the king looked inside.', text: 'He answered and said, Lo, I see four men loose, walking in the midst of the fire, and they have no hurt; and the form of the fourth is like the Son of God.', ref: 'Daniel 3:25' }
    ];
    const enter=()=>LEVEL._enter(api);
    if(FURN.journey){
      // Let the family see the fourth figure before hearing the count.
      pages[2]={title:'Seven times hotter! The fire killed the soldiers who threw them in.',
        text:'The king ordered his strongest men to tie up the three friends. Still bound and fully dressed, the friends fell into the fire.',retelling:'Daniel 3:19–23'};
      FURN.answer=()=>api.story(pages,enter);
      FURN.hint='Go to the king in purple. Use Action to answer as the friends.';
      api.narrate('The three friends were accused. Furious, Nebuchadnezzar gave them one more chance to bow or face the furnace.','Daniel 3:8–15');
      api.refreshHUD();return;
    }
    if(api.storyPart('answer',()=>api.story([{...pages[2],title:'The king looked inside'}],enter)))return;
    api.story(pages,enter);
  },

  update(api, dt) {
    if(window.SQJourney&&!FURN.musicStarted&&api.near(...FURN.BUILD,5).length)LEVEL._music(api);
    if (!FURN.musicStarted && api.taskDone('bricks') && api.near(FURN.BUILD[0], FURN.BUILD[1], 4).length) LEVEL._music(api);
    if(window.SQJourney&&FURN.out&&!api.taskDone('see')&&(FURN.journey?FURN.checked:api.near(7,-10,3.4).length)){
      api.task('see');FURN.hint='';FURN.cast.end();LEVEL.sceneActionsOnly=false;
      FURN.three.forEach((m,i)=>{m.visible=true;m.position.set(9.8,0,-9.4+i*1.4);});
      api.toast('Daniel 3:27 · No singed hair, no burned coats, no smell of smoke!',4400);
    }
    // guards march back and forth across the square
    FURN.guards.forEach((g) => {
      g.t += dt;
      const x = Math.sin(g.t * g.sp / 12) * g.x0;
      const dir = Math.cos(g.t * g.sp / 12);
      g.m.position.set(x, api.terrain(x, g.z) + Math.abs(Math.sin(g.t * 7)) * 0.05, g.z);
      g.m.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      api.posePerson(g.m, { dt, stride: 0.7, expression: 'calm' });
      api.near(x,g.z,.95).forEach(p=>{
        if(p.pos.y<.85)api.hit(p,x,g.z,'bump','Jump over the guards!');
      });
    });
    // the furnace roars
    FURN.glow.intensity = 2 + Math.sin(api.time * 9) * 0.5;
    LEVEL._poses(api, dt);
    if (Math.random() < 0.15) api.puff(FURN.FURNACE[0] + 2, 5.2, FURN.FURNACE[1], 0x9ca3af, 3);
    if(FURN.waiting)LEVEL._takeParts(api);
    if(FURN.pending)LEVEL._enter(api);
    if(FURN.journey&&FURN.bowed&&!api.taskDone('stand')){
      const F=FURN;
      for(const [i,b] of F.beats.entries()){
        if(b.heard)continue;
        if(!api.near(b.x,b.z,1.33).some(p=>p.onGround&&Math.abs(p.pos.y-b.h)<.26))continue;
        b.heard=true;b.pad.material.color.setHex(0xb5ffeb);
        api.bell([0,2,4,7][i]);api.puff(b.x,b.h+.25,b.z,0xffdd83,6);
        if(F.beats.every(v=>v.heard)){
          api.teamDiscovery('dura-music','Above the music');
          api.bell(4,.14);api.bell(7,.32);
        }
      }
    }
    if(FURN.inside)LEVEL._walk(api);
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const c = ps[0].pos;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - c.x, a[2] - c.z) - Math.hypot(b[0] - c.x, b[2] - c.z))[0];
    if (!window.SQJourney&&!api.taskDone('bricks')) return near(FURN.bricks.filter((it) => !it.got).map((it) => [it.x, it.y + 1, it.z])) || null;
    if (!FURN.musicStarted) return [FURN.BUILD[0], 2, FURN.BUILD[1]];
    if (!api.taskDone('stand')) return [FURN.STAND[0], 1.5, FURN.STAND[1] + 2.2];
    if(FURN.answer)return [3,2,-12];
    if(FURN.inside){const [x,z]=FURN.path[FURN.point];return [x,1,z];}
    if (!FURN.out) return null;
    if(window.SQJourney)return [7,1,-10];
    if (FURN.officials.some((f) => f.state === 'follow')) return [FURN.FURNACE[0] - 5.5, 1.5, FURN.FURNACE[1] + 1];
    return near(FURN.officials.filter((f) => f.state === 'idle').map((f) => [f.pos.x, f.pos.y + 2, f.pos.z])) || null;
  },

  finale: {
    message: '✨ Everyone gather by the three friends!',
    beacon: [FURN.FURNACE[0] - 4.2, 3, FURN.FURNACE[1]],
    inZone(p) { return Math.hypot(p.pos.x - (FURN.FURNACE[0] - 5), p.pos.z - FURN.FURNACE[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !FURN.done) {
        FURN.done = true;
        api.story([
          { art: '👑', text: 'Then Nebuchadnezzar spake, and said, Blessed be the God of Shadrach, Meshach, and Abed-nego, who hath sent his angel, and delivered his servants that trusted in him,', ref: 'Daniel 3:28' },
          ...(api.shownRef('Isaiah 43:2') ? [] : [{ art: '💛', title: 'God was with them IN the fire', text: 'When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned; neither shall the flame kindle upon thee.', ref: 'Isaiah 43:2' }])
        ], () => { FURN.endT = api.time; });
      }
      return FURN.endT !== undefined && api.time - FURN.endT > 2;
    }
  }
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  FURN.journey=true;
  Object.assign(LEVEL.finale,{message:'Jump to the Bible behind the king.',beacon:[9,2,-21],inZone:p=>Math.hypot(p.pos.x-9,p.pos.z+21)<5});
}
