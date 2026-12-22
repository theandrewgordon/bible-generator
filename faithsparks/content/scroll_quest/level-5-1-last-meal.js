/* The Last Little Meal — 1 Kings 17:8–24.
 * A continuous helper journey: two sticks on the hillside → well → dry ravine → home.
 * God has already provided the flour and oil in the opening account. Neither the water
 * delivery nor a puzzle causes His provision or the later raising of the widow's son.
 */
const MEAL = {
  sticks: [], stones: [], screens: [],
  HOME: [0, -49], WELL: [-5, 30],
  waterDrawn: false, shortcutOpen: false, lidOpen: false, told: false
};

const LEVEL = {
  id: '5-1', world: 'World 5-1', title: 'The Last Little Meal', town: true, artDirection:{checkpointSigns:false},
  leafIcon: '🌾', leafColor: 0xe9bc65,
  spawn: [0, 66], bounds: { minX: -20, maxX: 20, minZ: -58, maxZ: 70 },
  teamPads: false,
  bibleConnection: { passage: '1 Kings 17:8–24', text: "The LORD kept the widow’s flour and oil from running out. Later her son died. Elijah prayed, and the LORD brought him back to life. Our well and crossings are imagined helping jobs. God gave both miracles." },
  startMessage: "Gather two sticks. Use the special action at the well, then carry the water home.",
  intro: [
    { text: 'For thus saith the LORD God of Israel, The barrel of meal shall not waste, neither shall the cruse of oil fail, until the day that the LORD sendeth rain upon the earth.', ref: '1 Kings 17:14' }
  ],
  introStory: [
    { art: '🌾', title: 'The last handful', text: 'There was a drought. At Zarephath, Elijah met a widow gathering two sticks. She had only a handful of flour and a little oil. She expected to make one last meal for herself and her son, and then die. Elijah brought the LORD’s promise of provision.' },
    { art: '🏺', title: 'The LORD kept His word', text: 'And the barrel of meal wasted not, neither did the cruse of oil fail, according to the word of the LORD, which he spake by Elijah.', ref: '1 Kings 17:16' },
    { art: '🧩', title: 'Just for our game', text: "Our well and crossings are imagined. Gather two sticks, draw water, then carry the pitcher home. The LORD provided the flour and oil." }
  ],
  tasks: [
    { id: 'sticks', icon: '🪵', label: 'Gather the two sticks along the hillside', total: 2 },
    { id: 'water', icon: '🏺', label: 'Carry water from the well to the home', total: 1, lockedUntil: 'sticks' },
    { id: 'table', icon: '🍞', label: 'Help set the household table', total: 1, lockedUntil: 'water' }
  ],
  memoryVerse: { text: 'And the barrel of meal wasted not, neither did the cruse of oil fail, according to the word of the LORD, which he spake by Elijah.', ref: '1 Kings 17:16' },
  ending: {
    verse: { text: 'And the woman said to Elijah, Now by this I know that thou art a man of God, and that the word of the LORD in thy mouth is truth.', ref: '1 Kings 17:24' },
    message: 'The LORD kept His word. He provided food during the drought, and later heard Elijah’s prayer and restored the widow’s son to life.'
  },
  quiz: [
    { q: 'Why did the widow call this her last meal?', ref: '1 Kings 17:12', options: ['She was leaving on a holiday', 'She expected herself and her son to die after their food ran out', 'She did not like bread'], answer: 1, explain: 'The widow had only a handful of flour and a little oil. She expected hunger and death.' },
    { q: 'Why did the flour and oil keep lasting?', ref: '1 Kings 17:14–16', options: ['Helpers solved the well puzzle', 'Elijah bought a warehouse', 'The LORD kept His promise'], answer: 2, explain: 'The LORD provided according to His word spoken through Elijah. A game task cannot cause His miracle.' },
    { q: 'What happened later to the widow’s son?', ref: '1 Kings 17:17–22', options: ['He died; Elijah prayed, and the LORD restored his life', 'He only pretended to be ill', 'A puzzle gave him life'], answer: 0, explain: 'Her son really died. The LORD heard Elijah’s prayer, and the child revived.' }
  ],
  music: { bpm: 88, notes: [62,0,65,67,69,0,67,65,64,0,62,0,60,62,0,0,65,0,69,72,71,69,67,0,65,64,62,0,62,0,0,0], bass: [38,38,43,43,45,45,38,38] },
  terrain(x, z) {
    for (const [a, b] of [[49, 53], [13, 23], [-16, -10]]) {
      if (z > a && z < b) return -6 * Math.min(1, (z-a)/.35, (b-z)/.35);
    }
    return Math.sin(x*.21)*Math.cos(z*.19)*.05;
  },
  groundColor(x, z, h) {
    if (h < -1) return 0x8e765a;
    if (z < -35) return (Math.floor(x/2)+Math.floor(z/2))%2 ? 0xc4ac86 : 0xbda27b;
    return (Math.floor(x/4)+Math.floor(z/4))%2 ? 0xd5bb89 : 0xcdb17d;
  },
  build(api) {
    const T = api.THREE;
    const stone = (x, z, top, w=3, d=2.2, bottom=-6) => api.box({ x,z,w,d,y:bottom,h:top-bottom,color:0xc6b18c,tex:'stone',house:false });
    const twig = () => {
      const g = new T.Group();
      for (const [dx, angle] of [[0,.2],[.32,-.6]]) {
        const m = new T.Mesh(new T.CylinderGeometry(.055,.075,.95,7),api.texMat(0x795334,'bark'));
        m.rotation.z = Math.PI/2+angle; m.position.x=dx; g.add(m);
      }
      return g;
    };
    // Small early ledges teach the jump before the first real gap.
    api.box({x:2,z:57,w:3,d:2.8,h:.8,color:0xc6b18c,tex:'stone',house:false});
    api.box({x:-4,z:40,w:3,d:2.8,h:1.1,color:0xc6b18c,tex:'stone',house:false});
    [[2,57],[-4,40]].forEach(([x,z])=>MEAL.sticks.push(api.gatherable({x,z,mesh:twig(),task:'sticks',onGet:p=>api.servant(p,2)})));
    stone(0,51,.35,3.6,2.2);
    [[3,21,.4],[0,18,.9],[-3,15,.4]].forEach(([x,z,y])=>MEAL.stones.push(stone(x,z,y,3.2,2.4)));
    // A broad, permanent timber footway crosses the last cut. The route then descends into town.
    MEAL.footway=api.box({x:0,z:-13,w:4.8,d:8,y:0,h:.25,color:0x98613a,tex:'wood',house:false});
    for(let k=0;k<11;k++){
      const seam=new T.Mesh(new T.BoxGeometry(4.7,.02,.035),api.mat(0x63442a));seam.position.set(0,.265,-9.4-k*.7);api.add(seam);
    }
    [[51,4],[18,10],[-13,6]].forEach(([z,d])=>api.hazard({x:0,z,w:42,d},{maxY:-2.5,msg:'Mind the dry ravine! Follow the stones or timber footway.'}));
    // A two-station shortcut is optional: the regular stones always remain playable.
    MEAL.shortcut=api.box({x:-7,z:18,w:3.4,d:12,y:0,h:.25,hidden:true,color:0x98613a,tex:'wood',house:false});
    MEAL.shortcutPanels=[];
    [[-9,25],[-5,25]].forEach(([x,z],i)=>{
      const wheel=new T.Mesh(new T.TorusGeometry(.42,.08,8,14),api.texMat(0x785132,'wood'));wheel.position.set(x,1,z-.7);api.add(wheel);
      const panel={x,z,latched:false,wheel};MEAL.shortcutPanels.push(panel);
      panel.zone=api.zone({x,z,y:0,r:1,time:99999,color:0xf59e0b});
      panel.inter=api.interact({x,z,y:0,r:1.5,vRange:.8,label:'Latch ravine support '+(i+1),
        can:p=>api.players().length===1 ? true : 'Team: stand at both support rings. Alone: latch each support with the special action.',
        use(){panel.latched=true;this.remove();wheel.rotation.z=Math.PI/2;api.sfx('winch');}
      });
    });
    // The water source is a well, not the dry riverbed. One delivery continues toward home.
    const well=new T.Mesh(new T.CylinderGeometry(1,1.15,.9,18),api.texMat(0xaa9270,'stone'));well.position.set(-5,.45,30);api.add(well);
    const wellWater=new T.Mesh(new T.CircleGeometry(.82,24),api.mat(0x497e8b));wellWater.rotation.x=-Math.PI/2;wellWater.position.set(-5,.905,30);api.add(wellWater);
    api.box({x:-5,z:30,w:1.7,d:1.7,h:.8,house:false}).mesh.visible=false;
    for(const x of [-6.1,-3.9]){const post=new T.Mesh(new T.BoxGeometry(.15,2.7,.15),api.texMat(0x785132,'wood'));post.position.set(x,1.35,30);api.add(post);}
    const bar=new T.Mesh(new T.CylinderGeometry(.1,.1,2.5,10),api.texMat(0x785132,'wood'));bar.rotation.z=Math.PI/2;bar.position.set(-5,2.55,30);api.add(bar);
    const bucket=new T.Mesh(new T.CylinderGeometry(.25,.22,.45,12),api.texMat(0x98613a,'wood'));bucket.position.set(-5,.25,30);api.add(bucket);MEAL.bucket=bucket;
    const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-5,2.55,30),new T.Vector3(-5,.45,30)]),new T.LineBasicMaterial({color:0x72583a}));api.add(rope);MEAL.wellRope=rope;
    const wheel=new T.Mesh(new T.TorusGeometry(.45,.08,8,14),api.texMat(0x785132,'wood'));wheel.position.set(-6.2,1.1,31.6);api.add(wheel);MEAL.wellWheel=wheel;
    const jug=new T.Group();
    const body=new T.Mesh(new T.SphereGeometry(.32,12,10),api.texMat(0x9c5a31,'clay'));body.scale.y=1.2;jug.add(body);
    const neck=new T.Mesh(new T.CylinderGeometry(.12,.18,.25,12),api.texMat(0x9c5a31,'clay'));neck.position.y=.38;jug.add(neck);
    const handle=new T.Mesh(new T.TorusGeometry(.22,.055,8,14),api.texMat(0x9c5a31,'clay'));handle.position.set(.3,.1,0);jug.add(handle);
    MEAL.jug=api.carryable({x:-3,z:30,mesh:jug,name:'water pitcher',to:'the widow’s home',
      deliverTo:{x:MEAL.HOME[0],z:MEAL.HOME[1],r:2.8},
      onDeliver(p){api.task('water');api.servant(p,5,'for bringing water home!');MEAL.table.show(true);}
    });
    MEAL.jug.mesh.visible=false;MEAL.jug.inter.alive=false;
    MEAL.well=api.zone({x:-6.2,z:33,y:0,r:1.7,vRange:.7,time:2.5,hidden:true,action:'Draw water from the well',
      onDone(){MEAL.waterDrawn=true;this.show(false);bucket.visible=false;MEAL.jug.mesh.visible=true;MEAL.jug.inter.alive=true;api.toast('Water drawn! Pick up the pitcher and follow the stones toward the house.',3400);}
    });
    api.armor('sandals',7,34);
    // A warned animal charge can be avoided on either side or by using the broad shelter rock.
    MEAL.goat=api.critter({kind:'goat',x:9,z:-29,r:4,sight:4.5,speed:6,warn:1.2,msg:'An angry goat! Wait for its charge, then pass beside the shelter rock.'});
    api.box({x:3,z:-29,w:4,d:3,h:1.3,color:0xbca582,tex:'stone',house:false});
    api.box({x:-7,z:-25,w:3,d:3,h:.8,color:0xbca582,tex:'stone',house:false});
    // Optional scroll 1: a natural stepped lookout; the Scribe reaches the highest ledge.
    [[13,54,1.2],[14,51,2.2],[12,47.5,5]].forEach(([x,z,top])=>api.box({x,z,w:3,d:3,y:-6,h:top+6,color:0xbca582,tex:'stone',house:false}));
    MEAL.lookoutFragment=api.fragment({x:12,z:47.5,y:6.2});
    // Optional scroll 2: the Fisherman nets a scroll caught on the well's inner rim.
    MEAL.wellFragment=api.fragment({x:-5,z:30,y:.35,net:true});
    // An optional net scroll must not suggest that drawing or carrying water needs the Fisherman.
    MEAL.wellFragment.inter.available=p=>p.role.id==='fisherman'&&!MEAL.well.workers[p.slot];
    // Optional scroll 3: two helpers (or the Builder) slide a store lid, exposing a reachable fragment.
    api.box({x:11,z:-36,w:3,d:3,h:.5,color:0xc0a780,tex:'stone',house:false});
    const lid=new T.Mesh(new T.CylinderGeometry(1.1,1.15,.2,16),api.texMat(0xb8a17f,'stone'));lid.position.set(11,.65,-36);api.add(lid);MEAL.lid=lid;
    MEAL.lidFragment=api.fragment({x:11,z:-36,y:20});MEAL.lidFragment.mesh.visible=false;
    api.interact({x:11,z:-33.6,y:0,r:2,vRange:1,label:'Slide the store lid together',
      can:p=>p.role.strong||api.near(11,-33.6,2).filter(q=>Math.abs(q.pos.y)<.7).length>=2 ? true : 'The Builder can slide the lid, or two helpers can work together.',
      use(p){this.remove();MEAL.lidOpen=true;lid.position.x=13.3;lid.rotation.z=.2;MEAL.lidFragment.y=MEAL.lidFragment.baseY=1.5;MEAL.lidFragment.mesh.visible=true;api.servant(p,3);api.sfx('bridge');}
    });
    // The household is already sustained by God's promise: the barrel and oil stay visibly supplied.
    api.box({x:0,z:-54,w:9,d:6,h:3.4,color:0xd1b68d});
    api.box({x:-12,z:-49,w:5,d:6,h:3,color:0xc3a77f});
    api.box({x:12,z:-50,w:5,d:6,h:3,color:0xc3a77f});
    MEAL.live=!!window.SQJourney&&!LEVEL.excursion;
    if(!MEAL.live){
    const widow=api.person(0x6b3d7b,0xe7e5d3,1);widow.position.set(-2.2,0,-49);api.add(widow);
    const son=api.person(0x417d91,0xe7e5d3,.65,{age:'child'});son.position.set(-3.4,0,-48);api.add(son);
    const elijah=api.person(0x79452c,0x8a7250,1,{age:'elder',beard:true});elijah.position.set(3,0,-49);api.add(elijah);
    }else{
      const ring=MEAL.ring=new T.Mesh(new T.RingGeometry(1.54,1.71,40),api.mat(0xffce53));
      ring.rotation.x=-Math.PI/2;ring.position.set(-3,.1,35);ring.visible=false;api.add(ring);
      api.interact({x:-3,z:35,y:0,r:2.65,vRange:1.5,priority:20,label:'Answer Elijah as the widow',
        available:()=>ring.visible,
        use(p){
          if(!ring.visible)return;
          ring.visible=false;this.remove();
          MEAL.lead=p;MEAL.cast.tick(0);
          const ready=()=>{
            MEAL.spoken=true;MEAL.well.show(true);api.refreshHUD();
            api.toast('Draw the water at the crank. Carry the pitcher home.',3800);
          };
          if(!api.storyPart('gate',ready))ready();
        }});
    }
    const table=new T.Mesh(new T.BoxGeometry(2.5,.15,1.4),api.texMat(0x98613a,'wood'));table.position.set(0,.8,-48.8);api.add(table);
    for(const x of [-.9,.9])for(const z of [-49.2,-48.4]){const leg=new T.Mesh(new T.BoxGeometry(.14,.8,.14),api.texMat(0x785132,'wood'));leg.position.set(x,.4,z);api.add(leg);}
    const meal=new T.Mesh(new T.CylinderGeometry(.5,.6,.9,16),api.texMat(0xc7aa79,'wood'));meal.position.set(4.8,.45,-50);api.add(meal);
    const flour=new T.Mesh(new T.CircleGeometry(.44,18),api.mat(0xf2dfb6));flour.rotation.x=-Math.PI/2;flour.position.set(4.8,.91,-50);api.add(flour);
    const oil=new T.Mesh(new T.SphereGeometry(.33,12,10),api.texMat(0x9c5a31,'clay'));oil.scale.y=1.2;oil.position.set(5.7,.4,-50);api.add(oil);
    const bread=new T.Mesh(new T.CylinderGeometry(.35,.4,.15,16),api.texMat(0xe0b16e,'clay'));bread.position.set(0,.97,-48.8);api.add(bread);MEAL.bread=bread;bread.visible=!MEAL.live;
    if(MEAL.live){zarephathHouse(api);zarephathWind(api);}
    MEAL.table=api.zone({x:0,z:-46.5,y:0,r:2.3,vRange:.8,time:2,hidden:true,action:'Help set the household table',
      onDone(helpers){this.show(false);api.task('table');helpers.forEach(p=>api.servant(p,3));}
    });
    api.course([
      {x:-15,z:61,top:1,kind:'block'},{x:-16,z:58,top:2,kind:'float'},
      {x:-15,z:55,top:3,kind:'crumble'},{x:-16,z:52,top:4,kind:'float'},
      {x:-15,z:49,top:5,kind:'float'},{x:-16,z:46,top:6,kind:'crumble'},
      {x:-15,z:43,top:7,kind:'float'}
    ]);
    api.leaves([[0,63],[1,60],[2,57,1.8],[0,54.5],[0,51,1.35],[0,47.5],[-2,44],[-4,40,2.1],[-4,36],[-6,33],[-3,27],[3,24.5],[3,21,1.4],[0,18,1.9],[-3,15,1.4],[-3,11],[0,6],[0,1],[0,-5],[0,-9],[0,-13,1.25],[0,-17.5],[-2,-22],[-3,-27],[-3,-32],[0,-38],[0,-43]]);
    api.camZone({minX:-8,maxX:8,minZ:44,maxZ:61,yaw:-.2,height:8,back:12,focus:[0,0,51],pull:.3});
    api.camZone({minX:-12,maxX:8,minZ:10,maxZ:34,yaw:.3,height:9,back:13,focus:[-2,0,19],pull:.35});
    api.camZone({minX:-8,maxX:8,minZ:-20,maxZ:-6,yaw:-.2,height:8,back:12,focus:[0,0,-13],pull:.3});
  },
  onPlay(api){
    if(!MEAL.live)return;
    MEAL.cast=api.storyCast([
      {name:'Widow',robe:0x6b3d7b,scarf:0xe7e5d3,look:{beard:false}},
      {name:'Elijah',robe:0x79452c,scarf:0x8a7250,look:{age:'elder',staff:true}},
      {name:'Son',robe:0x417d91,scarf:0xe7e5d3,look:{age:'child',beard:false}},
      {name:'Neighbor',robe:0x476a32,scarf:0xefd898}
    ],{allowSwap:true,assign(i,party){
      if(!party.includes(MEAL.lead))MEAL.lead=party[0];
      return i?party.filter(a=>a!==MEAL.lead)[i-1]:MEAL.lead;
    },companion(i){
      if(i===1&&!MEAL.spoken)return [-1,35];
      if(i===2)return [-3.4,-48];
      return null;
    },pose:(i,p)=>({expression:MEAL.spoken?'listen':'worry',grip:p.holding===MEAL.jug?[[-.25,.95,.56],[.25,.95,.56]]:null})});
  },
  playHint(){
    if(MEAL.upstairs)return MEAL.houseHint();
    if(!MEAL.cast)return '';
    if(!MEAL.wellReady)return 'As the widow, find two sticks.';
    if(!MEAL.spoken)return 'Use Action at the gold circle near the well.';
    if(!MEAL.waterDrawn)return 'Work the crank beside the well.';
    if(!MEAL.jug.delivered&&MEAL.dryRoad.warned)return MEAL.jug.holder?'Dodge or jump the rolling brush on the way home.':'Follow the arrow and pick up the pitcher.';
    return '';
  },
  fieldEvent(api,when){
    if(!MEAL.live||when!=='table')return false;
    const r=MEAL;
    r.bread.visible=true;r.cast.end();r.cast=null;r.upstairs=true;
    api.narrate('The widow made a little cake for Elijah first. Through many days the flour and oil did not run out, just as the LORD promised.','1 Kings 17:13–16');
    return true;
  },
  afterEpisode(api){
    MEAL.cast?.end();MEAL.cast=null;MEAL.bread.visible=true;api.refreshHUD();
  },
  update(api,dt) {
    MEAL.dryRoad?.tick(dt);MEAL.homeWalk?.(dt);
    if(api.taskDone('sticks')&&!MEAL.wellReady){MEAL.wellReady=true;
      if(MEAL.live){MEAL.ring.visible=true;api.refreshHUD();api.toast('Elijah asks for water. Answer him by the well.',3600);}
      else{MEAL.well.show(true);api.toast('Both sticks gathered. Use the well crank, then bring the water home.',3000);}}
    const work=MEAL.well.progress;MEAL.wellWheel.rotation.z=-work*Math.PI*4;MEAL.bucket.position.y=.25+work*1.5;
    const rope=MEAL.wellRope.geometry.attributes.position;rope.setY(1,MEAL.bucket.position.y+.2);rope.needsUpdate=true;
    if(!MEAL.shortcutOpen&&MEAL.shortcutPanels.every(q=>q.latched||api.near(q.x,q.z,1).some(p=>p.onGround&&Math.abs(p.pos.y)<.6))){
      MEAL.shortcutOpen=true;MEAL.shortcut.show(true);MEAL.shortcutPanels.forEach(q=>{q.wheel.rotation.z=Math.PI/2;q.zone.show(false);q.inter.remove();});api.sfx('winch');api.toast('The side footway is secured. It stays open for the whole team.',2800);
    }
    if(!MEAL.wellCheckpoint&&MEAL.waterDrawn){MEAL.wellCheckpoint=true;api.checkpoint({x:-3,z:27,label:'Well checkpoint'});}
    if(!MEAL.homeCheckpoint&&api.activePlayers().some(p=>p.pos.z<-38)){MEAL.homeCheckpoint=true;api.checkpoint({x:0,z:-41,label:'Zarephath checkpoint'});}
    if(!MEAL.lidOpen&&MEAL.lidFragment.shadow)MEAL.lidFragment.shadow.visible=false;
  },
  objective(api) {
    const stick=MEAL.sticks.find(q=>!q.got);if(stick)return[stick.x,stick.y+1,stick.z];
    if(MEAL.live&&!MEAL.spoken)return[-3,1.5,35];
    if(!MEAL.waterDrawn)return[-6.2,1.5,33];
    if(!api.taskDone('water')){
      if(!MEAL.jug.holder)return[MEAL.jug.x,MEAL.jug.y+1,MEAL.jug.z];
      const z=MEAL.jug.holder.pos.z;
      if(z>23)return[3,1.4,21];
      if(z>19.3)return[0,1.9,18];
      if(z>16.2)return[-3,1.4,15];
      if(z>-9)return[0,1,-9];
      if(z>-17)return[0,1,-18];
      return[MEAL.HOME[0],1.5,MEAL.HOME[1]];
    }
    if(MEAL.upstairs)return MEAL.houseTarget();
    return[0,1.5,-46.5];
  },
  finale: {
    message: 'Gather with the household by the flour and oil!', beacon: [0,2.5,-48],
    inZone:p=>Math.hypot(p.pos.x,p.pos.z+48)<5&&p.pos.y<1,
    onUpdate(api,t){
      if(t>.4&&!MEAL.told){MEAL.told=true;api.story([
        {art:'💔',title:'Later, her son died',text:'After these things, the widow’s son became so ill that he died. His mother grieved. Elijah carried him upstairs and cried to the LORD, asking that the child’s life return. This was real death, not a game injury.'},
        {art:'🙏',title:'The LORD heard Elijah',text:'And the LORD heard the voice of Elijah; and the soul of the child came into him again, and he revived.',ref:'1 Kings 17:22'},
        {art:'🏠',title:'Alive, back to his mother',text:"Elijah brought the living child back to his mother. She knew the LORD’s word was true (1 Kings 17:23–24). God had provided their food and restored her son’s life."}
      ].slice(window.SQJourney?1:0,window.SQJourney?2:undefined),()=>{MEAL.endT=api.time;api.sfx('win');});}
      return MEAL.endT!==undefined&&api.time-MEAL.endT>1.8;
    }
  }
};

