/* =====================================================================
 * LEVEL 7-5: HE IS RISEN!  (Luke 24:1-12; Matthew 28:1-8; 1 Corinthians 15)
 * ---------------------------------------------------------------------
 * Dawn, then bright morning. Walk toward -z:
 *   The garden  (z 44..10)   carry spices to the tomb; the stone is already rolled away
 *   The valley  (z 8..-14)   the brook (Fisherman), stepping stones
 *   Jerusalem   (z -16..-44) the city wall (Builder's ladder), the disciples' house
 * Tasks: bring 3 jars of spices to the tomb; then run and tell the disciples.
 * God raised Jesus; the kids carry spices and run with the news. Jesus is not shown.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const RISEN = {
  elapsed: 0,
  spices: [],
  angels: [],
  ladder: [],
  news: false,
  dawnT: -1,
  sunLight: null,
  sun: null,
  told: false,
  fireworks: 0,
  TOMB: [-9, 22.6],
  HOUSE: [0, -36],
  JOY: {
    bpm: 132,
    notes: [72, 76, 79, 84, 79, 76, 72, 76, 77, 81, 84, 81, 79, 0, 79, 0,
            72, 76, 79, 84, 86, 84, 81, 79, 77, 76, 74, 76, 72, 0, 0, 0],
    bass: [48, 48, 53, 53, 55, 55, 48, 48]
  }
};

function risenGround(z) {
  if (z > 10) return 0.4;
  if (z > -2) return 0.4 - (10 - z) * 0.12;           // down toward the brook
  if (z > -10) return -1;
  if (z > -18) return -1 + (-10 - z) * 0.3;          // up to the city
  return 1.4;
}

const LEVEL = {
  id: '7-5',
  bibleConnection: {"passage": "Luke 24; John 20", "text": "Jesus had already risen bodily from the dead. His followers found the empty tomb and saw Him alive. Our garden paths and messenger route are just for our game; they do not bring Him back to life."},
  world: 'World 7-5',
  title: 'The Resurrection of Jesus',
  decor: { grass: 100, flowers: 24, pebbles: 35 },
  reactive: false,
  life: false,
  artDirection: { textureStrength: .24, storyPlants: 14, ambientCount: 0, checkpointSigns: false },
  time: 'sunset',                     // early dawn colours; the level brightens to full morning
  leafIcon: '🌸',
  leafColor: 0xfbcfe8,
  leafShape: 'round',
  spawn: [0, 79],
  bounds: { minX: -18, maxX: 18, minZ: -44, maxZ: 84 },
  startMessage: 'It is dawn. Take the spices you brought and go to the tomb together.',

  intro: [
    { text: 'Now upon the first day of the week, very early in the morning, they came unto the sepulchre, bringing the spices which they had prepared, and certain others with them.', ref: 'Luke 24:1' },
    { text: 'Jesus said unto her, I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live:', ref: 'John 11:25' }
  ],

  introStory: [
    { art: '🌄', title: 'Very early in the morning', text: 'Now upon the first day of the week, very early in the morning, they came unto the sepulchre, bringing the spices which they had prepared, and certain others with them.', ref: 'Luke 24:1' }
  ],

  tasks: [
    { id: 'spices', icon: '🫙', label: 'Carry the spices to the tomb', total: 3 },
    { id: 'tell', icon: '🏃', label: 'Run and tell the disciples!', total: 1, lockedUntil: 'spices' }
  ],

  memoryVerse: { text: 'Jesus said unto her, I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live:', ref: 'John 11:25' },

  ending: {
    verse: { text: 'He is not here, but is risen:', ref: 'Luke 24:6' },
    message: 'Jesus is alive! He beat sin and death, and anyone who trusts Him is forgiven, forever.'
  },

  recall: {kind:'tomb',place:'The empty tomb'},
  readingShot(api,page){
    if(page.scene==='tomb')return [-8.9,api.terrain(-9,16)+1.28,21.45,page.ref==='Luke 24:2–3'?12:10,.34];
    if(page.scene==='house')return [0,1.4,-33,15,.5];
    return null;
  },
  quiz: [
    { q: 'What did the women find at the tomb?', ref: 'Luke 24:2–3', options: ['The tomb was still closed', 'The stone rolled away, and Jesus was not there', 'A sleeping soldier'], answer: 1, explain: 'The stone was already rolled away, and the tomb was empty. Jesus had risen.' },
    { q: 'What is the good news about Jesus?', ref: '1 Corinthians 15:3–4', options: ['He died for our sins, was buried, and rose again the third day', 'He only pretended to die', 'His friends earned His resurrection'], answer: 0, explain: 'Jesus truly died for our sins, was buried and rose bodily on the third day.' },
    { q: 'How do we receive God\'s forgiveness?', ref: 'Ephesians 2:8', options: ['By earning enough points', 'By being better than others', 'By grace through faith: it is the gift of God'], answer: 2, explain: 'Forgiveness is God’s gift, received through faith. Our game points cannot earn it.' }
  ],

  music: {
    bpm: 76,
    notes: [60, 0, 64, 0, 67, 0, 0, 0, 65, 0, 64, 0, 62, 0, 0, 0,
            60, 0, 64, 0, 69, 0, 67, 0, 65, 0, 64, 0, 60, 0, 0, 0],
    bass: [48, 48, 45, 45, 41, 41, 43, 43]
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = risenGround(z) + Math.sin(x * 0.35) * Math.cos(z * 0.27) * 0.15;
    h += Math.max(0, Math.abs(x) - 14) * 1.2;
    if (Math.abs(z + 6) < 2.2) h -= 2.6 * Math.min(1, (2.2 - Math.abs(z + 6)) / 0.6);   // the brook
    return h;
  },

  groundColor(x, z, h) {
    if (Math.abs(z + 6) < 2.2 && h < -2) return 0x3b82c4;
    if (Math.hypot(x+9,z-22)<3.4)return 0x9d9078;
    if (z < -18) return Math.abs(x)<4.5?0xb8a584:0xa99c7e;   // city street
    return Math.abs(x)<3.3?0xb3ad83:Math.sin(x*.13+z*.08)>.25?0x81996c:0x799067;   // garden
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;

    // A dawn garden walk before the original spice route. Jesus has already risen.
    RISEN.entry={done:false,gateOpen:false,route:[],sideRoute:[]};
    const entry=RISEN.entry;
    const step=(x,z,rise,w=6,d=4.5)=>{const y=api.terrain(x,z);api.rockBox({x,z,y,w,d,h:rise,color:0xc7b797});return [x,y+rise,z];};
    entry.route.push(step(0,75,.85),step(-3,70,1.25),step(0,65,.65));
    entry.route.push([-1,api.terrain(-1,61.8),61.8,false],step(3,60,.95),step(0,54,.55));
    [[0,74],[3,60]].forEach(([cx,z])=>{
      const left=cx-3,right=cx+3;
      api.rockBox({x:(-18+left)/2,z,w:left+18,d:1,h:2.1,color:0xc3b293});
      api.rockBox({x:(right+18)/2,z,w:18-right,d:1,h:2.1,color:0xc3b293});
    });
    entry.sideRoute.push(step(4.6,69,.45,4,4),step(10,66,1,5,5));
    const base=api.terrain(10,66),floor=base+1;
    // An optional side gate opens once for everyone; the route back stays open.
    const gate=api.box({x:7.4,z:66,w:.25,d:5,h:1.6,y:base,color:0x8b6b44,tex:'wood',house:false});entry.gate=gate;
    entry.latch=api.interact({x:6,z:67.5,y:api.terrain(6,67.5),r:2,vRange:1.4,whileHolding:true,label:'Open the garden side gate',
      can:p=>p.onGround?true:'Land beside the latch.',use(){if(entry.gateOpen)return;entry.gateOpen=true;this.remove();gate.mesh.rotation.y=Math.PI/2;gate.mesh.position.set(9.9,base+.8,68.5);Object.assign(gate.platform,{minX:7.4,maxX:12.4,minZ:68.375,maxZ:68.625});api.sfx('door');api.toast('Side gate open. Everyone can explore!',2600);}});
    [[7,63.2],[13,63.2],[7,69.2],[13,69.2]].forEach(([x,z])=>api.box({x,z,w:.18,d:.18,h:4.5,y:base,color:0x7d623e,tex:'wood',house:false}));
    const roof=api.box({x:10,z:66,w:6.5,d:6.5,h:.18,y:base+4.5,color:0x527646,tex:'leaves',house:false});api.fadeScenery(roof.mesh,3.5);
    entry.discovery=api.discovery({id:'garden-shade',name:'The shaded garden',x:10,z:66,y:floor,r:1.6,vRange:.65});
    [[-10,77],[11,76],[-11,64],[12,56],[-10,49]].forEach(([x,z],i)=>risenOlive(api,x,z,.8+(i%2)*.15));
    [[8.8,65],[11,65.5],[9,67.5]].forEach(([x,z])=>{const flower=new T.Group();for(let i=0;i<5;i++){const petal=new T.Mesh(new T.SphereGeometry(.14,6,4),api.mat(i%2?0xf8c1d0:0xffe0a8));petal.scale.y=.45;petal.position.set(Math.cos(i*1.256)*.15,.25,Math.sin(i*1.256)*.15);flower.add(petal);}flower.position.set(x,floor,z);api.add(flower);});
    api.leaves([[0,78],[0,75,api.terrain(0,75)+1.9],[-3,70,api.terrain(-3,70)+2.3],[0,65,api.terrain(0,65)+1.7],[3,60,api.terrain(3,60)+2],[0,54,api.terrain(0,54)+1.6],[0,47],[4.6,69,api.terrain(4.6,69)+1.5],[10,66,floor+1]]);
    api.trail([[0,80],[0,75],[-3,70],[0,65],[-1,61.8],[3,60],[0,54],[0,43]],2.6);
    api.camZone({minX:-16,maxX:16,minZ:47,maxZ:83,yaw:-.15,height:11,back:17,focus:[0,1,64],pull:.12});

    // --- the tomb, carved in a rock hill; the great stone is already rolled away ---
    api.rockBox({ x: -9, z: 16, w: 7, d: 8, h: 2.6, color: 0x8b8178 });
    api.rockBox({ x: -9.3, z: 15.8, w: 5.8, d: 6.6, y:api.terrain(-9,16)+2.6,h:1.4,color:0x918579 });
    api.rockBox({ x: -9.6, z: 15.6, w: 4, d: 4.8, y:api.terrain(-9,16)+4,h:1,color:0x8b8178 });
    risenTomb(api);
    // The old stone's collision stays exactly where it was, beside the open doorway.
    api.box({ x: -5.6, z: 20.6, w: 3, d: 1, h: 2.4, color: 0x78716c }).mesh.visible = false;
    // Luke describes two men in shining garments: articulated people, without added wings or a glowing ball.
    [[-10.6,21.2],[-7.4,21.2]].forEach(([x,z],i)=>{
      const g=new T.Group(),m=api.storyPerson(0xfdfcf7,0xffffff,1.08,{register:false,skin:i?0xc18d63:0xd6aa7b});
      m.rotation.y=i?-.35:.35;g.add(m);g.userData.man=m;
      m.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()>0xf0f0f0){o.material=o.material.clone();o.material.emissive=new T.Color(0xfff6dc);o.material.emissiveIntensity=.35;}});
      g.position.set(x,api.terrain(x,z),z);g.visible=false;g.name='resurrection-messenger';api.add(g);RISEN.angels.push(g);
      g.userData.sqHalo={color:0xffedbe,scale:3.3,offsetY:1.3,opacity:.18};
    });
    RISEN.women=[[-4.4,25.6,0x7c3a5a],[-3.6,23.6,0x4f6b8a],[-13.4,24.4,0x8a6d3a]].map(([x,z,robe],i)=>{
      const m=api.storyPerson(robe,0xece2c8,.96,{register:false,age:i===2?'elder':undefined});m.position.set(x,api.terrain(x,z),z);m.rotation.y=Math.atan2(-9-x,20-z);api.add(m);return m;
    });
    RISEN.womenPlaces=[[-4.6,-31.8],[-6,-33.2],[6.6,-32.4]];
    RISEN.tombView=api.camZone({minX:-17,maxX:5,minZ:17,maxZ:31,yaw:-.18,height:8,back:16,focus:[-9,1.8,20.8],pull:.3});
    api.camZone({minX:-17,maxX:17,minZ:-12,maxZ:0,yaw:.25,height:10,back:17,focus:[0,-.3,-6],pull:.2});

    // --- three jars of spices to carry ---
    (window.SQJourney?[]:[[-6, 34], [7, 29], [3, 22]]).forEach(([x, z]) => {
      const g = new T.Group();
      const jar = new T.Mesh(new T.CylinderGeometry(0.28, 0.38, 0.7, 12), api.mat(0xd6a35c)); g.add(jar);
      const lid = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.1, 10), api.mat(0x7a5230)); lid.position.y = 0.4; g.add(lid);
      risenJarDetail(api,g);
      RISEN.spices.push(api.carryable({
        x, z, mesh: g,
        deliverTo: { x: RISEN.TOMB[0], z: RISEN.TOMB[1], r: 3.2 },
        onDeliver(p) {
          api.task('spices');
          api.servant(p, 4);
          // (the task board counts it: no pop-up)
        }
      }));
    });

    if(window.SQJourney){
      RISEN.jars=api.players().map(()=>null);
      RISEN.jarFor=p=>{
        const jar=new T.Group();risenJarDetail(api,jar);
        jar.add(new T.Mesh(new T.CylinderGeometry(.22,.31,.57,16),api.mat(0xbd673a)));
        jar.scale.setScalar(.68);api.add(jar);return jar;
      };
    }
    // garden trees and flowers
    [[-14, 36], [13, 38], [-13, 26], [14, 22], [10, 12], [-16.8, 9], [13, 2]].forEach(([x, z], i) => risenOlive(api,x,z,.9+(i%2)*.15));

    // --- the brook (Fisherman nets fragment 1) ---
    const brook = new T.Mesh(new T.PlaneGeometry(40, 4.4), new T.MeshLambertMaterial({ color: 0x5aa9e6, transparent: true, opacity: 0.8 }));
    brook.rotation.x = -Math.PI / 2; brook.position.set(0, -1.7, -6); api.add(brook);
    api.hazard({ x: 0, z: -6, w: 40, d: 4.2 }, { maxY: -1.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! Hop across on the stepping stones.' });
    [[0.8, -4.4], [-0.8, -6], [0.6, -7.6]].forEach(([x, z]) => api.stump(x, z, 2.7, 0.9));
    api.fragment({ x: 11, z: -6, y: -0.6, net: true });

    // --- the city wall with a gate; the Builder can put up a ladder to fragment 2 on top ---
    RISEN.walls=[[-11, -20, 12], [11, -20, 12]].map(([x, z, w]) => api.box({ x, z, w, d: 1.6, h: 4.6, color: 0xb59f78 }));
    const arch = new T.Mesh(new T.BoxGeometry(10, 1, 1.8), api.mat(0xb59f78)); arch.position.set(0, api.terrain(0, -20) + 5, -20); api.add(arch);
    api.fragment({ x: -13, z: -20, y: api.terrain(-13, -20) + 4.6 + 1.3 });
    [[-8, -17.6, 1.2], [-10, -17.6, 2.4], [-12, -17.6, 3.6]].forEach(([x, z, top]) =>
      RISEN.ladder.push(api.box({ x, z, w: 1.6, h: 0.35, d: 1.6, y: api.terrain(x, z) + top - 0.35, hidden: true, color: 0xa0703c })));
    const planks = new T.Mesh(new T.BoxGeometry(1.4, 0.4, 2), api.mat(0xa0703c)); planks.position.set(-6, api.terrain(-6, -15) + 0.2, -15); api.add(planks);
    api.interact({
      x: -6, z: -15, r: 2.4, vRange: 3, label: 'Build steps',
      can: (p) => (p.role.id === 'builder' ? true : 'Some planks. The Builder could make steps up the wall (Tab / RB to switch).'),
      use(p) {
        this.remove(); planks.visible = false;
        RISEN.ladder.forEach((s) => s.show(true));
        api.sfx('build'); api.servant(p, 3);
        api.toast('🔨 The Builder made steps up the city wall!', 2500);
      }
    });

    // --- garden terrace stumps (fragment 3) ---
    [[11, 34, 1.2], [13, 31, 2.4], [11.5, 28, 3.6]].forEach(([x, z, h]) => api.stump(x, z, h, 0.9));
    api.fragment({ x: 11.5, z: 28, y: api.terrain(11.5, 28) + 3.6 + 1.4 });

    // --- the disciples' house in the city ---
    const hx = RISEN.HOUSE[0], hz = RISEN.HOUSE[1];
    RISEN.house=api.box({ x: hx, z: hz - 4, w: 10, d: 6, h: 4, color: 0xd8c39c });
    const door = new T.Mesh(new T.BoxGeometry(1.4, 2.2, 0.1), api.mat(0x3f2a16)); door.position.set(hx, api.terrain(hx, hz) + 1.1, hz - 0.95); api.add(door);
    RISEN.town=[[-12, -30, 6, 6, 3.6], [12, -28, 6, 7, 3.4], [-12, -40, 6, 6, 4]].map(([x,z,w,d,h])=>({x,z,w,d,h,box:api.box({x,z,w,d,h,color:0xd1bb92})}));
    RISEN.doorZone = api.zone({
      x: hx, z: hz + 1.2, r: 1.8, time: 0.4, color: 0xfacc15, hidden: true,
      onDone(helpers) {
        api.task('tell');
        helpers.forEach((p) => api.servant(p, 6, 'for running to tell the good news!'));
        api.toast('🏠 "He is risen!" The disciples hear the news!', 3000);
      }
    });

    risenCity(api);
    risenClaudeDetails(api);
    RISEN.houseView=api.camZone({minX:-17,maxX:17,minZ:-44,maxZ:-23,yaw:.18,height:9,back:18,focus:[0,2,-36],pull:.25});

    // Dawn belongs to the morning, independently of any delivered jar or task.
    const sun = new T.Mesh(new T.SphereGeometry(6, 20, 14), new T.MeshBasicMaterial({ color: 0xffe08a, fog: false }));
    sun.position.set(30, -8, -120); api.add(sun);
    RISEN.sun = sun;
    RISEN.sunLight=new T.HemisphereLight(0xfff0d3,0x6c775f,0);api.add(RISEN.sunLight);
    RISEN.dawnT=0;

    // --- Golden Scroll challenge course along the valley side, over the brook ---
    api.course([
      { x: -14.4, z: 14, top: 1.77, kind: 'block' },
      { x: -13.6, z: 10.6, top: 2.77, kind: 'float' },
      { x: -14.4, z: 7.2, top: 3.67, kind: 'crumble' },
      { x: -13.6, z: 3.8, top: 4.47, kind: 'crumble' },
      { x: -14.4, z: 0.4, top: 4.67, kind: 'float' },
      { x: -13.6, z: -3, top: 4.97, kind: 'spring' },
      { x: -14.4, z: -6.4, top: 9.17, kind: 'float' },
      { x: -13.6, z: -9.8, top: 9.77, kind: 'crumble' },
      { x: -14.4, z: -13.2, top: 10.37, kind: 'float' }
    ]);

    api.leaves([[0, 36], [-2, 30], [2, 26], [0, 18], [2, 12], [0, 6], [-2, 0], [0, -2], [0.8, -4.4, 0.4], [0.6, -7.6, 0.4],
      [0, -14], [0, -24], [-2, -30], [13, 31, 3.2], [-12, -17.6, 3.6]]);
  },

  onPlay(api){
    if(!window.SQJourney||LEVEL.excursion)return;
    RISEN.cast=api.storyCast(['Mary Magdalene','Joanna','Mary, mother of James','Woman from Galilee'].map((name,i)=>({
      name,robe:[0x814060,0x4f6b8a,0x8a6d3a,0x4b6d47][i],scarf:[0xf1c9a0,0xece2c8,0xffefda,0xf9d480][i],
      look:{beard:false,skin:0xac7048,age:i===2?'elder':undefined}
    })),{allowSwap:true,pose:()=>({expression:RISEN.news?'wonder':'worry'})});
  },
  afterEpisode(){
    RISEN.cast?.end();RISEN.cast=null;
    RISEN.women.forEach(m=>m.visible=true);
  },
  update(api, dt) {
    RISEN.elapsed+=dt;
    risenPoses(api,dt);
    if(RISEN.entry&&!RISEN.entry.done&&api.activePlayers().some(p=>p.pos.z<44)){
      RISEN.entry.done=true;api.checkpoint({x:0,z:42,label:'Tomb garden'});api.toast('The stone is already rolled away. Gather at the tomb!',3000);
    }
    if(RISEN.jars){
      for(const p of SQ.state.players){
        if(!p.joined&&!RISEN.jars[p.slot])continue;
        const jar=RISEN.jars[p.slot]??=RISEN.jarFor(p);
        jar.visible=p.joined&&!p.bubble&&!RISEN.news;
        jar.position.copy(p.pos);jar.position.y+=.93;jar.position.x+=.55;
      }
      if(!api.taskDone('spices')&&api.near(...RISEN.TOMB,3.75).length)api.task('spices');
    }
    // the news at the empty tomb
    if (!RISEN.news && api.taskDone('spices') && api.players().every(p=>!p.bubble&&Math.hypot(p.pos.x-RISEN.TOMB[0],p.pos.z-RISEN.TOMB[1])<8)) {
      RISEN.news = true;
      RISEN.angels.forEach((a) => { a.visible = true; });
      RISEN.cloth.visible=true;
      api.music(false);
      api.posePerson(RISEN.angels[0].userData.man,{dt:0,expression:'listen',grip:[null,[.44,.92,.32]]});
      RISEN.women.forEach(m=>api.posePerson(m,{dt:0,expression:'wonder',headPitch:0}));
      api.story([
        { scene:'tomb', art: '🪨', title: 'The stone was rolled away', text: 'And they found the stone rolled away from the sepulchre. And they entered in, and found not the body of the Lord Jesus.', ref: 'Luke 24:2–3' },
        { scene:'tomb', art: '🎉', title: 'He is risen!', text: 'Why seek ye the living among the dead? He is not here, but is risen:', ref: 'Luke 24:5–6' },
        { scene:'tomb', art: '🙌', title: 'JESUS IS ALIVE!', text: 'Jesus really died on the cross and was buried. On the third day He rose bodily from the dead, just as He promised. He appeared to His disciples and showed them His hands and feet (Luke 24:36–40).' }
      ], () => { api.toast('📣 Run! Tell the disciples the good news! Follow the golden arrow to their house in the city.', 4000);
        if(RISEN.teacher){
          RISEN.teacher.visible=true;
          api.toast('Mary saw someone near the tomb. Go to him and use Action.',4200);
        }else RISEN.doorZone.show(true);
        LEVEL.music = RISEN.JOY; LEVEL.musicFile = 'sounds/music-7-5-joy.ogg'; api.music(false); api.music(true);    // joyful music
        RISEN.readNews=true;
      });
    }
    // morning comes: the sun climbs and the light grows
    if (RISEN.dawnT >= 0) {
      const k = Math.min(1, RISEN.elapsed / 8);
      RISEN.sun.position.y = -8 + k * 40;
      RISEN.sunLight.intensity = k * 0.55;
    }

    // celebration at the end
    if (RISEN.fireworks > 0) {
      RISEN.fireworks -= dt;
      if (Math.random() < dt * 6) {
        const cols = [0xf43f5e, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7, 0xffffff];
        api.puff(RISEN.HOUSE[0] - 8 + Math.random() * 16, 8 + Math.random() * 6, RISEN.HOUSE[1] - 4 + Math.random() * 4, cols[Math.floor(Math.random() * cols.length)], 14);
        api.sfx('pop');
      }
    }
  },

  animateReading(api,page,age,gentle){
    const t=gentle?3.4:age;
    if(page.scene==='house'){
      RISEN.disciples.forEach((m,i)=>api.readingPose(m,{expression:'listen',
        turn:(i===2?1:-1)*.31,headPitch:.16*Math.max(0,1-t*.7+i*.15)}));
      RISEN.women.forEach((m,i)=>api.readingPose(m,{expression:'wonder',talking:i===0&&t<3,
        turn:i===2?-.16:.16,lean:i===0?.07:0}));
      return;
    }
    if(page.scene!=='tomb'||!RISEN.doorLight)return;
    const k=gentle?1:Math.min(1,age/2.8);
    RISEN.doorLight.intensity=.3+1.2*k*k*(3-2*k);
    RISEN.doorLight.position.y=3+1.8*k;
    const second=page.ref==='Luke 24:5–6',first=page.ref==='Luke 24:2–3';
    // Luke 24:5 describes the women bowing their faces to the earth.
    // The messengers gesture toward the empty space. The stone stays aside.
    RISEN.women.forEach((m,i)=>{
      const bow=first?0:second?Math.min(1,Math.max(0,(t-i*.17)*1.2)):Math.max(0,1-t*.85);
      // The women keep the entrance in view and leave the linen visible.
      const place=[[-6.36,23.72,-2.31],[-5.45,23.03,-1.96],[-11.52,23.54,2.41]][i];
      const player=RISEN.cast?.actors[i];
      api.readingPose(player?.player?player.mesh:m,{place,expression:first?'worry':'wonder',headPitch:.1+.56*bow,lean:.32*bow,turn:(i-1)*.13});
    });
    RISEN.angels.forEach((g,i)=>{
      const show=second?Math.min(1,t*1.32):0;
      api.readingPose(g.userData.man,{expression:'listen',talking:second&&!i&&t<3.8,turn:i?-.27:.21,
        headPitch:.1*show,grip:!i&&second?[null,[.46+.34*show,.88+.35*show,.22]]:null});
    });
    const light=first?.15+.32*k:second?.47+.53*k:1;
    const dawn=RISEN.dawn;
    dawn.group.visible=true;
    dawn.linen.emissive.setRGB(.21*light,.17*light,.104*light);
    const gleam=gentle?1:Math.min(1,Math.max(0,light));
    dawn.glow.color.setHex(0xffac67).lerp(dawn.sky.color,gleam*.66);
    dawn.glow.intensity=light*(1.85+.29*(1-gleam));
    dawn.sky.intensity=light*.58;
    dawn.gold.opacity=.052*light;
    dawn.motes.visible=!gentle&&SQ.state.quality<3;
    if(dawn.motes.visible){
      const points=dawn.motes.geometry.attributes.position;
      for(let i=0;i<points.count;i++){
        const phase=i*2.4+age*.46;
        points.setXYZ(i,Math.sin(phase)*.63+(i%9-4)*.78,((i*1.28+age*.21)%4.8)+.07,1.2+1.4*Math.sin(i*12.71));
      }
      points.needsUpdate=true;
    }
  },
  storyScene(api,page) {
    if(RISEN.dawn){
      RISEN.dawn.group.visible=false;
      RISEN.dawn.linen.emissive.setHex(0);
    }
    if(RISEN.doorLight){RISEN.doorLight.intensity=.3;RISEN.doorLight.position.y=3;}
    RISEN.readingScene=page&&page.scene||null;
    if(RISEN.tombView)Object.assign(RISEN.tombView,page&&page.scene==='tomb'?{yaw:-.18,height:8,back:18,focus:[0,1.8,20.8],pull:.45}:{yaw:-.18,height:8,back:16,focus:[-9,1.8,20.8],pull:.3});
  },

  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    if(RISEN.entry&&!RISEN.entry.done){const p=ps[0],next=RISEN.entry.route.find(r=>p.pos.z>r[2]+1);return next||[0,api.terrain(0,42)+1,42];}
    if(RISEN.teacher&&RISEN.readNews&&!RISEN.report)return [-4,2,18];
    if (ps.some((p) => p.holding)) return [RISEN.TOMB[0], 1.5, RISEN.TOMB[1]];
    const cx = ps.reduce((s, p) => s + p.pos.x, 0) / ps.length, cz = ps.reduce((s, p) => s + p.pos.z, 0) / ps.length;
    const jar = RISEN.spices.filter((j) => !j.delivered && !j.holder).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0];
    if (jar) return [jar.x, jar.y + 1, jar.z];
    if(!RISEN.news&&(RISEN.jars||api.taskDone('spices')))return [RISEN.TOMB[0],api.terrain(...RISEN.TOMB)+1.5,RISEN.TOMB[1]];
    return [RISEN.HOUSE[0], api.terrain(RISEN.HOUSE[0], RISEN.HOUSE[1]) + 1.5, RISEN.HOUSE[1] + 1];
  },

  finale: {
    message: '🏠 Everyone gather at the disciples\' house!',
    beacon: [0, 4, -35],
    inZone(p) { return Math.hypot(p.pos.x - RISEN.HOUSE[0], p.pos.z - (RISEN.HOUSE[1] + 2)) < 5.5; },
    onUpdate(api, t) {
      if(!RISEN.gathered){const ps=api.players();if(!ps.length||!ps.every(p=>p.finishPage||(!p.bubble&&LEVEL.finale.inZone(p))))return false;RISEN.gathered=true;api.finishCaption(false,false);}
      if (t > 0.5 && !RISEN.told) {
        RISEN.told = true;
        RISEN.fireworks = api.settings.gentle?0:8;
        RISEN.disciples.forEach(m=>api.posePerson(m,{dt:0,expression:'wonder'}));
        api.story([
          { scene:'house', art: '🏠', title: 'They told the disciples', text: 'And returned from the sepulchre, and told all these things unto the eleven, and to all the rest.', ref: 'Luke 24:9' },
          { art: '📜', title: 'The good news', text: 'For I delivered unto you first of all that which I also received, how that Christ died for our sins according to the scriptures; And that he was buried, and that he rose again the third day according to the scriptures:', ref: '1 Corinthians 15:3–4' },
          { art: '🐍', title: 'The first promise kept', text: 'Remember God\'s very first promise in the garden, that a Son of Eve would crush the serpent\'s head? Jesus did it! He beat sin and death.' },
          ...(api.shownRef('John 11:25') ? [] : [{ art: '🌱', text: 'Jesus said unto her, I am the resurrection, and the life: he that believeth in me, though he were dead, yet shall he live:', ref: 'John 11:25' }]),
          { art: '💛', title: 'Good news for you', text: 'Anyone who trusts Jesus is forgiven and becomes part of God\'s family, forever. It is a gift. We can never earn it, not with points or good deeds.' },
          { art: '🎁', text: 'For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:', ref: 'Ephesians 2:8' }
        ].slice(window.SQJourney?1:0,window.SQJourney?3:undefined), () => { RISEN.endT = api.time; api.sfx('win'); });
      }
      return RISEN.endT !== undefined && api.time - RISEN.endT > 3;
    }
  }
};


function risenOlive(api,x,z,s) {
  const T=api.THREE,t=api.tree(x,z,s,0x758664);t.clear();t.scale.setScalar(1);const g=new T.Group(),wood=api.texMat(0x7e745f,'wood'),leaf=api.texMat(0x7c916b,'leaves');
  for(const [a,b,r]of [[[0,0,0],[.1,2,0],.28],[[.1,1.3,0],[-.9,2.7,.2],.16],[[.1,1.6,0],[1,2.9,-.2],.15],[[.1,1.8,0],[0,3.3,.6],.14]]){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=new T.Mesh(new T.CylinderGeometry(r*.45,r,v.length(),8),wood);m.position.copy(new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(m);}
  [[-.9,2.9,.2],[1,3,-.2],[0,3.5,.6],[.1,3,-.7]].forEach(([a,b,c])=>{const m=new T.Mesh(new T.SphereGeometry(1.3,12,8),leaf);m.scale.set(1,.48,.85);m.position.set(a,b,c);g.add(m);});g.scale.setScalar(s);api.scenery(g);t.add(g);return t;
}
function risenTomb(api) {
  const T=api.THREE,g=new T.Group();g.name='recessed-empty-tomb';g.position.set(-9,api.terrain(-9,16),20);
  const rock=api.texMat(0xb2a58e,'stone'),dark=api.mat(0x302f2b);
  const box=(x,y,z,w,h,d,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m;};
  // An actual shallow reveal in front of the original solid hill. The door is a view, not a new passage.
  box(0,1.12,.035,2.25,2.24,.035,dark);box(0,.035,.42,2.25,.07,.8,api.texMat(0x9e947f,'stone'));
  for(const sd of [-1,1]){box(sd*1.13,.55,.42,.16,1.1,.8,rock);for(let i=0;i<3;i++)box(sd*1.5,.25+i*.42,.22,.65,.38,.42,rock);}
  // Vault segments reveal their depth. No black disc painted over the facade.
  for(let i=0;i<11;i++){const a=i*Math.PI/11,b=(i+1)*Math.PI/11,sh=new T.Shape();sh.moveTo(Math.cos(a)*1.08,1.12+Math.sin(a)*1.08);sh.lineTo(Math.cos(b)*1.08,1.12+Math.sin(b)*1.08);sh.lineTo(Math.cos(b)*1.48,1.12+Math.sin(b)*1.48);sh.lineTo(Math.cos(a)*1.48,1.12+Math.sin(a)*1.48);sh.closePath();const m=new T.Mesh(new T.ExtrudeGeometry(sh,{steps:1,depth:.8,bevelEnabled:false}),rock);m.position.z=.04;g.add(m);}
  // Larger limestone shoulders stay inside the old climbable hill footprint.
  for(const [x,y,z,sx,sy,sz]of [[-2.6,1.4,.1,.8,1.6,.5],[2.6,1.35,.1,.8,1.55,.5],[-2,2.7,-.1,1,.6,.5],[1.9,2.7,-.1,1,.6,.5],[0,3.15,-.3,1.8,.45,.6]]){const m=new T.Mesh(new T.DodecahedronGeometry(1,1),rock);m.scale.set(sx,sy,sz);m.position.set(x,y,z);g.add(m);}
  [[-2,3.25,-.9,.65,.65,.38],[1.9,3.35,-.9,.65,.6,.38],[-1.3,4.15,-2,.65,.6,.38],[1.25,4.25,-2,.6,.55,.38],[0,4.8,-2.05,1.4,.55,.45]].forEach(([x,y,z,a,b,c])=>{const m=new T.Mesh(new T.DodecahedronGeometry(1,1),rock);m.scale.set(a,b,c);m.position.set(x,y,z);g.add(m);});
  // A small visible linen fold points to the empty tomb without showing a body.
  const cloth=new T.Group();cloth.name='grave-clothes';cloth.position.copy(g.position);
  const linen=api.texMat(0xefe3c5,'cloth').clone();
  // Uneven selvages and folds catch the dawn without placing a figure inside.
  for(let i=0;i<4;i++){
    const geo=new T.BoxGeometry(1.26-i*.145,.075,.43,16,1,5),v=geo.attributes.position;
    for(let n=0;n<v.count;n++){
      const x=v.getX(n),z=v.getZ(n);
      v.setY(n,v.getY(n)+.03*Math.cos(x*10+i*.48)+.014*Math.sin(z*19+x*4));
    }
    geo.computeVertexNormals();
    const fold=new T.Mesh(geo,linen);
    fold.position.set(.07*i,.137+i*.066,.43);fold.rotation.y=-.12+i*.06;cloth.add(fold);
  }
  api.scenery(cloth);cloth.visible=false;RISEN.cloth=cloth;
  const group=new T.Group();group.position.copy(g.position);api.add(group);
  const sky=new T.HemisphereLight(0xffebc7,0xc1a795,0);group.add(sky);
  const glow=new T.PointLight(0xffde9b,0,5,2);glow.position.set(-.72,1.52,1.18);group.add(glow);
  const gold=new T.MeshBasicMaterial({color:0xffdf94,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  for(const [x,r] of [[-3,.34],[-2.33,.09],[-1.15,.52],[.81,.23],[1.3,.08]]){
    const ray=new T.Mesh(new T.PlaneGeometry(r,9),gold);
    ray.rotation.z=.44;ray.position.set(x,3,1.2);group.add(ray);
  }
  const dust=new T.BufferGeometry();
  dust.setAttribute('position',new T.BufferAttribute(new Float32Array(48*3),3));
  const motes=new T.Points(dust,new T.PointsMaterial({size:.048,color:0xffefbd,transparent:true,opacity:.74,depthWrite:false}));
  motes.frustumCulled=false;group.add(motes);group.visible=false;
  RISEN.dawn={group,sky,gold,glow,motes,linen};
  // Small flowering shoots grow from the limestone shoulders, leaving the entrance clear.
  const foliage=api.mat(0x587544),petal=api.mat(0xffefcf);
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const x=side*(1.83+i*.22),y=2.9-.096*i+.09*Math.sin(i*3);
    const leaf=new T.Mesh(new T.SphereGeometry(1,6,4),foliage);
    leaf.position.set(x,y,.34);leaf.scale.set(.13,.3,.11);leaf.rotation.z=side*Math.sin(i);g.add(leaf);
    const flower=new T.Mesh(new T.DodecahedronGeometry(.096),petal);
    flower.position.set(x,y+.16,.46);g.add(flower);
  }
  api.scenery(g);RISEN.tombDress=g;
  const stone=new T.Mesh(new T.CylinderGeometry(1.5,1.5,.5,28),api.texMat(0xb3a58b,'stone'));stone.rotation.x=Math.PI/2;stone.position.set(-5.6,1.5,20.6);stone.name='rolled-tomb-stone';stone.userData.landmark='rolled-stone';stone.castShadow=true;api.add(stone);RISEN.stone=stone;
  const rim=new T.Mesh(new T.TorusGeometry(1.27,.025,5,32),api.mat(0x93856f));rim.position.set(-5.6,1.5,20.86);api.add(rim);
  const light=new T.PointLight(0xffe9ba,.3,7,2);light.position.set(-9,3,23);api.add(light);RISEN.doorLight=light;
}
function risenJarDetail(api,g) {
  const T=api.THREE,details=new T.Group(),mat=api.texMat(0xb88d61,'clay');
  for(const sd of [-1,1]){const h=new T.Mesh(new T.TorusGeometry(.17,.045,6,12),mat);h.position.set(sd*.31,.05,0);h.rotation.y=Math.PI/2;details.add(h);}
  const band=new T.Mesh(new T.TorusGeometry(.31,.025,5,18),api.texMat(0x927355,'weave'));band.rotation.x=Math.PI/2;band.position.y=.18;details.add(band);api.scenery(details);g.add(details);
}
function risenCity(api) {
  const T=api.THREE,g=new T.Group();g.name='jerusalem-morning-stonework';const stone=api.texMat(0xc5b494,'stone'),wood=api.texMat(0x866a49,'wood');
  const box=(x,y,z,w,h,d,m=stone)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
  for(const side of [-1,1])for(let row=0;row<6;row++)for(let i=0;i<7;i++){const x=side*(5.1+i*1.7+.8);if(Math.abs(x)>16.7)continue;box(x,api.terrain(side*11,-20)+.4+row*.73,-19.16,1.62,.67,.10);}
  for(const x of [-5.15,5.15])box(x,api.terrain(x,-20)+2.3,-19.08,.25,4.6,.18);
  // Roof trim lies on the old roofs; windows and doors hug their original walls.
  [[-12,-30,6,6,3.6],[12,-28,6,7,3.4],[-12,-40,6,6,4],[0,-40,10,6,4]].forEach(([x,z,w,d,h])=>{const y=api.terrain(x,z);box(x,y+h+.04,z,w-.12,.08,d-.12);for(const sd of [-1,1])box(x+sd*(w/2-.35),y+h-.28,z+d/2+.04,.22,.5,.1);if(x){box(x,y+1.3,z+d/2+.035,1.3,2.6,.06,wood);for(const dx of [-w*.28,w*.28])box(x+dx,y+2.5,z+d/2+.04,.65,.75,.08,wood);}});
  for(const x of [-.86,.86])box(x,api.terrain(0,-36)+1.15,-36.94,.2,2.3,.17);box(0,api.terrain(0,-36)+2.4,-36.94,1.94,.2,.17);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=(j-1.5)*1.8,z=-23-i*1.65;box(x,api.terrain(x,z)+.018,z,1.73,.025,1.57,api.texMat((i+j)%3?0xb7a789:0xc2b397,'paving'));}
  api.scenery(g);RISEN.cityDress=g;
  RISEN.disciples=[[3.6,-33.4,0x6b5a45],[5.2,-34.6,0x4b5f6b],[-3.8,-33.6,0x7a4e2c]].map(([x,z,robe])=>{const m=api.storyPerson(robe,0xe2d6b8,1.02,{beard:true,register:false});m.position.set(x,api.terrain(x,z),z);m.rotation.y=Math.atan2(-x,6);api.add(m);return m;});
}
function risenPoses(api,dt) {
  const joy=!!RISEN.readNews,ps=api.activePlayers();
  if(joy&&!RISEN.womenGone&&ps.length&&ps.every(p=>p.pos.z<-12)){RISEN.womenGone=true;RISEN.women.forEach((m,i)=>{const[x,z]=RISEN.womenPlaces[i];m.position.set(x,api.terrain(x,z),z);m.rotation.y=Math.atan2(-x,-2);});}
  RISEN.women.forEach((m,i)=>{
    if(RISEN.cast)m.visible=!RISEN.cast.actors[i].player;
    api.posePerson(m,{dt,expression:joy?'wonder':'worry',headPitch:joy?0:.2});
  });
  RISEN.angels.forEach((m,i)=>api.posePerson(m.userData.man,{dt,expression:'listen',grip:RISEN.news&&i===0?[null,[.44,.92,.32]]:null}));
  RISEN.disciples.forEach(m=>api.posePerson(m,{dt,expression:api.taskDone('tell')?'wonder':'worry',headPitch:api.taskDone('tell')?0:.06}));
  if(RISEN.guide)api.posePerson(RISEN.guide,{dt,expression:joy?'wonder':'calm'});
}
function risenClaudeDetails(api) {
  const T=api.THREE,g=new T.Group();g.name='resurrection-retained-details';
  const box=(x,y,z,w,h,d,c,tex)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.texMat(c,tex||'stone'));m.position.set(x,y,z);g.add(m);};
  const ty=api.terrain(-9,20);box(-7.2,ty+.08,20.6,6.2,.18,.7,0x7f7466);
  [[-11.8,4.1,13],[-6.4,4.1,17.6],[-9.6,5.1,14.2],[-12,2.7,18.6],[-6.2,2.7,13.4]].forEach(([x,y,z],i)=>{const m=new T.Mesh(new T.SphereGeometry(.45+(i%2)*.15,8,6),api.mat(0x5e8a46));m.position.set(x,ty+y,z);m.scale.y=.6;g.add(m);});
  const wy=api.terrain(-11,-20)+4.6;for(let x=-16.5;x<=16.6;x+=1.5)if(Math.abs(x)>5.2)box(x,wy+.27,-20,.7,.55,1.6,0xa8916a);
  RISEN.house.mesh.material=api.texMat(0xdcc7a0,'clay');RISEN.town.forEach(t=>t.box.mesh.material=api.texMat(0xdcc7a0,'clay'));
  api.scenery(g);
  [['CommonTree_3',-15.6,31,4.4],['CommonTree_1',15.4,16,4.2],['CommonTree_5',-15.4,-28,4.6]].forEach(([name,x,z,h])=>{const m=api.model(name,h);if(!m)return;const t=new T.Group();t.position.set(x,api.terrain(x,z),z);t.add(m);api.add(t);api.fadeScenery(t,2.4);});
  const guide=api.storyPerson(0x5a6b3a,0xe9dcbc,.96,{});guide.position.set(4.6,api.terrain(4.6,40),40);guide.rotation.y=-.6;api.add(guide);RISEN.guide=guide;
  RISEN.guideTalk=api.conversation({person:guide,speaker:'A woman with spices',label:'Talk with her',clue(api){
    if(!api.taskDone('spices')){const j=RISEN.spices.find(x=>!x.delivered&&!x.holder);return{text:'We brought spices. Come see what happened at the tomb!',at:j?[j.x,j.y+1,j.z]:[RISEN.TOMB[0],1.5,RISEN.TOMB[1]]};}
    if(!RISEN.readNews)return{text:'Gather everyone beside the empty tomb to hear the news.',at:[RISEN.TOMB[0],1.5,RISEN.TOMB[1]]};
    if(!api.taskDone('tell'))return{text:'He is not here: He is risen! Run and tell the disciples in the city!',at:[RISEN.HOUSE[0],api.terrain(...RISEN.HOUSE)+1.5,RISEN.HOUSE[1]+1]};
    return{text:'He is risen!'};
  }});
}


// John 20:11–18. Play Mary's encounter before running to the disciples.
// The player hears the news and carries it, never causes the resurrection.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  const r=RISEN,build=LEVEL.build,update=LEVEL.update;
  LEVEL.bounds.minZ=-209;
  const terrain=LEVEL.terrain,soil=LEVEL.groundColor;
  LEVEL.terrain=(x,z)=>{
    if(z>-48)return terrain(x,z);
    if(z<=-145)return -.73+1.23*Math.max(0,Math.min(1,(-z-181)/3));
    return 0;
  };
  LEVEL.groundColor=(x,z,h)=>z>-48?soil(x,z,h):z<-181?0xd8bc82:z<-145?0x1b7c9e:
    z<-118?0xa48966:Math.abs(x)<2.4?0xdbb583:0x899d51;
  LEVEL.build=api=>{
    build(api);
    const m=r.teacher=api.storyPerson(0xfff4dd,0x8f4532,1.1,{beard:true,register:false});
    m.position.set(-4,api.terrain(-4,18),18);m.visible=false;api.add(m);
    api.interact({x:-4,z:18,r:3,priority:35,label:'Who is speaking to Mary?',
      available:()=>r.readNews&&!r.called,
      use(){
        r.called=true;
        api.story([{title:'Why are you weeping?',text:'Mary stood outside the tomb crying. She saw Jesus but thought he was the gardener. Then he called her by name.',retelling:'John 20:11–16'}],()=>{
          r.voice=api.time;
          api.narrate('Jesus said, “Mary!” She turned and called him Rabboni, which means Teacher.','John 20:16');
        });
      }});
    risenJourneys(api);
    api.interact({x:0,z:-34.8,r:2.8,priority:35,label:'Tell the disciples what Mary saw',
      available:()=>r.report&&!api.taskDone('tell'),
      can:()=>api.canEnterSection()||'Set things down first.',
      use(p){
        api.task('tell');api.servant(p,6,'for sharing the news!');
        api.narrate('Mary Magdalene told the disciples she had seen the Lord and told them what Jesus had said.','John 20:18');
      }});
  };
  LEVEL.fieldEvent=(api,when,done)=>{
    if(when!=='tell')return false;
    done();
    r.journey.part='news';
    r.journey.since=api.time;
    r.teacher.visible=false;
    return true;
  };
  LEVEL.tasks.push(
    {id:'emmaus',label:'Walk to Emmaus with a stranger',icon:'🍞',total:1,lockedUntil:'tell'},
    {id:'peace',label:'Meet Jesus behind closed doors',icon:'🕊',total:1,lockedUntil:'emmaus'},
    {id:'shore',label:'Follow Peter to breakfast',icon:'🐟',total:1,lockedUntil:'peace'}
  );
  const objective=LEVEL.objective;
  LEVEL.objective=api=>api.taskDone('tell')?r.journey.target():objective(api);
  LEVEL.playHint=()=>r.journey?.part!=='garden'?r.journey?.hint()||'':!r.readNews?'':!r.called?'Action by the man near the garden.':!r.report?'Listen for Mary’s name.':'Run to the door · Action to share the news.';
  LEVEL.update=(api,dt)=>{
    update(api,dt);
    const j=r.journey;
    if(j.part==='news'){
      if(api.time-j.since>=2.45)j.depart();
      return;
    }
    if(j.part!=='garden')return j.tick(dt);
    if(!r.teacher.visible)return;
    const p=api.activePlayers()[0];
    if(p)r.teacher.rotation.y=Math.atan2(p.pos.x-r.teacher.position.x,p.pos.z-r.teacher.position.z);
    api.posePerson(r.teacher,{dt,expression:'listen',talking:r.called&&!r.report,grip:api.taskDone('tell')?[[.5,1.1,.3],[-.5,1.1,.3]]:null});
    if(r.voice!==undefined&&!r.report&&api.time-r.voice>=3){
      r.report=true;
      api.toast('Jesus sent Mary to his brothers. Run to the house and use Action!',4000);
    }
  };
  LEVEL.finale.message='Jump onto the Bible beside the shore.';
  LEVEL.finale.beacon=[8,1,-197];
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x-8,p.pos.z+197)<3.7&&p.pos.x>=6.5&&p.pos.y<4;
}


// Luke 24 and John 20–21 tell of different meetings. Each group plays
// its own part. The paths and optional high lines are imagined for play.
function risenJourneys(api){
  const r=RISEN,T=api.THREE,j=r.journey={part:'garden'},teacher=r.teacher;
  const emmaus={minX:-14.8,maxX:14.8,minZ:-109,maxZ:-56};
  const indoors={minX:-6.5,maxX:6.5,minZ:-137,maxZ:-123};
  const deck={minX:-5,maxX:5,minZ:-162,maxZ:-154};
  const lake={minX:-14,maxX:14,minZ:-202,maxZ:-154};
  const view=(b,xyz,h,back,pull)=>api.camZone({...b,focus:xyz,height:h,back,pull});
  const box=(x,z,h,w,d,tex='stone',color=0xcfa477,y=0)=>{
    return api.box({x,z,w,d,y,h,color,tex,house:false});
  };
  const actor=(x,z,i)=>{
    const m=api.crowdPerson(i+19,[0x875942,0x91566d,0x635395,0x648842][i%4],0xe5c28b);
    m.position.set(x,api.terrain(x,z),z);api.add(m);return m;
  };
  const decor=new T.Group();
  const trim=(x,y,z,w,h,d,color,tex='wood')=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.texMat(color,tex));
    m.position.set(x,y,z);decor.add(m);return m;
  };
  const cast=(names,options={})=>{
    j.team=api.storyCast(names.map((name,i)=>({
      name,robe:[0x365b96,0x984d37,0x456b4a,0x874364][i],scarf:[0xe7cf97,0xecd5bc,0xcca876,0xc8bce4][i],look:{beard:i!==1}
    })),{pose:()=>({expression:'wonder'}),allowSwap:true,...options});
  };
  const step=(id,x,z,label,fn,rad=2.4)=>api.interact({x,z,r:rad,priority:38,label,
    available:()=>j.part===id,can:()=>api.canEnterSection()||'Put things down. Everyone can come.',
    use(p){if(j.part===id)fn(p);}
  });
  const house=(x,z,w,h,color)=>{
    box(x,z,h,w,5,'clay',color);
    trim(x,h+.09,z,w+.3,.27,5.35,0xa66d44);
    trim(x,1.25,z+2.52,1.45,2.5,.14,0x5c3426);
    for(const s of [-1,1]){
      trim(x+s*w*.31,2,z+2.52,.77,1,.09,0x66432b);
      trim(x+s*w*.31,1.5,z+2.65,1.04,.15,.35,0xf1d6a3);
    }
  };
  // A continuous rear wall closes the original courtyard. Keep the Bible,
  // first door, fragments and free exploration on the Jerusalem side.
  for(const [z,h] of [[-49,7],[-115,6],[-142,6]])box(0,z,h,36,5,'stone',0xbc9670);
  for(const s of [-1,1]){
    house(s*12,-101,6,4,0xddb680);house(s*12,-69,5,4.75,0xf1d1a4);
    for(const z of [-59,-78,-86,-95,-108])api.tree(s*(11+(z%3)),z,.9,0x70894a);
  }
  // High gardens out to Emmaus, low road beside them. The companion and
  // traveler keep up with the lead, even if someone takes the street.
  const out=j.out=[[-3,-63,1],[-6.6,-66.5,1.8],[-6,-71.3,2.8],[-3.3,-75.4,3.5],
    [-5.4,-79.8,2.67],[-6.2,-84.5,1.74],[-3.3,-88.5,2.5],[-3,-93,1.46]];
  const back=j.back=[[3,-94,.86],[6.4,-90.6,1.53],[7.1,-86,2.42],[4,-82.1,3.2],
    [3.2,-77.4,2.28],[6.3,-73.8,1.34],[6.8,-69,2.04],[4,-64.7,1.23]];
  for(const lane of [out,back])for(const [x,z,h] of lane){
    box(x,z,h,3.1,3, lane===out?'stone':'wood',lane===out?0xc89e72:0xb37337);
    trim(x,h+.02,z,2.9,.05,1.35,lane===out?0x317d83:0xe9a741,'cloth');api.leaves([[x,z,h+.86]]);
  }
  // A real table, two halves to the loaf and an empty place after recognition.
  house(-1,-107.2,9,4.6,0xe2be90);
  trim(-1,.68,-101.4,4.5,.18,1.75,0x9a5631);
  for(const x of [-2.6,.6])trim(x,.31,-101.4,.28,.62,1.33,0x743d29);
  j.bread=[-1,1].map(s=>{
    const loaf=new T.Mesh(new T.SphereGeometry(.51,14,8,0,Math.PI),api.texMat(0xe4ae64,'wood'));
    loaf.scale.y=.48;loaf.rotation.y=-s*1.57;loaf.position.set(-1,.96,-101.4);
    api.add(loaf);return {loaf,s};
  });
  const supper=view({minX:-8,maxX:7,minZ:-109,maxZ:-96},[-1,1,-100],4.4,8.3,.64);
  const reverse=view({minX:-1,maxX:10,minZ:-95,maxZ:-60},[4,1,-74],9.5,13,0);
  j.depart=()=>{
    if(!api.enterSection(emmaus,[-.75,.05,-59],'The road to Emmaus'))return false;
    j.part='road';j.heard=0;LEVEL.hideCheckpoint=true;
    teacher.position.set(2,0,-64);teacher.rotation.y=0;teacher.visible=true;
    cast(['Cleopas','Traveling companion','Game helper 1','Game helper 2'],{
      companion:(i,p)=>i===1?[p.pos.x+1.45,p.pos.z+1]:null
    });
    api.narrate('That same day two disciples were going to Emmaus. Now play as Cleopas and his companion. A stranger joined them. Who was he?','Luke 24:13–18');
    return true;
  };
  step('road',-1,-99.4,'Invite the stranger to stay',()=>{
    if(!api.enterSection(emmaus,[-1,.08,-99.35],'Emmaus'))return;
    teacher.position.set(-1,0,-102.6);teacher.rotation.y=0;
    j.part='supper';j.since=api.time;
    api.narrate('They urged him to stay. At supper he took bread, blessed it, broke it and gave it to them.','Luke 24:28–30');
  },3.3);
  function listen(ps,dt){
    const z=Math.min(...ps.map(p=>p.pos.z)),m=teacher;
    if(j.part==='return'){
      reverse.focus[2]=Math.min(-58,z+8);reverse.focus[0]=ps[0].pos.x;
    }
    if(j.part==='road'){
      const lines=[
        [-65,'They had hoped Jesus would redeem Israel, but he had been condemned and crucified.'],
        [-77,'The women had found the tomb empty. They said angels told them Jesus was alive!'],
        [-89,'Their companion explained from Moses and the prophets why the Christ had to suffer and enter his glory.']
      ];
      if(j.heard<3&&z<lines[j.heard][0]){
        api.narrate(lines[j.heard][1],'Luke 24:19–27');j.heard++;
      }
      const d=Math.max(-102.6,z-3.3)-m.position.z;
      m.position.z+=Math.sign(d)*Math.min(Math.abs(d),dt*10);
      m.position.x=1-2*Math.min(1,Math.max(0,(-m.position.z-98)*.26));
      m.rotation.y=d<-.16?Math.PI:0;
      api.posePerson(m,{dt,expression:'listen',stride:Math.min(.95,Math.abs(d)),talking:true});
    }
    if(j.part==='supper'){
      const t=api.time-j.since;
      api.posePerson(m,{dt,headPitch:.19,grip:[[-.35,1,.61],[.35,1,.61]]});
      for(const {loaf,s} of j.bread){
        loaf.position.y=.96+.38*Math.sin(Math.PI*Math.min(t/1.86,1));
        loaf.position.x=-1+s*.48*Math.min(1,Math.max(0,t-1.1));
      }
      if(t>2.5){
        teacher.visible=false;j.part='return';
        api.narrate('It was Jesus! They recognized him, and he vanished from their sight. That same hour they hurried back to Jerusalem.','Luke 24:31–35');
        api.task('emmaus');supper.pull=.06;reverse.pull=.5;
      }
    }
  }
  // The house is an open-sided set. The door remains barred. Walk
  // inside from the evening meeting to Thomas's encounter eight days later.
  view(indoors,[0,1,-130.1],6,10,.62);
  trim(0,-.14,-130,17,.28,18,0xc89666,'wood');
  trim(0,2.3,-137.5,16,4.6,.45,0xe6c18a,'clay');
  trim(0,1.55,-137.16,3,3.1,.38,0x6d4127);
  trim(0,1.58,-136.89,3.4,.18,.22,0x412a18);
  for(const s of [-1,1]){
    trim(7.5*s,1.6,-130,.41,3.2,15,0xc49461,'clay');
    trim(s*4.35,2.68,-137.22,2.1,1.7,.15,0xe09a4d);
    for(const dx of [-.6,0,.6])trim(s*4.35+dx,2.68,-137.05,.12,1.8,.15,0x573e32);
    trim(s*4.7,.42,-133,3.5,.17,1.6,0x70462a);
    for(const x of [-1.32,1.32])trim(s*4.7+x,.21,-133,.27,.42,1.21,0x603818);
  }
  trim(0,.03,-130.5,5,.06,10.9,0x754454,'cloth');
  for(const x of [-2.22,2.22])trim(x,.068,-130.5,.12,.03,10.83,0xdca451,'cloth');
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=6.95*s,z=-136+i*5;
      trim(x,1.93,z,.42,3.84,.55,0x744126);
      trim(x,3.94,z,.68,.2,.71,0xefcb85);
      trim(x-.27*s,2.19,z,.41,.43,.38,0xf9cd6d);
    }
    trim(7.34*s,3.38,-130,.65,.4,15.2,0x794528);
    for(const z of [-129,-134.9])trim(s*5,.054,z,2.6,.078,1.6,0xb37238,'cloth');
  }
  for(const x of [-3.9,0,3.9])trim(x,4.28,-137.1,3.73,.14,.48,0x74452a);
  const company=Array.from({length:8},(_,i)=>actor((i%2?-1:1)*(i<4?5.2:3.2),-126.2-(i>>1)*2.7,i));
  company.forEach(m=>m.visible=false);
  function enterRoom(){
    if(!api.enterSection(indoors,[0,.05,-125],'Behind closed doors'))return;
    api.darkness(.27);
    cast(['Peter','John','Cleopas','Traveling companion']);
    teacher.position.set(0,0,-132);teacher.rotation.y=0;teacher.visible=true;
    company.forEach((m,i)=>{
      m.visible=i<10-api.activePlayers().length;
      m.rotation.y=Math.atan2(-m.position.x,-132-m.position.z);
    });
    j.part='peace';
    api.narrate('The two told how they had recognized Jesus. Though the doors were shut, Jesus stood among them. He told them to be at peace.','Luke 24:33–39 · John 20:19');
  }
  step('return',3,-59.4,'Tell the others in Jerusalem',enterRoom,4);
  const fishDish=new T.Group();
  const fillet=new T.Mesh(new T.SphereGeometry(.24,10,7),api.mat(0xdca66e));
  fillet.scale.set(1.68,.72,1);fishDish.add(fillet);
  const plate=new T.Mesh(new T.CylinderGeometry(.5,.41,.1,16),api.mat(0xf2bc77));
  plate.position.y=-.12;fishDish.add(plate);api.add(fishDish);fishDish.position.set(4.75,.68,-133);
  step('peace',0,-132,'See Jesus’ hands and feet',()=>{
    j.part='fish';
    api.narrate('They thought they saw a spirit. Jesus showed them his hands and feet. He asked if they had any food.','Luke 24:36–41');
  });
  step('fish',4.75,-133,'Offer Jesus the broiled fish',()=>{
    j.part='eat';j.since=api.time;
    api.narrate('They gave him some broiled fish. He ate it in front of them. Thomas was away when Jesus came.','Luke 24:42–43 · John 20:24');
  });
  step('thomas',-2.5,-131,'Come near as Thomas',()=>{
    j.part='believe';
    api.story([{title:'My Lord and my God!',text:'Eight days later Jesus came again with the doors shut. He invited Thomas to look at his hands and reach out to his side. Thomas believed and called him Lord and God.',retelling:'John 20:24–29'}],
      ()=>{api.task('peace');j.part='boat';api.toast('Use Action at the door. Next stop, the Sea of Galilee.',3500);});
  });
  function room(dt){
    const t=api.time-j.since;
    api.posePerson(teacher,{dt,headPitch:j.part==='eat'?.35:0,expression:'listen',talking:j.part!=='eat',
      grip:j.part==='eat'?[[.3,1,.36],[-.3,1,.36]]:[[.62,1.2,.39],[-.62,1.2,.39]]});
    if(j.part==='eat'){
      const u=Math.min(1,t/.94);
      fishDish.position.set(4.75*(1-u),.68+.48*u,-133+1.64*u);
      if(t>1.26)fillet.visible=false;
      if(t>2.58&&api.enterSection(indoors,[-.1,.08,-125.6],'Eight days later')){
        j.part='thomas';teacher.position.set(-3.46,0,-131.95);
        teacher.rotation.y=.37;
        fishDish.visible=false;
        cast(['Thomas','Peter','John','Disciple']);
        api.narrate('Thomas had said he would not believe without seeing Jesus’ wounds. Eight days later they were together again.','John 20:24–26');
      }
    }
  }
  // John 21. A child can go ahead like Peter. The moving fishing boat
  // carries anyone who stays with the others. The shallows always lead out.
  const water=new T.Mesh(new T.PlaneGeometry(36,40),new T.MeshPhongMaterial({
    color:0x308fb2,transparent:true,opacity:.82,depthWrite:false,shininess:40
  }));
  water.position.set(0,0,-163);water.rotation.x=-Math.PI/2;api.add(water);
  const boat=j.boat=api.mover({w:10.7,d:8.85,h:.45,color:0x97613a,speed:1,
    path:t=>[0,.56+.06*Math.sin(t*.95),-158-20*(j.sail||0)]});
  const timber=api.texMat(0x784529,'wood');
  const hull=new T.Mesh(new T.SphereGeometry(1,18,9),timber);
  hull.scale.set(5.65,1.19,4.69);hull.position.y=-1.23;boat.mesh.add(hull);
  const rails=new T.Group();
  for(let i=-4;i<=4;i++){
    const line=new T.Mesh(new T.BoxGeometry(10.52,.036,.028),timber);
    line.position.set(0,.24,i+.22);rails.add(line);
  }
  for(const s of [-1,1]){
    const bench=new T.Mesh(new T.BoxGeometry(8.92,.18,.66),timber);bench.position.set(0,.44,s*3.7);rails.add(bench);
    const oar=new T.Mesh(new T.CylinderGeometry(.07,.075,3.45,7),timber);oar.position.set(s*6.04,.31,1.48);
    oar.rotation.z=-s*1.84;rails.add(oar);
    const blade=new T.Mesh(new T.BoxGeometry(.78,.11,.45),timber);blade.position.set(s*7.85,-.17,1.48);blade.rotation.z=oar.rotation.z+s*1.57;rails.add(blade);
    for(const z of [-4,-2,0,2,4]){
      const brass=new T.Mesh(new T.BoxGeometry(.29,.1,.28),api.mat(0xe1ba6c));
      brass.position.set(s*5.18,.57,z);rails.add(brass);
    }
  }
  api.scenery(rails);boat.mesh.add(rails);
  for(const side of [-1,1]){
    const edge=new T.Mesh(new T.BoxGeometry(.26,.62,8.8),timber);
    edge.position.set(side*5.18,.24,0);boat.mesh.add(edge);
    const rope=new T.Mesh(new T.TorusGeometry(.75,.11,6,22),api.texMat(0xddb66a,'weave'));
    rope.position.set(side*3.94,.37,0);rope.rotation.x=Math.PI/2;boat.mesh.add(rope);
  }
  const fishing=j.net=new T.Group();
  for(let i=0;i<11;i++){
    const fish=SQ.riverFish(i%3===2?0xa5d0d4:0x829fbb,.96);
    fish.position.set(.86*Math.cos(i*1.9),.21+(i%3)*.13,1.34*Math.sin(i*1.9));
    fish.rotation.y=i*1.6;fishing.add(fish);
  }
  const mesh=new T.Mesh(new T.SphereGeometry(1,11,9),new T.MeshLambertMaterial({color:0xf5d291,wireframe:true}));
  mesh.scale.set(1.52,.75,1.99);mesh.position.y=.21;fishing.add(mesh);
  fishing.visible=false;api.add(fishing);
  const helpers=Array.from({length:6},(_,i)=>{
    const m=api.crowdPerson(i+9,0x707c92+i*0xc0005,0xefe6da);
    m.position.set((i%3-1)*2,.25,i<3?2.66:-2.64);m.visible=false;
    m.rotation.y=i%2?1.6:-1.7;boat.mesh.add(m);return m;
  });
  view({minX:-14,maxX:14,minZ:-179,maxZ:-150},[0,.5,-168],9,13,.09);
  const fire=new T.Group();api.add(fire);fire.position.set(-3.6,.5,-187);
  for(let i=0;i<12;i++){
    const coal=new T.Mesh(new T.DodecahedronGeometry(.33,0),api.mat(i%2?0x8f3c26:0x483533));
    coal.position.set(Math.sin(i*2.55)*.84,.13,Math.cos(i*2.55)*.84);fire.add(coal);
  }
  const flame=new T.PointLight(0xff8939,1.29,4);flame.position.y=1.15;fire.add(flame);
  const broiled=SQ.riverFish(0xbb7941,1.2);broiled.position.y=.51;fire.add(broiled);
  const loaf=new T.Mesh(new T.SphereGeometry(.45,10,6),api.mat(0xeaa452));
  loaf.position.set(-4.65,.71,-186.4);loaf.scale.y=.56;api.add(loaf);
  for(const s of [-1,1]){
    for(const z of [-186,-196,-201])api.tree(11.8*s,z,.86,0x788854);
    for(let i=0;i<6;i++)api.rock(12.5*s,-184+i*5.6,1+(i%3)*.52);
  }
  // Mooring stones on one side, shallow water on the other. The crew can
  // jump off the boat at any time after the catch without losing the net.
  j.stones=[[-7.45,-163.8,.59],[-9.24,-168,.9],[-7.45,-172.3,1.35],[-9.3,-176.46,.86],[-7.4,-181,.56]];
  for(const [x,z,h] of j.stones)api.rockBox({x,z,w:2.95,d:2.9,h:h+1.6,y:-1.6,color:0x9a8378});
  step('boat',0,-136,'Later · Join the fishing crew',()=>{
    if(!api.enterSection(deck,[0,.9,-158],'Sea of Galilee'))return;
    j.part='net';api.darkness(.09);
    cast(['Peter','Disciple Jesus loved','Thomas','Nathanael']);
    helpers.forEach((m,i)=>m.visible=i<7-api.activePlayers().length);
    teacher.position.set(-.15,.5,-186.6);teacher.rotation.y=0;
    api.narrate('Seven disciples had fished all night and caught nothing. At dawn a man on shore told them to cast the net on the right side.','John 21:1–6');
  });
  step('net',-4,-158,'Check the left rope',()=>api.toast('The man said the right side. Cross to the other rope.',3200),2);
  step('net',4,-158,'Cast off the right side',()=>{
    j.part='catch';j.since=api.time;
    api.narrate('There were so many fish they could not pull in the net. The disciple Jesus loved told Peter, “It is the Lord.”','John 21:6–7');
  },2);
  step('fire',-3.65,-186.6,'Come to breakfast',()=>{
    j.part='peter';j.question=0;
    teacher.position.set(0,.5,-189.6);teacher.rotation.y=.01;
    api.narrate('Jesus gave them bread and fish. After breakfast he asked Peter three times if he loved him. Walk with him by the water.','John 21:12–17');
  },3.2);
  const stops=j.stops=[[0,-189.6],[5.3,-192.35],[2.2,-198.8]];
  const feed=['Feed my lambs.','Feed my sheep.','Feed my sheep.'];
  function breakfast(ps,dt){
    const t=api.time-j.since;
    if(j.part==='catch'){
      j.net.visible=true;j.net.position.set(4.1+2.88*Math.min(1,t*1.6),Math.max(.05,.85-.68*t),-158);
      if(t>2.2&&api.enterSection(lake,[0,.84,-158.6],'The full net')){
        j.leftAt=api.time;j.part='ashore';api.darkness(0);
        api.toast('Peter went into the water. Ride with the crew or jump ahead. The stepping stones are for our game.',4400);
      }
    }
    if(j.part==='ashore'){
      j.sail=Math.min(1,(api.time-j.leftAt)/6.3);
      j.net.position.set(7-4*j.sail,.06+.48*j.sail,-158-25.3*j.sail);
      for(const b of j.stones)if(ps.some(p=>p.onGround&&Math.abs(p.pos.y-b[2])<.1&&Math.hypot(p.pos.x-b[0],p.pos.z-b[1])<1.71))b.hit=true;
      if(j.sail===1&&ps.some(p=>p.pos.z<-181.9)){
        j.part='fire';
        if(j.stones.every(b=>b.hit))api.teamDiscovery('dawn-stones','Skimming the shallows');
        api.narrate('Peter drew the net ashore. It held 153 large fish and had not torn. Jesus had a charcoal fire ready with fish and bread.','John 21:8–12');
      }
    }
    if(j.part==='peter'){
      const [x,z]=stops[j.question],m=teacher;
      const d=Math.hypot(x-m.position.x,z-m.position.z),u=Math.min(1,dt*2.25/(d||1));
      m.position.x+=(x-m.position.x)*u;m.position.z+=(z-m.position.z)*u;
      m.rotation.y=d>.1?Math.atan2(x-m.position.x,z-m.position.z):0;
      api.posePerson(m,{dt,expression:'listen',stride:d>.1?.6:0,talking:d<.1});
      if(d<.12&&ps.some(p=>Math.hypot(p.pos.x-x,p.pos.z-z)<2.9)){
        const n=j.question++;
        if(n<2)api.narrate('Peter said Jesus knew he loved him. Jesus answered, “'+feed[n]+'”','John 21:'+(15+n));
        else{
          j.part='follow';
          api.story([{title:'Follow me',text:'Peter was grieved at the third question. He said Jesus knew everything and knew he loved him. Jesus told him to feed his sheep, spoke of the death by which Peter would glorify God and told him to follow.',retelling:'John 21:17–19'}],
            ()=>{j.team.end();api.task('shore');j.part='end';api.toast('Jump onto the Bible near the shore.',3100);});
        }
      }
    }else api.posePerson(teacher,{dt,expression:'listen',talking:j.part==='net'});
  }
  for(let i=0;i<24;i++){
    const x=Math.sin(i*33.1)*14.5,z=-153-i*1.13;
    const ripple=new T.Mesh(new T.BoxGeometry(1.48+(i%3)*.29,.018,.085),api.mat(i%2?0x77ccdf:0x99d4dc));
    ripple.position.set(x,.05,z);ripple.rotation.y=Math.sin(i)*.17;decor.add(ripple);
  }
  for(let i=0;i<=10;i++){
    const x=-15+i*3;
    trim(x,6.15,-115,2.9,.38,5.28,0x855537);
    trim(x,6.61,-115,1.6,.6,4.6,0xca9e69,'stone');
    if(i%2)trim(x,2.85,-112.34,.52,5.76,.4,0xdebc84,'stone');
  }
  for(const x of [-2.55,.55]){
    const cup=new T.Mesh(new T.CylinderGeometry(.17,.12,.35,12),api.mat(0xb66e36));
    cup.position.set(x,.95,-101.4);decor.add(cup);
    trim(x,2.39,-104.56,1.12,1.04,.12,0xffdf94);
  }
  for(let i=0;i<5;i++)trim(-1+(i-2)*1.48,3.8,-103.26,1.48,.12,3,i%2?0xe7c79e:0x90614a,'cloth');
  for(const x of [-4.55,2.55])trim(x,1.87,-101.98,.13,3.74,.13,0x6e4331);
  api.scenery(decor);
  j.tick=dt=>{
    const team=api.activePlayers();if(!team.length)return;
    if(['road','supper','return'].includes(j.part)){
      listen(team,dt);
      const lane=j.part==='road'?out:j.part==='return'?back:[];
      for(const b of lane)if(team.some(p=>p.onGround&&Math.abs(p.pos.y-b[2])<.09&&Math.hypot(p.pos.x-b[0],p.pos.z-b[1])<1.75))b.hit=true;
      if(j.part==='return'&&!j.high&&out.every(b=>b.hit)&&back.every(b=>b.hit)){
        j.high=true;api.teamDiscovery('emmaus','The high road both ways');
      }
    }else if(['peace','fish','eat','thomas','believe','boat'].includes(j.part))room(dt);
    else breakfast(team,dt);
  };
  j.target=()=>{
    if(j.part==='peter'){const [x,z]=stops[j.question];return [x,2,z];}
    return ({road:[-1,1.6,-99.4],return:[3,1.6,-59.4],peace:[0,2,-132],fish:[4.75,1.3,-133],thomas:[-2.5,2,-131],
      boat:[0,2,-136],net:[4,2,-158],ashore:[0,2,-186],fire:[-3.65,2,-186.6],end:[8,2,-199]})[j.part]||null;
  };
  j.hint=()=>({road:'Go with the stranger · Road or blue steps',supper:'Watch him break the bread',return:'Hurry back · Follow the gold steps to Jerusalem',
    peace:'Action beside Jesus',fish:'Action by the fish on the right',eat:'Watch Jesus eat',thomas:'Go to Jesus as Thomas',boat:'Action by the barred door',
    net:'Take the right rope',catch:'Look toward the shore',ashore:'Ride the boat or jump into the shallows',fire:'Action beside the charcoal fire',peter:'Walk with Jesus · '+(j.question+1)+' of 3',
    end:'Jump onto the Bible by the shore'})[j.part]||'';
}
