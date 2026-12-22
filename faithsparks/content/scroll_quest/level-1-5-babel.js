/* Genesis 11:1–9. An imagined observation route, never a job to complete Babel.
 * Rise around the brickwork, cross a counterweight footbridge, then descend outside.
 * Languages, God's judgment and scattering are narrated; player controls stay clear.
 */
const BABEL = { landings: [], pads: [], bridgeOpen: false, told: false, atGate: false };
const LEVEL = {
  id: '1-5',
  artDirection:{checkpointSigns:false},
  playHint(){return BABEL.hint;},
  bibleConnection: {"passage": "Genesis 11:1–9", "text": "The people sought a great name and resisted being scattered. God confused their language and scattered them. Our scaffold course explores the unfinished city; finishing our route never completes their proud tower."},
  world: 'World 1-5',
  teamPads: false,
  title: 'The Tower of Babel',
  town: true, courseTheme: 'sand', time: 'sunset', leafIcon: '🧱', leafColor: 0xe3ab7b,
  spawn: [0,79], bounds: {minX:-21,maxX:21,minZ:-41,maxZ:82},
  startMessage: 'Just for our game: hop through the brick yard, then explore the unfinished tower.',
  intro:[{text:'So the LORD scattered them abroad from thence upon the face of all the earth: and they left off to build the city.',ref:'Genesis 11:8'}],
  introStory:[
    {art:'🧱',title:'A name for ourselves',text:'After the flood, people settled in Shinar. They wanted a city and tower to make a name for themselves and avoid being scattered. The LORD confused their language and scattered them over the earth. Their proud plan could not overrule God (Genesis 11:1–9).'},
    {art:'🪜',title:'Just for our game',text:"Explore the unfinished city. Reach three rings, then walk down. Our bridge and lifts are pretend."}
  ],
  tasks:[{id:'route',icon:'🪜',label:'Reach the three scaffold landings',total:3},{id:'outside',icon:'👣',label:'Descend to the outside meeting place',total:1,lockedUntil:'route'}],
  memoryVerse:{text:'So the LORD scattered them abroad from thence upon the face of all the earth: and they left off to build the city.',ref:'Genesis 11:8'},
  ending:{verse:{text:'Pride goeth before destruction, and an haughty spirit before a fall.',ref:'Proverbs 16:18'},message:'God opposed their pride and scattered them. We depend on Him, not on making a great name for ourselves.'},
  quiz:[
    {q:'Why did the people want the city and tower?',ref:'Genesis 11:4',options:['To obey a command to build a tower','To make a name and avoid being scattered','To rescue someone on a roof'],answer:1, explain: 'They wanted a name for themselves and resisted being scattered across the earth.'},
    {q:'What did the LORD do at Babel?',ref:'Genesis 11:7–9',options:['Confused their language and scattered them','Destroyed the tower with a flood','Rewarded their pride'],answer:0, explain: 'The LORD confused their language and scattered them. Scripture does not say another flood destroyed the tower.'},
    {q:'What happened to the building work?',ref:'Genesis 11:8',options:['The players finished it for God','It reached heaven','They left off building the city'],answer:2, explain: 'They stopped building the city. Our imagined climb never completes their proud project.'}
  ],
  music:{bpm:88,notes:[62,65,67,0,69,67,65,62,60,62,65,0,67,65,62,0],bass:[38,38,43,43,45,45,38,38]},
  terrain(){return 0;}, groundColor(x,z){return Math.abs(x)<8?0xcba77d:0xb9956c;},
  build(api){
    const T=api.THREE;
    // An imagined brick-drying yard, with low stack jumps and an optional kiln overlook.
    // Missed jumps return to dry ground. These are observation paths, never building Babel.
    const entry=BABEL.entry={done:false,route:[],sideRoute:[]};
    const stack=(x,z,h,w=5.4,d=4)=>{api.box({x,z,w,d,h,tex:'brick',color:0xb87950,house:false});return [x,h,z];};
    entry.route.push(stack(0,74,.6),stack(-3,69,1.15),stack(0,64,.75),stack(3,59,.55),stack(0,53,.35));
    entry.sideRoute.push(stack(-7,70,.55,4,4),stack(-10,65,1.1,5,5));
    entry.discovery=api.discovery({id:'brick-yard-overlook',name:'The brick-yard overlook',x:-10,z:65,y:1.1,r:1.6,vRange:.65});
    const yard=new T.Group();yard.name='babel-brick-yard';
    const detail=(x,y,z,w,h,d,c,tex)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.texMat(c,tex));m.position.set(x,y,z);m.castShadow=true;yard.add(m);return m;};
    // Drying rows stay beside the route; low stack sides show actual brick courses.
    for(const side of [-1,1])for(let row=0;row<5;row++)for(let brick=0;brick<3;brick++)detail(side*(12+brick*.9),.16,76-row*5,.8,.3,1.4,row%2?0xad714f:0xc88d61,'brick');
    const kiln=new T.Mesh(new T.CylinderGeometry(1.7,2.2,2.2,12),api.texMat(0x9a6348,'brick'));kiln.position.set(-15,1.1,63);yard.add(kiln);
    detail(-15,.55,65.04,1.15,1.1,.04,0x382c29,'stone');
    api.scenery(yard);
    api.leaves(entry.route.map(([x,y,z])=>[x,z,y+1]).concat([[-7,70,1.55],[-10,65,2.1],[0,77],[0,47]]));
    api.camZone({minX:-17,maxX:17,minZ:46,maxZ:82,yaw:.2,height:11,back:17,focus:[0,1,64],pull:.12});

    // The tower is a backdrop beside the route; front scaffolds leave landings visible.
    api.box({x:-10,z:10,w:7,d:28,h:12.5,color:0xa66b48,tex:'brick',house:false});
    [3,6,9,12.5].forEach(y=>{const m=new T.Mesh(new T.BoxGeometry(7.4,.18,28.4),api.texMat(0xd7b18a,'brick'));m.position.set(-10,y,10);api.add(m);});
    for(let i=0;i<5;i++){const m=api.crowdPerson(i+80,0x8e6749,0xdfcda9);m.position.set(11+i%2*3,0,36-i*9);api.add(m);}
    const route=[[0,34,1],[-3,30,2],[-4,26,3],[0,22,4],[4,18,5],[5,14,6],[2,10,7],[0,6,8],[0,2,9],
      [0,-2,8],[3,-6,7],[5,-10,6],[3,-14,5],[0,-18,4],[-3,-22,3],[0,-26,2],[0,-30,1]];
    if(window.SQJourney&&!LEVEL.excursion){
      // Mirror the whole descent on replay, keeping jump distances identical.
      if(SQ.loadProgress().levels?.['1-5']?.done)route.slice(9).forEach(p=>p[0]*=-1);
      BABEL.roads=babelRoads(api,route);
    }
    BABEL.bridgeT=0;BABEL.lastBridgeT=null;BABEL.hint='';
    BABEL.steps=route.map(([x,z,top],i)=>api.box({x,z,w:4.6,d:4.6,h:.3,y:top-.3,hidden:i===7,color:i<9?0xc69a62:0xd4b889,tex:i<9?'wood':'stone',house:false}));
    BABEL.bridge=BABEL.steps[7];
    BABEL.bridge.mesh.visible=true;BABEL.bridge.mesh.rotation.x=Math.PI/2;BABEL.bridge.platform.on=false;
    route.slice(0,9).forEach(([x,z,top],i)=>{
      if(i===7)return;
      [-1.9,1.9].forEach(dx=>{const m=new T.Mesh(new T.CylinderGeometry(.1,.13,top,6),api.texMat(0x725234,'wood'));m.position.set(x+dx,top/2,z);api.add(m);});
      // Pale nosings make the playable deck distinct from the background tower.
      const edge=new T.Mesh(new T.BoxGeometry(4.5,.045,.16),api.mat(0xf0d7a3));edge.position.set(x,top+.025,z+2.15);api.add(edge);
    });
    [[-4,26,3],[5,14,6],[0,2,9]].forEach(([x,z,y])=>{
      const ring=api.zone({x,z,y,vRange:.65,r:1.4,time:BABEL.roads ? .12 : .65,color:0xd8e8bb,onDone(){
        api.task('route');
        if(BABEL.roads&&api.taskCount('route')===2)api.narrate('The LORD came down to see the city and tower the people were building.','Genesis 11:5');
      }});BABEL.landings.push(ring);
    });
    // Separate stations: two teammates hold them, or a solo Builder latches each.
    [[3.4,14.8],[6.8,13.2]].forEach(([x,z])=>{
      const pad=api.zone({x,z,y:6,r:1,time:999,color:0xe7ba63});
      const station={x,z,y:6,pad,latched:false};BABEL.pads.push(station);
      const post=new T.Mesh(new T.BoxGeometry(.2,2.5,.25),api.texMat(0x715033,'wood'));post.position.set(x,7.25,z-.12);api.add(post);
      const wheel=new T.Mesh(new T.TorusGeometry(.35,.07,7,14),api.texMat(0x9a7a48,'bronze'));wheel.position.set(x,7.15,z+.05);api.add(wheel);station.wheel=wheel;
      const weight=new T.Mesh(new T.BoxGeometry(.6,.8,.6),api.texMat(0xb88661,'brick'));weight.position.set(x,8,z-.6);api.add(weight);station.weight=weight;

      const rope=new T.CylinderGeometry(.043,.043,1,5),cord=api.mat(0xa37645);
      station.travel=0;
      station.haul=new T.Mesh(rope,cord);api.add(station.haul);
      station.lead=new T.Mesh(rope,cord);api.add(station.lead);
      station.action=api.interact({x,z,y:6,r:1.15,vRange:1,label:'Latch counterweight',
        can:p=>p.standingOn!==BABEL.steps[5].platform?'Stand on the deck':
          p.role.strong?true:'Switch to Builder or stand on separate rings.',
        use(){station.latched=true;pad.show(false);this.remove();api.sfx('winch');}
      });
    });
    // A side fragment is approached from the third landing, not another roof ladder.
    api.box({x:4.6,z:1,w:2.5,d:3,h:.3,y:8.7,color:0xd4b889,house:false});api.fragment({x:4.6,z:1,y:10.2});
    api.box({x:10,z:35,w:3,d:3,h:1.1,color:0xa46943,tex:'brick',house:false});api.fragment({x:10,z:35,y:2.3});
    api.box({x:14,z:-26,w:3,d:3,h:4.6,color:0xa46943,tex:'brick',house:false});
    api.box({x:11.5,z:-23.5,w:2,d:2,h:1.6,color:0xb79362,house:false});api.fragment({x:14,z:-26,y:5.8});
    api.armor('helmet',0,38);api.armor('belt',0,-34);
    // A rising turn around the outer scaffold, not the main route's zigzag.
    api.course([{x:17,z:38,top:1,kind:'block'},{x:14,z:36,top:2,kind:'crumble'},{x:14,z:33,top:3,kind:'float'},
      {x:17,z:31,top:4,kind:'crumble'},{x:19,z:33,top:5,kind:'float'},{x:17,z:35,top:6,kind:'float'}]);
    api.camZone({minX:11,maxX:21,minZ:28,maxZ:41,yaw:-.3,height:10,back:14,focus:[16,3,34],pull:.2});
    api.trail([[0,40],[0,34],[-3,30],[-4,26],[0,22],[4,18],[5,14],[2,10],[0,6],[0,2],[0,-2],[3,-6],[5,-10],[3,-14],[0,-18],[-3,-22],[0,-26],[0,-30],[0,-36]],3);
    [[18,37],[6,25],[-6,8],[-24,-6]].forEach(([a,b],i)=>api.camZone({minX:-6,maxX:9,minZ:Math.min(a,b),maxZ:Math.max(a,b),yaw:i<2?.32:-.25,height:10,back:14,focus:i===0?[0,4,22]:i===1?[0,8,6]:i===2?[3,6,-10]:[0,2,-29],pull:.24}));
    // The crane is decorative. Stopping it never disables the safety lifts.
    const crane=BABEL.crane=new T.Group();api.add(crane);
    const timber=(x,y,z,w,h,d,c)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),api.mat(c));m.position.set(x,y,z);crane.add(m);return m;
    };
    timber(-7,5,3,.36,10,.36,0x704323);timber(-7,10,3,6,.36,.48,0x986330);
    BABEL.load=timber(-5,7,3,1.84,1.1,1.1,0xb1633c);
    BABEL.cable=timber(-5,8.6,3,.07,1,.07,0x43281a);
    BABEL.markers=[];
    for(const [x,z,y] of route.slice(9)){
      const marker=timber(x,y+.12,z,.86,.06,.86,0xffda64);
      marker.rotation.y=.785;marker.visible=false;BABEL.markers.push(marker);
    }
    babelLifts(api);babelScaffoldArt(api,route);babelMechanism(api,0,[]);
  },
  update(api,dt){
    if(BABEL.entry&&!BABEL.entry.done&&api.activePlayers().some(p=>p.pos.z<46)){
      if(BABEL.roads)api.narrate('They planned a tower reaching to the heavens. They wanted a great name and feared being scattered.','Genesis 11:4');
      BABEL.entry.done=true;api.checkpoint({x:0,z:44,label:'Unfinished city'});api.toast('Climb the three marked scaffold landings.',2600);
    }
    const ps=api.activePlayers();
    if(!api.taskDone('route')){
      BABEL.load.position.y=6.4+1.7*Math.sin(api.time);
      const length=9.9-BABEL.load.position.y;
      BABEL.cable.scale.y=length;BABEL.cable.position.y=9.9-length/2;
    }else if(!BABEL.quiet){
      BABEL.quiet=true;
      BABEL.markers.forEach((marker,i)=>marker.visible=!BABEL.roads||![1,5].includes(i));
      if(BABEL.roads)BABEL.roads.start();
      else api.toast('The crane is still. Follow the gold diamonds down the outside stairs.',4200);
    }
    babelMechanism(api,dt,ps);
    babelUpdateLifts(api,ps);
    babelGuide(api,ps);
    if(BABEL.roads)BABEL.roads.update(ps,dt);
    if(api.taskDone('route')&&(!BABEL.roads||BABEL.roads.count===2)&&!BABEL.atGate&&api.near(0,-36,4).length){BABEL.atGate=true;api.task('outside');}
  },
  objective(api){
    const b=BABEL,ps=api.activePlayers(),p=ps[0];
    if(b.entry&&!b.entry.done&&p)return b.entry.route.find(r=>p.pos.z>r[2]+1)||[0,1,44];
    const i=b.landings.findIndex(z=>!z.done);
    if(i<0)return b.roads?.target(ps)||[0,1,-36];
    // Show a return route after a fall without diverting a group still climbing.
    if(p&&ps.every(q=>q.onGround&&q.pos.y<.7)){
      const dock=babelReturnDock(p);
      if(dock)return [dock.x,dock.m.platform.top+1,dock.z];
    }
    if(i===2&&!b.bridgeOpen){
      const s=b.pads.find(p=>!p.latched&&!p.held)||b.pads.find(p=>!p.latched)||b.pads[0];
      return [s.x,7,s.z];
    }
    const z=b.landings[i];
    return [z.x,z.y+1,z.z];
  },
  finale:{message:'Gather outside the unfinished city.',beacon:[0,1,-36],inZone:p=>Math.hypot(p.pos.x,p.pos.z+36)<5,
    onUpdate(api,t){if(t>.4&&!BABEL.told){BABEL.told=true;
      const finish=()=>{BABEL.end=api.time;};
      const reflect=()=>api.story([
      ...(api.shownRef('Genesis 11:8')?[]:[{art:'🌍',title:'Scattered over the earth',text:'So the LORD scattered them abroad from thence upon the face of all the earth: and they left off to build the city.',ref:'Genesis 11:8'}]),
      {art:'❤️',title:'A name God gives',text:'Pride cannot bring us to God. Later God promised to bless all families through Abraham (Genesis 12:3). Jesus saves people from every nation by grace, not by achievements or points (Ephesians 2:8–9).'}
    ],finish);
      if(!api.storyPart?.('scatterRoads',reflect))reflect();
    }return BABEL.end!==undefined&&api.time-BABEL.end>1.5;}}
};

