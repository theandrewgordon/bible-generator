/* Exodus 3–4. Climbing is the play; the small flock walks by itself.
 * God is already calling Moses in the story. Nothing is collected or switched to light the bush.
 */
const BUSH = { landings:[], flock:[], bridges:[], bridgeOpen:false, listening:false, told:false };
const LEVEL = {
  id: '3-2',
  bibleConnection: {"passage": "Exodus 2:11–15; 3–4", "text": "Moses killed an Egyptian and fled. Later God spoke from a bush that burned without burning up, and sent him to lead Israel out. Our ridge climb is imagined."},
  world: 'World 3-2',
  teamPads: false, rim: false,
  title: 'The Burning Bush',
  leafIcon:'🌿',leafColor:0xbdd594,courseTheme:'sand',
  spawn:[0,42],bounds:{minX:-21,maxX:21,minZ:-38,maxZ:46},
  approach: ['stones', 'ledge', 'crumbles'],   // the way in (engine): a stretch before the level's own start
  startMessage:'Our climbing route is imagined. Follow the pale ridge ledges to three markers, then stop below the burning bush.',
  intro:[{text:'Certainly I will be with thee;',ref:'Exodus 3:12'}],
  introStory:[
    {art:'🔥',title:'God calls Moses',text:'Moses had killed an Egyptian and fled to Midian (Exodus 2:11–15). Years later he was keeping Jethro\'s flock near Horeb. The angel of the LORD appeared in a bush that burned but was not consumed. God called Moses and told him to remove his shoes: this was holy ground. God had heard His people suffering in Egypt (Exodus 3:1–7).'},
    {art:'⛰️',title:'Just for our game',text:"Our ridge climb and bridge are imagined. Climb to the three markers while the flock walks below. God calls Moses; our puzzles do not make Him speak."}
  ],
  tasks:[{id:'ridge',icon:'⛰️',label:'Climb the three ridge landings',total:3},{id:'listen',icon:'👂',label:'Stop at the overlook below the bush',total:1,lockedUntil:'ridge'}],
  memoryVerse:{text:'And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you.',ref:'Exodus 3:14'},
  ending:{verse:{text:'Certainly I will be with thee;',ref:'Exodus 3:12'},message:'The holy LORD saw His people\'s suffering and sent Moses. Moses\' weakness did not make God weak.'},
  quiz:[
    {q:'What was unusual about the burning bush?',ref:'Exodus 3:2',options:['It was not consumed by the fire','A puzzle lit it','It was made of gold'],answer:0, explain: 'The bush burned but was not consumed. God was already acting before our imagined climb.'},
    {q:'Why did God tell Moses to take off his shoes?',ref:'Exodus 3:5',options:['To jump higher','The ground was holy','To earn a reward'],answer:1, explain: 'God is holy; Moses was to remove his shoes, not earn a reward for crossing closer.'},
    {q:'What name did God give Moses to tell Israel?',ref:'Exodus 3:14',options:['The great builder','The king of Egypt','I AM'],answer:2, explain: 'God named Himself I AM and sent Moses to Israel. His presence, not Moses\' strength, was the promise.'}
  ],
  music:{bpm:84,notes:[57,0,60,62,64,0,62,60,57,0,55,57,60,62,57,0],bass:[45,45,41,41,43,43,45,45]},
  terrain(x,z){return Math.min(6,Math.max(0,(-10-z)*.75));},
  groundColor(x,z,h){return h>4?0xb3a58e:Math.abs(x)<7?0xd9bd8d:0xc3a16f;},
  build(api){
    const T=api.THREE;
    const route=[[0,34,1],[-3,30,2],[-4,26,3],[0,22,4],[4,18,5],[4,14,6],[0,10,6],[-3,6,6],[0,2,6],[0,-2,6],[0,-6,6],[0,-10,6]];
    BUSH.live=!!window.SQJourney&&!LEVEL.excursion;
    BUSH.steps=BUSH.live?route.map(([x,z,top],i)=>api.rockBox({
      x,z,w:i%3===1?3.85:4.6,d:4.05,h:top+.25,y:-.25,color:i%2?0xbf9268:0xb5845d
    })):route.map(([x,z,top])=>api.box({x,z,w:4.6,d:4.6,h:.4,y:top-.4,color:0xb5a58a,tex:'stone',house:false}));
    route.forEach(([x,z,top])=>{const edge=new T.Mesh(new T.BoxGeometry(3.8,.045,.16),api.mat(0xf1dfb7));edge.position.set(x,top+.025,z+(BUSH.live?1.91:2.1));api.add(edge);});
    [[-4,26,3],[4,14,6],[0,-6,6]].forEach(([x,z,y])=>BUSH.landings.push(api.zone({x,z,y,vRange:.65,r:1.4,time:BUSH.live?.08:.6,color:0xd9cf9f,onDone(){
      api.task('ridge');
      if(BUSH.live&&z===14)api.narrate('Moses led Jethro’s flock beyond the wilderness to Horeb, the mountain of God.','Exodus 3:1');
      if(BUSH.live&&z===-6)api.narrate('The angel of the LORD appeared in a flame. The bush burned but was not consumed. Moses turned aside to see.','Exodus 3:2–3');
    }})));
    // No follower API: these sheep are scenery, not another collection/escort task.
    for(let i=0;i<5;i++){const mesh=api.animalMesh('sheep');api.add(mesh);BUSH.flock.push({mesh,phase:i*1.4});}
    const bush=new T.Group();bush.position.set(-7,6,-27);
    // Living leaves stay visible between the flames from every approach.
    const stem=new T.CylinderGeometry(.045,.125,1,6),leaves=new T.SphereGeometry(1,9,6);
    const greens=[api.mat(0x4b712a),api.mat(0x779332)],wood=api.mat(0x734526);
    for(let i=0;i<10;i++){
      const a=i*2.4,r=.57+.18*(i%5),h=1.92-.57*r+.16*Math.sin(i*3);
      const tip=new T.Vector3(Math.cos(a)*r,h,Math.sin(a)*r);
      const limb=new T.Mesh(stem,wood);limb.position.copy(tip).multiplyScalar(.5);
      limb.scale.y=tip.length();limb.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip.clone().normalize());
      bush.add(limb);
      for(const d of [-1,1]){
        const sprig=new T.Mesh(leaves,greens[d>0?1:0]);
        sprig.position.copy(tip);sprig.position.y+=d*.19;
        sprig.scale.set(.46,.33,.45);sprig.rotation.z=d*.55;bush.add(sprig);
      }
    }
    api.scenery(bush);
    const shape=new T.LatheGeometry([[0,0],[.26,.18],[.32,.49],[.2,.85],[.09,1.26],[0,1.64]].map(([r,y])=>new T.Vector2(r,y)),9);
    const vertices=shape.attributes.position;
    const colors=[];
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i),t=y/1.64;
      vertices.setX(i,vertices.getX(i)*1.3+.22*Math.sin(t*6)-.22*t);
      const color=new T.Color(0xfff8ac).lerp(new T.Color(0xff5108),t**2);
      colors.push(color.r,color.g,color.b);
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    shape.computeVertexNormals();
    const gold=new T.MeshBasicMaterial({vertexColors:true,color:0xffffff}),amber=new T.MeshBasicMaterial({vertexColors:true,color:0xffba55});
    BUSH.flames=[];
    for(let i=0;i<10;i++){
      const a=i*2.4,r=.56+.18*(i%5);
      const f=new T.Mesh(shape,i%2?gold:amber);
      f.position.set(Math.cos(a)*r,1.02,Math.sin(a)*r);f.rotation.y=a;
      f.userData.height=1.98-.59*r+.29*Math.sin(i);
      bush.add(f);BUSH.flames.push(f);
    }
    bush.userData.sqHalo={color:0xffa34a,scale:5.8,offsetY:1.8,opacity:.44};
    [[-15,-34,1.6],[12,-34,1.5],[16,-30,1.1]].forEach(([x,z,scale])=>api.rock(x,z,scale));
    const glow=new T.PointLight(0xffbc61,1,9,2);glow.position.set(-7,8,-27);api.add(glow);BUSH.glow=glow;
    if(BUSH.live){
      BUSH.road=horebRoad(api);
      // A turn in the path, before the call. Stay outside the bush.
      const trace=[[-3.7,-13.4,6.62],[-5.6,-16.9,7.42],[-3.2,-20.22,6.86]];
      for(const [x,z,y] of trace){
        const ground=api.terrain(x,z)-.14;
        api.rockBox({x,z,y:ground,h:y-ground,w:3.02,d:2.96,color:0xac7152});
      }
      api.leaves(trace.map(([x,z,y])=>[x,z,y+1]));
      BUSH.turn=api.camZone({minX:-7,maxX:2,minZ:-26,maxZ:-13,focus:[-5.4,7.85,-25.2],pull:.68,height:5.2,back:9.5,yaw:.16});
      // One Moses. The normal party keeps its abilities for the optional trails.
      const ring=BUSH.overlook=new T.Mesh(new T.RingGeometry(1.55,1.72,40),api.mat(0xffd264));
      ring.position.set(0,6.04,-24);ring.rotation.x=-Math.PI/2;ring.visible=false;api.add(ring);
      api.interact({x:0,y:6,z:-24,r:3,vRange:1.4,priority:24,
        available:()=>BUSH.called&&!BUSH.listening,
        label:'Moses · Answer “Here I am”',
        use(p){
          if(!BUSH.called||BUSH.listening)return;
          BUSH.lead=p;BUSH.cast.tick(0);BUSH.listening=true;
          ring.visible=false;BUSH.road.begin();
        }});
    }else{
      const moses=api.person(0x77664c,0xd7c4a0,1,{age:'elder',beard:true,cane:true});moses.position.set(-3.2,6,-25);api.add(moses);
    }
    // The branch footbridge is optional and opens away from the holy-ground scene.
    [9,12].forEach(x=>BUSH.bridges.push(api.box({x,z:14,w:3.4,d:3,h:.25,y:5.75,hidden:true,color:0xb49160,tex:'wood',house:false})));
    api.box({x:15,z:14,w:3,d:3,h:.4,y:5.6,color:0xb5a58a,house:false});api.fragment({x:15,z:14,y:7.2});
    api.interact({x:4,z:17.2,y:5,r:2,vRange:1.4,label:'Brace the ridge footbridge',can:p=>(p.role.strong||api.near(4,17.2,2.5).filter(q=>Math.abs(q.pos.y-5)<1.2).length>=2)?true:'The Builder can secure the bridge, or two teammates can brace it.',use(){this.remove();BUSH.bridgeOpen=true;BUSH.bridges.forEach(b=>b.show(true));api.sfx('bridge');}});
    api.box({x:11,z:33,w:4,d:4,h:1,color:0xb5a58a,house:false});api.fragment({x:11,z:33,y:2.2});
    api.box({x:-6,z:2,w:3,d:3,h:9,color:0xb5a58a,house:false});api.fragment({x:-6,z:2,y:10.2});
    api.armor('helmet',0,38);
    // A spring launches onto a high ridge, followed by a short turning ledge traverse.
    api.course([{x:-16,z:39,top:.45,kind:'spring'},{x:-13.5,z:36.5,top:4.4,kind:'float'},{x:-16,z:34,top:5.3,kind:'crumble'},
      {x:-16,z:30.5,top:6.1,kind:'float'},{x:-12.8,z:29,top:6.8,kind:'float'}]);
    api.camZone({minX:-20,maxX:-10,minZ:26,maxZ:43,yaw:.3,height:11,back:15,focus:[-15,4,34],pull:.2});
    api.trail([[0,40],...route.map(q=>[q[0],q[1],q[2]]),[0,-18],[0,-24]],3);
    api.camZone({minX:-7,maxX:8,minZ:19,maxZ:37,yaw:.3,height:10,back:14,focus:[0,4,22],pull:.25});
    api.camZone({minX:-7,maxX:18,minZ:8,maxZ:20,yaw:-.3,height:10,back:14,focus:[4,6,12],pull:.2});
    api.camZone({minX:-7,maxX:8,minZ:-12,maxZ:8,yaw:.15,height:9,back:13,focus:[0,6,-8],pull:.2});
    api.camZone({minX:-16,maxX:7,minZ:-35,maxZ:-18,yaw:-.3,height:9,back:13,focus:[-5,7,-26],pull:.25});
  },
  onPlay(api){
    if(!BUSH.overlook)return;
    LEVEL.finale.message='Jump onto a Bible page to finish together.';
    BUSH.cast=api.storyCast([{name:'Moses',robe:0x77664c,scarf:0xd7c4a0,look:{age:'elder',beard:true,staff:true}}],{
      allowSwap:true,
      assign(i,party){
        if(!party.includes(BUSH.lead))BUSH.lead=party[0];
        return BUSH.lead;
      },
      afterPose(m){
        const r=BUSH.road;
        if(BUSH.called&&r.phase<3){
          m.rotation.y=Math.atan2(-7-m.position.x,-27-m.position.z);
        }
      },
      pose:()=>({expression:BUSH.called?'wonder':'listen',headPitch:BUSH.called?(BUSH.road.phase===2?.43:-.16):0})
    });
  },
  episodeReady(){return BUSH.listening;},
  fieldEvent(api,when,done){if(!BUSH.live||when!=='ridge')return false;done?.();return true;},
  playHint(){
    if(!BUSH.cast)return '';
    if(BUSH.road?.hint)return BUSH.road.hint;
    if(BUSH.called)return 'At the gold circle · Use Action to answer as Moses';
    return 'Climb as Moses · The extra climbers are just for our game.';
  },
  update(api,dt){
    BUSH.flock.forEach(f=>{const s=(api.time*.6+f.phase)%24,z=38-s;f.mesh.position.set(-11+Math.sin(s*.35+f.phase),api.terrain(-11,z),z);f.mesh.rotation.y=Math.PI;});
    if(BUSH.glow)BUSH.glow.intensity=SQ.state.gentleMotion?2.35:2.35+.22*Math.sin(api.time*4)+.12*Math.cos(api.time*7);
    BUSH.flames.forEach((f,i)=>{f.scale.y=f.userData.height*(SQ.state.gentleMotion?1:1+Math.sin(api.time*3+i)*.09);});
    if(BUSH.overlook){
      BUSH.road.tick(dt);
      if(!BUSH.called&&!BUSH.aside&&api.near(-5.6,-16.9,1.72).some(p=>p.onGround&&p.pos.y>7)){
        BUSH.aside=true;
        api.toast('The bush is still green! Look from the gold ring.',2100);
      }
      if(!BUSH.listening&&api.taskDone('ridge')){
        BUSH.overlook.visible=true;
        if(!BUSH.called&&api.near(0,-24,3.5).some(p=>p.onGround&&p.pos.y>5)){
          BUSH.called=true;
          api.toast('God called from the bush, “Moses, Moses!” (Exodus 3:4)',4200);
          if(SQ.Speech.on())SQ.Speech.say('God called from the bush, Moses, Moses!');
          api.refreshHUD();
        }
      }
      return;
    }
    if(!BUSH.listening&&api.taskDone('ridge')&&api.near(0,-24,3).length){BUSH.listening=true;api.task('listen');}
  },
  objective(api){if(BUSH.road?.phase===8)return null;if(BUSH.road?.target)return BUSH.road.target;const s=BUSH.landings.find(z=>!z.done);return s?[s.x,s.y+1,s.z]:[0,7,-24];},
  finale:{message:'Stop at the overlook and hear the Bible story.',beacon:[0,7,-24],inZone:p=>Math.hypot(p.pos.x,p.pos.z+24)<4&&p.pos.y>5,
    onUpdate(api,t){if(BUSH.overlook)return t>.45;
      if(t>.4&&!BUSH.told){BUSH.told=true;api.story([
      ...(api.shownRef('Exodus 3:14')?[]:[{art:'🔥',title:'I AM',text:'And God said unto Moses, I AM THAT I AM: and he said, Thus shalt thou say unto the children of Israel, I AM hath sent me unto you.',ref:'Exodus 3:14'}]),
      {art:'👣',title:'Sent to Pharaoh',text:'God sent Moses to bring Israel out of Egypt. Moses made excuses, and the LORD was angry at his refusal, yet appointed Aaron to speak with him (Exodus 4:10–16). God promised His presence. He is holy, faithful and able to save.'}
    ],()=>{BUSH.end=api.time;});}return BUSH.end!==undefined&&api.time-BUSH.end>1.5;}}
};

