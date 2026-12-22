/* Luke 5:1–11. The miraculous catch is told BEFORE the imagined harbor course.
 * Players secure landing ramps and cross small boats; their work never creates fish.
 * Main route: shore → low quay → two broad boats → far quay → shore meeting place.
 */
const NETS = { ramps: [], wheels: [], opened: 0, arrived: false, told: false };
const LEVEL = {
  id: '6-4',
  bibleConnection: {"passage": "Luke 5:1–11", "text": "Jesus gave the miraculous catch, then called Simon and his partners to follow Him. They left everything. Our harbor ramps and boats come after the narrated catch; solving them never produces the miracle."},
  world: 'World 6-4',
  teamPads: false, rim: false,
  title: 'Leave Your Nets',
  town: false, courseTheme: 'water', leafIcon: '🐟', leafColor: 0x65c7c1,
  spawn: [0, 66], bounds: { minX: -20, maxX: 20, minZ: -39, maxZ: 71 },
  startMessage: 'Our harbor course comes after Jesus gave the catch. Cross the workyard and lower the net rack.',
  intro: [{ text: 'Fear not; from henceforth thou shalt catch men.', ref: 'Luke 5:10' }],
  introStory: [
    { art: '🐟', title: 'At the word of Jesus', text: 'Simon and his partners caught nothing all night. Jesus told Simon to let down the nets. He obeyed, and Jesus gave so many fish that the nets broke and both boats began to sink. Peter confessed that he was a sinful man. Jesus called him to follow Him (Luke 5:1–11).' },
    { art: '🪢', title: 'Just for our game', text: "Jesus gave the catch. Our ramps, boat crossings and harbor puzzles are imagined helping jobs afterward. We do not make the fish appear." }
  ],
  tasks: [
    { id: 'ramps', icon: '🪢', label: 'Secure both harbor ramps', total: 2 },
    { id: 'shore', icon: '👣', label: 'Reach the meeting place on shore', total: 1, lockedUntil: 'ramps' },
    { id:'follow',icon:'👣',label:'Leave the nets and follow Jesus',total:1,lockedUntil:'shore' }
  ],
  memoryVerse: { text: 'And when they had brought their ships to land, they forsook all, and followed him.', ref: 'Luke 5:11' },
  ending: { verse: { text: 'Fear not; from henceforth thou shalt catch men.', ref: 'Luke 5:10' }, message: 'Jesus called sinful people to follow Him. Simon, James and John left everything and followed.' },
  quiz: [
    { q: 'Who provided the great catch of fish?', ref: 'Luke 5:4–7', options: ['Jesus, when Simon obeyed His word', 'Our harbor puzzle', 'A lucky new net'], answer: 0, explain: 'Jesus provided the catch at His word; our imagined harbor work did not create it.' },
    { q: 'What did Peter confess to Jesus?', ref: 'Luke 5:8', options: ['That he deserved more fish', 'That he was a sinful man', 'That he had never done wrong'], answer: 1, explain: 'Peter confessed his sin. Jesus called him by grace, not because he was sinless.' },
    { q: 'What did the fishermen do when they reached land?', ref: 'Luke 5:11', options: ['Built a larger shop', 'Forgot what happened', 'Left everything and followed Jesus'], answer: 2, explain: 'They forsook all and followed Jesus; the catch was not their greatest treasure.' }
  ],
  music: { bpm: 96, notes: [65,69,72,0,74,72,69,67,65,0,69,72,77,74,72,0], bass: [41,41,46,46,48,48,41,41] },
  terrain(x,z) { return z < 16 && z > -9 ? -2.3 : 0; },
  groundColor(x,z,h) { return h < -1 ? 0x929b95 : Math.abs(x)<8 ? 0xd9caa4 : 0x9fb17e; },
  build(api) {
    const T=api.THREE;
    // A dry harbor workyard after the narrated catch. Our net rack is a game invention.
    NETS.entry={done:false,open:false,route:[]};
    [[0,61,.65],[-3,57,.65],[0,53,.65]].forEach(([x,z,h])=>{api.box({x,z,w:5,d:5.4,h,tex:'wood',color:0xa27748,house:false});NETS.entry.route.push([x,h,z]);});
    const rack=api.box({x:0,z:48,w:9,d:.35,h:2.6,tex:'weave',color:0x9b8a63,house:false});NETS.entry.rack=rack;
    // Open rope lattice on a timber frame; the visible net matches the blocking rack.
    rack.mesh.material=rack.mesh.material.clone();rack.mesh.material.visible=false;rack.mesh.castShadow=false;
    [[0,-1.24,8.9,.12],[0,1.24,8.9,.12],[-4.4,0,.12,2.6],[4.4,0,.12,2.6]].forEach(([x,y,w,h])=>{const rail=new T.Mesh(new T.BoxGeometry(w,h,.2),api.texMat(0x765338,'wood'));rail.position.set(x,y,0);rail.castShadow=true;rack.mesh.add(rail);});
    const netPoints=[];for(let x=-4;x<=4.01;x+=.4)netPoints.push(new T.Vector3(x,-1.2,0),new T.Vector3(x,1.2,0));for(let y=-.8;y<1;y+=.4)netPoints.push(new T.Vector3(-4.3,y,0),new T.Vector3(4.3,y,0));
    const dryingNet=new T.LineSegments(new T.BufferGeometry().setFromPoints(netPoints),new T.LineBasicMaterial({color:0xb8a67b}));rack.mesh.add(dryingNet);

    [-11,11].forEach(x=>api.box({x,z:48,w:13,d:.5,h:2.8,tex:'wood',color:0x93714a,house:false}));
    const wheel=new T.Mesh(new T.TorusGeometry(.5,.09,8,16),api.texMat(0xa78349,'bronze'));wheel.position.set(0,1.3,50.5);api.add(wheel);NETS.entry.wheel=wheel;
    NETS.entry.release=api.zone({x:0,z:50.5,r:2.2,time:1.2,action:'Lower the net rack',working:'Lowering the rack',onDone(){NETS.entry.open=true;rack.mesh.rotation.x=-Math.PI/2;rack.mesh.position.y=.175;
        Object.assign(rack.platform,{minZ:46.7,maxZ:49.3,bottom:0,top:.35});wheel.rotation.z+=Math.PI;api.sfx('winch');}});
    [[-6,62],[6,57],[-6,52]].forEach(([x,z])=>{const coil=new T.Mesh(new T.TorusGeometry(.5,.1,6,14),api.texMat(0xb9a781,'weave'));coil.rotation.x=Math.PI/2;coil.position.set(x,.15,z);api.add(coil);});
    api.discovery({id:'harbor-workyard',name:'The net-drying yard',x:6,z:57,r:1.8});
    api.leaves([[0,64],[0,61,1.65],[-3,57,2.3],[0,53,1.65],[6,57],[0,44]]);
    api.camZone({minX:-10,maxX:10,minZ:40,maxZ:70,yaw:.28,height:10,back:15,focus:[0,1,50],pull:.2});

    const water=new T.Mesh(new T.PlaneGeometry(140,25),new T.MeshPhongMaterial({color:0x3996b1,transparent:true,opacity:.8,shininess:35}));
    water.rotation.x=-Math.PI/2; water.position.set(0,-.65,3.5); api.add(water);
    api.hazard({x:0,z:3.5,w:42,d:25},{maxY:-.85,msg:'Splash! The wide boat decks and pale quay edges show the crossing.'});
    // Dry quays and roomy decks, not another storm-survival level.
    api.box({x:0,z:15,w:11,d:8,h:.45,y:-.15,color:0xc8bea3,tex:'stone',house:false});
    api.box({x:0,z:-8,w:11,d:8,h:.45,y:-.15,color:0xc8bea3,tex:'stone',house:false});
    NETS.boats=[api.mover({w:5.4,d:5.4,h:.45,color:0x96683f,path:t=>[-1.2,.05+Math.sin(t*.7)*.08-(NETS.live?NETS.loaded*.24:0),7.5],speed:1}),
      api.mover({w:5.4,d:5.4,h:.45,color:0x96683f,path:t=>[NETS.live?-10.8+12*NETS.along:1.2,.05+Math.sin(t*.7+.7)*.08-(NETS.live?NETS.loaded*.24:0),.6],speed:1})];
    NETS.boats.forEach((b,i)=>{
      const hull=new T.Mesh(new T.SphereGeometry(1,14,9),api.texMat(0x795237,'wood'));hull.scale.set(2.85,.7,3.25);hull.position.y=-.35;b.mesh.add(hull);
      const net=new T.Mesh(new T.TorusGeometry(.55,.12,7,14),api.texMat(0xbda174,'weave'));net.rotation.x=Math.PI/2;net.position.set(-1.2,.3,1.2);b.mesh.add(net);
      const mast=new T.Mesh(new T.CylinderGeometry(.09,.13,4.2,8),api.texMat(0x705137,'wood')); mast.position.set(i?-1.8:1.8,2.25,-1.6); b.mesh.add(mast);
      // Side trim leaves the forward jump path open.
      [-2.5,2.5].forEach(x=>{const trim=new T.Mesh(new T.BoxGeometry(.13,.22,4.8),api.texMat(0xe0b97c,'wood'));trim.position.set(x,.33,0);b.mesh.add(trim);});
    });
    // First and last gaps have a visual ramp, opened by one Builder or two helpers.
    [[0,10.4,-5,20],[0,-3.3,5,-10]].forEach(([x,z,cx,cz],i)=>{
      const ramp=api.box({x,z,w:3.6,d:3.4,h:.22,y:.15,hidden:true,color:0xc79658,tex:'wood',house:false}); NETS.ramps.push(ramp);
      const wheel=new T.Mesh(new T.TorusGeometry(.5,.09,8,16),api.texMat(0xa78349,'bronze'));wheel.position.set(cx,1.1,cz);api.add(wheel);NETS.wheels.push(wheel);
      const post=new T.Mesh(new T.BoxGeometry(.25,1.4,.3),api.texMat(0x705137,'wood'));post.position.set(cx,.7,cz-.2);api.add(post);
      api.interact({x:cx,z:cz,r:2.3,label:'Secure landing ramp',can:p=>(NETS.live||p.role.strong||api.near(cx,cz,2.8).length>=2)?true:'The Builder locks the ramp alone, or two teammates brace it together.',
        use(p){this.remove();ramp.show(true);wheel.rotation.z+=Math.PI;NETS.opened++;api.task('ramps');api.sfx('rope');api.near(cx,cz,2.8).forEach(q=>{q.workT=.5;api.servant(q,3);});}});
    });
    if(NETS.live){
      netsHaul(api);
      for(const [i,boat] of NETS.boats.entries()){
        const marker=new T.Mesh(new T.RingGeometry(.8,1,24),api.mat(0xffd15a));
        marker.rotation.x=-Math.PI/2;marker.position.y=.275;boat.mesh.add(marker);
        marker.visible=false;NETS.signals.push(marker);
        api.interact({x:i?1.2:-1.2,z:boat.pos.z,y:.3,vRange:1,r:2.5,priority:26,
          label:i?'Draw in the last of the net':'Signal James and John',
          available:p=>NETS.ramps[0].platform.on&&NETS.helped===i&&p.onGround&&(!i||NETS.ends.every(e=>e.tied)),
          use(){
            this.remove();marker.visible=false;NETS.helped++;api.task('crew');
            if(!i){
              api.ramHorn(1,true);
              api.narrate('The nets were breaking! Simon and the others signaled their partners in the other boat for help.','Luke 5:6–7');
            }else{
              api.narrate('Both boats began to sink. At Jesus’ knees Simon said he was a sinful man. Jesus told him not to fear. He would catch people now.','Luke 5:7–10');
              api.checkpoint({x:0,z:14,label:'Harbor'});
            }
          }});
      }
      for(const [x,z,h] of [[3,-36,1],[5,-39,2],[4,-42,2.5],[2,-45,1.5]]){
        api.rockBox({x,z,w:3,d:3,y:0,h,color:0xc69565});
        api.leaves([[x,z,h]]);
      }
    }
    // Luke 5:6–11. In story play the fish are already in the net.
    // Pulling in the two ropes only moves that catch into the boats.
    NETS.boats.forEach((boat,i)=>{
      const catchGroup=new T.Group();
      for(let j=0;j<5;j++){
        const fish=SQ.riverFish(j%2?0xa0d4eb:0x84abc5,.56);
        fish.position.set((j%2-.5)*.55,.1+Math.floor(j/2)*.09,(j-2)*.28);fish.rotation.y=j*1.25;
        catchGroup.add(fish);
      }
      catchGroup.position.set(i?1.76:-1.76,.34,-.42);boat.mesh.add(catchGroup);
      if(NETS.live){catchGroup.visible=false;NETS.catch.push(catchGroup);}
    });
    const teacher=NETS.jesus=api.storyPerson(0xf6edcf,0xc5684a,1.18,{witness:'Jesus',beard:true,register:false});
    teacher.position.set(0,0,-28.8);api.add(teacher);
    NETS.net=new T.Group();
    for(let i=0;i<4;i++){
      const coil=new T.Mesh(new T.TorusGeometry(.68-i*.08,.064,6,20),api.texMat(0xad783f,'weave'));
      coil.rotation.x=Math.PI/2;coil.position.y=i*.077;NETS.net.add(coil);
    }
    NETS.net.position.set(-2.2,.12,-26);api.add(NETS.net);
    api.camZone({minX:-7,maxX:7,minZ:-32,maxZ:-22,yaw:-.42,height:4.7,back:7.2,focus:[0,0,-28],pull:.22});
    NETS.call=0;
    api.interact({x:-2.2,z:-26,r:2.65,label:'Simon · Leave the nets behind',
      available:()=>NETS.arrived&&!NETS.call,
      use(){NETS.call=1;api.sfx('rope');api.toast('Jesus told Simon not to be afraid. From now on he would catch people.',4500);}});
    [[-13,33],[13,-20],[-12,-32]].forEach(([x,z])=>api.box({x,z,w:5,d:5,h:3.2,color:0xd1b993,house:true}));
    api.armor('sandals',0,36);api.armor('helmet',-4,-15);
    // A shoreline net secret, a high boathouse ledge, and an ordinary side-pier walk.
    api.box({x:8,z:6,w:4,d:4,h:.3,y:.05,color:0xb78a53,tex:'wood',house:false});
    api.fragment({x:13,z:5,y:-.2,net:true});
    api.box({x:12,z:29,w:3,d:3,h:4.6,color:0xc4af88,house:true});
    api.box({x:9.5,z:31.5,w:2,d:2,h:1.6,color:0x96704b,house:false});api.fragment({x:12,z:29,y:5.8});
    api.box({x:-12,z:-15,w:5,d:3,h:.5,color:0xb78a53,house:false});api.fragment({x:-12,z:-15,y:1.7});
    api.course([{x:-16,z:36,top:1,kind:'block'},{x:-14,z:33.4,top:1.8,kind:'float'},{x:-16,z:30.8,top:2.6,kind:'crumble'},
      {x:-14,z:28.2,top:3.4,kind:'float'},{x:-16,z:25.6,top:4.2,kind:'float'}]);
    api.trail([[0,40],[0,27],[-5,20],[0,15],[-1.2,7.5],[1.2,.6],[0,-8],[5,-10],[0,-20],[0,-29]],2.7);
    api.camZone({minX:-8,maxX:8,minZ:-12,maxZ:23,yaw:.22,height:10,back:14,focus:[0,0,1],pull:.23});
    api.camZone({minX:7,maxX:16,minZ:26,maxZ:35,yaw:-.3,height:8,back:12,focus:[12,4,29],pull:.3});
    api.camZone({minX:-17,maxX:-10,minZ:23,maxZ:39,yaw:.15,height:9,back:13,focus:[-15,3,29],pull:.25});
  },
  onPlay(api){
    NETS.cast=api.storyCast([{name:'Simon Peter',robe:0x37678c,scarf:0xe4d8b7},
      {name:'James',robe:0x8f4c3d,scarf:0xf1db9b},{name:'John',robe:0x306453,scarf:0xf3dfbf}],{
      allowSwap:true,
      companion(i,lead){
        if(!NETS.arrived){
          if(!NETS.live||NETS.helped===2||i<1)return null;
          const b=NETS.boats[1].pos;
          return [b.x+(i===1?-1.65:1.48),b.z-1.85];
        }
        return [(i===1?-1:1)*2.8,NETS.call?Math.max(NETS.live?-47:-32,NETS.jesus.position.z+2):-28.5];
      },
      pose(i){return !i&&NETS.arrived&&!NETS.call?{headPitch:.55,expression:'worry'}:{};}
    });
  },
  update(api,dt) {
    const n=NETS;
    if(n.entry&&!n.entry.done&&api.players().some(p=>p.pos.z<44)){n.entry.done=true;api.checkpoint({x:0,z:42,label:'Harbor shore'});}
    if(n.live){
      n.haul(dt);
      n.signals.forEach((mark,i)=>mark.visible=n.ramps[0].platform.on&&n.helped===i&&(!i||n.ends.every(e=>e.tied)));
    }
    if(!n.arrived&&(!n.live||n.helped===2)&&api.taskDone('ramps')&&api.near(0,-27,4).length){
      n.arrived=true;api.task('shore');
      api.toast(n.live?'Simon, leave your net here and follow Jesus.':'Simon fell at Jesus’ knees. He knew he was a sinful man.',3600);
    }
    if(!n.arrived)return;
    const m=n.jesus;
    if(n.call===1){
      const end=n.live?-49:-34;
      m.position.z=Math.max(end,m.position.z-dt*(n.live?3.6:2.5));m.rotation.y=Math.PI;
      if(n.live)m.position.x=-2*Math.sin(Math.PI*Math.min(1,(-m.position.z-28.8)/20.2));
      if(m.position.z<=end&&api.near(0,end+1,2.9).length){
        n.call=2;api.task('follow');api.bell(2);
        api.toast('Simon, James and John left everything and followed Jesus. Luke 5:11',4200);
      }
    }
    if(n.call===2)m.rotation.y=0;
    api.posePerson(m,{dt,stride:n.call===1&&m.position.z>(n.live?-49:-34)?1:0,talking:!n.call});
  },
  playHint(){
    if(NETS.live&&NETS.helped===1){
      const end=NETS.ends.find(e=>!e.tied);
      if(end)return end.i?'Jump across. Catch the rope on the right!':'Go left on Simon’s boat. Catch the rope!';
    }
    if(NETS.live&&NETS.ramps[0].platform.on&&NETS.helped<2)return NETS.helped?'Jump to the second boat. Use Action to help.':'On the first boat, use Action to signal the others.';
    if(NETS.arrived&&!NETS.call)return 'Leave the coiled nets on shore.';if(NETS.call===1)return 'Follow Jesus up the shore.';},
  objective(api) {
    if(NETS.entry&&!NETS.entry.done)return NETS.entry.open?[0,1,42]:[0,1,50.5];
    if(!NETS.ramps[0].platform.on)return [-5,1,20];
    if(NETS.live&&NETS.helped<2){
      const end=NETS.helped===1&&NETS.ends.find(e=>!e.tied);
      if(end)return [end.x,1.48,end.z];
      const m=NETS.boats[NETS.helped].pos;return [m.x,1.5,m.z];
    }
    const lead=api.activePlayers()[0];
    if(!NETS.ramps[1].platform.on)return lead&&lead.pos.z>14?[0,1,14]:lead&&lead.pos.z>4?[-1.2,1,7.5]:lead&&lead.pos.z>-4?[1.2,1,.6]:[5,1,-10];
    if(NETS.call)return [0,1,NETS.live?-48:-33];
    return NETS.arrived?[-2.2,1,-26]:[0,1,-27];
  },
  finale:{message:'Follow Jesus up the shore.',beacon:[0,1,-33],inZone:p=>Math.hypot(p.pos.x,p.pos.z+33)<5,
    onUpdate(api,t){if(t>.4&&!NETS.told){NETS.told=true;api.story([
      ...(api.shownRef('Luke 5:11')?[]:[{art:'👣',title:'They followed Him',text:'And when they had brought their ships to land, they forsook all, and followed him.',ref:'Luke 5:11'}]),
      {art:'✝️',title:'Called by grace',text:'Peter knew he was sinful. Jesus still called him. Following Jesus is a response to His grace, not a prize earned by fish, teamwork or points.'}
    ],()=>{NETS.end=api.time;});}return NETS.end!==undefined&&api.time-NETS.end>1.5;}}
};