// Each cleared landing releases a return lift on its outer edge. An empty
// deck stays at ground level. There is no recall switch or ride requirement.
function babelLifts(api){
  const T=api.THREE,frame=new T.Group();
  const oak=api.texMat(0x784427,'wood'),brass=api.mat(0xffca69),teal=api.mat(0x137977);
  const box=new T.BoxGeometry(1,1,1);
  function bar(group,x,y,z,w,h,d,mat){
    const b=new T.Mesh(box,mat);b.scale.set(w,h,d);b.position.set(x,y,z);group.add(b);return b;
  }
  const docks=BABEL.landings.concat(BABEL.roads?.docks||[]);
  BABEL.lifts=docks.map((zone,i)=>{
    const side=i===2?-1:1,x=zone.x+side*3.54,z=zone.z,top=zone.y;
    const m=api.mover({w:2.5,h:.28,d:2.6,speed:3.4,wait:1.2,path:[[x,-.1,z],[x,top-.28,z]]});
    const car=m.mesh;
    car.material=api.texMat(0xa3693d,'wood');
    car.visible=m.platform.on=false;
    // Outer guides leave the whole inside edge open to walk onto the scaffold.
    const ropes=[];
    for(const d of [-1,1]){
      bar(frame,x+side*1.21,(top+1.1)/2,z+d*1.22,.18,top+1.1,.18,oak);
      bar(frame,x+side*1.21,top+1.09,z+d*1.22,.27,.16,.27,brass);
      bar(car,0,.12,d*1.21,2.47,.11,.13,brass);
      const line=bar(car,side*1.05,0,d*1.18,.054,1,.054,brass);
      ropes.push(line);
    }
    bar(car,0,.149,0,1.87,.035,1.67,teal);
    const arrows=new T.Group();car.add(arrows);
    for(const a of [-1,1])for(const b of [-1,1]){
      bar(arrows,b*.286,.19,a*.32,.772,.055,.172,brass).rotation.y=-b*.64;
    }
    const flag=bar(api.scene,x+side*1.18,top+.73,z,.115,.53,2.42,teal);
    flag.visible=false;
    return {m,x,z,top,zone,side,arrows,ropes,flag,open:false};
  });
  api.scenery(frame);
}
function babelReturnDock(p){
  if(p.pos.y>.7||!p.onGround||p.carriedBy||p.pos.z>33)return null;
  let dock=null,dist=15;
  for(const l of BABEL.lifts||[]){
    if(!l.open)continue;
    const d=Math.hypot(p.pos.x-l.x,p.pos.z-l.z);
    if(d<dist){dock=l;dist=d;}
  }
  return dock;
}
function babelRide(l,p){return !p.carriedBy&&p.onGround&&p.standingOn===l.m.platform;}
function babelUpdateLifts(api,ps){
  for(const l of BABEL.lifts){
    const {m,zone,top,ropes}=l;
    if(!l.open&&zone.done){
      l.open=m.mesh.visible=m.platform.on=l.flag.visible=true;
      api.bell(BABEL.lifts.indexOf(l));
      api.puff(l.x,top+.64,l.z,0x4de5cb,7);
    }
    const docked=m.seg===0&&m.segT===0;
    if(docked&&(!l.open||!ps.some(p=>babelRide(l,p))))m.waitT=m.o.wait;
    if(!l.open)continue;
    // At the top both chevrons point toward the walk-off edge.
    l.arrows.rotation.y=m.seg===1?-l.side*Math.PI/2:0;
    for(const r of ropes){
      const span=top+1.05-m.pos.y;
      r.scale.y=span;r.position.y=span/2-.14;
    }
  }
}

