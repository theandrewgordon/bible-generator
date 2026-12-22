/* =====================================================================
 * LEVEL 4-3: THE SHEPHERD'S HILLS  (1 Samuel 16-17)
 * ---------------------------------------------------------------------
 * God chose the youngest son, the shepherd boy David. North to south:
 *   Jesse's house and the sheepfold (z 34..22)
 *   A stream (z 18) with stepping stones; the pasture beyond (z 16..4): gather the sheep
 *   The road down to the valley of Elah (z 2..-30): Israel's camp, the brook, and far across the
 *   valley the giant Goliath. In the campaign David runs out to meet him (z -28..-53).
 * Tasks: sheep into the fold; carry the food Jesse sends to the brothers; choose five smooth stones.
 * A lion (pasture) and a bear (road down) charge at anyone nearby: dodge at the red sign or climb a rock (1 Samuel 17:34).
 * The campaign plays the sling encounter. The original excursion uses story cards.
 * Only edit THIS file to change the level. See GEMINI.md and CAMPAIGN.md.
 * ===================================================================== */

const HILLS = {
  FOLD: [-10, 27],
  HOUSE: [6, 30],
  CAMP: [0, -22],
  STREAM: 18,
  sheep: [],
  food: [],
  stones: [],
  actors: [],
  tents: []
};