// A cutaway above the house. No timed rescue or reward for the miracle.
if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  MEAL.live=true;
  LEVEL.tasks.push({id:'household',icon:'🏠',label:'Go upstairs, then return to his mother',total:1,lockedUntil:'table'});
  Object.assign(LEVEL.finale,{beacon:[-13,1,-41],inZone:p=>p.pos.y<.6&&p.pos.z> -44&&Math.hypot(p.pos.x+13,p.pos.z+41)<3});
}
function zarephathHouse(api){
  const r=MEAL,T=api.THREE;
  for(const [x,z,h] of [[7.5,-48,1.12],[7,-51,2.28],[6,-54,3.4]]){
    api.rockBox({x,z,w:2.7,d:2.65,h,color:0xc39467});
  }
  for(const [x,z,w,d] of [[0,-56.8,9,.25],[-4.35,-54,.25,5.7]]){
    const wall=new T.Mesh(new T.BoxGeometry(w,1.7,d),api.texMat(0xd1af85,'stone'));
    wall.position.set(x,4.25,z);api.add(wall);
  }
  const mat=new T.Mesh(new T.BoxGeometry(1.6,.15,3),api.texMat(0x923f36,'cloth'));
  mat.position.set(-1.5,3.49,-54);api.add(mat);
  const pillow=new T.Mesh(new T.BoxGeometry(1.35,.22,.65),api.texMat(0xffe4bb,'cloth'));
  pillow.position.set(-1.5,3.66,-55);api.add(pillow);
  const mother=api.storyPerson(0x6b3d7b,0xe7e5d3,1,{beard:false,register:false});
  mother.position.set(-2.4,0,-49.3);api.add(mother);mother.visible=false;
  const child=api.storyPerson(0x417d91,0xe7e5d3,1,{age:'child',register:false});
  child.position.set(-1.5,3.59,-54);api.add(child);child.visible=false;
  // The boy stays in Elijah's arms. This is a story pose, never a droppable
  // item. No button, timer or score determines whether the LORD gives life.
  const face=child.userData.storyActor;
  const cradle=new T.Group();cradle.name='zarephath-child';r.cradle=cradle;
  const shawl=new T.Mesh(new T.SphereGeometry(.29,12,8),api.texMat(0x307186,'cloth'));
  shawl.scale.set(.83,1.17,.81);shawl.position.set(0,.32,0);cradle.add(shawl);
  r.son=child;r.mother=mother;
  function carry(){
    const arms=r.elijah.actors[0].mesh.userData.storyActor.body;
    cradle.visible=true;arms.add(cradle);cradle.position.set(.33,.86,.5);cradle.rotation.set(0,0,1.4);
    cradle.add(child);child.position.set(0,0,0);child.scale.setScalar(.96);
    child.rotation.set(0,0,0);child.visible=true;
    face.eyes.visible=face.smile.visible=!!r.alive;
    face.head.rotation.x=r.alive?-.16:.08;
    face.feet.forEach(f=>f.visible=false);
  }
  r.homeWalk=dt=>{
    if(!r.elijah)return;
    api.posePerson(mother,{dt,expression:r.reunited?'calm':'worry',turn:-.31,
      grip:r.reunited?[[-.44,.78,.31],[.44,.78,.31]]:null});
    if(r.reunited){
      api.posePerson(child,{dt,expression:'calm',headPitch:-.2});
      return;
    }
    if(r.alive&&r.onBed){
      const p=r.elijah.actors[0].player;
      if(p&&Math.hypot(p.pos.x,p.pos.z+54)>1.32){r.onBed=false;carry();}
    }
  };
  api.camZone({minX:-5.5,maxX:9.2,minZ:-57,maxZ:-44,height:5.95,back:9.56,
    yaw:.32,focus:[.4,.44,-48.2],pull:.08});
  r.houseTarget=()=>r.reunited?[-13,1,-41]:r.alive?[-2.4,1,-48]:r.elijah?[0,4.5,-54]:[4.8,1,-50];
  r.houseHint=()=>r.reunited?'Jump to the Bible in the courtyard.':r.alive?'Carry her son back to his mother.':r.elijah?'As Elijah, carry the boy up to the bed.':'Use Action beside the flour and oil.';
  api.interact({x:4.8,z:-50,r:2.2,y:0,vRange:.9,label:'Look in the flour barrel',
    available:()=>r.upstairs&&!r.elijah,use(p){
      api.story([{title:'Later, her son died',text:'The widow’s son fell ill and died. His mother grieved. Elijah took the boy from her arms and carried him up to his room.',retelling:'1 Kings 17:17–19'}],()=>{
        mother.visible=true;
        let lead=p;
        r.elijah=api.storyCast(['Elijah','Helper 1','Helper 2','Helper 3'].map((name,i)=>({
          name,robe:[0x79452c,0x436585,0x648451,0x986238][i],scarf:0xe7e5d3,look:{beard:i===0}
        })),{allowSwap:true,
          assign(i,party){
            if(!party.includes(lead))lead=party[0];
            return i?party.filter(q=>q!==lead)[i-1]:lead;
          },
          pose:i=>i||r.onBed?{expression:'listen'}:{expression:r.alive?'calm':'worry',headPitch:.21,grip:[[-.36,.89,.5],[.33,.84,.5]]}
        });
        carry();
        api.leaves([[7.5,-48,2.1],[7,-51,3.3],[6,-54,4.4]]);
        api.toast('Carry her son up the steps. Our game adds helpers and steps.',3500);
      });
    }});
  api.interact({x:0,z:-54,y:3.4,r:2.1,vRange:.9,priority:20,label:'Lay him on the bed',
    available:()=>!!r.elijah&&!r.alive,
    can:()=>api.near(0,-54,2.4).includes(r.elijah.actors[0].player)&&r.elijah.actors[0].player.pos.y>2.8||'Bring Elijah up the steps to the bed.',
    use(){
      r.onBed=true;api.add(cradle);cradle.position.set(-1.5,3.98,-53.48);cradle.rotation.set(-Math.PI/2,0,0);
      api.story([{title:'Elijah cried out',text:'Elijah laid the boy on his bed. He stretched himself over the child three times and begged the LORD to give him life again. The LORD heard him. The boy lived!',retelling:'1 Kings 17:19–22'}],()=>{
        r.alive=true;cradle.remove(child);api.add(child);cradle.visible=false;
        child.position.set(-1.5,3.59,-54);child.rotation.set(0,.98,0);child.scale.setScalar(1.04);
        face.eyes.visible=face.smile.visible=true;face.feet.forEach(f=>f.visible=true);
        api.toast('Her son is alive! Bring him down to his mother.',3200);
      });
    }});
  api.interact({x:-2.4,z:-48,y:0,r:2.1,vRange:1,label:'Return to his mother',
    available:()=>r.alive&&!r.reunited,
    can:()=>api.near(-2.4,-48,2.55).includes(r.elijah.actors[0].player)&&r.elijah.actors[0].player.pos.y<1.25||'Meet Elijah by the widow first.',
    use(){
      r.reunited=true;r.elijah.end();api.add(child);child.position.set(-4.46,0,-49.8);mother.position.set(-3.38,0,-50.12);child.rotation.set(0,1.8,0);
      child.scale.setScalar(1.04);mother.rotation.y=-1.3;face.feet.forEach(f=>f.visible=true);
      api.narrate('Elijah brought her son downstairs alive. The widow knew that the word of the LORD in Elijah’s mouth was true.','1 Kings 17:23–24');
      api.task('household');
    }});
}