if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  Object.assign(NETS,{live:true,helped:0,signals:[],along:0,loaded:0,catch:[]});
  LEVEL.introStory=[
    {art:'🌊',title:'All night for nothing',text:'Jesus taught the crowd from Simon’s boat. Then He told Simon to go into deep water and let down the nets. They had fished all night without catching a thing.',retelling:'Luke 5:1–5'},
    {art:'🐟',title:'At the word of Jesus',text:'Simon obeyed. Jesus gave them so many fish that the nets began to break! Get aboard and signal the other boat. Our harbor course is for the game.',retelling:'Luke 5:5–7'}
  ];
  LEVEL.bibleConnection.text='Jesus gave the catch. When the nets began to break, Simon and his crew signaled their partners. The ramps and rope course are for our game.';
  LEVEL.bounds.minZ=-62;
  LEVEL.tasks.splice(1,0,{id:'crew',label:'Signal the crew and draw in the net',icon:'🛶',total:2},
    {id:'ends',label:'Catch both ropes on the decks',icon:'🪢',total:2,lockedUntil:'ramps'});
  LEVEL.startMessage='Lower the rack. Use the first wheel. Relive how the fishing partners helped each other.';
  Object.assign(LEVEL.finale,{beacon:[0,2,-55],inZone:p=>Math.hypot(p.pos.x,p.pos.z+55)<5});
}