// These rigs and props belong to this episode. They never add collision, tasks or controls.
function hillsPerson(api,robe,scarf,scale=1,look={}) {
  const g=api.storyPerson(robe,scarf,scale,look),actor=g.userData.storyActor;
  actor.phase=HILLS.actors.length*1.17;g.userData.hillsActor=actor;HILLS.actors.push(actor);return g;
}
function hillsTalk(api,options) { return api.conversation(options); }
function hillsTent(api,x,z,color,distant) {
  const T=api.THREE,g=api.clothTent({x,z,color,distant});
  HILLS.tents.push(g);
  if(distant)return g;
  // Woven stripes and lozenges follow the pitched panels. One extra draw
  // per nearby tent, so the entire design fades with its own canvas.
  const points=[],colors=[];
  const linen=new T.Color(0xffdfa1),dye=new T.Color(x<0?0x8b3e28:0x21626a);
  for(const side of [-1,1]){
    function stitch(col,...pts){
      for(const [u,d] of pts){
        points.push(side*(1.45*(1-u)+.009),.132+2.06*u,d);
        colors.push(col.r,col.g,col.b);
      }
    }
    for(const e of [-1,1]){
      for(const [start,end,col] of [[.79,.84,linen],[.88,1.2,dye],[1.24,1.3,linen]]){
        const a=[0,e*start],b=[0,e*end],c=[1,e*end],d=[1,e*start];
        stitch(col,a,b,c,a,c,d);
      }
      for(let i=0;i<6;i++){
        const u=(i+.5)/6,a=[u-.061,e*1.04],b=[u,e*.916],c=[u+.061,e*1.04],d=[u,e*1.164];
        // Lift the pattern just clear of the darker band.
        const offset=points.length;stitch(linen,a,b,c,a,c,d);
        for(let k=offset;k<points.length;k+=3)points[k]+=side*.009;
      }
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const trim=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  trim.name='hills-woven-bands';trim.receiveShadow=true;g.add(trim);
  return g;
}


function hillsDress(api) {
  const T=api.THREE,g=new T.Group();g.name='camp-and-fold-details';
  const add=(geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,api.terrain(x,z)+y,z);m.castShadow=true;g.add(m);return m;};
  // Supplies stay against the camp edge, clear of the food destination and fragment routes.
  [9.8,10.6].forEach((x,i)=>{const jar=add(new T.SphereGeometry(.35,12,8),api.texMat(i?0x98744f:0xb08660,'clay'),x,.38,-25.5);jar.scale.y=1.15;add(new T.TorusGeometry(.16,.045,6,12),api.texMat(0x806043,'clay'),x,.72,-25.5).rotation.x=Math.PI/2;});
  [-10.1,-9.1].forEach(x=>{const shield=add(new T.CylinderGeometry(.47,.47,.09,16),api.texMat(0x807156,'wood'),x,.56,-26);shield.rotation.set(Math.PI/2-.18,0,.12);const boss=add(new T.SphereGeometry(.13,10,8),api.texMat(0x9b855e,'bronze'),x,.56,-25.9);boss.scale.z=.4;});
  // Two practical lamps: warm landmarks, never collectible or a puzzle requirement.
  [[-12.2,29.5],[7.3,-25.3]].forEach(([x,z])=>{
    add(new T.CylinderGeometry(.035,.05,.8,8),api.texMat(0x765b3c,'wood'),x,.4,z);
    const bowl=add(new T.SphereGeometry(.17,10,8),api.texMat(0x94744d,'clay'),x,.84,z);bowl.scale.y=.45;
    const light=new T.PointLight(0xffd89b,.65,7,2);light.position.set(x,api.terrain(x,z)+1.15,z);api.add(light);
    const wick=add(new T.SphereGeometry(.06,8,6),new T.MeshBasicMaterial({color:0xffdf9e}),x,.94,z);wick.scale.y=1.5;
  });
  api.scenery(g);
}

// Flat landing caps and all collision stay in the original volumes.
function hillsLanding(api,o) {
  const h=api.rockBox(o),T=api.THREE;
  const cap=new T.Mesh(new T.PlaneGeometry(o.w-.08,o.d-.08),api.texMat(0xc5c3ad,'paving'));
  cap.rotation.x=-Math.PI/2;cap.position.y=o.h/2+.006;cap.receiveShadow=true;cap.name='hills-landing-cap';h.mesh.add(cap);
  return h;
}
function hillsWatchtower(api,o) {
  const h=api.rockBox(o),T=api.THREE,g=new T.Group();g.name='watchtower-stone-courses';
  const stone=api.texMat(0xc4b494,'stone');
  const piece=(w,d,hh,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,hh,d),mat);m.position.set(x,y,z);g.add(m);};
  // The eroded face supplies the courses; a shallow rim stays inside the original landing.
  [-1,1].forEach(sd=>{piece(o.w-.04,.05,.13,0,o.h/2-.09,sd*(o.d/2-.035),stone);piece(.05,o.d-.04,.13,sd*(o.w/2-.035),o.h/2-.09,0,stone);});
  api.scenery(g);h.mesh.add(g);h.mesh.name='hills-watchtower';HILLS.watchtower=h;return h;
}
function hillsChampion(api) {
  const T=api.THREE,g=api.storyPerson(0x514b44,0x4c4338,2.4,{beard:0x352d28,skin:0xb9845f}),a=g.userData.storyActor;
  g.name='goliath-champion';g.position.set(1,api.terrain(1,-31),-31);
  // The bronze helmet, coat of scales, greaves and iron spearhead follow 1 Samuel 17:5–7.
  // A distant witness model, never an enemy controller or attack target.
  const bronze=api.texMat(0x9b7944,'bronze'),iron=api.texMat(0x625e57,'bronze'),wood=api.texMat(0x685038,'wood');
  const gear=new T.Group();gear.name='champion-coat';
  const mesh=(parent,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  // Shorter tunic exposes the separate greaves, rather than hiding armor under a floor-length robe.
  a.body.children[0].geometry=new T.CylinderGeometry(.26,.42,.7,20,3);a.body.children[0].position.y=.65;
  // The woven belt now shares the yoke mesh. Find the separate robe
  // edging by shape so changes to the costume never move the head pivot.
  const hem=a.body.children.find(part=>part.geometry?.type==='TorusGeometry');
  hem.position.y=.30;
  mesh(gear,new T.CylinderGeometry(.285,.43,.66,18),bronze,0,.66,0);
  for(let row=0;row<5;row++)for(let col=0;col<12;col++){
    const y=.39+row*.12,r=.423-row*.026,angle=(col+(row%2)*.5)/12*Math.PI*2;
    const scale=mesh(gear,new T.SphereGeometry(.05,6,4),bronze,Math.sin(angle)*r,y,Math.cos(angle)*r);
    scale.scale.set(1,1.25,.28);scale.rotation.y=angle;
  }
  api.scenery(gear);a.body.add(gear);
  // Helmet clears the pupils; cheek guards sit beside, never in front of, the face.
  const helm=mesh(a.head,new T.SphereGeometry(.37,16,10,0,Math.PI*2,0,Math.PI*.43),bronze,0,.29,0);helm.name='champion-helmet';
  [-1,1].forEach(sd=>{mesh(a.head,new T.BoxGeometry(.065,.19,.16),bronze,sd*.32,.17,0);const greave=mesh(a.rig,new T.CylinderGeometry(.1,.125,.27,10),bronze,sd*.14,.18,.085);greave.name='champion-greave';});
  const spear=new T.Group();spear.name='champion-spear';
  mesh(spear,new T.CylinderGeometry(.033,.04,2.15,8),wood,0,.66,0);
  mesh(spear,new T.ConeGeometry(.085,.29,8),iron,0,1.88,0);
  api.scenery(spear);a.hands[1].add(spear);spear.position.set(.015,0,.035);
  a.arms[1].rotation.set(-.05,0,-.1);a.arms[0].rotation.z=-.22;
  a.smile.visible=false;a.mouthOpen.visible=false;a.brows.forEach((b,i)=>b.rotation.z=Math.PI/2+(i?-.17:.17));
  g.userData.champion={actor:a,spear,helm};api.add(g);return g;
}
function hillsDavidGear(api,g) {
  const T=api.THREE,a=g.userData.storyActor,gear=new T.Group();gear.name='david-scrip-and-sling';
  const leather=api.texMat(0x795333,'cloth'),cord=api.mat(0x9d8661);
  const bag=new T.Mesh(new T.SphereGeometry(.16,12,8),leather);bag.position.set(-.30,.49,.18);bag.scale.set(1,1.3,.55);gear.add(bag);
  // A looped sling hangs at the belt; no weapon input or new task is added.
  const sling=new T.Mesh(new T.TorusGeometry(.11,.012,5,14),cord);sling.scale.y=1.7;sling.position.set(.29,.45,.22);gear.add(sling);HILLS.beltSling=sling;
  api.scenery(gear);a.body.add(gear);
}

function hillsAnimate(api,dt) {
  const t=api.time,ps=api.activePlayers(),blend=Math.min(1,dt*6);
  for(const a of HILLS.actors){
    const g=a.g;if(!g.visible)continue;
    if(!a.home)a.home=g.position.clone();
    let near=null,dist=5;
    for(const p of ps){const d=Math.hypot(p.pos.x-g.position.x,p.pos.z-g.position.z);if(d<dist){dist=d;near=p;}}
    const talk=a.talkUntil>t&&a.listener&&!a.listener.bubble;
    const walking=a.walk&&!near&&!talk&&!api.taskDone('sheep');
    const arrived=g===HILLS.david&&HILLS.endT!==undefined;
    let stride=0;
    if(walking){a.walkClock=(a.walkClock||0)+dt;const u=Math.sin(a.walkClock*.65);g.position.z=a.home.z+u*.75;stride=Math.cos(a.walkClock*.65)*.48;}
    if(a.brother&&HILLS.shoutAt!==undefined){
      const u=Math.min(1,(t-HILLS.shoutAt)/.9);
      g.position.z=a.home.z+1.55*u;
      stride=u<1?-.72:0;
    }
    if(arrived){const u=Math.min(1,(t-HILLS.endT)/2.4);g.position.x=a.home.x+u*2;g.position.z=a.home.z-u*1.5;stride=u<1?1.04:0;}
    g.position.y=api.terrain(g.position.x,g.position.z)+Math.abs(Math.sin(t*7))*Math.abs(stride)*.035;
    const target=talk?a.listener:near;
    let yaw=target?Math.atan2(target.pos.x-g.position.x,target.pos.z-g.position.z):walking?(stride>0?0:Math.PI):arrived?Math.atan2(2,-1.5):a.brother&&HILLS.challenge&&!arrived?Math.PI:0;
    let d=yaw-g.rotation.y;while(d>Math.PI)d-=Math.PI*2;while(d< -Math.PI)d+=Math.PI*2;g.rotation.y+=d*blend;
    api.posePerson(g,{dt,stride,talking:talk,cheer:HILLS.endT!==undefined&&a.brother,expression:a.brother&&HILLS.challenge&&HILLS.endT===undefined?'worry':'calm'});
  }
}

const LEVEL = {
  id: '4-3',
  bibleConnection: {"passage": "1 Samuel 16–17", "text": "God chose David, a shepherd, and David killed Goliath while trusting the LORD. Our sheep, food delivery and brook stones explore events around that victory. The killing is told plainly in the story, not made into a player attack task."},
  world: 'World 4-3',
  title: 'The Shepherd\'s Hills',
  sky: 0xbacbd1,
  ambient: .86,
  courseTheme: 'green',  // Meadow landings stay distinct from the rock along the rim.
  artDirection: {textureStrength:.35,storyPlants:14,ambientCount:12,checkpointSigns:false},
  decor: {grass:54,flowers:8,pebbles:18,plants:false},
  leafIcon: '🐑',
  leafColor: 0xf5f5f4,
  leafShape: 'round',
  spawn: [0, 31],
  bounds: { minX: -21, maxX: 21, minZ: -34, maxZ: 36 },
  approach: ['stones', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage: 'Bring the sheep safely into the fold. Jesse and David can help you find the way.',

  intro: [
    { text: 'But the LORD said unto Samuel, Look not on his countenance, or on the height of his stature; because I have refused him: for the Lord seeth not as man seeth; for man looketh on the outward appearance, but the LORD looketh on the heart.', ref: '1 Samuel 16:7' },
    { text: 'The LORD is my shepherd; I shall not want.', ref: 'Psalm 23:1' }
  ],

  introStory: [
    { art: '🫒', title: 'A shepherd chosen', text: 'God chose David, Jesse’s youngest son, and sent Samuel to anoint him as the next king. David cared for the sheep.\n\nJust for our game: explore his hills and help with the flock and food.' },
    { art: '💛', text: 'But the LORD said unto Samuel, Look not on his countenance, or on the height of his stature; because I have refused him: for the Lord seeth not as man seeth; for man looketh on the outward appearance, but the LORD looketh on the heart.', ref: '1 Samuel 16:7' }
  ],

  tasks: [
    { id: 'sheep', icon: '🐑', label: 'Bring the sheep into the fold', total: 6 },
    { id: 'food', icon: '🧺', label: 'Take food to the brothers at the camp', total: 1, lockedUntil: 'sheep' },
    { id: 'stones', icon: '🪨', label: 'Choose five smooth stones from the brook', total: 5, lockedUntil: 'food' }
  ],

  memoryVerse: { text: 'The LORD is my shepherd; I shall not want.', ref: 'Psalm 23:1' },

  ending: {
    verse: { text: 'And all this assembly shall know that the LORD saveth not with sword and spear: for the battle is the LORD’s, and he will give you into our hands.', ref: '1 Samuel 17:47' },
    message: 'David killed Goliath. The LORD gave Israel the victory. God looks at the heart, and we can trust Him.'
  },

  recall: {kind:'stones',place:'David in the valley of Elah',answers:[
    'People see the outside. The LORD looks at the heart.', 'David struck Goliath with a stone from his sling and killed him.',
    'David said the battle belonged to the LORD.'
  ]},
  readingShot(api,page){
    if(page.scene==='victory'&&HILLS.endT===undefined)return [0,41.95,-24,13.2,.13];
    if(page.scene==='champion')return [1,HILLS.giant.position.y+2,-31,7,.18];
    if(['trust','victory'].includes(page.scene) || page.ref==='1 Samuel 17:47' || page.ref==='1 Samuel 17:40'){
      return [-4,HILLS.david.position.y+1,-18,page.scene==='victory'?6:4.3,.28];
    }
    return null;
  },
  quiz: [
    { q: 'What does the LORD look at?', ref: '1 Samuel 16:7', options: ['How tall you are', 'The heart', 'Your clothes'], answer: 1 },
    { q: 'What does the Bible say David did to Goliath?', ref: '1 Samuel 17:50', options: ['Only frightened him', 'Killed him with a sling and a stone', 'Made friends with him'], answer: 1 },
    { q: 'Whose battle did David say it was?', ref: '1 Samuel 17:47', options: ['The king\'s', 'His own', 'The LORD\'s'], answer: 2 }
  ],

  music: {
    bpm: 104,
    notes: [67, 0, 71, 0, 74, 72, 71, 0, 69, 0, 67, 69, 71, 0, 0, 0,
            72, 0, 74, 76, 74, 0, 72, 71, 69, 0, 67, 0, 66, 67, 0, 0],
    bass: [43, 43, 48, 48, 50, 50, 43, 43]
  },

  onCallText(kind, n) {                                                 // said once; after that the bleat says it
    if (HILLS.saidCall) return '';
    HILLS.saidCall = true;
    return n > 1 ? n + ' sheep follow the shepherd.' : 'A sheep follows you.';
  },

  /* ---------- ground shape ---------- */
  terrain(x, z) {
    let h = Math.sin(x * 0.25) * Math.cos(z * 0.2) * 0.5 + 0.5;
    if (Math.abs(z - HILLS.STREAM) < 2.2) h -= 2.4 * Math.min(1, (2.2 - Math.abs(z - HILLS.STREAM)) / 0.9);   // the stream
    if (z < 0) h -= Math.min(2.2, -z * 0.12);                             // down into the valley
    if (Math.abs(z + 14) < 1.6) h -= 0.25;                                // the brook bed (shallow)
    h += Math.max(0, Math.abs(x) - 17) * 1.2;
    return h;
  },

  groundColor(x, z, h) {
    if (Math.abs(z - HILLS.STREAM) < 1.6) return 0x3b82c4;
    if (Math.abs(z + 14) < 1.3) return 0x9fb7c9;
    if (z < -26) {
      if(LEVEL.valley&&Math.abs(x-3*Math.sin((z+29)*.46))<2.4)return 0xcab085;
      return 0xb59d73;
    }
    if (Math.abs(x)>20) return 0x91a551;
    if (Math.abs(x)>17) return Math.sin(z*.65+x*.43)>.12?0xa9956b:0x8a815b;
    // A quiet worn path links the left crossing, pasture and camp; the brook remains distinct.
    const trail=z>14?-2:Math.sin(z*.12);
    if(z<23&&z>-26&&Math.abs(x-trail)<1.6)return 0xbcae8d;
    return Math.sin(x*.13+Math.cos(z*.11))>.2?0x96a573:0x849762;
  },

  /* ---------- build ---------- */
  build(api) {
    const T = api.THREE;
    const person = (robe, scarf, s, o) => hillsPerson(api, robe, scarf, s, o);

    // --- Jesse's house and the sheepfold (a stone ring with a gap) ---
    const [hx, hz] = HILLS.HOUSE;
    api.box({ x: hx + 2, z: hz + 2.5, w: 6, d: 4, h: 3, color: 0xcdb98f, house: true });
    const jesse = person(0x57534e, 0xe7e5e4, 1, { age: 'elder', beard: true, cane: true }); jesse.position.set(2.5, api.terrain(2.5,31), 31); api.add(jesse); HILLS.jesse=jesse;
    const [fx, fz] = HILLS.FOLD;
    [[0, 3, 7, 0.6], [-3.3, 0, 0.6, 6.6], [3.3, 1.6, 0.6, 3.4], [-2, -3, 3, 0.6], [2.4, -3, 2.4, 0.6]].forEach(([dx, dz, w, d]) => api.rockBox({ x: fx + dx, z: fz + dz, w, d, h: 1.1, color: 0xa8957a }));
    const shepherdDavid=person(0xa66d45,0xc9b78b,.95,{hair:0x4d3022,staff:true});
    shepherdDavid.position.set(-5.2,api.terrain(-5.2,25),25);api.add(shepherdDavid);HILLS.shepherdDavid=shepherdDavid;
    shepherdDavid.userData.hillsActor.walk=true;
    HILLS.pastureConversation=hillsTalk(api,{person:shepherdDavid,speaker:'David',label:'Ask David about the sheep',clue(){
      const f=HILLS.sheep.find(f=>f.state==='idle');return {text:'I care for my father’s sheep. Call them, then lead them through the gap in the fold.',at:f?[f.pos.x,f.pos.y+1,f.pos.z]:[fx,1,fz]};
    }});

    // --- the stream with stepping stones ---
    const water = new T.Mesh(new T.PlaneGeometry(42, 4.4), new T.MeshLambertMaterial({ color: 0x288ebb, transparent: true, opacity: 0.92 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, -0.6, HILLS.STREAM); api.add(water);
    api.hazard({ x: 0, z: HILLS.STREAM, w: 44, d: 3.2 }, { maxY: -0.6, except: (p) => p.role.id === 'fisherman', msg: 'Splash! Use the stepping stones (the Fisherman can wade).' });
    const crossings=[[-2, 19.6], [0.2, 18], [-1.4, 16.4], [8, 19.4], [9.8, 17.8], [8.4, 16.4]].map(([x, z]) => hillsLanding(api,{ x, z, w: 1.3, d: 1.3, h: 0.5, y: -0.1, color: 0x9ca3af }));

    hillsFishRun(api,crossings);

    // --- the sheep, scattered in the pasture ---
    [[-12, 12], [-5, 9], [3, 13], [10, 10], [14, 5], [-15, 5]].forEach(([x, z]) => {
      HILLS.sheep.push(api.follower({ x, z, kind: 'sheep',
        deliverTo: { x: fx, z: fz, r: 2.6 },
        parkAt: (f) => { const k = HILLS.sheep.indexOf(f); return [fx - 1.8 + (k % 3) * 1.8, api.terrain(fx, fz), fz - 1 + Math.floor(k / 3) * 1.8]; },
        onDeliver(p) {
          api.task('sheep'); api.servant(p, 3);
          if (api.taskDone('sheep')) {
            HILLS.deliveryBridge?.show(true);                                  // (the task board counts the others: no pop-up)
            api.toast('🧺 Jesse sends David with food for his brothers in King Saul\'s army (1 Samuel 17:17). Carry it down to the camp!', 4500);
          }
        } }));
    });

    hillsFlock(api);

    // --- a lion and a bear (1 Samuel 17:34): dodge them, never fight them. Jump aside at the red sign, or climb up high ---
    HILLS.lion = api.critter({ kind: 'lion', x: 13, z: 8, r: 7, sight: 6.5, speed: 8.5, msg: '🦁 A lion came for the flock (1 Samuel 17:34)! Watch for the red sign and jump aside, or climb up high.' });
    HILLS.bear = api.critter({ kind: 'bear', x: -7, z: -5, r: 7, sight: 6.5, speed: 8, msg: '🐻 A bear! Watch for the red sign and jump aside: rocks and ledges are safe.' });
    [[16.5, 12.5], [9, 3.5], [-11, -1.5], [-3, -9]].forEach(([x, z]) => api.rockBox({ x, z, w: 2.2, d: 2.2, h: 1.6, color: 0x9c8b6e, house: false }));   // safe rocks to climb

    // --- food from Jesse's house ---
    // one basket (parched corn, ten loaves, ten cheeses: 1 Samuel 17:17–18), one trip down the hills
    [['the corn, loaves and cheeses', 0xc68a3c, hx, hz - 2]].forEach(([name, col, x, z]) => {
      const g = new T.Group();
      const basket = new T.Mesh(new T.CylinderGeometry(0.42, 0.32, 0.4, 12), api.mat(0x8b5e34)); g.add(basket);
      const top = new T.Mesh(new T.SphereGeometry(0.34, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), api.mat(col)); top.position.y = 0.18; g.add(top);
      const it = api.carryable({ x, z, mesh: g, name, to: 'the brothers at the camp',
        deliverTo: { x: HILLS.CAMP[0], z: HILLS.CAMP[1], r: 3 },
        onDeliver(p) {
          if(HILLS.errand)HILLS.runner=p;
          api.task('food'); api.servant(p, 4, 'for serving your brothers!');
          if (api.taskDone('food')) LEVEL._giant(api);                // (the task board counts the others)
        } });
      it.blocked = () => (api.taskDone('sheep') ? true : 'Food for David\'s brothers. Get the sheep safe first.');
      HILLS.food.push(it);
    });

    // --- the camp of Israel; across the valley, the Philistines and the giant ---
    const [cx, cz] = HILLS.CAMP;
    [[-6, -20], [-2, -24], [5, -21], [9, -24], [-10, -24]].forEach(([x, z],i)=>hillsTent(api,x,z,i%2?0x9b8768:0xb9a583,false));
    HILLS.brothers=[];
    [[-2, -19.4, 0x934e37], [1.6, -19.6, 0x4d6479], [3.4, -18.6, 0x657249]].forEach(([x, z, r]) => { const b = person(r, 0xd6c9ad, 1, { beard: true }); b.position.set(x, api.terrain(x, z), z); b.userData.hillsActor.brother=true; api.add(b);HILLS.brothers.push(b); });
    [[-8, -33], [6, -33], [14, -33]].forEach(([x,z])=>hillsTent(api,x,LEVEL.valley?-66:z,0x81544a,true));
    const giant=hillsChampion(api);HILLS.giant=giant;
    HILLS.flight=new api.THREE.Mesh(new api.THREE.SphereGeometry(.18,10,8),api.mat(0xc1ae89));
    HILLS.flight.visible=false;api.add(HILLS.flight);
    if(LEVEL.valley)hillsValley(api);
    else api.rockBox({ x: 0, z: -28.5, w: 42, d: 0.8, h: 1.2, color: 0x9c8b6e });  // the edge of the valley floor (stay on Israel's side)
    // five smooth stones in the brook (shown after the giant's challenge)
    [[-8, -14], [-4, -13.6], [0, -14.3], [4, -13.8], [8, -14.2]].forEach(([x, z]) => {
      const m = new T.Mesh(new T.SphereGeometry(.285, 16, 12), new T.MeshPhongMaterial({color:0xffda89,specular:0xfff9ca,shininess:23})); m.scale.set(1,.68,.87); m.position.set(x, api.terrain(x, z) + .205, z); m.visible = false; api.add(m);
      // A pale seam and a glint separate each stone from the ground.
      const seam=new T.Mesh(new T.TorusGeometry(.279,.019,5,24),api.mat(0xfff2cf));
      seam.rotation.x=1.12;m.add(seam);
      api.addGlow(m,0xffebb0,1.45,.52);
      const st = { m, x, z, got: false };
      st.inter = api.interact({ x, z, r: 1.8, label: 'Choose a smooth stone',
        can: () => (api.taskDone('food') ? true : 'A smooth stone in the brook.'),
        use(p) {
          if(st.got)return;
          this.remove(); m.visible = false; st.got = true; st.taken=api.time;
          api.task('stones'); api.servant(p, 2);
          api.bell([0,1,2,1,2][api.taskCount('stones')-1]);
        } });
      st.inter.alive = false;
      HILLS.stones.push(st);
    });

    hillsBrook(api);

    // --- fragments ---
    // 1: in the stream (the Fisherman nets it)
    api.fragment({ x: -14, z: HILLS.STREAM, y: 0.1, net: true });
    // 2: crumbling stones up a rocky hill
    [[15, 30, 1.2], [16.4, 27.6, 2.3], [15, 25.2, 3.4]].forEach(([x, z, t]) => api.crumble({ x, z, top: api.terrain(x, z) + t }));
    api.rockBox({ x: 15.6, z: 22.6, w: 2.4, d: 2.4, h: 4.4, color: 0x9c8b6e });
    api.fragment({ x: 15.6, z: 22.6, y: api.terrain(15.6, 22.6) + 4.4 + 1.3 });
    // 3: a spring up onto a watchtower over the camp
    const ty = api.terrain(-14, -18);
    hillsWatchtower(api,{ x: -14, z: -18, w: 2.4, d: 2.4, h: 4.2, y: ty, color: 0xb59a6d });
    api.spring({ x: -14, z: -14.8 });
    api.fragment({ x: -14, z: -18, y: ty + 4.2 + 1.3 });

    // --- Golden Scroll challenge course: on the west hills ---
    const plan = [['block', 1.0], ['float', 1.0], ['crumble', 0.9], ['float', 0.8], ['spring', 0.2], ['float', 4.2], ['crumble', 0.6]];
    let ctop = 0;
    const climb=plan.map(([kind, rise], i) => {
      const z = 12 - i * 2.9, x = -19 + (i % 2 ? 0.3 : -0.3);
      ctop = i === 0 ? api.terrain(x, z) + 1.0 : ctop + rise;
      return { x, z, top: ctop, kind };
    });
    api.course(climb);
    hillsDescent(api,climb[climb.length-1]);

    api.leaves([[0, 26], [-6, 22], [4, 22], [-8, 10], [6, 8], [0, 4], [-4, -2], [4, -6], [0, -10], [-6, -16], [6, -17], [12, 14], [16.4, 27.6, api.terrain(16.4, 27.6) + 3.2]]);
    // Give the high west-hill route room before the stream's closer, sideways view.
    api.camZone({ minX: -21, maxX: -17.5, minZ: -8, maxZ: 15, yaw: -0.12, height: 16, back: 22, focus: [-19, 7, 2], pull: 0.3 });
    // Look down the two stepping-stone lanes so a held direction stays predictable.
    api.camZone({ minX: -19, maxX: 19, minZ: HILLS.STREAM - 4, maxZ: HILLS.STREAM + 4, yaw: 0.04, height: 14.5, back: 12, focus: [3.8, 0, HILLS.STREAM], pull: 0.22 });
    HILLS.conversation=hillsTalk(api,{person:jesse,speaker:'Jesse',label:'Ask Jesse about David',clue(){
      if(!api.taskDone('sheep')){const sheep=HILLS.sheep.find(f=>f.state==='idle');return {text:'God chose David, our shepherd. Bring the scattered sheep back to the fold.',at:sheep?[sheep.pos.x,sheep.pos.y+1,sheep.pos.z]:[HILLS.FOLD[0],1,HILLS.FOLD[1]]};}
      if(!api.taskDone('food')){const held=api.players().some(p=>HILLS.food.includes(p.holding)),food=HILLS.food.find(f=>!f.delivered&&!f.holder);return {text:'Take this food to David’s brothers at the camp.',at:held?[HILLS.CAMP[0],1,HILLS.CAMP[1]]:food?[food.x,food.y+1,food.z]:[HILLS.CAMP[0],1,HILLS.CAMP[1]]};}
      return {text:'David trusted the LORD. Look for five smooth stones in the brook.',at:[0,1,-14]};
    }});
    const david=person(0xa66d45,0xc9b78b,.95,{hair:0x4d3022});david.position.set(-4,api.terrain(-4,-18),-18);david.visible=false;api.add(david);HILLS.david=david;hillsDavidGear(api,david);
    HILLS.davidConversation=hillsTalk(api,{person:david,speaker:'David',label:'Speak with David',clue(){
      if(HILLS.endT!==undefined)return {text:'The LORD gave Israel the victory. We can trust Him.',at:[HILLS.CAMP[0],1,HILLS.CAMP[1]]};
      if(!api.taskDone('food')){const food=HILLS.food.find(f=>!f.delivered&&!f.holder);return {text:'My father sent food for my brothers. Look for the basket by our house.',at:food?[food.x,food.y+1,food.z]:[HILLS.CAMP[0],1,HILLS.CAMP[1]]};}
      const stone=HILLS.stones.find(s=>!s.got);
      if(stone)return {text:'The LORD delivered me from the lion and bear. The battle is His.',at:[stone.x,1,stone.z]};
      return {text:'The battle is the LORD’s. Gather with us at the camp.',at:[HILLS.CAMP[0],1,HILLS.CAMP[1]]};
    }});
    HILLS.campView=api.camZone({minX:-13,maxX:13,minZ:-28,maxZ:-16,yaw:.15,height:10,back:17,focus:[0,1,-25],pull:.18});
    hillsDress(api);

  },

  _giant(api) {
    const challenged=HILLS.challenge;
    HILLS.challenge=true;
    if(window.SQJourney){
      const ready=()=>{
        HILLS.atBrook=true;
        HILLS.stones.forEach(s=>{s.m.visible=true;s.inter.alive=true;});
        api.toast('Use Action or jump onto stones. Land on all five for a team secret!',4800,'brook');
      };
      const before=()=>{
        if(!HILLS.council){ready();return;}
        HILLS.council.ready=ready;
        api.narrate('Eliab was angry with David for asking about Goliath. Word reached King Saul, who sent for David. Find Saul near the eastern tents.','1 Samuel 17:28–31');
      };
      if(challenged)before();
      else api.story([{scene:'champion',title:'Forty days',text:'The giant challenged Israel morning and evening. The soldiers were afraid. David offered to go.'}],before);
      return;
    }
    api.story([
      { art: '🛡️', scene:'champion', text: 'And there went out a champion out of the camp of the Philistines, named Goliath, of Gath, whose height was six cubits and a span.', ref: '1 Samuel 17:4' },
      { art: '🦁', scene:'trust', text: 'David said moreover, The LORD that delivered me out of the paw of the lion, and out of the paw of the bear, he will deliver me out of the hand of this Philistine. And Saul said unto David, Go, and the LORD be with thee.', ref: '1 Samuel 17:37' }
    ], () => { HILLS.stones.forEach((s) => { s.m.visible = true; s.inter.alive = true; }); api.toast('🪨 Go down to the brook and choose five smooth stones.', 3500); });
  },

  storyShepherd(p,f) {
    return f.kind==='sheep'&&HILLS.errand?.actors[0].player===p;
  },
  onPlay(api) {
    if(!window.SQJourney||LEVEL.excursion)return;
    LEVEL.finale.message='Jump on the Bible to finish, or try the gold music note in the brook!';
    davidCouncil(api);
    HILLS.runner=api.players().find(p=>p.role.id==='shepherd')||api.players()[0];
    HILLS.shepherdDavid.visible=false;
    HILLS.jumps=new Set();
    HILLS.airborne=new Set();
    HILLS.errand=api.storyCast([{name:'David',robe:0xa66d45,scarf:0xc9b78b,look:{beard:false,hair:0x4d3022}}],{
      allowSwap:true,
      assign(i,ps){
        if(!ps.includes(HILLS.runner))HILLS.runner=ps[0];
        return HILLS.runner;
      },
      pose:(i,p)=>p.holding?{grip:[[-.37,1,.7],[.37,1,.7]]}:
        HILLS.charge?.sling.visible?{grip:[null,[.65,1.35,.18]],expression:'listen'}:{expression:'listen'}
    });
  },
  _brookLeap(api) {
    if(!HILLS.errand||!HILLS.atBrook||api.taskDone('stones'))return;
    for(const p of api.players()){
      if(p.bubble||p.carriedBy||p.riding||p.seat||!p.joined){
        HILLS.airborne.delete(p);continue;
      }
      if(!p.onGround){
        if(p.vel.y>1)HILLS.airborne.add(p);
        continue;
      }
      if(!HILLS.airborne.delete(p))continue;
      const st=HILLS.stones.find(s=>!s.got&&s.inter.alive&&Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<1.32&&Math.abs(p.pos.y-s.m.position.y)<.65);
      if(!st)continue;
      HILLS.jumps.add(st);
      st.inter.use(p);
      api.puff(st.x,st.m.position.y,st.z,0xffdc72,8);
      if(HILLS.jumps.size===5){
        SQ.state.fieldPlay.collect.push({id:'hills-skip',name:'Five skipping stones'});
        HILLS.skipSong=true;
      }else if(HILLS.jumps.size===api.taskCount('stones')){
        api.toast('Team jumps · '+HILLS.jumps.size+' of 5',1200,'brook');
      }
    }
  },
  update(api,dt) {
    // Keep the distant challenge grounded rather than using a friendly passerby’s greeting hop.
    if(!HILLS.charge)HILLS.giant.position.y=api.terrain(1,-31);
    HILLS.giant.rotation.y = Math.sin(api.time * 0.4) * 0.12;
    const champion=HILLS.giant.userData.champion.actor;
    champion.body.position.y=Math.sin(api.time*1.4)*.008;
    champion.head.rotation.y=Math.sin(api.time*.35)*.035;
    if(HILLS.errand&&api.taskDone('sheep')&&!api.taskDone('food')){
      const carrier=HILLS.food[0].holder;
      if(carrier){
        HILLS.runner=carrier;HILLS.basketAway=false;
      }else if(HILLS.sent&&!HILLS.basketAway){
        HILLS.basketAway=true;
        api.toast('You dropped the basket! Follow the gold arrow to pick it up.',3800);
      }
      if(!HILLS.sent&&(carrier||api.near(...HILLS.HOUSE,5).length)){
        HILLS.basketAway=!carrier;
        HILLS.sent=true;
        const message='Take this grain and ten loaves to your brothers. Give the cheeses to their commander. Find out how your brothers are.';
        api.toast('Jesse · '+message+' (1 Samuel 17:17–18, retold)',5700);
        if(SQ.Speech.on())SQ.Speech.say(message,'Jesse');
      }
      if(carrier&&!HILLS.challenge&&api.near(...HILLS.CAMP,14).includes(carrier)){
        HILLS.challenge=true;api.sfx('roar');
        HILLS.shoutAt=api.time;
        const challenge='Choose a man to come down and fight me!';
        api.toast('Goliath · '+challenge+' (1 Samuel 17:8 retold)',4000);
        if(SQ.Speech.on())SQ.Speech.say(challenge,'Goliath');
      }
    }
    HILLS.david.visible=!HILLS.errand&&(api.taskDone('food')||!!HILLS.done);
    HILLS.shepherdDavid.visible=!HILLS.errand&&!api.taskDone('sheep');
    if(HILLS.shoutAt!==undefined&&HILLS.giant.visible){
      const time=api.time-HILLS.shoutAt,advance=Math.min(1,time/1.6);
      if(!HILLS.council?.ready)HILLS.giant.position.z=-31+advance*1.55;
      HILLS.giant.position.y=api.terrain(1,HILLS.giant.position.z);
      champion.mouthOpen.visible=time<2.5;
      champion.arms[1].rotation.x=-.05-.78*Math.sin(Math.min(1,time/2.5)*Math.PI);
    }
    LEVEL._brookLeap(api);
    hillsAnimate(api,dt);
    HILLS.run.update(dt);
    HILLS.flockUpdate();
    HILLS.brook.update();
    HILLS.charge?.tick(dt);
    LEVEL.duelTick(api,dt);
    HILLS.music?.update();
  },

  // Story views use the existing reading layout; no player moves or extra page/task is added.
  animateReading(api,page,t,gentle){
    if(page.scene==='trust'||page.ref==='1 Samuel 17:47'||page.ref==='1 Samuel 17:40'){
      const speaks=page.scene==='trust'||page.ref==='1 Samuel 17:47';
      const k=gentle?1:Math.min(1,t/.85);
      api.readingPose(HILLS.david,{talking:speaks&&t<3.8,expression:'listen',
        turn:.24*k,headPitch:speaks?.07-.22*k:.31-.26*k,lean:speaks?0:.08*(1-k)});
    }
    if(page.scene==='champion'&&!gentle){
      const u=Math.min(1,t/1.65),giant=HILLS.giant;
      giant.rotation.y=.16*Math.sin(u*Math.PI*2);
      giant.position.z=-31+u*.78;
      giant.position.y=api.terrain(1,-31)+Math.abs(Math.sin(u*Math.PI*2))*.16;
      HILLS.brothers.forEach((b,j)=>{
        const d=Math.min(1,Math.max(0,t-j*.18)/1.1);
        b.position.z=b.userData.challengeZ+d*.85;
        api.posePerson(b,{dt:1/60,stride:d<1?-1:0,expression:'worry',headPitch:-.2});
      });
      return;
    }
    if(page.scene!=='victory'||HILLS.endT!==undefined)return;
    if(!HILLS.fieldShot)hillsPrepareField(api);
    if(gentle)t=3;
    const giant=HILLS.giant,d=HILLS.david,stone=HILLS.flight;
    const f=Math.max(0,Math.min(1,(t-.52)/.66)),drop=Math.max(0,Math.min(1,(t-1.18)/.68));
    if(!HILLS.impact){
      const T=api.THREE;
      HILLS.impact=new T.Mesh(new T.RingGeometry(.87,1,36),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,color:0xe8bf86,side:T.DoubleSide}));
      HILLS.impact.rotation.x=-Math.PI/2;api.add(HILLS.impact);
    }
    const u=Math.max(0,Math.min(1,(t-1.8)*1.65));
    const dust=HILLS.impact;
    dust.visible=u>0&&u<1;dust.position.set(2,40.045,-24);
    dust.scale.setScalar(.6+u*3.4);dust.material.opacity=.62*(1-u);
    if(dust.visible&&!HILLS.struck){HILLS.struck=true;api.sfx('land');}
    giant.visible=t<2.6;
    giant.rotation.set(drop*drop*1.47,-Math.PI/2,0,'YXZ');
    api.readingPose(d,{expression:'listen',turn:t<2.6?.15:-.21,headPitch:t<1.2?-.24:Math.min(.14,(t-1.2)*.12),
      lean:.18*Math.sin(Math.PI*Math.min(1,t/1.04))});
    const a=d.userData.storyActor;
    a.arms[1].rotation.x=-2.5*Math.max(0,1-Math.abs(t-.52)/.52);
    const shot=HILLS.fieldShot;
    shot.cords.visible=t<.52;
    if(t<.52){
      a.hands[1].getWorldPosition(shot.hand);
      shot.cords.position.copy(shot.hand);
      shot.cords.rotation.z=1.35+(.52-t)*10.5;
    }
    stone.visible=f>0&&f<1;
    stone.position.set(-3.4+6.55*f,42.09+1.45*f+Math.sin(Math.PI*f)*.64,-24);
    if(t>2.6){
      const ease=Math.min(1,(t-2.6)*.78);
      const shot=SQ.state.readingShot;
      if(shot){shot[0]=-3.6*ease;shot[1]=41.95-.88*ease;shot[3]=13.2*(1-.55*ease);}
      d.rotation.y=1.35-.85*ease;
    }
  },
  storyScene(api,page) {
    hillsRestoreField();
    if(HILLS.impact)HILLS.impact.visible=false;
    HILLS.struck=false;
    if(HILLS.readingScene==='champion'){
      HILLS.giant.position.z=-31;HILLS.giant.position.y=api.terrain(1,-31);HILLS.giant.rotation.y=0;
      HILLS.brothers.forEach(b=>b.position.z=b.userData.challengeZ);
    }
    if(page?.scene==='champion')HILLS.brothers.forEach(b=>b.userData.challengeZ=b.position.z);
    if(HILLS.flight){
      HILLS.flight.visible=false;
      if(HILLS.readingScene==='victory'){
        HILLS.giant.visible=false;HILLS.giant.rotation.x=0;
        HILLS.david.rotation.y=HILLS.oldFacing;HILLS.david.userData.storyActor.arms[1].rotation.x=HILLS.oldArm;
      }
      if(page?.scene==='victory'){
        HILLS.oldFacing=HILLS.david.rotation.y;HILLS.oldArm=HILLS.david.userData.storyActor.arms[1].rotation.x;
      }
    }
    if(!HILLS.campView)return;
    const scene=page&&page.scene;
    HILLS.readingScene=scene||null;
    if(scene==='victory')HILLS.giant.visible=false;
    Object.assign(HILLS.campView,scene==='champion'
      ?{yaw:0,height:7,back:16,focus:[7,2,-30],pull:.82}
      :scene==='trust'||scene==='victory'
        ?{yaw:.08,height:8,back:16,focus:[3,1,-22],pull:.65}
        :{yaw:.15,height:10,back:17,focus:[0,1,-25],pull:.18});
  },

  fieldEvent(api,when,done){
    if(when!=='stones')return false;
    const T=api.THREE,giant=HILLS.giant;
    const duel=HILLS.duel={age:0,done,stage:'aim'};
    api.narrate('With his shield bearer ahead of him, Goliath drew near. David trusted the LORD and ran to meet him.','1 Samuel 17:41–48');
    api.toast('Run into the valley. Leap the three ledges or take the bends!',4000);
    const line=duel.line=LEVEL.valley?-52:-25;
    const tag=duel.sign=new T.Mesh(new T.TorusGeometry(.85,.075,6,28),new T.MeshBasicMaterial({color:0xffcc40}));
    tag.position.set(1,api.terrain(1,line)+.17,line);tag.rotation.x=Math.PI/2;api.add(tag);
    duel.ranks=[];
    for(const d of [-1,1])for(let i=0;i<3;i++){
      const m=api.storyPerson(0x90452c,0x69463b,1,{register:false,beard:true});
      const z=line-10-i,x=1+d*(3+i*1.54);
      m.position.set(x,api.terrain(x,z),z);api.add(m);duel.ranks.push(m);
    }
    duel.use=api.interact({x:1,z:line,r:3,priority:35,label:()=>duel.ready?'Release David’s sling':'Wait for gold',
      available:()=>!HILLS.runner||api.near(1,line,4).includes(HILLS.runner),
      use(p){
        if(duel.stage!=='aim')return;
        if(!duel.ready&&duel.attempts!==2){
          duel.attempts=(duel.attempts||0)+1;
          api.toast('Wait for gold, then use Action!',1400);return;
        }
        duel.stage='flight';duel.age=0;duel.use.remove();tag.visible=false;
        duel.from=(HILLS.runner?.pos||p.pos).clone();duel.from.y+=1.45;
        if(HILLS.charge?.sling.visible)HILLS.charge.sling.children[1].getWorldPosition(duel.from);
        HILLS.flight.visible=true;
        duel.to=giant.position.clone();duel.to.y+=3.45;
      }});
    return true;
  },
  duelTick(api,dt){
    const duel=HILLS.duel;
    if(!duel||duel.stage==='done')return;
    const t=duel.age+=dt,g=HILLS.giant,stone=HILLS.flight,quiet=SQ.state.gentleMotion;
    if(duel.stage==='aim'){
      duel.ready=quiet||duel.attempts===2||Math.cos(t*3.7)>.08;
      duel.sign.material.color.setHex(duel.ready?0xffd237:0x66666b);
      duel.sign.scale.setScalar(duel.ready?1.25:.86);
      const near=api.near(1,duel.line,10);
      if(near.length&&!duel.hint){
        duel.hint=true;
        api.toast('David · At the ring, use Action when the sling shines gold!',3800);
      }
      return;
    }
    const f=Math.min(1,t/.63),drop=Math.min(1,Math.max(0,(t-.63)/.92));
    stone.position.lerpVectors(duel.from,duel.to,f);stone.position.y+=Math.sin(f*Math.PI)*.93;
    stone.visible=f<1;
    g.rotation.set(quiet?0:drop*drop*1.53,0,0,'YXZ');
    if(f===1&&!duel.hit){
      duel.hit=true;api.sfx('land');
      api.narrate('The stone struck Goliath. He fell face down. David killed him and cut off his head with Goliath’s sword. The Philistines fled.','1 Samuel 17:49–51');
    }
    if(t>1.43)duel.ranks.forEach((m,i)=>{
      const side=i<3?-1:1;
      m.rotation.y=side*2.14;
      m.position.x+=side*dt*4;m.position.z-=dt*2;
      m.position.y=api.terrain(m.position.x,m.position.z);api.posePerson(m,{dt,stride:1,expression:'worry'});
    });
    if(t>3.6){duel.stage='done';duel.ranks.forEach(m=>m.visible=false);duel.done();}
  },
  isComplete(api){return api.taskDone('stones')&&(!window.SQJourney||LEVEL.excursion||HILLS.duel?.stage==='done');},
  afterEpisode(api){
    HILLS.giant.visible=false;
    HILLS.errand?.end();HILLS.errand=null;
    if(HILLS.atBrook&&!HILLS.music)HILLS.music=brookMusic(api);
    if(HILLS.skipSong){
      [0,1,2,1,2].forEach((tone,i)=>api.bell(tone,i*.15));
      api.toast('Team secret · Five skipping stones! Try the gold note in the brook.',4200,'brook');
    }
  },
  objective(api) {
    const ps = api.activePlayers();
    if (!ps.length) return null;
    const held = ps.map((p) => p.holding).find((h) => h && h.deliverTo);
    if(held&&HILLS.deliveryBridge&&needsDeliveryCrossing(ps))return [4.5,1.6,20];
    if (held) return [held.deliverTo.x, 2, held.deliverTo.z];
    const c = ps[0].pos;
    const near = (list) => list.sort((a, b) => Math.hypot(a[0] - c.x, a[2] - c.z) - Math.hypot(b[0] - c.x, b[2] - c.z))[0];
    if (!api.taskDone('sheep')) {
      if (HILLS.sheep.some((f) => f.state === 'follow')) return [HILLS.FOLD[0], 2, HILLS.FOLD[1]];
      return near(HILLS.sheep.filter((f) => f.state === 'idle').map((f) => [f.pos.x, f.pos.y + 1.5, f.pos.z])) || null;
    }
    if(HILLS.deliveryBridge&&!api.taskDone('food')&&c.x< -7&&c.z>26.7)return [-6,1.6,25.8];
    if (!api.taskDone('food')) return near(HILLS.food.filter((it) => !it.delivered && !it.holder).map((it) => [it.x, it.y + 1, it.z])) || null;
    if(HILLS.council?.ready&&!HILLS.atBrook)return HILLS.council.target();
    if(HILLS.duel?.stage==='aim'){
      if(api.near(1,HILLS.duel.line,12).includes(HILLS.runner))return null;
      return [1,api.terrain(1,HILLS.duel.line)+1,HILLS.duel.line];
    }
    return near(HILLS.stones.filter((s) => !s.got).map((s) => [s.x, 1.5, s.z])) || null;
  },

  finale: {
    message: '🏕️ Everyone gather at the camp with David.',
    beacon: [HILLS.CAMP[0], 3, HILLS.CAMP[1]],
    inZone(p) { return Math.hypot(p.pos.x - HILLS.CAMP[0], p.pos.z - HILLS.CAMP[1]) < 6; },
    onUpdate(api, t) {
      if (t > 0.5 && !HILLS.done) {
        HILLS.done = true;
        api.story([
          { art: '🪨', text: 'And he took his staff in his hand, and chose him five smooth stones out of the brook, and put them in a shepherd’s bag which he had, even in a scrip; and his sling was in his hand: and he drew near to the Philistine.', ref: '1 Samuel 17:40' },
          { art: '⚔️', text: 'And all this assembly shall know that the LORD saveth not with sword and spear: for the battle is the LORD’s, and he will give you into our hands.', ref: '1 Samuel 17:47' },
          { art: '🏆', scene:'victory', title: 'God gave the victory', text: 'David struck Goliath with a stone from his sling and killed him. Then he cut off Goliath\'s head with the giant\'s own sword (1 Samuel 17:49–51). David trusted the LORD, who gave Israel the victory.' },
          { art: '💬', title: 'Just for our game', text: 'David: “The LORD gave Israel the victory. We can trust Him.”' }
        ].slice(window.SQJourney?1:0,window.SQJourney?2:undefined), () => { HILLS.endT = api.time; HILLS.giant.visible=false; HILLS.david.visible=true; });
      }
      return HILLS.endT !== undefined && api.time - HILLS.endT > 4;
    }
  }
};

// The campaign continues beyond the camp. Retain the original excursion's boundary.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.valley=true;LEVEL.bounds.minZ=-71;
  Object.assign(LEVEL.finale,{beacon:[0,0,-57],inZone:p=>Math.hypot(p.pos.x,p.pos.z+57)<4.5});
}
function hillsValley(api){
  const T=api.THREE,H=HILLS,g=H.giant;
  const man=api.storyPerson(0x935340,0x76604b,1.14,{register:false,beard:true});
  man.name='champion-shield-bearer';api.add(man);
  const metal=api.texMat(0xb58340,'bronze');
  const disk=new T.Mesh(new T.CylinderGeometry(.67,.67,.12,20),metal);
  disk.rotation.x=Math.PI/2;disk.position.set(-.16,.96,.43);man.add(disk);
  const boss=new T.Mesh(new T.SphereGeometry(.22,10,7),api.mat(0x674f3a));
  boss.position.y=.05;disk.add(boss);
  const gates=[[-4,-30,1.06],[4,-37,1.42],[-4,-44,1.16]].map(([x,z,h],i)=>{
    const rock=api.rockBox({x,z,w:10.8,d:2.8,h,color:0xa6835f});
    const marker=new T.Mesh(new T.RingGeometry(.51,.68,14),new T.MeshBasicMaterial({color:0xffde84}));
    marker.position.set(x*.45,rock.platform.top+.03,z);marker.rotation.x=-Math.PI/2;marker.visible=false;api.add(marker);
    // The outcrops leave a continuous, fully walkable path around either flank.
    for(const side of [-1,1]){
      const X=side*(16.1+i%2*.7);
      api.rockBox({x:X,z:z-1.9,w:3+i*.55,d:3.6,h:2.7+i*.4,color:0x947558});
    }
    return {platform:rock.platform,marker,hit:false};
  });
  api.camZone({minX:-14,maxX:14,minZ:-55,maxZ:-29,height:7.2,back:12.2,focus:[1,0,-56],pull:.115});
  const sling=new T.Group();api.add(sling);sling.visible=false;
  const thread=new T.Mesh(new T.CylinderGeometry(.02,.02,.93,6),api.mat(0x653716));
  thread.position.x=.46;thread.rotation.z=Math.PI/2;sling.add(thread);
  const pouch=new T.Mesh(new T.SphereGeometry(.15,10,6),new T.MeshBasicMaterial({color:0xffbf57}));
  pouch.position.x=.93;sling.add(pouch);
  const v=H.charge={man,gates,sling,marks:0};
  v.tick=dt=>{
    const d=H.duel,aim=d?.stage==='aim',quiet=SQ.state.gentleMotion;
    sling.visible=false;man.visible=g.visible;
    for(const gate of gates){
      gate.marker.visible=aim;
      if(!aim||gate.hit||!api.activePlayers().some(p=>p.onGround&&p.standingOn===gate.platform))continue;
      gate.hit=true;gate.marker.material.color.setHex(0x52ecc4);api.bell(v.marks++);
      if(v.marks===3&&api.teamDiscovery('valley-leaps','Three valley leaps'))api.toast('Three valley leaps! · Field notes',1650);
    }
    if(!man.visible)return;
    if(d&&!aim){
      man.rotation.y=-2.6;man.position.x-=dt*2.8;man.position.z-=dt*3.4;
      api.posePerson(man,{dt,stride:1,expression:'worry'});
    }else{
      const old=g.position.z;
      if(H.council?.ready&&!d)g.position.z=Math.max(-63,old-dt*5.6);
      if(aim){
        const p=H.runner;
        if(!d.closing&&p&&p.pos.z< -26){
          d.closing=true;g.userData.champion.actor.mouthOpen.visible=true;
          api.narrate('David told Goliath that he came in the name of the LORD. The battle belongs to the LORD.','1 Samuel 17:45–47');
        }
        if(d.closing)g.position.z=Math.min(-58,old+dt*1.66);
        g.userData.champion.actor.mouthOpen.visible=d.closing&&d.age<4;
        if(p&&!p.bubble&&p.pos.z< -39){
          sling.visible=true;
          const actor=H.errand.actors[0].mesh.userData.storyActor;
          actor.hands[1].getWorldPosition(sling.position);
          sling.rotation.set(quiet?0:d.age*7.4,0,2.08,'XYZ');
          pouch.material.color.setHex(d.ready?0xffd448:0x6e4830);
        }
      }
      const moving=Math.abs(old-g.position.z)>.001;
      g.position.y=api.terrain(1,g.position.z);
      if(moving&&!quiet){
        const beat=Math.floor(api.time*2.5);
        g.position.y+=Math.abs(Math.sin(api.time*2.5*Math.PI))*.095;
        if(beat!==v.beat){
          v.beat=beat;
          api.puff(1+(beat%2?.42:-.42),g.position.y+.05,g.position.z,0xd9ba89,5);
        }
      }
      man.position.set(-.85,0,g.position.z+1.8);
      api.posePerson(man,{dt,stride:moving?1:0,expression:'listen'});
    }
    man.position.y=api.terrain(man.position.x,man.position.z);
  };
}

// A game-only encore after the account. It never changes the Bible finish or the five stones.
function brookMusic(api){
  const T=api.THREE,S=SQ.state,stones=HILLS.stones;
  const rounds=[[1,0,2,3,4],[3,1,0,2,4,2],[0,4,1,3,2,4,0]];
  const names=['First steps','Cross the brook','Echoes'];
  const run={round:0,index:0,playing:false,best:[],air:new Set()};
  api.camZone({minX:-12,maxX:12,minZ:-15.95,maxZ:-11,height:14,back:13,focus:[0,-1,-14],pull:.76});
  const notes=stones.map(st=>{
    const group=new T.Group();group.position.set(st.x,st.m.position.y-.15,st.z);api.add(group);
    const mat=new T.MeshBasicMaterial({color:0xffd24a});
    const rim=new T.Mesh(new T.TorusGeometry(1.24,.07,6,32),mat);
    // Drape each landing ring above the rippled water, including the banks.
    rim.geometry.rotateX(Math.PI/2);
    const v=rim.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
      const y=api.terrain(st.x+v.getX(i),st.z+v.getZ(i))+.21;
      v.setY(i,v.getY(i)+y-group.position.y);
    }
    group.add(rim);
    const note=new T.Group();group.add(note);
    const head=new T.Mesh(new T.SphereGeometry(.25,10,8),mat);
    head.scale.y=.72;note.add(head);
    const stem=new T.Mesh(new T.CylinderGeometry(.045,.045,.82,6),mat);
    stem.position.set(.19,.42,0);note.add(stem);
    const flag=new T.Mesh(new T.BoxGeometry(.36,.14,.09),mat);
    flag.position.set(.33,.74,0);flag.rotation.z=-.34;note.add(flag);
    group.visible=false;
    return {group,note,mat};
  });
  const finished=()=>S.finaleT||S.finaleDone||api.players().some(p=>p.finishPage);
  const tune=()=>rounds[run.round];
  function display(){
    const now=run.playing?tune()[run.index]:2,next=run.playing?tune()[run.index+1]:-1;
    notes.forEach(({group,mat,note},i)=>{
      group.visible=i===now||i===next;
      mat.color.setHex(i===now?0xffbb00:0x009de8);
      note.visible=i===now;
    });
    if(run.playing)run.clock.label='Jump on gold · '+(run.index+1)+'/'+tune().length+' · '+Math.round([14,16,19][run.round])+'s star';
  }
  const center=stones[2];
  run.start=api.interact({x:center.x,y:center.m.position.y,z:center.z,r:2.4,priority:5,
    label:()=> 'Brook song '+(run.round+1)+' · '+names[run.round]+(run.best[run.round]?' · '+run.best[run.round].toFixed(1)+'s':''),
    available:()=>!finished()&&!run.playing&&(!S.countdown||S.countdown.over),
    use(){
      if(run.playing||finished())return;
      run.playing=true;run.index=0;run.air.clear();run.started=api.time;
      run.clock=api.countdown({seconds:[19,21,22][run.round],label:'Brook song',onEnd(){
        run.playing=false;display();api.toast('Try the gold note again, or jump on the Bible.',2700);
      }});
      display();api.toast('Jump onto gold. Blue is next. Take turns or play solo!',3300,'brook');
    }
  });
  display();
  run.update=()=>{
    if(finished()){
      if(run.playing)run.clock.stop();
      run.playing=false;notes.forEach(n=>n.group.visible=false);return;
    }
    const target=run.playing?tune()[run.index]:2;
    notes[target].note.position.y=1.05+(S.gentleMotion?0:.12*Math.sin(api.time*4));
    if(!run.playing)return;
    const st=stones[target];
    let hit=false;
    for(const p of api.players()){
      if(p.bubble||p.carriedBy||p.seat||p.riding){run.air.delete(p);continue;}
      if(!p.onGround){if(p.vel.y>1)run.air.add(p);continue;}
      if(!run.air.delete(p)||hit||Math.hypot(p.pos.x-st.x,p.pos.z-st.z)>1.32||Math.abs(p.pos.y-st.m.position.y)>.65)continue;
      hit=true;api.bell([0,1,2,1,0][target]);api.puff(st.x,st.m.position.y,st.z,0xffcf52,7);
    }
    if(!hit)return;
    if(++run.index===tune().length){
      const r=run.round,elapsed=api.time-run.started;
      run.best[r]=Math.min(run.best[r]??Infinity,elapsed);
      const star=elapsed<=[14,16,19][r];
      if(star)api.teamDiscovery('brook-quick-'+r,'Swift song · '+names[r]);
      run.playing=false;run.clock.stop();
      run.round=(r+1)%rounds.length;
      const award=r===2&&!S.fieldPlay.collect.some(c=>c.id==='brook-song');
      if(award)S.fieldPlay.collect.push({id:'brook-song',name:'Brook musicians'});
      api.toast((star?'★ ':'')+'Team '+elapsed.toFixed(1)+'s · Best '+run.best[r].toFixed(1)+'s · '+(award?'Brook musicians!':'Next: '+names[run.round]),3900);
      api.bell(1,.12);api.bell(2,.24);
    }
    display();
  };
  return run;
}