// A weight can be held temporarily with a foot or pinned by a Builder.
// The rope and wheel respond to each station even before both are ready.
function babelMechanism(api,dt,ps){
  const B=BABEL;
  for(const s of B.pads){
    s.held=ps.some(p=>p.onGround&&!p.carriedBy&&p.standingOn===B.steps[5].platform&&
      Math.hypot(p.pos.x-s.x,p.pos.z-s.z)<=1.05);
    const target=s.held||s.latched||B.bridgeOpen?1:0;
    const delta=target-s.travel;
    s.travel=SQ.state.gentleMotion?target:s.travel+Math.sign(delta)*Math.min(Math.abs(delta),dt*4.8);
    s.pad.ringMat.color.setHex(target?0x23c8a1:0xffb52c);
    s.weight.position.y=8.28-s.travel*1.46;
    s.wheel.rotation.z=-s.travel*Math.PI*1.25;
    s.pin.visible=s.latched;
    const y=s.weight.position.y+.4;
    s.haul.scale.y=9-y;s.haul.position.set(s.x,(9+y)/2,s.z-.6);
  }
  // One Builder must actually pin both wheels. With two players,
  // two grounded feet work even if neither player has the Builder role.
  if(!B.bridgeOpen&&(B.pads.every(s=>s.latched)||B.pads.every(s=>s.held))){
    B.bridgeOpen=true;
    for(const s of B.pads){s.pad.show(false);s.action.remove();}
    api.sfx('bridge');
  }
  const bridge=B.bridge.mesh;
  if(B.lastBridgeT===B.bridgeT&&(!B.bridgeOpen||B.bridgeT===1))return;
  if(B.bridgeOpen&&B.bridgeT<1){
    B.bridgeT=Math.min(1,B.bridgeT+dt/.45);
    if(B.bridgeT===1){
      B.bridge.platform.on=true;api.sfx('winch');
      api.toast('Bridge down! Cross to the third landing.',2100);
    }
  }
  // Rotate about the far hinge, not the center. Only the level deck
  // supports a player. Its open position is the original solid volume.
  B.lastBridgeT=B.bridgeT;
  const t=B.bridgeT,a=Math.PI*.5*(1-t*t*(3-2*t));
  bridge.rotation.x=-a;
  bridge.position.set(0,7.85+2.3*Math.sin(a),3.7+2.3*Math.cos(a));
  for(const s of B.pads){
    const start=new api.THREE.Vector3(s.x,9,s.z-.6);
    const end=new api.THREE.Vector3(s.x<5?-1.88:1.88,7.85+4.5*Math.sin(a),3.7+4.5*Math.cos(a));
    s.lead.position.copy(start).lerp(end,.5);
    s.lead.scale.y=start.distanceTo(end);
    s.lead.quaternion.setFromUnitVectors(s.lead.up,end.sub(start).normalize());
  }
}
function babelGuide(api,ps){
  const b=BABEL;
  let text='';
  const waiting=b.landings.findIndex(z=>!z.done);
  const rider=b.lifts.find(l=>l.open&&ps.some(p=>babelRide(l,p)));
  const below=waiting>=0&&ps.map(babelReturnDock).find(Boolean);
  if(rider){
    if(rider.m.seg===1)text=rider.m.segT?'Lift going down':'Follow the arrows off the lift';
    else text='Riding to landing '+(b.lifts.indexOf(rider)+1);
  }
  else if(below&&below.m.seg===0&&!below.m.segT)text='Step on the teal lift';
  else if(below)text='Wait for the teal lift';
  else if(!b.bridgeOpen&&ps.some(p=>p.pos.y>5&&Math.hypot(p.pos.x-5,p.pos.z-14)<4.7)){
    const n=b.pads.filter(s=>s.held).length;
    if(ps.length>1)text='Stand on separate rings · '+n+'/2';
    else if(!ps.some(p=>p.role.strong)){
      const button=api.roleButton(ps[0]);
      text=button?button+' · Choose Builder':'Choose Builder';
    }
    else text=b.pads.some(s=>s.latched)?'Pin the other wheel':'Pin a wheel on each ring';
  }else if(b.bridgeOpen&&b.bridgeT<1)text='Bridge lowering';
  else if(waiting>=0&&ps.some(p=>p.pos.z<37&&p.pos.z>0)){
    const zone=b.landings[waiting];
    text=ps.some(p=>p.onGround&&Math.abs(p.pos.y-zone.y)<.65&&Math.hypot(p.pos.x-zone.x,p.pos.z-zone.z)<zone.r)?
      'Stay in the ring · '+10*Math.floor(zone.progress*10)+'%':'Follow the arrows to landing '+(waiting+1);
  }else if(waiting===-1&&!b.atGate)text='Follow the steps down';
  if(waiting===-1&&b.roads&&!b.atGate)text=b.roads.hint(ps);
  if(text!==b.hint){b.hint=text;api.refreshHUD();}
}