// The second boat is really out on the lake until Simon's crew signals.
// Both ropes latch independently, so siblings can split up or one child
// can cross alone. A miss leaves the boat and the first rope in place.
function netsHaul(api){
  const n=NETS,T=api.THREE;
  const net=n.fullNet=new T.Group();api.add(net);
  net.position.set(-4.81,-.12,5.05);
  const mesh=new T.Mesh(new T.SphereGeometry(1,12,7),new T.MeshBasicMaterial({wireframe:true,color:0xe5c689}));
  mesh.scale.set(1.18,.65,1.62);net.add(mesh);
  for(let k=0;k<10;k++){
    const fish=SQ.riverFish(k%2?0x84bfe0:0xabcbdc,.77);
    fish.position.set((k%3-1)*.55,.11+Math.sin(k*2)*.13,(k-4.5)*.23);
    fish.rotation.y=k*1.62;net.add(fish);
  }
  const wood=api.texMat(0xefbe7d,'weave');
  n.ends=[[-2.6,6.45],[2.6,1.65]].map(([x,z],i)=>{
    const hold=new T.Group();hold.position.set(x,.57,z);api.add(hold);
    const glow=new T.Mesh(new T.TorusGeometry(.64,.06,6,24),new T.MeshBasicMaterial({color:0xffe87c}));
    glow.rotation.x=-Math.PI/2;hold.add(glow);
    const loops=new T.Mesh(new T.TorusGeometry(.54,.125,7,20),wood);
    loops.rotation.x=-Math.PI/2;hold.add(loops);
    const marker=new T.Mesh(new T.OctahedronGeometry(.28),new T.MeshBasicMaterial({color:0xffdf57}));
    marker.position.y=1;marker.scale.y=1.32;hold.add(marker);hold.visible=false;
    return {x,z,i,marker,hold,tied:false};
  });
  n.haul=dt=>{
    if(!n.helped){
      if(n.ramps[0].platform.on&&!n.signalHint&&api.near(-1.2,7.5,2.4).length){
        n.signalHint=true;api.toast('The net is tearing! Signal the other boat.',2400);
      }
      net.position.y=-.12+.13*Math.sin(api.time*3);
    }
    if(n.helped===1){
      n.along=Math.min(1,n.along+dt*.52);
      for(const a of n.ends){
        a.hold.visible=!a.tied&&(!a.i||n.along===1);
        if(!a.hold.visible)continue;
        a.marker.position.y=.96+.16*Math.cos(4*api.time);
        const p=api.near(a.x,a.z,1.08).find(p=>p.onGround&&p.standingOn===n.boats[a.i].platform);
        if(!p)continue;
        a.tied=true;a.hold.visible=false;api.bell(a.i+3);api.puff(a.x,1,a.z,0xffdc76,7);
        api.task('ends');
        if(n.ends.every(e=>e.tied))api.toast('Both ends are safe! Use Action on the second boat.',2300);
        else api.toast(a.i?'Take the left rope on Simon’s boat.':'Jump to the right rope on the other boat.',2400);
      }
    }
    if(n.helped===2&&n.loaded<1){
      n.loaded=Math.min(1,n.loaded+dt*1.5);
      net.position.x=-4.81+4.15*n.loaded;
      net.position.y=.92*Math.sin(n.loaded*Math.PI)+.3;
      net.scale.setScalar(1-n.loaded);net.visible=n.loaded<1;
      for(const c of n.catch){c.visible=true;c.scale.setScalar(n.loaded);}
    }
    if(!n.arrived&&n.helped<2){
      const a=n.boats[0].pos;
      n.jesus.position.set(a.x+1.72,a.y+.45,a.z+1.33);
      n.jesus.rotation.y=-2.15;
    }else if(!n.arrived&&n.helped===2){
      if(api.activePlayers().some(p=>p.pos.z< -4)){
        n.jesus.position.set(0,0,-28.8);n.jesus.rotation.y=0;
      }
    }
  };
}