// Optional Fish Run. These are the six existing stepping stones at the deep
// crossing, separate from David's five smooth stones in the valley.
function hillsFish(api) {
  const T=api.THREE,positions=[],colors=[];
  // Bake the curved back, pale belly, fins and eyes into a single shared mesh.
  function part(geo,color,x,y,z,sx,sy,sz,angle=0) {
    const pts=(geo.index?geo.toNonIndexed():geo).attributes.position,c=new T.Color(color);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    for(let i=0;i<pts.count;i++){
      const u=pts.getX(i)*sx,v=pts.getY(i)*sy;
      positions.push(x+u*cos-v*sin,y+u*sin+v*cos,z+pts.getZ(i)*sz);
      colors.push(c.r,c.g,c.b);
    }
  }
  const round=new T.SphereGeometry(1,16,10),fin=new T.ConeGeometry(1,1,8);
  part(round,0xff9a19,0,0,0,.53,.246,.175);
  part(round,0xffebaa,.06,-.087,0,.43,.171,.153);
  part(round,0xee611a,-.05,.145,0,.35,.127,.11);
  part(fin,0xd84c16,-.06,.285,0,.13,.203,.053,.42);
  for(const side of [-1,1]){
    part(fin,0xe05519,-.59,side*.093,0,.158,.4,.054,Math.PI/2+side*.42);
    part(round,0xf66b13,-.08,-.038,side*.173,.158,.059,.034,.37);
    part(round,0x462b29,.31,.055,side*.139,.063,.064,.035);
    part(round,0xfffbdf,.333,.076,side*.17,.019,.019,.01);
    for(let i=0;i<3;i++)part(round,0xffdb6e,.12-i*.15,.086,side*(.16-i*.003),.032,.047,.012,.28);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x664827}));
}

