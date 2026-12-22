/* =====================================================================
 * LEVEL 7-4: THE CROSS  (Matthew 26-27; Luke 23; John 19)
 * ---------------------------------------------------------------------
 * In the live chapter the family follows Jesus, witnesses the arrest and
 * trial, and walks behind him with Simon. The market is an imagined route.
 * The lantern walk remains available to the standalone teaching fixture.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const CROSS = {
  lanterns: [],
  ROCK: [0, -33],
  SPOTS: [[3, 34], [-2, 22], [2, 11], [-1, -3], [2, -15], [-2, -25]]
};

function crossGround(z) {
  if (z > 30) return 3;                                // Jerusalem is up on the hill
  if (z > 10) return 3 - (30 - z) * 0.2;              // the slope down into the valley
  if (z > -8) return -1;                               // the valley and the brook
  if (z > -20) return -1 + (-8 - z) * 0.25;           // up the Mount of Olives
  return 2;
}

const LEVEL = {
  id: '7-4',
  bibleConnection: {"passage": "Matthew 26–27; Luke 23; John 19", "text": "Jesus was arrested, crucified and truly died for our sins; His body was buried in a tomb. The soldiers compelled Simon of Cyrene to carry the cross behind Jesus. The extra helpers are just for our game."},
  world: 'World 7-4',
  title: 'The Crucifixion of Jesus',
  time: 'night',
  solemn: true,
  decor: { grass: 65, flowers: 0, pebbles: 28 },
  reactive: false,
  life: false,
  artDirection: { textureStrength: .24, storyPlants: 8, ambientCount: 0, checkpointSigns: false },
  leafIcon: '🕯️',
  spawn: [0, 40],
  bounds: { minX: -18, maxX: 18, minZ: -44, maxZ: 44 },
  startMessage: 'Walk quietly with the disciples. Light the lanterns on the way to the garden.',

  intro: [
    { text: 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.', ref: 'Romans 5:8' },
    { text: 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.', ref: 'Isaiah 53:5' }
  ],

  introStory: [
    { art: '🌙', title: 'After the supper', text: 'Jesus went to the garden with His disciples. There He was arrested. Walk with the disciples, Simon and the people who saw Jesus buried.' }
  ],

  tasks: [
    { id: 'lanterns', icon: '🕯️', label: 'Light the lanterns', total: 6 }
  ],

  memoryVerse: { text: 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.', ref: 'Romans 5:8' },

  ending: {
    verse: { text: 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.', ref: 'Romans 5:8' },
    message: 'Jesus died on the cross for our sins. His body was buried in a tomb. But this is not the end of the story...'
  },

  quiz: [
    { q: 'Why did Jesus die on the cross?', ref: '1 Corinthians 15:3', options: ['For our sins', 'Because He had sinned', 'To earn points'], answer: 0, explain: 'Jesus never sinned. He died for our sins.' },
    { q: 'What happened to Jesus\' body after He died?', ref: 'Matthew 27:59–60', options: ['He was only sleeping', 'Joseph wrapped it and laid it in a tomb', 'It disappeared from the cross'], answer: 1, explain: 'Jesus really died. Joseph wrapped His body and laid it in a tomb.' },
    { q: 'What happened to the veil of the temple when Jesus died?', ref: 'Matthew 27:51', options: ['Nothing happened', 'It turned gold', 'It was torn from the top to the bottom'], answer: 2, explain: 'The temple veil was torn from top to bottom when Jesus died.' }
  ],

  music: {
    bpm: 64,
    notes: [57, 0, 0, 0, 60, 0, 0, 0, 64, 0, 62, 0, 60, 0, 0, 0,
            57, 0, 0, 0, 59, 0, 0, 0, 60, 0, 59, 0, 57, 0, 0, 0],
    bass: [45, 45, 41, 41, 43, 43, 40, 40]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = crossGround(z) + Math.sin(x * 0.4) * Math.cos(z * 0.3) * 0.12;
    h += Math.max(0, Math.abs(x) - 13) * 1.2;                          // valley sides
    if (Math.abs(z - 4) < 2.2) h -= 2.6 * Math.min(1, (2.2 - Math.abs(z - 4)) / 0.6);   // the Kidron brook
    return h;
  },

  groundColor(x, z, h) {
    if (Math.abs(z - 4) < 2.2 && h < -2) return 0x1e3a5f;
    if (z > 30) return Math.abs(x)<4.5?0x93846c:0x827963;   // stone street
    if (CROSS.streetCenter&&z < -62&&z > -159) return Math.abs(x-CROSS.streetCenter(z))<4.75?0x997d60:0x69594f;
    if (z < -6) return Math.abs(x)<3.6?0x79765b:Math.sin(x*.13+z*.09)>.3?0x657653:0x60704f;      // the olive grove
    return 0x6b6a4a;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const stone = 0x9c8c6c;

    // the house of the upper room beside the street, and the city wall with its gate
    api.box({ x: -10, z: 38, w: 7, d: 6, h: 4, y: 3, color: stone });
    [[-11, 30, 12], [11, 30, 12]].forEach(([x, z, w]) => api.box({ x, z, w, d: 1.6, h: 4, y: 3, color: 0x7d6f55 }));
    const arch = new T.Mesh(new T.BoxGeometry(10, 1, 1.8), api.mat(0x7d6f55)); arch.position.set(0, 3 + 4.5, 30); api.add(arch);

    // the Kidron brook with stepping stones
    const brook = new T.Mesh(new T.PlaneGeometry(40, 4.4), new T.MeshLambertMaterial({ color: 0x2b5c8a, transparent: true, opacity: 0.8 }));
    brook.rotation.x = -Math.PI / 2; brook.position.set(0, -1.7, 4); api.add(brook);
    api.hazard({ x: 0, z: 4, w: 40, d: 4.2 }, { maxY: -1.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! Use the stepping stones across the brook.' });
    [[-0.8, 5.6], [0.9, 4], [-0.6, 2.4]].forEach(([x, z]) => api.stump(x, z, 2.7, 0.9));

    // the olive grove
    [[-8, -8], [8, -10], [-11, -16], [10, -19], [-7, -22], [7, -27], [-10, -30], [11, -34], [-6, -38], [6, -40], [-12, -40], [12, -24]]
      .forEach(([x, z], i) => crossOlive(api, x, z, .85+(i%3)*.1));

    // the stone where Jesus prayed ("about a stone's cast", Luke 22:41)
    const rock = new T.Mesh(new T.DodecahedronGeometry(1.3, 0), api.mat(0x8a8478)); rock.scale.y = 0.6;
    rock.visible=!LEVEL.liveOpening;rock.position.set(CROSS.ROCK[0], api.terrain(CROSS.ROCK[0], CROSS.ROCK[1]) + 0.5, CROSS.ROCK[1] - 2); api.add(rock);

    // far away on a hill, out of reach: a plain cross (shown at the end of the walk)
    const hill = new T.Mesh(new T.SphereGeometry(10, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), api.mat(0x3d3a33));
    hill.scale.y = 0.5; hill.position.set(0, 0, -64); api.add(hill);
    const cross = new T.Group();
    const post = new T.Mesh(new T.BoxGeometry(0.6, 7, 0.6), api.texMat(0x53351e, 'wood')); post.position.y = 3.5; cross.add(post);
    const beam = new T.Mesh(new T.BoxGeometry(4, 0.6, 0.6), post.material); beam.position.y = 5.2; cross.add(beam);
    cross.position.set(0, 5, -64); cross.visible = false; api.add(cross);
    const hillFoot=new T.Mesh(new T.CylinderGeometry(9.8,13,28,24),api.mat(0x3d3a33));hillFoot.position.set(0,-14,-64);api.add(hillFoot);
    CROSS.cross = cross;CROSS.hill=hill;CROSS.foot=hillFoot;
    crossScenery(api);
    crossTableaux(api);
    CROSS.gardenView=api.camZone({minX:-18,maxX:18,minZ:-44,maxZ:-20,yaw:.15,height:9,back:19,focus:[0,3,-35],pull:.25});
    api.camZone({minX:-17,maxX:17,minZ:-5,maxZ:10,yaw:.25,height:11,back:17,focus:[0,-.4,4],pull:.2});
    api.camZone({minX:-17,maxX:17,minZ:29,maxZ:44,yaw:.15,height:10,back:17,focus:[0,4,31],pull:.2});

    if(LEVEL.liveOpening){
      for(const [x,z] of CROSS.SPOTS){
        const y=api.terrain(x,z);
        crossLantern(api,x+1.3,y,z);
        const pole=new T.Mesh(new T.CylinderGeometry(.071,.102,1.63,6),api.mat(0x503a2b));
        pole.position.set(x+1.3,y+.8,z);api.add(pole);
        const glass=new T.Mesh(new T.BoxGeometry(.34,.46,.34),new T.MeshBasicMaterial({color:0xffcf70}));
        glass.position.set(x+1.3,y+1.8,z);api.add(glass);api.addGlow(glass,0xffb454,1.46,.37);
      }
      return;
    }
    // lanterns to light along the way
    CROSS.SPOTS.forEach(([x, z], i) => {
      const y = api.terrain(x, z);
      const pole = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 1.6, 6), api.mat(0x3b2a1a)); pole.position.set(x + 1.3, y + 0.8, z); api.add(pole);
      const glass = new T.Mesh(new T.BoxGeometry(0.35, 0.45, 0.35), new T.MeshBasicMaterial({ color: 0x3f3f46 })); glass.position.set(x + 1.3, y + 1.8, z); api.add(glass);
      crossLantern(api,x+1.3,y,z);
      const L = { x, z, glass, lit: false };
      L.zone = api.zone({
        x, z, y, r: 1.6, time: 0.8, color: 0xfde68a,
        onDone() {
          L.lit = true; glass.material.color.setHex(0xfde047);
          const light = new T.PointLight(0xffd58a, 0.9, 9, 2); light.position.set(x + 1.3, y + 1.9, z); api.add(light);
          api.task('lanterns');
        }
      });
      if (i > 0) L.zone.show(false);                                  // one at a time, in order
      CROSS.lanterns.push(L);
    });
  },

  update(api,dt) {
    CROSS.friends.forEach(p=>api.posePerson(p,{dt,expression:'worry',headPitch:.12}));
    // the next lantern appears when the last one is lit
    const next = CROSS.lanterns.find((l) => !l.lit);
    if (next && !next.zone.visible) next.zone.show(true);
  },

  readingShot(api,page){
    if(page.scene==='cross')return [0,7,-64,15,.13];
    if(page.scene==='veil')return [0,6.35,-58,10,.08];
    if(page.scene==='burial')return [0,5,-57,11,.18];
    return null;
  },
  animateReading(api,page,age,gentle){
    if(page.scene==='veil'&&CROSS.panels&&!CROSS.parted){
      CROSS.parted=gentle||age>=1.6;
      for(const {mesh,sd,rest} of CROSS.panels){
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const height=rest[3*i+1];
          const u=gentle?1:Math.max(0,Math.min(1,(age-(5.7-height)*.19)*2.25));
          const x=rest[3*i],inside=1-Math.min(1,Math.abs(x)/2.8);
          const edge=.33+.55*(height/5.7)+.07*Math.sin(height*12)+.045*Math.cos(height*27+sd);
          pos.setX(i,x+sd*inside*edge*u);
          pos.setZ(i,rest[3*i+2]+.16*inside*Math.sin(Math.PI*u));
        }
        pos.needsUpdate=true;mesh.geometry.computeVertexNormals();
      }
    }
    if(CROSS.sceneLight&&page.scene==='cross'){
      CROSS.sceneLight.intensity=page.title==='Jesus died on the cross'?(gentle ? .35:1.3-.95*Math.min(1,age/2.2)):1.3;
    }
    if(CROSS.horizon)CROSS.horizon.material.color.setScalar(page.scene==='cross'?.16+.61*CROSS.sceneLight.intensity:.42);
    if(page.scene!=='burial'||!CROSS.burial)return;
    const stone=CROSS.stone;
    const f=gentle?1:Math.min(1,age/2.4);
    stone.position.x=3.2*(1-f*f*(3-2*f));stone.rotation.y=-stone.position.x/1.65;
  },
  storyScene(api,page) {
    if(!CROSS.gathered)return;
    CROSS.sceneLight.intensity=1.3;CROSS.parted=false;
    for(const {mesh,rest} of CROSS.panels||[]){mesh.geometry.attributes.position.array.set(rest);mesh.geometry.attributes.position.needsUpdate=true;}
    const stone=CROSS.stone;stone.position.x=0;stone.rotation.y=0;
    const scene=page&&page.scene||'garden';CROSS.readingScene=page?scene:null;
    CROSS.cross.visible=scene==='cross'||!page;
    CROSS.otherCrosses.visible=scene==='cross';CROSS.horizon.visible=!!page&&scene!=='garden';
    CROSS.veil.visible=scene==='veil';CROSS.burial.visible=scene==='burial';CROSS.sceneLight.visible=!!page&&scene!=='garden';
    const view=scene==='garden'?{yaw:.15,height:9,back:19,focus:[0,3,-35],pull:.25}:{yaw:0,height:10,back:25,focus:[12,6,-53],pull:.52};
    Object.assign(CROSS.gardenView,view);
  },

  objective(api) {
    const L = CROSS.lanterns.find((l) => !l.lit);
    if (L) return [L.x, api.terrain(L.x, L.z) + 1, L.z];
    return [CROSS.ROCK[0], api.terrain(CROSS.ROCK[0], CROSS.ROCK[1]) + 1.5, CROSS.ROCK[1]];
  },

  finale: {
    message: '🌿 Everyone gather quietly by the stone in the garden.',
    beacon: [0, 4, -33],
    inZone(p) { return Math.hypot(p.pos.x - CROSS.ROCK[0], p.pos.z - CROSS.ROCK[1]) < 5; },
    onUpdate(api, t) {
      if(!CROSS.gathered){const ps=api.players();if(!ps.length||!ps.every(p=>!p.bubble&&LEVEL.finale.inZone(p)))return false;CROSS.gathered=true;api.finishCaption(false,false);}
      if (t > 0.5 && !CROSS.told) {
        CROSS.told = true;
        api.music(false);                                                // quiet
        CROSS.cross.visible = true;
        api.story([
          ...(!LEVEL.liveOpening?[{ scene:'garden', art: '🙏', title: 'In the garden, before the soldiers came', text: 'And he went a little further, and fell on his face, and prayed, saying, O my Father, if it be possible, let this cup pass from me: nevertheless not as I will, but as thou wilt.', ref: 'Matthew 26:39', connection:{passage:'Matthew 26:47–27:26',text:'Jesus was betrayed, arrested and condemned to death. He had done no sin.'} }]:[]),
          { scene:'cross', art: '✝️', title: 'The cross', text: 'And he bearing his cross went forth into a place called the place of a skull, which is called in the Hebrew Golgotha: Where they crucified him, and two other with him, on either side one, and Jesus in the midst.', ref: 'John 19:17–18' },
          { scene:'cross', art: '💛', title: 'Jesus forgave', text: 'Then said Jesus, Father, forgive them; for they know not what they do.', ref: 'Luke 23:34' },
          { scene:'cross', art: '❓', title: 'Why did Jesus die?', text: 'Jesus never sinned. We have all sinned, and sin separates us from God. Jesus took the punishment for our sins in our place. He really died on the cross. His body was buried in a tomb.' },
          { scene:'cross', art: '📜', text: 'But he was wounded for our transgressions, he was bruised for our iniquities: the chastisement of our peace was upon him; and with his stripes we are healed.', ref: 'Isaiah 53:5' },
          ...(api.shownRef('Romans 5:8') ? [] : [{ scene:'cross', art: '❤️', text: 'But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.', ref: 'Romans 5:8' }]),
          { scene:'cross', art: '🕯️', title: 'Jesus died on the cross', text: 'When Jesus therefore had received the vinegar, he said, It is finished: and he bowed his head, and gave up the ghost.', ref: 'John 19:30' },
          { scene:'veil', art: '🚪', title: 'The veil was torn: the way back to God is open!', text: 'And, behold, the veil of the temple was rent in twain from the top to the bottom;', ref: 'Matthew 27:51' },
          { scene:'burial', art: '🪨', title: 'Jesus was buried in a tomb', text: 'And when Joseph had taken the body, he wrapped it in a clean linen cloth, And laid it in his own new tomb, which he had hewn out in the rock: and he rolled a great stone to the door of the sepulchre, and departed.', ref: 'Matthew 27:59–60' }
        ], () => { CROSS.endT = api.time; });
      }
      return CROSS.endT !== undefined && api.time - CROSS.endT > 3;
    }
  }
};


// Authored scenery has no collision: the six original supports and every tree trunk stay put.
function crossOlive(api,x,z,s) {
  const T=api.THREE,t=api.tree(x,z,s,0x7a8f5c);t.clear();t.scale.setScalar(1);
  const g=new T.Group(),wood=api.texMat(0x77705b,'wood'),leaf=api.texMat(0x758466,'leaves');
  const branch=(a,b,r1,r2)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av),m=new T.Mesh(new T.CylinderGeometry(r2,r1,v.length(),8),wood);m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(m);};
  branch([0,0,0],[.12,2,0],.32,.22);branch([.12,1.25,0],[-.9,2.8,.1],.19,.08);branch([.12,1.7,0],[1,2.9,-.3],.17,.07);branch([.1,1.9,0],[0,3.4,.55],.16,.07);
  [[-.9,2.9,.1,1.3],[1,3,-.3,1.3],[0,3.6,.55,1.45],[.2,3.05,-.7,1.2]].forEach(([a,b,c,r])=>{const m=new T.Mesh(new T.SphereGeometry(r,12,8),leaf);m.scale.set(1,.48,.85);m.position.set(a,b,c);g.add(m);});
  g.scale.setScalar(s);api.scenery(g);t.add(g);return t;
}
function crossScenery(api) {
  const T=api.THREE,g=new T.Group();g.name='jerusalem-night-stonework';
  const block=(x,y,z,w,h,d,c,tex='stone')=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.texMat(c,tex));m.position.set(x,y,z);g.add(m);return m;};
  // Courses hug the old walls. The full ten-unit gate and house footprint remain clear.
  for(const side of [-1,1])for(let row=0;row<5;row++)for(let i=0;i<7;i++){const x=side*(5.1+i*1.7+.8);if(Math.abs(x)>16.7)continue;block(x,3.4+row*.73,30.83,1.62,.67,.10,row%2?0x9d9076:0xa6987d);}
  for(const x of [-5.15,5.15])block(x,5.05,30.88,.28,3.9,.22,0xb9aa8c);
  block(0,8.1,30,10.3,.25,1.9,0xaa997c);block(-10,7.07,38,6.9,.12,5.9,0xa79677);
  for(const x of [-11.55,-8.45]){block(x,4.8,41.035,1,1.1,.05,0x342f29,'wood');block(x,4.8,41.075,.78,.85,.035,0xd3aa61,'wood');}
  block(-10,4.15,41.04,1.3,2.3,.08,0x614e38,'wood');
  for(const x of [-10.78,-9.22])block(x,4.25,41.1,.2,2.5,.14,0xc0af8c);block(-10,5.6,41.1,1.8,.25,.14,0xc0af8c);
  // Thin paving stays at terrain height; it introduces no raised landing or false objective.
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=(j-1.5)*1.8,z=32+i*1.65;block(x,api.terrain(x,z)+.018,z,1.73,.025,1.57,(i+j)%3?0x978970:0xa2957c,'paving');}
  api.scenery(g);CROSS.cityDress=g;
  const light=new T.PointLight(0xffc77d,.7,12,2);light.position.set(-10,5.4,42);api.add(light);
  CROSS.friends=[[-4.1,-32.5],[4,-34.8]].map(([x,z],i)=>{const m=api.storyPerson(i?0x797367:0x6b776e,0xbaa888,1,{register:false,beard:true});m.position.set(x,api.terrain(x,z),z);m.rotation.y=i?-.55:.6;api.add(m);return m;});
}
function crossLantern(api,x,y,z) {
  const T=api.THREE,g=new T.Group();g.name='garden-lantern-frame';
  const material=api.texMat(0x6e624d,'wood');
  for(const h of [1.55,2.06]){const m=new T.Mesh(new T.BoxGeometry(.48,.09,.48),material);m.position.set(x,y+h,z);g.add(m);}
  for(const dx of [-.21,.21])for(const dz of [-.21,.21]){const m=new T.Mesh(new T.BoxGeometry(.045,.52,.045),material);m.position.set(x+dx,y+1.8,z+dz);g.add(m);}
  api.scenery(g);
}
function crossTableaux(api) {
  const T=api.THREE,wood=api.texMat(0x4d3c2e,'wood'),stone=api.texMat(0x938b7b,'stone');
  const lamp=new T.PointLight(0xffe3b0,1.3,45,2);lamp.position.set(0,12,-46);lamp.visible=false;api.add(lamp);CROSS.sceneLight=lamp;
  // A quiet horizon separates the wooden silhouettes from the night sky.
  const sky=new T.PlaneGeometry(100,48,1,12),tones=[];
  for(let i=0;i<sky.attributes.position.count;i++){
    const y=sky.attributes.position.getY(i);
    const c=new T.Color(0x1c2545).lerp(new T.Color(0xd38b68),Math.exp(-Math.pow((y+6)/7.8,2)));
    tones.push(c.r,c.g,c.b);
  }
  sky.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const backdrop=new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,fog:false}));
  backdrop.position.set(0,10,-76);backdrop.visible=false;CROSS.horizon=backdrop;api.add(backdrop);
  const crosses=new T.Group();crosses.name='two-other-crosses';
  for(const sd of [-1,1]){const g=new T.Group();for(const [w,h,y]of [[.4,5.7,2.85],[3,.4,4.3]]){const m=new T.Mesh(new T.BoxGeometry(w,h,.4),wood);m.position.y=y;g.add(m);}g.position.set(sd*4.3,4.3,-64+sd);crosses.add(g);}api.scenery(crosses);crosses.visible=false;CROSS.otherCrosses=crosses;
  // The veil and sealed tomb are symbolic story views beyond the playable garden, never new tasks.
  const veil=new T.Group();veil.name='torn-temple-veil';veil.position.set(0,3.4,-58);
  for(const sd of [-1,1]){const pillar=new T.Mesh(new T.BoxGeometry(.8,6,.8),stone);pillar.position.set(sd*3.2,3,0);veil.add(pillar);
    // Both halves meet at the top seam before the tear. Vertical pleats
    // carry through to the hem, with enough rows for a travelling edge.
    const geo=new T.PlaneGeometry(2.8,5.35,32,32),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)+sd*1.4,y=pos.getY(i)+3.025;
      pos.setXYZ(i,x,y,.12*Math.sin(x*10.2)+.045*Math.sin(x*20.4+y*.18));
    }
    geo.computeVertexNormals();
    const m=new T.Mesh(geo,api.texMat(0x823e6a,'cloth').clone());
    m.material.side=T.DoubleSide;m.position.z=.5;
    (CROSS.panels||(CROSS.panels=[])).push({mesh:m,sd,rest:pos.array.slice()});
    for(const y of [.28,.51,5.54,5.79]){
      const rim=new T.Mesh(new T.BoxGeometry(.98,.12,1.14),api.mat(0xb59253));
      rim.position.set(sd*3.2,y,0);veil.add(rim);
    }
  }
  const recess=new T.Mesh(new T.PlaneGeometry(6.1,5.65),new T.MeshBasicMaterial({color:0xf3cd8d}));
  recess.position.set(0,3.06,-.54);veil.add(recess);
  const lintel=new T.Mesh(new T.BoxGeometry(7.2,.6,1),stone);lintel.position.y=6;veil.add(lintel);api.scenery(veil);
  // Attach the moving cloth after batching the fixed pillars and trim.
  for(const panel of CROSS.panels)veil.add(panel.mesh);
  veil.visible=false;CROSS.veil=veil;
  const burial=new T.Group();burial.name='sealed-burial-tomb';burial.position.set(0,3.4,-58);
  [[0,1.7,0,4,2.5,2],[-2.7,1.2,.1,2,1.7,1.6],[2.7,1.1,-.3,2,1.7,1.7]].forEach(([x,y,z,a,b,c])=>{const m=new T.Mesh(new T.DodecahedronGeometry(1,1),stone);m.position.set(x,y,z);m.scale.set(a,b,c);burial.add(m);});
  // A recessed doorway and threshold make the direction of sealing clear.
  const opening=new T.Shape();
  opening.moveTo(-.93,.47);opening.lineTo(-.93,1.89);
  opening.absarc(0,1.89,.93,Math.PI,0,true);opening.lineTo(.93,.47);opening.closePath();
  const door=new T.Mesh(new T.ShapeGeometry(opening),new T.MeshBasicMaterial({color:0x211c1b,side:T.DoubleSide}));
  door.position.z=2.06;burial.add(door);
  const threshold=new T.Mesh(new T.BoxGeometry(7.6,.42,1.5),stone);
  threshold.position.set(.35,.01,2.22);burial.add(threshold);
  const disc=new T.Mesh(new T.CylinderGeometry(1.65,1.65,.5,24),api.texMat(0xb1a38d,'stone'));disc.rotation.x=Math.PI/2;disc.position.set(0,1.85,2.38);api.scenery(burial);burial.add(disc);CROSS.stone=disc;burial.visible=false;CROSS.burial=burial;
}

// The chapter uses the same free camera, terrain, jumping and party as the rest
// of the campaign. The path compresses distances and time, never the outcome.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;
  const extra=132;
  LEVEL.bounds.minZ=-193;
  CROSS.ROCK[1]-=extra;LEVEL.finale.beacon[2]-=extra;
  const shot=LEVEL.readingShot;
  LEVEL.readingShot=function(api,page){if(page.scene==='resting')return [-7,5.35,-182,9,.28];const view=shot(api,page);if(view)view[2]-=extra;return view;};
  const ground=LEVEL.terrain;
  LEVEL.terrain=(x,z)=>ground(x,z)+Math.min(2,Math.max(0,(-z-25)*.049));
  LEVEL.walkFactor=p=>{
    const r=CROSS.road;
    if(r?.stage!==5)return 1;
    if(p===r.lead||p===r.helper)return r.helper?.66:.47;
    return 1;
  };
  LEVEL.playHint=()=>{
    const r=CROSS.road;
    if(!r)return '';
    if(r.stage===5)return r.street.hint();
    return ['Cross the brook · Join Jesus under the olives','Follow the guards toward the fire',
      'Go to Peter by the fire','Go toward Pilate · Take the court steps or the road','Action beside Simon’s cross',
      '',r.watch?'Walk with the women to the garden tomb':'','Jump onto the Bible beyond the garden'][r.stage]||'';
  };
  LEVEL.onPlay=api=>{
    CROSS.road.disciples=api.storyCast(['Disciple','Follower 1','Follower 2','Follower 3'].map((name,i)=>({
      name,robe:[0x7969a4,0x9f7358,0x537c84,0x674958][i],scarf:0xe1c9a7
    })),{pose:()=>({expression:'worry'})});
  };

  LEVEL.startMessage='Follow Jesus across the Kidron brook. Jump across the stones.';
  LEVEL.tasks=[
    {id:'watch',label:'Join Jesus among the olives',total:1,icon:'🌙'},
    {id:'trial',label:'Find Peter by the courtyard fire',total:1,icon:'🔥',lockedUntil:'watch'},
    {id:'carry',label:'As Simon, carry the cross behind Jesus',total:1,icon:'✝',lockedUntil:'trial'},
    {id:'tomb',label:'See where Jesus was buried',total:1,icon:'🌿',lockedUntil:'carry'}
  ];
  // Put the account before the finish. The family can walk to the burial
  // garden in the women's place. No button or score governs Jesus' death.
  LEVEL.finale={
    message:'Jump onto the Bible beyond the garden.',
    beacon:[7.4,4,-184],
    inZone:p=>Math.hypot(p.pos.x-7.4,p.pos.z+184)<4.3,
    onUpdate:(_,t)=>t>.65
  };
  const show=LEVEL.storyScene;
  LEVEL.storyScene=function(api,page){
    show(api,page);
    if(!page||page.scene==='resting'){
      // Camera zones use the extended street coordinates during the live chapter.
      Object.assign(CROSS.gardenView,{minZ:-192,height:6.6,back:11.65,yaw:0,pull:0,focus:null});
    }
    if((!page||page.scene==='resting')&&CROSS.road?.watch){
      CROSS.burial.visible=true;CROSS.otherCrosses.visible=true;
      CROSS.horizon.visible=true;CROSS.stone.position.x=CROSS.road.sealed?0:3.2;
    }
  };
  const build=LEVEL.build;
  LEVEL.build=function(api){
    build.call(this,api);
    const T=api.THREE;
    // Keep the party close enough to see faces and who bears the wood.
    // Camera zones retain free look and the shared-camera zoom for siblings.
    api.camZone({minX:-14,maxX:14,minZ:-11,maxZ:-5,yaw:-.54,height:5.4,back:10.8,focus:[1,0,-6],pull:.29});
    api.camZone({minX:-14,maxX:14,minZ:-20,maxZ:-11,yaw:.39,height:6.5,back:12,focus:[0,2,-17],pull:.2});
    Object.assign(CROSS.gardenView,{yaw:-.47,height:6.35,back:12.8,pull:.12});
    for(const mesh of [CROSS.hill,CROSS.foot,CROSS.cross,CROSS.otherCrosses,CROSS.veil,CROSS.burial,CROSS.sceneLight,CROSS.horizon])mesh.position.z-=extra;
    CROSS.friends.forEach(m=>{m.position.z-=extra;m.position.y=api.terrain(m.position.x,m.position.z);});
    const state=CROSS.road={stage:0,elapsed:0};
    const actor=(name,x,z,robe,scarf)=>{
      const m=api.storyPerson(robe,scarf,1.12,{witness:name,register:false,beard:name!=='Mourner',skin:0xab6743});
      m.name=name;m.position.set(x,api.terrain(x,z),z);api.add(m);return m;
    };
    const jesus=state.jesus=actor('Jesus',.7,35,0xf9eacb,0xdfbe91);
    const sleepers=[-1,1].map(d=>actor('Disciple',d*3,-4,0x6e675c,0xad9678));
    const judas=actor('Judas',10,-10,0x89574a,0x5e4849);
    const guards=[-1,1].map((d,i)=>{
      const m=actor('Guard',10,-10,0x4b555e,0x894632);
      const staff=new T.Mesh(new T.CylinderGeometry(.048,.064,2.52,7),api.texMat(0x5a3b29,'wood'));
      staff.position.set(d*.65,1.24,0);m.add(staff);
      const flame=new T.Mesh(new T.SphereGeometry(.146,7,5),new T.MeshBasicMaterial({color:0xffbc48}));
      flame.position.set(d*.65,2.52,0);flame.scale.y=1.85;m.add(flame);
      return m;
    });
    const questioners=[[-4.75,-14.5],[-3,-16.5],[-.45,-16.75]].map(([x,z],i)=>{
      const m=api.storyPerson([0x997a52,0x734875,0x405772][i],0xcfc593,.99,{register:false,beard:!!i});
      m.position.set(x,api.terrain(x,z),z);m.rotation.y=Math.atan2(-2-x,-15-z);m.visible=false;api.add(m);return m;
    });
    state.paths=[[3,26,.87],[5.4,21.8,1.25],[4.6,17.5,1.5],[2,13.1,.81]].map(([x,z,h])=>{
      const y=api.terrain(x,z);
      api.box({x,z,y:y-.42,w:3.3,d:3.4,h:h+.42,color:0x978873,tex:'stone',house:false});
      const lamp=new T.Mesh(new T.CylinderGeometry(.16,.28,.35,9),api.mat(0xaa7546));
      lamp.position.set(x+1.12,y+h+.18,z+.84);api.add(lamp);
      const wick=new T.Mesh(new T.SphereGeometry(.13,7,4),new T.MeshBasicMaterial({color:0xffd894}));
      wick.position.set(0,.29,0);lamp.add(wick);wick.scale.y=1.75;
      return {x,z,h:y+h};
    });
    // A spectator can cross the two landings to hear about Barabbas.
    for(const [x,z,h] of [[-5.15,-17.35,.78],[-6.25,-20,1.45]]){
      api.box({x,z,w:2.65,d:2.55,h,color:0xb49b7a,tex:'stone',house:false});
    }
    const prisoner=actor('Barabbas',-5.6,-21,0x885547,0x97754a);prisoner.visible=false;
    const peter=actor('Peter',-2,-15,0x387280,0xe0c898);
    const governor=actor('Pilate',-3.7,-21,0x8b3146,0xe5c77b);
    governor.visible=false;governor.rotation.y=1.12;
    const court=new T.Group();
    const masonry=(x,y,z,w,h,depth,c)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,depth),api.texMat(c,'stone'));
      m.position.set(x,y,z);court.add(m);
    };
    for(const d of [-1,1]){
      const x=d*6.8;
      for(let j=0;j<4;j++)masonry(x,2.32+j*.63,-23,5.2,.61,.89,j%2?0xaa8e76:0xbb9874);
      for(let k=0;k<3;k++){
        const X=x+d*(k-1)*2.23;
        masonry(X,3.69,-22.46,.42,3.42,.47,0xeee0be);
        masonry(X,5.31,-22.46,.71,.26,.72,0xffcc78);
      }
      masonry(x,5.64,-22.78,5.72,.45,1.55,0x9a6553);
      masonry(x,4.38,-22.48,4,.29,.2,0x743142);
      for(let k=0;k<3;k++)masonry(x,2.11+k*.21,-21.8-k*.4,4.41,.21,1.1,0xceaf91);
    }
    api.scenery(court);
    const fire=new T.Group();fire.position.set(-3.45,api.terrain(-3.45,-15),-15);api.add(fire);
    for(let j=0;j<9;j++){
      const coal=new T.Mesh(new T.DodecahedronGeometry(.22,0),api.mat(0x614942));
      coal.position.set(.61*Math.sin(j*.7),.1,.61*Math.cos(j*.7));fire.add(coal);
    }
    const glow=new T.PointLight(0xff993b,1.7,6);glow.position.y=.87;fire.add(glow);
    for(let j=-1;j<=1;j++){
      const flame=new T.Mesh(new T.ConeGeometry(.24,.85,7),new T.MeshBasicMaterial({color:j?0xff932a:0xffdf64}));
      flame.position.set(j*.25,.46-.11*Math.abs(j),0);fire.add(flame);
    }
    const beam=state.beam=new T.Group(),wood=api.texMat(0xab7140,'wood');
    for(const [w,h,z] of [[.29,4.45,0],[2.86,.28,-.95]]){
      const piece=new T.Mesh(new T.BoxGeometry(w,.23,h),wood);
      piece.position.z=z;piece.castShadow=true;beam.add(piece);
    }
    api.add(beam);
    for(const m of [judas,...guards,peter,fire,beam])m.visible=false;
    CROSS.friends.forEach(m=>m.visible=false);
    state.street=crossStreet(api,state,actor);
    crossWitnesses(api,state,actor);
    const at=(x,z,label,stage,fn)=>api.interact({x,z,r:3,priority:35,label:p=>api.players().some(q=>q!==p&&q.pos.distanceTo(p.pos)>9)?label+' + bring team':label,
      available:()=>state.stage===stage,use(p){
        if(state.stage!==stage)return;
        api.regroupAt(p,9);this.remove();state.stage++;state.elapsed=0;fn(p);
      }});
    at(1,-6,'Keep watch with Jesus',0,()=>{
      api.task('watch');
      jesus.position.set(1,api.terrain(1,-6),-6);
      for(const m of [judas,...guards])m.visible=true;
      api.narrate('Jesus prayed that his Father’s will be done. The disciples fell asleep. Judas led an armed crowd into the garden.','Matthew 26:36–49');
    });
    at(-2,-15,'Join Peter by the fire',2,()=>{
      api.task('trial');
      questioners.forEach(m=>m.visible=true);
      api.narrate('Peter denied knowing Jesus three times. A rooster crowed. Peter remembered Jesus’ words and wept bitterly.','Luke 22:54–62');
    });
    at(2,-21,'Take up the cross as Simon',4,p=>{
      prisoner.visible=false;state.disciples.end();
      state.lead=p;
      Object.assign(CROSS.gardenView,{minZ:-171,yaw:.38,height:5.1,back:9.8,focus:null});
      state.street.open();

      state.cast=api.storyCast([{name:'Simon of Cyrene',robe:0x44657e,scarf:0xe2bc79}],{
        assign(i,party){if(!party.includes(state.lead))state.lead=party[0];return state.lead;},
        pose:()=>({grip:[[.19,1.29,.39],[.54,1.16,.19]],expression:'worry',headPitch:.18})
      });
      api.narrate('Soldiers forced Simon of Cyrene to carry the cross behind Jesus. Only in our game, friends can help carry and clear the street.','Luke 23:26–27');
    });
    state.tick=dt=>{
      const ps=api.players().filter(p=>!p.bubble);
      if(!ps.length)return;
      state.elapsed+=dt;
      const t=state.elapsed,front=Math.min(...ps.map(p=>p.pos.z)),s=state.stage;
      const move=(m,x,z)=>{
        const d=Math.hypot(m.position.x-x,m.position.z-z);
        if(d>.04)m.rotation.y=Math.atan2(x-m.position.x,z-m.position.z);
        m.position.set(x,api.terrain(x,z),z);
        api.posePerson(m,{dt,stride:d>.005?1:0,expression:'worry'});
      };
      sleepers.forEach((m,i)=>{
        m.visible=s<2;
        if(!m.visible)return;
        const slumber=s===1?Math.max(0,1-(t-2)*.4):Math.min(1,Math.max(0,(8-front)*.125));
        m.rotation.z=(i?1:-1)*slumber*1.33;
        m.position.y=api.terrain(m.position.x,m.position.z)+.28*slumber;
        api.posePerson(m,{dt,headPitch:.36*slumber,expression:'worry'});
      });
      if(s===0){
        for(const a of state.paths)if(!a.passed&&ps.some(p=>p.onGround&&Math.abs(p.pos.y-a.h)<.1&&Math.hypot(p.pos.x-a.x,p.pos.z-a.z)<1.8)){
          a.passed=true;
          if(a===state.paths[0])api.narrate('After singing a hymn they went out to the Mount of Olives. Jesus told them they would all fall away that night.','Matthew 26:30–31');
          if(a===state.paths[2])api.narrate('Peter said he would never deny Jesus. Jesus told him he would deny him three times before the rooster crowed.','Matthew 26:33–35');
        }
        const z=Math.max(-6,Math.min(jesus.position.z,Math.max(front-4,jesus.position.z-dt*9)));
        move(jesus,Math.abs(z-4)<3?Math.cos((z-4)*1.96)*.8:1,z);
        if(Math.abs(z-4)<3)jesus.position.y=api.groundAt(jesus.position.x,z);
        if(z===-6){jesus.rotation.y=1.93;api.posePerson(jesus,{dt,headPitch:.42,expression:'worry'});}
      }else if(s===1){
        const u=Math.min(1,t/3);
        jesus.rotation.y=1.55;api.posePerson(jesus,{dt,headPitch:.35*(1-u),expression:'worry'});
        move(judas,9-7.22*u,-9+3*u);
        guards.forEach((m,i)=>move(m,10-6.7*u,-11+4*u+i*2));
        // Following the guards brings the story forward. A child still at
        // the olive trees can stay and watch the full approach.
        if(t>5.5||t>3.05&&front<-10){
          state.stage=2;peter.visible=fire.visible=true;
          api.narrate('Judas betrayed Jesus with a kiss. Jesus stopped the sword and healed the wounded ear. The guards arrested him. Peter followed at a distance.','Matthew 26:48–56 · Luke 22:50–54');
        }
      }else if(s<=4){
        judas.visible=false;
        governor.visible=s>=3;
        if(s>=3){
          const spoke=Math.min(2,Math.floor(t/1.13));
          questioners.forEach((m,i)=>api.posePerson(m,{dt,talking:spoke===i&&s===3,expression:'listen'}));
          const person=questioners[spoke];
          peter.rotation.y=Math.atan2(person.position.x+2,person.position.z+15);
          if(!state.pardon&&ps.some(p=>p.onGround&&p.pos.y>2.74&&Math.hypot(p.pos.x+6.25,p.pos.z+20)<1.78)){
            state.pardon=true;state.releaseAt=t;prisoner.visible=true;
            api.narrate('Pilate found no guilt in Jesus. The crowd asked for Barabbas, who had been imprisoned for rebellion and murder. Pilate released him.','Luke 23:13–25');
          }
          if(prisoner.visible)move(prisoner,-6.25-Math.min(7,(t-state.releaseAt)*2.45),-20.7);
        }
        if(governor.visible)api.posePerson(governor,{dt,talking:t>3.6,headPitch:-.06,expression:'worry'});
        const z=Math.max(-22,jesus.position.z-dt*3.5);
        move(jesus,2,z);
        guards.forEach((m,i)=>move(m,i?3.45:.55,z+.45));
        glow.intensity=SQ.state.gentleMotion?1.7:1.76+.16*Math.sin(t*8);
        api.posePerson(peter,{dt,headPitch:s===3?.48:.1,expression:'worry'});
        if(s===3&&(t>5||t>3.5&&front<-19.4)&&z<=-21){
          state.stage=4;beam.visible=true;
          beam.position.set(2.55,api.terrain(2,-22)+1.29,-22);beam.rotation.x=.48;
          CROSS.horizon.visible=true;
          api.narrate('Pilate handed Jesus over to be crucified. The soldiers beat him and mocked him. Jesus went out carrying his cross.','Matthew 27:26–31 · John 19:17');
        }
      }else if(s===5){
        const p=ps.includes(state.lead)?state.lead:ps[0];
        state.lead=p;
        const route=state.street;
        route.tick(dt,p);
        const z=Math.max(-168,Math.min(jesus.position.z,Math.max(p.pos.z-5.4,jesus.position.z-dt*7,route.processionLimit())));
        move(jesus,route.center(z),z);
        if(z< -62)jesus.position.y=api.groundAt(jesus.position.x,z);
        if(z<=-77&&z>=-82){
          jesus.rotation.y=Math.atan2(11.8-jesus.position.x,-80-z);
          api.posePerson(jesus,{dt,talking:true,expression:'worry'});
        }
        guards.forEach((m,i)=>{
          move(m,route.center(z-.85)+(i?1.55:-1.55),z-.85);
          if(z< -62)m.position.y=api.groundAt(m.position.x,z-.85);
        });
        governor.visible=false;
        if(route.done()&&Math.hypot(p.pos.x,p.pos.z+165)<3.6&&z<=-164){
          route.finish();
          state.stage=6;state.cast.end();beam.visible=false;
          for(const m of [jesus,...guards])m.visible=false;
          CROSS.friends.forEach(m=>m.visible=true);api.task('carry');
          state.atHill();
        }
      }
    };
  };
  LEVEL.update=(api,dt)=>{
    const r=CROSS.road;
    if(r.stage>=6)return r.observe(dt);
    r.tick(dt);
  };
  LEVEL.objective=api=>{
    if(CROSS.road.stage===5)return CROSS.road.street.target();
    if(CROSS.road.stage>=6)return CROSS.road.sealed?[7.4,5,-184]:[-6,5,-178];
    const [x,z]=[[1,-6],[1,-6],[-2,-15],[-2,-15],[2,-21],[0,-165],[0,-165]][CROSS.road.stage];
    return [x,api.terrain(x,z)+1,z];
  };
}

// Luke 23:26–28. The crowd follows Jesus. The donkey, cart and assisting
// traveler are optional dramatic details of the game, never part of the text.
function crossStreet(api,r,actor){
  const T=api.THREE,ground=api.terrain;
  // Distance down the road and the horizontal centre of each bend.
  const turns=[[62,1.65*Math.sin(-40*.195)],[72,8],[80,8],[96,-8],[104,-8],[117,5],[124,5],[135,-6],[143,-6],[150,0]];
  const center=z=>{
    if(z>=-62)return 1.65*Math.sin((z+22)*.195);
    for(let i=1;i<turns.length;i++){
      const [a,x]=turns[i-1],[b,y]=turns[i];
      if(-z<=b)return x+(y-x)*(-z-a)/(b-a);
    }
    return 0;
  };
  CROSS.streetCenter=center;
  const road=new T.Group();road.name='Jerusalem street';api.add(road);
  const piece=(parent,x,y,z,w,h,d,color,tex='wood')=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.texMat(color,tex));
    m.position.set(x,y,z);parent.add(m);return m;
  };
  const path=[-32,-44,-56],cloth=[0x984755,0x436e7d,0xad7938,0x6a637f];
  const crowd=[],houses=[];
  for(let i=0;i<13;i++){
    const z=-26-i*3;
    for(const side of [-1,1]){
      const x=center(z)+side*5.7,y=ground(x,z);
      piece(road,x,y+.15,z,.46,.31,3.02,0xb99775,'stone').rotation.x=.045;
      if(i%2===0){
        const shop=i===12?new T.Group():road;
        const tone=[0xbd956f,0x9f8269,0xc1a185][(i+(side+1))%3];
        const h=3.5+(i%3)*.55,X=x+side*2.45;
        piece(shop,X,y+h/2-.15,z,4.6,h,6.2,tone,'stone');
        piece(shop,X,y+h-.12,z,4.95,.3,6.36,0xd6ad82,'stone');
        piece(shop,x,y+1.1,z,.32,2.35,1.35,0x573d34);
        for(const dz of [-1.94,1.94]){
          piece(shop,x,y+2.47,z+dz,.4,.94,.82,0x543c3b);
          piece(shop,x-side*.22,y+2.52,z+dz,.06,.72,.6,0xf1be72,'cloth');
        }
        if(i%4===0){
          for(let j=-3;j<=3;j++)piece(shop,x-side*.83,y+2.65,z+j*.56,2.13,.11,.56,j%2?0xe2c599:cloth[(i/4+(side+1))%4],'cloth').rotation.z=side*.22;
          for(const dz of [-1.85,1.85])piece(shop,x-side*1.76,y+1.17,z+dz,.1,2.5,.1,0x755436);
        }
        if(shop!==road){houses.push({building:shop,z});api.scenery(shop);}
      }
      if(i%2===1){
        const X=x-side*(i%4===1?1.65:1.24);
        const m=actor('Witness',X,z,cloth[(i+(side>0?1:0))%4],i%3?0xd8bf93:0xae9b81);
        m.rotation.y=-side*1.28;crowd.push(m);
      }
    }
  }
  // Short parapets on the near side leave both branches visible when the camera turns.
  for(let d=63;d<158;d+=2){
    const z=-d,x=center(z),rise=center(z-1)-center(z+1);
    for(const side of [-1,1]){
      const X=x+side*5.1,y=ground(X,z);
      const wall=piece(road,X,y+.43,z,.6,.99,Math.hypot(2,rise)+.07,d<108?0xad8762:0xbda688,'stone');
      wall.rotation.y=-Math.atan2(rise,2);
      if(d%8===3){
        piece(road,X,y+.81,z,.83,1.7,.83,0xc8aa86,'stone');
        piece(road,X,y+1.84,z,.55,.43,.55,0xffcd70,'cloth');
      }
      if(d<127&&d%6===3&&rise*side>=0){
        const h=3+(d%5)*.42;
        const building=new T.Group();
        houses.push({building,z});
        piece(building,X+side*3.4,y+h/2,z,4.6,h,4.15,0xae8265,'stone');
        piece(building,X+side*3.4,y+h,z,4.84,.29,4.34,0xd5b692,'stone');
        piece(building,X+side*1.04,y+1.83,z,.18,1.12,.87,0xffcf7f,'cloth');
        api.scenery(building);
      }
    }
    if([69,81,93,105,115,127,135,145,155].includes(d)){
      const side=d%4===1?1:-1;
      const m=actor(d===81?'Mourner':'Witness',x+side*3.83,z,cloth[d%3],0xe3c098);
      if(d===81){
        const other=actor('Mourner',center(-79.4)+3.8,-79.4,0x66436a,0xa3b4d8);
        other.rotation.y=-1.35;crowd.push(other);
      }
      m.rotation.y=-side*1.35;crowd.push(m);
    }
  }
  const box=(x,z,w,h,d,color,tex='stone')=>api.box({x,z,w,h,d,color,tex,house:false});
  // Jump the broken paving, then take the high way over the last flight.
  for(const [d,h,w] of [[67,.87,10.5],[85,1.06,11],[90,1.42,11],[111,1.1,11],[130,1.24,11],[147,.82,11],[149,1.57,11],[151,2.02,11]])
    box(center(-d),-d,w,h,d>=147?2:1.15,d>=147?0xd2ac7c:0xb69473);
  const locks=[[-76,1],[-100,-1],[-121,1],[-140,-1]].map(([z,side],i)=>{
    const x=center(z),bar=piece(new T.Group(),0,0,0,9.8,1.5,.35,0x8f5834);
    bar.position.set(x,ground(x,z)+.78,z);api.add(bar);
    const pads=[-1,1].map(dir=>{
      // A cross-bearer travels less far per jump. Keep a direct leap
      // possible between paired boards, including the offset pair.
      const X=x+dir*(i%2?1.92:2.55),Z=z+3.35+(i===3&&dir===1?1.3:0);
      const pad=box(X,Z,2.42,dir===side?1.12:.7,2.55,dir===side?0xf2c268:0x69bcc4,'wood');
      return {pad,x:X,z:Z,dir};
    });
    return {x,z,bar,pads,side,both:i===1||i===3,opened:0};
  });
  api.scenery(road);
  const line=[-2,-1,0,1,2].map((offset,i)=>{
    const z=path[0]+Math.abs(offset)*.24;
    return actor('Onlooker',center(z)+offset*1.15,z,cloth[i%4],0xd7b98d);
  });
  const donkey=api.animalMesh('donkey');api.add(donkey);
  const start=center(path[1]),stall=start-3.4;
  donkey.position.set(start,ground(start,-44),-44);donkey.rotation.y=1.44;
  const trough=new T.Group();trough.position.set(stall,ground(stall,-42),-46);api.add(trough);
  piece(trough,0,.33,0,1.52,.62,.85,0x98613c);
  for(let i=-2;i<=2;i++)piece(trough,i*.27,.67,0,.29,.24,.8,0xdfb14d,'weave').rotation.z=i*.13;
  const cart=new T.Group(),cx=center(-56);
  cart.position.set(cx,ground(cx,-56),-56);api.add(cart);
  piece(cart,0,.66,0,3.72,.22,1.72,0x915332);
  for(const d of [-1,1]){
    piece(cart,0,.98,d*.84,3.75,.37,.11,0xac7546);
    piece(cart,-2.24,.76,d*.53,1.12,.13,.13,0x805038);
    for(const x of [-1.23,1.23]){
      const wheel=new T.Mesh(new T.TorusGeometry(.49,.09,7,16),api.texMat(0x543927,'wood'));
      wheel.position.set(x,.56,d*.97);cart.add(wheel);
      for(let i=0;i<4;i++)piece(wheel,0,0,0,.061,.97,.075,0xc6905e).rotation.z=i*Math.PI/4;
    }
  }
  for(const x of [-1.1,0,1.1])piece(cart,x,1.18,0,.99,.86,1.28,0xd2a667,'weave');
  const takeoff=piece(new T.Group(),cx,ground(cx,-53.5)+.038,-53.5,5,.06,.72,0xffcf6a,'cloth');
  api.add(takeoff);takeoff.visible=false;
  let gate=0,part=0,guide=null,pusher=null,t=0;
  const ready=i=>r.stage===5&&gate===i;
  const anchor=(x,z,label,available,use,radius=2.5,priority=47)=>api.interact({x,z,label,available,use,r:radius,priority});
  const mark=(x,z)=>[x,ground(x,z)+1,z];
  const solo=()=>api.players().length===1;
  const lock=()=>locks[gate-3];
  const goalPad=()=>lock()?.pads.find(a=>!a.lit&&(lock().both||a.dir===lock().side));
  const target=()=>goalPad()?mark(goalPad().x,goalPad().z):gate===0?mark(center(-32),-30):gate===1?(guide||solo()?mark(stall,-42):mark(start,-43)):gate===2?mark(solo()?cx:cx-2.6+part*4,-55):mark(0,-165);
  const hint=()=>lock()?(lock().both?'Land on both boards. They stay down.':'Jump on the gold board to lift the beam.'):[

    solo()?'Keep walking. The crowd will part.':'Ask the people in the road to make room.',
    solo()?'Veer left to the hay to draw the donkey aside.':guide?'Walk the donkey to the hay on the left.':'Approach the donkey and take its lead.',
    solo()?'Jump at the gold stripe to clear the cart.':pusher?'Walk right to roll the cart aside.':'Take the handles on the left of the cart.',
    'Jump up the steps and follow Jesus to Golgotha.'
  ][gate];
  function next(){
    gate++;part=0;guide=pusher=null;api.refreshHUD();api.toast(hint(),2800);
    if(gate===4)api.narrate('Jesus told the women of Jerusalem to weep for themselves and their children. Hard days were coming.','Luke 23:28–31');
    if(gate===6)api.narrate('Two others, both criminals, were led away to be put to death with Jesus.','Luke 23:32');
  }
  const partCrowd=()=>{
    part=.001;api.narrate('A large crowd followed Jesus. Women mourned for him, and he turned to speak to them.','Luke 23:27–28');
  };
  anchor(center(-32),-30,'Ask the crowd to make room',()=>ready(0)&&!solo()&&part===0,partCrowd,3.3);
  anchor(start,-43,'Lead the donkey to the hay',()=>ready(1)&&!solo()&&!guide,p=>{
    guide=p;r.helper=null;api.toast(hint(),2800);api.refreshHUD();
  },3.15);
  const handle=anchor(cx-2.6,-55,'Push the cart to the right',p=>ready(2)&&!solo()&&!pusher,p=>{
    pusher=p;r.helper=null;api.refreshHUD();api.toast(hint(),2600);
  },2.85);
  const share=anchor(0,-21,p=>p===r.helper?'Let go of the cross':'Help Simon carry · game only',
    p=>r.stage===5&&p!==r.lead&&(!r.helper||p===r.helper)&&p!==guide&&p!==pusher,p=>{
      r.helper=r.helper?null:p;
      api.toast(r.helper?'Carry together. Stay near Simon or use again to let go.':'Simon carries on.',2600);
    },2.65,38);
  const limit=()=>gate<3?path[gate]+1.65:lock()?lock().z+1.03:-171;
  function tick(dt,p){
    t+=dt;
    const team=api.players().filter(q=>!q.bubble);
    const available=q=>team.includes(q)&&!q.carriedBy;
    if(!available(r.helper)||r.helper===p||r.helper.pos.distanceTo(p.pos)>3.5)r.helper=null;
    takeoff.visible=solo()&&gate===2;
    if(solo()){
      if(!gate&&!part&&p.pos.z<-26)partCrowd();
      if(gate===1&&p.pos.z<-39&&p.pos.x<start-1.75&&!guide)guide=p;
      if(gate===2&&p.pos.z<=-52.6&&!p.onGround&&p.pos.y>ground(p.pos.x,p.pos.z)+1.08){
        cart.position.x=cx+4;takeoff.visible=false;next();
      }
    }
    const l=lock();
    if(l){
      for(const a of l.pads){
        if(a.lit||(!l.both&&a.dir!==l.side))continue;
        if(team.some(q=>!q.carriedBy&&q.onGround&&q.standingOn===a.pad.platform)){
          a.lit=true;a.pad.mesh.material=a.pad.mesh.material.clone();
          a.pad.mesh.material.emissive.setHex(0x27895c);
          a.pad.mesh.children[0].material=a.pad.mesh.material;
          if(goalPad())api.toast('One more board. Jump across!',1700);
        }
      }
      if(!goalPad()){
        l.opened=Math.min(1,l.opened+dt*2);
        l.bar.position.y=ground(l.x,l.z)+.78+l.opened*4.8;
        if(l.opened===1){l.bar.visible=false;next();}
      }
      for(const q of team)if(q.pos.z<l.z+.8){q.pos.z=l.z+.8;q.vel.z=Math.max(0,q.vel.z);}
    }
    // Anyone can scout ahead. Only the cross needs the street cleared.
    const floor=Math.max(limit(),r.jesus.position.z+1.15);
    if(p.pos.z<floor){p.pos.z=floor;p.vel.z=Math.max(0,p.vel.z);p.pos.y=Math.max(ground(p.pos.x,floor),p.pos.y);}
    for(const q of team){
      if(q.pos.z>-23||q.pos.z< -159)continue;
      const mid=center(q.pos.z),edge=4.68;
      // On a bend, walking straight into a wall stops forward travel.
      if(q.pos.z<-62&&Math.abs(q.pos.x-mid)>edge&&q.vel.z<0){
        q.pos.z-=q.vel.z*dt;q.vel.z=0;
        q.pos.x=Math.max(center(q.pos.z)-edge,Math.min(center(q.pos.z)+edge,q.pos.x));
        continue;
      }
      q.pos.x=Math.max(mid-edge,Math.min(mid+edge,q.pos.x));
    }
    // Cut away near-side roofs once the camera rounds a corner, even with a split party.
    for(const {building,z} of houses)building.visible=z<p.pos.z+1&&z>p.pos.z-48;
    for(const m of crowd){
      const d=m.position.z-p.pos.z;m.visible=Math.abs(d)<18;
      if(m.visible&&Math.abs(d)<8)api.posePerson(m,{dt,expression:'worry',headPitch:.18});
    }
    if(gate===0&&part){
      part=Math.min(1,part+dt*.84);
      line.forEach((m,i)=>{
        const x=center(-32)+(i-2)*1.15+(i<2?-1:1)*2.27*part;
        m.position.x=x;m.position.y=ground(x,m.position.z);m.rotation.y=i<2?1.3:-1.3;
        api.posePerson(m,{dt,stride:1,expression:'worry'});
      });
      if(part===1)next();
    }
    if(guide){
      if(!available(guide)||guide.pos.distanceTo(donkey.position)>7){
        guide=null;donkey.position.set(start,ground(start,-44),-44);api.refreshHUD();
      }else{
        const v=guide.pos,dx=v.x-donkey.position.x,dz=v.z-donkey.position.z,d=Math.hypot(dx,dz);
        if(d>1){
          const step=Math.min(d-1,dt*6)/d;
          donkey.position.x+=dx*step;donkey.position.z+=dz*step;
          donkey.position.y=ground(donkey.position.x,donkey.position.z);
          donkey.rotation.y=Math.atan2(dx,dz);
        }
        for(const l of donkey.children)if(l.name==='leg')l.rotation.x=d>1.05?.4*Math.sin(t*10+l.userData.phase):0;
        if(Math.hypot(v.x-stall,v.z+42)<1.75&&donkey.position.x<start-1.8){
          donkey.rotation.y=Math.atan2(stall-donkey.position.x,-42-donkey.position.z);
          next();
        }
      }
    }
    if(pusher){
      if(!available(pusher)||Math.abs(pusher.pos.z+55)>3.3){pusher=null;api.refreshHUD();}
      else{
        const progress=Math.min(1,Math.max(0,(pusher.pos.x-cx+2.6)/4));
        const old=part;part=Math.max(part,Math.min(part+dt*1.05,progress));
        cart.position.x=cx+part*4;handle.x=cart.position.x-2.6;
        for(const m of cart.children)if(m.geometry.type==='TorusGeometry')m.rotation.z-=(part-old)*8;
        if(part>=.98)next();
      }
    }
    const beam=r.beam,h=r.helper;
    const yaw=h?Math.atan2(h.pos.x-p.pos.x,h.pos.z-p.pos.z):.2;
    // Pitch the timber between both shoulders on the uphill stretch.
    const dist=h?p.pos.distanceTo(h.pos):0;
    const pitch=h?-Math.asin((h.pos.y-p.pos.y)/Math.max(.01,dist)):.29;
    beam.rotation.set(pitch,yaw,-.09,'YXZ');
    beam.position.copy(p.pos);beam.position.y+=1.36;beam.translateX(.38);beam.translateZ(h?dist*.44:.28);
    if(h){
      h.mesh.rotation.y=yaw+Math.PI;
      for(const name of ['armL','armR']){
        const arm=h.mesh.getObjectByName(name);
        if(arm)arm.rotation.set(-1.62+pitch,0,name==='armL'?.15:-.36);
      }
    }
    share.x=h?h.pos.x:beam.position.x+.3;share.z=h?h.pos.z:beam.position.z+1.55;share.y=p.pos.y;
    CROSS.gardenView.yaw=gate>=3?Math.max(-.37,Math.min(.37,(center(p.pos.z-6)-center(p.pos.z))*.06)):gate===1?.07:gate===2?-.18:.24;
    if(gate>=3){CROSS.gardenView.height=8.4;CROSS.gardenView.back=12.6;}
  }
  return {open(){api.refreshHUD();},tick,target,hint,limit,processionLimit:()=>lock()?lock().z+1.54:limit()-5.6,center,locks,done:()=>gate===3+locks.length,
    get gate(){return gate;},get donkey(){return donkey;},get cart(){return cart;},
    finish(){r.helper=null;Object.assign(CROSS.gardenView,{yaw:.12,height:7,back:13});}};
}


// Matthew 27:55–61, John 19:38–42. The women followed and saw the
// burial. Joseph and Nicodemus care for the body without player input.
function crossWitnesses(api,r,actor){
  const T=api.THREE;
  const joseph=r.joseph=actor('Joseph of Arimathaea',-5,-171,0x5e618b,0xddb268);
  const nic=actor('Nicodemus',-2.9,-171,0x6d4242,0xead6aa);
  const wrap=new T.Group(),linen=api.texMat(0xeee3d2,'cloth');
  for(const [x,w,d] of [[-.77,.28,.3],[.09,.89,.34]]){
    const cover=new T.Mesh(new T.SphereGeometry(1,14,9),linen);
    cover.scale.set(w,.27,d);cover.position.x=x;wrap.add(cover);
  }
  api.add(wrap);wrap.visible=joseph.visible=nic.visible=false;
  const tomb=CROSS.burial;tomb.position.set(-7,3.97,-185);
  const light=new T.PointLight(0xffc591,1.3,8);light.position.set(-7,6,-180);api.add(light);light.visible=false;
  for(const [x,z,s] of [[-13,-175,1.2],[12,-188,1.15],[12,-178,.9]])crossOlive(api,x,z,s);
  r.atHill=()=>{
    CROSS.told=CROSS.gathered=true;
    LEVEL.hideCheckpoint=true;
    api.music(false);
    api.story([
      {scene:'cross',title:'Golgotha',text:'The soldiers crucified Jesus between two criminals. Jesus asked his Father to forgive those who crucified him. Darkness covered the land.',retelling:'Luke 23:32–34, 44'},
      {scene:'cross',title:'One criminal turned to Jesus',text:'One mocked him. The other said Jesus had done nothing wrong and asked Jesus to remember him. Jesus promised he would be with him in paradise that day.',retelling:'Luke 23:39–43'},
      {scene:'cross',title:'Jesus died on the cross',text:'When Jesus therefore had received the vinegar, he said, It is finished: and he bowed his head, and gave up the ghost.',ref:'John 19:30'},
      {scene:'veil',title:'The curtain tore from top to bottom',text:'The temple curtain tore in two. The earth shook. Jesus, who had never sinned, really died on the cross for our sins.',retelling:'Matthew 27:50–54 · 1 Corinthians 15:3 · Hebrews 4:15'}
    ],()=>{
      r.watch=true;
      if(api.canEnterSection())api.enterSection(null,[0,4.24,-165],'Golgotha');
      Object.assign(CROSS.gardenView,{minZ:-192,height:6.6,back:11.65,yaw:0,pull:0,focus:null});
      CROSS.cross.visible=CROSS.otherCrosses.visible=CROSS.horizon.visible=true;
      tomb.visible=joseph.visible=nic.visible=wrap.visible=light.visible=true;
      CROSS.stone.position.x=3.2;
      r.women=api.storyCast(['Mary Magdalene','The other Mary','Woman from Galilee','Another follower'].map((name,i)=>({
        name,robe:[0x3c6385,0x854536,0x806895,0x467a66][i],scarf:0xdfcba5,look:{beard:false}
      })),{pose:()=>({headPitch:.18,expression:'worry'}),companion:(i,p)=>i===1?[p.pos.x-1.55,p.pos.z+1.1]:null});
      api.narrate('Joseph asked Pilate for Jesus’ body. Nicodemus brought spices. The women followed and saw where Jesus was laid.','John 19:38–42 · Luke 23:55');
    });
  };
  r.observe=dt=>{
    if(!r.watch||r.sealed)return;
    const ps=api.activePlayers();
    if(!ps.length)return;
    // Stop at the doorway until a witness is close enough to see it.
    const near=ps.some(p=>Math.hypot(p.pos.x+6,p.pos.z+178)<5.3);
    r.walk=Math.min(1,(r.walk||0)+dt/4.25);
    const a=r.walk,x=-4.35-2.65*a,z=-169-12.8*a;
    for(const [i,m] of [joseph,nic].entries()){
      m.position.set(x+(i?1.39:-1.39),api.terrain(x,z),z);
      m.rotation.y=Math.PI;
      api.posePerson(m,{dt,headPitch:.22,expression:'worry',stride:a<1?.61:0,grip:[[-.28,.93,.4],[.28,.93,.4]]});
    }
    wrap.position.set(x,api.terrain(x,z)+1.04,z);
    if(a<1||!near&&r.close===undefined)return;
    r.close=Math.min(1,(r.close||0)+dt/2.75);
    const k=r.close;
    wrap.position.z-=1.5*Math.min(1,k*3);wrap.visible=k<.32;
    const u=Math.max(0,(k-.32)/.68);
    CROSS.stone.position.x=3.2*(1-u*u*(3-2*u));CROSS.stone.rotation.y=-CROSS.stone.position.x/1.65;
    joseph.position.x=x-1.39-u*1.15;nic.position.x=x+1.39+u*1.48;
    if(k===1){
      r.sealed=true;r.stage=7;
      api.story([{scene:'resting',title:'Jesus was buried',text:'Joseph wrapped Jesus’ body in clean linen, laid him in his own new tomb and rolled a great stone over the entrance. Mary Magdalene and the other Mary sat opposite the tomb.',retelling:'Matthew 27:59–61'}],()=>{
        r.women.end();api.task('tomb');
      });
    }
  };
}