// Wind-blown brush is an optional game challenge on the way to Zarephath.
// A friend can hop on it to scatter it. No spill makes the family start over.
function zarephathWind(api){
  const T=api.THREE,r=MEAL,trail=r.dryRoad={passed:0,spills:0,rows:[],warned:false};
  const wood=api.mat(0x91602e),fiber=api.mat(0xc9974e),twig=new T.TorusGeometry(.67,.045,4,8);
  for(const [i,z] of [5,-3,-21,-34].entries()){
    const ball=new T.Group();
    for(let j=0;j<9;j++){
      const branch=new T.Mesh(twig,j%2?wood:fiber);
      branch.rotation.set(j*.73,j*.54,j*.27);branch.scale.x=.69+.34*Math.cos(j*2.1);ball.add(branch);
    }
    ball.name='rolling-brush';api.add(ball);
    const shade=new T.Mesh(new T.CircleGeometry(.8,12),new T.MeshBasicMaterial({color:0x654424,transparent:true,opacity:.29,depthWrite:false}));
    shade.rotation.x=-Math.PI/2;api.add(shade);
    trail.rows.push({ball,shade,i,z,t:0,passed:false,hit:false});
  }
  trail.tick=dt=>{
    const p=r.jug.holder,players=api.activePlayers();
    if(!trail.warned&&p&&p.pos.z<13){
      trail.warned=true;api.toast('Jump or dodge the brush. Keep the pitcher steady!',3100);
    }
    for(const row of trail.rows){
      if(row.passed)continue;
      const {i,z,ball,shade}=row;
      if(p&&p.pos.z<z+11)row.rolling=true;
      if(row.rolling)row.t+=dt;
      const x=(i%2?-1:1)*7*Math.cos(row.t*(i===1?1.67:1.33)+.31),y=api.terrain(x,z);
      ball.position.set(x,y+.72,z);shade.position.set(x,y+.11,z);
      if(!api.settings.gentle)ball.rotation.z=-x*1.5;
      if(!row.hit&&row.rolling)for(const q of players){
        if(Math.hypot(q.pos.x-x,q.pos.z-z)>1.09)continue;
        const h=q.pos.y-y;
        if(h>1.16||h<-.4)continue;
        if(q.vel.y< -1&&!q.onGround){
          ball.visible=shade.visible=false;row.hit=true;api.puff(x,y+.46,z,0xdca867,7);api.bell(i%3);break;
        }
        if(q===p&&q.onGround){
          row.hit=true;trail.spills++;api.puff(x,y+1,z,0xa3d9e7,7);
          api.toast('A splash! You still have enough. Keep going.',1500);break;
        }
      }
      if(p&&p.pos.z<z-1.28){
        row.passed=true;trail.passed++;
        if(trail.passed===4&&!trail.spills){
          api.teamDiscovery('steady-pitcher','Steady pitcher');api.toast('Steady pitcher · Not a drop spilled!',2300);
        }
      }
    }
  };
}