function hillsFishRun(api,landings) {
  const T=api.THREE,S=SQ.state;
  const run=HILLS.run={count:0,duets:0,tiles:[],finish:0};
  const fish=hillsFish(api);
  const icon=new T.Shape();
  icon.moveTo(-.19,0);icon.quadraticCurveTo(.045,.32,.38,0);
  icon.quadraticCurveTo(.045,-.32,-.19,0);icon.lineTo(-.37,-.155);
  icon.lineTo(-.33,0);icon.lineTo(-.37,.155);icon.closePath();
  const eye=new T.Path();eye.absarc(.207,.03,.037,0,2*Math.PI,false);icon.holes.push(eye);
  const stamp=new T.ShapeGeometry(icon),rim=new T.RingGeometry(.46,.505,32);
  const ring=new T.RingGeometry(.85,1,32),seal=new T.RingGeometry(.39,.54,8);
  for(const [i,h] of landings.entries()){
    const lane=i<3?0:1,side=lane?1:-1,row=i%3;
    const x=h.mesh.position.x,z=h.mesh.position.z;
    const face=new T.MeshBasicMaterial({color:0x135961,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    let border;
    for(const geo of [stamp,rim]){
      const m=new T.Mesh(geo,face);
      if(geo===rim)border=m;
      m.rotation.x=-Math.PI/2;m.rotation.z=lane?Math.PI:0;
      m.position.set(x,h.platform.top+.006,z);api.add(m);
    }
    const jumper=fish.clone();jumper.visible=false;api.add(jumper);
    const wave=new T.Mesh(ring,new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xcfffff}));
    wave.rotation.x=-Math.PI/2;wave.visible=false;api.add(wave);
    run.tiles.push({x,z,side,row,platform:h.platform,face,border,jumper,wave,lit:false,age:9});
  }
  // The arc runs alongside the pads. No moving hitboxes or automatic jumps.
  function leap(tile,delay,from,to,z,height){
    Object.assign(tile,{age:-delay,from,to,waterZ:z,height});
  }
  function hit(tile,p){
    tile.lit=true;tile.face.color.setHex(0xd67d04);tile.border.geometry=seal;
    tile.player=p.slot;tile.at=api.time;run.count++;
    const three=run.tiles.filter(t=>t.side===tile.side&&t.lit);
    if(LEVEL.valley&&three.length===3&&api.time-Math.min(...three.map(t=>t.at))<3.4){
      run.sweeps=(run.sweeps||0)+1;
      if(run.sweeps===2)api.teamDiscovery('hills-double','Double fish rush');
      else api.toast('Fast crossing! Try all three in a row on the other bank.',2600);
    }
    const other=run.tiles.find(t=>t.side!==tile.side&&t.row===tile.row);
    const pair=other.lit&&other.player!==p.slot&&api.time-other.at<1.6;
    if(pair)run.duets++;
    const start=4+tile.side*2.9,end=4+tile.side*.18;
    leap(tile,0,start,end,18+(tile.row-1)*.8,2.45);
    if(pair)leap(other,0,8-start,8-end,tile.waterZ,2.45);
    api.bell(tile.row);
    if(pair)api.bell((tile.row+2)%3,.09);
    if(run.count===6){
      run.finish=.95;
      S.fieldPlay.collect.push({id:'hills-fish',name:'Leaping fish'});
      api.toast(run.sweeps===2?'Leaping fish + Double fish rush!':'All six! Leaping fish · Field notes',2800);
    }else if(run.count===1)api.toast('Fish Run · Jump on all 6 fish stones for a secret!',3100);
    else if(pair&&run.duets===1)api.toast('Twin leap! '+run.count+' of 6',1800);
    else if(run.count===3&&!run.sweeps&&run.tiles.filter(t=>t.lit).every(t=>t.side===tile.side))api.toast('3 of 6 · Try the other crossing too!',2000);
  }
  run.update=dt=>{
    if(S.phase!=='play')return;
    for(const p of api.activePlayers()){
      if(!p.onGround||!p.standingOn||p.carriedBy||p.seat||p.riding||p.perch)continue;
      const tile=run.tiles.find(t=>!t.lit&&t.platform===p.standingOn);
      if(tile)hit(tile,p);
    }
    if(run.finish>0&&(run.finish-=dt)<=0){
      for(const t of run.tiles){
        const mid=4.1+t.side*(.5+t.row*.62);
        leap(t,t.row*.19,mid+t.side*2.1,mid-t.side*2.1,17.34+t.row*.66,2.65+t.row*.55);
        if(t.side===1)api.bell(t.row,t.row*.19);
      }
    }
    for(const t of run.tiles){
      if(!t.lit||t.age>1.5)continue;
      t.age+=dt;
      const u=t.age/.87;
      t.jumper.visible=!S.gentleMotion&&u>=0&&u<1;
      if(t.jumper.visible){
        const dx=t.to-t.from;
        t.jumper.position.set(t.from+dx*u,-.74+4*t.height*u*(1-u),t.waterZ);
        t.jumper.rotation.set(0,dx<0?Math.PI:0,Math.atan2(4*t.height*(1-2*u),Math.abs(dx)),'YXZ');
      }
      // Ripples mark takeoff and splashdown, even when large motion is off.
      const r=u>=1?u-1:u;
      t.wave.visible=r>=0&&r<.52;
      if(t.wave.visible){
        t.wave.position.set(u>=1?t.to:t.from,-.525,t.waterZ);
        const scale=S.gentleMotion ? .49 : .16+r*1.45;
        t.wave.scale.set(scale,scale*.72,1);t.wave.material.opacity=.9-r*1.7;
      }
    }
  };
}