if(typeof window!=='undefined'&&window.SQJourney&&!LEVEL.excursion){
  LEVEL.approach=false;LEVEL.bounds.minZ=-82;
  LEVEL.finale.beacon=[0,7,-75];
  LEVEL.finale.inZone=p=>Math.hypot(p.pos.x,p.pos.z+75)<5;
  LEVEL.tasks[1].label='Answer God and meet the elders';
  LEVEL.introStory=[{title:'Midian · Exodus 2:11–25',text:'Moses killed an Egyptian who was beating a Hebrew. He fled from Pharaoh. Years passed. Israel cried out under slavery, and God heard them.'}];
}
function horebRoad(api){
  const T=api.THREE,b=BUSH,r={phase:0};
  const group=()=>{const m=new T.Group();api.add(m);m.visible=false;return m;};
  function piece(parent,geo,color,x,y,z){
    const m=new T.Mesh(geo,api.mat(color));m.position.set(x,y,z);parent.add(m);return m;
  }
  const sandals=group();
  for(const x of [-.24,.24]){
    piece(sandals,new T.SphereGeometry(.21,10,7),0x512d1b,x,.06,0).scale.set(.8,.28,1.45);
    piece(sandals,new T.TorusGeometry(.14,.04,6,10,Math.PI),0x9f5320,x,.08,.06);
  }
  sandals.position.set(-1.5,6,-24);
  const serpent=group();
  serpent.position.set(5.4,6,-25.65);
  const line=new T.CatmullRomCurve3([[-1.2,.1,.4],[-.7,.12,-.3],[0,.11,.32],[.65,.14,-.3],[1,.53,-.35],[.89,.72,0]].map(v=>new T.Vector3(...v)));
  piece(serpent,new T.TubeGeometry(line,28,.1,7,false),0x737532,0,0,0);
  piece(serpent,new T.SphereGeometry(.17,10,7),0x92944e,.89,.72,0).scale.z=1.5;
  for(const side of [-1,1])piece(serpent,new T.SphereGeometry(.032,6,4),0x231b14,.89+.135*side,.795,.04);
  const aaron=api.storyPerson(0x365b8d,0xffdfa1,1,{age:'elder',beard:true});
  aaron.position.set(10,6,-42);aaron.rotation.y=-.7;api.add(aaron);
  const elders=[-3,0,3].map((x,i)=>{
    const m=api.storyPerson([0x855029,0x347b68,0x923962][i],0xffedcb,1,{beard:true,age:'elder'});
    m.position.set(x,6,-73);api.add(m);return m;
  });
  // The trail is an imagined transition. The sign is never an enemy.
  const pass=[[6,-32,7],[9,-35,8],[11,-38,7.1],[8,-47,7],[5,-50,8.15],[1,-52,9],[-3,-55,8],[-5,-59,7],[-1.6,-61,7.72],[2.2,-63.3,8.56],[3.3,-67,7.6]];
  for(const [x,z,y] of pass)api.rockBox({x,z,w:3,d:3,h:y-5.7,y:5.7,color:0xc4885b});
  api.leaves(pass.map(([x,z,y])=>[x,z,y+1]));
  for(const [x,z] of [[-10,-46],[-14,-58],[13,-60],[-11,-73],[10,-76]])api.tree(x,z,1.2,0x648039);
  for(const x of [-8,8])api.clothTent({x,z:-71,color:x<0?0xbb6345:0x436d82});
  api.camZone({minX:-3,maxX:13,minZ:-32,maxZ:-21,focus:[4,6,-25],pull:.24,height:8,back:11,yaw:0});
  const mark=group();
  piece(mark,new T.RingGeometry(1.22,1.48,36),0xffc43b,0,0,0).rotation.x=-Math.PI/2;
  function cue(phase,x,z,hint,text,ref){
    r.phase=phase;r.hint=hint;r.target=[x,7,z];
    mark.position.set(x,6.06,z);mark.visible=true;
    api.narrate(text,ref);
  }
  function action(n,x,z,label,use){
    api.interact({x,y:6,z,r:2.4,vRange:1.45,priority:24,label,available:()=>r.phase===n,use});
  }
  r.begin=()=>cue(1,0,-24,'Stay here. Action to remove sandals.','Moses answered, “Here I am.” God told him to come no closer and take off his sandals. This was holy ground.','Exodus 3:4–6');
  action(1,0,-24,'Take off sandals',()=>{
    sandals.visible=true;
    const model=b.cast.actors[0].mesh.userData.storyActor;
    r.feet=model.feet.map(foot=>{
      const shoe=foot.children[0];shoe.visible=false;
      const bare=piece(foot,new T.SphereGeometry(.105,8,6),0xae784f,0,.055,.02);
      bare.scale.set(1,.7,1.4);return {shoe,bare};
    });
    r.rod=model.arms[1].children.filter(m=>m.geometry?.type==='CylinderGeometry'||m.geometry?.type==='TorusGeometry');
    cue(2,0,-24,'Action to ask who sent Moses.','God had seen Israel suffering. He sent Moses to Pharaoh and promised to be with him.','Exodus 3:7–12');
  });
  const askName=()=>{
    if(r.phase!==2)return;
    cue(3,4,-24,'Go right. Action to lay down the staff.','God said, “I AM THAT I AM.” Moses wondered whether Israel would believe him. God asked what he held in his hand.','Exodus 3:13–15; 4:1–2');
    b.turn.maxX=-100;
  };
  action(2,0,-24,'Ask about God’s name',askName);
  action(3,4,-24,'Lay down the staff',()=>{
    serpent.visible=true;r.rod.forEach(m=>m.visible=false);
    cue(3.5,1,-22,'Move back to the ring. This sign was for Moses alone.','God turned the staff into a serpent. Moses fled. At God’s command Moses was to take it by the tail.','Exodus 4:3–4');
  });
  action(4,4.2,-25.25,'Witness the staff restored',()=>{
    serpent.visible=false;r.rod.forEach(m=>m.visible=true);
    cue(5,10,-42,'Cross the ridge to Aaron in blue.','It became a staff again. Moses said he was slow of speech. God promised to help him speak. When Moses still resisted, God was angry and appointed Aaron to speak.','Exodus 4:4–17');
  });
  action(5,10,-42,'Greet Aaron on the mountain',()=>{
    r.travel=true;
    const moses=b.cast.actors[0].mesh;
    b.cast=api.storyCast([{name:'Moses',model:moses},{name:'Aaron',model:aaron}],{
      allowSwap:true,
      assign(i,party){
        if(!party.includes(b.lead))b.lead=party[0];
        return i===0?b.lead:party.find(p=>p!==b.lead);
      },
      companion:(i,p)=>i!==1?null:r.phase>=7?[2,-71]:[p.pos.x+1.35,p.pos.z+1],
      pose:(i,p)=>({expression:'listen',talking:i===1&&r.phase===7}),
    });
    api.checkpoint({x:9,z:-42,label:'With Aaron'});
    cue(6,0,-71,'Travel together to the elders in Egypt.','The LORD sent Aaron to meet Moses. Aaron kissed him. Moses told Aaron what God had said and showed him the signs.','Exodus 4:27–28');
  });
  action(6,0,-71,'Show the signs before the elders',()=>{
    mark.visible=false;r.phase=7;r.bow=0;r.hint='Israel heard that God had seen their suffering.';
    api.narrate('Aaron spoke the words of the LORD. The people saw the signs and believed. They bowed and worshiped.','Exodus 4:29–31');
  });
  r.tick=dt=>{
    // Leave time to hear the call without expecting another press
    // at the exact same spot. Action still moves on immediately.
    if(r.phase===2&&(r.quiet=(r.quiet||0)+dt)>4.3)askName();
    if(r.phase===3.5&&api.near(1,-22,1.85).some(p=>p.onGround)){
      r.phase=4;r.target=[4.2,7,-25.25];r.hint='Return to the gold ring and use Action.';
      mark.position.set(4.2,6.06,-25.25);
    }
    if(serpent.visible)serpent.rotation.y=SQ.state.gentleMotion?0:Math.sin(api.time*3)*.09;
    if(r.phase===5&&sandals.visible&&api.activePlayers().some(p=>p.pos.z< -30)){
      sandals.visible=false;r.feet.forEach(({shoe,bare})=>{shoe.visible=true;bare.visible=false;});
    }
    if(r.travel&&r.phase===6&&!r.signs&&api.activePlayers().some(p=>p.pos.z< -50)){
      r.signs=true;
      api.narrate('God also gave Moses a sign with his hand. It became diseased, white as snow, and God made it well again.','Exodus 4:6–8');
    }
    if(r.phase===7){
      r.bow+=dt;
      if(r.bow<1.5){
        serpent.position.set(-2,6,-70.5);serpent.visible=true;
        r.rod.forEach(m=>m.visible=false);
      }else{
        serpent.visible=false;
        r.rod.forEach(m=>m.visible=true);
        for(const elder of elders)elder.rotation.x=Math.min(1,(r.bow-1.5)*1.8)*.76;
      }
      if(r.bow>2.6){
        r.phase=8;r.target=null;b.cast.end();b.cast=null;api.task('listen');
      }
    }
  };
  return r;
}