// Pair each landing with a matching number of gold studs on the return dock.
// Keep all dressing outside collision and batch the stationary timberwork.
function babelScaffoldArt(api,route){
  const T=api.THREE,g=new T.Group(),cube=new T.BoxGeometry(1,1,1);
  const wood=api.texMat(0x73462c,'wood'),cut=api.texMat(0xd5a37a,'brick');
  const ink=api.mat(0x814725),gold=api.mat(0xffdd85),chalk=api.mat(0xffedbf);
  function beam(parent,x,y,z,w,h,d,mat){
    const m=new T.Mesh(cube,mat);
    m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  for(let z=-3;z<25;z+=5){
    beam(g,-6.49,6.2,z,.35,12.4,1.12,cut);
    for(const y of [2.81,5.81,8.81,12.3])beam(g,-6.41,y,z,.51,.31,1.48,cut);
  }
  route.forEach(([x,z,y],i)=>{
    const bridge=i===7,deck=bridge?BABEL.bridge.mesh:g;
    if(!bridge){
      if(i>8)for(const dx of [-1.9,1.9])beam(g,x+dx,y/2,z,.24,y,.24,wood);
      if(y>1){
        for(const side of [-1,1]){
          beam(g,x+side*1.29,y-.89,z,.15,1.78,.16,wood).rotation.z=-side*.8;
          beam(g,x+side*1.9,y-.93,z,.31,.19,.31,ink);
        }
      }
      beam(g,x,y-.33,z,4.44,.2,.27,wood);
    }else{
      beam(deck,0,.175,2.15,4.5,.045,.16,chalk);
      for(const side of [-1,1]){
        beam(deck,side*2.14,.165,0,.17,.055,4.55,ink);
        for(const dz of [-1.98,0,1.98])beam(deck,side*2.14,.205,dz,.15,.05,.15,gold);
      }
    }
    if(BABEL.roads&&[9,13].includes(i))return;
    const [nx,nz]=route[i+1]||[0,-36],yaw=Math.atan2(nx-x,nz-z);
    const arrow=new T.Group();
    arrow.position.set(bridge?0:x,bridge ? .18 : y+.03,bridge ? -1.55 : z-1.55);
    arrow.rotation.y=yaw;
    for(const side of [-1,1]){
      beam(arrow,side*.29,0,0,.87,.04,.29,ink).rotation.y=side*.63;
      beam(arrow,side*.29,.026,0,.76,.035,.14,chalk).rotation.y=side*.63;
    }
    deck.add(arrow);
  });
  BABEL.lifts.forEach(({x,z,side,top},i)=>{
    for(let j=0;j<=i;j++){
      const dz=z+.54*(j-i/2);
      for(const y of [.82,top+.73]){
        beam(g,x+side*1.18,y,dz,.18,.29,.29,gold).rotation.x=Math.PI/4;
      }
    }
    beam(g,x+side*1.21,.82,z,.14,.53,2.42,ink);
  });
  for(const s of BABEL.pads){
    beam(g,s.x,8.95,s.z-.59,.42,.24,1.05,wood);
    beam(g,s.x,9.04,s.z-.59,.24,.18,.23,gold);
    beam(g,s.x,7.45,s.z-1,.2,2.97,.2,wood);
    for(let i=0;i<3;i++)beam(s.wheel,0,0,0,.069,.7,.07,gold).rotation.z=i*Math.PI/3;
    beam(s.wheel,0,0,.03,.17,.17,.16,ink);
    beam(s.weight,0,0,0,.65,.16,.65,ink);
    s.pin=beam(s.wheel,0,0,.16,.92,.14,.16,gold);
    s.pin.visible=false;
  }
  api.scenery(g);
}

// People cannot understand each other anymore. The symbols are a game
// aid, not a suggestion that Genesis records these particular journeys.
if(window.SQJourney&&!LEVEL.excursion){
  LEVEL.liveOpening=true;
  LEVEL.startMessage='Shinar · One language, one city. Jump along the drying bricks.';
  LEVEL.introStory=[{title:'One language',text:'And the whole earth was of one language, and of one speech.',ref:'Genesis 11:1'}];
  LEVEL.tasks[1].label='Match two family signs and leave the city';
  LEVEL.onPlay=api=>api.narrate('Everyone spoke the same language. On the plain of Shinar they baked bricks and used bitumen for mortar.','Genesis 11:1–3');
}
function babelRoads(api,route){
  const T=api.THREE,group=new T.Group(),road={count:0,docks:[],active:false,extra:0};
  const paint=[0x166677,0x953947],cream=0xffe7a0;
  const cube=new T.BoxGeometry(1,1,1);
  const box=(x,y,z,w,h,d,c)=>{
    const m=new T.Mesh(cube,api.mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;
  };
  function sign(x,y,z,kind,flat){
    const badge=new T.Group();
    const panel=new T.Mesh(new T.BoxGeometry(2.08,2.08,.1),api.mat(paint[kind]));badge.add(panel);
    const mark=new T.Mesh(kind?new T.RingGeometry(.48,.76,20):new T.BoxGeometry(1,1,.08),api.mat(cream));
    mark.rotation.z=Math.PI/4;mark.position.z=.08;badge.add(mark);
    badge.position.set(x,y,z);if(flat)badge.rotation.x=-Math.PI/2;
    return badge;
  }
  const turns=[10,14].map((i,k)=>{
    const [x,z,y]=route[i];
    const dock={x:0,z:z+4,y:y+1,done:false};road.docks.push(dock);
    // A missed turn is a recoverable landing. Both signs are real platforms.
    api.box({x:-x,z,w:4.6,d:4.6,y:y-.3,h:.3,color:0xd4b889,tex:'stone',house:false});
    for(const dx of [-1.9,1.9])box(-x+dx,y/2,z,.25,y,.25,0x704323);
    const flags=[sign(x,y+.095,z,k,true),sign(-x,y+.095,z,1-k,true),sign(-1.78,y+4.18,z+4,k,false)];
    const traveler=api.storyPerson(paint[k],cream,.95,{register:false});
    traveler.position.set(-1.45,y+1,z+4);api.add(traveler);
    flags.forEach(m=>{m.visible=false;api.add(m);});traveler.visible=false;
    const path=[[-1.45,y+1,z+4],...route.slice(i).map(([px,pz,py])=>[px+(k?1:-1),py,pz])];
    path.push([k?2:-2,0,-33]);
    // An optional second traveler speaks a different language. Either
    // sibling can signal from the other tile. A single player can do both.
    const friend=api.storyPerson(paint[1-k],cream,.82,{register:false,beard:false});
    friend.visible=false;api.add(friend);
    const marker=sign(1.78,y+3.9,z+4,1-k,false);
    marker.scale.setScalar(.58);marker.visible=false;api.add(marker);
    const cross=api.box({x:0,z,w:1.54,d:2.6,y:y-.27,h:.27,color:0xd69d48,tex:'wood',hidden:true,house:false});
    return {x,z,y,flags,traveler,dock,path,friend,marker,cross};
  });
  api.scenery(group);
  const families=[];
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const person=api.storyPerson(paint[side<0?0:1],i===1?0xcc9952:cream,i===1 ? .72 : 1,{register:false,beard:i===0});
    person.visible=false;api.add(person);families.push({person,side,i});
  }
  const reveal=k=>{
    const turn=turns[k];turn.dock.done=true;
    turn.flags.forEach(m=>m.visible=true);turn.traveler.visible=true;
    turn.friend.position.set(1.5,turn.y+1,turn.z+4);
    turn.marker.visible=turn.friend.visible=true;
    SQ.state.objectiveTimer=0;api.refreshHUD();
  };
  road.start=()=>{
    road.active=true;reveal(0);
    api.narrate('The LORD confused their language. They could no longer understand each other.','Genesis 11:6–7');
  };
  const down=ps=>ps.length&&ps.every(p=>p.pos.y<.7&&p.onGround);
  road.target=ps=>{
    const t=turns[road.count];if(!t)return null;
    if(down(ps))return [3.54,1,t.z+4];
    return [0,t.y+2,t.z+4];
  };
  road.hint=ps=>{
    const t=turns[road.count];
    if(!t)return 'Follow the families down to the open road.';
    const lift=BABEL.lifts[3+road.count];
    if(ps.some(p=>babelRide(lift,p)))return 'At the top, step left onto the landing.';
    if(down(ps))return 'Ride the teal lift beside the marked landing.';
    if(t.sent!==undefined)return road.count?'Cross to the red circle!':'Cross to the blue diamond!';
    return road.count?'Red circle · Both signs for a bonus':'Blue diamond · Both signs for a bonus';
  };
  road.update=(ps,dt)=>{
    if(!road.active)return;
    // Each guide follows the actual turns, then joins a family leaving town.
    for(const [i,turn] of turns.entries()){
      if(turn.sent!==undefined){
        turn.sent+=dt;
        const u=Math.min(1,turn.sent/.74);
        const a=turn.friend;
        a.position.set(1.5+(-turn.x-1.5)*u,turn.y+1-u+1.75*Math.sin(u*Math.PI),turn.z+4-4*u);
        a.rotation.y=u<1?Math.atan2(-turn.x-1.5,-4):Math.sign(turn.x)*1.5;
        api.posePerson(a,{dt,stride:u<1?.7:0,cheer:u===1});
        if(u===1&&!turn.across){
          turn.across=true;turn.cross.show(true);api.sfx('build');api.puff(0,turn.y,turn.z,cream,7);
        }
      }
      if(turn.departed===undefined)continue;
      turn.departed+=dt;
      const step=turn.departed/.63,j=Math.floor(step),u=step-j,actor=turn.traveler;
      const a=turn.path[j],b=turn.path[j+1];
      if(b){
        actor.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*.86,a[2]+(b[2]-a[2])*u);
        actor.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);
        api.posePerson(actor,{dt,stride:.81});
      }else{
        const side=i?1:-1,d=Math.min(1,(step-turn.path.length+1)/8);
        actor.position.set(side*(2+11*d),0,-33-4*d);
        actor.rotation.y=side*1.92;api.posePerson(actor,{dt,stride:d<1 ? .8 : 0});
      }
    }
    const t=turns[road.count];
    if(t){
      api.posePerson(t.traveler,{dt,expression:'listen',turn:Math.sign(t.x)*.42});
      const landed=ps.find(p=>p.onGround&&!p.carriedBy&&Math.abs(p.pos.y-t.y)<.23&&
        Math.abs(p.pos.x-t.x)<2.31&&Math.abs(p.pos.z-t.z)<2.31);
      if(t.sent===undefined){
        api.posePerson(t.friend,{dt,turn:-Math.sign(t.x)*.42,expression:'listen'});
        const signal=ps.find(p=>p.onGround&&!p.carriedBy&&Math.abs(p.pos.y-t.y)<.23&&
          Math.abs(p.pos.x+t.x)<2.31&&Math.abs(p.pos.z-t.z)<2.31);
        if(signal){
          t.marker.visible=false;t.flags[1].visible=false;t.sent=0;road.extra++;
          t.flags[2].scale.setScalar(.49);t.flags[2].position.x-=1.2;
          api.servant(signal,3);api.bell(4);api.puff(-t.x,t.y,t.z,cream,10);
          if(road.extra===2)api.teamDiscovery('both-signs','Friends across the gap');
          api.toast(road.extra===2?'Both helpers found a way!':'The other traveler is laying a plank!',1900);
          api.refreshHUD();
        }
      }
      if(!landed)return;
      t.marker.visible=false;
      if(t.sent===undefined)t.friend.visible=false;
      api.bell(road.count+1);api.puff(t.x,t.y+.3,t.z,cream,12);
      t.flags.forEach(m=>m.visible=false);t.departed=0;
      if(++road.count===1){
        reveal(1);
        api.narrate('The people stopped building the city.','Genesis 11:8');
      }else{
        road.depart=0;api.refreshHUD();
        api.narrate('The LORD scattered them over the earth. The city was called Babel.','Genesis 11:8–9');
      }
    }
    if(road.count===2){
      road.depart+=dt;
      for(const {person,side,i} of families){
        const u=Math.min(1,Math.max(0,road.depart-i*.42)/5.4);
        person.visible=true;
        person.position.set(side*(2.6+11*u+.38*i),0,-32-i*.9-4*Math.sin(u*1.5));
        person.rotation.y=side*1.95;api.posePerson(person,{dt,stride:u>0&&u<1 ? .78 : 0});
      }
    }
  };
  return road;
}