// Idle sheep used to wander right into the submerged stream bed. Turn them
// around at the bank. Called sheep can paddle after their own shepherd.
function hillsFlock(api) {
  const T=api.THREE,S=SQ.state,stream=HILLS.STREAM;
  const ripple=new T.RingGeometry(.93,1,28);
  const foam=new T.MeshBasicMaterial({color:0xe0fffa,opacity:.78,transparent:true,depthWrite:false});
  for(const sheep of HILLS.sheep){
    const wake=api.add(new T.Mesh(ripple,foam));
    wake.rotation.x=-Math.PI/2;wake.visible=false;sheep.wake=wake;
  }
  HILLS.flockUpdate=()=>{
    for(const f of HILLS.sheep){
      const {pos,mesh,wake}=f;
      wake.visible=false;
      if(f.state==='idle'){
        // If a controller is lost in deep water, wait on the closest bank.
        const x=Math.min(16.7,Math.max(-16.7,pos.x));
        const z=Math.abs(pos.z-stream)<2.6?stream+(pos.z>stream?2.6:-2.6):Math.min(34,Math.max(-27,pos.z));
        if(x!==pos.x||z!==pos.z){
          f.wanderA=Math.atan2(x!==pos.x?-Math.sign(pos.x):0,z!==pos.z?Math.sign(z-pos.z):0);
          f.wanderT=1.6;
          pos.set(x,api.groundAt(x,z),z);mesh.position.copy(pos);mesh.rotation.y=f.wanderA;
        }
      }else if(f.state==='follow'&&Math.abs(pos.z-stream)<1.8&&pos.y<-.78){
        const bob=S.gentleMotion?0:Math.sin(f.walkPh)*.04;
        mesh.position.y=Math.max(mesh.position.y,-.96+bob);
        if(mesh.position.y<-.72){
          wake.visible=true;wake.position.set(pos.x,-.53,pos.z);
          wake.scale.set(.72+bob,.82+bob,1);
          const head=mesh.userData.parts?.head;
          if(head)head.rotation.x=-.17;
        }
      }
    }
  };
}

// This brook is shallow and follows a sloping bed. A level plane would bury
// some stones and leave the others floating. Keep the deep ford separate.
function hillsBrook(api) {
  const T=api.THREE,S=SQ.state;
  const geo=new T.PlaneGeometry(34,2,96,10);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),v=pos.getZ(i);
    const z=-14+v*(1.33+.102*Math.sin(x*1.76)+.061*Math.cos(x*3))+.07*Math.sin(x);
    const edge=Math.abs(v);
    const y=api.terrain(x,z)+.115-.23*Math.pow(edge,6);
    pos.setXYZ(i,x,y,z);
    const c=new T.Color(0x25889c).lerp(new T.Color(0x9fe6c9),edge*edge);
    c.multiplyScalar(.94+.06*Math.cos(x*2.8+z*4));
    colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const water=api.add(new T.Mesh(geo,new T.MeshPhongMaterial({
    vertexColors:true,specular:0x75a8bd,shininess:46,transparent:true,opacity:.88,depthWrite:false
  })));
  water.name='hills-shallow-brook';water.renderOrder=1;
  // Gather the bank into one draw per material. Leave both approaches to every stone open.
  const bank=new T.Group(),reed=api.mat(0x55753f),seed=api.mat(0x995523);
  const rocks=[0x766b54,0x8e876d,0x505a56].map(c=>api.texMat(c,'stone'));
  const pebble=new T.DodecahedronGeometry(1),blade=new T.ConeGeometry(.048,.72,5);
  const place=(geo,mat,x,z,y)=>{
    const m=new T.Mesh(geo,mat);m.position.set(x,api.terrain(x,z)+y,z);bank.add(m);return m;
  };
  [-16,-11,-6.2,-2.6,1.8,6.1,10.3,13.4,16.2].forEach((x,i)=>{
    const z=-14+(i%2?-1:1)*1.67;
    for(let j=0;j<6;j++){
      const s=.11+.065*(1+Math.sin(i+j*4));
      const m=place(pebble,rocks[(i+j)%3],x+.3*j-.7,z+.12*Math.cos(j*3),-.01);
      m.scale.set(s*1.24,s*.74,s);m.rotation.y=j;
    }
    for(let j=-2;j<=2;j++){
      const m=place(blade,reed,x+.12*j,z+.06*j,.23);
      m.rotation.z=-j*.31;m.scale.y=.9+j*.07;
    }
    place(pebble,seed,x,z,.61).scale.set(.052,.136,.052);
  });
  api.scenery(bank);bank.name='hills-reed-banks';
  // A single glint mesh keeps reflection cost constant for all the little ripples.
  const glints=[],paths=[];
  for(let i=0;i<78;i++){
    const x=-16.3+32.6*((i*47)%79)/79,z=-14+Math.sin(i*2.1)*.81;
    const width=.066+.17*(.5+.5*Math.sin(i*5.4));
    const base=glints.length/3;
    for(const [dx,dz] of [[-width,0],[0,.032],[width,0],[-width,0],[width,0],[0,-.032]])
      glints.push(x+dx,api.terrain(x+dx,z+dz)+.144,z+dz);
    paths.push({x,z,base});
  }
  const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(glints,3));
  const streaks=api.add(new T.Mesh(lines,new T.MeshBasicMaterial({transparent:true,opacity:.73,color:0xf8ffec,depthWrite:false})));
  streaks.renderOrder=2;
  const ring=new T.RingGeometry(.89,1,32);
  for(const st of HILLS.stones){
    st.ripple=api.add(new T.Mesh(ring,new T.MeshBasicMaterial({color:0xfff0a5,transparent:true,depthWrite:false})));
    st.ripple.rotation.x=-Math.PI/2;
    st.ripple.position.set(st.x,api.terrain(st.x,st.z)+.174,st.z);
    st.ripple.visible=false;st.ripple.renderOrder=3;
  }
  HILLS.brook={water,bank,streaks,update(){
    const t=api.time,quiet=S.gentleMotion;
    streaks.visible=(S.quality||0)<3;
    if(!quiet&&streaks.visible&&api.activePlayers().some(p=>Math.abs(p.pos.z+14)<21)){
      const a=lines.attributes.position;
      for(const {base,x,z} of paths){
        const dx=.29*Math.sin(x*2+z+t*1.36);
        const dy=api.terrain(x+dx,z)-api.terrain(x,z);
        for(let k=base;k<base+6;k++)a.setXYZ(k,glints[k*3]+dx,glints[k*3+1]+dy,glints[k*3+2]);
      }
      a.needsUpdate=true;
    }
    for(const st of HILLS.stones){
      const wave=st.ripple,age=t-st.taken;
      const fading=st.got&&age<.55;
      wave.visible=st.m.visible||fading;
      if(!wave.visible)continue;
      const pulse=quiet?0:Math.sin(t*3-st.x*.37);
      const radius=fading&&!quiet ? .46+age*1.3:.49+pulse*.04;
      wave.scale.setScalar(radius);
      wave.material.opacity=fading ? .9*(1-age/.55):.83+pulse*.13;
    }
  }};
}

// A soft way down from the Golden Scroll. The landing cloth is only a bonus.
// Its pattern sits on the actual slope instead of a new solid platform.
function hillsDescent(api,summit) {
  const T=api.THREE,S=SQ.state;
  const target=api.add(new T.Group()),x=5,z=-5.4,y=api.terrain(x,z);
  target.visible=false;target.position.set(x,y,z);target.name='hills-landing-rug';
  const positions=[],colors=[];
  const cloth=(r,angle)=>[Math.cos(angle)*r,Math.sin(angle)*r];
  function triangle(a,b,c,color){
    const col=new T.Color(color);
    for(const [dx,dz] of [a,b,c]){
      positions.push(dx,api.terrain(x+dx,z+dz)-y+.06,dz);
      colors.push(col.r,col.g,col.b);
    }
  }
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
    let inner=0;
    for(const [r,c] of [[.65,0xffd552],[1.14,0x154454],[1.91,i%2?0x1cb3a0:0x179585],[2.06,0xfff3be],[2.34,0xb74924],[2.48,0xfed571]]){
      const u=cloth(inner,a),v=cloth(r,a),w=cloth(r,b),q=cloth(inner,b);
      triangle(u,v,w,c);if(inner)triangle(u,w,q,c);inner=r;
    }
  }
  const rug=new T.BufferGeometry();
  rug.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  rug.setAttribute('color',new T.Float32BufferAttribute(colors,3));rug.computeVertexNormals();
  target.add(new T.Mesh(rug,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})));
  const arrow=new T.Shape();
  arrow.moveTo(-.63,.42);arrow.lineTo(0,0);arrow.lineTo(-.63,-.42);arrow.lineTo(-.26,-.42);
  arrow.lineTo(.43,0);arrow.lineTo(-.26,.42);arrow.closePath();
  const chevron=new T.ShapeGeometry(arrow),sun=new T.MeshBasicMaterial({color:0xffd345,side:T.DoubleSide});
  for(let i=0;i<6;i++){
    const m=new T.Mesh(chevron,sun);
    m.position.set(-21+i*3.75,11.7-i*1.84,.88);m.rotation.x=-.52;
    target.add(m);
  }
  HILLS.glide=api.summitKites({...summit,target,guide:'Steer the kite to the round rug',landed(p,course){
    if(Math.hypot(p.pos.x-x,p.pos.z-z)>2.48||Math.abs(p.pos.y-y)>.75)return false;
    if(!course.winners.size)S.fieldPlay.collect.push({id:'hills-landing',name:'Valley flight'});
    p.happyT=1;api.bell(1);api.bell(2,.16);
    if(!S.gentleMotion)api.puff(p.pos.x,p.pos.y+.45,p.pos.z,0xffd054,12);
    api.toast('P'+(p.slot+1)+' landed on the rug! · Valley flight',2400);
    return true;
  }});
}

// The valley is a separate illustration. The actors leave the crowded camp
// for the reading, then return to their exact gameplay poses on any exit.
function hillsPrepareField(api){
  const T=api.THREE,d=HILLS.david,g=HILLS.giant;
  if(!HILLS.valley){
    const group=new T.Group(),cords=new T.Group();
    api.add(group);group.add(cords);
    function shape(parent,geo,mat,x,y,z){
      const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
    }
    shape(group,new T.BoxGeometry(80,1,36),api.texMat(0xb89763,'stone'),0,39.5,-25);
    const sky=new T.PlaneGeometry(90,42,1,1),colors=[];
    for(let i=0;i<4;i++)colors.push(...new T.Color(i<2?0x6cacda:0xffefd0).toArray());
    sky.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    shape(group,sky,new T.MeshBasicMaterial({vertexColors:true,fog:false}),0,50,-46);
    for(let row=0;row<3;row++)for(let i=0;i<10;i++){
      const x=i*5-22+row*1.2;
      const h=2.4+(2-row)*1.9+Math.sin(i*4+row)*1.3+Math.abs(x)*.12;
      const hill=shape(group,new T.IcosahedronGeometry(1,1),api.mat([0x969d93,0xbcb180,0x948746][row]),x,39,-42+5*row);
      hill.scale.set(6,h,3);
    }
    for(let i=0;i<55;i++){
      const x=(i*7.13)%22-11,z=-26-(i*1.37)%5;
      const b=shape(group,new T.DodecahedronGeometry(.15+i%4*.085),api.mat(i%2?0x908269:0xad976e),x,40,z);
      b.scale.y=.6;
    }
    for(const side of [-1,1]){
      const rope=shape(cords,new T.CylinderGeometry(.018,.018,.79,6),api.mat(0x814623),.4,side*.042,0);
      rope.rotation.z=Math.PI/2+side*.08;
    }
    shape(cords,new T.SphereGeometry(.113,9,6),api.mat(0x65452b),.82,0,0);
    HILLS.valley={group,cords,hand:new T.Vector3()};
  }
  const v=HILLS.valley;
  v.group.visible=true;
  HILLS.fieldShot={...v,actors:[g,d].map(m=>[m,m.position.clone(),m.rotation.clone(),m.visible])};
  HILLS.beltSling.visible=false;
  d.position.set(-3.6,40,-24);d.rotation.y=1.35;d.visible=true;
  g.position.set(3.8,40,-24);
}
function hillsRestoreField(){
  const v=HILLS.fieldShot;
  if(!v)return;
  for(const [m,p,r,visible] of v.actors){m.position.copy(p);m.rotation.copy(r);m.visible=visible;}
  v.group.visible=false;HILLS.fieldShot=null;
  HILLS.beltSling.visible=true;
  HILLS.flight.visible=false;
  if(HILLS.impact)HILLS.impact.visible=false;
  HILLS.david.userData.storyActor.arms[1].rotation.x=HILLS.oldArm;
}

function needsDeliveryCrossing(ps){
  return ps.some(p=>p.holding===HILLS.food[0]&&p.pos.z>21);
}

// A shortcut for the third crossing. The fish crossings stay available.
function davidCouncil(api){
  const H=HILLS,T=api.THREE;
  H.deliveryBridge=api.box({x:4.5,z:18,w:2.9,d:5.6,y:.28,h:.24,tex:'wood',color:0xb77a46,house:false,hidden:true});
  const king=api.storyPerson(0x582962,0xfbe6b1,1.13,{beard:true,register:false});
  king.position.set(12,api.terrain(12,-21),-21);king.rotation.y=-1;api.add(king);
  const bronze=api.mat(0xb98748);
  const crown=new T.Mesh(new T.CylinderGeometry(.42,.41,.16,16),api.mat(0xffd960));
  crown.position.y=.31;crown.scale.setScalar(1.1);king.userData.storyActor.head.add(crown);
  const helmet=new T.Group();
  helmet.add(new T.Mesh(new T.SphereGeometry(.46,16,9,0,Math.PI*2,0,Math.PI*.5),bronze));
  const rim=new T.Mesh(new T.TorusGeometry(.46,.05,6,16),bronze);
  rim.rotation.x=Math.PI/2;helmet.add(rim);
  const stand=api.rockBox({x:13,z:-16,w:2.8,d:2.8,h:1.15,color:0xbb9263});
  const y=stand.platform.top;
  const offer=H.council={target:()=>offer.worn?[13,y+1,-16]:[11,api.terrain(11,-21)+1,-21]};
  api.interact({x:11,z:-21,r:2.45,priority:25,label:'Volunteer to face Goliath',
    available:()=>!!offer.ready&&!offer.worn,use(){
      offer.worn=true;
      const head=H.errand.actors[0].mesh.userData.storyActor.head;
      head.add(helmet);helmet.position.set(0,.21,0);helmet.scale.setScalar(1.15);
      api.narrate('Saul said David was too young. David trusted the LORD who had rescued him from the lion and bear. Saul put his armor on David.','1 Samuel 17:32–38');
      api.toast('Try walking in the armor. Jump to the stone stand to take it off.',4300);
    }});
  api.interact({x:13,z:-16,y,r:1.95,vRange:.8,priority:25,label:'Set aside Saul’s armor',
    available:()=>offer.worn&&!H.atBrook,use(){
      api.add(helmet);helmet.position.set(13.6,y+.07,-16.65);
      api.narrate('David had never practiced in that armor. He took it off, took his staff and chose five smooth stones.','1 Samuel 17:39–40');
      offer.ready();
    }});
}
