// A safe controls/traversal yard, outside the chronological Bible campaign.
const YARD = {};
const LEVEL={id:'practice-yard',world:'Practice yard',title:'Run, Jump, Explore',practice:true,town:false,teamPads:false,props:false,trails:false,decor:false,
 spawn:[0,22],bounds:{minX:-22,maxX:22,minZ:-24,maxZ:28},terrain(){return 0;},groundColor(){return 0x91ac72;},finishTheme:'welcome',
 startMessage:'Run and jump on the low steps. Open the upper lift latch to try a kite. Try a rope and explore!',
 intro:[],introStory:[{art:'🌱',title:'Practice together',text:'This is our game’s practice yard. There are unlimited retries. Use the same run, jump and special-action buttons as the adventure. You can leave through the pause menu any time.'}],
 tasks:[{id:'lift',icon:'🪜',label:'Open the lift’s upper latch',total:1},{id:'room',icon:'🔎',label:'Explore the little store',total:1}],
 ending:{message:'Good work, team! Return whenever you want to practice.'},quiz:[],
 build(api){
  [[0,16,.7],[0,13,1.4],[0,10,2.1]].forEach(([x,z,h])=>api.box({x,z,w:4,d:2.2,h,color:0xac8650,tex:'wood',house:false}));
  api.box({x:0,z:7,w:5,d:3,h:2.1,color:0xac8650,tex:'wood',house:false});
  api.box({x:5,z:3,w:4,d:5,h:4.2,color:0xac8650,tex:'wood',house:false});
  YARD.lift=api.teamLift({x:0,z:3,bottom:2.1,top:4.2,w:5,d:4.2,control:[-2,2.1,7],release:[5,4.2,3],onLatch(){api.task('lift');api.checkpoint({x:5,y:4.2,z:3,label:'Practice lift'});}});
  YARD.flight=api.kiteRun({from:[5,4.2,3],to:[17,-13],open:()=>YARD.lift.latched});
  api.box({x:5,z:-3,w:4,d:4,y:2.5,h:.3,color:0xb88dba,tex:'cloth',house:false});
  api.box({x:5,z:-8,w:4,d:3,h:1.4,color:0xbfa16b,tex:'wood',house:false});
  api.ropeKit({x:11,z:14});
  YARD.room=api.secretPocket({id:'practice-store',name:'The practice store',x:13,z:2,y:1,w:6,d:5});YARD.room.found.onFind=()=>api.task('room');
  api.box({x:13,z:6,w:3,d:2,h:.5,color:0xbfa16b,tex:'wood',house:false});
  YARD.rope=api.ropeAnchor({from:[11,0,10],to:[13,1,2],arc:3.5,label:'Swing to the little store'});
  api.ropeAnchor({from:[13,1,2],to:[11,0,10],arc:3.5,label:'Swing back to the stand'});
  api.spring({x:-9,z:12});api.box({x:-9,z:8,w:4,d:4,y:3.6,h:.4,color:0xbfa16b,tex:'wood',house:false});
  api.leaves([[0,19],[0,16,1.7],[0,13,2.4],[0,10,3.1],[5,3,5.2],[5,-3,3.8],[11,14],[11,10],[13,2,2],[-9,8,5]]);
  const helper=api.person(0x397b77,0xead5ad,1,{age:'elder'});helper.position.set(-4,0,20);api.add(helper);
  api.conversation({person:helper,label:'Ask about the practice yard',clue(){return{text:'Hold run for speed. Tap jump for a low hop; hold it for a higher jump. Use the lift’s upper latch to help friends follow.',at:[0,3.1,7]};}});
  // Each runner earns their own streak. The lanterns show the best in the lane.
  const T=api.THREE,lane=new T.Group();
  YARD.boundsRun=new Map();
  const paint=(x,z,w,d,c)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,.025,d),api.mat(c));
    m.position.set(x,.018,z);lane.add(m);
  };
  for(const side of [-1,1]){
    for(let i=0;i<20;i++)paint(-17+side*3.25,23-2.3*i,.18,1.7,i%2?0xffce78:0x28605e);
  }
  for(let k=0;k<3;k++){
    const z=21-14*k;
    for(let i=0;i<=k;i++)paint(-17+(i-k*.5)*1.15,z,.78,.7,0xffcb52);
  }
  api.scenery(lane);
  const board=SQ.outing.sign(['Triple leap','Roll, then jump three times'],5.5);
  if(board){board.position.set(-13.3,2.2,21);api.add(board);}
  YARD.lights=[];
  for(let i=0;i<3;i++){
    const lamp=new T.Mesh(new T.SphereGeometry(.38,12,8),new T.MeshBasicMaterial({color:0x44625f}));
    lamp.position.set(-18.3+1.3*i,1.65,-21);api.add(lamp);YARD.lights.push(lamp);
    const post=new T.Mesh(new T.CylinderGeometry(.11,.15,1.5,8),api.mat(0x775439));
    post.position.set(lamp.position.x,.75,-21);api.add(post);
  }
  // The bells can be sounded one at a time alone or all together by a pair.
  const bells=YARD.bells=[];
  for(let i=0;i<3;i++){
    const x=-7+Math.sin(i*2.1)*4.5,z=-6-Math.cos(i*2.1)*4.5;
    const bell=new T.Group();
    const metal=api.mat(0xe9ab47).clone();
    const dome=new T.Mesh(new T.CylinderGeometry(.29,.64,.76,16),metal);
    dome.position.y=.57;bell.add(dome);
    const rim=new T.Mesh(new T.CylinderGeometry(.71,.71,.13,16),api.mat(0xa36823));
    rim.position.y=.18;bell.add(rim);
    const handle=new T.Mesh(new T.TorusGeometry(.19,.055,6,14),metal);
    handle.position.y=1.07;bell.add(handle);
    bell.position.set(x,0,z);api.add(bell);
    bells.push({bell,metal,at:-10});
  }
  const rug=new T.Mesh(new T.CircleGeometry(2.13,36),api.mat(0x225966));
  rug.rotation.x=-Math.PI/2;rug.position.set(-7,.04,-6);api.add(rug);
  for(const side of [-1,1]){
    const disc=new T.Mesh(new T.CircleGeometry(.64,24),api.mat(side===1?0x68b88b:0x79bafa));
    disc.rotation.x=-Math.PI/2;disc.position.set(-7+side*.91,.065,-6);api.add(disc);
  }
  const circle=new T.Mesh(new T.RingGeometry(1.78,2,36),new T.MeshBasicMaterial({color:0xffdd6a,side:T.DoubleSide}));
  circle.rotation.x=-Math.PI/2;circle.position.set(-7,.06,-6);api.add(circle);
  const tip=SQ.outing.sign(['Ring the bells','Jump + Trick together'],4.7);
  if(tip){tip.position.set(-7,2.2,-9.3);api.add(tip);}
  YARD.dash=api.teamTrial({id:'practice-hops',start:[0,0,20],stages:[[0,.7,16,1.9],[0,1.4,13,1.9],[0,2.1,10,1.9]],seconds:24,label:'Try the optional jump dash'});
  api.camZone({minX:-5,maxX:10,minZ:-10,maxZ:20,yaw:.55,height:10,back:15,focus:[2,2,5],pull:.25});
 },
 update(api){
  const S=SQ.state,t=api.time,team=api.activePlayers();
  const duet=S.teamStomp?.at===t&&S.teamStomp.points.some(pt=>Math.hypot(pt.x+7,pt.z+6)<2);
  if(!YARD.bellHint&&team.some(p=>Math.hypot(p.pos.x+7,p.pos.z+6)<5)){
    YARD.bellHint=true;
    api.toast('Jump, then Trick above each bell. Two players can pound together in the gold circle to ring all three!',5000);
  }
  for(const [i,b] of YARD.bells.entries()){
    if(duet||team.some(p=>p.impactAt===t&&p.pos.distanceTo(b.bell.position)<2.4)){
      b.at=t;api.bell(i,duet?i*.095:0);
    }
    const age=t-b.at;
    b.bell.rotation.z=S.gentleMotion||age>1?0:.38*Math.sin(age*19)*(1-age);
    b.metal.emissive.setHex(age<1.2?0x986714:0);
  }
  let best=0;
  for(const p of api.activePlayers()){
    if(Math.abs(p.pos.x+17)>=3.35)continue;
    const marks=YARD.boundsRun;
    if(!marks.has(p.slot)){
      marks.set(p.slot,0);
      api.toast('Move + Trick to roll. Hold Jump, let go, then jump again as you land.',4800);
    }
    const n=p.boundStep||0;
    if(n>marks.get(p.slot)){
      marks.set(p.slot,n);
      if(n===3)api.toast('P'+(p.slot+1)+' made a triple leap!',2600);
    }
    best=Math.max(best,marks.get(p.slot));
  }
  YARD.lights.forEach((m,i)=>m.material.color.setHex(i<best?0xffcf51:0x44625f));
 },
 finale:{message:'Gather by the practice lantern!',beacon:[0,2,-16],inZone:p=>Math.hypot(p.pos.x,p.pos.z+16)<4}
};

// Family outings reuse the same co-op simulation and inputs as the campaign.
// Only the practice page reads these parameters. Never trust a link to grant access.
(function(){
  const query=new URLSearchParams(location.search),save=SQ.loadProgress(),chapters=SQ.chapters();
  const testing=SQ.arcade.testing();
  if(query.get('game')==='bowling'&&window.SQ_BUILD?.edition!=='demo')return bibleBowling(save);
  if(!testing)query.delete('clue');
  if(query.get('secret')==='seedburst'&&window.SQ_BUILD?.edition!=='demo')return seedburst(save);
  if(query.get('secret')==='starfall'&&window.SQ_BUILD?.edition!=='demo')return starfall(save);
  if(query.get('secret')==='chariot'&&window.SQ_BUILD?.edition!=='demo')return chariotChampions(save);
  if(query.get('secret')==='locust'&&window.SQ_BUILD?.edition!=='demo')return hungryGarden(save);
  if(query.get('secret')==='scroll'&&window.SQ_BUILD?.edition!=='demo')return enterPaperAdventure(save);
  const game=SQ.games.find(row=>row[0]===query.get('game'));
  const chapter=chapters.find(row=>row.id===query.get('trail'));
  const camp=query.has('camp'),S=SQ.state;
  const plaza=camp&&!game&&!chapter&&query.get('plaza')==='1';
  const cave=camp&&!game&&!chapter&&query.get('arcade')==='1'&&save.arcade?.cave?.found===true;

  const cup=query.get('cup')==='1'&&!camp&&!game&&!chapter;
  const worlds=SQ.cupWorlds(save);
  if(cup&&!worlds.length){
    LEVEL.startMessage='Finish a secret trail to play in the Keepsake Cup.';
    return;
  }
  if(!camp&&!game&&!chapter&&!cup||window.SQ_BUILD?.edition==='demo')return;
  const gate=camp||cup?null:game?game[2]:chapter.id;
  if(gate&&!SQ.canVisit(gate,save)){
    LEVEL.startMessage='Finish the chapter first. Enjoy the practice yard!';
    LEVEL.introStory=[{title:'This outing is still closed',text:LEVEL.startMessage}];return;
  }
  const key=cup?'cup':camp?'camp':game?game[0]:chapter.id,world=+(gate||'1')[0],number=chapters.indexOf(chapter);
  const rank=chosenStage(save,key)-1;
  // Upper paths are authored by trail. A digit is a column, from left
  // bank (0) to right bank (6). Longer courses reveal more of the path.
  const summitLines={
    '1-1':'541235','1-2':'134531','1-3':'344213','1-4':'423156','1-5':'654213',
    '2-1':'252515','2-2':'310235','2-3':'554322','2-4':'635312','2-5':'135531','2-6':'425642',
    '3-1':'341325','3-2':'012353','3-3':'441144','3-4':'512514','3-5':'352026','3-6':'561023',
    '3-7':'453120','3-8':'641135','3-9':'324455',
    '4-1':'310563','4-2':'353513','4-3':'420246','4-4':'351131','4-5':'542453','4-6':'215632',
    '5-1':'432101','5-2':'204653','5-3':'524613','5-4':'246420','5-5':'324543','5-6':'130531',
    '5-7':'434214','5-8':'145654',
    '6-1':'543012','6-2':'134645','6-3':'245612','6-4':'316310','6-5':'352145','6-6':'245352','6-7':'314641',
    '7-1':'135620','7-2':'265301','7-3':'024313','7-4':'532334','7-5':'462024','7-6':'314653',
    '8-1':'631245','8-2':'123514','8-3':'633120','8-4':'265312','8-5':'463113','8-6':'141414',
    '8-7':'323461','8-8':'645204','8-9':'641325','8-10':'321435','8-11':'365123','8-12':'352604',
    '8-13':'463012','8-14':'562105'
  };
  const summit=summitLines[key]?.slice(0,[0,2,3,4,6][rank])||'';
  const exitZ=-25-summit.length*4.2;

  const palette=[0,0x94bd63,0xe4bd79,0xcf995d,0x9fb958,0xb7b083,0x9abb71,0xb7a374,0x8bb798];
  const colors=[0xd85440,0xe49d32,0x339c92,0x557ac1,0x9a649d];
  const keepsakes=['Carved dove','Brass compass','Blue tassel','Little harp','Clay lamp','Woven net','Olive branch','Ship in a bottle'];
  const paths=SQ.trailPaths;
  const complete=chapters.filter(c=>save.levels[c.id]?.done);
  const unlocked=Array.from(new Set([1,...complete.map(c=>+c.id[0])]));
  const actions=[],goals=[],l=LEVEL;
  // One line for the painted road, the cheering stands and the real gates.
  const canyonPosts=[
    [0,4,8,3,-4,-8,-3,4,7,1,-6,-8,0,7,0],
    [0,-5,-9,-4,2,8,5,0,-6,1,7,2,-5,-8,0],
    [0,7,1,-6,0,6,-1,-8,-2,6,0,-8,-2,5,0],
    [0,-7,-9,-3,5,8,0,-8,0,8,0,-8,-3,6,0],
    [0,8,0,-8,0,-7,1,9,2,-6,2,9,1,-7,0]
  ][rank];
  function laneCenter(z){
    const u=Math.max(0,Math.min(canyonPosts.length-1,(8-z)/12)),i=Math.floor(u),v=u-i;
    return canyonPosts[i]+((canyonPosts[i+1]??canyonPosts[i])-canyonPosts[i])*v*v*(3-2*v);
  }
  const state=l.outing={goals,actions,key,world,found:0,theme:!camp&&!game&&!cup?paths[key][2]:null};
  Object.assign(l,{
    id:'outing-'+key,world:camp?'Family campsite':game?'Family games':'Secret trails',
    title:camp?'Evening by the fire':game?game[1]:cup?'Keepsake Cup':chapter.name,
    excursion:camp?'camp':game?'game':'trail',key,
    spawn:[0,20],bounds:{minX:camp?-41:-22,maxX:camp&&window.SQ_BUILD?.edition!=='demo'?57:22,minZ:-32,maxZ:26},time:camp||key==='treasure'?'sunset':'day',
    startMessage:camp?(query.get('nest')==='1'?null:'Meet Pip at the blue perch!'):game?game[3]:'Follow the ribbons. Find three lights to open the room.',
    tasks:camp?[]:[{id:'outing',label:game?game[1]:'Find three lights and the keepsake',total:4}],
    ending:{message:game?'The whole team shares this finish.':'Every keepsake lights a new bead by the fire.'},
    introStory:null,finale:{},keepsake:keepsakes[world-1],
    groundColor(x,z){
      if(cup){
        if(Math.abs(x)>8.75||z< -7.5||z>10)return 0x83af60;
        return Math.floor((z+7.5)/2.5)%2?0x52a16d:0x63af74;
      }
      if(camp&&x>18)return Math.abs(z-4)<2.3||Math.abs(z-19)<1.8||Math.abs(z+11)<1.8||Math.abs(x-39)<2.2?0xe6ba79:0x7eae69;
      if(camp&&x< -12&&z>0)return Math.abs(z-15)<1.5||Math.abs(x+29)<1.4||Math.abs(z-8)<1?0xe2b878:0x749f64;
      if(camp)return Math.hypot(x,z-4)<6||Math.abs(x)<2.5||Math.abs(z-4)<2.5?0xd5ab6c:0x749f64;
      if(game){
        if(key==='caravan')return Math.abs(x)<16?0xe9bb74:0xc09355;
        if(key==='pots')return Math.abs(x)<13?0xf1c991:0xcca674;
        if(key==='relay')return Math.abs(x)<9?0xc89569:0xae7245;
        if(key==='harvest')return Math.abs(x)>10?0xb98941:(Math.floor(x/2)%2?0xbd9949:0xe1bf65);
        if(key==='fish')return Math.abs(x)<15?0x83bb65:0x5e9758;
        if(key==='flock')return Math.cos(x*.49+z*.22)>.72?0xaed476:0x86bd62;
      }
      if(state.theme==='reef')return Math.abs(x)<10?0x9ebfb9:0x287794;
      if(state.theme==='cave')return Math.abs(x)<10?0x98827c:0x75647b;
      if(state.theme==='night')return Math.abs(x)<10?0x807b91:0x535880;
      if(state.theme==='roof')return Math.abs(x)<10?0xdebb8b:0xa87a5e;
      return Math.abs(x)<10?palette[world]:0x6d9759;
    },
    isComplete(api){return !camp&&api.taskDone('outing');},
    objective(){return state.target||null;},
    build(api){
      const T=api.THREE;
      function mesh(geometry,c,x,y,z,parent){
        const m=new T.Mesh(geometry,new T.MeshPhongMaterial({color:c,shininess:6}));
        m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;
        if(parent)parent.add(m);else api.add(m);return m;
      }
      function box(x,y,z,w,h,d,c,parent){return mesh(new T.BoxGeometry(w,h,d),c,x,y,z,parent);}
      function disc(x,y,z,r,h,c,parent){return mesh(new T.CylinderGeometry(r,r*1.08,h,16),c,x,y,z,parent);}
      function orb(x,y,z,r,c,parent){return mesh(new T.SphereGeometry(r,12,9),c,x,y,z,parent);}
      function sign(x,y,z,title,hint){
        const a=SQ.outing.sign([title,hint],4.3);
        // Only nearby signs need text. Distant landmarks retain the colored flags.
        const post=disc(x,y+.9,z,.065,1.8,0x775334);
        if(camp&&a)actions.push((dt,t,team)=>{
          const distance=Math.min(...team.map(p=>Math.hypot(p.pos.x-x,p.pos.z-z)));
          const threshold=title==='Story steps'||title==='Family gallery'||title==='Hearth'||title==='Four bells'?6.5:2.55;
          const musicView=state.hearth?.playing||team.some(p=>p.byFire);
          post.visible=!musicView&&(distance>threshold||!['Hearth','Four bells'].includes(title));
          // Foreground garden boards can cover the action prompt by the cup.
          const garden=z===19&&Math.abs(x)===15;
          const nearGarden=!garden||team.some(p=>Math.abs(p.pos.x-x)<9&&p.pos.z>z-5.6);
          a.visible=!musicView&&nearGarden&&distance<17&&distance>threshold;a.material.opacity=Math.max(0,Math.min(1,(17-distance)/4,(distance-threshold)*1.45));
        });
        if(a){a.position.set(x,y+2.2,z);api.add(a);}
      }
      function tent(x,z,c){
        const cabin=api.clothTent({x,z,color:c,trim:true,fadeRadius:1.98,glow:camp});
        cabin.scale.set(1.39,1.41,1.29);
        disc(x,3.43,z,.065,.68,0x70401c);box(x+.42,3.57,z,.88,.43,.055,0xffe293);
      }
      function spot(x,z,label,use,r=2.45,y=0){
        const it=api.interact({x,z,y,r,vRange:1.65,label,use});return it;
      }
      function platform(x,y,z,w=3.4,d=3.4,c=0xab7143){
        return api.box({x,z,w,d,h:.36,y:y-.36,tex:'wood',house:false,color:c});
      }
      // The souvenir on each trail is the same little model displayed at the camp.
      function carving(w,x,y,z,size){
        const root=new T.Group();root.position.set(x,y,z);root.scale.setScalar(size);api.add(root);
        const wood=0x945437,gold=0xffc450,linen=0xffefce,blue=0x387aaa;
        const block=(x,y,z,a,b,d,c,r=0)=>{const q=box(x,y,z,a,b,d,c,root);q.rotation.z=r;return q;};
        const ball=(x,y,r,c,sx=1,sy=1)=>{const q=orb(x,y,0,r,c,root);q.scale.set(sx,sy,.55);return q;};
        if(w===1){
          ball(0,0,.29,linen,1.65,.81);ball(.32,.23,.19,linen);
          ball(.385,.27,.04,wood).position.z=.095;
          block(.52,.19,0,.15,.065,.08,gold);
          for(const d of [-1,1])for(let k=0;k<3;k++)block(d*(.18+k*.11),.28-k*.04,d*.13,.11,.79-k*.06,.1,linen,-d*.72);
        }else if(w===2){
          ball(0,0,.56,gold);ball(0,0,.48,0x264457).position.z=.07;
          for(const d of [-1,1])block(.07*d,.2*d,.36,.115,.45,.08,d>0?0xe45643:linen,-.33);
          ball(0,0,.09,gold).position.z=.42;
        }else if(w===3){
          for(let j=-3;j<=3;j++)block(j*.096,-.2,0,.079,.78,.14,j%2?blue:linen,j*.057);
          for(let j=0;j<3;j++)disc(0,.18+j*.105,0,.25,.09,j===1?gold:blue,root);
          mesh(new T.TorusGeometry(.16,.057,6,16),blue,0,.53,0,root);
        }else if(w===4){
          for(let j=-2;j<=2;j++)block(j*.14,0,0,.026,.95,.026,linen);
          for(const d of [-1,1])block(d*.42,0,0,.125,1.19,.15,gold,-d*.15);
          block(0,-.53,0,.8,.16,.22,wood);block(0,.5,0,1.12,.14,.19,gold,.14);
        }else if(w===5){
          ball(0,-.21,.38,0xc87a42,1.42,.6);block(.43,-.09,0,.56,.15,.19,wood,.33);
          ball(.61,.21,.19,gold,.7,1.35);ball(.59,.14,.12,linen).position.z=.07;
          mesh(new T.TorusGeometry(.16,.05,6,14),wood,-.48,-.1,0,root);
        }else if(w===6){
          mesh(new T.TorusGeometry(.42,.07,6,24),gold,.09,.14,0,root);
          block(-.34,-.38,0,.09,.88,.11,wood,-.73);
          for(let j=-1;j<=1;j++){block(j*.19+.09,.14,0,.032,.78,.03,linen);block(.09,.14+j*.19,0,.78,.032,.03,linen);}
        }else if(w===7){
          block(0,0,0,.065,1.4,.08,wood,-.69);
          for(let j=-2;j<=2;j++)ball(j*.18+(j%2?.12:-.12),j*.2,.17,0x7dbd55,1.15,.54).rotation.z=j%2?-.2:1.46;
        }else{
          block(0,-.2,0,1.13,.24,.48,wood);block(0,.14,0,.063,.95,.09,gold);
          for(let j=0;j<5;j++)block(.18-j*.026,.05+j*.095,0,.38-j*.06,.105,.09,linen);
          const glass=ball(0,.09,.7,0x69c8ea,1.13,1);
          glass.material.transparent=true;glass.material.opacity=.26;glass.material.depthWrite=false;
          disc(0,.8,0,.2,.19,gold,root);
        }
        actions.push((dt,t)=>{root.rotation.y=S.gentleMotion ? .25:.66*Math.sin(t*1.45+x);root.position.y=y+.07*Math.sin(t*2+z);});
        return root;
      }
      function bunting(x,z,length,height){
        const c=0x805533;
        for(const d of [-1,1])disc(x+d*length/2,height/2,z,.065,height,c);
        const count=Math.round(length/.78);
        for(let j=0;j<count;j++){
          const u=(j+.5)/count,X=x+(u-.5)*length,Y=height-Math.sin(Math.PI*u)*.64;
          blockString(X,Y,u);
          function blockString(X,Y,u){
            box(X,Y,z,length/count+.03,.038,.04,0xb9955a).rotation.z=-Math.cos(Math.PI*u)*2/length;
            const flag=mesh(new T.ConeGeometry(.29,.54,4),colors[(world+j)%5],X,Y-.28,z);
            flag.rotation.z=Math.PI;flag.rotation.y=.79;
            actions.push((dt,t)=>flag.rotation.x=.25*Math.sin(t*2+u*6));
          }
        }
      }
      // Both routes keep their original landing rectangles. Batch the stationary
      // details by color, including the flowers, so they cost few draw calls.
      function showcaseTrail(grove,sx){
        const art=new T.Group(),paints=new Map();
        const timber=0x864527,teal=0x186c73,gold=0xffc04b,ivory=0xffedbc;
        function part(geometry,c,x,y,z){
          if(!paints.has(c))paints.set(c,new T.MeshPhongMaterial({color:c,shininess:7}));
          const m=new T.Mesh(geometry,paints.get(c));m.position.set(x,y,z);art.add(m);return m;
        }
        const cube=new T.BoxGeometry(1,1,1),bud=new T.SphereGeometry(1,8,6);
        function bar(x,y,z,w,h,d,c){
          const m=part(cube,c,x,y,z);m.scale.set(w,h,d);return m;
        }
        function petal(x,y,z,w,h,d,c){
          const m=part(bud,c,x,y,z);m.scale.set(w,h,d);return m;
        }
        function flower(x,y,z,r){
          for(let i=0;i<5;i++){
            const a=i*2*Math.PI/5;
            const m=petal(x+.56*r*Math.sin(a),y+.14*r*Math.cos(a),z+.52*r*Math.cos(a),.43*r,.22*r,.61*r,i%2?0xffa1bb:0xe65089);
            m.rotation.y=a;
          }
          petal(x,y+.16*r,z,.36*r,.28*r,.36*r,gold);
        }
        function arrow(x,y,z,angle,c){
          for(const side of [-1,1]){
            const dx=side*.28,dz=.14;
            bar(x+dx*Math.cos(angle)+dz*Math.sin(angle),y,z+dz*Math.cos(angle)-dx*Math.sin(angle),.79,.045,.18,c).rotation.y=angle-side*.66;
          }
        }
        for(const side of [-1,1]){
          if(grove){
            for(let i=0;i<5;i++){
              const x=side*(2.12+.5*i),z=15.7+i*1.38;
              petal(x,.13,z,.56,.21,.91,0x388d52).rotation.y=.6*side;
              flower(x,.46,z,i%2?.46:.65);
            }
          }else{
            for(let i=0;i<7;i++)bar(side*(1.08+.118*i),.027,15.98+i*.88,2.12+.236*i,.052,.83,i%2?0xcc8f53:0xe7ae69);
            for(const z of [16.2,18.55,20.9]){
              const x=(2.22+.26*(z-16.2))*side;
              bar(x,.52,z,.36,1.04,.36,timber);
              for(const y of [.69,.85])bar(x,y,z,.41,.11,.41,ivory);
              bar(x,1.04,z,.44,.09,.44,teal);
            }
          }
        }
        for(const z of [16.67,17.5])arrow(0,.085,z,0,grove?ivory:teal);
        // Keep the skyline outside the playable edge and the center clear.
        function skyline(){
          if(grove){
            for(let i=0;i<13;i++){
              const x=sx+(i-6)*3.6,z=exitZ-9-2*Math.cos(i*4);
              const h=5+Math.abs(i-6)*.94+1.62*Math.sin(i*4);
              bar(x,h/2,z,1.3,h,1.4,timber).rotation.z=.09*Math.sin(i*2);
              for(const side of [-1,1]){
                petal(x+side*1.22,h-.44,z,2.84,1.96,2.47,i%2?0x277953:0x47924c);
                petal(x+side*1.38,h+.82,z,2.27,1.4,2.36,i%2?0x64b351:0x86be55);
                petal(x+side,1,z+1.8,2.2,1.77,1.73,0x277953);
              }
              if(Math.abs(i-6)>1)flower(x,h-.44,z+2.48,.96);
              flower(x,2.42,z+2.82,.76);
            }
          }else{
            // A boatyard beyond the scaffold. Curved canvas and a painted
            // gunwale are scenery only, with no out-of-bounds pickups.
            for(let k=0;k<5;k++){
              bar(0,-.61,exitZ-9.2-k*5,220,.42,5.01,[0x408b92,0x4e9d9f,0x5aa9b2,0x69b6bf,0x7bbec9][k]);
              for(let j=0;j<12;j++){
                const x=(j-6)*4.1+1.98*Math.sin(k*5+j);
                petal(x,-.39,exitZ-8.3-k*5-1.54*Math.cos(j*7+k),.62+j%3*.55,.034,.12,0xc0eef2);
              }
            }
            for(let j=0;j<4;j++){
              const x=sx+[-17,-8,7,15][j],z=exitZ-11-(j%2)*3.1;
              const h=[6.45,8.2,6.9,7.65][j],paint=j%2?0xb74934:teal;
              petal(x,-.26,z,3.63,1.28,1.37,timber);
              bar(x,.66,z,6.14,.43,2.04,paint);
              bar(x,.91,z,6.3,.13,2.15,ivory);
              bar(x,h*.5,z,.2,h,.22,timber);
              bar(x,h-1.08,z,5.24,.15,.16,timber);
              bar(x+.6,h-.18,z,1.21,.57,.12,paint);
              // A single bowed cloth with narrow accent bands.
              const fabric=new T.PlaneGeometry(1,1,8,12),v=fabric.attributes.position;
              for(let k=0;k<v.count;k++){
                const u=.5-v.getY(k),side=v.getX(k);
                v.setXYZ(k,side*(4.78-.64*u),-u*(h-3.05)-.24*Math.cos(side*Math.PI),.75*Math.sin(u*Math.PI));
              }
              fabric.computeVertexNormals();
              part(fabric,ivory,x,h-1.14,z+.2);
              for(const u of [0,1])bar(x,h-1.14-u*(h-3.05),z+.2,4.94-u*.61,.26,.13,paint);
              for(const d of [-1,1])bar(x+d*3,.84,z,.79,.36,1.87,paint).rotation.z=d*.53;
              for(let k=-2;k<=2;k++)petal(x+1.2*k,-.37,z+1.32,.68,.091,.22,0xc0eef2);
            }
          }
        }
        skyline();
        function landing(r,i,next){
          const {x,y,z,w}=r;
          if(grove){
            petal(x,y-.6,z,w*.54,.41,1.85,0x317749);
            bar(x,y-.47,z,.33,.16,3.47,0x367345);
            bar(x,y+.025,z,.12,.045,3.26,0xc7e690);
            for(const side of [-1,1]){
              for(const dz of [-.7,.25,1.2]){
                bar(x+side*w*.204,y+.024,z+dz-.36,w*.45,.04,.085,0xc7e690).rotation.y=side*.54;
              }
              flower(x+side*(w*.5-.12),y+.09,z+1.25,.49);
              petal(x+side*w*.45,y-.27,z,.43,.25,1.77,0x5cb465);
            }
          }else{
            for(let k=-2;k<=2;k++)bar(x,y+.03,z+k*.65,w-.08,.065,.601,k%2?0xd48f4c:0xe3ac68);
            for(const side of [-1,1]){
              const px=x+side*(w/2-.18);
              bar(px,y-.07,z,.31,.26,3.38,teal);
              for(const dz of [-1.37,1.37]){
                bar(px,y/2,z+dz,.25,y+.42,.25,timber);
                bar(px,y+.22,z+dz,.29,.15,.29,ivory);
              }
            }
          }
          if(next)arrow(x,y+.092,z-.92,Math.atan2(x-next.x,z-next.z),grove?0x145b47:teal);
          if(i===0||!next){
            for(const side of [-1,1]){
              const px=x+side*(w/2+.28);
              if(grove){
                bar(px,y/2,z,.13,y,.13,0x357a48);
                flower(px,y+.34,z,.73);
              }else{
                bar(px,y/2+.99,z,.11,y+2,.11,timber);
                bar(px+side*.48,y+1.66,z,.96,.57,.09,0xd94e36);
                bar(px+side*.31,y+1.66,z,.16,.59,.1,ivory);
              }
            }
          }
        }
        // First light powers a shortcut for the whole family. Anyone who
        // falls can ride back to the midpoint, without earning skipped seals.
        function finish(route){
          route.forEach((r,i)=>landing(r,i,route[i+1]));
          const {y:top,z}=route[4],x=5.15,low=.18;
          const lift=state.returnLift={x,z,y:low,top,low,lit:false,hold:0};
          const car=lift.car=api.mover({w:3.4,h:.28,d:3.2,color:grove?0xb04079:teal,path:()=>[x,lift.y-.28,z]});
          const deck=car.mesh;
          const signal=lift.signal=disc(0,.17,0,1.14,.055,0x635743,deck);
          for(const side of [-1,1])box(0,.22,.29*side,.16,.045,.84,ivory,deck).rotation.y=-side*.68;
          let stem,wheel;
          if(grove){
            stem=disc(x,0,z,.34,1,0x41824a);
            for(let i=0;i<10;i++){
              const a=i*Math.PI/5;
              const m=orb(1.3*Math.sin(a),.08,1.3*Math.cos(a),.61,i%2?0xde4687:0xff94b4,deck);
              m.scale.set(.83,.32,1);m.rotation.y=a;
            }
            for(const d of [-1,1])petal(x+d*.74,.24,z,1.33,.24,.58,0x498b53).rotation.y=d*.53;
          }else{
            bar(x+1.86,top/2+.41,z,.31,top+.82,.42,timber);
            wheel=mesh(new T.TorusGeometry(.66,.105,6,16),gold,x+1.86,top+.85,z);
            for(let i=0;i<3;i++)box(0,0,0,.105,1.42,.1,ivory,wheel).rotation.z=i*Math.PI/3;
            for(const d of [-1,1]){
              box(d*1.48,.175,0,.25,.08,3.14,gold,deck);
              box(0,.175,d*1.46,3,.08,.19,ivory,deck);
            }
          }
          api.scenery(art);
          actions.push((dt,t,team)=>{
            if(!lift.lit&&goals[0].got){
              lift.lit=true;
              signal.material.color.setHex(gold);signal.material.emissive.setHex(0x934005);
              api.puff(x,.33,z,gold,10);
              if(state.found<3&&!goals[1].got)api.toast(grove?'Step on the pink flower for a lift!':'Step on the blue lift by the wheel!',2400);
            }
            if(!lift.lit){
              const here=team.some(p=>p.standingOn===car.platform);
              if(here&&!lift.waiting)api.toast('Get the first light to start the lift.',1800);
              lift.waiting=here;return;
            }
            const rider=team.some(p=>p.onGround&&!p.carriedBy&&!p.bubble&&p.standingOn===car.platform);
            if(rider)lift.hold=.75;
            else lift.hold=Math.max(0,lift.hold-dt);
            const before=lift.y;
            lift.y=lift.hold>0?Math.min(top,before+dt*2.8):Math.max(low,before-dt*3.5);
            if(before===low&&lift.y>low)api.sfx('winch');
            if(before<top&&lift.y===top)api.puff(x,top,z,gold,6);
            if(wheel)wheel.rotation.z=lift.y*1.8;
            if(stem){stem.scale.y=lift.y;stem.position.y=lift.y*.5-.19;}
          });
        }
        return finish;
      }

      function reefFish(j){
        const fish=SQ.riverFish(j%2?0xffbd58:0x59cad2);api.add(fish);
        return fish;
      }
      // Tap the pearl once to replay the five fish as a musical fountain.
      // On gentle motion the fish light up in place instead of jumping.
      function pearlSong(x,z,grade,name){
        const song=state.pearlSong={time:0,playing:false,notes:0,fish:[]};
        for(let i=0;i<5;i++){
          const fish=reefFish(i);fish.visible=false;fish.scale.setScalar(.76);
          song.fish.push(fish);
        }
        spot(x,z,'Play the '+name.toLowerCase(),p=>{
          if(song.playing)return;
          song.time=0;song.playing=true;song.notes=0;
          api.toast('Blue tassel · '+name,1800);
          p.happyT=.6;
        });
        actions.push((dt,t)=>{
          if(!song.playing)return;
          song.time+=dt;
          const tune=grade===2?[0,1,2,1,2]:[0,1,0,2,1];
          song.fish.forEach((fish,i)=>{
            const beat=song.time-i*.31;
            if(beat>=0&&i===song.notes){api.bell(tune[i]);song.notes++;}
            fish.visible=beat>=0&&beat<1.85;
            if(!fish.visible)return;
            const arc=S.gentleMotion?1:Math.sin(Math.PI*beat/1.85);
            fish.position.set(x+(i-2)*1.19*arc,1.4+arc*(2.3-.28*Math.abs(i-2)),z+.95);
            fish.rotation.y=i<2?Math.PI:0;
            fish.rotation.z=S.gentleMotion?0:.34*Math.cos(beat*1.7);
            fish.userData.fin.rotation.y=S.gentleMotion?0:.29*Math.sin(t*8);
          });
          if(song.time>3.12)song.playing=false;
        });
      }
      // Static scallop fluting and coral feet share geometry and paint.
      // Keep the flat center and the full rectangular jump surface readable.
      function reefSteps(route){
        const rock=new T.Group(),ball=new T.SphereGeometry(1,9,6),plank=new T.BoxGeometry(1,1,1);
        const colors=[0x367897,0x5fa0ae,0x95e0c9,0xf9d799,0xff9f79,0x174e72];
        const paint=colors.map(color=>new T.MeshPhongMaterial({color,shininess:10}));
        function part(shape,k,x,y,z,w,h,d){
          const q=new T.Mesh(shape,paint[k]);q.position.set(x,y,z);q.scale.set(w,h,d);rock.add(q);return q;
        }
        route.forEach(({x,y,z,w},j)=>{
          const next=route[j+1],angle=next?Math.atan2(x-next.x,z-next.z):0;
          for(const side of [-1,1]){
            for(let i=0;i<5;i++){
              part(ball,i%2?2:1,x+side*(w*.5-.11),y-.18,z+(i-2)*.64,.33,.23,.45);
            }
            const dx=.31*side;
            part(plank,5,x+dx*Math.cos(angle),y+.048,z-.86-dx*Math.sin(angle),.85,.055,.17).rotation.y=angle-side*.66;
          }
          for(let i=-3;i<=3;i++){
            const a=i*.21;
            part(ball,3,x+Math.sin(a)*1.24,y+.015,z+1.23-Math.cos(a)*1.27,.067,.025,.88).rotation.y=-a;
          }
          for(let i=-2;i<=2;i++){
            part(ball,i%2?4:3,x+i*w*.17,y-.21,z+1.57,w*.124,.21,.32);
          }
          part(ball,0,x,y-.54,z,w*.42,.4,1.29);
          if(j%2===1){
            part(ball,0,x,(y-.48)/2,z,.58,y*.55,.56);
            for(let i=0;i<3;i++)part(ball,i%2?1:2,x+.39*Math.sin(i*4),y*(i+1)*.19,z,.92,.22,.86);
          }
        });
        api.scenery(rock);
      }

      // A side route in Under the Waves. The main ribbon path and three
      // required lights stay separate. The crew may split up or switch jobs.
      function pearlRun(school){
        const sea=state.reef={rings:[],credit:[0,0,0,0],count:0,high:0,pearl:0};
        const gold=0xffc348,foam=0x9ffff5,blue=0x197189;
        const lane=16.1;
        const shell=new T.Group();shell.position.set(13.5,.42,-18);api.add(shell);
        const lid=new T.Group();shell.add(lid);lid.position.z=-1.1;
        for(const side of [-1,1]){
          for(let i=-3;i<=3;i++){
            const a=i*.26;
            const leaf=orb(.99*Math.sin(a),side*.17,1.25*Math.cos(a)-(side<0?1.1:0),.53,
              i%2?0xe58691:0xffb79d,side<0?shell:lid);
            leaf.scale.set(.7,.4,2.16);leaf.rotation.y=a;
          }
        }
        const pearl=sea.gem=orb(0,.68,.2,.61,0xfff6ed,shell);
        pearl.material.shininess=96;pearl.visible=false;
        sign(10.25,0,17.5,'Pearl Run','Five rings for a pearl');
        // A scalloped reef wall behind the finish leaves the playable lane clear.
        const shelf=new T.Group();
        const paints=[0x22465f,0x2b6679,0x4193a0,0x6db9aa].map(color=>new T.MeshPhongMaterial({color}));
        const shape=new T.SphereGeometry(1,10,7);
        for(let i=0;i<14;i++){
          const x=-18+3.1*i,h=2.65+1.35*Math.cos(i*2.51);
          for(let k=0;k<4;k++){
            const m=new T.Mesh(shape,paints[k]);shelf.add(m);
            m.position.set(x+.62*Math.sin(k),h*k*.43,-33.7+.27*k);
            m.scale.set(3.3-k*.44,k===3 ? .5 :1.65,2.45-.29*k);
          }
        }
        api.scenery(shelf);
        const flow=box(lane,.035,0,8.4,.06,39,0x237f92);
        flow.material.transparent=true;flow.material.opacity=.89;
        // Arrowheads show the next turn even under gentle motion.
        const positions=[[15,16],[18.1,9],[13.6,2],[18.1,-5],[13.6,-12]];
        for(const [i,[x,z]] of positions.entries()){
          const jump=i===1||i===3;
          const hoop=mesh(new T.TorusGeometry(1.66,.118,7,32),gold,x,1.48,z);
          hoop.material.emissive.setHex(0x925120);
          const halo=disc(x,.13,z,1.62,.07,blue);
          const top=jump?mesh(new T.TorusGeometry(.69,.084,7,24),gold,x,3.73,z):null;
          if(top)top.material.emissive.setHex(0xb3610b);
          const ring={x,z,hoop,halo,top,taken:false,bonus:false};
          sea.rings.push(ring);
          const [nx,nz]=positions[i+1]||[13.5,-18];
          const a=Math.atan2(x-nx,z-nz);
          for(const f of [.38,.62])for(const d of [-1,1]){
            const bar=box(x+(nx-x)*f+d*.34*Math.cos(a),.154,z+(nz-z)*f-d*.34*Math.sin(a),.94,.046,.19,foam);
            bar.rotation.y=a-d*.65;
          }
        }
        // Five fish peel away from the reef, follow whoever touched their
        // hoop, then gather at the shell. No animal needs to be herded.
        function collect(r,p){
          r.taken=true;r.leader=p;sea.count++;sea.credit[p.slot]++;
          r.hoop.material.color.setHex(foam);r.hoop.material.emissive.setHex(0x186667);
          r.halo.material.color.setHex(0x55c2ad);
          api.sfx('pickup');p.happyT=.55;api.puff(r.x,1.1,r.z,foam,7);
          if(sea.count===1)api.toast('Jump through both small rings for gold!',2100);
        }
        // A broad ray is the moving platform. Its body carries all riders,
        // its fins sit below the deck. Walking off is always safe.
        const ride=sea.ride={fraction:0,phase:'waiting',hold:0};
        const startZ=-18,endZ=18;
        const car=ride.car=api.mover({w:3.5,d:3.2,h:.26,color:blue,path:()=>{
          const u=ride.fraction;
          return [17.8-4*u,.02+3.1*Math.sin(Math.PI*u),startZ+(endZ-startZ)*u];
        }});
        const body=car.mesh;body.visible=false;car.platform.on=false;
        // Only the ray silhouette is visible, not its rectangular collider.
        body.material.visible=false;
        const skin=0x375193;
        orb(0,-.1,0,1,skin,body).scale.set(2.22,.37,2.13);
        const trim=orb(0,-.2,.06,1,0xccebf4,body);trim.scale.set(2.27,.31,2.18);
        const fins=[];
        for(const d of [-1,1]){
          const fin=new T.Group();body.add(fin);fin.position.set(d*1.48,.07,0);
          const wing=mesh(new T.ConeGeometry(1.47,2.32,10),skin,d*1.02,0,0,fin);
          wing.rotation.z=-d*Math.PI/2;wing.scale.x=.15;
          orb(d*.95,.04,.11,.53,0x6fa6df,fin).scale.set(1.52,.27,.83);
          fins.push({d,fin});
          orb(1.22*d,.16,1.37,.33,0xc7eaea,body);
          orb(1.22*d,.25,1.6,.19,0x152337,body);
          for(let j=0;j<4;j++)orb(d*(1+.23*Math.sin(j)),.213,-1.23+j*.56,.099,foam,body);
          box(d*.35,.28,0,.93,.05,.19,gold,body).rotation.y=d*.59;
        }
        const tail=mesh(new T.ConeGeometry(.16,2.9,8),skin,0,.025,-3,body);tail.rotation.x=-Math.PI/2;
        function ferry(dt,t,team){
          const riders=team.some(p=>p.onGround&&p.standingOn===car.platform&&!p.carriedBy);
          // Fold each gate into a floor marker once the shoal is home.
          // High rings left for a second pass remain over their marker.
          for(const r of sea.rings){
            r.hoop.rotation.x=S.gentleMotion?Math.PI/2:Math.min(Math.PI/2,r.hoop.rotation.x+dt*3);
            r.hoop.position.y=.21+1.27*Math.cos(r.hoop.rotation.x);
          }
          for(const {d,fin} of fins)fin.rotation.z=d*(S.gentleMotion?0:.24*Math.sin(t*4));
          tail.rotation.z=S.gentleMotion?0:.12*Math.sin(t*4);
          if(ride.phase==='waiting'){
            if(riders&&!ride.seen){ride.seen=true;api.toast('Stand still to ride back!',1550);}
            // Walking across the back is not a request to leave.
            const ready=team.some(p=>p.onGround&&p.standingOn===car.platform&&
              Math.hypot(p.vel.x,p.vel.z)<.55&&!p.carriedBy);
            ride.hold=ready?ride.hold+dt:0;
            if(ride.hold>.65){ride.phase='sailing';ride.hold=.78;api.sfx('jump');}
          }else if(ride.phase==='sailing'){
            ride.hold=riders ? .78 : ride.hold-dt;
            if(!riders&&ride.hold<=0){ride.phase='return';return;}
            ride.fraction=Math.min(1,ride.fraction+dt/4.6);
            if(ride.fraction===1){ride.phase='landed';ride.hold=1.35;api.toast(state.found===3?'Hop off and enter the room!':'Hop off and find the lights!',1800);}
          }else if(ride.phase==='landed'){
            ride.hold=riders?1.35:ride.hold-dt;
            if(ride.hold<=0)ride.phase='return';
          }else{
            // The empty ray swims back under the trail, with no collision.
            if(riders){ride.phase='landed';ride.hold=1.35;return;}
            car.platform.on=false;body.visible=false;
            ride.fraction=0;ride.phase='reset';ride.hold=1;
          }
        }
        actions.push((dt,t,team)=>{
          const before=sea.count,high=sea.high;
          for(const p of team){
            if(p.carriedBy||p.seat||p.standingOn===car.platform)continue;
            const {x,y,z}=p.pos;
            if(x<11.85||x>20.6||z>18||z< -14.5)continue;
            // Swim with the current. Letting go, walking back or leaving the
            // strip cancels the push. It never carries a child past the end.
            if(sea.count&&p.vel.z< -2&&z<15&&z> -12&&y<1.2)api.push(p,0,-2.35,dt);
            for(const r of sea.rings){
              if(Math.abs(x-r.x)>1.48||Math.abs(z-r.z)>.96||y>3.8)continue;
              if(!r.taken)collect(r,p);
              // A bubble under a small hoop carries even a quick jump to
              // full height. Never launch a walker or stack upward impulses.
              if(r.top&&!r.bonus&&!p.onGround&&!p.sprung&&p.vel.y>0&&y<.7&&Math.abs(x-r.x)<1.11){
                p.sprung=true;api.puff(x,y+.15,z,foam,6);
              }
              if(r.top&&!r.bonus&&!p.onGround&&y>=1.54&&Math.abs(x-r.x)<1.11){
                r.bonus=true;r.top.visible=false;sea.high++;
                api.sfx('build');api.puff(r.x,3.73,r.z,gold,9);
              }
            }
          }
          if(sea.count!==before||high!==sea.high){
            if(sea.count===5){
              const grade=sea.high===2?2:1;
              if(grade>sea.pearl){
                sea.pearl=grade;pearl.visible=true;
                pearl.material.color.setHex(grade===2?gold:0xfff7ef);
                pearl.material.emissive.setHex(grade===2?0xaa6908:0x625478);
                api.toast(grade===2?'Gold pearl! Hop on the ray to ride back.':'Pearl found! Ride the ray back.',2400);
                api.puff(13.5,1.4,-18,gold,12);
              }
            }
            api.refreshHUD();
          }
          if(sea.pearl){
            lid.rotation.x=S.gentleMotion?-1.18:Math.max(-1.18,lid.rotation.x-dt*2.5);
            if(ride.phase==='reset'){
              ride.hold-=dt;
              if(ride.hold<=0)ride.phase='waiting';
            }
            if(ride.phase!=='reset'){
              body.visible=true;car.platform.on=true;ferry(dt,t,team);
            }
          }
          sea.rings.forEach((r,i)=>{
            if(!r.taken)return;
            const item=school[i];
            const p=r.leader,home=sea.pearl||!p.joined||p.bubble;
            const a=i*1.27+(S.gentleMotion?0:t*.92);
            const x=(home?13.5:p.pos.x)+1.9*Math.cos(a),z=(home?-18:p.pos.z)+1.6*Math.sin(a);
            const fish=item.fish;
            const delta=Math.min(1,dt*4);
            fish.position.x+=(x-fish.position.x)*delta;
            fish.position.y+=((home?1.85:p.pos.y+1.2)+.34*Math.sin(a)-fish.position.y)*delta;
            fish.position.z+=(z-fish.position.z)*delta;
            fish.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));
            fish.userData.fin.rotation.y=S.gentleMotion?0:.28*Math.sin(t*9+i);
          });
        });
      }

      function prize(x,y,z,c=0xffb639){
        const g=new T.Group();api.add(g);g.position.set(x,y,z);
        const jewel=mesh(new T.OctahedronGeometry(.62),c,0,0,0,g);jewel.material.emissive.setHex(0x633305);
        const band=mesh(new T.TorusGeometry(.71,.047,6,28),0xffeda6,0,0,0,g);
        actions.push((dt,t)=>{g.rotation.y=t*2;g.position.y=y+.12*Math.sin(t*3+x);band.rotation.x=t*.85;});
        return g;
      }
      function inside(p,x,y,z,r=1.65,dy=1.35){return Math.hypot(p.pos.x-x,p.pos.z-z)<r&&Math.abs(p.pos.y-y)<dy;}
      function win(o,p){
        if(o.got)return;
        o.got=true;o.obj.visible=false;state.found++;
        api.sfx('pickup');api.puff(o.x,o.y+.6,o.z,0xffc461,7);
        if(p){p.happyT=.8;api.servant(p,1,'for helping the team!');}
        api.task('outing');
      }
      function add(x,y,z,obj,rule,ordered=false){
        const o={x,y,z,obj,rule,ordered};goals.push(o);return o;
      }
      // Cliffside Climb. The flag route keeps the original coordinates. The
      // team can take turns landing in the center, or one child can do it all.
      // Scenery stays behind the course or flush with a real landing. Batch
      // all the little tiles, reeds and trim into one draw per shape.
      function festivalYard(){
        const batch=new Map(),dummy=new T.Object3D();
        function put(type,c,x,y,z,w,h,d,yaw=0,roll=0){
          if(!batch.has(type))batch.set(type,[]);
          dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,yaw,roll);
          dummy.updateMatrix();batch.get(type).push([dummy.matrix.clone(),c]);
        }
        const beam=(...args)=>put('box',...args),round=(...args)=>put('disc',...args);
        const wood=0x855333,linen=0xffeac1,clay=0xbf6242,teal=0x1c8585,straw=0xe6a938;
        const tile=colors[(rank+world)%5];
        function stand(x,z,dye,s=1){
          beam(wood,x,1.1*s,z,4.8*s,2.2*s,2.6*s);
          beam(0x452c34,x,1.46*s,z+1.32*s,4.35*s,1.24*s,.16);
          beam(straw,x,.93*s,z+1.52*s,4.88*s,.16*s,.76*s);
          for(let j=-3;j<=3;j++){
            const xx=x+j*.674*s;
            beam(j%2?dye:linen,xx,2.38*s,z,.68*s,.26*s,3.75*s);
            beam(j%2?dye:linen,xx,2.15*s,z+1.82*s,.674*s,.35*s,.13);
            round(colors[(j+4)%5],xx,1.39*s,z+1.36*s,.45*s,.78*s,.45*s);
          }
        }
        function house(x,z,h){
          beam(0xd5a76c,x,h*.5,z,3.95,h,4.28);
          beam(linen,x,h,z,4.16,.37,4.51);
          beam(0xcd9158,x,h+.31,z-1.58,3.68,.33,.36);
          beam(wood,x,1.1,z+2.17,1.33,2.23,.14);
          if(h>3.5)for(const d of [-1,1]){
            beam(0x56383a,x+d,h-.99,z+2.15,.83,1.05,.1);
            beam(teal,x+d,h-1.53,z+2.21,.96,.18,.19);
            beam(0xf3ca7b,x+d,h-.99,z+2.25,.09,1.08,.15);
          }
        }
        function mill(x,z){
          put('pot',0xf6ce8b,x,2.24,z,3.75,4.52,3.75);
          put('roof',clay,x,5.35,z,3.97,2.24,3.97);
          round(wood,x,4.22,z+1.9,.57,.52,.55);
          for(let j=0;j<4;j++){
            const a=.52+j*Math.PI/2;
            beam(wood,x-Math.sin(a)*1.7,4.22+Math.cos(a)*1.7,z+1.9,.16,3.52,.18,0,a);
            beam(linen,x-Math.sin(a)*2.28,4.22+Math.cos(a)*2.28,z+1.84,.83,2.12,.1,0,a);
          }
        }
        if(key==='relay'){
          for(let i=0;i<7;i++)for(const sign of [-1,1])
            house(sign*(12+(i%2)*1.2),9-i*4.8,2.51+(i*7+rank)%5);
          for(let i=-2;i<=2;i++)house(i*4.5,-25,5+(i+4+rank)%4);
          for(const g of goals){
            const w=3.9-.19*rank,d=3.5-.08*rank;
            for(const sign of [-1,1]){
              beam(wood,g.x+sign*(w/2-.32),g.y*.45,g.z-.85,.22,g.y*.88,.22);
              beam(linen,g.x+sign*(w/2-.08),g.y+.03,g.z,.13,.07,d);
            }
            for(let j=0;j<6;j++)
              beam(j%2?clay:straw,g.x+(j-2.5)*w/6,g.y-.27,g.z+d/2,w/6,.25,.17);
          }
        }else if(key==='caravan'){
          // Show the bend before it is the next goal. Arrows remain on
          // the sand when an arch disappears behind the rider.
          let from={x:0,z:17};
          for(const g of goals){
            const dx=g.x-from.x,dz=g.z-from.z,yaw=Math.atan2(dx,dz);
            const count=Math.ceil(Math.hypot(dx,dz)/2.55);
            for(let i=0;i<count;i++){
              const x=from.x+dx*i/count,z=from.z+dz*i/count;
              for(const side of [-1,1]){
                const xx=x+side*Math.cos(yaw)*.34,zz=z-side*Math.sin(yaw)*.34;
                beam(g.hop?teal:0xa15527,xx,.039,zz,1.02,.066,.22,yaw-side*.6);
                round(linen,x+side*Math.cos(yaw)*3.45,.038,z-side*Math.sin(yaw)*3.45,.36,.066,.36);
              }
            }
            from=g;
          }
          for(let i=-2;i<=2;i++)stand(i*5.4,-30,colors[(i+2+rank)%5]);
          api.camZone({minX:-21,maxX:21,minZ:-31,maxZ:22,height:15,back:10});
        }else if(key==='harvest'){
          mill(-8,-24);mill(9,-25);
          for(const d of [-1,1])for(let i=0;i<38;i++)for(let j=0;j<4;j++){
            const x=d*(11+j*1.27+.25*Math.sin(i)),z=15-i*.96;
            const h=1+.23*Math.sin(i*11+j*7);
            beam(0xa9833e,x,h/2,z,.085,h,.085);
            put('fruit',i%3?straw:0xf9d675,x,h,z,.39,.68,.36,0,Math.sin(i)*.21);
          }
          for(const g of goals)if(g.y)beam(wood,g.x,g.y*.46,g.z,3.27,g.y*.9,3.09);
        }else if(key==='flock'){
          for(const p of state.pens){
            for(let j=0;j<13;j++){
              const a=(j-6)*.288,x=p.x+p.r*Math.sin(a),z=p.z-p.r*Math.cos(a);
              round(wood,x,.54,z,.23,1.09,.23);
              round(linen,x,1.11,z,.235,.11,.235);
              if(j<12)for(const h of [.34,.81])beam(h>.6?p.color:0xdfac62,
                p.x+p.r*Math.sin(a+.144),h,p.z-p.r*Math.cos(a+.144),p.r*.29,.14,.125,-a-.144);
            }
          }
          mill(-9,-26);stand(1,-26,teal);stand(7,-25,tile);
        }else if(key==='fish'){
          for(const {x,z} of state.pools){
            round(0x31a89b,x,.077,z-2,9.74,.023,9.74);
            round(0x247b99,x,.093,z-2,8.54,.02,8.54);
            for(let j=-3;j<=3;j++)beam(j%2?0xb57036:0xcf9555,x+j*.73,.11,z+3.9,.694,.15,3.8);
            for(const side of [-1,1])for(const k of [2.24,5.4]){
              round(wood,x+side*2.56,.44,z+k,.29,.88,.29);
              round(linen,x+side*2.56,.78,z+k,.3,.1,.3);
            }
            for(let j=-6;j<=6;j++){
              const a=j*.265,xx=x+5*Math.sin(a),zz=z-2-5*Math.cos(a);
              put('fruit',j%2?0xaa9677:0x7c8f74,xx,.17,zz,1.32,.66,.93,a);
              for(let k=-1;k<=1;k++)put('roof',k?0x68903d:0x8db345,xx+k*.31,.65,zz-.23,.31,1.38+.3*Math.sin(j),.31,a,k*.27);
              if(j%3===0)round(0x5aba69,x+3.58*Math.sin(a),.14,z-2-3.58*Math.cos(a),1.14,.052,.91);
            }
          }
          stand(0,-15,teal);stand(-6,-15,clay);
        }else if(key==='pots'||key==='treasure'){
          for(let i=-2;i<=2;i++)stand(i*5.69,-20,colors[(i+rank+2)%5]);
          if(key==='pots'){
            for(const goal of goals){
              round(0x965335,goal.x,.024,goal.z,1.88,.045,1.88);
              round(linen,goal.x,.052,goal.z,1.7,.035,1.7);
            }
          }else{
            for(const g of goals){
              if(g.y)beam(wood,g.x,g.y*.47,g.z,3.04,g.y*.9,3.02);
              else for(let j=-2;j<=2;j++)beam(Math.abs(j)===1?linen:tile,g.x,.047,g.z+j*.48,2.71,.063,.48);
            }
          }
        }
        const geom={
          box:()=>new T.BoxGeometry(),disc:()=>new T.CylinderGeometry(.5,.5,1,14),
          pot:()=>new T.CylinderGeometry(.31,.5,1,14),roof:()=>new T.ConeGeometry(.5,1,10),
          fruit:()=>new T.IcosahedronGeometry(.5,0)
        };
        for(const [type,rows] of batch){
          const instance=new T.InstancedMesh(geom[type](),new T.MeshLambertMaterial(),rows.length);
          rows.forEach(([m,c],i)=>{instance.setMatrixAt(i,m);instance.setColorAt(i,new T.Color(c));});
          instance.receiveShadow=true;api.add(instance);
        }
      }
      function cliffClimb(){
        const climb=state.climb={suns:0,flags:[],ladders:[],credit:[0,0,0,0]};
        const paths=[
          Array.from({length:8},(_,j)=>Math.sin(j*.87)*2.85),
          [0,-2.7,-4.1,-1.5,1.35,3.8,1.2,-1.6],
          [0,2.9,0,-2.8,-.1,2.7,0,-2.85],
          [0,-2.7,-4.3,-1.55,1.3,4.1,2.4,-.6],
          [0,2.8,0,-2.95,0,2.85,0,-3]
        ];
        const rises=[
          [.85,1.52,2.19,2.86,3.53,4.2,4.87,5.54],
          [.9,1.8,2.3,2.6,3.65,4.1,4.8,5.8],
          [.78,1.6,2.46,2,3.16,4.36,4.1,5.33],
          [.9,2.1,3.3,2.74,3.96,5.12,4.5,5.68],
          [1.12,2.36,3.53,2.9,4.13,5.4,5.05,6.33]
        ];
        l.artDirection={...l.artDirection,checkpointSigns:false};
        const scenery=new T.Group(),fired=0xe16a37,sky=0x168987,cream=0xffedb0;
        const bronze=api.mat(0x935329),brass=api.mat(0xf7b644),umbra=api.mat(0x493230);
        const materials=new Map();
        const ink=c=>{
          if(!materials.has(c))materials.set(c,api.mat(c));
          return materials.get(c);
        };
        const solid=(geo,m,x,y,z,parent=scenery)=>{
          const item=new T.Mesh(geo,m);item.position.set(x,y,z);parent.add(item);return item;
        };
        const beam=(x,y,z,w,h,d,m,parent)=>solid(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
        const cap=(x,y,z,r,h,m,ratio=1)=>solid(new T.CylinderGeometry(r,r*ratio,h,8),m,x,y,z);
        // These two ladders roll out only after the family has reached the
        // matching top. Each climber has an independent progress clock.
        function ladder(flag){
          const {x,y,z,side}=flag,edge=x+side*2.06;
          const line=new T.Group();line.position.set(edge,y+.05,z);
          for(const dz of [-.52,.52]){
            beam(0,-y/2,dz,.08,y+.2,.08,bronze,line);
            beam(0,0,dz,.17,.24,.17,brass,line);
          }
          for(let i=0;i<Math.floor(y/.39);i++)beam(0,-.26-i*.39,0,.15,.13,1.16,ink(cream),line);
          api.scenery(line);line.visible=false;
          const base=new T.Group();base.position.set(edge+side*.95,.035,z);
          beam(0,0,0,1.65,.04,1.92,ink(sky),base);
          for(const dz of [-.8,.8])beam(0,.026,dz,1.6,.03,.095,ink(cream),base);
          for(const dz of [-1,1])beam(0,.04,dz*.23,.17,.036,.67,ink(cream),base).rotation.y=-side*dz*.72;
          api.scenery(base);base.visible=false;
          const climbUp={line,base,flag,x:edge+side*.86,z};
          climb.ladders.push(climbUp);
          climbUp.action=api.interact({x:climbUp.x,z,y:0,r:1.85,vRange:.73,priority:3,
            label:'Climb back up',available:p=>flag.goal.got&&!p.seat&&!p.carriedBy&&!p.carrying,
            can:p=>p.onGround||'Land by the ladder first.',
            use(p){
              if(!flag.goal.got||p.seat||p.bubble||!p.onGround)return;
              const start=p.pos.clone(),at=api.time,span=.55+.14*y;
              const lane=(p.slot%2?1:-1)*.36;
              p.standingOn=null;p.jumpBuf=0;p.vel.set(0,0,0);api.sfx('rope');
              p.seat=()=>{
                const t=Math.min(1,(api.time-at)/span),u=Math.min(1,t*5);
                const over=Math.max(0,(t-.74)/.26);
                if(t===1){
                  p.seat=null;p.pos.set(x+side*.86,y,z+lane);
                  p.vel.set(0,0,0);p.onGround=true;p.standingOn=flag.pl;
                  p.fallPeak=y;p.fallPrev=p.pos.clone();p.lastSafe.copy(p.pos);
                  return null;
                }
                return [start.x+(edge+side*.51-start.x)*u-side*1.71*over,
                  y*Math.max(0,Math.min(1,(t-.16)/.58))+.24*Math.sin(Math.PI*over),
                  start.z+(z+lane-start.z)*u,-side*Math.PI/2];
              };
            }
          });
        }
        function raise(flag,p){
          const j=flag.id;
          flag.at=S.time;p.happyT=.54;
          if(flag.ladder){
            flag.ladder.line.visible=flag.ladder.base.visible=true;
            if(climb.suns!==3)api.toast('Ladder open! Climb back up if you fall.',2200);
          }
          api.bell(j%3);
        }
        function light(flag,p){
          flag.sun=true;flag.light.material.color.setHex(0xffd757);
          climb.suns++;climb.credit[p.slot]++;
          flag.target.material.color.setHex(0x267969);
          api.puff(flag.x,flag.y+.22,flag.z,0xffdf69,8);
          api.bell(2,.12);
          if(flag.goal.got)api.refreshHUD();
          if(climb.suns===3){
            api.toast('Sun badge earned for the Games tent!',2400);
            api.bell(0,.35);api.bell(1,.5);api.bell(2,.65);
          }
        }
        for(let j=0;j<8;j++){
          const x=paths[rank][j],z=14-4.3*j,y=rises[rank][j],side=x<0?-1:1;
          const a=api.box({x,z,w:3.9,d:3.5,h:y,tex:'stone',house:false,color:j%2?0xbe754a:0xb55c36,aimPad:true});
          const dx=rank>1&&j!==0?(j%2?1:-1)*(.2+.095*rank):0;
          const dz=rank===4&&j%3===1?-.46:0;
          const ledge={id:j,x,y,z,dx,dz,side,pl:a.platform,at:null,sun:false};
          climb.flags.push(ledge);
          // Each stripe is a landing lip. Strata below it turn the floating
          // blocks into solid outcrops without enlarging their footprint.
          const stripe=ink(j%2?sky:fired);
          for(const [drop,h,m] of [[.12,.17,stripe],[.29,.085,ink(cream)],[.41,.08,bronze]]){
            beam(x,y-drop,z,3.94,h,3.54,m);
          }
          for(let k=1;k<y-.5;k+=1.12)beam(x,k,z,3.922,.09,3.522,ink(0x9c5736));
          const postX=x+side*1.76,postZ=z-1.45;
          cap(postX,y+.95,postZ,.046,1.95,umbra);
          cap(postX,y+1.98,postZ,.10,.14,brass);
          const flag=ledge.cloth=new T.Group();flag.position.set(postX,y+.17,postZ);api.add(flag);
          const cloth=new T.BufferGeometry();
          cloth.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.72,0,side*1.12,.43,0],3));
          flag.add(new T.Mesh(cloth,new T.MeshBasicMaterial({color:j%2?sky:fired,side:T.DoubleSide})));
          ledge.light=orb(side*.31,.39,.015,.115,cream,flag);ledge.light.scale.z=.32;
          const tx=x+dx,tz=z+dz;
          ledge.target=disc(tx,y+.027,tz,.91-.07*rank,.034,0xffba36);
          cap(tx,y+.055,tz,.73-.07*rank,.018,umbra);
          cap(tx,y+.075,tz,.59-.07*rank,.02,brass);
          for(let i=0;i<8;i++){
            const angle=i*Math.PI/4;
            beam(tx+Math.sin(angle)*(1.05-.07*rank),y+.038,tz+Math.cos(angle)*(1.05-.07*rank),.12,.025,.24,ink(cream)).rotation.y=angle;
          }
          // A flat halo marks the next landing. An upright hoop would
          // invite a fly-through, which doesn't raise a flag.
          const halo=new T.Mesh(new T.RingGeometry(1.25,1.36,32),
            new T.MeshBasicMaterial({color:0xfff5a6}));
          halo.rotation.x=-Math.PI/2;halo.position.set(x,y+.046,z);api.add(halo);
          const goal=ledge.goal=add(tx,y,tz,halo,
            p=>p.onGround&&!p.carriedBy&&!p.seat&&p.standingOn===a.platform&&(!rank||Math.hypot(p.pos.x-x,p.pos.z-z)<2.3-.22*rank),true);
          goal.onWin=p=>raise(ledge,p);
          if(j===2||j===5){
            ladder(ledge);ledge.ladder=climb.ladders[climb.ladders.length-1];
          }
        }
        // Layered sandstone and trees frame the route. The flat
        // floor is always available for walking back to a raised ladder.
        for(const side of [-1,1]){
          for(let n=0;n<9;n++){
            const z=18-n*5.25+side*.6,x=side*(15.1+Math.cos(n*2.5)*1.35),h=1.1+((n+side+1)%4)*.99;
            const r=1.42+.29*Math.sin(n*3.1+side);
            cap(x,h*.5,z,r,h,ink(n%2?0xbd7553:0xd28b59),1.26);
            cap(x,h+.14,z,r*1.08,.35,ink(0xe9af72),1.03);
            cap(x,h*.77,z,r*1.1,.16,ink(0x944b3c));
            cap(x-side*.76,h+.31,z+.45,r*.32,.24,ink(0xd09054),1.32);
            if(n%3)cap(x+side*1.05,.54,z+1.45,r*.65,1.08,ink(0xde995f),1.4);
          }
          for(const z of [15,1,-13,-24])api.tree(side*11.6,z,.82);
        }
        api.scenery(scenery);
        sign(-6.4,0,14,'Raise the flags','Aim for the centers');
        actions.push((dt,t,team)=>{
          for(const flag of climb.flags){
            const age=flag.at===null?0:S.gentleMotion?1:Math.min(1,(t-flag.at)*3);
            flag.cloth.position.y=flag.y+.15+1.03*age;
            if(!S.gentleMotion)flag.cloth.rotation.y=Math.sin(t*3+flag.id)*.17;
            if(flag.ladder)flag.ladder.line.scale.y=Math.max(.01,age);
            if(flag.sun||flag.id>state.found)continue;
            // Credit only the first contact of a jump, never just standing,
            // walking across the center or riding up the recovery ladder.
            const hit=team.find(p=>p.aimTouch===flag.pl&&p.aimAt===t&&
              p.standingOn===flag.pl&&Math.hypot(p.pos.x-flag.x-flag.dx,p.pos.z-flag.z-flag.dz)<=.91-.07*rank);
            if(hit)light(flag,hit);
          }
        });
      }
      // A camp game with a fictional drummer. Watch a short phrase, then
      // copy it at your own speed. Any sibling may answer the next beat.
      function echoCircle(){
        const x=-4.12,z=17.12;
        const dancer=api.storyPerson(0x118785,0xfac359,1.44,{age:'child',skin:0xab6344,register:false});
        dancer.position.set(x-1.34,.085,z-.1);api.add(dancer);
        const focus=api.camZone({minX:x+4,maxX:x+3,minZ:z-2.5,maxZ:z+2.5,
          height:5.2,back:7.9,focus:[x-.45,.26,z+1.08],pull:.61});
        const actor=dancer.userData.storyActor;
        const drum=state.echo={dancer,phase:'idle',round:0,step:0,hint:'',clock:0,
          lit:save.campEcho===true,credit:[0,0,0,0],songs:0,contacts:0};
        const tunes=[['drum','jump'],['jump','drum','drum'],['drum','jump','jump','drum']];
        const colors=[0xff9653,0x52ded3,0xffd540],lamps=[];
        const stage=new T.Group();stage.position.set(x,0,z);api.add(stage);
        disc(0,.025,0,2.16,.046,0x8c4229,stage);
        disc(0,.056,0,2.03,.033,0xf4c85d,stage);
        disc(0,.078,0,1.92,.023,0xa73737,stage);
        disc(0,.095,0,1.55,.022,0x267575,stage);
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;
          box(Math.sin(a)*1.74,.105,Math.cos(a)*1.74,.22,.025,.22,0xffdb90,stage).rotation.y=a+Math.PI/4;
        }
        const shell=new T.Group();stage.add(shell);shell.position.set(-.68,.09,-.62);
        disc(0,.38,0,.355,.76,0x993d25,shell);
        for(const y of [.095,.705])disc(0,y,0,.389,.088,0xffbc43,shell);
        const hide=disc(0,.79,0,.369,.085,0xffe6ad,shell);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          const group=new T.Group();group.rotation.y=a;shell.add(group);
          box(0,.4,.36,.036,.62,.035,0xffebb1,group).rotation.z=i%2?.45:-.45;
        }
        for(const d of [-1,1]){
          disc(d*1.88,1.58,-1.63,.062,3.16,0x713f2c,stage);
          orb(d*1.88,3.2,-1.63,.115,0xffba46,stage);
        }
        box(0,3.1,-1.63,3.8,.077,.08,0x713f2c,stage);
        for(let j=0;j<3;j++){
          const u=(j-1)*1.21;
          const lamp=new T.Group();lamp.position.set(u,3.1,-1.63);stage.add(lamp);
          disc(0,-.14,0,.022,.27,0x764124,lamp);
          const shade=orb(0,-.48,0,.28,colors[j],lamp);shade.scale.y=1.19;
          for(const h of [-.21,-.75])disc(0,h,0,.18,.072,0x794220,lamp);
          const fringe=disc(0,-.91,0,.044,.22,0xfdb635,lamp);
          lamps.push({lamp,shade,fringe});
        }
        const pad=api.interact({x,y:0,z,r:2.07,vRange:1.42,priority:3,
          pose:'reach',poseAt:[x-.68,.94,z-.62],
          available:p=>!p.riding&&!p.carriedBy&&!p.carrying&&!p.holding&&!p.seat,
          label:()=>drum.phase==='idle'?'Play with Neri':drum.phase==='bow'?'High five Neri':'Tap the drum',
          status:p=>drum.phase==='show'?drum.hint:
            drum.phase==='copy'&&beat()==='jump'?jumpTip(p):
            drum.phase==='bow'&&S.palmPairs?.some(pair=>pair.actor===dancer)?'High five!':
            drum.phase==='bow'&&p&&Math.abs(Math.hypot(p.pos.x-dancer.position.x,p.pos.z-dancer.position.z)-1.34)>.42?'Stand in the middle of the rug':null,
          use(p){
            if(!p.onGround)return;
            if(drum.phase==='idle'){drum.round=0;drum.credit.fill(0);show();return;}
            if(drum.phase==='bow'){
              if(!p.palmPair&&!api.highFive(p,dancer,()=>{drum.contacts++;api.bell(2);})){
                api.toast('Stand on the middle of the rug.',1400);
              }
              return;
            }
            answer(p,'drum');
          }
        });
        function jumpTip(p){
          if(p?.device==='vpt')return 'Tap Jump!';
          const button=p?.device==='kb1'?'Space':p?.device==='kb2'?'Enter':'A';
          return 'Press '+button+' to jump!';
        }
        const near=p=>Math.hypot(p.pos.x-x,p.pos.z-z)<pad.r&&!p.riding&&!p.seat&&!p.carriedBy&&!p.carrying;
        const beat=()=>tunes[drum.round]?.[drum.step];
        const describe=a=>a==='drum'?'Drum':'Jump';
        function text(h){if(h!==drum.hint){drum.hint=h;api.refreshHUD();}}
        l.playHint=()=>drum.hint;
        function show(){
          drum.phase='show';drum.clock=.39;drum.step=0;drum.sample=null;
          text('Watch Neri · '+(drum.round+1)+' of 3');
        }
        function sound(kind){
          if(kind==='jump')api.bell(drum.round);
          else {api.drumBeat(drum.round);drum.hit=.28;}
        }
        function copyHint(){
          const pattern=tunes[drum.round].map((a,i)=>i<drum.step?'✓':describe(a));
          text('Your turn · '+pattern.join('  '));
        }
        function answer(p,kind){
          if(drum.phase!=='copy'||drum.wait>0||kind!==beat())return;
          drum.wait=.17;drum.credit[p.slot]++;p.happyT=.68;
          sound(kind);drum.step++;
          if(drum.step<tunes[drum.round].length){copyHint();return;}
          const i=drum.round;
          if(!S.gentleMotion)api.puff(x+(i-1)*1.21,2.62,z-1.63,colors[i],6);
          if(i<2){
            drum.round++;show();drum.clock=.95;return;
          }
          drum.songs++;drum.phase='bow';drum.clock=6;
          const stored=SQ.outing.lightDrums();
          drum.lit=true;
          text(stored?'Three lanterns lit!':'Lanterns lit for this visit');
          SQ.outing.playPhrase(p.role.id,0,true);
        }
        l.onTakeoff=p=>{if(near(p)&&!p.holding)answer(p,'jump');};
        actions.push((dt,t,team)=>{
          const here=team.filter(near),quiet=S.gentleMotion;
          drum.here=here.length>0;
          // Ease into a closer view only if the whole group has come to play.
          focus.minX=!quiet&&drum.phase!=='idle'&&here.length===team.length&&here.length?x-3:x+4;
          drum.wait=Math.max(0,(drum.wait||0)-dt);
          drum.hit=Math.max(0,(drum.hit||0)-dt);
          drum.clock-=dt;
          if((drum.phase==='bow'&&drum.clock<=0)||
             (!team.some(p=>Math.hypot(p.pos.x-x,p.pos.z-z)<3.4)&&drum.phase!=='idle')){
            drum.phase='idle';drum.sample=null;drum.round=0;text('');
          }
          if(drum.phase==='show'&&drum.clock<=0){
            if(drum.step===tunes[drum.round].length){
              drum.phase='copy';drum.step=0;drum.sample=null;copyHint();
            }else{
              drum.sample=beat();sound(drum.sample);drum.step++;drum.clock=.78;
              text('Neri · '+tunes[drum.round].slice(0,drum.step).map(describe).join('  '));
            }
          }
          const showing=drum.phase==='show'&&drum.sample;
          const k=showing?Math.sin(Math.PI*Math.max(0,Math.min(1,drum.clock/.78))):0;
          const jump=showing==='jump',bow=drum.phase==='bow';
          const hi=here.some(p=>p.palmPair?.actor===dancer);
          dancer.position.y=.085+(quiet||!jump?0:k*.85);
          if(!hi)dancer.rotation.y=showing==='drum'?2.18:.88;
          api.posePerson(dancer,{dt,cheer:!hi&&(jump||bow),expression:bow||jump?'wonder':'listen'});
          if(!hi&&showing==='drum'){
            for(const a of actor.arms)a.rotation.x=-1.33-.73*k;
          }else if(!hi&&drum.phase==='idle'&&here.length&&!quiet){
            actor.arms[1].rotation.set(-2.32,0,.57+.24*Math.sin(t*5));
          }
          hide.material.emissive.setHex(drum.hit?0xffab24:0);
          shell.scale.y=quiet?1:1-.1*drum.hit/.28;
          lamps.forEach(({lamp,shade,fringe},j)=>{
            const on=bow||j<drum.round||drum.phase==='idle'&&drum.lit;
            shade.material.color.setHex(on?colors[j]:0x79553b);
            shade.material.emissive.setHex(on?colors[j]:0).multiplyScalar(.57);
            fringe.visible=on;lamp.rotation.z=quiet?0:Math.sin(t*2+j)*.056;
          });
        });
      }

      function canyonRide(){
        // All riders share the same course. The strips bend away even on a
        // miss, so a younger player can ride straight through and keep going.
        const race=state.race={gates:[],bells:0,notes:[0,0,0,0],relays:0,hint:'',mounts:[]};
        const teal=0x137e85,gold=0xffbe37,ivory=0xfff3cb;
        const mounts=[0x158788,0xd34c32,0x744298,0x2e6aba];
        for(let i=0;i<4;i++){
          const f=api.follower({kind:'camel',x:(i-1.5)*3,z:17,ride:true,call:false,
            waitForRider:true,rideSpeed:1.32,seat:1.45,cloth:mounts[i]});
          f.mesh.rotation.y=Math.PI;race.mounts.push(f);
        }
        api.camZone({minX:-23,maxX:23,minZ:-171,maxZ:28,height:8.9,back:12.8});
        // Keep the racing line on the ground, even across the rolling dunes.
        // One continuous mesh per side avoids hundreds of separate markers.
        for(const side of [-1,1]){
          const points=[],indices=[],shades=[];
          for(let j=0;j<=360;j++){
            const z=15-j*.5,x=laneCenter(z)+side*4.04;
            const tint=new T.Color(j%10<6?0xfdeaab:0xbf7340);
            for(const d of [-1,1]){
              const at=x+d*.113;
              points.push(at,l.terrain(at,z)+.046,z);
              shades.push(tint.r,tint.g,tint.b);
            }
            if(j){const i=j*2;indices.push(i-2,i-1,i,i,i-1,i+1);}
          }
          const geo=new T.BufferGeometry();geo.setIndex(indices);
          geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
          geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
          const line=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
          api.add(line);
        }
        // Batch palms, boulders and tufts by shape. A few mixed-size clusters
        // make the middle valley read differently from the sandstone section.
        const batches=new Map(),dummy=new T.Object3D();
        function plant(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
          if(!batches.has(shape))batches.set(shape,[]);
          dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
          dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
          batches.get(shape).push([dummy.matrix.clone(),new T.Color(c)]);
        }
        function palm(x,y,z,s){
          const bend=.12*Math.sin(z);
          for(let i=0;i<7;i++)plant('wood',i%2?0xa06132:0xbe7c46,x+bend*i*s,y+(.29+i*.56)*s,z,.27*s,.74*s,.27*s,0,0,-bend*1.7);
          const top=x+bend*6.5*s;
          for(let i=0;i<9;i++){
            const a=i*2.4+z,tilt=i%3===0?.46:.14;
            const c=i%2?0x4b9434:0x82b636;
            for(let j=0;j<2;j++){
              const d=(.64+1.07*j)*s;
              plant('leaf',c,top+Math.sin(a)*d,y+(3.93+tilt*.65)*s,z+Math.cos(a)*d,
                (.45-j*.11)*s,.133*s,.94*s,j?.48:-tilt,a);
            }
            if(i<4)plant('stone',0x8a4225,top+Math.sin(a)*.29*s,y+3.65*s,z+Math.cos(a)*.29*s,.2*s,.31*s,.21*s);
          }
        }
        for(let k=0;k<66;k++){
          const z=19-k*2.8,d=k%2?1:-1,x=d*(11.8+Math.cos(k*7.1)*1.7),y=l.terrain(x,z);
          if(Math.abs(x-laneCenter(z))<4.6)continue;
          for(let i=0;i<3;i++){
            const w=.21+.16*Math.cos(k+i*2);
            plant('stone',i===1?0xc87949:0xe39964,x+i*.41,y+.05,z+i*.32,w,w*.71,w*.8,0,k);
          }
          for(let i=-1;i<=1;i++)plant('grass',i===0?0xb6c43d:0x808f32,x+i*.17,y+.23,z-.28,.15,.73,.15,.1,k,-i*.57);
        }
        for(const d of [-1,1]){
          palm(d*9.7,0,15,1.14);
          palm(d*12.8,0,17,.82);
          const x=5.7*d,z=-161;
          const friend=api.storyPerson(d>0?0x276f78:0xbc3e31,ivory,1.12,{beard:d>0});
          friend.position.set(x,l.terrain(x,z),z);friend.rotation.y=-d*.61;api.add(friend);
          actions.push((dt,t,team)=>{
            friend.visible=team.some(p=>p.pos.z< -124);
            if(friend.visible)api.posePerson(friend,{dt,cheer:true,expression:'wonder'});
          });
          for(let j=0;j<4;j++){
            const X=d*(5.4+j*2.4),Z=-165.3-.55*j,h=l.terrain(X,Z);
            plant('wood',0xc38759,X,h+1.44,Z,1.41,3.2,1.41);
            plant('grass',j%2?teal:0xc83d2a,X,h+3.92,Z,1.83,2.3,1.83);
            plant('wood',gold,X,h+5.16,Z,.062,.72,.062);
          }
        }

        for(let j=0;j<16;j++){
          const z=12-j*12;
          for(const d of [-1,1]){
            const x=d*(16.8+Math.cos(j*4+d)*2.1),y=l.terrain(x,z);
            if(j>=5&&j<=9){
              palm(x,y,z,1.14+.23*Math.sin(j+d));
              palm(x-d*1.72,l.terrain(x,z+3.3),z+3.3,.79);
              // A low spring rim with reeds, kept off the riding line.
              for(let k=0;k<11;k++){
                const a=k*2.4,rx=x+d*(1.35+Math.cos(a)*2.26),rz=z+Math.sin(a)*1.63;
                const ry=l.terrain(rx,rz);
                plant('stone',k%2?0xb77c52:0xffcf7b,rx,ry+.084,rz,.58,.26,.52,0,a);
                if(k%3)plant('grass',0x678327,rx,ry+.44,rz,.16,1.19,.18,.11,a,.23);
              }
              plant('leaf',0x36bec3,x+d*1.35,y+.053,z,2.41,.11,1.81,-Math.atan((l.terrain(x,z+.3)-l.terrain(x,z-.3))/.6));
              continue;
            }
            const h=2.7+Math.sin(j*3.7+d)*1.6;
            for(let k=0;k<3;k++){
              const rock=mesh(new T.CylinderGeometry(3.4-k*.63,4.1-k*.63,h,7),
                [0xb66137,0xd07c43,0xedaa60][k],x+k*d*.27,y+h*(k-.1)-.46,z);
              rock.rotation.y=j*2.3;
              rock.scale.z=.83+.29*Math.cos(j*1.2+d);
              const ledge=mesh(new T.CylinderGeometry(3.74-k*.63,3.87-k*.63,.23,7),
                0xffc477,x+k*d*.27,rock.position.y+h*.32,z);
              ledge.rotation.y=rock.rotation.y;ledge.scale.z=rock.scale.z;
            }
          }
        }
        const shapes={leaf:new T.DodecahedronGeometry(1),stone:new T.IcosahedronGeometry(1),wood:new T.CylinderGeometry(.85,1,1,8),grass:new T.ConeGeometry(1,1,7)};
        for(const [name,rows] of batches){
          const grove=new T.InstancedMesh(shapes[name],new T.MeshLambertMaterial(),rows.length);
          rows.forEach(([m,c],i)=>{grove.setMatrixAt(i,m);grove.setColorAt(i,c);});
          grove.frustumCulled=false;grove.castShadow=grove.receiveShadow=true;
          api.add(grove);
        }
        const posts=canyonPosts;
        const jumps=[[1,3,5,7,10,12],[2,4,6,8,11,13],[1,4,7,9,11,13],
          [2,5,7,9,11,13],[1,3,6,8,10,13]][rank];
        for(const [j,x] of posts.entries()){
          const z=8-12*j,y=l.terrain(x,z),tone=jumps.indexOf(j),last=j===posts.length-1;
          const pair=new T.Group();api.add(pair);pair.position.set(x,y,z);
          const edge=last?0xcd4434:tone>=0?teal:0x9a5c3e;
          const flags=[];
          for(const d of [-1,1]){
            const px=d*3.16;
            disc(px,2.52,0,.091,5.04,0x754631,pair);
            disc(px,.31,0,.27,.62,edge,pair);
            disc(px,.69,0,.21,.16,ivory,pair);
            orb(px,5.1,0,.2,gold,pair);
            const wing=new T.Group();pair.add(wing);wing.position.set(px,4.39,0);
            const flag=box(d*.69,0,0,1.4,1.05,.09,edge,wing);
            box(d*.62,0,0,.5,.5,.118,ivory,wing).rotation.z=Math.PI/4;
            flags.push({wing,flag,d});
          }
          const active=new T.Group();pair.add(active);
          for(const d of [-1,1]){
            const strip=box(d*1.59,4.94,0,3.23,.26,.14,gold,active);strip.rotation.z=d*.085;
            const tip=box(d*2.93,1.72,0,.24,2.12,.21,gold,active);
            tip.material.emissive.setHex(0x905608);
          }
          const sun=mesh(new T.OctahedronGeometry(.51),gold,0,4.87,0,active);
          sun.material.emissive.setHex(0x994400);
          const gate={j,x,y,z,tone,flags,pair,sun,lit:false,users:0,relay:0};
          race.gates.push(gate);
          if(tone>=0){
            const bar=gate.bar=new T.Group();bar.position.y=.095;pair.add(bar);
            for(let k=0;k<9;k++)box((k-4)*.67,.4,0,.67,.67,.11,k%2?ivory:teal,bar);
            const bell=gate.bell=new T.Group();pair.add(bell);bell.position.set(0,4.66,0);
            disc(0,-.22,0,.051,.47,0x835233,bell);
            mesh(new T.CylinderGeometry(.17,.386,.58,12),gold,0,-.66,0,bell);
            disc(0,-.96,0,.41,.084,ivory,bell);orb(0,-1.09,0,.13,0x87491e,bell);
            for(let k=0;k<3;k++){
              const at=z+3.9+k*.83;
              const mark=box(x,l.terrain(x,at)+.044,at,4.7-k*.63,.052,.27,k===1?ivory:teal);
              mark.rotation.x=-Math.atan((l.terrain(x,at+.25)-l.terrain(x,at-.25))*2);
            }
          }
          if(last){
            for(let k=0;k<13;k++){
              const tile=box((k-6)*.48,4.38,0,.48,.45,.1,k%2?ivory:edge,pair);
              tile.rotation.z=Math.sin(k)*.05;
            }
          }
          gate.goal=add(x,y,z,active,p=>p.riding&&Math.abs(p.pos.z-z)<1.98&&Math.abs(p.pos.x-x)<3.27-.28*rank,true);
          gate.goal.onWin=p=>{
            gate.first=p.slot;gate.users|=1<<p.slot;
            gate.relay=2.6;
            for(const {flag} of flags)flag.material.color.setHex(0x45964e);
            if(tone<0)return;
            if(p.onGround||p.pos.y-l.terrain(p.pos.x,p.pos.z)<.42){
              // Soft brush against a cloth hurdle. No damage, no dismount.
              p.vel.x*=.43;p.vel.z*=.43;
            }else ring(gate,p);
          };
        }
        // If someone rejoins farther down the course, bring a free camel to
        // them. Reserve nearby mounts for players still choosing at the start.
        function roundUp(team,dt){
          const walkers=team.filter(p=>!p.riding&&!p.carriedBy&&!p.carrying);
          if(!walkers.length)return;
          // At the start let everyone choose their own saddle, even when four
          // spawn positions put two riders closer to the same middle camel.
          if(!state.found&&walkers.every(p=>p.pos.z>=12&&Math.abs(p.pos.x)<8)&&
             race.mounts.every(f=>f.rider||f.pos.z>=12))return;
          const free=race.mounts.filter(f=>!f.rider&&f.state==='idle');
          const distance=(p,f)=>Math.hypot(p.pos.x-f.pos.x,p.pos.z-f.pos.z);
          const waiting=[];
          for(const p of walkers){
            free.sort((a,b)=>distance(p,a)-distance(p,b));
            if(free.length&&distance(p,free[0])<5.6&&!free[0].returning)free.shift();
            else waiting.push(p);
          }
          for(const p of waiting){
            free.sort((a,b)=>distance(p,a)-distance(p,b));
            const f=free.shift();if(!f)continue;
            const tx=p.pos.x+(p.pos.x>0?-1.15:1.15),tz=p.pos.z;
            if(distance(p,f)>22){
              f.pos.set(tx,0,tz+(tz>18?-7:7));
              f.pos.y=l.terrain(tx,f.pos.z);
            }
            const dx=tx-f.pos.x,dz=tz-f.pos.z,d=Math.hypot(dx,dz);
            const k=Math.min(1,dt*17/Math.max(.01,d));
            f.pos.x+=dx*k;f.pos.z+=dz*k;f.returning=d>.27;
            f.mesh.rotation.y=f.returning?Math.atan2(dx,dz):Math.PI;
          }
        }
        function ring(gate,p){
          if(gate.lit)return;
          gate.lit=true;race.bells++;race.notes[p.slot]++;
          gate.chime=.84;p.happyT=.67;
          gate.bell.children[1].material.emissive.setHex(0xffa409);
          api.bell(gate.tone%3);
          if(!S.gentleMotion)api.puff(gate.x,gate.y+3.5,gate.z,0xffc745,7);
          if(race.bells===6)api.toast('Six bells! Finish for a singing camel at camp.',2750);
        }
        l.playHint=()=>race.hint;
        actions.push((dt,t,team)=>{
          const still=S.gentleMotion;
          roundUp(team,dt);
          for(const gate of race.gates){
            const {goal,j,flags,pair,z,x}=gate;
            pair.visible=team.some(p=>Math.abs(p.pos.z-z)<56)&&
              !(goal.got&&!S.camOrbitYaw&&team.every(p=>p.pos.z<z-2.7));
            gate.relay=Math.max(0,gate.relay-dt);
            if(!pair.visible){if(goal.got)gate.cleared=true;continue;}
            const current=j===state.found;
            if(current&&!still)gate.sun.rotation.y=t*2.45;
            for(const {wing,d} of flags){
              wing.rotation.y=still?0:d*(.16+.21*Math.sin(t*4+j));
              wing.rotation.z=still?0:d*(goal.got?.33:.067*Math.cos(t*5+j));
            }
            if(!gate.bell)continue;
            if(gate.chime)gate.chime=Math.max(0,gate.chime-dt);
            gate.bell.rotation.z=still||!gate.chime?0:gate.chime*Math.sin(gate.chime*15);
            if(goal.got){
              gate.bar.rotation.x=still?-Math.PI/2:Math.max(-Math.PI/2,gate.bar.rotation.x-dt*8);
              if(!team.some(p=>p.slot===gate.first&&Math.abs(p.pos.z-z)<2.3))gate.cleared=true;
              for(const p of team){
                if(!p.riding||Math.abs(p.pos.x-x)>3.27||Math.abs(p.pos.z-z)>1.98)continue;
                // A friend may ring a missed bell. Each trailing rider gets
                // just one tow from this gate, never an extra goal.
                if(!gate.lit&&(p.slot!==gate.first||gate.cleared)&&!p.onGround&&p.pos.y-l.terrain(p.pos.x,p.pos.z)>.42)ring(gate,p);
                if(!gate.relay||gate.users&(1<<p.slot))continue;
                gate.users|=1<<p.slot;race.relays++;
                p.riding.gallop=Math.max(.64,p.riding.gallop);
                p.riding.drafting=true;p.happyT=.62;api.bell((gate.tone+1)%3);
                if(!still)api.puff(p.pos.x,p.pos.y+.48,p.pos.z,0x84ffff,5);
              }
            }
          }
          const lead=team.find(p=>p.riding),g=race.gates[state.found];
          const keyHint=lead?.device==='kb1'?'V':lead?.device==='kb2'?'Comma':lead?.device?.startsWith('gp')?'Double-tap X':'Trick';
          const missed=g&&lead&&team.filter(p=>p.riding).every(p=>p.pos.z<g.z-2.3);
          const msg=!lead?'Choose a camel':missed?'Turn back to gate '+(g.j+1):
            g?.tone>=0?'Jump at the blue stripes':
            lead.riding.gallop?(lead.riding.drafting?'Together!':'Gallop!'):keyHint+' to gallop';
          const hint=msg+' · '+(Math.min(15,state.found+1))+'/15 · Bells '+race.bells+'/6';
          if(hint!==race.hint){race.hint=hint;api.refreshHUD();}
        });

      }

      function arch(x,z,c){
        const g=new T.Group();g.position.set(x,0,z);api.add(g);
        for(const d of [-1,1]){disc(d*2.7,2,0,.12,4,0x865332,g);orb(d*2.7,4.16,0,.22,c,g);}
        for(let i=0;i<9;i++)box((i-4)*.59,3.74+.02*(i-4)**2,0,.59,.4,.12,i%2?c:0xfff1bf,g);
        return g;
      }
      function springBoard(x,z){
        const a=platform(x,.62,z,6.8,2.5,0xb47739);
        const beam=a.mesh;disc(x,.24,z,.51,.48,0x795138);
        let tilt=0,last=-1;
        actions.push((dt,t,team)=>{
          const on=team.filter(p=>p.standingOn===a.platform);
          const weight=on.reduce((n,p)=>n+Math.sign(p.pos.x-x),0);
          tilt+=(Math.max(-1,Math.min(1,weight))*.115-tilt)*Math.min(1,dt*9);beam.rotation.z=-tilt;
          for(const p of on){
            if(t-last<.75||Math.abs(p.pos.x-x)<.8||!(p.impactAt===t||p.mesh.userData.motion.impact>.35))continue;
            const opposite=on.filter(q=>(q.pos.x-x)*(p.pos.x-x)<0);
            if(!opposite.length)continue;
            for(const q of opposite){q.vel.y=17;q.sprung=true;q.onGround=false;q.standingOn=null;q.happyT=.7;}
            last=t;api.sfx('jump');
          }
        });
      }
      function wallPair(x,z){
        for(const side of [-1,1]){
          const wall=api.box({x:x+side*2.45,z,w:1,d:4,h:5.2,color:0x9d6840,tex:'wood',house:false});
          for(let j=0;j<5;j++)box(x+side*1.93,.72+j,z,.065,.21,3.8,0xffde64);
          actions.push((dt,t,team)=>{for(const p of team){
            if(!p.onGround&&p.pos.y<wall.platform.top-.3&&Math.abs(p.pos.z-z)<2&&side*(p.pos.x-x)>1.06&&side*(p.pos.x-x)<1.97&&p.wallSide!==side){
              p.wallT=.14;p.wallX=-side;p.wallZ=0;
            }
          }});
        }
      }
      function ropeBridge(x,z){
        const boards=[];
        for(let j=0;j<9;j++){
          const zz=z-j*.94,a=platform(x,1.1,zz,3,.87);
          for(const d of [-1,1]){box(d*1.37,.68,0,.08,1,.08,0x805332,a.mesh);box(d*1.37,1.18,0,.1,.11,.99,0xe2bf72,a.mesh);}
          boards.push(a);
        }
        actions.push((dt,t,team)=>boards.forEach((a,i)=>{
          const w=team.reduce((v,p)=>v+Math.max(0,1-p.pos.distanceTo(a.mesh.position)/3),0);
          const y=1.1-Math.sin(i*Math.PI/8)*(.12+Math.min(.24,w*.17));
          a.platform.top+=(y-a.platform.top)*Math.min(1,dt*10);a.platform.bottom=a.platform.top-.36;
          a.mesh.position.y=a.platform.top-.18;
        }));
      }
      // The wind pin unlocks a toy at the dove pedestal. This is separate
      // from the wearable glider so it never takes over movement or jumps.
      function kiteSpools(x,z){
        const kites=state.kites=[];
        const palette=[0x1387d6,0xd94264,0x259971,0x8a48c7];
        for(let i=0;i<4;i++){
          const spool=disc(x+(i-1.5)*.31,1.17,z+.68,.113,.31,palette[i]);
          for(const h of [-.16,.16])disc(0,h,0,.15,.044,0xf5b447,spool);
        }
        function kite(slot){
          const root=new T.Group(),sail=new T.Group(),ribbons=[];
          root.add(sail);api.add(root);
          const fabric=palette[slot],gold=0xffca49;
          const nose=new T.Vector3(0,.85,0),tip=new T.Vector3(0,-.94,0),hub=new T.Vector3(0,.17,.17);
          for(const side of [-1,1]){
            const edge=new T.Vector3(side*.74,.17,0);
            for(const end of [nose,tip]){
              const g=new T.BufferGeometry().setFromPoints([edge,hub,end]);g.computeVertexNormals();
              const painted=(end===nose)===(side===1);
              const face=mesh(g,painted?fabric:0xfff3c9,0,0,0,sail);
              face.material.side=T.DoubleSide;
              face.material.emissive.setHex(painted?fabric:0xffe9be).multiplyScalar(.21);
              face.castShadow=false;
            }
          }
          box(0,-.04,.03,.038,1.81,.04,0xc78a44,sail);
          box(0,.17,.04,1.51,.045,.05,0xc78a44,sail);
          orb(0,.17,.18,.1,gold,sail);
          let link=sail;
          for(let i=0;i<5;i++){
            const bow=new T.Group();bow.position.y=i?-.21:-.94;link.add(bow);
            box(0,-.105,0,.022,.224,.025,0xffe8b4,bow);
            if(i%2===0)for(const side of [-1,1]){
              const knot=mesh(new T.ConeGeometry(.082,.162,4),i===2?gold:fabric,side*.081,-.21,0,bow);
              knot.rotation.z=side*Math.PI/2;
            }
            ribbons.push(bow);link=bow;
          }
          const g=new T.BufferGeometry(),line=new T.BufferAttribute(new Float32Array(13*3),3);
          g.setAttribute('position',line);
          const string=new T.Line(g,new T.LineBasicMaterial({color:0xfff1ba,opacity:.76,transparent:true,depthWrite:false}));
          string.frustumCulled=false;root.add(string);
          return {root,sail,ribbons,line,raised:false,loops:0,flight:0,loop:0};
        }
        spot(x,z,p=>kites[p.slot]?.raised?'Reel in kite':'Fly a kite',p=>{
          const k=kites[p.slot]||(kites[p.slot]=kite(p.slot));
          k.raised=!k.raised;k.loop=0;k.flight=0;k.root.visible=k.raised;
          k.grounded=p.onGround;k.sail.position.copy(p.pos);k.sail.position.y+=2.35;
          p.happyT=.7;api.sfx('pop');
          if(k.raised)api.toast('Run and jump for a loop! Return here to reel in.',2600);
        });
        actions.push((dt,t,team)=>{
          kites.forEach((k,i)=>{
            const p=S.players[i];
            if(!p.joined)k.raised=false;
            k.root.visible=k.raised&&team.includes(p)&&!p.bubble&&!p.carriedBy&&!p.seat&&!p.riding;
            if(!k.root.visible){k.loop=0;k.grounded=false;return;}
            const speed=Math.min(1,Math.hypot(p.vel.x,p.vel.z)/9);
            if(!k.loop&&k.grounded&&!p.onGround&&p.vel.y>3&&speed>.44){
              k.loop=.94;k.loops++;p.happyT=.6;
              api.bell((k.loops-1+i)%3);
            }
            k.grounded=p.onGround;
            k.loop=Math.max(0,k.loop-dt);
            const still=S.gentleMotion,turn=still||!k.loop?0:2*Math.PI*(1-k.loop/.94);
            k.flight+=(speed-k.flight)*Math.min(1,dt*3.7);
            const d=i%2?1:-1,q=k.sail.position;
            const wind=still?0:Math.sin(t*1.56+i)*.37;
            const blend=still?1:Math.min(1,dt*5.5);
            const dx=d*(2.55+i*.22)+wind-.11*p.vel.x;
            const dz=-.84-.16*p.vel.z;
            q.x+=(p.pos.x+dx+d*Math.sin(turn)*1.24-q.x)*blend;
            q.y+=(p.pos.y+3.52+k.flight*1.47+(1-Math.cos(turn))*.72-q.y)*blend;
            q.z+=(p.pos.z+dz-q.z)*blend;
            k.sail.rotation.set(-.24,.18*d,-d*turn-.15*d-wind*.33);
            for(let j=0;j<k.ribbons.length;j++){
              const link=k.ribbons[j];
              link.rotation.z=still?0:.38*Math.sin(t*5.8-j*.71)+.09*d;
              link.rotation.x=still?0:.19*Math.cos(t*3-j*.55);
            }
            for(let j=0;j<13;j++){
              const v=j/12;
              k.line.setXYZ(j,(p.pos.x+d*.36)*(1-v)+v*q.x,
                (p.pos.y+.94)*(1-v)+v*q.y-v*(1-v)*(1.7-k.flight),
                p.pos.z*(1-v)+v*q.z);
            }
            k.line.needsUpdate=true;
          });
        });
      }
      function windWharf(){
        // A dry, level return in either direction. No collision on the gates.
        const lane=state.wind={lit:0,gates:[],hint:'',credit:[0,0,0,0]};
        const x=-15.8;
        platform(x,.17,4,4.75,28,0x96592f);
        for(const side of [-1,1]){
          box(x+side*2.22,.18,4,.12,.025,27.9,0xffce68);
          for(let j=0;j<6;j++){
            const z=16-j*5;
            disc(x+side*2.23,.32,z,.15,.7,0x885238);
            disc(x+side*2.23,.59,z,.164,.09,0xffdf91);
          }
        }
        const ramp=box(-13.1,.095,16,1.13,.08,3.5,0xbc824f);
        ramp.rotation.z=-.113;
        sign(-18.25,.17,16.2,'Wind pin','Dash through 3');
        for(const [j,z] of [11.75,3.75,-4.25].entries()){
          const frame=new T.Group();frame.position.set(x,2.52,z);api.add(frame);
          const rim=mesh(new T.TorusGeometry(1.89,.094,8,36),0x33d8bd,0,0,0,frame);
          rim.material.emissive.setHex(0x086c61);
          const rotor=new T.Group();rotor.position.y=1.9;frame.add(rotor);
          const gold=orb(0,0,.14,.135,0xffba31,rotor);
          for(let k=0;k<5;k++){
            const blade=new T.Group();rotor.add(blade);blade.rotation.z=k*2*Math.PI/5;
            const sail=box(.087,.37,.06,.245,.58,.065,k%2?0xf2fcdf:0xff9e53,blade);
            sail.rotation.z=-.31;sail.rotation.y=.38;
          }
          box(0,-1.89,0,.64,.17,.3,0xffd05b,frame);
          const sides=[];
          for(const side of [-1,1]){
            sides.push(box(1.89*side,-1.14,0,.12,2.51,.15,0x2a5a63,frame));
            disc(x+side*1.89,.42,z,.245,.5,0x3e766d);
            const trim=box(side*.24,.2,z+2.25,.16,.03,.77,0xfff1c6);
            trim.position.x+=x;trim.rotation.y=.77*side;
          }
          const mark=mesh(new T.TorusGeometry(.44,.047,5,18),0xfad36c,x,.22,z+2.25);
          mark.rotation.x=Math.PI/2;
          lane.gates.push({z,j,frame,rim,rotor,gold,mark,sides,lit:false});
        }
        l.playHint=()=>lane.hint;
        actions.push((dt,t,team)=>{
          for(const gate of lane.gates){
            if(!S.gentleMotion)gate.rotor.rotation.z-=dt*(gate.lit?2.7:.32);
            if(gate.lit)continue;
            const p=team.find(p=>p.windTime>0&&p.armor.sandals&&!p.onGround&&
              Math.abs(p.pos.z-gate.z)<.59&&Math.abs(p.vel.z)>3&&
              Math.hypot(p.pos.x-x,p.pos.y+.75-2.52)<2.02);
            if(!p)continue;
            gate.lit=true;lane.credit[p.slot]++;
            gate.rim.material.color.setHex(0xffba31);gate.rim.material.emissive.setHex(0xad5111);
            gate.gold.material.emissive.setHex(0xffc13d);
            gate.mark.material.color.setHex(0x50e6c9);
            for(const o of gate.sides)o.material.color.setHex(0xffc15a);
            api.bell(lane.lit++);p.happyT=.6;
            if(!S.gentleMotion)api.puff(x,2,gate.z,0xffe589,9);
            if(lane.lit===3)api.toast('Wind pin! Finish, then visit the dove at camp.',2500);
          }
          const nearby=team.filter(p=>p.pos.x< -12.15&&p.pos.z> -10&&p.pos.z<19);
          const hint=!nearby.length?'':lane.lit===3?'Wind pin ✓ · Find the three lights':
            !nearby.some(p=>p.armor.sandals)?'Get sandals at the two gold pads':
            'Aim and jump twice · Wind '+lane.lit+'/3';
          if(lane.hint!==hint){lane.hint=hint;api.refreshHUD();}
        });
      }
      function supply(x,z,piece,title){
        // Light the two step stones in either order. One solved puzzle unlocks all copies.
        const locks=[];
        for(const [i,dx] of [-3,-6].entries()){
          const a=platform(x+dx,1+i*.96,z,2.55,2.65,0x86653f);
          const ring=disc(x+dx,1.045+i*.96,z,.83,.08,0xf9b54b);
          locks.push({a,ring,on:false});
        }
        state.locks=locks;
        actions.push((dt,t,team)=>{
          for(const lock of locks){
            if(!lock.on&&team.some(p=>p.standingOn===lock.a.platform)){
              lock.on=true;lock.ring.material.color.setHex(0x48d19a);api.sfx('coin');
              if(locks.every(l=>l.on))api.toast('The stand is open. Everyone can take one!',2100);
            }
          }
        });
        const g=disc(x,.24,z,.96,.48,0xc39654);
        const colors={shield:0x487ec4,helmet:0xe5b562,breastplate:0x659aa1,belt:0x94522f,sandals:0x61ba86};
        const model=mesh(new T.TorusGeometry(.42,.14,8,16),colors[piece],x,1.15,z);
        actions.push((dt,t)=>model.rotation.y=t);
        const stand=spot(x,z,()=>locks.every(l=>l.on)?(piece==='helmet'?'Put on the helmet':title):'Jump on the two gold pads',p=>{
          if(!locks.every(l=>l.on)){api.toast('Jump onto both gold pads beside the stand.',2200);return;}
          SQ.outing.equip(p,piece);api.sfx('pickup');
          api.toast(piece==='helmet'?(state.shortcutOpen?'Helmet on · Blocks one hit':'Helmet on! Break the glowing block ahead.'):
            state.wind?'Jump twice to dash through the hoops on the left!':title,state.wind?3100:1900);
        });
        stand.available=p=>!p.armor[piece];
      }
      // Three lanterns mark the hidden door. Finding the room never grants a game.
      // One proposal at a time. Anyone can agree from anywhere in the hall.
      function invite(p,title,url){
        const group=api.players().filter(SQ.outing.present);
        if(state.departing)return;
        if(p.slot===0||group.length<=1){state.invite=null;state.departing=url;SQ.outing.saveSetup(true);SQ.outing.openGame(url);return;}
        state.invite={title,url,yes:new Set([p.slot]),left:12};
        api.bell(1);
      }
      function hallChoices(){
        l.playHint=()=>{
          const v=state.invite;
          if(!v)return cave?'Walk up to a cabinet and press Use.':api.players().some(p=>p.pos.x< -20&&p.pos.z>0)?'Stand in a ring and press Use to play.':'';
          const waiting=api.players().filter(q=>SQ.outing.present(q)&&!v.yes.has(q.slot));
          return v.title+'? '+waiting.map(q=>'P'+(q.slot+1)).join(' + ')+' • Use to agree • '+Math.ceil(v.left)+'s';
        };
        l.confirmGame=p=>{
          const v=state.invite;
          if(!v)return null;
          const agreed=v.yes.has(p.slot);
          return {label:agreed?'Cancel invitation':'Join '+v.title,ok:true,run(){
            if(agreed){state.invite=null;return;}
            v.yes.add(p.slot);api.bell(2);
          }};
        };
        actions.push(dt=>{
          const v=state.invite;if(!v)return;
          const team=api.players().filter(SQ.outing.present);
          if((v.left-=dt)<=0||!team.some(q=>v.yes.has(q.slot))){state.invite=null;return;}
          if(team.every(q=>v.yes.has(q.slot))){
            state.invite=null;state.departing=v.url;SQ.outing.saveSetup(true);SQ.outing.openGame(v.url);
          }
        });
      }
      function buildArcade(inside){
        const room=state.arcadeRoom={inside,knocks:0,open:save.arcade?.cave?.found===true,cabinets:[]};
        const group=new T.Group();group.name=inside?'secret-arcade':'knocking-door';
        group.position.set(inside?0:-16.6,0,inside?-4:2.2);api.add(group);
        const brass=0xffbf42,wood=0x783d29,ink=0x25233a,mint=0x48ddd3;
        const stone=new T.DodecahedronGeometry(1,0);
        function rock(x,y,z,w,h,d,i){
          const m=new T.Mesh(stone,api.texMat([0x655c7e,0x786b89,0x514761,0x886fa0][i%4],'stone'));
          m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);
          m.rotation.y=i*2.32;m.scale.set(w,h,d);return m;
        }
        function light(x,y,z,r,c,parent=group){
          const a=orb(x,y,z,r,c,parent);a.material.emissive.setHex(c).multiplyScalar(.8);
          return a;
        }
        function plaque(x,y,z,line,hint,width){
          const name=SQ.outing.sign([line,hint],width);
          if(name){name.position.set(x,y,z);group.add(name);}
          return name;
        }
        function visit(url){SQ.outing.saveSetup(true);location.href=url;}
        const keeper=api.person(0x236976,0xf8ad39,1.1,{age:'elder',beard:true});
        keeper.name='arcade-keeper';group.add(keeper);
        if(!inside){
          for(let i=0;i<11;i++){
            const t=i*Math.PI/10;
            rock(2.15*Math.cos(t),3.34*Math.sin(t),0,1.03,1.28,1.38,i);
          }
          box(0,1.44,0,3.2,3.2,1.02,ink,group);
          const panel=new T.Group();panel.position.set(-1.35,0,.66);group.add(panel);
          for(let i=0;i<7;i++)box(.205+i*.38,1.39,0,.36,2.78,.16,i%2?wood:0x9e5430,panel);
          for(const y of [.35,2.42])box(1.34,y,.12,2.73,.16,.09,0xd59247,panel);
          orb(2.24,1.2,.22,.14,brass,panel);
          const lamps=[-.74,0,.74].map(x=>{
            orb(x,3.2,1.09,.32,ink,group);
            return light(x,3.2,1.31,.222,brass);
          });
          const label=plaque(0,4.98,0,room.open?'Secret Arcade':testing?'Knock three times':'Hidden games',room.open?'Meet the keeper':testing?'Listen for the bells':'Find a gold door',4.4);
          let progress=room.open?1:0;
          function show(dt,t){
            progress=S.gentleMotion?Number(room.open):Math.min(1,progress+(room.open?dt*1.9:0));
            panel.rotation.y=progress*1.44;keeper.visible=progress>.36;
            keeper.position.set(1.44*progress,0,.55+progress*1.31);
            keeper.rotation.y=S.gentleMotion?0:.19*Math.sin(t*2);
            if(label)label.visible=(!room.open||save.arcade?.cave?.found===true)&&api.activePlayers().some(p=>p.pos.z>5&&Math.abs(p.pos.x+16.6)<14);
            lamps.forEach((m,i)=>m.visible=room.open||i<room.knocks);
          }
          show(0,0);actions.push(show);
          spot(-16.6,4.5,()=>room.open?'Enter the Secret Arcade':!testing?'Ask about the door':'Knock · '+room.knocks+'/3',()=>{
            if(room.open)return visit('practice.html?camp=1&arcade=1');
            if(!testing)return api.toast(SQ.arcade.hint(),4000);
            api.bell(room.knocks++);
            if(room.knocks<3)return;
            if(!SQ.arcade.discover('cave')){
              room.knocks=2;api.toast('Could not save. Knock again to retry.',2200);return;
            }
            room.open=true;api.puff(-16.6,2,4,brass,14);
            api.toast('Keeper · Welcome! I save your best medals inside.',3400);
          },2.1);
          return;
        }
        // A cutaway hall. Warm lights on the floor lead back to the exit.
        // Layers of basalt hide the horizon behind the cutaway room.
        box(0,3,-6.75,70,19,2,0x28213e,group);
        for(const d of [-1,1]){
          box(18*d,0,-1.5,12,5,21,0x211937,group);
          for(let i=0;i<6;i++)rock(d*(14+.48*Math.sin(i)),.15,i*2.7-3,3,7.5-i*.93,3,i+2);
        }
        for(let i=0;i<14;i++){
          rock(-11+i*1.72,2,-2.4,2.4,4.8+.61*Math.cos(i*4),2.1,i);
          for(const d of [-1,1])if(i<8)rock(d*11,1,i*1.75-1,1.67,Math.max(1,4-i*.46),2,i);
        }
        for(const d of [-1,1])for(let j=0;j<3;j++){
          const c=mesh(new T.OctahedronGeometry(.52),j===1?0x996dff:mint,d*(8.9+.51*j),.73,1+j*.41,group);
          c.scale.y=1.8+j*.72;c.rotation.z=d*(1-j)*.38;c.material.emissive.copy(c.material.color).multiplyScalar(.56);
        }
        for(let i=0;i<15;i++){
          const y=5.94+.35*Math.cos(i*.9);
          if(i<14){
            const dy=5.94+.35*Math.cos((i+1)*.9)-y;
            box(i*1.23-8,y+dy/2+.13,0,1.3,.046,.05,wood,group).rotation.z=Math.atan2(dy,1.23);
          }
          box(i*1.23-8.61,y+.081,.06,.19,.15,.19,wood,group);
        }
        for(const x of [-5.4,5.4]){
          disc(x,.042,2.8,2.34,.065,0xb7864d,group);
          disc(x,.086,2.8,2.2,.054,x<0?0x255c64:0x7e3347,group);
        }
        box(0,.032,6,4.65,.045,11.4,brass,group);
        box(0,.065,6,4.38,.04,11.4,0x97414c,group);
        for(let i=0;i<6;i++)for(const side of [-1,1]){
          const tile=box(side*1.88,.096,1.45+i*1.85,.34,.025,.34,brass,group);tile.rotation.y=.785;
        }
        keeper.position.set(-2.75,0,5.25);
        const wins=['scroll','locust','chariot','starfall'].filter(k=>save.arcade?.[k]?.done===true).length;
        plaque(0,6.98,.2,'Secret Arcade',wins+' / 4 games won',4.25);
        for(let i=0;i<15;i++)light(i*1.23-8.61,5.94+.35*Math.cos(i*.9),.06,.125,[brass,mint,0xff9779][i%3]);
        const lamp=new T.PointLight(0xffbd67,1.09,18);lamp.position.set(0,5,5);group.add(lamp);
        spot(-2.75,1.25,'Talk to the keeper',()=>{
          if(!testing){
            const key=['scroll','locust','chariot'].find(k=>!save.arcade?.[k]?.found);
            return api.toast(key?SQ.arcade.hint(key):'Keeper · Catch twelve stars in Starfall!',4400);
          }
          api.toast(wins===3?'Keeper · Try for all three golds!':'Keeper · Try the sunflower, the map and the tiny chariot at camp.',3500);
          for(let i=0;i<3;i++)api.bell(i,i*.16);
        },1.22);
        for(const side of [-1,1])box(.44*side,.097,10.55,1.31,.021,.27,0xffeda7,group).rotation.y=side*.64;
        plaque(0,.65,12,'Camp','Go back outside',2.5);
        spot(0,7.1,'Return to camp',p=>invite(p,'Return to camp','practice.html?camp=1'),1.75);
        const foundGames=['locust','scroll','chariot'].filter(id=>save.arcade?.[id]?.found===true);
        const unseen=window.SQSave?.unseen?.('cabinets',foundGames)??new Set(foundGames);
        function cabinet(x,id,title,hint,total){
          const rec=save.arcade?.[id],found=rec?.found===true,garden=id==='locust';
          const metal=found&&rec.done&&[1,2,3].includes(rec.medal)?rec.medal:0;
          const best=Number.isInteger(rec?.best)?Math.max(0,Math.min(total,rec.best)):0;
          const race=id==='chariot';
          const finish=metal?['','Bronze','Silver','Gold'][metal]+' · '+(race?'Market '+(best/1000).toFixed(2)+'s':best+'/'+total+(garden?' swarms':' drops')):'Play together';
          const g=new T.Group();g.position.set(x,0,2);g.name='cabinet-'+id;group.add(g);
          const face=new T.Group();g.add(face);
          const tone=race?0x365aa0:garden?0x158a76:0xb34831;
          box(0,1.79,0,3.22,3.58,1.48,wood,face);
          box(0,2.27,.76,2.8,1.84,.15,ink,face);
          for(const side of [-1,1]){
            box(side*1.49,1.8,.8,.23,3.65,.38,0xc37f42,face);
            for(let i=0;i<3;i++)light(side*1.49,1.79+i*.72,1.01,.074,brass,face);
          }
          box(0,.67,.78,2.76,1.19,.19,tone,face);
          box(0,1.27,1.09,3.36,.17,1.09,brass,face);
          disc(-.79,1.56,1.35,.072,.43,ink,face);
          orb(-.79,1.84,1.35,.22,0xfa4343,face);
          for(let i=0;i<2;i++)disc(.48+i*.46,1.42,1.37,.18,.17,i?mint:0xff6139,face);
          box(0,3.54,.2,3.46,.36,1.97,tone,face);
          const picture=new T.Group();picture.position.set(0,2.39,1.05);face.add(picture);
          if(race){
            const car=toyChariot(api,0x1484fe);car.rotation.y=.84;car.scale.setScalar(.59);car.position.y=-.59;picture.add(car);
          }else if(garden){
            const insect=gardenBird(api,0);insect.rotation.x=1.16;insect.scale.setScalar(.66);picture.add(insect);
            for(const d of [-1,1])orb(d*.91,.03,0,.21,0x8edd50,picture).scale.x=.61;
          }else{
            box(0,0,0,1.73,1.04,.085,0xffe2a1,picture);
            for(const d of [-1,1])disc(d*.88,0,0,.152,1.29,brass,picture);
            for(let j=0;j<3;j++)box(0,.27-j*.224,.073,1-j*.11,.068,.06,wood,picture);
            orb(.45,-.23,.12,.2,tone,picture);
          }
          if(metal){
            const prize=disc(0,.66,1.01,.39,.13,[0,0xc78153,0xb5deff,brass][metal],face);
            prize.rotation.x=Math.PI/2;
            for(let i=0;i<metal;i++)box((i-(metal-1)*.5)*.17,.67,1.092,.08,.32,.04,wood,face);
          }
          face.visible=false;
          const cover=new T.Group();cover.position.y=3.8;g.add(cover);
          box(0,-1.89,.38,3.56,3.88,2.72,0x675d84,cover);
          const mystery=orb(0,-1.89,1.86,.63,ink,cover);mystery.scale.z=.19;
          const curve=mesh(new T.TorusGeometry(.206,.075,7,18,4.25),brass,0,-1.73,2,cover);
          curve.rotation.z=-1.18;
          box(.015,-1.99,2,.137,.21,.11,brass,cover);
          orb(.015,-2.24,2,.085,brass,cover);
          for(let i=0;i<10;i++){
            const fold=box(i*.35-1.575,-1.87+.06*Math.sin(i),1.75,.35,3.81,.1,i%2?0x82749b:0x70638e,cover);
            fold.rotation.y=i%2?.34:-.34;
          }
          box(0,-3.45,1.85,3.59,.14,.1,brass,cover);
          const name=plaque(x,4.69,2,found?title:'Under wraps',found?finish:hint,4.55);
          const entry={id,found,metal,best,cover,face,revealed:found&&!unseen.has(id)};room.cabinets.push(entry);
          let lift=entry.revealed?1:0;
          cover.visible=!entry.revealed;face.visible=entry.revealed;
          actions.push((dt,t,team)=>{
            const near=team.some(p=>Math.hypot(p.pos.x-x,p.pos.z)<4.3);
            if(found&&near&&!entry.revealed){
              entry.revealed=true;api.bell(garden?2:1);
              window.SQSave?.unseen?.('cabinets',foundGames,[id]);
              if(!S.gentleMotion)api.puff(x,2.6,-.83,brass,9);
            }
            if(entry.revealed)lift=S.gentleMotion?1:Math.min(1,lift+dt*4);
            cover.scale.y=Math.max(.01,1-lift);cover.visible=lift<1;face.visible=lift>0;
            if(!S.gentleMotion)picture.position.y=2.39+.085*Math.sin(t*3);
            if(name)name.visible=!near||!found||lift>.9;
          });
          spot(x,.72,()=>found?'Play '+title:'Find it · '+hint,p=>{
            if(!found&&!testing)return api.toast(SQ.arcade.hint(id),4400);
            if(!found)return visit('practice.html?camp=1&clue='+id);
            invite(p,title,'practice.html?secret='+id+'&from=cave');
          },2.48);
        }
        cabinet(-5.4,'locust','Harvest Wings',testing?'Behind the wardrobe':'2-5 · Grain maze',3);
        cabinet(5.4,'scroll','Lost Scroll',testing?'Behind the library':'1-3 · Hidden bells',12);
        cabinet(0,'chariot','Chariot Champions',testing?'Past the library':'3-5 · Gold wheels',86400000);
        const bonus=!!save.arcade?.locust?.found;
        box(3.23,.56,7.65,1.94,1.12,1.2,0x482d70);
        for(let k=0;k<6;k++)orb(3.23+.42*Math.cos(k*1.047),1.22,7.65+.42*Math.sin(k*1.047),.24,0xffb9de);
        orb(3.23,1.46,7.65,.31,brass);
        sign(3.23,.35,7.65,'Seedburst',bonus?'Grow linked flowers':'Find the 2-5 door');
        spot(3.23,7.16,bonus?'Play Seedburst':'Find Seedburst',p=>bonus?invite(p,'Seedburst','practice.html?secret=seedburst&from=cave'):api.toast(SQ.arcade.hint('locust'),3800),1.55);
        if(save.arcade?.starfall?.found){
          box(7.2,1,5.9,1.65,2,1.14,ink);
          box(7.2,1.43,6.5,1.35,.78,.09,mint);
          for(let j=-1;j<=1;j++)orb(7.2+j*.36,1.45+.15*Math.cos(j*3),6.62,.14,brass);
          sign(7.2,.82,5.85,'Starfall','Catch 12 stars');
          spot(7.2,6.1,'Play Starfall',p=>invite(p,'Starfall','practice.html?secret=starfall&from=cave'),1.85);
        }
        box(-7.3,.75,6,1.65,1.5,1,wood);
        box(-7.3,1.55,6,1.85,.14,1.15,brass);
        sign(-7.3,.65,6,'Wardrobe','Change outfit');
        spot(-7.3,6.1,'Change outfit',()=>SQ.arcade.cycle(),1.85);
        // Win either game to build its instrument. Both parts follow the same
        // musical clock, so a child can start them in either order, even alone.
        const band=room.band={drum:false,harp:false};
        const strings=[0,72,76,79,0,76,72,69,0,74,77,81,79,77,74,0];
        l.music.arrange=i=>[band.drum&&i%4===0,band.harp?strings[i%16]:0];
        const festival=new T.Group();group.add(festival);
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          const gem=mesh(new T.OctahedronGeometry(.14),j%2?brass:mint,1.07*Math.sin(a),0,.62*Math.cos(a),festival);
          gem.material.emissive.setHex(j%2?0xe89014:0x249ca9);gem.scale.y=1.74;
        }
        festival.visible=false;
        actions.push((dt,t)=>{
          festival.visible=band.drum&&band.harp;
          festival.position.set(-2.75,2.51,5.25);
          if(!S.gentleMotion&&festival.visible){
            festival.rotation.y=t*.88;
            keeper.position.y=.2*Math.abs(Math.sin(t*Math.PI*1.8));
            keeper.rotation.z=.1*Math.cos(t*Math.PI*1.8);
          }else keeper.position.y=keeper.rotation.z=0;
        });
        function instrument(x,id,key,name){
          const active=save.arcade?.[id]?.done===true&&save.arcade[id].found===true;
          const g=new T.Group();g.position.set(x,0,9.55);group.add(g);
          const base=disc(0,.16,0,1.04,.3,ink,g);
          const trim=disc(0,.34,0,.96,.09,active?brass:0x685e83,g);
          if(!active){
            const keyhole=orb(0,.54,0,.22,0x9d92b1,g);
            keyhole.scale.y=.6;
            spot(x,5.55,'Look at the stand',()=>api.toast('Win '+(id==='scroll'?'The Lost Scroll':'Harvest Wings')+' to earn a '+name+'.',2600),1.65);
            return;
          }
          const stage=new T.Group();stage.position.y=.41;g.add(stage);
          const notes=[-1,1].map(d=>{
            const note=new T.Group();g.add(note);
            orb(0,0,0,.135,brass,note).scale.set(1.38,.85,.74);
            box(.12,.25,0,.066,.55,.066,brass,note);
            box(.225,.48,0,.263,.079,.061,brass,note).rotation.z=-.33;
            note.rotation.z=-d*.23;return note;
          });
          if(key==='drum'){
            disc(0,.58,0,.72,1.06,0xc15538,stage);
            for(const y of [.11,1.12])disc(0,y,0,.77,.14,0xffd998,stage);
            for(let j=0;j<12;j++){
              const a=j*Math.PI/6;
              const strip=box(.745*Math.sin(a),.61,.745*Math.cos(a),.069,1.06,.062,0xffe3b1,stage);
              strip.rotation.order='YXZ';strip.rotation.y=a;strip.rotation.z=j%2?.34:-.34;
            }
          }else{
            box(0,.14,0,1.51,.25,.42,wood,stage);
            for(let j=0;j<6;j++)box(-.45+.18*j,.74+.06*j,0,.034,1.13+.12*j,.05,0xffe8a2,stage);
            for(const d of [-1,1])disc(.64*d,1+.2*d,0,.105,1.9+.4*d,brass,stage);
            box(0,1.87,0,1.86,.24,.28,brass,stage).rotation.z=.54;
          }
          const aura=new T.Mesh(new T.RingGeometry(1.22,1.36,36),new T.MeshBasicMaterial({color:mint,side:T.DoubleSide}));
          aura.rotation.x=-Math.PI/2;aura.position.y=.14;g.add(aura);
          actions.push((dt,t)=>{
            aura.visible=band[key];
            notes.forEach((n,j)=>{
              n.visible=band[key];
              const u=S.gentleMotion?.53:(t*.81+j*.5)%1;
              n.position.set((j?1:-1)*(.69+u*.23),1.65+u*1.45,.17);
              n.scale.setScalar(S.gentleMotion?.85:Math.sin(u*Math.PI));
            });
            const beat=band[key]&&!S.gentleMotion?Math.max(0,Math.sin(t*Math.PI*1.8)):0;
            stage.scale.y=1+beat*.085;
            trim.material.emissive.setHex(band[key]?0xab6713:0);
            base.material.color.setHex(band[key]?0x1d827c:ink);
          });
          spot(x,5.55,()=>(band[key]?'Stop the ':'Play the ')+name,()=>{
            band[key]=!band[key];
            if(band[key]){
              api.puff(x,1,5.55,brass,6);
              if(band.drum&&band.harp)api.toast('The keeper is dancing!',2200);
            }
          },1.95);
        }
        instrument(-5.4,'locust','drum','drum');
        instrument(5.4,'scroll','harp','harp');

      }
      const pathMark=box;
      function campGames(){
        const cream=0xffedb2,navy=0x293456,teal=0x1a817b,gold=0xffb13d;
        const stations=state.stations=[];
        const rows=[['cup','Keepsake Cup',null,'Kick the ball into the glowing goal.'],...SQ.games,['bowling','Bible Bowling','1-1','Roll for a strike']];
        // An open avenue. Signs face the approaching family, even on a return visit.
        const positions=[[-17,10],[-23,10],[-30,10],[-37,10],[-24,3],[-31,3],[-37,3],[-23,18],[-30,18],[-37,18],[-17,18]];
        for(const x of [-14,-17,-20,-23,-26,-29,-32,-35]){
          for(const d of [-1,1])pathMark(x,.065,15+d*.23,.85,.06,.17,0xffeb98).rotation.y=-d*.59;
        }
        if(plaza)l.spawn=[-19,15];
        const booths=new T.Group();api.add(booths);
        let display,parts;
        const paint=new T.MeshPhongMaterial({vertexColors:true,shininess:6});
        function mesh(geometry,c,x,y,z){
          const m=new T.Object3D();
          m.position.set(x,y,z);
          parts.push({m,geometry,c});return m;
        }
        // Two fixed surfaces per booth. Hide the tall pieces when walking
        // behind the booth, leaving the floor ring, label and moving fish independent.
        function bake(ground){
          const pos=[],norm=[],rgb=[],index=[];
          for(const {m,geometry:g,c} of parts){
            if((m.position.y<.31)!==ground)continue;
            m.updateMatrix();g.applyMatrix4(m.matrix);
            const offset=pos.length/3,color=new T.Color(c);
            const {position,normal}=g.attributes;
            for(let i=0;i<position.count;i++){
              pos.push(position.getX(i),position.getY(i),position.getZ(i));
              norm.push(normal.getX(i),normal.getY(i),normal.getZ(i));
              rgb.push(color.r,color.g,color.b);
            }
            for(let i=0;i<(g.index?.count??position.count);i++)index.push(offset+(g.index?g.index.getX(i):i));
            g.dispose();
          }
          const g=new T.BufferGeometry();
          for(const [key,values] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
          g.setIndex(index);
          const part=new T.Mesh(g,paint);
          part.name=ground?'booth-floor':'booth-display';
          display.add(part);
        }
        const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
        const orb=(x,y,z,r,c)=>mesh(new T.SphereGeometry(r,10,7),c,x,y,z);
        const disc=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r*1.08,h,14),c,x,y,z);
        function hoop(x,y,z,r,c){return mesh(new T.TorusGeometry(r,.105,7,20),c,x,y,z);}
        function model(id,x,z){
          const tile=(dx,y,w,h,c)=>box(x+dx,y,z,w,h,.64,c);
          if(id==='bowling'){
            for(const d of [-1,0,1]){
              disc(x+d*.76,1.03,z,.32,1.15,cream);disc(x+d*.76,1.42,z,.36,.19,0xc9472d);
              orb(x+d*.76,1.83,z,.29,cream);
            }
            orb(x,.85,z+.78,.64,navy);tile(0,.69,2.9,.16,gold);
          }else if(id==='cup'){
            tile(0,1.87,3.1,.13,cream);
            for(const side of [-1,1])tile(side*1.47,1,.14,1.74,cream);
            for(let j=-3;j<=3;j++)box(x+j*.38,1,z,.04,1.6,.04,cream);
            const ball=orb(x,.92,z+.76,.57,0xfaf8ee);
            for(let j=0;j<5;j++)orb(x+.42*Math.cos(j*1.257),.92+.42*Math.sin(j*1.257),z+1.1,.14,navy);
            orb(x,.92,z+1.28,.19,navy);
          }else if(id==='pots'){
            for(let j=-1;j<=1;j++){
              const h=j?1:1.45;
              orb(x+j,h-.23,z,.49,j?0xbb513e:0x279c9c).scale.y=h;
              disc(x+j,h*1.42,z,.37,.17,cream);
              disc(x+j,h*1.42+.09,z,.24,.04,navy);
            }
          }else if(id==='flock'){
            for(let j=-1;j<=1;j++)orb(x+j*.51,1.16,z,.66,0xffffe8);
            for(const a of [-1,1]){tile(.54*a,.56,.18,.58,navy);orb(x+.5*a,1.43,z+.65,.21,navy);}
            orb(x,1.26,z+.61,.48,0x503e38);
            for(const a of [-1,1])orb(x+.2*a,1.34,z+1.04,.08,cream);
          }else if(id==='caravan'){
            orb(x,1.1,z,.71,0xcd8241).scale.x=1.52;
            orb(x-.15,1.65,z,.52,0xe9a35e);
            for(const a of [-1,1])tile(.65*a,.65,.21,.92,0xa45f31);
            tile(.84,1.6,.35,1.35,0xcd8241);orb(x+1,2.25,z,.4,0xe9a35e).scale.x=1.42;
            orb(x+.93,2.34,z+.35,.07,navy);
          }else if(id==='canyon'){
            for(const side of [-1,1])tile(1.25*side,1,.78,1.73,0xb25231);
            mesh(new T.CylinderGeometry(.19,.61,.87,12),gold,x,1.22,z);orb(x,.77,z,.18,cream);
            tile(0,2.02,3.36,.18,navy);
          }else if(id==='vault'){
            for(let j=0;j<3;j++){tile(j-1,.52+j*.48,.96,.37,teal);tile(j-1,.72+j*.48,.96,.1,cream);}
            mesh(new T.OctahedronGeometry(.45),gold,x+1,2.2,z);
          }else if(id==='harvest'){
            for(let j=-3;j<=3;j++){
              const h=1.98-.2*Math.abs(j);
              tile(j*.28,h/2,.09,h,0xe49424);
              orb(x+j*.28,h,z,.18,cream).scale.y=2.36;
            }
            tile(0,.94,2.07,.19,0xa52d35);
          }else if(id==='treasure'){
            tile(0,1.32,1.23,1.23,0xffcd58);hoop(x,2.14,z,.34,navy);
            for(const side of [-1,1]){tile(side*.65,1.34,.14,1.32,navy);tile(0,1.32+side*.7,1.64,.18,navy);}
          }else if(id==='relay'){
            for(let j=-1;j<=1;j++)hoop(x+j,1.33+.36*j,z,.54,gold);
            tile(0,.46,3.45,.25,0xb64037);
          }else{
            const model=SQ.riverFish(0x3abddb,1.68);model.position.set(x,1.38,z);display.add(model);
            for(let j=0;j<3;j++)hoop(x+1.18+.13*j,1.67+.26*j,z,.09+j*.022,cream);
          }
        }
        for(let j=0;j<rows.length;j++){
          const [id,name,gate]=rows[j],[x,z]=positions[j];
          parts=[];display=new T.Group();booths.add(display);
          const booth=display;
          const ready=gate?SQ.canVisit(gate,save):worlds.length>0;
          const title=gate?chapters.find(c=>c.id===gate)?.name:'';
          const clue=gate?'Finish '+title:'Find one keepsake on a secret trail';
          const url='practice.html?'+(gate?'game='+id:'cup=1')+'&from=camp';
          const station={id,x,z:z+1.75,ready,url};stations.push(station);
          disc(x,.12,z,2.25,.24,ready?teal:0x606878);
          disc(x,.26,z,2,.08,ready?0x7cc586:0x8c8a8c);
          const ring=hoop(x,.1,z+1.75,1.28,ready?gold:navy);ring.rotation.x=Math.PI/2;
          for(const a of [-1,1])box(x+a*2,1.75,z-.79,.13,3.5,.13,navy);
          box(x,3.6,z-.8,4.6,.22,1.25,ready?colors[j%5]:0x6e7482);
          const plaque=SQ.outing.sign([name,ready?((id==='cup'?'Soccer':'Play')+' · '+arcadeRank(save,id)+'/5'):'Locked · Ask here'],4.3);
          if(plaque){plaque.position.set(x,2.97,z+.35);booth.add(plaque);}
          actions.push((dt,t,team)=>{
            booth.visible=team.some(p=>Math.hypot(p.pos.x-x,p.pos.z-z)<27);
            const near=team.some(p=>Math.hypot(p.pos.x-x,p.pos.z-z)<10);
            const behind=team.some(p=>Math.abs(p.pos.x-x)<2.6&&p.pos.z<z+.4&&p.pos.z>z-6);
            if(plaque)plaque.visible=near&&!behind;
            booth.children.forEach(m=>{if(m!==plaque)m.visible=!behind||m.name==='booth-floor';});
          });
          model(id,x,z);bake(true);bake(false);parts=null;
          spot(x,z+1.75,ready?'Play '+name:'How to unlock '+name,p=>{
            if(!ready)return api.toast(clue,3800);
            invite(p,name,url);
          },2.18);

          if(query.get('return')===id)l.spawn=[x+2.4,z+2.55];
        }
      }
      if(cave){hallChoices();buildArcade(true);return;}
      if(key!=='canyon'&&!['reef','cave','roof','arch'].includes(state.theme))for(let j=0;j<(camp?6:7);j++)for(const d of [-1,1]){
        // Keep the keeper's three lamps and the knocking sign in view.
        if(camp&&(d===-1&&j<=2||d===1&&j>=4))continue;
        if(key!=='1-3'||d===1||j>4)api.tree(d*(18+j%2),19-j*7,.86+.12*(j%3));
      }
      if(cup){
        keepsakePitch({T,api,S,state,actions,worlds,keepsakes,carving,mesh,box,disc,orb});
        return;
      }
      if(camp){
        buildArcade(false);
        if(window.SQ_BUILD?.edition!=='demo'){hallChoices();campGames();}
        // The village changes with the family's progress. All four colors are local save data.
        state.tents=[];
        for(let j=0;j<4;j++){
          const x=(j-1.5)*5.5,z=23;
          let color=Number.isInteger(save.tentColors?.[j])&&colors[save.tentColors[j]]?save.tentColors[j]:j;
          const shelter=api.clothTent({x,z,color:colors[color],trim:true,glow:true});
          shelter.rotation.y=Math.PI;
          const cloth=shelter.getObjectByName('dyed-canvas');
          state.tents.push(cloth);
          spot(x,z-1.65,'Dye tent '+(j+1),()=>{
            color=(color+1)%colors.length;cloth.material.color.setHex(colors[color]);
            cloth.material.emissive.copy(cloth.material.color).multiplyScalar(.035);api.sfx('build');
            if(!SQ.outing.decorate(j,color))api.toast('Color changed for this visit.',1800);
          },1.24);
        }
        // One flower per completed chapter. Batch the petals, stems and soil by
        // material so a full garden adds the same number of draws as a small one.
        const bed=state.garden=new T.Group();bed.name='Memory garden';
        const plantPart=(geo,color,x,y,z)=>{
          const m=new T.Mesh(geo,api.mat(color));m.position.set(x,y,z);bed.add(m);return m;
        };
        for(const d of [-1,1]){
          const x=d*15;
          plantPart(new T.BoxGeometry(5.6,.26,5),0x744529,x,.13,16);
          for(let j=0;j<6;j++)plantPart(new T.BoxGeometry(5.33,.07,.58),0x945d39,x,.27,14.06+.78*j);
          for(const side of [-1,1]){
            plantPart(new T.BoxGeometry(.19,.46,5.3),0x70412c,x+side*2.8,.24,16);
            plantPart(new T.BoxGeometry(5.6,.46,.19),0x70412c,x,.24,16+side*2.58);
            for(const end of [-1,1]){
              plantPart(new T.BoxGeometry(.28,.68,.28),0xaf7044,x+side*2.8,.34,16+end*2.58);
              plantPart(new T.BoxGeometry(.32,.09,.32),0xeab766,x+side*2.8,.69,16+end*2.58);
            }
          }
        }
        complete.forEach((chapter,j)=>{
          const x=(j%2?15:-15)+(Math.floor(j/2)%6-2.5)*.81,z=14.3+Math.floor(j/12)*.83;
          const h=.88+(j%3)*.09;
          plantPart(new T.CylinderGeometry(.035,.055,h-.28,5),0x326239,x,(h+.28)/2,z);
          for(const d of [-1,1]){
            const l=plantPart(new T.SphereGeometry(.16,6,4),0x4f9943,x+d*.12,h-.25,z);
            l.scale.set(.69,1.42,.4);l.rotation.z=-d*.86;
          }
          for(let n=0;n<5;n++){
            const a=n*Math.PI*.4+j*.3;
            const petal=plantPart(new T.SphereGeometry(.135,6,4),colors[+chapter.id[0]%5],x+.147*Math.sin(a),h+.115*Math.cos(a),z-.09*Math.cos(a));
            petal.scale.set(.86,1,.8);
          }
          plantPart(new T.SphereGeometry(.125,8,5),0xffdf69,x,h+.054,z+.076);
        });
        api.scenery(bed);
        sign(-15,0,19,'Memory garden',complete.length+' of '+chapters.length+' blooms');
        const earned=SQ.games.filter(([id])=>save.games?.[id]?.done).length;
        const ribbons=chapters.filter(c=>save.trails?.[c.id]?.ribbon).length;
        sign(15,0,19,earned+' games won',ribbons+' perfect crossings');
        // Answer by walking to a side and pressing Use. Only already-finished accounts appear here.
        const deck=[
          ['1-1','Who tended Eden?','Adam','Noah',0,'Genesis 2:15','God put Adam in the garden to tend and keep it.'],
          ['1-3','Who shut Noah in?','Noah','The LORD',1,'Genesis 7:16','The LORD shut him in.'],
          ['3-4','Who divided the sea?','The LORD','Pharaoh',0,'Exodus 14:21','Moses stretched out his hand. The LORD drove the sea back.'],
          ['4-3','How many stones did David choose?','One','Five',1,'1 Samuel 17:40','David chose five smooth stones from the brook.'],
          ['6-3','Where did the friends lower the bed?','Through the roof','Through a gate',0,'Mark 2:4','They opened the roof and lowered the bed to Jesus.']
        ].filter(([id])=>save.levels[id]?.done);
        const quiz=state.quiz={deck,index:0,correct:0,until:0};
        const page=()=>deck[quiz.index];
        if(deck.length){
          const panels=deck.map(q=>{
            const signs=[];
            for(const [txt,hint,x,y,z,w] of [[q[1],q[5],-15,3.75,-28.2,7.6],[q[2],'Use',-17,1.9,-26,3.45],[q[3],'Use',-13,1.9,-26,3.45]]){
              const board=SQ.outing.sign([txt,hint],w);
              if(board){board.visible=false;board.position.set(x,y,z);api.add(board);signs.push(board);}
            }
            return signs;
          });
          for(const i of [0,1]){
            const x=i?-13:-17;
            disc(x,.09,-25,1.47,.18,i?0x467eae:0xc4853c);
            disc(x,.87,-26,.075,1.74,0x83512a);
            const it=spot(x,-25,()=>page()[1]+' · '+page()[2+i],p=>{
              if(S.time<quiz.until)return;
              const row=page(),right=i===row[4];
              quiz.until=S.time+(right?2.35:.85);
              if(!right){api.toast('Try the other answer. '+row[5],1800);api.sfx('pop');return;}
              p.happyT=1;api.sfx('coin');api.toast(row[6]+' '+row[5],4300);
              if(SQ.Speech.on())SQ.Speech.say(row[6]);
              api.puff(x,1,-25,0xffd46b,8);quiz.correct++;
              quiz.index=(quiz.index+1)%deck.length;
              if(!quiz.index){
                SQ.outing.playPhrase('garden',3,true);
                for(const q of api.activePlayers())q.happyT=1.6;
              }
            },1.65);
            it.available=()=>S.time>=quiz.until;
          }
          disc(-15,1.68,-28.2,.1,3.36,0x765136);
          actions.push((dt,t,team)=>{
            const near=team.some(p=>Math.hypot(p.pos.x+15,p.pos.z+25)<10);
            if(near&&!quiz.near&&SQ.Speech.on())SQ.Speech.say(page()[1]+' '+page()[2]+' or '+page()[3]+'?');
            quiz.near=near;
            panels.forEach((row,j)=>row.forEach(m=>m.visible=near&&quiz.index===j));
          });
        }
        sign(-17,0,-17.6,'Story steps',deck.length?'Choose your answer':'Finish Eden to play');
        // Walk-in gallery stays in the same scene so a sibling can play outside.
        const gallery=api.secretPocket({id:'camp-gallery',name:'The family gallery',x:13,z:-25,y:.28,w:10,d:8});
        sign(16.7,0,-19.8,'Family gallery','Walk in to see finds');
        state.gallery=gallery;
        const roof=box(13,3.55,-25,10.6,.35,8.4,0xab5544);
        roof.material.transparent=true;
        actions.push((dt,t,team)=>{
          const cut=team.some(p=>Math.abs(p.pos.x-13)<6.4&&Math.abs(p.pos.z+25)<6.6);
          roof.material.opacity+=(Number(!cut)-roof.material.opacity)*Math.min(1,dt*10);
          roof.visible=roof.material.opacity>.02;
        });
        for(let j=0;j<8;j++){
          const x=9.5+j%4*2.32,z=-27.5+Math.floor(j/4)*3.6;
          const won=save.games?.[SQ.games[j][0]]?.done;
          disc(x,.53,z,.58,.5,won?0xbf8032:0x76685e);
          if(won)carving(j+1,x,1.54,z,.94);
          spot(x,z,won?'See trophy':'See challenge',()=>{
            const [id,name,gate,rule]=SQ.games[j];
            api.toast(name+' · '+(won?'Won '+(save.games[id].plays||1)+' times':SQ.canVisit(gate,save)?rule:'Finish '+chapters.find(c=>c.id===gate).name),2900);
          },1.14,.28);
        }
        for(let i=0;i<unlocked.length;i++){
          const x=-16+(i%4)*2.7,z=-10-Math.floor(i/4)*3.7;
          box(x,1.15,z,2.4,2.3,2.9,0xedc487);
          mesh(new T.ConeGeometry(2.2,1.68,4),colors[unlocked[i]%5],x,3.1,z).rotation.y=.785;
          box(x,.74,z+1.46,.86,1.47,.12,0x613b29);
          for(const d of [-1,1])box(x+d*.78,1.5,z+1.47,.38,.42,.09,0xffdf86);
        }
        if(complete.length===chapters.length){
          bunting(0,14,17,5);
          sign(0,0,11.6,'Every chapter!','Celebrate by the fire');
          spot(0,9,'Play the family finale',()=>{
            SQ.outing.playPhrase('garden',0,true);
            for(let i=0;i<10;i++)api.puff((i-5)*1.2,4+i%3,6,colors[i%5],8);
            api.players().forEach(p=>p.happyT=2);
          },1.6);
        }
        // Toys from the optional three-deck game make a playable scale.
        // Run along them like a keyboard or conduct them as an ensemble.
        const duckIds=SQ.ducks.found(save);
        if(duckIds.length){
          const choir=state.duckChoir={toys:[],beat:0,at:0,playing:false};
          const tune=[0,2,3,5,4,3,2,null,1,2,3,4,3,1,0,null,0,2,3,5,6,5,4,2,3,null,1,2,0];
          const sing=bird=>{
            bird.hop=.36;SQ.ducks.note(bird.i,true);
            if(!S.gentleMotion)api.puff(bird.x,.68,bird.z,0xffdf6c,3);
          };
          for(let i=0;i<7;i++){
            const x=(i-3)*1.29,z=9.68-Math.abs(i-3)*.24;
            const found=duckIds.includes(i);
            disc(x,.053,z,.577,.083,found?0x22839b:0x70583e);
            if(!found)continue;
            const toy=SQ.ducks.toy(api,i);api.add(toy);
            toy.position.set(x,.11,z);toy.scale.setScalar(.83);toy.rotation.y=-x*.094;
            choir.toys.push({toy,x,z,i,near:false,hop:0});
          }
          if(duckIds.length===7)spot(0,10.6,'Play the duck choir',()=>{
            if(choir.playing)return;
            choir.playing=true;choir.at=0;choir.beat=0;
          },1.55);
          actions.push((dt,t)=>{
            if(choir.playing){
              choir.at-=dt;
              if(choir.at<=0){
                if(choir.beat%4===0)SQ.ducks.chord(choir.beat);
                const i=tune[choir.beat++];
                if(i!==null)sing(choir.toys[i]);
                choir.at+=.215;
                if(choir.beat===tune.length)choir.playing=false;
              }
            }
            for(const bird of choir.toys){
              const {toy,x,z,i}=bird;
              const near=api.activePlayers().some(p=>p.onGround&&Math.hypot(p.pos.x-x,p.pos.z-z)<.61);
              if(!choir.playing&&near&&!bird.near&&bird.hop<=0)sing(bird);
              bird.near=near;
              bird.hop=Math.max(0,bird.hop-dt);
              const rise=S.gentleMotion?0:Math.sin(Math.PI*bird.hop/.36);
              toy.position.y=.11+rise*.5;
              toy.rotation.z=rise*.19*(i%2?1:-1);
            }
          });
        }
        // Each completed trail adds a colored bead around the hearth.
        bunting(0,-4,15,4.6);
        const kept=chapters.filter(c=>save.trails?.[c.id]?.done);
        const lit=Object.values(save.trails||{}).filter(r=>r?.done).length;
        for(let j=0;j<lit;j++){
          const a=Math.PI*2*j/chapters.length;
          orb(2.3*Math.cos(a),.17,5+2.3*Math.sin(a),.145,colors[j%5]);
        }
        for(let j=0;j<12;j++)orb(1.35*Math.cos(j*Math.PI/6),.25,5+1.35*Math.sin(j*Math.PI/6),.38,0x87796b);
        const flames=[0xff5a21,0xffac33,0xffe992].map((c,i)=>{
          const f=mesh(new T.ConeGeometry(1-i*.21,2.25-i*.4,8),c,0,1-i*.14,5+i*.34);f.material.emissive.setHex(c);return f;
        });
        const light=new T.PointLight(0xffad55,1.5,14);light.position.set(0,2,5);api.add(light);
        // Paper lanterns are lit before twilight. The beads count every trail,
        // the eight pedestals show the first souvenir of each region.
        for(let w=1;w<=8;w++){
          const x=(w<=4?-1:1)*13,z=11-5*((w-1)%4);
          const found=kept.some(c=>+c.id[0]===w);
          disc(x,.42,z,.82,.84,found?0xb67732:0x807964);
          disc(x,.9,z,.95,.16,found?0xffda74:0xb1a07a);
          if(found){
            carving(w,x,1.93,z,1.15);
            const grade=w===3&&save.trails?.['3-4']?.done?save.trails['3-4'].pearl:0;
            const pearlName=grade===2?'Gold pearl':grade===1?'Pearl':'';
            if(pearlName){
              const gem=state.campPearl=orb(x,1.25,z+.69,.31,grade===2?0xffc348:0xfff6ee);
              gem.material.emissive.setHex(grade===2?0x915708:0x796985);
              for(let k=-2;k<=2;k++){
                const fan=orb(x+k*.19,1.11,z+.49,.19,0xed9476);
                fan.scale.set(.76,1.62,.62);fan.rotation.z=-k*.32;
              }
              pearlSong(x,z,grade,pearlName);
            }else if(w===1&&save.trails?.['1-3']?.done&&save.trails['1-3'].wind){
              kiteSpools(x,z);
            }else spot(x,z,'Inspect '+keepsakes[w-1],()=>api.toast('World '+w+' · '+keepsakes[w-1],1800));
          }
        }
        const stars=new T.BufferGeometry(),points=[];
        for(let i=0;i<180;i++){
          const a=i*2.4,d=2+i*17%19;
          points.push(d*Math.sin(a),1+(i%17)*.39,d*Math.cos(a));
        }
        stars.setAttribute('position',new T.Float32BufferAttribute(points,3));
        const fireflies=new T.Points(stars,new T.PointsMaterial({color:0xffed9c,size:.079,transparent:true,depthWrite:false}));api.add(fireflies);
        const sun=S.sun.intensity,sky=S.scene.background?.isColor?S.scene.background:null;
        actions.push((dt,t)=>{
          const night=.5-.5*Math.cos(t*.05);
          S.sun.intensity=sun*(1-night*.72);
          S.campNight=night;
          if(S.skyDome)S.skyDome.material.color.setRGB(1-.81*night,1-.71*night,1-.28*night);
          fireflies.rotation.y=t*.053;fireflies.position.y=Math.sin(t*.96)*.26;fireflies.material.opacity=night*.95;
          if(sky)sky.setHex(0xf8b47a).lerp(new T.Color(0x26375f),night);
          flames.forEach((f,j)=>f.scale.y=1+.09*Math.sin(t*8+j*2));light.intensity=1.45+.2*Math.sin(t*6);
        });
        let song=-1;
        sign(0,0,7,'Hearth','Sit for a family song');
        spot(0,6,'Choose campfire music',()=>{
          song=(song+1)%(unlocked.length+1);
          SQ.outing.tune(unlocked[song]);
          api.toast(song<unlocked.length?'World '+unlocked[song]+' · Campfire music':'Listen to the fire',2000);
        },3);
        function desk(x,z,c,title,hint,run){
          tent(x,z,c);sign(x,0,z+2.4,title,hint);spot(x,z+3,hint,run,2.8);
        }
        const go=url=>()=>{SQ.outing.saveSetup(url.startsWith('practice.html?secret='));location.href=url;};
        const toy=toyChariot(api,0x2078db);toy.position.set(16.36,.48,-2.32);api.add(toy);
        disc(16.36,.24,-2.32,1.87,.48,0xc78237);
        for(let i=0;i<6;i++)for(let j=0;j<2;j++)box(15.55+i*.32,2.85-j*.34,-3.12,.32,.34,.08,(i+j)%2?0x292135:0xfff6d3);
        disc(15.33,1.55,-3.12,.068,3.1,0x734123);
        actions.push((dt,t)=>{toy.rotation.y=.83+(S.gentleMotion?0:.26*Math.sin(t*1.6));});
        spot(16.36,-.95,save.arcade?.chariot?.found?'Race in Chariot Champions':testing?'Try the little chariot':'Ask for a clue',()=>{
          if(!testing&&!save.arcade?.chariot?.found)return api.toast(SQ.arcade.hint('chariot'),4200);
          if(!SQ.arcade.discover('chariot'))return api.toast('Could not save the race. Try again.',2300);
          go('practice.html?secret=chariot')();
        },2.08);
        if(save.arcade?.chariot?.done){
          disc(19,.46,-1,.68,.92,0x75361e);
          orb(19,1.14,-1,.48,0x256cd8);box(19,1.65,-1,.15,.37,.72,0xffc530);
          spot(19,-.72,()=>SQ.arcade.wearing('raceHelmet')?'Put away racing helmet':'Wear racing helmet',()=>{
            if(SQ.arcade.helmet(!SQ.arcade.wearing('raceHelmet'))){api.bell(1);}
          },1.52);
        }
        const stalk=new T.Group();stalk.position.set(-9.4,0,-2.33);api.add(stalk);
        disc(0,.21,0,1.04,.42,0x9d5741,stalk);
        disc(0,.81,0,.088,1.24,0x5ba549,stalk);
        for(let j=0;j<11;j++){
          const a=j*Math.PI*2/11;
          const petal=orb(.63*Math.cos(a),1.36,.63*Math.sin(a),.404,0xffbb24,stalk);
          petal.scale.set(1.12,.32,.57);petal.rotation.y=-a;
        }
        disc(0,1.41,0,.48,.18,0x633f31,stalk);
        const friend=gardenBird(api,0);friend.scale.setScalar(.82);friend.position.y=1.5;
        friend.userData.shield.visible=false;stalk.add(friend);
        actions.push((dt,t)=>{
          if(S.gentleMotion)return;
          friend.position.y=1.48+.35*Math.max(0,Math.sin(t*2.2));friend.rotation.y=.49*Math.sin(t*1.46);
        });
        spot(-9.4,-2.33,save.arcade?.locust?.found?'Play Harvest Wings':testing?'Meet the bird':'Ask for a clue',()=>{
          if(!testing&&!save.arcade?.locust?.found)return api.toast(SQ.arcade.hint('locust'),4200);
          if(!SQ.arcade.discover('locust'))return api.toast('Could not save the garden. Check your family save.',2300);
          go('practice.html?secret=locust')();
        },2.03);
        if(save.arcade?.locust?.done){
          disc(-11.9,.44,-2.4,.66,.88,0x995138);
          for(const side of [-1,1]){
            for(let h=0;h<4;h++){
              const wing=orb(-11.9+side*(.23+.078*h),1.2+.085*h,-2.4,.19,[0x164773,0x007ca9,0x2fd9df,0xffa84f][h]);
              wing.scale.set(.71,2.1,.48);wing.rotation.z=-side*(.28+.22*h);
            }
          }
          spot(-11.9,-2.4,()=>SQ.arcade.wearing('gardenSuit')?'Put away kingfisher wings':'Wear kingfisher wings',()=>{
            if(SQ.arcade.costume(!SQ.arcade.wearing('gardenSuit'))){api.sfx('pickup');}
          },1.3);
        }
        // A rolled map, tucked behind the library.
        const paper=new T.Group();paper.position.set(8,0,-2.42);api.add(paper);
        disc(0,.16,0,1.12,.32,0x69372b,paper);
        disc(0,.34,0,1.05,.08,0xeaa740,paper);
        const roll=new T.Group();paper.add(roll);roll.position.y=1.38;
        box(0,0,0,1.38,1.57,.08,0xffebb1,roll);
        for(const sign of [-1,1]){
          disc(0,.74*sign,0,.134,1.81,0xab5331,roll).rotation.z=Math.PI/2;
          for(const side of [-1,1])orb(side*.91,.74*sign,0,.134,0xffbe43,roll);
        }
        for(let i=0;i<5;i++)box(.32*Math.sin(i*2),i*.22-.48,.065,.16,.077,.06,0x9c5130,roll).rotation.z=i*.63;
        orb(.23,.35,.088,.184,0xc33632,roll);
        actions.push((dt,t)=>{
          if(!S.gentleMotion){roll.rotation.y=.28*Math.sin(t*1.44);roll.position.y=1.4+.12*Math.sin(t*2);}
        });
        spot(8,-2.1,save.arcade?.scroll?.found?'Play The Lost Scroll':testing?'Unroll the hidden map':'Ask for a clue',()=>{
          if(!testing&&!save.arcade?.scroll?.found)return api.toast(SQ.arcade.hint('scroll'),4200);
          if(!SQ.arcade.discover('scroll'))return api.toast('Could not save the map. Check your family save.',2400);
          go('practice.html?secret=scroll')();
        },2.1);
        if(save.arcade?.scroll?.done){
          disc(11,.35,-1.8,.85,.7,0x8f523b);
          for(const side of [-1,1]){
            orb(11+.3*side,.85,-1.8,.3,0xffb92f).scale.set(.77,.31,1.62);
            orb(11+.3*side,.99,-1.73,.18,0xffef72);
          }
          spot(11,-1.8,()=>SQ.arcade.wearing('goldSandals')?'Put away golden sandals':'Wear golden sandals',()=>{
            if(SQ.arcade.shoes(!SQ.arcade.wearing('goldSandals'))){api.sfx('pickup');}
          },1.45);
        }
        spot(-12,5,'Change chapter clothes',()=>SQ.outing.chapterOutfit(),1.45);
        sign(-12,0,5,'Chapter clothes','Star rewards');
        desk(-8,2,0x408787,'Wardrobe','Change outfit',()=>SQ.outing.outfit());
        desk(8,2,0xb75540,'Library','Read our verses',go('index.html#shelf'));
        if(worlds.length){
          const podium=state.cupStand=new T.Group();
          podium.position.set(19,0,9.45);
          cupDisplay(T,podium,mesh,disc,save.keepsakeCup);
          api.scenery(podium);
          sign(19,0,9.45,'Keepsake Cup','Play ball');
          const mat=disc(17.25,.038,10.55,.91,.065,0x166c64);
          disc(17.25,.079,10.55,.56,.04,0xffd158);
          spot(mat.position.x,mat.position.z,'Play Keepsake Cup',p=>invite(p,'Keepsake Cup','practice.html?cup=1&from=camp'),1.8);
        }
        const suns=save.games?.vault?.suns;
        if(Number.isInteger(suns)&&suns>=3&&suns<=8){
          const podium=new T.Group();podium.position.set(-5.5,0,12.75);
          const medal=state.sunBadge=new T.Group();medal.position.set(-5.5,1.75,12.75);
          const c=suns===8?0xffe785:0xffaf50;
          const stone=api.texMat(0x985937,'wood'),edge=api.mat(0xffde88),paint=api.mat(0x21776f);
          const rays=new T.MeshBasicMaterial({color:c});
          const part=(parent,m,geo,x,y,z)=>{
            const item=new T.Mesh(geo,m);item.position.set(x,y,z);parent.add(item);return item;
          };
          for(const [r,y,h,mat] of [[.81,.14,.28,stone],[.57,.58,.72,paint],[.72,.96,.14,stone],[.68,1.07,.08,edge]]){
            part(podium,mat,new T.CylinderGeometry(r,r*1.1,h,8),0,y,0);
          }
          part(medal,edge,new T.CylinderGeometry(.52,.52,.17,16),0,0,0).rotation.x=Math.PI/2;
          part(medal,paint,new T.TorusGeometry(.39,.05,6,20),0,0,.105);
          part(medal,rays,new T.SphereGeometry(.29,12,8),0,0,.095).scale.z=.57;
          for(let k=0;k<8;k++){
            const a=k*Math.PI/4;
            part(medal,rays,new T.ConeGeometry(.15,.35,4),.71*Math.sin(a),.71*Math.cos(a),0).rotation.z=-a;
          }
          if(suns===8)for(const s of [-1,1])for(let i=0;i<3;i++){
            part(medal,edge,new T.BoxGeometry(.55-i*.08,.105,.09),s*(.98-.045*i),.18-.145*i,.01).rotation.z=s*.31;
          }
          api.scenery(podium);api.scenery(medal);
          actions.push((dt,t)=>{medal.rotation.y=S.gentleMotion?0:.28*Math.sin(t*1.6);});
        }
        // A shared camp trophy. Fly one star pennant for each of the first
        // three completed routes. The Games board keeps the lifetime count.
        const nights=SQ.night.total(save);
        if(nights){
          const line=api.add(new T.Group());
          line.name='game-night-pennants';line.position.set(-9,0,12);
          const banners=state.banners=[],count=Math.min(3,nights);
          for(const s of [-1,1]){
            disc(s*2.27,2.43,0,.048,4.86,0x79502a,line);
            orb(s*2.27,4.89,0,.118,0xffce66,line);
          }
          box(0,4.7,0,4.54,.05,.05,0xebc781,line);
          for(let i=0;i<count;i++){
            const x=(i-(count-1)/2)*1.44;
            const points=[],colors=[];
            function tri(a,b,c,tint,offset=0){
              const color=new T.Color(tint);
              for(const [u,v] of [a,b,c]){
                points.push(u,v,offset);colors.push(color.r,color.g,color.b);
              }
            }
            const a=[-.61,0],b=[.61,0],c=[.61,-.84],d=[0,-1.25],e=[-.61,-.84];
            const dye=[0xd75532,0x087f79,0x6c47a9][i];
            tri(a,b,c,dye);tri(a,c,e,dye);tri(c,d,e,dye);
            const star=n=>{
              const r=n%2?.175:.395;
              return [r*Math.sin(n*Math.PI/5),r*Math.cos(n*Math.PI/5)-.53];
            };
            for(let j=0;j<10;j++)tri([0,-.53],star(j),star(j+1),0xffed92,.013);
            const geo=new T.BufferGeometry();
            geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
            geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
            const flag=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
            flag.position.set(x,4.69,.04);line.add(flag);banners.push(flag);
          }
          actions.push((dt,t)=>banners.forEach((b,i)=>{
            b.rotation.x=S.gentleMotion?-.18:-.22+.15*Math.sin(t*2.7+i);
          }));
        }
        const trip=SQ.night.route(save);
        desk(-9,12,0xa45233,'Games',trip?'Continue game night':'Games to the left',trip?go('index.html#night'):()=>api.toast('Follow the arrows left. Stand in a gold ring and press Use.',3500));
        // Walkable trailhead. Side pads turn the sign, center starts the selected run.
        tent(9,12,0x3977a6);
        const openTrails=chapters.filter(c=>SQ.canVisit(c.id,save));
        const remembered=query.get('return');
        const signpost=state.trailhead={rows:openTrails,index:Math.max(0,openTrails.findIndex(c=>c.id===(remembered||save.last)))};
        if(openTrails.some(c=>c.id===remembered))l.spawn=[9,17];
        function pointTrail(delta){
          const board=signpost.board;
          if(board){board.removeFromParent();board.material.map?.dispose();board.material.dispose();}
          if(openTrails.length)signpost.index=(signpost.index+delta+openTrails.length)%openTrails.length;
          const item=signpost.item=openTrails[signpost.index];
          const next=signpost.board=SQ.outing.sign(item?[paths[item.id][1],(signpost.index+1)+' / '+openTrails.length+' · '+(save.trails?.[item.id]?.ribbon?'Ribbon earned':'Practice trail')]:['Trails','Finish a chapter first'],5.4);
          if(next){next.position.set(9,3.72,12.9);api.add(next);}
          if(delta&&item){api.bell(signpost.index%5);api.toast(item.name+' · '+paths[item.id][1],1600);}
        }
        pointTrail(0);signpost.turn=pointTrail;
        for(const d of [-1,1]){
          const x=9+d*2.73;
          disc(x,.085,15,1,.17,0x327595);
          for(const k of [-1,1])box(x,.18,15+k*.22,.78,.06,.17,0xffdc89).rotation.y=d*k*.63;
          spot(x,15,d===1?'Next trail':'Previous trail',()=>pointTrail(d),1.33);
        }
        disc(9,.08,15,1.16,.16,0xeeb441);
        spot(9,15,()=>signpost.item?'Run '+paths[signpost.item.id][1]:'Finish a chapter to unlock trails',p=>{
          if(signpost.item)invite(p,paths[signpost.item.id][1],'practice.html?trail='+signpost.item.id+'&from=camp');
          else api.toast('Complete In the Beginning first.',2400);
        },1.39);
        echoCircle();
        // Four free places, including solo. Resting never captures the controls.
        function musicByTheFire(){
          const hearth=state.hearth={places:[],playing:false,beat:0,songs:0,earned:save.hearthSong===true};
          const bells=state.bells={order:[0,2,3,1],pads:[],steps:[],count:0,open:false};
          const pipe=state.flute={earned:save.campPipes===true,left:0,plays:0};
          const canSit=p=>p.onGround&&!p.riding&&!p.seat&&!p.carrying&&!p.carriedBy&&!p.holding&&!p.bubble&&!p.rollT;
          const party=()=>api.players().filter(SQ.outing.present);
          const gold=0xffc546,wood=0x754028,cream=0xffefa9;
          const hints=l.playHint;
          l.playHint=()=>hints?.()||hearth.hint||bells.hint||'';
          function hint(o,line){if(o.hint!==line){o.hint=line;api.refreshHUD();}}
          function lantern(x,y,z){
            const root=new T.Group();root.position.set(x,y,z);api.add(root);
            const core=mesh(new T.CylinderGeometry(.23,.23,.42,8),0xffc235,0,0,0,root);
            mesh(new T.TorusGeometry(.124,.027,6,12),wood,0,.416,0,root);
            const tail=mesh(new T.ConeGeometry(.068,.22,8),0xd94621,0,-.421,0,root);
            tail.rotation.z=Math.PI;
            core.scale.y=1.36;
            for(const side of [-1,1])disc(0,side*.3,0,.19,.07,wood,root);
            return {root,core};
          }
          // Embroidered cushions on low split logs. The open middle preserves
          // the camp jukebox, the duck choir and the completed-campaign finale.
          for(let i=0;i<4;i++){
            const side=i%2?1:-1,x=side*3.08,z=i<2?6.24:3.54;
            const g=new T.Group();g.position.set(x,0,z);g.rotation.y=Math.atan2(-x,5-z);
            const log=mesh(new T.CylinderGeometry(.24,.24,1.64,10),wood,0,.22,0,g);log.rotation.z=Math.PI/2;
            for(const sd of [-1,1]){
              const cap=disc(sd*.83,.22,0,.21,.045,0xd89a53,g);cap.rotation.z=Math.PI/2;
              box(sd*.54,.43,0,.087,.16,.84,cream,g);
            }
            box(0,.434,0,1.26,.14,.83,colors[i],g);
            box(0,.51,0,.31,.018,.31,cream,g).rotation.y=Math.PI/4;
            api.scenery(g);
            const seat={x,z,pulse:0,gem:orb(x,.56,z,.15,cream)};
            hearth.places.push(seat);
            const it=spot(x,z,()=>seat.who?'Stand up':'Sit by the fire',p=>{
              if(p.byFire===seat){p.byFire=null;seat.who=null;return;}
              if(seat.who||!canSit(p)||p.byFire)return;
              p.pos.set(x,0,z);p.vel.set(0,0,0);p.standingOn=null;p.byFire=seat;
              seat.who=p;seat.pulse=1;api.bell(i%3);
            },1.39);
            it.priority=2;
            it.available=p=>p.byFire===seat||(!seat.who&&!p.byFire&&canSit(p));
          }
          const lanterns=hearth.lanterns=[];
          for(let j=0;j<8;j++){
            const a=j*Math.PI/4;
            lanterns.push(lantern(1.93*Math.sin(a),3.11+.24*Math.cos(2*a),5+1.93*Math.cos(a)));
          }
          function listen(dt,t){
            const ps=party();
            for(const seat of hearth.places){
              const p=seat.who;
              if(p&&(!ps.includes(p)||p.byFire!==seat||!canSit(p))){
                if(p.byFire===seat)p.byFire=null;
                seat.who=null;
              }
              seat.pulse=Math.max(0,seat.pulse-dt*3);
              seat.gem.visible=!seat.who;
              seat.gem.material.emissive.setHex(hearth.earned?0xca6b0a:0x8b500a);
            }
            const seated=ps.filter(p=>p.byFire);
            const ready=seated.length&&seated.length===ps.length;
            if(!ready)hearth.finished=false;
            if(!seated.length)hearth.playing=false;
            if(ready&&!hearth.playing&&!hearth.finished){
              hearth.playing=true;hearth.beat=0;hearth.wait=.28;
              if(state.duckChoir)state.duckChoir.playing=false;
              pipe.left=0;
            }
            if(hearth.playing){
              hearth.wait-=dt;
              if(hearth.wait<=0){
                const b=hearth.beat++;
                hearth.wait+=.28;
                if(b===32){
                  hearth.playing=false;hearth.finished=true;hearth.songs++;
                  if(!hearth.earned){
                    hearth.earned=SQ.outing.keepsake('hearthSong');
                    api.toast(hearth.earned?'Eight lanterns for your family song!':'Family song finished. Could not save.',2600);
                  }
                }else{
                  SQ.outing.fireside(b,seated.length);
                  const lead=seated[b%seated.length];lead.byFire.pulse=1;
                  lead.happyT=.35;lanterns[b%8].pulse=1;
                  if(b%4===0&&!S.gentleMotion)api.puff(0,2.1,5,colors[b/4%4],4);
                }
              }
            }
            for(const [i,a] of lanterns.entries()){
              a.pulse=Math.max(0,(a.pulse||0)-dt*2);
              a.root.visible=hearth.earned||hearth.playing&&hearth.beat>i;
              const angle=i*Math.PI/4+(S.gentleMotion?0:t*.22);
              a.root.position.set(2.04*Math.sin(angle),3.46+.36*Math.cos(angle*2)+(S.gentleMotion?0:.49*a.pulse),5+2.04*Math.cos(angle));
              a.core.material.emissive.setHex(a.pulse>.32?0xffbc32:0xb0641d);
            }
            const msg=hearth.playing?'Family song · '+Math.min(8,1+Math.floor(hearth.beat/4))+' / 8':
              hearth.finished?'Family song complete':seated.length+' / '+ps.length+' seated';
            hint(hearth,seated.length?msg+' · Move to stand':'');
          }
          // The musical steps are still free to play. Lit bells remember a
          // shared ascending phrase. No time limit or reset for a wrong note.
          sign(12,0,-8,'Four bells','Jump to the light');
          function pipes(parent,scale){
            const g=new T.Group();
            for(let j=0;j<6;j++){
              const h=.96-j*.09,x=(j-2.5)*.155;
              disc(x,.48-h/2,0,.075,h,j%2?0xffbd45:0xffdf86,g);
              disc(x,.49,0,.055,.028,0x613114,g);
            }
            for(let i=0;i<2;i++)box(0,.1+i*.18,0,.97,.07,.179,0x288884,g);
            g.scale.setScalar(scale);parent.add(g);return g;
          }
          function reveal(earned){
            if(bells.open)return;
            bells.open=true;bells.count=4;
            const specs=[[16.84,-11],[19.84,-11],[19.84,-14.15],[16.84,-14.15]];
            for(const [i,[x,z]] of specs.entries()){
              const y=1.38+i*.88;
              const block=platform(x,y,z,2.64,2.55,i===3?0xcf832c:0x905c30);
              const step={x,y,z,block};bells.steps.push(step);
              // Timber posts beneath the ascending wood treads. The spans
              // are high enough to keep the return route open on the ground.
              for(const side of [-1,1]){
                box(x+side*1.07,y-.49,z,.19,.29,2.1,wood);
                for(const d of [-1,1])box(x+side*1.07,(y-.4)/2,z+d*.98,.21,y-.4,.21,0x875033);
              }
              for(const side of [-1,1])box(x,y-.12,z+side*1.23,2.64,.13,.12,0xfbc565);
              const next=specs[i+1];
              if(next){
                const angle=Math.atan2(next[0]-x,next[1]-z);
                for(const side of [-1,1]){
                  const bar=box(x+.24*side*Math.cos(angle),y+.022,z-.24*side*Math.sin(angle),.14,.04,.82,cream);
                  bar.rotation.y=angle-side*.69;
                }
              }else{
                disc(x,y+.08,z,.84,.145,0x287477);
                bells.prize=pipes(S.scene,1.23);bells.prize.position.set(x,y+1.08,z);
                bells.crown=lantern(x,y+1.14,z);
              }
              if(earned&&!S.gentleMotion)api.puff(x,y+.24,z,cream,6);
            }
            if(earned){
              const saved=SQ.outing.keepsake('bellStairs');
              api.toast(saved?'Follow the golden steps to the pipes!':'Steps open! Could not save.',2600);
            }
          }
          for(let i=0;i<4;i++){
            const x=10.5+i%2*3.3,z=-11-Math.floor(i/2)*3;
            const block=platform(x,.52,z,2.7,2.4,colors[i]);
            const number=bells.order.indexOf(i)+1;
            const ring=disc(x,.56,z,.78,.085,0xf4dda1);
            for(let j=0;j<number;j++)disc(x+(j-(number-1)/2)*.304,.615,z,.112,.036,wood);
            const bell=new T.Group();api.add(bell);bell.position.set(x,2.58,z);
            const cup=mesh(new T.CylinderGeometry(.204,.43,.64,12),gold,0,0,0,bell);
            disc(0,-.28,0,.456,.103,gold,bell);orb(0,.32,0,.107,wood,bell);orb(0,-.39,0,.13,wood,bell);
            bells.pads.push({x,z,block,ring,bell,cup,held:false,number,pulse:0});
          }
          if(save.bellStairs===true||pipe.earned)reveal(false);
          function steps(dt,t,team){
            for(const i of bells.order){
              const a=bells.pads[i],p=team.find(q=>q.standingOn===a.block.platform&&q.onGround);
              if(p&&!a.held){
                a.pulse=1;p.happyT=.66;
                SQ.outing.pipeNote(a.number-1);
                if(!hearth.playing)SQ.outing.playPhrase(p.role.id,i,true);
                if(!S.gentleMotion)api.puff(a.x,1,a.z,colors[i],5);
                if(i===bells.order[bells.count]){
                  bells.count++;
                  if(bells.count===bells.order.length)reveal(true);
                }
              }
              a.held=!!p;a.pulse=Math.max(0,a.pulse-2.75*dt);
              const next=a.number===bells.count+1,lit=a.number<=bells.count;
              a.ring.material.color.setHex(lit?0x59d6a5:next?0xffdd60:0xb69870);
              a.cup.material.emissive.setHex(next?0xffa80a:lit?0x168064:0x4b2300);
              a.bell.rotation.z=S.gentleMotion?0:.53*Math.sin(a.pulse*7)*a.pulse;
              a.bell.visible=!bells.open||!!a.pulse;
              a.bell.position.y=2.97+(next?.34:0)+(S.gentleMotion?0:a.pulse*.88);
              a.bell.scale.setScalar(next?1.28:lit?.69:.89);
            }
            if(bells.open){
              const top=bells.steps[3];
              const occupied=team.some(p=>p.standingOn===top.block.platform&&p.onGround);
              bells.prize.visible=!pipe.earned&&!occupied;
              bells.crown.root.visible=pipe.earned&&!team.some(p=>Math.hypot(p.pos.x-top.x,p.pos.z-top.z)<1.38);
              if(!S.gentleMotion)bells.prize.rotation.y=.44*Math.sin(t*2.45);
              if(!pipe.earned&&occupied){
                pipe.earned=true;api.sfx('pickup');
                const saved=SQ.outing.keepsake('campPipes');
                api.toast(saved?'Panpipes! Stand still in an open spot and use Action.':'Panpipes for this visit. Could not save.',3500);
              }
            }
            const near=team.some(p=>Math.hypot(p.pos.x-14,p.pos.z+12)<7);
            hint(bells,near?(pipe.earned?'Stand still away from toys to play the pipes':bells.open?'Follow the steps to the pipes':'Jump on bell '+(bells.count+1)+' · Count the dots'):'');
          }
          // Only offer the instrument if all ordinary actions have declined.
          pipe.ready=p=>pipe.earned&&!pipe.left&&!hearth.playing&&!state.duckChoir?.playing&&canSit(p)&&!p.byFire&&p.idleT>.32;
          pipe.play=p=>{
            if(!pipe.ready(p))return;
            pipe.solo=p;pipe.plays++;pipe.left=6;pipe.tick=0;pipe.note=0;p.happyT=1;
            if(!pipe.model)pipe.model=pipes(S.scene,.62);
          };
          function play(dt,t,team){
            listen(dt,t);steps(dt,t,team);
            if(pipe.left){
              const p=pipe.solo;
              pipe.left=Math.max(0,pipe.left-dt);pipe.tick-=dt;
              if(!team.includes(p)||p.riding||p.carriedBy)pipe.left=0;
              if(pipe.left&&pipe.tick<=0&&pipe.note<8){
                SQ.outing.pipeNote([0,1,2,3,2,1,2,0][pipe.note++]);pipe.tick+=.29;
              }
              const d=.55;
              pipe.model.position.set(p.pos.x+d*Math.sin(p.facing),p.pos.y+1.24,p.pos.z+d*Math.cos(p.facing));
              pipe.model.rotation.set(-.24,p.facing,0,'YXZ');
            }
            if(pipe.model)pipe.model.visible=pipe.left>3.56;
          }
          actions.push(play);
        }
        musicByTheFire();
        // 1 Samuel 17:32–37. David tells Saul about earlier rescues.
        // The hillside is a replay of that memory, separate from chapter progress.
        function shepherdHill(){
          const hill=state.shepherdHill={rounds:0,phase:'meet',steps:[],hint:''};
          const previous=l.playHint;
          l.playHint=()=>state.invite?previous?.():hill.hint||previous?.();
          const inMeadow=p=>p.pos.x< -20&&p.pos.z< -2;
          const hint=text=>{if(text!==hill.hint){hill.hint=text;api.refreshHUD();}};
          const entry={x:-27,z:-6};
          const saul=api.storyPerson(0x53396c,0xd2ae55,1.12,{beard:true,register:false});
          saul.position.set(-24.7,0,-5.65);saul.rotation.y=-1.65;api.add(saul);
          const say=(speaker,text)=>{
            hill.words=speaker+' · '+text;hill.speaking=4;
            api.toast(hill.words,5600);
            if(SQ.Speech.on())SQ.Speech.say(text,speaker);
          };
          disc(entry.x,.043,entry.z,1.45,.08,0xe0ac40);
          sign(-29.6,0,-4,'David’s hill','Meet King Saul');
          const gold=0xffc330;
          const rows=[[-30,-8.65,.74],[-32,-11.7,1.6],[-34,-14.4,2.46],
            [-30.5,-17.1,3.24],[-27,-14.4,2.46],[-24.8,-11.7,1.6],[-24,-8.65,.74]];
          for(const [i,[x,z,y]] of rows.entries()){
            const block=api.box({x,z,w:i===3?5.4:2.94,d:i===3?3.9:2.85,h:y,color:i===3?0x73904a:0xbe945d,tex:'stone',house:false});
            const ring=mesh(new T.TorusGeometry(1,.085,6,24),gold,x,y+.09,z);
            ring.rotation.x=Math.PI/2;ring.visible=false;
            hill.steps.push({x,y,z,block,ring});
          }
          const summit=hill.steps[3];
          const lamb=api.animalMesh('lamb');api.add(lamb);
          const actors=[{name:'David',robe:0xb75d34,scarf:0xe7be71,look:{age:'child',beard:false,staff:true}}];
          const ready=p=>inMeadow(p)&&SQ.outing.present(p);
          function reset(){
            hill.cast?.end();hill.cast=null;
            hill.phase='meet';hill.progress=0;hill.lead=null;
            if(hill.beast)hill.beast.visible=false;
            lamb.position.set(-30.2,3.24,-18.25);lamb.rotation.y=.4;
            for(const s of hill.steps){s.ring.visible=false;s.occupied=false;}
            hint('');
          }
          reset();
          function begin(p){
            hill.phase='climb';hill.lead=p;
            hill.kind=hill.rounds%2?'bear':'lion';
            hill.route=hill.rounds%2?[6,5,4,3]:[0,1,2,3];
            if(!hill[hill.kind]){
              hill[hill.kind]=api.animalMesh(hill.kind);api.add(hill[hill.kind]);
            }
            hill.beast=hill[hill.kind];hill.beast.visible=true;
            hill.beast.position.set(-31.95,3.24,-18.15);hill.beast.rotation.y=1.4;
            hill.cast=api.storyCast(actors,{allowSwap:true,assign(i,party){
              if(!party.includes(hill.lead)||!ready(hill.lead))hill.lead=party.find(ready);
              return hill.lead;
            }});
            actors[0].model=hill.cast.actors[0].mesh;
            say('Saul','You are only a boy. Goliath has fought since he was young! (1 Samuel 17, retold)');
          }
          api.interact({...entry,y:0,r:2,vRange:1.3,priority:12,
            available:()=>hill.phase==='tell'||hill.phase==='meet'&&!(hill.cooldown>0),
            label:()=>hill.phase==='tell'?'David · Tell Saul who rescued you':
              hill.rounds?'Play again · '+(hill.rounds%2?'Bear':'Lion')+' trail':'Play as David · Rescue the lamb',
            use(p){
              if(hill.phase==='meet'){if(!(hill.cooldown>0))begin(p);return;}
              if(hill.phase!=='tell')return;
              if(p!==hill.lead&&hill.lead&&Math.hypot(hill.lead.pos.x-entry.x,hill.lead.pos.z-entry.z)>2){
                if(hill.wait<8){api.toast('David is on his way. Meet him by Saul.',1800);return;}
                hill.lead=p;hill.cast.tick(0);
                api.toast('You play David now. Tell Saul what happened.',2200);return;
              }
              hill.rounds++;hill.cooldown=.38;api.bell(2);
              say('David','The LORD rescued me from the lion and the bear. He will rescue me from this Philistine too! (1 Samuel 17:37, retold)');
              hill.reply=4.7;
              reset();
            }});
          api.interact({x:summit.x,y:summit.y,z:summit.z,r:2.1,vRange:.55,priority:20,
            available:()=>hill.phase==='rescue',
            label:()=> 'Take the lamb from the '+hill.kind+' as David',
            use(p){
              if(hill.phase!=='rescue'||!p.onGround)return;
              hill.lead=p;hill.phase='tell';hill.escape=0;hill.wait=0;summit.ring.visible=false;
              api.sfx('bleat');
              say('David','I rescued the lamb. When the '+hill.kind+' turned on me, I killed it. (1 Samuel 17:34–35, retold)');
            }});
          actions.push((dt,t,team)=>{
            hill.cooldown=Math.max(0,(hill.cooldown||0)-dt);
            hill.speaking=Math.max(0,(hill.speaking||0)-dt);
            const nearby=team.some(p=>p.pos.x< -10&&p.pos.z<8);
            saul.visible=lamb.visible=nearby;
            if(hill.reply>0){
              hill.reply-=dt;
              if(hill.reply<=0&&nearby&&hill.phase==='meet')say('Saul','Go, and the LORD be with you. (1 Samuel 17:37, retold)');
            }
            if(nearby)api.posePerson(saul,{dt,talking:hill.speaking>0&&hill.words?.startsWith('Saul'),expression:hill.rounds?'calm':'worry'});
            if(hill.phase==='meet')return;
            const players=team.filter(ready);
            if(!players.length){reset();return;}
            if(hill.phase==='climb'){
              const next=hill.steps[hill.route[hill.progress]];
              const jumper=players.find(p=>p.onGround&&p.standingOn===next.block.platform);
              if(jumper&&!next.occupied){
                next.ring.visible=false;api.bell(hill.progress%3);
                if(!S.gentleMotion)api.puff(next.x,next.y+.2,next.z,gold,5);
                hill.progress++;
                if(hill.progress===4)hill.phase='rescue';
              }
              for(const s of hill.steps)s.occupied=players.some(p=>p.onGround&&p.standingOn===s.block.platform);
            }
            if(hill.phase==='tell'){
              const atSaul=players.filter(p=>Math.hypot(p.pos.x-entry.x,p.pos.z-entry.z)<2);
              hill.wait=atSaul.length&&!atSaul.includes(hill.lead)?hill.wait+dt:0;
              hill.escape=Math.min(1,hill.escape+dt*.8);
              hill.beast.visible=false;
              const u=S.gentleMotion?1:hill.escape;
              lamb.position.set(-30.2+3.2*u,3.24*(1-u)+Math.abs(Math.sin(u*3*Math.PI))*.78,-18.25+10.75*u);
              hint(hill.wait>=8?'Use Action at Saul’s circle to take David’s part':'Meet King Saul on the gold circle · Tell him what happened');
              return;
            }
            const s=hill.steps[hill.route[Math.min(3,hill.progress)]];
            s.ring.visible=true;s.ring.material.emissive.setHex(0xa56500);
            s.ring.position.y=s.y+.1+(S.gentleMotion?0:.07*Math.sin(5*t));
            const at=hill.beast.position;
            at.z=-18.06+(S.gentleMotion?0:.37*Math.sin(2*t));
            hill.beast.rotation.y=Math.atan2(lamb.position.x-at.x,lamb.position.z-at.z);
            hint(hill.phase==='climb'?'David’s memory · Jump to gold '+hill.progress+' / 4 · Helpers are for our game':'Reach the lamb and use Action · 1 Samuel 17');
          });
        }
        if(window.SQ_BUILD?.edition!=='demo')shepherdHill();


        // Optional game at the blue perch. Nothing is carried or consumed.
        // All three finds are live together so siblings may take separate paths.
        const nest=state.nest={complete:save.pipNest===true,active:false,found:0,bits:[]};
        const perch=new T.Group();perch.position.set(3,0,16);api.add(perch);
        disc(0,.69,0,.17,1.38,0x7b4a26,perch);
        disc(0,.15,0,.67,.3,0x945a32,perch);
        disc(0,1.36,0,.86,.24,0x1d7876,perch);
        disc(0,1.495,0,.75,.075,0xffd272,perch);
        const cup=new T.Group();perch.add(cup);
        for(let i=0;i<3;i++){
          const twig=mesh(new T.TorusGeometry(.55+i*.065,.071,6,16),i===1?0xb77235:0x965830,0,1.57+i*.096,0,cup);
          twig.rotation.x=Math.PI/2;
        }
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          const strand=orb(Math.sin(a)*.64,1.69,Math.cos(a)*.64,.105,i%3?0xc98d46:0x89b453,cup);
          strand.scale.set(2.25,.72,.61);strand.rotation.y=a;strand.rotation.z=i%2?.34:-.34;
        }
        cup.visible=nest.complete;
        const nameplate=SQ.outing.sign(['Pip'],1.52);
        if(nameplate){nameplate.position.set(3,.73,16.85);api.add(nameplate);}
        // Hang one bright tail feather per earned world beneath the perch.
        for(const w of SQ.pip.book(save).filter(row=>row.earned)){
          const a=(w.world-4.5)*.39;
          const feather=orb(Math.sin(a)*.79,.98,-Math.cos(a)*.73,.12,w.color,perch);
          feather.scale.set(.7,2.2,.52);feather.rotation.z=.17*Math.sin(a);
        }
        const bits=[
          ['leaf',-15.9,8,'Jump for the leaf by the left garden.',0x78cd54],
          ['twig',1,-.72,'Take the twig beside the islands.',0xf2a348],
          ['wool',16,4,'Catch the wool by the right lanterns.',0xffffff]
        ];
        for(const [name,x,z,hint,color] of bits){
          const g=new T.Group();g.visible=false;g.position.set(x,1,z);api.add(g);
          if(name==='leaf'){
            const leaf=orb(0,.02,0,.44,color,g);leaf.scale.set(.57,1.47,.18);leaf.rotation.z=-.58;
            box(-.09,-.14,.064,.046,1.34,.05,0xf8ec85,g).rotation.z=-.58;
          }else if(name==='twig'){
            box(0,0,0,.14,1.32,.14,color,g).rotation.z=-.83;
            box(.03,.37,0,.098,.62,.098,0xb16429,g).rotation.z=.17;
            orb(.48,.4,0,.117,0x8dd951,g).scale.y=1.65;
          }else{
            for(let i=0;i<6;i++)orb(.255*Math.sin(i*2),.21*Math.cos(i*2),.14*Math.sin(i*4),.29,color,g);
          }
          const rim=mesh(new T.TorusGeometry(.81,.053,6,24),0xffde63,0,0,0,g);
          rim.material.emissive.setHex(0x966c09);
          api.addGlow(g,0xffdc73,2.6,.36);
          nest.bits.push({mesh:g,name,x,z,hint,color,got:false});
        }
        const hint=()=>nest.bits.find(a=>!a.got)?.hint;
        const begin=()=>{
          nest.active=true;
          for(const bit of nest.bits)bit.mesh.visible=true;
          api.toast('Pip needs a leaf, a twig and some wool. '+hint(),4800);
        };
        const take=(bit,p)=>{
          if(!nest.active||bit.got)return;
          bit.got=true;bit.mesh.visible=false;nest.found++;
          p.happyT=.93;api.bell(nest.found-1);
          if(!S.gentleMotion)api.puff(bit.mesh.position.x,bit.mesh.position.y,bit.mesh.position.z,bit.color,7);
          if(nest.found===3){
            nest.active=false;cup.visible=true;nest.complete=true;
            const kept=SQ.pip.keepNest();
            SQ.outing.playPhrase('garden',0,true);
            api.toast(kept?'Pip has a nest! Meet him at his blue perch to invite him along.':'Nest built for this visit. Saving is unavailable.',4400);
          }else api.toast(nest.found+' of 3 · '+hint(),3200);
        };
        const twig=nest.bits[1];
        api.interact({x:twig.x,y:0,z:twig.z,r:1.68,vRange:1.5,priority:4,label:'Take the twig for Pip',
          available:()=>nest.active&&!twig.got,use:p=>take(twig,p)});
        api.interact({x:3,y:0,z:16,r:1.85,vRange:1.55,priority:4,
          label:()=>nest.active?'Ask Pip for a clue':!nest.complete?'Help Pip build a nest':SQ.pip.enabled()?'Let Pip rest at camp':'Invite Pip to find scrolls',
          use:()=>{
            if(nest.active){api.toast(hint(),3200);return;}
            if(!nest.complete){begin();return;}
            const wanted=!SQ.pip.enabled();
            const on=SQ.pip.change(wanted);
            api.toast(on!==wanted?'Could not save this choice.':on?'Pip will point out nearby scroll pieces when you play.':'Pip will stay at camp.',3200);
          }});
        actions.push((dt,t,team)=>{
          if(!nest.active)return;
          for(const bit of nest.bits){
            if(bit.got)continue;
            const pos=bit.mesh.position;
            const wool=bit.name==='wool',leaf=bit.name==='leaf';
            pos.y=(leaf?2.53:wool ? .81 : 1.16)+(S.gentleMotion?0:.12*Math.sin(t*3));
            bit.mesh.rotation.y=S.gentleMotion?0:.28*Math.sin(t*2);
            if(wool){pos.x=bit.x+(S.gentleMotion?0:1.32*Math.sin(t*1.6));pos.z=bit.z+(S.gentleMotion?0:1.82*Math.cos(t*1.6));}
            if(bit===twig)continue;
            const who=team.find(p=>!p.carriedBy&&Math.hypot(p.pos.x-pos.x,p.pos.z-pos.z)<1.54&&
              Math.abs(p.pos.y+1-pos.y)<1.14&&(!leaf||!p.onGround));
            if(who)take(bit,who);
          }
          const next=nest.bits.find(a=>!a.got);
          const pos=next?.mesh.position;
          state.target=pos?[pos.x,pos.y+1,pos.z]:null;
        });
        if(query.get('nest')==='1')begin();
        const guide=api.storyPerson(0x386272,0xffbc68,1,{beard:true});guide.position.set(-4,0,10);api.add(guide);
        api.conversation({person:guide,speaker:'Keeper',label:'Talk to the camp keeper',clue(){
          if(!testing){
            const key=['scroll','locust','chariot'].find(k=>!save.arcade?.[k]?.found);
            if(key)return {text:SQ.arcade.hint(key)};
          }
          for(const [id,x,z,text] of [
            ['scroll',8,-2.1,'Want a jumping game? Follow the light to the rolled map by the library.'],
            ['locust',-9.4,-2.33,'Follow the light to the giant sunflower to play Harvest Wings.'],
            ['chariot',16.36,-.95,'Ready to race? Follow the light to the chariot at the flag.'],
            ['cave',-16.6,4.5,'Knock three times on the wooden door to open the Secret Arcade.']
          ])if(!save.arcade?.[id]?.found)return {text,at:[x,1,z]};
          return {text:complete.length?'I remember '+(complete.find(c=>c.id===save.last)||complete[complete.length-1]).name+'. Your family has '+lit+' keepsakes by the fire.':'Welcome! Finish a chapter to bring its island and a new trail back to camp.'};}});
        actions.push((dt,t,team)=>api.posePerson(guide,{dt,talking:team.some(p=>p.pos.distanceTo(guide.position)<3),expression:'wonder'}));
        for(const [id,kind,x,z] of [['1-1','sheep',5,10],['1-3','donkey',-6,-4],['2-2','camel',7,-4],['4-3','sheep',4,12]]){
          if(!save.levels[id]?.done)continue;
          const sings=kind==='camel'&&save.games?.canyon?.done&&save.games.canyon.bells===6;
          const animal=api.follower({kind,x,z,ride:kind!=='sheep',call:true,cloth:sings?0xae3441:undefined});
          // Only free animals listen. A rider, call, or assigned leader always wins.
          const side=id==='1-1'||kind==='camel'?1:-1;
          const duckSeat=[side*3.2,7.45],fireSeat=[side*(kind==='sheep'?2.18:2.06),kind==='sheep'?8.21:1.08,0,5];
          const circle=[0,0,0,0];
          actions.push(()=>{
            const p=state.flute;
            animal.listenAt=null;
            if(animal.rider||animal.state!=='idle')return;
            if(state.hearth.playing)animal.listenAt=fireSeat;
            else if(kind==='sheep'&&state.duckChoir?.playing)animal.listenAt=duckSeat;
            else if(p.left>0){
              const q=p.solo.pos;
              circle[0]=Math.max(-20,Math.min(20,q.x+side*2.38));
              circle[1]=Math.max(-30,Math.min(24,q.z+(kind==='sheep'?1.63:-1.87)));
              circle[2]=q.x;circle[3]=q.z;
              animal.listenAt=circle;
            }
          });
          if(sings){
            const charm=state.songCamel={animal,note:0,ready:false};
            disc(0,1.56,.85,.175,.091,0xd0422d,animal.mesh);
            const bell=mesh(new T.CylinderGeometry(.085,.179,.31,12),0xffc435,0,1.37,.91,animal.mesh);
            orb(0,1.17,.94,.067,0x7b4021,animal.mesh);
            actions.push(()=>{
              const p=animal.rider;
              if(p&&charm.ready&&!p.onGround&&p.vel.y>3){
                const n=[0,1,2,1,2,0][charm.note++%6];
                api.bell(n);p.happyT=.6;
                if(!S.gentleMotion)api.puff(p.pos.x,p.pos.y+2.35,p.pos.z,[0x73dee8,0xffb247,0xeb7071][n],4);
              }
              charm.ready=!!p?.onGround;
              bell.material.emissive.setHex(p&&!p.onGround?0xffa409:0x6f3504);
            });
          }
        }
        sign(0,0,-3,'Our islands','Finish chapters to grow');
        for(let j=0;j<8;j++){
          const x=(j%4-1.5)*4.5,z=-7-5*Math.floor(j/4);
          const list=complete.filter(c=>+c.id[0]===j+1);
          disc(x,.25,z,1.73,.5,list.length?0xdca452:0x7c715d);
          if(list.length&&window.SQAtlas){
            let k=list.length-1,model;const models=[];
            function display(){
              model=models[k]||(models[k]=SQAtlas.miniature(list[k].id));model.scale.setScalar(.37);model.position.set(x,.86,z);api.add(model);
            }
            display();
            actions.push((dt,t)=>model.rotation.y=t*.26);
            spot(x,z,'See World '+(j+1)+' islands',()=>{
              if(list.length>1){k=(k+1)%list.length;S.scene.remove(model);display();}
              api.toast(list[k].name,2200);
            },2);
          }
        }
        sign(-9,0,-16,'Climbing yard','Jump off stripes');
        wallPair(-9,-21);springBoard(0,-19);sign(0,0,-16,'Seesaw','Pound one end');
        ropeBridge(8,-17);api.spring({x:-3,z:-25});api.spring({x:3,z:-25});
        spot(0,-26,'Enter the practice yard',go('practice.html'));sign(0,0,-26,'Practice','Enter the yard');
        return;
      }
      if(game){
        state.weekly=key===SQ.pickGame(save);
        state.courses={
          pots:['Twin jars','The spiral','Clay garden','Gold bands','Kiln rush'],
          flock:['Home pasture','Two folds','Hill and valley','Three colours','Lost lambs'],
          caravan:['First loop','Palm turn','The switchback','The figure eight','Desert rally'],
          canyon:['First bells','Sunset run','Zigzag pass','Hollow bend','Six bell final'],
          vault:['Eight flags','Over the ridge','Sun switchbacks','Two summits','Summit ledges'],
          harvest:['First sheaves','The high row','Windmill field','Wheat terraces','Harvest moon'],
          treasure:['Six tents','Colour clues','High places','Across the camp','Lantern hunt'],
          relay:['First roofs','Crooked street','High and low','Corner market','Rooftop finale'],
          fish:['First casts','Twin pools','River crossing','Drifting rings','Three rapids']
        }[key];
        // A stage has its own course record. An old ghost from a different
        // layout would steer players straight through the scenery.
        // Bounded, local 5 Hz samples. Records are opt-in, and a team never races a solo ghost.
        if(SQ.outing.records()&&['caravan','canyon','vault','harvest','pots'].includes(key)){
          const track=state.track=[],record=save.games?.[key];
          const past=record?.paceStage===rank+1&&record.pace;
          const valid=Array.isArray(past)&&past.length<=1500&&past.every(row=>Array.isArray(row)&&row.length===3&&row.every(n=>Number.isFinite(n)&&Math.abs(n)<1000));
          let ghost;
          if(valid&&past.length>1){
            ghost=new T.Group();api.add(ghost);ghost.visible=false;
            const coat=mesh(new T.CylinderGeometry(.29,.53,1.1,12),0xbafaff,0,.65,0,ghost);
            const head=orb(0,1.48,0,.41,0xe1ffff,ghost);
            for(const m of [coat,head]){m.material.transparent=true;m.material.depthWrite=false;m.material.opacity=.38;m.castShadow=m.receiveShadow=false;}
            state.ghost=ghost;
          }
          actions.push((dt,t,team)=>{
            const frame=(S.runTime||0)*5,i=Math.floor(frame);
            if(api.players().length!==1){if(ghost)ghost.visible=false;state.track=null;return;}
            if(!state.track)return;
            const p=api.players()[0];
            while(track.length<=i&&track.length<1500)track.push([p.pos.x,p.pos.y+(p.riding?.seat||0),p.pos.z].map(n=>Math.round(n*10)));
            if(!ghost)return;
            ghost.visible=i+1<past.length&&!S.gentleMotion;
            if(ghost.visible)ghost.position.set(...past[i].map((n,k)=>(n+(past[i+1][k]-n)*(frame-i))*.1));
          });
        }
        if(key==='canyon'){canyonRide();return;}
        if(key!=='treasure')bunting(0,-22,14,4.8);
        if(key==='pots'){
          const sets=[
            [[-4,12],[4,12],[5,4],[-5,4],[-4,-5],[4,-5]],
            [[0,13],[8,8],[7,-3],[0,-10],[-8,-5],[-6,4]],
            [[-7,12],[0,6],[7,12],[8,-4],[0,-11],[-8,-4]],
            [[-9,12],[0,12],[9,12],[9,-7],[0,-7],[-9,-7]],
            [[-6,13],[5,10],[-7,4],[7,0],[-4,-7],[4,-13]]
          ];
          const pairs=sets[rank],yard=state.yard={multi:0,active:0};
          const phased=rank>=3;
          l.playHint=()=> (phased?'Smash the flashing pairs':'Pound between two jars')+' · Doubles '+yard.multi+'/6';
          for(const [i,[cx,cz]] of pairs.entries()){
            const angle=[0,.53,1.57,.82,2.54][(i*rank+rank)%5];
            const spread=1.37+rank*.13;
            const mark=disc(cx,.035,cz,.52,.06,0xffda58);
            const pair=[];
            for(const side of [-1,1]){
              const x=cx+side*spread*Math.cos(angle),z=cz+side*spread*Math.sin(angle);
              const vase=new T.Group();api.add(vase);vase.position.set(x,0,z);
              orb(0,.58,0,.62,colors[i%5],vase);disc(0,1.08,0,.31,.45,colors[i%5],vase);
              const rim=disc(0,1.29,0,.42,.1,0xffdd84,vase);disc(0,.6,0,.64,.12,0xffdd84,vase);
              const goal=add(x,0,z,vase,p=>(!phased||Math.floor(i/2)===yard.active)&&
                (p.rollT||p.impactAt===S.time)&&inside(p,x,0,z,p.rollT?1.56:3.28-.2*rank));
              Object.assign(goal,{cx,cz,rim});
              goal.onWin=()=>{
                goal.hitAt=S.time;
                const other=pair.find(g=>g!==goal);
                if(other.got){
                  mark.visible=false;
                  if(S.time-other.hitAt<.42){yard.multi++;api.bell(Math.min(5,yard.multi));api.toast('Double! '+yard.multi+'/6',950);}
                }
                if(state.found%4===0)yard.active++;
              };
              pair.push(goal);
            }
            actions.push((dt,t)=>{
              const lit=!phased||Math.floor(i/2)===yard.active;
              mark.visible=lit&&pair.some(g=>!g.got);
              for(const g of pair)g.rim.material.emissive.setHex(lit?0xbc7100:0);
              if(lit&&!S.gentleMotion)mark.scale.setScalar(1+.14*Math.sin(t*5));
            });
          }
          sign(0,0,16,'Jump and pound','Aim between the pair');
        }else if(key==='flock'){
          const pens=state.pens=[
            [[0,-10]], [[-7,-10],[7,-10]], [[-9,-3],[7,-15]],
            [[-10,-9],[0,-15],[10,-9]], [[-12,-2],[0,-18],[12,-2]]
          ][rank].map(([x,z],i)=>({x,z,r:4.8-.37*rank,i,inside:0,color:[0x36bd80,0xf4ac37,0x5895ed][i]}));
          const names=['Leaf','Sun','Rain'];
          l.playHint=()=>pens.map(p=>names[p.i]+' '+p.inside+'/'+(6/pens.length)).join(' · ');
          for(const pen of pens){
            const {x,z,r,color,i}=pen;
            disc(x,.039,z,r,.07,color);
            sign(x,.06,z-r,names[i]+' pen','Lead the marked sheep');
            for(let j=0;j<=i;j++)orb(x+(j-i*.5)*.55,2.81,z-r,.24,color);
            // An optional friend at the pen can beckon already-following sheep
            // the last few steps. No one steals another player's flock.
            spot(x,z,'Ring the pen bell',p=>{
              api.bell(i);
              for(const f of S.followers)if(f.deliverTo===pen&&f.state==='follow'&&
                Math.hypot(f.pos.x-x,f.pos.z-z)<r+5)f.guidePair=()=>[x,z];
            },r);
          }
          for(let j=0;j<6;j++){
            const x=rank?(j%3-1)*(7+rank)+(j<3?-1:1):((j%3)-1)*7;
            const z=(j<3?12:4)+(rank===4&&j%3!==1?(j<3?3:-10):0);
            const o=add(x,0,z,new T.Group(),()=>false);
            const pen=pens[(j+(j>=3&&pens.length===3?1:0))%pens.length];
            const f=api.follower({kind:'sheep',x,z,deliverTo:pen,
              parkAt:[pen.x+(j%3-1)*1.55,0,pen.z+(j<3?-1:1)],onDeliver:p=>{pen.inside++;api.bell(pen.i);win(o,p);}});
            const tag=new T.Group();api.add(tag);
            for(let k=0;k<=pen.i;k++)orb((k-pen.i*.5)*.42,1.84,0,.195,pen.color,tag);
            actions.push(()=>{
              tag.visible=f.state==='idle'||f.state==='follow';
              tag.position.copy(f.pos);
              o.x=f.state==='follow'?pen.x:f.pos.x;
              o.z=f.state==='follow'?pen.z:f.pos.z;
            });
          }
        }else if(key==='caravan'){
          for(let j=0;j<4;j++)api.follower({kind:'camel',x:(j-1.5)*3,z:17,ride:true,call:false,rideSpeed:1.32,seat:1.43});
          const loops=[
            [[0,11],[5,5],[1,-2],[-6,-6],[-8,-14],[-2,-20],[6,-17],[9,-8]],
            [[0,11],[-7,6],[-11,-2],[-6,-11],[2,-16],[10,-10],[11,-1],[5,6]],
            [[0,11],[9,5],[12,-4],[4,-11],[-6,-13],[-13,-5],[-10,4],[-2,-4]],
            [[0,11],[-9,6],[-10,-4],[0,-9],[10,-15],[11,-23],[0,-25],[-11,-19]],
            [[0,11],[12,6],[14,-6],[0,-12],[-13,-20],[-15,-8],[-6,3],[5,-4]]
          ];
          state.hops=0;
          const route=loops[rank];
          const crests=rank?[2,4,6]:[3];
          l.playHint=()=> 'Jump through teal gates · '+state.hops+'/'+crests.length;
          route.forEach(([x,z],j)=>{
            const crest=crests.includes(j),ring=arch(x,z,crest?0x239e9a:0xec9034);
            ring.rotation.y=j?Math.atan2(route[j-1][0]-x,route[j-1][1]-z):0;
            if(crest)box(0,.42,0,5,.28,.14,0x39e4cc,ring);
            const goal=add(x,0,z,ring,p=>p.riding&&inside(p,x,0,z,2.8-.16*rank,3.8),true);
            goal.hop=crest;
            goal.onWin=p=>{
              if(!crest)return;
              if(p.onGround){p.vel.multiplyScalar(.52);api.toast('Try jumping the teal bar!',1000);return;}
              state.hops++;p.riding.gallop=Math.max(.85,p.riding.gallop||0);
              api.bell(state.hops);api.puff(x,2,z,0xbaefff,9);
            };
          });
        }else if(key==='fish'){
          const stops=[[0,0,0,0,0,0],[-1,-1,1,1,-1,1],[0,1,-1,0,-1,1],
            [1,-1,1,0,-1,0],[0,-1,1,-1,1,0]][rank];
          const pools=state.pools=[],width=rank>=3?1.26:1.42;
          const watch=state.cast={cool:0,miss:0,ready:false,best:0,chain:0};
          l.playHint=()=> 'Cast from the lit bank · Best streak '+watch.best;
          for(const side of [...new Set(stops)]){
            const x=side*9,z=side?4:11;
            disc(x,.04,z-2,5.3,.08,0x399ea9);
            const rim=disc(x,.195,z+2.55,1.8,.076,0x1b7055);
            const hoop=mesh(new T.TorusGeometry(width,.11,7,32),0xffcf47,x,.23,z);
            hoop.rotation.x=Math.PI/2;
            const f=SQ.riverFish(0xff9945,1.38);api.add(f);f.position.set(x,.46,z);
            const pool={side,x,z,rim,hoop,fish:f,phase:side*1.57};
            pools.push(pool);
            spot(x,z+2.55,'Cast when the fish enters',p=>{
              if(watch.cool||state.found>=6||side!==stops[state.found])return;
              if(!watch.ready){
                watch.cool=.29;watch.miss++;watch.chain=0;
                api.sfx('pop');api.puff(f.position.x,.39,z,0xabf8ff,4);
                api.toast('Wait for the gold flash',780);return;
              }
              watch.cool=.6;watch.miss=0;
              watch.best=Math.max(watch.best,++watch.chain);
              api.bell(Math.min(5,watch.chain-1));api.puff(f.position.x,.41,z,0xe7fcff,9);
              win(goals[state.found],p);watch.ready=false;
            },3.55).available=()=>side===stops[state.found];
          }
          for(const side of stops){
            const pool=pools.find(p=>p.side===side);
            add(pool.x,0,pool.z+2.55,new T.Group(),()=>false);
          }
          sign(0,0,rank?15:5,'Gold ring','Use when fish enters');
          actions.push((dt,t)=>{
            watch.cool=Math.max(0,watch.cool-dt);
            for(const pool of pools){
              const {fish,side,x,hoop,rim}=pool,on=side===stops[state.found];
              rim.material.color.setHex(on?0xffb135:0x1b7055);
              hoop.visible=on;
              const speed=1.63+state.found*.095+.23*rank;
              pool.phase+=dt*speed*(on&&watch.miss>=2?.55:1);
              fish.visible=!on||watch.cool<.29;
              fish.userData.fin.rotation.y=S.gentleMotion?0:.42*Math.sin(11*t);
              fish.position.x=x+4.35*Math.sin(pool.phase);
              fish.rotation.y=Math.cos(pool.phase)>0?0:Math.PI;
              if(!on){rim.material.emissive.setHex(0);fish.position.y=.46;continue;}
              hoop.position.x=x+(rank>=3?Math.sin(t*1.4+side)*(rank===4?1.58:.97):0);
              watch.ready=!watch.cool&&Math.abs(fish.position.x-hoop.position.x)<width;
              hoop.material.emissive.setHex(watch.ready?0xffa811:0x442200);
              rim.material.emissive.setHex(watch.ready?0xe59a12:0);
              fish.position.y=.46+(watch.ready&&!S.gentleMotion?.24:0);
            }
          });
        }else if(key==='treasure'){
          // The pennant clue points to a tent, not to the precise hiding
          // place. The first course accepts any order. Later routes crisscross.
          const flags=['Red','Orange','Green','Blue','Violet','White'];
          const order=[[0,1,2,3,4,5],[1,0,3,4,5,2],[2,1,4,3,0,5],[0,4,2,1,3,5],[1,3,0,5,2,4]][rank];
          const marks=[];
          l.playHint=()=>{
            const next=goals[state.found];
            return rank&&next?next.clue:'Look on both sides of the tents';
          };
          for(const [j,i] of order.entries()){
            const x=(i%3-1)*10,z=10-17*Math.floor(i/3)+(rank>2?(i%2?3:-3):0);
            tent(x,z,colors[i]||0xfff3d5);
            const dx=(i+rank)%2?3:-3,dz=(j+rank)%3===0?2.4:-2.42;
            const xx=x+dx,zz=z+dz,high=rank>1&&(j+rank)%3!==0;
            const y=high?1.22+.14*rank:0;
            if(high)platform(xx,y,zz,3.3,3.28,0xbb7643);
            const token=prize(xx,y+1,zz);
            const g=add(xx,y,zz,token,p=>inside(p,xx,y,zz,1.63,high?.68:1.35),!!rank);
            g.clue=flags[i]+' tent · '+(high?'Jump to the crate':dz>0?'In front':'Behind');
            const lantern=orb(x,4.44,z,.38,0xffd46c);marks.push({lantern,g});
            g.onWin=()=>{lantern.visible=false;api.bell(j);};
          }
          actions.push((dt,t)=>{
            for(const {lantern,g} of marks){
              lantern.visible=!g.got&&(!rank||g===goals[state.found]);
              if(lantern.visible){lantern.material.emissive.setHex(0xff9a20);lantern.position.y=4.44+(S.gentleMotion?0:.24*Math.sin(t*3));}
            }
          });
        }else if(key==='harvest'){
          const rows=[[-4,4,-4,4,-4,4,-4],[1,-6,-7,0,6,7,0],[-5,0,5,0,-5,0,5],
            [-4,4,7,-1,-8,-4,4],[0,7,-2,-8,1,8,0]][rank];
          const harvest=state.harvest={chain:0,best:0,at:-20};
          l.playHint=()=> 'Jump for high wheat · Best run '+harvest.best+'/7';
          for(const [j,x] of rows.entries()){
            const z=13-5*j;
            const up=rank&&((j+rank)%3===1||rank===4&&j%2);
            const y=up?1.18+.13*rank:0;
            if(up)platform(x,y,z,3.5,3.23,0xbe803b);
            for(let k=0;k<5;k++){
              const dx=x+(k-2)*.26;
              box(dx,y+.72,z,.12,1.4,.12,0xbd8724);
              orb(dx,y+1.4,z,.21,0xffde68).scale.y=1.9;
            }
            const g=add(x,y,z,prize(x,y+1.9,z),p=>inside(p,x,y,z,1.55,up?.83:2.6));
            g.onWin=()=>{
              harvest.chain=S.time-harvest.at<2.1?harvest.chain+1:1;
              harvest.at=S.time;harvest.best=Math.max(harvest.best,harvest.chain);
              api.bell(harvest.chain-1);
            };
          }
          api.sweeper({x:0,z:5,length:7,speed:1.1+rank*.23});api.sweeper({x:0,z:-9,length:7,speed:-1.3-rank*.21});
          if(rank>2)api.sweeper({x:0,z:-15,length:8,speed:1.66});
        }else if(key==='vault'){
          cliffClimb();
        }else{
          const roofs=[[-1.65,1.65,-1.65,1.65,-1.65,1.65,-1.65,1.65],
            [0,3,4,1,-2,-4,-1,2],[1,-2,1,4,1,-2,-4,-1],
            [0,-3,-5,-2,1,4,2,-1],[1,4,1,-2,-5,-2,1,-2]][rank];
          const heights=[[.85,1.55,2.25,.85,1.55,2.25,.85,1.55],
            [.86,1.78,2.59,2.1,1.35,2.41,1.6,.95],
            [.89,2.04,1.06,1.87,3,2.2,1.1,2.14],
            [1.03,2.15,3.32,2.2,1.14,2.28,1.85,2.92],
            [1.03,2.2,1.12,2.3,3.4,2.13,1.32,2.55]][rank];
          for(const [j,x] of roofs.entries()){
            const z=14-4.3*j,y=heights[j];
            const a=platform(x,y,z,3.9-.19*rank,3.5-.08*rank,colors[j%5]);
            a.platform.bouncy=.32;
            const ring=mesh(new T.TorusGeometry(1.22,.105,8,28),0xffce48,x,y+1.25,z);
            const g=add(x,y,z,ring,p=>{
              const players=api.activePlayers();
              return p===players[state.found%players.length]&&inside(p,x,y,z,1.74,.86);
            },true);
            g.onWin=p=>{
              api.bell(j%6);
              if(api.activePlayers().length>1)api.puff(x,y+1,z,0x77e5ff,5);
            };
          }
          sign(0,0,17,'Follow the gold','Take turns in a team');
        }
        festivalYard();
      }else{
        // The chapter number controls the turns, spacing and obstacle pattern.
        // Each route has a solid ground return and is jumpable by the Builder.
        const dir=number%2?-1:1;
        const [line,title,theme]=paths[key];
        const offsets=Array.from(line+summit,c=>Number(c)-3);
        // Keep the original entry and all stable IDs. A mirrored turn, a
        // descending ridge and a split route develop the chapter's motif.
        const count=offsets.length,pattern=summitLines[key];
        const lights=[[1,4,7],[2,5,9],[1,6,10],[2,5,11],[2,7,13]][rank];
        const ridge=[
          [0],[0,.42,.74,.16,-.26], [0,.52,.97,.4,-.52,-1.35,-.7],
          [0,.68,1.21,.34,-.32,-.85,-.25],[0,.61,1.3,.35,-.7,-1.38,-.44]
        ][rank];
        state.theme=theme;l.title=title;
        l.keepsake=title+' · '+keepsakes[world-1];
        l.startMessage=title+' · Find three lights. Land on all '+count+' decks for a ribbon!';
        const dark=theme==='night'||theme==='cave'||theme==='reef';
        const tones={grove:0x84b06d,wharf:0x57909a,falls:0x78b6b9,cave:0x70617b,night:0x464979,arch:0xb49b71,reef:0x418799,roof:0xc27753};
        const accent=tones[theme];
        if(dark){S.scene.fog?.color.setHex(theme==='reef'?0x2e6580:0x334465);}
        // Keep the sides readable as scenery. The ground along the entire route remains safe.
        if(theme==='reef'){
          // Branching coral and schooling fish are behind the playable edges.
          const school=[];
          for(const d of [-1,1]){
            for(let j=0;j<9;j++){
              const x=key==='3-4'&&d===1?20.98:d*(14.7+j%3),z=17-5*j;
              const color=[0xf47d68,0xf8bb6b,0xd16f97][j%3];
              for(const s of [-1,0,1]){
                const pts=[[0,0,0],[s*.22,.64,0],[s*.64,1.25,.2],[s*.67,1.84+.52*Math.cos(j+s),.28]].map(a=>new T.Vector3(...a));
                mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.125,6),color,x,.03,z);
                orb(x+pts[3].x,pts[3].y,z+.28,.145,color);
              }
              const fish=reefFish(j);
              school.push({fish,d,j});
            }
          }
          actions.push((dt,t)=>{
            for(const {fish,d,j} of school){
              if(d===1&&state.reef?.rings[j]?.taken)continue;
              const u=j*.61+(S.gentleMotion?0:t*.29);
              fish.position.set(d*(13+Math.cos(u+j)*1.66),2.95+j%3+.33*Math.sin(3*u),-3+16*Math.sin(u));
              fish.rotation.y=Math.atan2(-16*Math.cos(u),-d*1.66*Math.sin(u+j));
              fish.userData.fin.rotation.y=S.gentleMotion?0:.29*Math.sin(8*t+j);
            }
          });
          if(key==='3-4'){
            l.startMessage='Bonus rings on the right!';
            pearlRun(school.filter(item=>item.d===1));
          }
        }
        if(theme==='wharf'||theme==='falls'||theme==='reef'){
          for(const d of [-1,1]){
            if(key==='3-4'&&d===1)continue;
            const water=box(d*17,.055,-4-(summit.length*2.1),7,.085,51+summit.length*4.2,accent);
            water.material.transparent=true;water.material.opacity=.82;
            if(theme==='falls'){
              for(let j=0;j<6;j++){
                const H=9+Math.sin(j)*1.2,z=-8-j*1.5;
                box(18*d,H*.5,z,2.3,H,1.6,0x695e52);
                box(16.8*d,H*.5,z,.28,H,1.47,j%2?0x74c4da:0x9ee1ed);
                const pool=orb(16.3*d,.24,z,.74,0xe9ffff);
                actions.push((dt,t)=>{if(!S.gentleMotion)pool.scale.y=.54+.23*Math.sin(j+t*4);});
              }
            }
          }
        }
        for(let i=0;i<8;i++){
          const d=i%2?1:-1,x=d*16,z=13-i*4.5;
          if(key==='1-3'&&d<0&&z> -10)continue;
          if(theme==='grove'){
            api.tree(x,z,1.25,0x56824a);
            for(let a=0;a<3;a++)orb(x+Math.cos(a*2)*1.3,2.7+.45*a,z+Math.sin(a*2),.23,0xd65e32);
          }else if(theme==='cave'||theme==='night'){
            for(let j=0;j<3;j++){
              const h=1.5+(i+j)%4;
              const rock=mesh(new T.ConeGeometry(.6+j*.14,h,5),[0x8377c8,0x50bbbc,0xe48590][(j+i)%3],x+j*.82*d,h/2,z+j*.5);
              rock.rotation.z=.22*(j-1);rock.material.emissive.setHex(0x21172e);
            }
          }else if(theme==='arch'||theme==='roof'){
            box(x,2.1,z,3.3,4.2,3.5,0xd5ab7b);
            box(x,4.3,z,3.72,.36,3.92,accent);
            box(x,2.4,z+1.77,.66,1,.08,0x613e32);
            if(theme==='arch'){
              mesh(new T.TorusGeometry(1.1,.33,6,16,Math.PI),0xffe4ad,x,6.3,z);
              for(const a of [-1,1])disc(x+1.1*a,5.3,z,.32,2,0xe8c890);
            }
          }else if(theme==='wharf'){
            disc(x,3,z,.13,6,0x8d4f38);box(x+1,5,z,2,1.34,.06,0xffeabc);
          }
        }
        if(dark){
          const dots=[];
          for(let i=0;i<250;i++)dots.push(18*Math.sin(i*2.4),2+i*11%13,20-i*17%49);
          const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(dots,3));
          const motes=new T.Points(g,new T.PointsMaterial({color:theme==='reef'?0x9cdfee:0xffec9c,size:.12}));api.add(motes);
          actions.push((dt,t)=>{motes.position.y=S.gentleMotion?0:.65*Math.sin(t*.7);});
        }
        const piece=['helmet','belt','sandals','shield','breastplate'][number%5];
        const names={helmet:'Helmet · Blocks one hit',belt:'Belt · Swing',sandals:'Sandals · Jump twice to dash',shield:'Shield · Slide',breastplate:'Breastplate · Push'};
        supply(-5,17,piece,names[piece]);
        if(key==='1-3')windWharf();
        bunting(dir*4,exitZ-4,15,6.9);
        // The ground and skyline vary by region, while the return under the route stays open.
        if(!['reef','arch','cave','roof','falls'].includes(theme))for(let j=0;j<5;j++){
          const x=(j%2?1:-1)*(14+j%3),z=15-j*8;
          if(world===1||world===4)api.tree(key==='1-3'&&x<0&&z> -10?-20.5:x,z,.7+j*.09,world===4?0xbcb043:0x428959);
          if(world===2||world===5)tent(x,z,colors[(number+j)%5]);
          if(world===3||world===7){
            disc(x,1.5,z,.57,3,0xc59a6a);disc(x,3.1,z,.78,.22,0xf4ca86);
            orb(x,3.42,z,.31,0xffbb3e);
          }
          if(world===6||world===8){
            disc(x,.28,z,1.28,.56,0x477f96);
            carving(8,x,1.24,z,1.4);
          }
        }
        const finishDecks=key==='1-1'||key==='1-3'?showcaseTrail(key==='1-1',dir*4):null;
        if(finishDecks)l.startMessage=key==='1-1'?'Jump to three lights!':'Find three dock lights!';
        const route=state.route=[];
        const swatches={
          grove:[0x509555,0x88bb43],wharf:[0xb17442,0x90572e],reef:[0xf1a371,0xffcb8a],night:[0x5775a8,0x7665a9],
          cave:[0x80637e,0x65768e],arch:[0xd68b57,0xac6743],roof:[0xd7724f,0x217872],falls:[0x4da8af,0x477d93]
        };
        const signX=rank%2&&key!=='1-3'&&key!=='1-1'?-dir:dir;
        for(let j=0;j<count;j++){
          const prev=route[j-1];
          const column=j>1&&rank>=2?signX*(offsets[j]+.44*(Number(pattern[(j+rank)%6])-3)):signX*offsets[j];
          let x=rank?Math.max(-3.24,Math.min(3.24,column)):column;
          if(j===1&&rank)x=Math.max(-1.48,x); // keep clear of the cracked-block shortcut
          if(finishDecks&&j===4)x=Math.min(1.46,x);
          if(prev&&rank)x=prev.x+Math.max(-2.97,Math.min(2.97,x-prev.x));
          const space=4.14+number%3*.14;
          const z=14-j*space+(rank&&j>=2?Math.sin((j+number)*1.79)*.29:0);
          const y=rank?Math.max(.89,Math.min(6,.88+j*4.22/(count-1)+ridge[j%ridge.length])):.82+j*.59+.18*Math.sin(j+number);
          const w=3.2+((number+j)%4)*.25-(j>1?.12+.04*rank:0);
          const deckPaint=finishDecks?(key==='1-1'?0x6db54e:0x955331):swatches[theme][j%2];
          const a=platform(x,y,z,w,3.3,state.reef?(j%2?0xf1a371:0xffcb8a):deckPaint);
          if(!finishDecks&&!state.reef){
            for(const d of [-1,1]){
              box(d*(w*.5-.14),-.07,0,.11,.38,3.31,0xffdb94,a.mesh);
              if(j%2===1)disc(d*(w*.5-.22),-y/2,0,.14,Math.max(.3,y-.34),0x8e6040,a.mesh);
            }
            box(0,.19,0,.35,.04,3.22,0xffdf89,a.mesh);
          }
          if((j+number)%5===2||theme==='roof'&&j%3===1)a.platform.bouncy=.26;
          if(theme==='roof'){
            for(let k=-2;k<=2;k++)box(k*w/5,.19,0,w/5,.05,3.22,k%2?0xffedb2:0x368b91,a.mesh);
          }
          if(theme==='wharf'&&!finishDecks){
            for(const side of [-1,1])disc(side*(w/2-.18),-.43,0,.16,.97,0x97512d,a.mesh);
          }
          if(theme==='cave'||theme==='night'){
            const lamp=orb(w/2-.24,.45,-1.36,.16,0xffda73,a.mesh);lamp.material.emissive.setHex(0xffad33);
          }
          route.push({x,y,z,w,pl:a.platform});
          a.platform.ribbonBit=1<<j;
          const seal=disc(0,finishDecks ? .27 : .227,.95,.27,.028,0x694c29,a.mesh);
          actions.push(()=>{
            if(!seal.lit&&(state.landed&(1<<j))){
              seal.lit=true;seal.material.color.setHex(0xffda65);seal.material.emissive.setHex(0xd48519);
            }
          });
          if(lights.includes(j))add(x,y,z,prize(x,y+1,z),p=>inside(p,x,y,z,1.73,.94));
        }
        if(finishDecks)finishDecks(route);
        if(state.reef)reefSteps(route);
        // Frame the actual elevated route with regional architecture. All
        // backdrops clear the exit, including the extended summit approach.
        const frame=new T.Group(),paint=swatches[theme];
        const ivory=0xffe5b7,wood=0x815036,fire=0xffc851;
        const stone=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,frame);
        const ball=(x,y,z,w,h,d,c)=>{
          const m=mesh(new T.IcosahedronGeometry(1,1),c,x,y,z,frame);m.scale.set(w,h,d);return m;
        };
        const pillar=(x,y,z,w,h,c)=>disc(x,y,z,w,h,c,frame);
        if(!finishDecks){
          for(let i=0;i<count;i++){
            const {x,y,z,w}=route[i],next=route[i+1];
            if(next){
              const yaw=Math.atan2(x-next.x,z-next.z);
              for(const d of [-1,1])
                stone(x+d*.26*Math.cos(yaw),y+.069,z-.92-d*.26*Math.sin(yaw),.8,.055,.146,ivory).rotation.y=yaw-d*.66;
            }
            if(theme==='grove'){
              for(const d of [-1,1])for(const j of [-1,0,1]){
                ball(x+d*(w*.45),y-.21,z+j*1.02,.36,.24,.59,paint[(j+1)%2]);
                if(j!==0)ball(x+d*(w*.43),y+.076,z+j*1.21,.16,.14,.16,i%2?0xff856d:0xffd059);
              }
            }else if(theme==='cave'||theme==='night'){
              for(const d of [-1,1]){
                stone(x+d*(w*.5-.13),y+.022,z,.18,.067,3.19,theme==='night'?0x89b0ea:0xb497e7);
                for(const j of [-1,1])stone(x+d*(w*.5-.25),y+.074,z+j*1.39,.35,.082,.35,fire).rotation.y=.78;
              }
            }else if(theme==='arch'){
              for(let k=0;k<5;k++)stone(x+(k-2)*w/5,y-.235,z+1.6,w/5-.03,.33,.19,k%2?ivory:paint[1]);
            }else if(theme==='falls'||theme==='wharf'){
              for(const d of [-1,1]){
                for(const k of [-1,1]){
                  const px=x+d*(w*.5-.2);
                  pillar(px,y-.04,z+k*1.39,.155,.66,wood);
                  pillar(px,y+.18,z+k*1.39,.16,.08,ivory);
                }
              }
            }
          }
          for(let i=0;i<4+summit.length;i++)for(const d of [-1,1]){
            const x=d*(10.8+(i%3)*1.42),z=-15-i*3.95;
            if(key==='3-4'&&d>0&&z>-25)continue;
            const h=2.5+((i*3+number)%6)*.77;
            const tint=paint[i%2];
            if(theme==='grove'){
              pillar(x,h/2,z,.38,h,wood);
              for(const k of [-1,1])ball(x+k*.92,h,z+k*.6,1.97,1.48,2.3,k<0?0x479958:0x87bc47);
              ball(x,h+1.11,z,1.91,1.3,1.97,0x80bc59);
              for(let k=0;k<4;k++)ball(x+1.19*Math.sin(k*2),h-.83,z+.31+k*.42,.22,.25,.22,k%2?0xf69549:0xe85a5a);
            }else if(theme==='night'){
              const y=1.94+h*.57;
              pillar(x,y/2,z,.086,y,wood);
              pillar(x,y,z,.53,.93,fire);
              for(const k of [-1,1])pillar(x,y+.48*k,z,.67,.147,tint);
              ball(x,y+.72,z,.18,.28,.18,ivory);
              for(let k=0;k<4;k++)ball(x-1.68*d,y+(k%2)*.71,z+k*.77,.088,.1,.088,fire);
            }else if(theme==='cave'||theme==='reef'){
              const reef=theme==='reef';
              for(const k of [-1,0,1]){
                const c=reef?[0xff956f,0x31ccba,0xffad87][k+1]:[0x826ab7,0x5cb5d4,0x735293][k+1];
                const H=h*(k===0?1.3:.84);
                const col=mesh(new T.CylinderGeometry(.67,1.03,H,6),c,x+k,H/2,z+k,frame);
                col.rotation.z=k*.23;
                mesh(new T.ConeGeometry(.76,1.55,6),reef?ivory:0xa3cdea,x+k-k*H*.11,H+.61,z+k,frame).rotation.z=k*.23;
              }
            }else if(theme==='falls'){
              ball(x,h*.33,z,2.67,h*.67,2.57,0x607e7b);
              ball(x,h*.93,z,2.22,.56,2.46,0x85b766);
              for(let k=-2;k<=2;k++){
                stone(x-d*1.92,h*.47,z+k*.45,.34,h,.44,k%2?0x7ae3e7:0xbbeefa);
                ball(x-d*2.36,.28,z+k*.47,.71,.43,.54,0xebfffa);
              }
            }else if(theme==='wharf'){
              stone(x,.64,z,2.75,.64,4.5,wood);
              pillar(x,3.43,z,.11,6.86,wood);
              stone(x+.9*d,4.43,z,1.8,3.29,.13,i%2?ivory:0xeb9355);
              stone(x+d*.65,6.54,z,1.3,.62,.14,0xce4237);
              for(const k of [-1,1])stone(x+k*1.4,.91,z,.13,.39,4.6,ivory);
            }else{
              stone(x,h*.5,z,3.77,h,3.88,0xd3a872);
              stone(x,h,z,4.06,.33,4.15,ivory);
              for(const k of [-1,1]){
                stone(x+k,h-.95,z+1.93,.68,1.07,.11,0x643838);
                stone(x+k,h-1.56,z+2.01,.84,.17,.25,tint);
              }
              if(theme==='arch'){
                for(const k of [-1,1])pillar(x+1.19*k,h+.95,z,.26,2,0xeac285);
                mesh(new T.TorusGeometry(1.19,.25,6,20,Math.PI),ivory,x,h+1.86,z,frame);
              }else for(let k=-3;k<=3;k++)
                stone(x+k*.55,h+.42,z+1.4,.54,.21,2.04,k%2?tint:ivory).rotation.x=.22;
            }
          }
          // Keep the far silhouette scalloped and the path to the room open.
          for(let k=-5;k<=5;k++){
            const high=2.1+Math.abs(k)*1.27+Math.sin(number+k)*1.3;
            ball(dir*4+k*4,0,exitZ-11,4.8,high,4.1,dark?0x394268:theme==='grove'?0x417a56:0x96765b);
          }
        }
        if(frame.children.length)api.scenery(frame);
        // Three optional skill plays. A success gives each current player
        // a spare jump. Spending one never uses up a sibling's jump.
        const fields={
          grove:['Petals',0xec5691,'Jump to the pink flowers'],
          falls:['Drops',0x36ecf4,'Catch the falling drops'],
          cave:['Crystals',0xab7afc,'Land on the violet crystals'],
          arch:['Tiles',0x38baac,'Land on the jade tiles'],
          night:['Lanterns',0xffac40,'Leap for the drifting lanterns'],
          roof:['Flags',0xf4683e,'Leap up to the red flags'],
          wharf:['Bells',0x44dfcf,'Jump and ring the bells'],
          reef:['Pearls',0x9ffffa,'Jump through the pearl rings']
        };
        const [name,color,clue]=fields[theme];
        const trial=state.skill={name,color,got:0,links:0,stars:[],sides:[]};
        state.courses=['First crossing','High turn','Two ridges','Split path','Summit'];
        state.mask=(1<<route.length)-1;
        const painted=theme==='arch'||theme==='cave';
        const challengeIndices=[rank===0?2:1,Math.ceil(route.length*.5)-1,route.length-2];

        // A branch is a different landing for the same step. Both routes
        // give the ribbon bit, but neither can award a missing light.
        if(rank>=3){
          const first=route.length-5;
          for(const j of [first,first+1,first+2]){
            const r=route[j],side=r.x<0?1:-1;
            // Stay on one side through the fork even if the line bends.
            const x=r.x+(trial.side??=side)*3.63;
            const b=platform(x,r.y,r.z,2.95,3.15,accent);
            b.platform.ribbonBit=1<<j;
            for(const d of [-1,1])box(d*1.35,.206,0,.085,.05,3.08,0xffdc77,b.mesh);
            const alt={x,y:r.y,z:r.z,w:2.95,pl:b.platform};
            trial.sides.push(alt);
          }
        }
        // The easy line keeps all three lights. Each optional turn is
        // relative to the direction of this chapter’s original crossing.
        // A zero leaves that bonus on the main route.
        const detour=rank===0&&({
          '1-2':[1,1,0],'1-4':[-1,-1,0],'1-5':[0,0,-1],'2-2':[1,1,0],
          '2-3':[-1,0,-1],'2-4':[1,1,0],'2-5':[-1,-1,1],'3-2':[-1,-1,0],
          '3-3':[0,1,0],'3-6':[1,1,0],'3-7':[-1,-1,0],'3-8':[-1,0,1],
          '4-1':[1,1,-1],'4-2':[-1,0,1],'4-3':[1,1,0],'4-6':[-1,0,1],
          '5-1':[1,0,0],'5-2':[-1,-1,0],'5-3':[1,1,-1],'5-4':[-1,-1,0],
          '5-5':[1,1,1],'5-6':[1,1,0],'5-7':[-1,-1,0],'5-8':[-1,-1,0],
          '6-1':[1,1,0],'6-2':[-1,-1,0],'6-4':[1,0,0],'6-5':[-1,-1,1],
          '7-2':[1,1,0],'7-4':[0,0,1],'7-5':[1,1,-1],'7-6':[1,1,0],
          '8-1':[-1,-1,0],'8-2':[0,1,-1],'8-3':[1,1,-1],'8-8':[1,1,0],
          '8-9':[1,1,0],'8-11':[1,0,-1],
        })[key];
        if(detour){
          const [surface,paint]={
            grove:['flower beds',0x247452], falls:['blue pools',0x1872a2],
            cave:['violet ledges',0x68438c], arch:['green mosaics',0x146756],
            wharf:['striped rafts',0x7a4332], night:['starry ledges',0x313160],
            reef:['coral',0x248b97], roof:['red awnings',0xc74336]
          }[theme];
          l.startMessage='Follow three lights to finish. Try the '+surface+' for a spare jump!';
          detour.forEach((side,i)=>{
            if(!side)return;
            const j=challengeIndices[i],r=route[j],x=r.x+3.72*side*signX;
            const b=platform(x,r.y,r.z,2.87,3.08,paint);
            b.platform.ribbonBit=1<<j;
            if(theme==='reef'){
              for(const d of [-1,1]){
                disc(d*1.23,.01,0,.3,.48,0xfca08e,b.mesh);
                orb(d*1.23,.28,0,.23,0xaff9ed,b.mesh);
              }
            }else if(theme==='roof'||theme==='wharf'){
              for(let k=-1;k<=1;k++)box(k*1.04,.19,0,.4,.053,3.03,theme==='roof'?0xffde8b:0x68e0d6,b.mesh);
            }else if(painted){
              // Keep the actual stepping target unobstructed in the middle.
              for(const d of [-1,1])for(const f of [-1,1]){
                box(d*1.02,.2,f*1.04,.42,.04,.42,ivory,b.mesh).rotation.y=.785;
              }
            }else if(theme==='falls'){
              for(const radius of [.58,1.07]){
                const ripple=mesh(new T.TorusGeometry(radius,.039,5,20),0x9affed,0,.197,0,b.mesh);
                ripple.rotation.x=Math.PI/2;
              }
            }else if(theme==='grove'){
              for(let k=0;k<5;k++){
                const a=k*2*Math.PI/5;
                orb(.52*Math.sin(a),.2,.52*Math.cos(a),.48,color,b.mesh).scale.y=.09;
              }
              disc(0,.22,0,.37,.08,0xffdc65,b.mesh);
            }else{
              box(0,.2,0,1.72,.042,1.72,0xfbb845,b.mesh);
              box(0,.21,0,1.72,.042,1.72,0xffce5b,b.mesh).rotation.y=Math.PI/4;
              disc(0,.23,0,.65,.04,0xffeda3,b.mesh);
            }
            trial.sides.push({j,x,y:r.y,z:r.z,w:2.87,pl:b.platform});
          });
        }
        const sides=[0,1,2].map(i=>Number(line[(i*2+rank)%8])%2?1:-1);
        for(const [i,j] of challengeIndices.entries()){
          const fork=trial.sides.find(b=>b.j===j);
          const r=fork||route[j],x=fork?r.x:r.x+(.42+.13*rank)*sides[i],z=r.z;
          const g=new T.Group();api.add(g);
          const h=painted?.075:2.78+.07*rank;
          g.position.set(x,r.y+h,z);
          if(painted){
            const shape=theme==='arch'?new T.BoxGeometry(1.19,.073,1.19):new T.CylinderGeometry(.7,.78,.116,6);
            const stamp=mesh(shape,color,0,0,0,g);stamp.rotation.y=Math.PI/4;
            box(0,.085,0,.49,.06,.49,0xffefcc,g).rotation.y=Math.PI/4;
          }else if(theme==='grove'){
            for(let k=0;k<6;k++){
              const a=Math.PI*k/3;
              orb(.39*Math.cos(a),.39*Math.sin(a),0,.245,color,g).scale.z=.48;
            }
            orb(0,0,.07,.27,0xffea84,g);
          }else if(theme==='night'||theme==='wharf'){
            const light=disc(0,0,0,.37,.59,color,g);
            light.material.emissive.setHex(theme==='night'?0xe97804:0x007177);
            for(const y of [-.32,.32])disc(0,y,0,.42,.1,0x8b542d,g);
            orb(0,-.46,0,.134,0xffc433,g);
          }else if(theme==='roof'){
            box(0,0,0,.07,1.24,.07,0x854328,g);
            box(.37,.24,0,.74,.59,.081,color,g);
            box(.36,.24,.063,.25,.25,.04,0xffe693,g).rotation.z=.785;
          }else{
            orb(0,0,0,.38,color,g).scale.y=theme==='falls'?1.42:1;
            mesh(new T.TorusGeometry(.77,.067,6,20),0xf7ffff,0,0,0,g);
          }
          const skill={g,x,y:r.y+h,z,j,got:false};
          trial.stars.push(skill);
          actions.push((dt,t,team)=>{
            if(skill.got)return;
            if(!S.gentleMotion&&!painted){
              const wave=Math.sin(t*(1.34+.22*rank)+j);
              g.position.y=skill.y+wave*(theme==='falls'?.65:.14);
              if(theme==='night')g.position.x=x+wave*.6;
              g.rotation.y=.4*Math.sin(t*2);
            }
            const p=team.find(q=>{
              if(q.seat||q.carriedBy||q.bubble)return false;
              const d=Math.hypot(q.pos.x-g.position.x,q.pos.z-z);
              if(painted)return q.onGround&&q.standingOn===r.pl&&d<1.04-.075*rank;
              return !q.onGround&&q.pos.y>r.y+.39&&Math.abs(q.pos.y+1-g.position.y)<1.05&&d<1.42-.11*rank;
            });
            if(!p)return;
            skill.got=true;g.visible=false;trial.got++;
            if(trial.last!=null&&trial.last!==p.slot)trial.links++;
            trial.last=p.slot;
            for(const q of team)q.trailLeap=true;
            api.bell(trial.got+1);api.puff(g.position.x,g.position.y,z,color,8);
            api.toast(trial.got===3?name+' · All three!':'Spare jump for everyone!',1100);
            api.refreshHUD();
          });
        }
        l.airJump=p=>{
          if(!p.trailLeap)return false;
          p.trailLeap=false;api.sfx('jump');api.puff(p.pos.x,p.pos.y,p.pos.z,color,7);
          api.refreshHUD();return true;
        };
        // After a fall a short rope goes back to the last bank the family
        // actually reached. It cannot collect a light or replace a jump.
        const rest=new T.Group();api.add(rest);rest.visible=false;
        const cord=disc(0,0,0,.092,1,0xd8a054,rest);
        disc(0,.1,0,1.04,.14,0x2d887f,rest);
        for(const d of [-1,1])box(d*.24,.19,0,.66,.045,.17,0xffdf94,rest).rotation.y=-d*.68;
        const recover=state.recover={j:-1,rest};
        const climb=api.interact({x:0,z:0,y:0,r:2.14,vRange:.85,priority:2,label:'Climb back to the trail',
          available:p=>rest.visible&&p.onGround&&!p.seat&&!p.carriedBy&&!p.carrying,
          use:p=>{
            const ledge=route[recover.j];
            if(!ledge||!rest.visible||p.seat||!p.onGround)return;
            const start=p.pos.clone(),at=api.time;
            p.jumpBuf=0;p.vel.set(0,0,0);
            p.seat=()=>{
              const u=Math.min(1,(api.time-at)/(.49+ledge.y*.083));
              if(u>=1){
                p.seat=null;p.pos.set(ledge.x,ledge.y,ledge.z);p.lastSafe.copy(p.pos);p.onGround=true;
                p.standingOn=ledge.pl;p.fallPeak=ledge.y;p.fallPrev=p.pos.clone();return null;
              }
              const t=Math.min(1,u*2.2);
              return [start.x+(ledge.x-start.x)*Math.max(0,(u-.69)/.31),ledge.y*Math.min(1,u*1.2)+Math.sin(Math.PI*u)*.36,start.z+(ledge.z-start.z)*t,Math.PI];
            };
          }
        });
        actions.push((dt,t,team)=>{
          const j=31-Math.clz32(state.landed);
          if(j>=2&&j!==recover.j){
            recover.j=j;
            const r=route[j];
            climb.x=r.x+(r.x<0?1:-1)*2.45;climb.z=r.z;
            rest.position.set(climb.x,0,r.z);
            cord.position.y=r.y*.5;cord.scale.y=r.y;
          }
          rest.visible=recover.j>=2&&state.found<3&&team.some(p=>p.onGround&&p.pos.y<.37&&Math.abs(p.pos.z-climb.z)<16);
        });
        state.clean=true;state.landed=0;
        l.playHint=()=> {
          const n=(state.landed>>>0).toString(2).split('1').length-1;
          const ready=api.activePlayers().filter(p=>p.trailLeap).map(p=>'P'+(p.slot+1));
          return (state.clean?'Ribbon ':'Decks ')+n+'/'+route.length+' · '+name+' '+trial.got+'/3 · '+
            (ready.length?ready.join(' + ')+' jump again in air':clue);
        };
        if(rank>0)api.sweeper({x:0,z:9,length:6,speed:1.1+.16*rank});
        // Once a player starts the crossing, falls cost only the optional ribbon.
        actions.push((dt,t,team)=>{
          for(const p of team){
            if(p.onRibbon&&p.onGround&&p.pos.y<.35&&state.landed!==state.mask)state.clean=false;
          }
        });
        // A cooperative detour. One Builder or a pair on the two plates can extend the span.
        const posts=[-1,1].map(d=>disc(-9+d*1.55,.08,-2,.92,.16,0xffba51));
        const span=[0,1,2].map(i=>platform(-9,.9+i*1.05,-5.2-i*3.25,2.8,2.66,0xa37046));
        span.forEach(a=>a.show(false));
        const star=prize(-9,4.1,-11.7,0x86f5e9);star.visible=false;
        sign(-12,0,-2,'Team star','Builder or two friends');
        state.span=span;
        const open=p=>{
          if(state.open)return;
          state.open=true;span.forEach(a=>a.show(true));star.visible=true;
          posts.forEach(o=>o.material.color.setHex(0x56c795));
          api.sfx('build');SQ.outing.playPhrase('builder',0,true);
        };
        spot(-9,-2,'Build the side bridge',p=>{
          if(p.role.id==='builder')open(p);
          else api.toast('Switch to Builder or stand on both gold circles together.',2300);
        },3).available=()=>!state.open;
        actions.push((dt,t,team)=>{
          if(!state.open&&team.some(p=>p.role.id==='builder'&&p.braceT>0&&inside(p,-9,0,-2,3)))open();
          if(!state.open&&posts.every(o=>team.some(p=>p.onGround&&o.position.distanceTo(p.pos)<1.22)))open();
          if(state.open&&!state.star&&team.some(p=>inside(p,-9,3,-11.7,1.62,.86))){
            state.star=true;star.visible=false;api.puff(-9,4,-11.7,0x7cfff1,8);api.toast('Team star! Finish the trail to keep it.',1900);
          }
        });
        wallPair(-10,5);
        springBoard(9,12);
        api.spring({x:9,z:7,power:15});api.spring({x:9,z:2,power:16});
        if(piece==='belt'){
          api.ropeAnchor({from:[-5,0,14],to:[route[4].x,route[4].y,route[4].z],arc:4.5,label:'Use the belt to swing'});
        }
        if(piece==='sandals'){
          for(let j=0;j<4;j++){
            api.crumble({x:-6,z:12-3.5*j,top:1+j*.85,w:2.7,d:2.7});
          }
        }
        if(piece==='shield'||piece==='breastplate'){
          api.sweeper({x:6.7,z:-8,length:8,speed:1.5});
        }
        if(piece==='shield'){
          for(let j=0;j<10;j++)platform(13,2.6-j*.25,13-j*1.6,3.4,1.62);
          platform(13,1.28,15);
        }
        // Alternate equipment shortcut to a high ribbon. The normal jumps remain open.
        if(piece==='breastplate'||piece==='helmet'){
          const heavy=piece==='breastplate';
          const rock=api.box({x:-5,z:10,h:2.5,w:2.8,d:2.5,color:0x926f50,tex:'stone',house:false});
          for(const a of [-1,1])box(.18*a,1.27,0,.1,.045,1.7,0x322115,rock.mesh).rotation.y=.45*a;
          const pad=api.spring({x:-5,z:10,power:17});
          pad.platform.on=false;
          const marks=[];
          if(!heavy){
            // Visible from the approach, including the lower couch camera.
            for(const [x,y,angle] of [[-.12,.85,-.48],[-.08,.32,.63],[-.06,-.18,-.55],[0,-.73,.36]]){
              const line=box(x,y,1.27,.12,.74,.045,0xffdb73,rock.mesh);
              line.rotation.z=angle;line.castShadow=false;marks.push(line);
            }
            actions.push((dt,t,team)=>{
              if(pad.platform.on)return;
              const ready=team.some(p=>p.armor.helmet);
              for(const m of marks)m.material.emissive.setHex(ready?0xff8b20:0).multiplyScalar(S.gentleMotion?.7:.65+.35*Math.sin(t*5));
            });
          }
          const clear=p=>{
            if(pad.platform.on)return;
            if(!p.armor[piece]){api.toast('Find the equipment on the stand.',1700);return;}
            state.shortcutOpen=true;
            rock.show(false);if(heavy){
              rock.mesh.position.x-=3.6;rock.mesh.visible=true;
              rock.platform.minX-=3.6;rock.platform.maxX-=3.6;rock.platform.on=true;
            }
            pad.platform.on=true;api.sfx('build');api.puff(-5,1,10,0xc2a078,10);
            api.toast('Spring open! Jump on the red pad ahead.',2300);
          };
          spot(-5,12,heavy?'Push the heavy block':'Break the cracked block',clear).available=()=>!pad.platform.on;
          if(!heavy){
            const smash=spot(-5,16,'Smash the glowing block ahead',clear,3.55);
            smash.available=p=>!!p.armor.helmet&&!pad.platform.on;
          }
        }
        const sx=dir*4,sz=exitZ;
        api.secretPocket({id:'hideaway-'+key,name:l.keepsake,x:sx,y:1,z:sz,w:6,d:5});
        // Show progress from the crossing. The three lamps correspond to the
        // actual pickups, including when siblings collect in reverse order.
        const door=state.trailDoor={lamps:[],panels:[],open:false,amount:0};
        const trim=key==='1-1'?0x2a7754:key==='1-3'?0x196b77:accent;
        const entry=sz+2.32,lintel=sz-2.46;
        for(const d of [-1,1]){
          const panel=box(sx+d*1.5,2.37,entry,3,2.74,.12,trim);
          door.panels.push(panel);
          for(const x of [-1,0,1])box(x,0,.09,.1,2.72,.06,0xffc779,panel);
          box(sx+d*2.91,2.54,entry,.25,3.18,.37,0x7f4e32);
        }
        box(sx,4.05,lintel,6.68,.54,.54,trim);
        box(sx,4.38,lintel,6.86,.15,.65,0xffd678);
        for(const d of [-1,0,1]){
          const rim=mesh(new T.TorusGeometry(.42,.088,6,16),0xffc668,sx+d*1.68,4.1,lintel+.34);
          const lamp=orb(0,0,0,.36,0x513d42,rim);door.lamps.push(lamp);
        }
        const token=carving(world,sx,2.26,sz,1.25);token.visible=false;
        const last=add(sx,1,sz,token,p=>state.found===3&&inside(p,sx,1,sz,1.7,1.2),true);
        const notice=SQ.outing.sign(['Hidden room','Find all three lights'],4.3);
        if(notice){notice.position.set(sx,2.42,entry+.22);api.add(notice);}
        goals.slice(0,3).forEach((light,i)=>{
          light.onWin=()=>{
            const lamp=door.lamps[i];
            lamp.material.color.setHex(0xfff6b8);lamp.material.emissive.setHex(0xffbf24);
            if(state.found!==3)return;
            door.open=true;last.ordered=false;token.visible=true;
            if(notice)notice.visible=false;
            api.toast('Three lights! Jump inside for the keepsake.',2300);
            api.puff(sx,3.4,entry,0xffda6e,12);
          };
        });
        actions.push((dt,t,team)=>{
          // A player can walk inside early. Part the curtains nearby so
          // nobody is hidden, but keep the reward tied to all three lights.
          const peek=team.some(p=>inside(p,sx,1,sz,4.7,3));
          const target=door.open||peek?1:0;
          door.amount=S.gentleMotion?target:door.amount+(target-door.amount)*Math.min(1,dt*8);
          door.panels.forEach((panel,i)=>{
            panel.scale.x=1-.91*door.amount;
            panel.position.x=sx+(i?1:-1)*(3-1.5*panel.scale.x);
          });
          if(notice)notice.visible=!door.open&&!peek;
          if(peek&&!door.open&&!door.near){
            const count=3-state.found;
            api.toast('Find '+count+' more light'+(count===1?'':'s')+' on the steps.',1900);
          }
          door.near=peek;
        });
        if(world===1||world===4||world===7)ropeBridge(11,-9);
        if(key!=='3-4'&&(world===2||world===3||world===5))tent(11,-14,colors[world%5]);
        if(world===6||world===8)api.sweeper({x:-9,z:-15,length:8,speed:.9});
      }
    },
    update(api,dt){
      const team=api.activePlayers();
      for(const fn of actions)fn(dt,S.time,team);
      if(!goals.length||S.finaleStarted)return;
      const active=goals.find(o=>!o.got);
      for(const o of goals){
        if(o.got)continue;
        if(o.ordered&&o!==active){
          const preview=key==='caravan'&&goals[state.found+1]===o;
          o.obj.visible=preview;
          if(preview)o.obj.scale.setScalar(.68);
          continue;
        }
        if(o.ordered&&o===active){
          o.obj.visible=true;
          if(key==='caravan')o.obj.scale.setScalar(1);
        }
        const who=team.find(p=>o.rule(p));
        if(who){
          o.got=true;o.obj.visible=false;state.found++;
          if(o.onWin)o.onWin(who);
          api.puff(o.x,o.y+.6,o.z,0xffd269,9);api.sfx('pickup');api.servant(who,1,'for helping the team!');
          api.task('outing');who.happyT=.9;
        }
      }
      const next=goals.find(o=>!o.got);
      state.target=next&&key!=='treasure'?[next.x,next.y+1,next.z]:null;
      if(key==='relay'&&team.length<2&&state.turn){state.turn=null;api.refreshHUD();}
      if(key==='relay'&&next&&team.length>1){
        const slot=team[state.found%team.length].slot+1;
        if(state.turn!==slot){state.turn=slot;api.toast('P'+slot+' · Your turn!',1800);}
      }
    }
  });
  if(cave){
    Object.assign(l,{id:'outing-arcade',title:'Secret Arcade',spawn:[0,4.4],time:'night',
      bounds:{minX:-9.1,maxX:9.1,minZ:-.47,maxZ:8.6},life:false,rim:false,horizon:false,
      groundColor:()=>0x61556f,artDirection:{checkpointSigns:false},
      startMessage:'Walk up to a game to play or get a clue.',
      music:{bpm:108,notes:[60,64,67,0,69,67,64,0,62,65,69,0,67,65,62,0],bass:[36,43,45,40,38,45,43,38]}});
  }else if(camp&&!game&&!chapter&&query.get('clue')==='cave'){
    l.spawn=[-15.1,5.3];l.startMessage='Keeper · Knock three times at the wooden door. Then step inside!';
  }else if(camp&&!game&&!chapter&&['scroll','locust','chariot'].includes(query.get('clue'))){
    const garden=query.get('clue')==='locust',race=query.get('clue')==='chariot';
    l.spawn=race?[17.8,-.65]:garden?[-8.1,-1.56]:[9.3,-1.56];
    l.startMessage='Keeper · '+(race?'Try the little chariot at the flag!':garden?'Meet the bird at the sunflower!':'Unroll the map to play The Lost Scroll!');
  }
  if(chapter&&!camp&&!game){
    l.bounds.minZ=exitZ-7;
    const [,name,theme]=paths[key];
    l.title=name;
    l.artDirection={...l.artDirection,checkpointSigns:false};
    if(['night','cave','reef'].includes(theme))l.time='night';
  }
  if(cup){
    l.world='Family games';l.excursion='cup';l.spawn=[1.7,6.3];
    l.bounds={minX:-10,maxX:10,minZ:-10,maxZ:12};
    l.life=false;l.artDirection={checkpointSigns:false};
    l.startMessage='Kick the ball on the gold spot. Run sideways to the next one!';
    l.tasks=[{id:'outing',label:'Score in the glowing goal',total:Math.max(3,worlds.length)}];
    l.ending={message:'One team, one cup!'};
  }
  if(key==='canyon'){
    l.bounds={minX:-23,maxX:23,minZ:-170,maxZ:27};
    l.time='sunset';l.artDirection={checkpointSigns:false};
    l.terrain=(x,z)=>{
      const u=Math.max(0,12-z);
      return 1.97*(1-Math.cos(u*.102))+.47*(1-Math.cos(u*.23));
    };
    l.groundColor=(x,z)=>{
      const center=laneCenter(z);
      const side=Math.abs(x-center);
      if(side<4.18)return 0xf7cb82;
      if(side<4.78)return 0xbf793e;
      if(z< -40&&z> -103&&Math.abs(x)>11)return 0x98ab60;
      return 0xda9951;
    };
  }
  if(game)l.tasks[0].total=({pots:12,flock:6,caravan:8,canyon:15,vault:8,harvest:7,treasure:6,relay:8,fish:6})[key];
})();

// Family campsite. Winning replaces the practice ball on the stand with a
// cup. A perfect round gilds it. No existing keepsake is spent or moved.
function cupDisplay(T,g,mesh,disc,record){
  disc(0,.4,0,.68,.8,0x166c64,g);
  disc(0,.82,0,.82,.12,0xf7c966,g);
  // A small pennant stays behind the trophy, clear of the player's tag.
  disc(.81,1.51,-.36,.046,3.02,0x865231,g);
  mesh(new T.SphereGeometry(.107,8,6),0xffcf40,.81,3.05,-.36,g);
  for(let i=0;i<4;i++)mesh(new T.BoxGeometry(.23,.57,.055),i%2?0xffefc7:0xd14632,1+i*.23,2.67,-.36,g);
  if(!record?.best){
    mesh(new T.DodecahedronGeometry(.57),0xfff2cc,0,1.45,0,g);
    mesh(new T.TorusGeometry(.54,.046,6,18),0xbe5540,0,1.45,0,g).rotation.x=1.23;
    return;
  }
  const finish=record.gold?0xf7b629:0xb8d5e3;
  const profile=[[0,0],[.46,0],[.46,.14],[.13,.23],[.11,.51],[.44,.65],[.61,1.1],[.62,1.32],[.54,1.32],[.45,.91],[0,.72]];
  const cup=mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),20),finish,0,.9,0,g);
  cup.material.shininess=75;
  for(const side of [-1,1])mesh(new T.TorusGeometry(.29,.067,7,18),finish,side*.6,1.9,0,g);
  disc(0,2.2,0,.65,.085,0xffed97,g);
  mesh(new T.OctahedronGeometry(.18),0x198f83,0,1.86,.56,g);
}

// Each earned region supplies a real trail carving. The three lanes share
// one live ball and one goalkeeper. Only a kick can start a scoring flight.
function keepsakePitch({T,api,S,state,actions,worlds,keepsakes,carving,mesh,box,disc,orb}){
  const cup=state.cup={
    worlds,rounds:Math.max(3,worlds.length),scored:0,shots:0,streak:0,best:0,
    goals:[0,0,0,0],assists:[0,0,0,0],lanes:[],pads:[],tip:'Find the gold spot',
    turn:0,misses:0,flight:null,boostUntil:0,helper:null,clock:0,cheer:0
  };
  const grass=0x155f5a,ivory=0xffefc7,gold=0xffcf40,wood=0x8d462d,red=0xc64231;
  const tee=4.6,goalZ=-6.4,railZ=-3.7;
  const rank=arcadeExtra();
  state.courses=['First Cup','Under the bar','Corner kicks','Signal lights','Lantern final'];
  const order=[
    [1,0,2,1,2,0,1,0],[1,2,1,0,1,2,0,2],[1,0,2,0,1,0,2,1],
    [1,2,0,1,0,2,1,2],[1,0,2,1,0,2,0,1]
  ][rank];
  const scenery=new T.Group(),materials=new Map();
  function piece(group,geometry,color,x,y,z){
    if(!materials.has(color))materials.set(color,api.mat(color));
    const part=new T.Mesh(geometry,materials.get(color));
    part.position.set(x,y,z);group.add(part);return part;
  }
  const bar=(x,y,z,w,h,d,c,parent=scenery)=>piece(parent,new T.BoxGeometry(w,h,d),c,x,y,z);
  const band=(x,z,r,w,c)=>{const m=piece(scenery,new T.RingGeometry(r-w,r,40),c,x,.038,z);m.rotation.x=-Math.PI/2;};
  // Painted pitch lines have no collision edges. The playing area behind
  // each goal stays open so players can walk back around the posts.
  // The grandstands are built beyond the playable lines. Give them their
  // own continuous foundations all the way out to the windbreak trees.
  bar(0,-2,-14.1,34,4,8.4,0x8c5736);
  bar(0,.025,-14.1,34,.05,8.4,0x769452);
  for(const side of [-1,1]){
    bar(side*13.46,-2,1,7.1,4,22.1,0x9d5d37);
    bar(side*13.46,.015,1,7.1,.03,22.1,0x769452);
    bar(side*8.7,.025,1.25,.13,.035,17.5,ivory);
    bar(side*2.7,.029,-.8,.06,.036,10.2,ivory);
    for(let j=0;j<4;j++){
      const z=j*5-7;
      bar(side*11.5,.5,z,2.6,1,4.8,wood);bar(side*11.5,1,z,2.7,.14,4.82,ivory);
      bar(side*12.4,1.32,z,1.05,.64,4.8,j%2?grass:red);
      api.tree(side*(14+j%2),z,.79);
      const post=side*12.75;
      bar(post,2.17,z-2.31,.14,4.34,.14,wood);
      // Alternating linen panels make the viewing terraces read from afar.
      for(let stripe=0;stripe<6;stripe++){
        const tint=stripe%2?ivory:j%2?grass:red;
        const panel=bar(side*12,4.12,z-2+stripe*.8,2.35,.125,.8,tint);
        panel.rotation.z=side*.22;
        bar(side*10.88,3.68,z-2+stripe*.8,.095,.38,.79,tint);
      }
    }
  }
  for(const z of [-7.45,9.95])bar(0,.025,z,17.5,.04,.14,ivory);
  bar(0,.04,railZ,16.5,.058,.18,wood);
  for(let j=-3;j<=3;j++){
    const x=j*3.5;
    bar(x,1.05,-11,3.42,2.1,2.6,wood);bar(x,2.1,-11,3.44,.15,2.72,ivory);
    bar(x,1.61,-9.64,2.65,.88,.11,j%2?red:grass);
    bar(x,1.57,-9.56,.25,.81,.07,gold).rotation.z=.8;
    if(j%2)api.tree(x,-15,1.22);
  }
  for(const side of [-1,1]){
    const x=side*10.7;
    bar(x,3.86,-11,.15,7.72,.15,wood);
    piece(scenery,new T.SphereGeometry(.23,10,8),gold,x,7.8,-11);
    bar(x+side*.9,6.83,-11,1.84,1.3,.13,side>0?red:grass);
    for(const y of [6.3,7.36])bar(x+side*.9,y,-10.91,1.84,.096,.06,ivory);
    bar(x+side*.94,6.83,-10.89,.47,.47,.05,gold).rotation.z=Math.PI/4;
  }
  // The spectators cheer only. They aren't herdable followers or targets.
  const crowd=[];
  for(const [i,w] of worlds.entries()){
    const x=(i-(worlds.length-1)/2)*2.52;
    const fan=api.animalMesh(['sheep','goat','lamb','deer','rabbit','sheep','lamb','goat'][w-1]);
    fan.position.set(x,2.18,-10.6);fan.scale.setScalar(1.03);
    api.scenery(fan);crowd.push(fan);
  }
  const tokens=new Map();
  for(const w of worlds)tokens.set(w,carving(w,0,4.36,goalZ,1.34));
  for(let i=0;i<3;i++){
    const x=(i-1)*5.4;
    const posts=new T.Group();posts.position.set(x,0,goalZ);
    for(const side of [-1,1]){
      bar(side*2,1.55,0,.22,3.1,.24,ivory,posts);
      for(const y of [.4,1.45,2.5])bar(side*2,y,0,.235,.38,.255,red,posts);
      bar(side*2,1.45,-.82,.09,3.02,.09,wood,posts);
      bar(side*2,3,-.4,.2,.18,.84,ivory,posts);
    }
    bar(0,3.04,0,4.28,.22,.26,ivory,posts);api.scenery(posts);
    const net=new T.Group();net.position.set(x,0,goalZ-.8);
    for(let j=-4;j<=4;j++)bar(j*.46,1.46,0,.035,2.93,.036,ivory,net);
    for(let j=1;j<=6;j++)bar(0,j*.45,0,4,.035,.036,ivory,net);
    api.scenery(net);
    const rim=box(x,3.08,goalZ+.13,4.35,.27,.18,grass);
    const spot=disc(x,.055,tee,1.5,.052,grass);
    band(x,tee,1.75,.115,ivory);
    const guide=new T.Group();guide.position.x=x;
    for(let j=0;j<4;j++)for(const side of [-1,1])
      bar(side*.24,.08,2.3-j*1.37,.65,.045,.16,gold,guide).rotation.y=-side*.56;
    api.scenery(guide);
    const lane={i,x,rim,spot,guide,net};
    cup.lanes.push(lane);
    lane.kick=api.interact({x,z:tee,r:2.48,vRange:4.75,priority:3,
      label:p=>p!==kicker()?'P'+(cup.turn+1)+' kicks · Try the blue pad':p.onGround?'Kick the ball':'Lob the ball',
      // Keep ownership of the action until the ball returns. If siblings
      // press together, the second Use must never turn into Lift friend.
      available:p=>cup.active===lane&&!p.carrying&&!p.seat,
      status:()=>cup.flight?'Ball in play':null,
      use:p=>kick(p,lane)});
  }
  // The brake plates are off the shooting line. Each grants enough time
  // for a solo child to run back. A sibling can hold one indefinitely.
  for(const side of [-1,1]){
    const x=side*3,z=1.15;
    const pad=disc(x,.065,z,1.04,.08,0x1672a6);
    const rim=mesh(new T.RingGeometry(1.08,1.22,40),gold,x,.1,z);
    rim.rotation.x=-Math.PI/2;rim.material.emissive.setHex(0xd59600);rim.visible=false;
    band(x,z,1.18,.1,ivory);
    for(const s of [-1,1])bar(x+s*.23,.117,z,.24,.02,.96,ivory);
    cup.pads.push({x,z,pad,rim});
  }
  api.scenery(scenery);
  const ball=cup.ball=new T.Group();
  const shell=mesh(new T.DodecahedronGeometry(.74,1),ivory,0,0,0,ball);
  shell.material.flatShading=true;
  // Twelve leather patches, each oriented along a dodecahedral face normal.
  const axis=new T.Vector3(0,0,1);
  for(let i=0;i<12;i++){
    const y=i<2?(i===0?1:-1):(i<7?1:-1)/Math.sqrt(5);
    const a=(i-2)*2*Math.PI/5+(i>=7?Math.PI/5:0),r=Math.sqrt(1-y*y);
    const normal=new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r);
    const patch=piece(ball,new T.CircleGeometry(.231,5),grass,0,0,0);
    patch.quaternion.setFromUnitVectors(axis,normal);patch.position.copy(normal).multiplyScalar(.743);
  }
  api.scenery(ball);
  const shadow=disc(0,.096,tee,.64,.014,0x23483f);
  shadow.material.transparent=true;shadow.material.opacity=.46;
  // Sliding practice screen with a striped border, on a visible rail.
  const keeper=cup.keeper=new T.Group();keeper.position.z=railZ;
  bar(0,.87,0,2.35,1.62,.32,wood,keeper);
  for(let i=-2;i<=2;i++){
    bar(i*.45,.94,.18,.433,1.29,.1,i%2?red:ivory,keeper);
  }
  for(const y of [.23,1.62])bar(0,y,.17,2.49,.16,.24,grass,keeper);
  for(const side of [-1,1])piece(keeper,new T.CylinderGeometry(.24,.24,.27,14),wood,side*.83,.26,.19).rotation.x=Math.PI/2;
  api.scenery(keeper);
  function tip(text){
    if(text===cup.tip)return;
    cup.tip=text;api.refreshHUD();
  }
  // The gold hoop marks high shots. A blue brake opens a clear lane for
  // either kind of kick. Two misses open it as well, with no loss of lives.
  const hoop=cup.hoop=new T.Group();
  for(const [radius,tube,color] of [[1.21,.165,wood],[1.21,.127,gold],[1.03,.034,ivory]]){
    const ring=mesh(new T.TorusGeometry(radius,tube,8,36),color,0,0,color===gold ? .125 : 0,hoop);
    if(color===gold)ring.material.emissive.setHex(0x704200);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    piece(hoop,new T.OctahedronGeometry(.16),ivory,1.2*Math.cos(a),1.2*Math.sin(a),.22);
  }
  api.scenery(hoop);
  // Different silhouettes teach the two shots without needing colour vision.
  // The low arch catches lobs, the hoop catches ground shots. A lantern
  // drops to pitch level on the beat. Judge it when Use is pressed.
  const arch=cup.lowBar=new T.Group();
  for(const side of [-1,1])bar(side*1.8,1.6,0,.16,3.2,.18,ivory,arch);
  for(let i=-3;i<=3;i++)bar(i*.53,3.39,0,.54,1.04,.25,i%2?grass:ivory,arch);
  api.scenery(arch);
  const signal=cup.lamp=orb(0,5.75,goalZ,.45,greenLight());
  function greenLight(){return 0x4ee4ac;}
  function laneTip(){
    const side=['Left','Center','Right'][cup.active.i];
    if(cup.misses>=2)return side+' · Clear shot!';
    const shot=cup.low?'Kick on the ground':cup.high?'Jump, then kick':keepsakes[cup.world-1];
    return side+' · '+shot+(cup.timed?(cup.open?' · Now!':' · Wait for green'):'');
  }
  function serve(){
    cup.active=cup.lanes[order[cup.scored]];
    const w=worlds[cup.scored%worlds.length];
    cup.world=w;
    const shot=cup.scored,final=shot===cup.rounds-1;
    cup.low=rank>0&&shot>0&&(rank===1?shot%3===1:rank===2?shot%3!==2:rank===3?shot%2===0:shot%3===2||final);
    cup.high=!cup.low&&(shot%3===2||final||rank>=2&&shot>0);
    cup.timed=rank>=3&&shot>0&&(rank===4||final||shot%2===0);
    cup.beat=0;
    arch.position.set(cup.active.x,0,(tee+goalZ)/2);
    signal.position.x=cup.active.x;
    hoop.position.set(cup.active.x,4.04,(tee+goalZ)/2);
    for(const [id,g] of tokens){
      g.visible=id===w;g.position.x=cup.active.x;
    }
    for(const lane of cup.lanes){
      const lit=lane===cup.active;
      lane.guide.visible=lit;
      for(const m of [lane.rim,lane.spot]){
        m.material.color.setHex(lit?gold:grass);
        m.material.emissive.setHex(lit?0x764406:0);
      }
    }
    ball.position.set(cup.active.x,.86,tee);shadow.position.x=cup.active.x;
    cup.tip=laneTip();
    state.target=null;
  }
  function kicker(){
    const team=api.players().filter(q=>SQ.outing.present(q)&&!q.bubble&&!q.carriedBy);
    const player=team.find(q=>q.slot===cup.turn)||team.find(q=>q.slot>cup.turn)||team[0];
    if(player)cup.turn=player.slot;
    return player;
  }
  function kick(p,lane){
    if(p!==kicker())return;
    if(cup.flight||cup.active!==lane||S.finaleStarted||p.bubble||p.carriedBy)return;
    const lob=!p.onGround;
    // A kick launched while the blue plates are lit keeps the clear lane
    // even if the last second expires before the ball reaches the rail.
    cup.flight={lane,player:p,lob,t:0,duration:lob ? .92 : .69,checked:false,
      onBeat:!cup.timed||cup.open,brake:cup.clock<cup.boostUntil?cup.helper:null};
    cup.shots++;api.sfx('jump');api.puff(lane.x,.55,tee,ivory,5);
  }
  function resolve(f,scored){
    f.returning=true;f.scored=scored;f.t=0;f.from=ball.position.clone();
    cup.cheer=scored ? .88 : 0;
    if(!scored){
      cup.misses++;cup.streak=0;api.sfx('land');api.puff(f.lane.x,ball.position.y,ball.position.z,ivory,7);
      api.toast(cup.misses>=2?'Clear shot! Try again.':!f.onBeat?'Kick when the lantern turns green.':cup.low?'Keep both feet down and kick under the bar.':cup.high?'Jump and kick through the hoop, or step on blue.':'Jump, then kick to lob over the stripes.',2300);
      api.refreshHUD();return;
    }
    cup.goals[f.player.slot]++;cup.scored++;cup.misses=0;
    cup.best=Math.max(cup.best,++cup.streak);
    const helper=f.helper;
    if(helper&&helper!==f.player){cup.assists[helper.slot]++;helper.happyT=.85;}
    f.player.happyT=.85;api.sfx('pickup');
    if(helper&&helper!==f.player)SQ.outing.playPhrase(helper.role.id,f.lane.i);
    else api.bell(f.lane.i);
    api.puff(f.lane.x,2,goalZ,gold,16);
    if(cup.scored===cup.rounds){
      cup.tip='Cup won!';cup.active=null;
      for(const m of tokens.values())m.visible=false;
    }else if(cup.scored===1)api.toast('Stand on blue for a clear shot. A friend can help!',2700);
    else if(helper&&helper!==f.player)api.toast('P'+(helper.slot+1)+' helped P'+(f.player.slot+1)+' score!',1600);
    api.task('outing');
  }
  serve();
  actions.push((dt,t,team)=>{
    if(S.checkpointFlag)S.checkpointFlag.visible=false;
    cup.clock+=dt;cup.cheer=Math.max(0,cup.cheer-dt);
    const jump=S.gentleMotion?0:Math.sin(Math.PI*cup.cheer/.88);
    crowd.forEach((fan,i)=>{
      fan.position.y=2.18+.58*jump;
      fan.rotation.y=Math.atan2(ball.position.x-fan.position.x,ball.position.z-fan.position.z);
      fan.rotation.z=(i%2?1:-1)*.17*jump;
    });
    let pressing;
    for(const pad of cup.pads){
      const p=team.find(p=>p.onGround&&!p.seat&&!p.carriedBy&&insidePad(p,pad));
      if(p&&cup.scored>0&&cup.active){
        if(cup.clock>=cup.boostUntil){api.bell(2);api.puff(pad.x,.3,pad.z,0x72eeff,5);}
        if(!pressing||p===cup.helper)pressing=p;
        cup.boostUntil=cup.clock+5;
      }
      pad.pad.material.color.setHex(p&&cup.scored?0x37cca0:0x1672a6);
    }
    if(pressing)cup.helper=pressing;
    const boosted=cup.clock<cup.boostUntil;
    const clear=boosted||!!cup.flight?.brake;
    for(const {rim} of cup.pads){
      rim.visible=clear&&!!cup.active;
      if(rim.visible)rim.geometry.setDrawRange(0,6*Math.ceil(40*Math.min(1,Math.max(0,(cup.boostUntil-cup.clock)/5))));
    }
    const guarding=cup.scored>0&&cup.active&&cup.misses<2&&!clear;
    keeper.position.x=7.15*Math.sin(cup.clock*(1.55+.105*cup.scored+.23*arcadeExtra()));
    cup.beat+=dt;
    const period=rank===4?1.92:2.4;
    cup.open=cup.beat%period>period*.42;
    signal.visible=!!guarding&&cup.timed&&!cup.flight;
    if(signal.visible){
      signal.position.y=cup.open?5.45:5.94;
      signal.material.color.setHex(cup.open?greenLight():red);
      signal.material.emissive.setHex(cup.open?0x167a44:0x7f1400);
    }
    keeper.visible=!!guarding&&!cup.high&&!cup.low;
    arch.visible=!!guarding&&cup.low&&!cup.flight?.returning;
    hoop.visible=!!guarding&&cup.high&&(!cup.flight||!cup.flight.returning);
    if(cup.active&&!cup.flight){
      const last=cup.turn;kicker();if(last!==cup.turn)api.refreshHUD();
      tip(boosted?'Clear shot · '+Math.ceil(cup.boostUntil-cup.clock)+'s':laneTip());
    }
    const f=cup.flight;
    const far=cup.active&&!f&&team.every(p=>Math.hypot(p.pos.x-cup.active.x,p.pos.z-tee)>9);
    state.target=far?[cup.active.x,1,tee]:null;
    if(!f)return;
    f.t+=dt;
    if(f.returning){
      const u=Math.min(1,f.t/(f.scored ? .66 : .52));
      const dest=cup.active?cup.lanes[order[cup.scored]].x:f.lane.x;
      ball.position.set(f.from.x+(dest-f.from.x)*u,f.from.y*(1-u)+.86*u+Math.sin(Math.PI*u)*2.15,
        f.from.z+(tee-f.from.z)*u);
      f.lane.net.position.z=goalZ-.8-(f.scored&&!S.gentleMotion ? .36*Math.sin(Math.PI*u):0);
      if(u===1){
        cup.flight=null;
        cup.turn=f.player.slot+1;
        kicker();
        if(cup.active){
          serve();api.refreshHUD();
          if(f.scored&&!boosted&&(cup.high||cup.low))api.toast(cup.low?'Kick under the bar without jumping.':'Jump, then kick through the gold hoop!',1800);
        }
        else ball.visible=shadow.visible=false;
      }
    }else{
      const u=Math.min(1,f.t/f.duration);
      ball.position.set(f.lane.x,.86+u*.26+(f.lob?3.05:1.45)*4*u*(1-u),tee+(goalZ-tee)*u);
      // Resolve the crossing once even at the lowest supported frame rate.
      if(!f.checked&&ball.position.z<=(cup.high||cup.low?hoop.position.z:railZ)){
        f.checked=true;
        if(clear&&cup.scored&&cup.misses<2){
          const assist=f.brake||cup.helper;
          if(team.includes(assist))f.helper=assist;
        }
        const blocked=cup.high?!f.lob:cup.low?f.lob:!f.lob&&Math.abs(keeper.position.x-f.lane.x)<1.84;
        if(guarding&&(blocked||!f.onBeat))resolve(f,false);
        else if(guarding&&cup.high){api.bell(2);api.puff(f.lane.x,4,hoop.position.z,gold,9);}
      }
      if(!f.returning&&u===1)resolve(f,true);
    }
    ball.rotation.x+=(f.returning?1:-1)*dt*8;
    shadow.position.set(ball.position.x,.096,ball.position.z);
    shadow.scale.setScalar(1/(.8+.19*ball.position.y));
  });
  function insidePad(p,pad){return Math.hypot(p.pos.x-pad.x,p.pos.z-pad.z)<1.19;}
}

// An illustrated paper theatre. Keep all of its physics, rewards and travel
// outside the campaign and the rotating Team games.
function enterPaperAdventure(save){
  const S=SQ.state;
  if(save.arcade?.scroll?.found!==true){
    LEVEL.startMessage=SQ.arcade.testing()?'Look for a rolled map near the library at camp.':SQ.arcade.hint('scroll');
    return;
  }
  const chapters=['Painted sunset','Orchard steps','Reed crossing','High citadel','Lantern night'];
  const rank=chosenStage(save,'scroll');
  const o={rank,chapters,quills:0,glow:0,ink:[],pages:[],stamps:[],links:0,falls:0,best:0,finished:false};
  const music={bpm:116,notes:[67,71,74,0,76,74,71,69,67,0,64,67,69,0,62,0,64,67,71,74,76,0,79,76,74,71,69,67,62,0,67,0],bass:[43,50,52,47,48,43,50,45,40,47,48,55,50,45,43,50]};
  Object.assign(LEVEL,{
    id:'bonus-scroll',key:'scroll',excursion:'secret',world:'Secret arcade',title:'The Lost Scroll',outing:o,
    spawn:[0,0],bounds:{minX:-5,maxX:128,minZ:-5,maxZ:5},time:'sunset',music,
    terrain:()=>-13,rim:false,horizon:false,life:false,approach:false,artDirection:{checkpointSigns:false},
    introStory:null,startMessage:chapters[rank-1]+' · Run right and land on three red seals.',
    ending:{message:'You brought the painted city back to life!'},
    tasks:[{id:'pages',label:'Stamp the scroll',total:3},{id:'ink',label:'Ink drops · optional',total:12}],
    finale:{},objective(){return null;},isComplete:()=>o.finished&&o.endTime>1.55,
    playHint(){
      if(o.finished)return 'The lanterns are lit!';
      if(S.players.some(p=>p.joined&&p.quillUntil>S.time))return 'Jump again for the feather!';
      const meter='Quills '+o.quills+'/'+(o.blots?.length||0);
      return (o.glow>0?'Magnet '+Math.ceil(o.glow)+'s · ':'')+meter;
    },
    airJump(p){
      if(!(p.quillUntil>S.time))return false;
      p.quillUntil=0;SQ.api.sfx('jump');return true;
    },
    // Siblings may cross or share one landing. Fan out just the artwork
    // on the same page without ever pushing a player into a gap.
    stageFamily(team,dt){
      const free=team.filter(p=>p.onGround&&!p.carrying&&!p.carriedBy&&!p.palmPair&&p.standingOn);
      for(const p of team){
        let target=0;
        if(free.includes(p)&&!o.finished){
          const friends=free.filter(q=>q.standingOn===p.standingOn&&Math.abs(q.pos.x-p.pos.x)<1.14);
          if(friends.length>1){
            const platform=p.standingOn;
            const center=friends.reduce((x,q)=>x+q.pos.x,0)/friends.length;
            const gap=Math.min(1.13,(platform.maxX-platform.minX-.72)/(friends.length-1));
            const half=gap*(friends.length-1)/2;
            const midpoint=Math.max(platform.minX+.36+half,Math.min(platform.maxX-.36-half,center));
            const x=midpoint-half+gap*friends.indexOf(p);
            target=(x-p.pos.x)*Math.max(0,1-Math.abs(p.vel.x)*.11);
          }
        }
        const dx=p.paperShift=(p.paperShift||0)+(target-(p.paperShift||0))*Math.min(1,dt*13);
        if(!p.palmPair&&!p.carrying&&!p.carriedBy){
          p.mesh.position.x+=dx;p.shadow.position.x+=dx;
        }
        if(o.finished&&!p.carriedBy){
          p.mesh.position.copy(p.pos);p.mesh.rotation.y=0;
          p.mesh.userData.body.rotation.y=0;
          p.mesh.userData.head.rotation.y=0;
        }
      }
    },
    sideView(s,dt,snap){
      o.lightShow?.(dt);
      const live=s.players.filter(p=>p.joined&&!p.bubble);
      const left=Math.min(...live.map(p=>p.pos.x)),right=Math.max(...live.map(p=>p.pos.x));
      const cam=s.camera,aspect=Math.max(.36,cam.aspect);
      const center=live.length?(left+right)*.5:0;
      const ahead=Math.min(4.6,aspect*2.55);
      const dest=Math.min(122,center+ahead),view=Math.max(7.4,(live.length?(right-left)*.5+ahead+4:8)/aspect,9/aspect);
      const a=snap||o.eye===undefined?1:Math.min(1,dt*7);
      o.eye=o.eye===undefined?dest:o.eye+(dest-o.eye)*a;
      o.size=Math.max(view,(o.size||view)+((view-(o.size||view))*a));
      const distance=o.size/Math.tan(cam.fov*Math.PI/360);
      if(!s.camTarget)s.camTarget=new THREE.Vector3();
      s.camTarget.set(o.eye,2,0);cam.position.set(o.eye,3.8,distance);
      cam.lookAt(o.eye,2.2,0);cam.updateMatrixWorld();
      if(o.art)o.art(o.eye);
      return o.eye;
    },
    build(api){
      const T=api.THREE;
      paperValley(api,o);
      const ochre=0xffc057,cream=0xffefb3,ink=0x342942,teal=0x197d7c,red=0xce4143;
      const item=(g,color,x,y,z,parent)=>{
        const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color,fog:false}));
        mesh.position.set(x,y,z);
        if(parent)parent.add(mesh);else api.add(mesh);return mesh;
      };
      const bar=(x,y,z,w,h,d,c,parent)=>item(new T.BoxGeometry(w,h,d),c,x,y,z,parent);
      const disk=(x,y,z,r,c,parent)=>item(new T.CircleGeometry(r,32),c,x,y,z,parent);
      const diamond=(x,y,z,r,c,parent)=>bar(x,y,z,r,r,.04,c,parent).rotation.z=Math.PI/4;
      const stamp=(x,y)=>{
        const root=new T.Group();root.position.set(x,y+1.36,-.78);api.add(root);
        bar(0,-.65,-.1,.14,1.46,.1,ink,root);
        disk(0,0,0,.98,ink,root);disk(0,0,.02,.89,cream,root);
        const wax=disk(0,0,.04,.79,red,root);
        diamond(0,0,.07,.7,cream,root);diamond(0,0,.11,.38,ochre,root);
        const ring=new T.Group();api.add(ring);ring.position.set(x,y+.05,.04);
        bar(0,0,0,3,.09,2.42,red,ring);
        const st={x,y,root,wax,ring,lit:false};o.stamps.push(st);return st;
      };
      // x, top, width. Fixed platforms form a complete route for every role.
      // The short folded bridges open permanently at the preceding seal.
      const layout=[[0,0,11],[9,1,4],[15,2.2,4],[21,.7,4],[27,1.7,4],[34,1,6],
        [40,1,5,1],[46,2,4],[52,3,4],[58,1,4],[64,2.25,4],[71,.5,6],
        [77,.5,5,2],[83,1.8,4],[89,3,4],[95,2,4],[101,3.3,4],[107,1,4],[113,2,4],[122,1,11]];
      // Keep seals and bridge hinges fixed. Each journey has its own climb and rest pages.
      const skyline=[
        null,
        [0,1.25,2.5,3.65,2.3,1,1,.25,1.4,2.6,1.5,.5,.5,1.6,2.8,3.95,2.9,1.5,.4,1],
        [0,0,1.25,.3,1.55,1,1,2.25,1.2,.3,1.4,.5,.5,1.7,.5,1.8,.7,1.9,2.8,1],
        [0,1.25,2.5,3.7,2.5,1,1,2.35,3.5,2.25,1.25,.5,.5,1.65,2.85,4,4.55,3.4,2,1],
        [0,1.25,2.4,1,2.2,1,1,2.2,3.4,2.7,1.5,.5,.5,1.85,3,1.7,2.85,3.95,2.65,1]
      ][rank-1];
      const blotPages=[[3,9,15,17],[4,10,16,17],[3,8,9,14,16],[4,9,10,17,18],[3,9,10,15,18]][rank-1];
      const peaks=[[2,8,14,16],[3,9,15],[2,7,9,13,18],[2,3,8,14,16],[1,3,7,8,14,16,18]][rank-1];
      if(skyline)for(const [j,page] of layout.entries()){
        page[1]=skyline[j];
        if(page[2]===4)page[2]=[0,0,4.65,3.95,4.2,3.85][rank]+(j%3===0?.3:0);
      }
      for(const [j,[x,y,w,fold]] of layout.entries()){
        const dyes=[[teal,0x9c4934,0x3b5484],[0x41694e,0x276b66,0x9b453a],[0x20628e,0x156363,0x53508a],
          [0x8e412f,0x913755,0x61458b],[0x654698,0x304e9b,0xa03959]];
        const color=fold?0x995bad:dyes[rank-1][j<6?0:j<12?1:2];
        const floor=api.box({x,z:0,y:y-.56,w,d:2.35,h:.56,house:false,color,tex:'wood'});
        floor.mesh.visible=false;
        const sheet=new T.Group();api.add(sheet);sheet.position.set(x-w/2,y,0);
        bar(w/2,-.35,0,w,.65,2.32,ink,sheet);
        bar(w/2,-.35,.03,w-.13,.49,2.37,color,sheet);
        bar(w/2,-.06,0,w,.12,2.48,cream,sheet);
        bar(w/2,-.614,1.23,w-.09,.07,.06,ochre,sheet);
        for(let k=.5;k<w;k++)diamond(k,-.35,1.24,.195,k%2<1?cream:ochre,sheet);
        for(const side of [0,w]){
          const roller=item(new T.CylinderGeometry(.18,.18,2.6,12),ochre,side,-.22,0,sheet);
          roller.rotation.x=Math.PI/2;disk(side,-.22,1.31,.115,ink,sheet);
        }
        if(j===0||j===5||j===11||j===19){
          for(let k=1;k<w;k+=2){
            bar(k,-5,0,1.68,8.68,1.16,color,sheet);
            bar(k,-5,.635,.84,8,.13,ink,sheet);
            diamond(k,-1.24,.72,.4,ochre,sheet);
          }
        }
        const page={x,y,w,floor,sheet,fold,open:fold?0:1};
        o.pages.push(page);
        if(fold){floor.platform.on=false;sheet.visible=false;}
        if([5,11,19].includes(j))page.seal=stamp(x,y);
        if([1,2,3,4,7,8,9,10,13,14,16,18].includes(j)){
          const high=peaks.includes(j);
          const group=new T.Group();api.add(group);group.position.set(x,y+(high?2.95:1.1),0);
          const pen=disk(0,0,0,.48,ink,group);
          disk(0,0,.02,.39,0x28bfcb,group);
          diamond(0,0,.06,.35,cream,group);
          pen.scale.y=1.12;
          o.ink.push({page,group,high,got:false});
        }
      }
      for(const x of [0,34,71]){
        const y=x===34?1:x===71?.5:0;
        const pole=new T.Group();pole.position.set(x+2.2,y+1.24,-1.12);api.add(pole);
        bar(0,0,0,1.14,.21,.1,cream,pole);
        for(const a of [-1,1])bar(.45,a*.22,0,.75,.2,.1,cream,pole).rotation.z=-a*.72;
      }
      // At the third seal, the ink the family carried becomes light.
      // The first two seals restore layers of the skyline as you travel.
      const lights=Array.from({length:18},(_,i)=>{
        const lamp=new T.Group();api.add(lamp);lamp.visible=false;
        const color=[0xfc7649,0x25c9b7,0xffbd45][i%3];
        const paper=disk(0,0,0,.35,color,lamp);paper.scale.y=1.24;
        bar(0,0,.02,.21,.77,.02,cream,lamp);
        for(const sign of [-1,1])bar(0,sign*.39,.04,.53,.105,.05,ink,lamp);
        bar(0,-.57,0,.057,.33,.05,ochre,lamp);
        diamond(0,-.76,0,.12,red,lamp);
        lamp.scale.setScalar(.53+(i%4)*.12);
        return lamp;
      });
      o.lightShow=dt=>{
        if(o.endTime===undefined||S.phase==='paused')return;
        o.endTime+=dt;
        for(const [i,lamp] of lights.entries()){
          const age=o.endTime-i*.039;
          if(age<0||i>5+S.tasks.ink.count)continue;
          lamp.visible=true;
          const a=S.gentleMotion?1:Math.min(1,age*.76);
          const x=122+(i%2?1:-1)*(2.3+(i*17%19)*.58);
          const target=3.7+((i*5)%7)*.92;
          lamp.position.set(x+(S.gentleMotion?0:.33*Math.sin(i+age*2)),target-(1-a)**2*10,-2-i%2);
          lamp.rotation.z=S.gentleMotion?0:Math.sin(i+age*2.6)*.127;
        }
      };
      // Moving ink blots. Jumping on one makes a safe spring for everyone.
      o.blots=blotPages.map(j=>{
        const page=o.pages[j],group=new T.Group();api.add(group);
        disk(0,0,-.02,.68,cream,group);
        disk(0,0,0,.54,ink,group);
        for(let i=0;i<9;i++)disk(.46*Math.cos(i*.698),.46*Math.sin(i*.698),.01,.168,ink,group);
        for(const d of [-1,1]){
          disk(d*.18,.09,.04,.12,cream,group);
          disk(d*.18-.035,.095,.06,.052,red,group);
        }
        // The gold quill sits above an ordinary jump. Turn the blot's
        // rebound into a second jump or take the ordinary page below.
        const quill=new T.Group();api.add(quill);
        diamond(0,.11,0,.72,ochre,quill);
        diamond(.16,.32,.03,.54,cream,quill);
        bar(-.04,0,.056,.06,1.14,.04,ink,quill).rotation.z=-.71;
        quill.position.set(page.x+(rank===1?0:(j%2?1:-1)*rank*.17),page.y+4.77,.35);
        return {group,page,flat:0,quill};
      });
    },
    update(api,dt){
      const team=api.activePlayers(),time=api.time;
      if(o.finished){
        for(const [i,p] of team.entries()){
          if(!p.carriedBy){p.pos.set(122+(i-(team.length-1)/2)*1.65,1,0);p.vel.set(0,0,0);p.onGround=true;p.facing=0;}
        }
        return;
      }
      if(!o.explained&&team.some(p=>p.pos.x>11)){
        o.explained=true;api.toast('Bounce on ink, then jump again for a gold quill!',3100);
      }
      const landing=(p,page)=>{
        p.pos.set(page.x,page.y,.15*(p.slot-1.5));p.vel.set(0,0,0);p.onGround=true;
        p.quillUntil=0;p.fallPeak=page.y;p.lastSafe.copy(p.pos);p.paperSafe=page;p.slam=false;p.rollT=0;p.jumpBuf=0;
        p.standingOn=page.floor.platform;p.squash=.86;
      };
      // Reunite a trailing player on a real, safe platform. Any sibling
      // can lead, and separation never costs a heart or pulls the leader back.
      const front=team.filter(p=>p.onGround&&!p.carriedBy&&p.paperSafe).sort((a,b)=>b.pos.x-a.pos.x)[0];
      if(front)for(const q of team){
        if(!q.carriedBy&&!q.carrying&&front.paperSafe.x-q.pos.x>20){
          landing(q,front.paperSafe);api.puff(q.pos.x,q.pos.y+.4,0,0x6cf2dd,6);
        }
      }
      for(const page of o.pages)if(page.fold&&o.stamps[page.fold-1].lit&&page.open<1){
        page.open=S.gentleMotion?1:Math.min(1,page.open+dt*3.5);
        page.sheet.visible=true;page.sheet.scale.x=page.open;
        page.floor.platform.maxX=page.x-page.w/2+page.w*page.open;
        page.floor.platform.on=true;
      }
      for(const p of team){
        if(p.carriedBy)continue;
        p.pos.z=(p.slot-1.5)*.19;p.vel.z=0;
        if(p.pos.y< -2.2){
          landing(p,p.paperSafe||o.pages[o.best]);o.falls++;
          api.puff(p.pos.x,p.pos.y+.5,0,creamColor,5);api.sfx('pop');continue;
        }
        if(!p.onGround)continue;
        const page=o.pages.find(a=>a.open===1&&Math.abs(p.pos.y-a.y)<.12&&Math.abs(p.pos.x-a.x)<a.w/2);
        if(!page)continue;
        if(!o.blots.some(b=>b.page===page)&&(!page.fold||o.stamps[page.fold-1].lit))p.paperSafe=page;
        const st=page.seal;
        if(st&&!st.lit&&Math.abs(p.pos.x-st.x)<(st===o.stamps[2]?2.1:3.1)&&o.stamps.indexOf(st)===S.tasks.pages.count){
          st.lit=true;st.wax.material.color.setHex(0x118b77);
          st.ring.children[0].material.color.setHex(0x54dcbd);
          o.best=o.pages.indexOf(page);
          api.task('pages');api.bell(o.stamps.indexOf(st));api.puff(st.x,st.y+1,0,0xffc650,12);
          if(st!==o.stamps[2])api.checkpoint({x:st.x,y:st.y,z:0,label:'Seal '+S.tasks.pages.count});
          if(st===o.stamps[2]){
            o.finished=true;o.endTime=0;api.toast('You lit the city!',1450);
            for(const q of team)q.happyT=1.44;
            for(const q of team)if(q!==p&&!q.carriedBy)landing(q,page);
          }
        }
      }
      o.glow=Math.max(0,o.glow-dt);
      for(const b of o.blots){
        const x=b.page.x+(S.gentleMotion?0:Math.sin(time*(1.85+.34*arcadeExtra())+b.page.x)*(rank===1?.54:.32)),y=b.page.y;
        b.flat=Math.max(0,b.flat-dt);
        b.group.position.set(x,y+(b.flat?.11:.57),.56);b.group.scale.y=b.flat?.16:1;
        if(b.quill.visible){
          if(!S.gentleMotion)b.quill.rotation.y=.38*Math.sin(time*2.8);
          for(const p of team){
            const at=b.quill.position;
            if(p.carriedBy||Math.abs(p.pos.x-at.x)>1.07||Math.abs(p.pos.y+1-at.y)>1.02)continue;
            b.quill.visible=false;o.quills++;api.bell(o.quills);
            api.puff(at.x,at.y,0,0xffdf67,8);api.refreshHUD();break;
          }
        }
        if(b.flat){
          for(const p of team)if(p.slot!==b.stomper&&!b.helped.has(p.slot)&&p.onGround&&Math.abs(p.pos.x-x)<1.14&&Math.abs(p.pos.y-y)<.15){
            b.helped.add(p.slot);o.links++;p.happyT=.62;api.bell(2);
            api.puff(p.pos.x,p.pos.y+1,0,0xffd253,4);
          }
        }else for(const p of team){
          if(p.carriedBy||Math.abs(p.pos.x-x)>1.04||p.pos.y>y+1.16||p.pos.y<y-.12)continue;
          if(!p.onGround&&p.vel.y<=0&&p.pos.y>y+.34){
            p.vel.y=11;p.slam=false;b.flat=3;api.sfx('jump');
            p.quillUntil=time+.57;api.refreshHUD();
            b.stomper=p.slot;b.helped=new Set();o.glow=2.5;
            api.puff(x,y+.72,0,0x5ae6fc,6);
            break;
          }
          if(Math.abs(p.pos.x-x)<.7&&p.vel.y<=0&&p.pos.y<=y+.34){
            landing(p,p.paperSafe||o.pages[o.best]);api.sfx('pop');o.falls++;
          }
        }
      }
      for(const [i,drop] of o.ink.entries()){
        if(drop.got)continue;
        const g=drop.group;
        if(!S.gentleMotion)g.rotation.z=.15*Math.sin(time*3+i);
        // The shared pulse attracts drops to the nearest sibling, never across a closed fold.
        if(o.glow>0){
          const near=team.find(a=>!a.carriedBy&&Math.abs(a.pos.x-g.position.x)<2.25&&Math.abs(a.pos.y+1-g.position.y)<3.25);
          if(near){
            const t=Math.min(1,dt*18);
            g.position.x+=(near.pos.x-g.position.x)*t;g.position.y+=(near.pos.y+1-g.position.y)*t;
          }
        }else{
          g.position.x=drop.page.x;g.position.y=drop.page.y+(drop.high?2.95:1.1);
        }
        const p=team.find(p=>Math.abs(p.pos.x-g.position.x)<.97&&Math.abs(p.pos.y+1-g.position.y)<1.09);
        if(p){drop.got=true;g.visible=false;p.happyT=.48;api.task('ink');api.bell(i%3);api.puff(g.position.x,g.position.y,0,0x5ae6fc,6);}
      }
    }
  });
  const creamColor=0xffdd83;
}

// Flat pigment on four planes, with independent parallax and dry-paper flecks.
function paperValley(api,o){
  const T=api.THREE;
  if(typeof CanvasRenderingContext2D==='undefined')return;
  const layers=[];
  const rank=o.rank;
  const [sky,horizon,ridge,hills,wall,shade,accent]=[
    ['#475185','#ffdb9d','#dc8365','#ae595d','#85475c','#342b4b','#ffce74'],
    ['#588fc5','#ffeaca','#8cb2a1','#658c79','#456662','#243f4c','#ffb84a'],
    ['#3676ae','#ffdcb6','#7db5c4','#5988a2','#476588','#243052','#9ff3ed'],
    ['#ac5173','#ffd183','#ce745d','#ae505e','#763752','#432844','#ffe3a6'],
    ['#191b4a','#bc85b3','#805389','#564270','#403563','#212444','#ffbd5b']
  ][rank-1];
  let seed=452+97*rank;
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  function panel(depth,width,height,drift,paint){
    const canvas=document.createElement('canvas');canvas.width=3072;canvas.height=1024;
    const c=canvas.getContext('2d');if(!c)return;
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const oval=(x,y,a,b,color,angle=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill();};
    const path=(pts,color)=>{
      c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill();
    };
    paint(rect,oval,path,c);
    c.globalCompositeOperation='source-atop';
    for(let i=0;i<24000;i++)rect(random()*3072,random()*1024,1+random()*2,1+random(),i%2?'#ffe5960c':'#4b213a09');
    const map=new T.CanvasTexture(canvas);
    // Pigments share the same color space as the foreground paper.
    const sheet=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false}));
    sheet.renderOrder=-30+layers.length;sheet.position.set(0,3,-depth);
    api.add(sheet);layers.push({sheet,drift});
  }
  panel(33,290,98,.96,(rect,oval,path,c)=>{
    const gradient=c.createLinearGradient(0,206,0,567);
    gradient.addColorStop(0,sky);gradient.addColorStop(1,horizon);
    rect(0,0,3072,1024,gradient);
    const x=rank%2?1654:1430,y=413;
    for(let r=138;r>55;r-=12)oval(x,y,r,r,'#ffedab12');
    oval(x,y,55,55,rank===5?'#fff4df':'#fff3bd');
    if(rank===5)for(let i=0;i<900;i++){
      const sx=random()*3072,sy=random()*490;
      oval(sx,sy,1+random(),1.4,'#fff2c9cd');
      if(i%8===0){rect(sx-5,sy,11,1,'#fff3cd');rect(sx,sy-5,1,11,'#fff3cd');}
    }
    for(let i=0;i<47;i++){
      const u=random()*3072,v=random()*225+217;
      for(let k=0;k<5;k++)oval(u+k*23,v+Math.sin(k*3)*6,28+random()*20,5+random()*8,'#ffedce43');
    }
    for(let i=0;i<7;i++){
      const u=1517+i*17,v=432-29*Math.sin(i*.42);
      c.strokeStyle=wall;c.lineWidth=2;c.beginPath();c.moveTo(u-8,v-3);
      c.quadraticCurveTo(u-3,v-4,u,v+2);c.quadraticCurveTo(u+3,v-4,u+8,v-3);c.stroke();
    }
  });
  panel(20,232,77,.69,(rect,oval,path,c)=>{
    for(let k=0;k<2;k++){
      const pts=[[0,1024]];
      for(let x=0;x<=3100;x+=8)pts.push([x,483+k*56+41*Math.sin(x*.014+rank)+17*Math.cos(x*.041+k)+random()*4]);
      pts.push([3100,1024]);path(pts,k?hills:ridge);
    }
    // An aqueduct, with sky visible through the arches.
    if(rank===3)for(let x=0;x<3072;x+=102){
      rect(x,477,104,14,wall);rect(x,473,104,4,accent);
      c.fillStyle=wall;c.beginPath();c.moveTo(x,487);c.lineTo(x,665);c.lineTo(x+7,665);
      c.arc(x+51,536,44,Math.PI,2*Math.PI);c.lineTo(x+95,665);
      c.lineTo(x+102,665);c.lineTo(x+102,487);c.closePath();c.fill();
      rect(x,531,11,7,hills);rect(x+91,531,11,7,hills);
    }
  });
  panel(10,210,70,.36,(rect,oval,path)=>{
    for(let x=0;x<3072;x+=51){
      oval(x,694+Math.sin(x*.02)*43,121,116,wall);
      if(x<1420&&rank!==4&&rank!==5)continue;
      const h=479+Math.sin(x*.032)*47+random()*32;
      rect(x,h,52,295,wall);rect(x-2,h-6,54,9,hills);
      if((x/51)%3===1||rank===4){
        for(let j=0;j<4;j++)rect(x+j*14,h-15,8,10,wall);
      }else{
        oval(x+25,h-8,22,23,wall);rect(x+23,h-45,4,18,wall);
        oval(x+25,h-45,4,4,accent);
      }
      for(let j=0;j<3;j++){
        rect(x+7+j*14,h+15,7,15,accent);oval(x+10.5+j*14,h+15,3.5,6,accent);
      }
    }
    rect(0,700,3072,324,wall);
  });
  panel(3.7,184,61,.04,(rect,oval,path,c)=>{
    for(let x=0;x<3072;x+=67){
      const y=675+26*Math.sin(x*.016);
      oval(x,y,95,70,shade);
      if(random()>.57){
        const h=y-82-random()*76;
        if(rank===3){
          for(let k=0;k<9;k++){
            const v=h+random()*69,u=x+k*7;
            rect(u,v,3,y-v,shade);oval(u+1,v,5,16,shade);
          }
        }else if(rank===2){
          path([[x,y],[x+11,h],[x+20,h],[x+18,y]],shade);
          for(let k=0;k<9;k++)oval(x+15+Math.cos(k*2)*32,h+Math.sin(k*2)*17,24,23,shade);
          for(let k=0;k<10;k++)oval(x-21+random()*69,h+random()*29-18,4,5,accent);
        }else if(rank===5){
          rect(x,y-132,5,132,shade);
          for(let k=0;k<2;k++){
            const v=y-122+k*40;
            oval(x+2,v,12,16,accent);rect(x-5,v-16,14,4,shade);rect(x-5,v+12,14,4,shade);
            rect(x,v-10,4,20,'#fff4aa');
          }
        }else{
          path([[x,y],[x+13,h],[x+19,h],[x+18,y]],shade);
          for(let i=-3;i<=3;i++){
            const X=x+16+i*23,Y=h-48+21*Math.abs(i);
            c.fillStyle=i%2?shade:wall;c.beginPath();c.moveTo(x+16,h);
            c.quadraticCurveTo(x+19+i*14,h-68+10*Math.abs(i),X,Y);
            c.quadraticCurveTo(x+21+i*13,h-41+10*Math.abs(i),x+16,h+4);c.fill();
          }
        }
      }
    }
    rect(0,655,3072,369,shade);
    for(let i=0;i<180;i++)oval(random()*3072,639+random()*89,6+random()*13,1.5,accent+'66');
  });
  o.art=x=>{
    const stamps=api.taskCount('pages');
    for(const [i,{sheet,drift}] of layers.entries()){
      sheet.position.x=61+(x-61)*drift;
      const v=Math.max(0,Math.min(1,(stamps-i+1)*.65));
      sheet.material.color.setRGB(.83+.17*v,.86+.14*v,.96+.04*v);
    }
  };
}

// Harvest Wings is a camp game. No plague narrative or chapter flags.
// Every dot is a garden tile. Adjacency drives movement, art and bird routes.
function hungryGarden(save){
  const S=SQ.state;
  if(save.arcade?.locust?.found!==true){
    LEVEL.startMessage=SQ.arcade.testing()?'Look for a sunflower behind the camp wardrobe.':SQ.arcade.hint('locust');return;
  }
  const rank=chosenStage(save,'locust');
  const chapters=['Sunflower beds','Four orchards','Citrus rings','Reed channels','Royal gardens'];
  const orchard=chapters[rank-1];
  const rows=[[
    '##.....###...##',
    '#..###.....#..#',
    '#.#....#.#.##.#',
    '....#.#..#.....',
    '.##.........##.',
    '.....##.##.#...',
    '##.#....#..#.#.',
    '#..#.#.........',
    '#....#..##...##'
  ],[
    '...............',
    '.####.###.####.',
    '.##.........##.',
    '.##.#.###.#.##.',
    '...............',
    '.##.#.###.#.##.',
    '.##.........##.',
    '.####.###.####.',
    '...............'
  ],[
    '...............',
    '.###.#####.###.',
    '.#...........#.',
    '...#.#.#.#.#...',
    '.#.#.......#.#.',
    '...#.#.#.#.#...',
    '.#...........#.',
    '.###.#####.###.',
    '...............'
  ],[
    '....##...##....',
    '.##.........##.',
    '.##.#.....#.##.',
    '......###......',
    '.##.#.....#.##.',
    '......###......',
    '.##.#.###.#.##.',
    '.##.........##.',
    '....#.....#....'
  ],[
    '##.....#.....##',
    '.....#.#.#.....',
    '.#.#.......#.#.',
    '.#.....#.....#.',
    '.###.......###.',
    '...............',
    '...............',
    '#.#####.#####.#',
    '#.............#'
  ]][rank-1];
  const unit=2.26,nodes=[],byID=new Map(),directions=[[1,0],[0,1],[-1,0],[0,-1]];
  const tile=(x,y)=>byID.get(x+','+y);
  rows.forEach((line,j)=>[...line].forEach((c,i)=>{
    if(c!=='#'){
      const a={i,j,x:(i-7)*unit,z:(j-4)*unit,id:nodes.length};
      nodes.push(a);byID.set(i+','+j,a);
    }
  }));
  const home=[tile(7,4),tile(6,4),tile(8,4),tile(9,4)];
  const fruit=[tile(2,0),tile(12,0),tile(1,8),tile(12,8)];
  for(const a of nodes)a.paths=directions.map(([x,z])=>tile(a.i+x,a.j+z));
  for(const start of nodes){
    const order=[start],dist=start.dist=[];
    dist[start.id]=0;
    for(const u of order)for(const v of u.paths)if(v&&dist[v.id]===undefined){
      dist[v.id]=dist[u.id]+1;order.push(v);
    }
  }
  const o={rank,chapters,orchard,nodes,home,fruit,swarms:[],flock:[],tagged:new Set(),links:0,misses:0,
    clock:0,glow:0,swoops:0,started:false,finished:false,eaten:0,total:nodes.length-home.length-fruit.length};
  const speed=6.6;
  function steer(actor,dt,pace,choose){
    let walk=dt*pace/unit;
    while(walk>0){
      if(!actor.to){
        const dir=choose(actor);
        if(dir===undefined||!actor.at.paths[dir])break;
        actor.to=actor.at.paths[dir];actor.dir=dir;actor.u=0;
      }
      const used=Math.min(walk,1-actor.u);
      actor.u+=used;walk-=used;
      if(actor.u>=.99999){
        actor.from=actor.at;actor.at=actor.to;actor.to=null;actor.u=0;
      }
    }
    actor.x=actor.at.x+((actor.to||actor.at).x-actor.at.x)*actor.u;
    actor.z=actor.at.z+((actor.to||actor.at).z-actor.at.z)*actor.u;
  }
  function reset(actor,tile){
    actor.at=tile;actor.to=actor.from=null;actor.u=0;actor.x=tile.x;actor.z=tile.z;
    actor.turn=null;actor.jump=0;actor.cool=0;actor.dir=3;
  }
  function birdFor(p){
    if(!o.flock[p.slot]){
      const model=gardenBird(SQ.api,p.slot),flyer={model,slot:p.slot,safe:2.4};
      o.flock[p.slot]=flyer;reset(flyer,home[p.slot]);SQ.api.add(model);
      if(typeof CanvasRenderingContext2D!=='undefined'){
        const c=document.createElement('canvas');c.width=c.height=80;
        const r=c.getContext('2d');r.fillStyle='#183342';r.strokeStyle='#fff4c9';r.lineWidth=6;
        r.beginPath();r.arc(40,40,36,0,Math.PI*2);r.fill();r.stroke();r.fillStyle='white';
        r.font='bold 56px system-ui';r.textAlign='center';r.textBaseline='middle';r.fillText(String(p.slot+1),40,39);
        const tag=model.userData.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,depthWrite:false}));
        tag.scale.set(1.19,1.19,1);tag.renderOrder=80;SQ.api.add(tag);
      }
    }
    p.mesh.visible=p.shadow.visible=false;
    p.targetRing.visible=p.destRing.visible=false;
    return o.flock[p.slot];
  }
  function boardMove(p,input,dt){
    const a=birdFor(p);
    if(o.finished)return;
    const dx=input.mx,dz=input.mz;
    const dir=Math.hypot(dx,dz)<.22?null:Math.abs(dx)>Math.abs(dz)?dx>0?0:2:dz>0?1:3;
    if(dir!==null||input.jumpP)o.started=true;
    if(o.started)a.safe=Math.max(0,a.safe-dt);a.cool=Math.max(0,a.cool-dt);
    if(input.jumpP&&a.cool===0){a.jump=.53;a.cool=1.16;SQ.api.sfx('jump');}
    a.jump=Math.max(0,a.jump-dt);
    if(a.to&&dir!==null&&dir===(a.dir+2)%4){
      [a.at,a.to]=[a.to,a.at];a.dir=dir;a.u=1-a.u;
    }
    // Turn early on a stick. A release finishes the current step, while
    // an early perpendicular turn carries you to the next open junction.
    if(dir!==null&&dir!==a.dir){a.turn=dir;a.until=o.clock+.27;}
    else if(dir===a.dir||o.clock>a.until)a.turn=null;
    steer(a,dt,speed,b=>{
      if(b.turn!==null&&b.at.paths[b.turn]){
        const d=b.turn;b.turn=null;return d;
      }
      if(dir===null)return;
      if(b.at.paths[dir])return dir;
      if(b.from&&b.at.paths[b.dir])return b.dir;
    });
    p.pos.set(a.x,0,a.z);p.vel.set(0,0,0);p.onGround=!a.jump;
  }
  function pursue(bird,flock){
    const candidates=bird.at.paths.map((next,i)=>({next,i})).filter(u=>u.next);
    const away=o.glow>0;
    // Scarlet follows. Violet tries to cut off the next junction. Amber circles fruit.
    const goals=flock.map(a=>{
      let p=a.to||a.at;
      if(!away&&bird.index===1)for(let k=0;k<3;k++){
        const next=p.paths[a.dir];if(!next)break;p=next;
        if(p.paths.filter(Boolean).length>2)break;
      }
      return p;
    });
    const guard=fruit[(Math.floor(o.clock/7)+rank)%4];
    const patrol=!away&&bird.index===2&&guard.apple.visible&&Math.min(...goals.map(p=>p.dist[bird.at.id]))>4;
    const distances=v=>patrol?v.dist[guard.id]:Math.min(...goals.map(p=>v.dist[p.id]));
    let score=-Infinity,dir=0;
    for(const {next,i} of candidates){
      const trail=next===bird.from&&candidates.length>1?(away?.1:2.7):0;
      const n=(away?1:-1)*distances(next)-trail+((i+bird.index)%4)*.02;
      if(n>score){score=n;dir=i;}
    }
    return dir;
  }
  function animateBird(a){
    const g=a.model,flap=g.userData.flap;
    const hop=Math.sin(a.jump/.53*Math.PI),bob=a.to&&!S.gentleMotion?Math.abs(Math.sin(a.u*Math.PI*2))*.13:0;
    g.position.set(a.x,.12+bob+(S.gentleMotion?.6:1.46)*hop,a.z);
    g.rotation.y=Math.PI/2-a.dir*Math.PI/2;
    for(const wing of flap)wing.rotation.z=wing.userData.side*(.3+hop*.76+(S.gentleMotion?0:.14*Math.sin(o.clock*18)));
    g.userData.shield.visible=a.safe>0||a.jump>0||o.glow>0;
    g.userData.shield.material.color.setHex(o.glow>0?0xffdc3b:0xb3faff);
    g.userData.shield.position.y=-g.position.y+.19;
  }
  function animateSwarm(b){
    const g=b.model;
    g.position.set(b.x,.18+(S.gentleMotion?0:.18*Math.sin(o.clock*6+b.index)),b.z);
    g.rotation.y=Math.PI/2-b.dir*Math.PI/2;
    const rest=b.wait>0;
    g.scale.setScalar(rest?.58:1);
    g.userData.star.visible=o.tagged.has(b.index);
    g.userData.halo.visible=!rest||b.wait<.8;
    g.userData.halo.position.y=.31-g.position.y;
    g.userData.halo.material.color.setHex(rest?0x96bace:o.glow>0?0xffe255:0xff4057);
    g.userData.plume.color.setHex(rest?0x718ba3:o.glow>0?0xa694cc:[0xb82c3e,0x7832ad,0xef761e][b.index]);
    for(const wing of g.userData.flap)wing.rotation.z=wing.userData.side*(rest?-.38:S.gentleMotion?.2:.2+.52*Math.sin(o.clock*10));
  }
  Object.assign(LEVEL,{
    id:'bonus-locust',world:'Secret arcade',title:'Harvest Wings',excursion:'secret',key:'locust',outing:o,
    bounds:{minX:-23,maxX:23,minZ:-15,maxZ:15},spawn:[0,0],
    terrain:()=>0,groundColor:()=>0x517947,time:'day',life:false,rim:false,approach:false,horizon:false,
    artDirection:{checkpointSigns:false},introStory:null,finale:{},objective:()=>null,boardMove,
    music:{bpm:128,notes:[64,67,71,0,69,67,64,62,60,0,64,67,69,0,62,0,64,67,71,74,72,71,67,0,69,65,62,59,60,0,0,0],bass:[40,47,45,40,36,43,38,45,40,47,36,43,41,43,36,43]},
    tapCell(x,z){
      return nodes.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);
    },
    tapDirection(p,goal){
      const a=o.flock[p.slot];if(!a)return [0,0];
      const from=a.to||a.at;
      if(from===goal)return null;
      const dir=from.paths.findIndex(v=>v&&v.dist[goal.id]<from.dist[goal.id]);
      return directions[dir];
    },
    startMessage:null,tasks:[{id:'garden',total:o.total,label:'Eat young locusts'}],
    boardHelp:'You are birds. Eat young locusts to protect the crops. Jump over large swarms. Gold fruit lets everyone chase them.',
    ending:{message:'Your flock protected the harvest!'},
    isComplete:()=>o.finished,
    boardHUD(){
      const hint=o.finished?'Garden clear!':!o.started?orchard+' · Fly to eat • Jump to dodge':
        o.glow>0?(o.glow<=1.5?'Get ready to jump! ':o.tagged.size===3?'All swarms caught! ':o.tagged.size?'Catch unstarred swarms! ':'Catch swarms! ')+Math.ceil(o.glow)+'s':
        o.total-o.eaten<=6?'Find the last gold rings':
        o.clock<9?'Gold fruit lets you chase':o.swoops?'Flyovers '+o.swoops+' · Jump to stall swarms':'Jump over swarms';
      return '<b>'+rank+'/5 · Locusts '+o.eaten+'/'+o.total+'</b> · '+hint+' · Swarms '+o.tagged.size+'/3';
    },
    overheadView(s){
      const lens=s.camera;
      const f=Math.tan(lens.fov*Math.PI/360);
      // Keep the far right path clear of Jump on landscape touch screens.
      const span=lens.aspect>=1&&s.players.some(p=>p.joined&&p.device==='vpt')?23.4:19.5;
      const distance=Math.max(13.95,span/Math.max(.36,lens.aspect))/f;
      if(!s.camTarget)s.camTarget=new THREE.Vector3();
      s.camTarget.set(0,0,0);
      lens.position.set(0,distance,distance*.21+1.12);lens.lookAt(0,0,1.12);lens.updateMatrixWorld();return 0;
    },
    build(api){
      gardenArt(api,rows,o,tile,unit);
      // Reveal the last stragglers without turning the entire maze into
      // a glowing checklist. These six rings have no collision surface.
      const T=api.THREE;
      o.markers=Array.from({length:6},()=>{
        const m=new T.Mesh(new T.TorusGeometry(.69,.075,5,16),new T.MeshBasicMaterial({color:0xffe363}));
        m.rotation.x=-Math.PI/2;m.visible=false;api.add(m);return m;
      });
      for(const [index,start] of [tile(0,3),tile(14,5),tile(7,8)].entries()){
        const model=gardenInsect(api,index),b={model,index,nest:start,wait:1.6+index*1.1};
        reset(b,start);api.add(model);o.swarms.push(b);animateSwarm(b);
      }
    },
    onPlay(api){for(const p of api.players())animateBird(birdFor(p));},
    update(api,dt){
      const players=api.activePlayers();
      if(!players.length||o.finished)return;
      const flock=players.map(birdFor);
      if(o.started)o.clock+=dt;
      o.glow=Math.max(0,o.glow-dt);
      for(const a of flock){
        const tile=a.u>.66?a.to:a.at;
        if(tile.leaf&&tile.leaf.visible&&Math.hypot(a.x-tile.x,a.z-tile.z)<.95){
          tile.leaf.visible=false;o.eaten++;api.task('garden');
          api.puff(tile.x,.52,tile.z,0xd1f250,3);api.sfx('pickup');
        }
        if(tile.apple&&tile.apple.visible&&Math.hypot(a.x-tile.x,a.z-tile.z)<1.01){
          tile.apple.visible=false;tile.ready=o.clock+19;o.glow=6-.48*arcadeExtra();o.giver=a.slot;
          api.bell(1);api.bell(2,.12);
          for(const b of o.swarms)if(b.to&&!b.wait){
            [b.at,b.to]=[b.to,b.at];b.u=1-b.u;b.dir=(b.dir+2)%4;
          }
        }
      }
      if(o.total-o.eaten<=6){
        let i=0;
        for(const tile of nodes)if(tile.leaf?.visible&&i<o.markers.length){
          const light=o.markers[i++];light.visible=true;light.position.set(tile.x,.32,tile.z);
          if(!S.gentleMotion)light.scale.setScalar(1+.14*Math.sin(o.clock*6));
        }
        for(;i<o.markers.length;i++)o.markers[i].visible=false;
      }
      for(const tile of fruit){
        if(!tile.apple.visible&&o.clock>=tile.ready&&!flock.some(a=>a.at===tile))tile.apple.visible=true;
        if(!S.gentleMotion)tile.apple.position.y=.68+.13*Math.sin(o.clock*4+tile.id);
      }
      for(const b of o.swarms){
        if(o.started)b.wait=Math.max(0,b.wait-dt);
        if(!b.wait){
          steer(b,dt,o.glow?2.72:3.26+.24*b.index+o.eaten/o.total*.63+.32*arcadeExtra(),bird=>pursue(bird,flock));
          for(const a of flock){
            if(Math.hypot(a.x-b.x,a.z-b.z)>1.14)continue;
            if(o.glow>0){
              if(!o.tagged.has(b.index)){
                o.tagged.add(b.index);
                // Each new swarm adds one more note to the same little call.
                for(let i=0;i<o.tagged.size;i++)api.bell(i,.115*i);
              }else api.bell(b.index);
              if(a.slot!==o.giver)o.links++;
              api.puff(b.x,.73,b.z,0xffdf53,9);
              reset(b,b.nest);b.wait=4;break;
            }
            if(a.jump>0){
              // A clean hop buys every bird a short crossing window.
              // Do not stun twice by holding the button over one swarm.
              if(!(b.recover>o.clock)){
                o.swoops++;b.wait=.82;b.recover=o.clock+2.6;
                api.bell(1);api.puff(b.x,.87,b.z,0xaef6fe,6);break;
              }
              continue;
            }
            if(a.safe>0)continue;
            api.puff(a.x,.65,a.z,0x96deff,6);api.sfx('pop');o.misses++;
            reset(a,home[a.slot]);a.safe=3.15;
            players.find(p=>p.slot===a.slot).pos.set(a.x,0,a.z);
          }
        }
        animateSwarm(b);
      }
      for(const a of flock){
        animateBird(a);
        // Offset overlapping birds just enough to keep everyone's marker visible.
        const group=flock.filter(q=>Math.hypot(q.x-a.x,q.z-a.z)<1.18);
        if(group.length>1){
          a.model.position.x+=.72*(group.indexOf(a)-(group.length-1)*.5);
          a.model.scale.setScalar(.83);
        }else a.model.scale.setScalar(1);
        if(a.model.userData.tag){
          a.model.userData.tag.visible=flock.length>1;
          a.model.userData.tag.position.set(a.model.position.x+.67,1.9,a.model.position.z+.61);
        }
      }
      if(o.eaten===o.total){
        o.finished=true;
        for(const a of flock)api.puff(a.x,1,a.z,0xffce50,12);
      }
    }
  });
}


// Hand-sized wooden toys with hinged wings and bead eyes.
function gardenKit(api){
  const T=api.THREE;
  const egg=new T.SphereGeometry(1,10,7),unit=new T.BoxGeometry(1,1,1);
  function shape(g,parent,c,x,y,z,w,h,d){
    const m=new T.Mesh(g,typeof c==='number'?api.mat(c):c);
    m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
  }
  function oval(...args){return shape(egg,...args);}
  function block(...args){return shape(unit,...args);}
  function ring(parent,r,c,h){
    const m=new T.Mesh(new T.RingGeometry(r-.094,r,32),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));
    parent.add(m);m.rotation.x=-Math.PI/2;m.position.y=h;return m;
  }
  return {T,oval,block,ring};
}
function gardenInsect(api,slot){
  const {T,oval,ring}=gardenKit(api),g=new T.Group();
  const plume=api.mat(0xb82c3e).clone(),c=plume,ink=0x172e3c;
  const flap=[];
  oval(g,ink,0,.46,-.2,.53,.36,.84);
  oval(g,c,0,.53,-.2,.47,.38,.82);
  oval(g,0x94d83e,0,.73,.39,.58,.51,.56);
  for(const sd of [-1,1]){
    const wing=oval(g,c,sd*.38,.76,-.23,.244,.153,.76);
    wing.rotation.y=sd*-.25;wing.userData.side=sd;flap.push(wing);
    oval(g,0x264530,sd*.58,.37,-.27,.106,.13,.53).rotation.y=-sd*.47;
    oval(g,0xc9e846,sd*.58,.47,-.27,.072,.1,.51).rotation.y=-sd*.47;
    oval(g,0x23372f,sd*.31,.99,.62,.19,.22,.19);
    oval(g,0xffffff,sd*.255,1.165,.69,.082,.076,.079);
    oval(g,ink,sd*.36,.86,.94,.04,.048,.35).rotation.y=sd*.6;
    oval(g,0xffca45,sd*.55,.87,1.22,.083,.083,.083);
  }
  oval(g,0xffe494,0,.63,.832,.31,.155,.136);
  const base=oval(g,0xfff4bf,0,.108,0,.88,.06,.91);
  oval(g,c,0,.955,-.18,.337,.062,.567);
  for(let i=0;i<3;i++)oval(g,0xfff1be,0,1.02,-.12-i*.18,.192-i*.03,.023,.045);
  // A gold star stays on each swarm already counted, even after it returns.
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2?.23:.49,t=i*Math.PI/5;
    shape[i?'lineTo':'moveTo'](r*Math.sin(t),r*Math.cos(t));
  }
  shape.closePath();
  const star=new T.Group(),geo=new T.ShapeGeometry(shape);
  for(const [color,size,h] of [[0x452240,1.3,1.34],[0xffdc30,1,1.37]]){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;m.scale.setScalar(size);m.position.set(0,h,-.24);star.add(m);
  }
  g.add(star);
  g.userData={flap,plume,star,halo:ring(g,.79,0xff5764,.06)};g.name='locust-swarm-'+slot;
  return g;
}
function gardenBird(api,slot=0){
  const {T,oval,ring}=gardenKit(api),g=new T.Group();
  const plume=api.mat([0x127eed,0xff8821,0x9940e7,0x0bbcab][slot]).clone(),flap=[];
  oval(g,plume,0,.64,0,.51,.46,.74);
  oval(g,0x342a3a,0,.86,.35,.48,.36,.42);
  oval(g,0xff9c2e,0,.72,.86,.21,.15,.33);
  oval(g,plume,0,.73,-.74,.23,.13,.42);
  for(const sd of [-1,1]){
    const wing=oval(g,plume,sd*.67,.72,-.07,.62,.15,.36);flap.push(wing);
    wing.userData.side=sd;
    oval(g,0xfff8de,sd*.244,1.098,.53,.139,.11,.126);
    oval(g,0x151624,sd*.244,1.17,.589,.068,.064,.059);
  }
  const shield=ring(g,1.044,0xffd957,.21);
  g.userData={flap,shield,plume};g.name='harvest-bird-'+slot;return g;
}

function gardenArt(api,rows,o,tile,unit){
  const {T,oval,block,ring}=gardenKit(api),fixed=new T.Group();
  const soil=[0xe7be80,0xe7bd81,0xe6b777],grass=[
    [0x378762,0x296d58,0x3b9066],[0x6d832f,0x396438,0x628334],[0x39815f,0x195649,0x388866],
    [0x366b84,0x29526d,0x458981],[0x884874,0x5c375f,0x734472]
  ][o.rank-1];
  let seed=42;
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647;};
  block(fixed,[0x21646b,0x355848,0x294e6a,0x123f53,0x3e2e53][o.rank-1],0,.014,0,70,.025,42);
  block(fixed,0x3e4039,0,.033,0,35.6,.043,22.2);
  block(fixed,0xfcc66d,0,.063,0,35.3,.049,21.95);
  block(fixed,0x7c4a39,0,.098,0,35,.059,21.61);
  for(let i=0;i<15;i++)for(let j=0;j<9;j++){
    const node=tile(i,j),x=(i-7)*unit,z=(j-4)*unit;
    if(node){
      block(fixed,soil[(i+j)%3],x,.14,z,unit+.005,.036,unit+.005);
      for(let k=0;k<3;k++)oval(fixed,0xc89560,x+rand()*1.92-.96,.16,z+rand()*1.92-.96,.061,.016,.04);
      if(o.home.includes(node)){
        oval(fixed,0x995940,x,.169,z,.77,.022,.77);
        oval(fixed,0xffefb1,x,.184,z,.656,.024,.656);
      }else if(o.fruit.includes(node)){
        const apple=node.apple=new T.Group();apple.position.set(x,.68,z);api.add(apple);
        oval(apple,0x9c4d19,0,-.02,0,.644,.492,.623);
        oval(apple,0xffc01a,0,.085,0,.61,.566,.614);
        oval(apple,0xffffac,-.207,.543,.1,.132,.105,.193);
        oval(apple,0x34713f,.22,.684,-.15,.29,.084,.161).rotation.z=.38;
        ring(apple,.84,0xfffc9b,-.32);
      }else{
        const leaf=node.leaf=new T.Group();leaf.position.set(x,.295,z);leaf.rotation.y=(i+j)%2?.73:-.73;api.add(leaf);
        // Each nymph has a yellow back, two long hind legs and a dark head.
        oval(leaf,0xbe6822,0,0,0,.265,.16,.45);
        oval(leaf,0xffd344,0,.105,-.055,.196,.118,.35);
        oval(leaf,0x473324,0,.09,.334,.21,.17,.196);
        for(const d of [-1,1])block(leaf,0x5d4522,d*.29,.065,-.035,.074,.07,.49).rotation.y=-d*.51;
      }
    }else{
      block(fixed,0x174c40,x,.37,z,unit,.48,unit);
      block(fixed,grass[(i+j)%3],x,.56,z,unit-.095,.38,unit-.095);
      for(let k=0;k<5;k++){
        const dx=x+rand()*1.48-.74,dz=z+rand()*1.48-.74;
        oval(fixed,grass[k%3],dx,.745,dz,.41,.23,.39);
      }
      for(let n=0;n<2;n++){
        const dx=x+(n?1:-1)*.64,dz=z+(n?1:-1)*.54;
        oval(fixed,0x76b953,dx,.933,dz,.25,.058,.116).rotation.y=.61;
        oval(fixed,0x5baa4b,dx+.1,.951,dz+.13,.251,.064,.111).rotation.y=-.43;
      }
      if((i+j)%3===0){
        const petal=[0xff9b7b,0xffecb7,0xffb25f,0xf9a5ce,0xffdc67][(j+o.rank)%5];
        for(let k=0;k<5;k++)oval(fixed,petal,x+.26*Math.cos(k*1.257),1,z+.26*Math.sin(k*1.257),.205,.123,.205);
        oval(fixed,0xffbf3a,x,1.11,z,.174,.134,.174);
      }
    }
  }
  // Carved corner joints and inset diamonds around the garden.
  for(const side of [-1,1]){
    for(let i=-7;i<=7;i++)block(fixed,i%2?0xd58545:0xffce73,i*unit,.174,side*10.53,.25,.06,.25).rotation.y=.785;
    for(let j=-4;j<=4;j++)block(fixed,j%2?0xffdf84:0xbc7239,side*17.20,.17,j*unit,.22,.06,.22).rotation.y=.785;
    for(const z of [-10.52,10.52]){
      oval(fixed,0xc67b37,side*17.18,.22,z,.51,.165,.51);
      oval(fixed,0xffde92,side*17.18,.29,z,.34,.19,.34);
    }
  }
  for(let k=0;k<150;k++){
    const x=rand()*54-27,z=rand()*33-16.5;
    if(Math.abs(x)<18.65&&Math.abs(z)<11.93)continue;
    oval(fixed,0x489594,x,.056,z,.36+rand()*.91,.025,.055);
    if(k%4===0){
      oval(fixed,0x6aaf6b,x,.071,z,.76,.042,.68);
      for(let j=0;j<5;j++)oval(fixed,0xffb0a0,x+.26*Math.sin(j*1.257),.18,z+.26*Math.cos(j*1.257),.223,.16,.223);
      oval(fixed,0xffd150,x,.28,z,.155,.159,.155);
    }
  }
  api.scenery(fixed);
}

// A toy race around a walled city, separate from the Bible chapters.
// Distance is monotone along the circuit. Across it, the reins are analog.
// Each gate is crossed once even at full gallop or on a slow frame.
function chariotChampions(save){
  if(save.arcade?.chariot?.found!==true){
    LEVEL.startMessage=SQ.arcade.testing()?'Find the little chariot beyond the library at camp.':SQ.arcade.hint('chariot');return;
  }
  const S=SQ.state,T=SQ.api.THREE,TAU=Math.PI*2,laps=3,rx=14,rz=8;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // All circuits meet the original starting stripe with the same tangent.
  const courses=[
    ['Market Mile',0,0,0,0xe2a05b,0xe5a75c,0xc45630],
    ['Cedar Bend',1.45,0,-1.3,0x286650,0xe0ba83,0x227463],
    ['Harbor Dash',-1.35,0,1.55,0x1c889a,0xd69865,0x19688c],
    ['Sunset Pass',0,1.95,0,0xa44f40,0xe9b385,0x993861],
    ['Lantern Crown',0,-1.85,1,0x282345,0x89779b,0xffbb60]
  ];
  const track=chosenStage(save,'chariot');
  const [name,rise,bank,skew,ground,surface,trim]=courses[track-1];
  const o={track,name,ground,surface,trim,courses: courses.map(c=>c[0]),cars:[],time:0,started:false,finished:false,places:[],laps,shortcuts:0,ramps:0,
    gold:24,silver:32,links:0,lastLap:0,streamers:[],flags:0};
  const prior=track===1?save.arcade.chariot:save.arcade.chariot.times?.[track]||{};
  const pace=prior.splits;
  if(prior.best>0&&Array.isArray(pace)&&pace.length===24&&pace[23]===prior.best&&
     pace.every((v,i)=>Number.isSafeInteger(v)&&v>(pace[i-1]||0)))o.pace=[0,...pace];
  const stripes=[0x1678ef,0xfa5523,0x892dd8,0x14a050];
  // Distance in turns, measured from the chequered line at the bottom.
  function road(u,lane=0){
    const a=u*TAU,s=Math.sin(a),c=Math.cos(a);
    const vx=rx*c+2*skew*s*c,vz=-rz*s+2*rise*s*c+3*bank*s*s*c;
    const ax=-rx*s+2*skew*(c*c-s*s),az=-rz*c+2*rise*(c*c-s*s)+3*bank*s*(2*c*c-s*s);
    const len=Math.hypot(vx,vz),nx=-vz/len,nz=vx/len;
    return {x:rx*s+skew*s*s+lane*nx,z:rz*c+rise*s*s+bank*s*s*s+lane*nz,
      dx:nz,dz:-nx,nx,nz,len,bend:(vz*ax-vx*az)/(len*len*len)};
  }
  const gates=[
    {u:.105,lane:1.35,type:'ramp'},
    {u:.255,lane:-1.35,type:'bale'},
    {u:.405,lane:-1.45,type:'cut'},
    {u:.56,lane:1.36,type:'bale'},
    {u:.69,lane:1.3,type:'ramp'},
    {u:.825,lane:-1.48,type:'cut'},
    {u:.938,lane:.12,type:'bale'}
  ];
  // Ramp, hay and shortcut positions vary independently from the road profile.
  const layouts=['','','bhcrbhcr','rhbcrhbc','brchbcrhb','rhbcrbhcrb'];
  if(track>1){
    const pattern=layouts[track];gates.length=0;
    for(let j=0;j<pattern.length;j++){
      const code=pattern[j],u=(j+.75)/(pattern.length+.3);
      gates.push({u,type:code==='r'?'ramp':code==='c'?'cut':'bale',
        lane:code==='c'?-1.45:code==='r'?1.34:code==='b'?-1.3:1.3});
    }
  }
  o.gates=gates;o.road=road;
  function racer(p){
    let a=o.cars[p.slot];
    if(!a){
      const model=toyChariot(SQ.api,stripes[p.slot]);SQ.api.add(model);
      const lane=[-.93,.93,-2.32,2.32][p.slot];
      a=o.cars[p.slot]={slot:p.slot,model,lane,drift:0,turn:-1,drifts:0,u:0,speed:0,air:0,boost:0,slow:0,ramps:0,cuts:0,bumps:0,steps:0,tag:null,splits:[]};
      if(typeof CanvasRenderingContext2D!=='undefined'){
        const c=document.createElement('canvas');c.width=c.height=96;
        const ctx=c.getContext('2d');ctx.fillStyle='#1a2236';ctx.strokeStyle='#fff3c5';ctx.lineWidth=6;
        ctx.beginPath();ctx.arc(48,48,42,0,TAU);ctx.fill();ctx.stroke();
        ctx.fillStyle='white';ctx.font='bold 60px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(p.slot+1),48,47);
        const tag=a.tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,depthWrite:false}));
        tag.scale.setScalar(1.21);tag.renderOrder=82;SQ.api.add(tag);
      }
    }
    p.mesh.visible=p.shadow.visible=false;p.targetRing.visible=p.destRing.visible=false;
    return a;
  }
  function cross(a,g){
    if(Math.abs(a.lane-g.lane)>(g.type==='bale'?1.34:1.18))return;
    if(g.type==='ramp'){
      a.boost=1.65;a.air=.66;a.ramps++;o.ramps++;a.slow=0;
      SQ.api.bell(1);return;
    }
    if(g.type==='cut'&&a.air>.035){
      a.cuts++;o.shortcuts++;a.boost=1.45;a.slow=0;
      // A jump takes the diagonal through the stalls, below the inner curb.
      a.cutStart=a.u;SQ.api.bell(2);return;
    }
    if(g.type==='bale'&&a.air<=0){
      a.slow=.78+.18*arcadeExtra();a.boost=0;a.speed*=.42;a.bumps++;
      SQ.api.sfx('pop');
    }
  }
  function move(p,input,dt){
    const a=racer(p);if(o.finished||a.done)return;
    const r=road(a.u),mag=Math.hypot(input.mx,input.mz);
    const forward=(input.mx*r.dx+input.mz*r.dz)/Math.max(.001,mag);
    const side=input.mx*r.nx+input.mz*r.nz;
    if(mag>.22||input.jumpP)o.started=true;
    if(!o.started)return;
    for(const k of ['air','boost','slow'])a[k]=Math.max(0,a[k]-dt);
    if(input.jumpP&&a.air===0){
      a.air=.58;SQ.api.sfx('jump');
    }
    const running=mag>.22&&forward>-.53;
    // Each gold bend offers one optional slide. No braking or steering lock.
    a.drift=Math.max(0,a.drift-dt);
    const turn=Math.floor(a.u*2);
    a.ready=running&&a.turn!==turn&&Math.abs(a.u*2-turn-.5)<.12;
    if(a.ready&&input.act){
      a.turn=turn;a.drifts++;a.drift=.52;a.ready=false;a.slow=0;
      a.boost=Math.min(2.45,Math.max(.86,a.boost+.58));SQ.api.bell(3);
    }
    a.lane=clamp(a.lane+dt*side*6.7,-2.44,2.44);
    if(a.cutStart!==undefined&&a.u-a.cutStart>=.072)delete a.cutStart;
    const shortcut=a.cutStart!==undefined;
    const speed=running?(4.3+2.39*Math.max(0,forward))*(a.boost?1.53:a.slow?.46:1)*(a.draft?1.11:1):0;
    a.speed+=clamp(speed-a.speed,-dt*30,dt*18);
    const old=a.u;
    const bend=r.bend;
    const radius=clamp(1+(shortcut?-3.24:.59*a.lane)*bend,.62,1.36);
    a.u=Math.min(laps,a.u+dt*a.speed/(TAU*r.len*radius));
    a.steps+=dt*a.speed;
    for(const g of gates){
      const next=Math.floor(old)+g.u;
      if(old<next&&a.u>=next)cross(a,g);
    }
    // A different side of each bend on every lap. The first rider to
    // pick up a streamer gives every sibling a brief tailwind.
    for(const f of o.streamers)if(!f.taken&&old<f.at&&a.u>=f.at&&Math.abs(a.lane-f.lane)<1.07){
      f.taken=true;o.flags++;f.model.visible=false;
      for(const friend of o.cars)if(friend&&!friend.done){
        friend.slow=0;friend.boost=Math.max(friend.boost,.74);
      }
      SQ.api.bell(3);SQ.api.puff(f.x,.78,f.z,0xfef284,5);
    }
    if(Math.floor(a.u*8)>a.splits.length)a.splits.push(Math.round((o.time+dt)*1000));
    if(Math.floor(a.u)>Math.floor(old)){
      SQ.api.bell(Math.floor(a.u)-1);
      if(a.u===laps){
        a.done=true;a.ms=Math.max(1,Math.round((o.time+dt)*1000));o.places.push(a);
        if(!o.first){o.first=a;o.limit=o.time+15;}
        const winner=a.ms===o.first.ms;
        const box=o.podium[o.places.length-1];box.visible=true;
        box.userData.trim.material=SQ.api.mat(winner?0xffd447:0xf2e3cc);
        box.userData.ribbon.material=SQ.api.mat(stripes[a.slot]);
        if(winner)box.userData.laurel.visible=true;
        if(!S.gentleMotion)SQ.api.puff(box.position.x,.95,1.6,stripes[a.slot],9);
      }
    }
  }
  function pose(p,a,team){
    const m=a.model,parts=m.userData;
    const cut=a.cutStart===undefined?0:Math.sin(Math.PI*clamp((a.u-a.cutStart)/.072,0,1));
    const lane=a.lane*(1-cut)-3.65*cut;
    const r=road(a.u,lane),hop=Math.sin(Math.PI*Math.min(1,a.air/.66));
    let x=r.x,z=r.z;
    if(a.done){
      const stand=o.podium[o.places.indexOf(a)];x=stand.position.x;z=stand.position.z;
    }
    // Spread coincident toy carts without contact forces or changing the race line.
    if(!a.done){
      const pack=team.map(q=>o.cars[q.slot]).filter(b=>b&&!b.done&&Math.abs(b.u-a.u)<.021&&Math.abs(b.lane-a.lane)<.78);
      const n=pack.indexOf(a)-(pack.length-1)*.5;
      x+=r.nx*n*.94;z+=r.nz*n*.94;
    }
    const y=a.done?.69:.22+(S.gentleMotion?.43:1.57)*hop+cut*.46;
    p.pos.set(x,y,z);p.vel.set(0,0,0);p.onGround=!a.air;
    m.position.set(x,y,z);m.rotation.y=a.done?0:Math.atan2(r.dx,r.dz)+(S.gentleMotion?0:.38*Math.sin(Math.PI*a.drift/.52));
    const bounce=!a.done&&!S.gentleMotion&&a.speed>.5;
    parts.horse.position.y=bounce?.097*Math.abs(Math.sin(a.steps*2.8)):0;
    parts.legs.forEach((leg,i)=>leg.rotation.x=bounce?Math.sin(a.steps*2.8+i*Math.PI)*.56:0);
    parts.wheels.forEach(w=>w.rotation.x=a.steps*3);
    parts.flash.visible=!a.done&&(a.boost>0||a.draft);
    parts.shadow.position.y=a.done?-.02:.17-y;
    if(a.tag){
      a.tag.visible=team.length>1;
      const side=a.slot%2?1:-1;
      a.tag.position.set(x+side*.59,y+1.5,z+side*.78);
    }
  }
  Object.assign(LEVEL,{
    id:'bonus-chariot',world:'Secret arcade',title:'Chariot Champions',key:'chariot',excursion:'secret',outing:o,
    life:false,rim:false,horizon:false,approach:false,time:'day',
    spawn:[0,8],bounds:{minX:-22,maxX:22,minZ:-15,maxZ:15},terrain:()=>0,groundColor:()=>0xd19754,
    introStory:null,startMessage:null,objective:()=>null,finale:{},artDirection:{checkpointSigns:false},
    tasks:[{id:'race',total:laps,label:name}],isComplete:()=>o.finished,
    ending:{message:'The city cheers for your team!'},
    teamContribution(p){
      const a=o.cars[p.slot];
      if(!a)return 'On the team';
      if(!a.done)return Math.floor(a.u)+' / 3 laps';
      return a.ramps+' ramps · '+a.cuts+' shortcuts';
    },
    boardHelp:'Steer along the arrows. Gold flags boost the team. Jump hay and purple gates. Use on gold bends to drift!',
    music:{bpm:141,notes:[62,66,69,74,0,69,66,62,64,67,71,74,0,71,67,64,66,69,74,78,76,74,69,66,67,71,74,71,69,0,64,0],bass:[38,45,38,45,40,47,40,47,42,45,42,45,43,50,45,45]},
    boardMove:move,
    tapCell(x,z){
      // Project onto the same curve used for drawing and physics, including the inside lane.
      let u=0,min=Infinity;
      for(let i=0;i<256;i++){
        const q=road(i/256),d=(q.x-x)**2+(q.z-z)**2;
        if(d<min){min=d;u=i/256;}
      }
      const r=road(u);
      return {x,z,u,lane:clamp((x-r.x)*r.nx+(z-r.z)*r.nz,-2.3,2.3)};
    },
    tapDirection(p,goal){
      const a=o.cars[p.slot];if(!a||a.done)return null;
      if(goal.end===undefined){
        goal.end=goal.u+Math.ceil(a.u-goal.u);
        // Finish a tap on the chequered stripe instead of braking just shy of it.
        if(Math.abs(goal.end-laps)<.028)goal.end=laps+.04;
      }
      if(a.u+.012>=goal.end)return null;
      const r=road(a.u),d=clamp((goal.lane-a.lane)*.83,-.87,.87);
      return [r.dx+r.nx*d,r.dz+r.nz*d];
    },
    overheadView(s){
      const lens=s.camera,f=Math.tan(lens.fov*Math.PI/360);
      const span=lens.aspect>=1&&s.players.some(p=>p.joined&&p.device==='vpt')?24:19.8;
      const distance=Math.max(14.6,span/Math.max(.36,lens.aspect))/f;
      if(!s.camTarget)s.camTarget=new T.Vector3();
      s.camTarget.set(0,0,0);lens.position.set(0,distance,distance*.38+1.43);lens.lookAt(0,0,1.43);lens.updateMatrixWorld();return 0;
    },
    boardHUD(){
      if(!o.started&&o.pace)return name+' · Beat the gold flag · '+(o.pace[24]/1000).toFixed(2)+'s · 3 laps';
      if(!o.started)return name+' · Jump hay · Blue ramps boost · 3 laps';
      if(o.first)return o.places.filter(a=>a.ms===o.first.ms).map(a=>'P'+(a.slot+1)).join(' + ')+' finished · '+(o.first.ms/1000).toFixed(2)+'s'+(o.finished?'':' · '+Math.ceil(o.limit-o.time)+'s left');
      const leader=o.leader;
      const ready=o.cars.filter(a=>a?.ready&&!a.done);
      if(ready.length)return ready.map(a=>'P'+(a.slot+1)).join(' + ')+' · Use now for a drift boost!';
      return '<b>'+name+' · Lap '+(1+o.lastLap)+' / '+laps+'</b> · '+(o.time).toFixed(1)+'s · Flags '+o.flags+'/6 · '+
       (leader&&leader.slow?'Jump the hay!':leader&&leader.drift?'Drift boost!':leader&&leader.boost?'Boost!':leader&&leader.draft?'Slipstream!':o.time<6?'Jump through purple':o.cars.filter(Boolean).length>1?'P'+(leader.slot+1)+' leads':'Gold '+o.gold+'s');
    },
    build(api){
      cityCircuit(api,o);
      for(let j=0;j<6;j++){
        const lap=Math.floor(j/2),u=(j%2?.725:.205)+.018*((track+lap)%3);
        const lane=(j+track)%2?(lap===1?-1.54:1.54):(lap===1?1.54:-1.54);
        const {x,z}=road(u,lane),model=new T.Group();api.add(model);
        model.position.set(x,.79,z);model.visible=lap===0;
        const ring=new T.Mesh(new T.TorusGeometry(.64,.085,6,18),new T.MeshBasicMaterial({color:0xfff4af}));
        ring.rotation.x=Math.PI/2;ring.position.y=-.55;model.add(ring);
        const pennant=new T.Mesh(new T.OctahedronGeometry(.5),new T.MeshBasicMaterial({color:0xffd231}));
        pennant.scale.y=1.38;model.add(pennant);
        o.streamers.push({lap,at:lap+u,x,z,lane,model,taken:false});
      }
      // Extra low strings and the snare enter one lap at a time.
      this.music.arrange=i=>[o.lastLap>=1&&i%4===0,o.lastLap>=2?[74,0,69,0,66,0,69,71][i%8]:0];
    },
    onPlay(api){const team=api.players();for(const p of team)pose(p,racer(p),team);},
    update(api,dt){
      const team=api.activePlayers();if(!team.length||o.finished)return;
      if(o.started)o.time+=dt;
      const active=team.map(racer);
      for(const f of o.streamers){
        f.model.visible=!f.taken&&active.some(a=>a.u>=f.lap&&a.u<f.at);
        if(f.model.visible&&!S.gentleMotion)f.model.rotation.y=o.time*3;
      }
      for(const a of o.cars)if(a){
        a.model.visible=active.includes(a);
        if(!a.model.visible&&a.tag)a.tag.visible=false;
      }
      for(const [i,a] of active.entries()){
        const draft=!a.done&&active.some(b=>!b.done&&b.u>a.u+.024&&b.u<a.u+.071&&Math.abs(a.lane-b.lane)<1.28);
        if(draft&&!a.draft)o.links++;
        a.draft=draft;pose(team[i],a,team);
      }
      o.leader=active.reduce((a,b)=>a.u>=b.u?a:b);
      while(o.lastLap<Math.floor(o.leader.u)){o.lastLap++;api.task('race');}
      if(o.first&&o.time>=o.limit){
        for(const a of active)if(!a.done)a.model.userData.flash.visible=false;
      }
      if(o.standard){
        const ms=Math.min(o.pace[24],o.time*1000);
        const i=Math.max(1,o.pace.findIndex(t=>t>=ms));
        const u=(i-1+(ms-o.pace[i-1])/(o.pace[i]-o.pace[i-1]))/8;
        const q=road(u,3.77);
        o.standard.position.set(q.x,.22,q.z);o.standard.visible=!o.first;
      }
      if(!S.gentleMotion)for(const {u,flag} of o.fans){
        const near=Math.abs(o.leader.u%1-u)<.075;
        flag.rotation.z=(near?.33:.06)*Math.sin(u*17+o.time*(near?16:4));
      }
      if(o.first&&(active.every(a=>a.done)||o.time>=o.limit)){
        o.finished=true;api.puff(0,1.2,2,0xffcb45,18);
      }
    }
  });
}

function toyChariot(api,color){
  const {T,block,oval}=gardenKit(api),g=new T.Group(),horse=new T.Group(),legs=[],wheels=[];
  g.add(horse);
  const mane=0x562c23,coat=0xbe6831,brass=0xffd55a;
  const shadow=oval(g,0x8c5734,0,0,0,.68,.026,1.37);
  oval(horse,coat,0,.67,.54,.395,.36,.74);
  oval(horse,coat,0,1.03,1,.29,.54,.27).rotation.x=.41;
  oval(horse,mane,0,1.16,.82,.13,.53,.2).rotation.x=.38;
  oval(horse,coat,0,1.44,1.3,.29,.29,.43);
  oval(horse,0xf3c189,0,1.35,1.64,.24,.17,.18);
  oval(horse,color,0,.785,.49,.434,.34,.34);
  block(g,color,0,.52,-.68,1.04,.38,1.02);
  block(g,brass,0,.74,-.32,1.15,.19,.24);
  oval(g,color,0,.95,-.68,.39,.42,.36);
  oval(g,0xf2b983,0,1.39,-.68,.34,.33,.34);
  oval(g,color,0,1.58,-.71,.39,.29,.39);
  block(g,brass,0,1.84,-.75,.11,.23,.53);
  for(const d of [-1,1]){
    oval(horse,mane,d*.16,1.7,1.16,.092,.195,.084).rotation.z=-d*.29;
    oval(horse,0x221e29,d*.25,1.5,1.44,.051,.064,.073);
    block(g,brass,d*.46,.61,.14,.063,.072,1.62);
    for(const f of [-1,1]){
      const leg=new T.Group();legs.push(leg);horse.add(leg);leg.position.set(.23*d,.59,.54+.41*f);
      block(leg,coat,0,-.25,0,.14,.53,.156);
      block(leg,mane,0,-.47,.026,.155,.14,.22);
    }
    const hub=new T.Group();wheels.push(hub);hub.position.set(d*.615,.42,-.73);g.add(hub);
    const wheel=new T.Mesh(new T.TorusGeometry(.389,.092,6,14),api.mat(mane));
    wheel.rotation.y=Math.PI/2;hub.add(wheel);
    for(let j=0;j<3;j++)block(hub,brass,0,0,0,.11,.084,.77).rotation.x=j*Math.PI/3;
    oval(hub,brass,0,0,0,.142,.142,.142);
  }
  const flash=new T.Group();g.add(flash);flash.visible=false;
  for(let j=-1;j<=1;j++)oval(flash,0xffdf5c,.32*j,.39,-1.45,.1,.11,j?.46:.74);
  g.userData={shadow,horse,legs,wheels,flash};return g;
}

function cityCircuit(api,o){
  const {T,block,oval}=gardenKit(api),stage=new T.Group(),road=o.road;
  stage.name='city-circuit';
  const stone=0xf6c67d,wood=0x88492b,cream=0xffe7a8,teal=0x118383;
  const dye=[0x267cb2,0xdd5c3d,0x408d76,0xf7b539];
  function band(lo,hi,y,color,start=0,end=1){
    const pos=[],idx=[],steps=Math.ceil((end-start)*144);
    for(let i=0;i<=steps;i++){
      for(const side of [lo,hi]){
        const q=road(start+(end-start)*i/steps,side);pos.push(q.x,y,q.z);
      }
      if(i){const n=i*2;idx.push(n-2,n-1,n,n,n-1,n+1);}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));geo.setIndex(idx);geo.computeVertexNormals();
    const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide});
    stage.add(new T.Mesh(geo,mat));
  }
  function place(u,lane){
    const q=road(u,lane),g=new T.Group();g.position.set(q.x,0,q.z);
    g.rotation.y=Math.atan2(q.dx,q.dz);stage.add(g);return g;
  }
  block(stage,o.ground,0,-.03,0,84,.072,60);
  band(-3.46,3.46,.046,0x9a512e);
  band(-3.21,3.21,.068,0xffdc86);
  band(-3,3,.092,0xd08948);
  band(-2.81,2.81,.103,o.surface);
  for(const u of [.25,.75]){
    for(const side of [-1,1]){
      const edge=side*2.73;
      band(edge-.12,edge+.12,.123,0xffd936,u-.06,u+.06);
      for(let j=-2;j<=2;j++){
        const g=place(u+j*.024,edge);
        block(g,0xffdf42,0,.148,0,.45,.047,.45).rotation.y=.785;
      }
    }
  }
  for(let i=0;i<36;i++){
    const g=place((i+.48)/36,0);
    for(const d of [-1,1])block(g,cream,d*.212,.13,0,.156,.046,.74).rotation.y=-d*.77;
    for(const d of [-1,1])if(i%2)block(g,o.trim,d*3.11,.095,0,.155,.04,1);
  }
  for(const gate of o.gates){
    const g=place(gate.u,gate.lane);
    if(gate.type==='ramp'){
      block(g,0x167cb0,0,.334,-.4,2.38,.34,1.91).rotation.x=-.23;
      for(let j=0;j<3;j++)block(g,0x9ef9fb,0,.412+j*.112,-.89+.43*j,2.27,.12,.14);
    }else if(gate.type==='bale'){
      for(const d of [-1,1]){
        block(g,0xffcd46,d*.52,.419,0,.996,.61,.89);
        for(let i=0;i<2;i++)block(g,wood,d*(.24+.55*i),.438,0,.117,.66,.96);
      }
    }else{
      band(-4.03,-2.5,.132,0x9a52bc,gate.u,gate.u+.07);
      block(g,0x9334b3,0,.16,0,2.41,.08,1.4);
      for(const d of [-1,1]){
        block(g,0x5a2377,d*1.17,.82,0,.125,1.52,.125);
        oval(g,0xffd341,d*1.17,1.66,0,.24,.24,.24);
        block(g,0xffe9ff,d*.31,.23,0,.2,.08,1.04).rotation.y=-d*.74;
      }
    }
  }
  for(let j=0;j<12;j++)for(let i=0;i<2;i++)block(stage,(i+j)%2?0x292133:0xffedc8,.25-i*.5,.16,5.25+j*.5,.5,.08,.5);
  for(const v of [4.37,11.62]){
    block(stage,wood,0,1.25,v,.145,2.48,.145);
    block(stage,0xf84238,-.55,2.36,v,1.24,.68,.1);
    oval(stage,0xffce43,0,2.76,v,.19,.19,.19);
  }
  // Keep the foreground open for the four finishing carts.
  if(o.track===2){
    for(let i=-4;i<=4;i++){
      const x=i*1.61,z=-1.5+Math.cos(i*3)*.54,h=1.45+.5*Math.cos(i*2);
      block(stage,wood,x,.53,z,.29,1.06,.29);
      for(let k=0;k<3;k++){
        const tree=new T.Mesh(new T.ConeGeometry(1.12-k*.22,h,8),api.mat([0x104737,0x188060,0x65ae63][k]));
        tree.position.set(x,.9+k*.57,z);stage.add(tree);
      }
    }
  }else if(o.track===3){
    for(const side of [-1,1]){
      const x=side*4.4;
      oval(stage,wood,x,.38,-1,2.14,.55,.82);
      block(stage,wood,x,1.92,-1,.12,3.46,.12);
      for(let i=0;i<2;i++){
        const sail=new T.Shape();sail.moveTo(0,0);sail.lineTo(i?1.66:-1.66,0);sail.lineTo(0,i?2.21:2.72);
        const cloth=new T.Mesh(new T.ShapeGeometry(sail),new T.MeshBasicMaterial({color:i?cream:0xe85b37,side:T.DoubleSide}));
        cloth.position.set(x+(i?.12:-.12),.91,-1);cloth.rotation.x=-.48;stage.add(cloth);
      }
    }
  }else if(o.track===4){
    for(let i=-3;i<=3;i++){
      const x=i*1.96,z=-1.22,h=2.1+.82*Math.sin(i*2);
      for(let j=0;j<4;j++)block(stage,[0x783641,0xc76045,0xf09350,0xffbe76][j],x,h*(j+.5)/4,z,2.04-j*.21,h/4,2.1-j*.21);
    }
  }else if(o.track===5){
    for(let i=-3;i<=3;i++){
      const x=i*2,z=-1.34,h=2.45+.65*Math.cos(i*1.75);
      block(stage,0x392036,x,h/2,z,.13,h,.13);
      oval(stage,0xff862d,x,h,z,.64,.88,.64);
      oval(stage,0xffdf82,x,h,z,.68,.56,.68);
      for(const d of [-1,1])block(stage,wood,x,h+d*.79,z,.75,.16,.75);
    }
  }else for(let j=0;j<12;j++){
    const x=(j%6-2.5)*2.37,z=j<6?-1.49:1.14;
    if(j>=6&&Math.abs(x)<5.86)continue;
    const h=1.83+((j*11)%5)*.26;
    block(stage,stone,x,h*.5,z,2.21,h,2.14);
    block(stage,cream,x,h,z,2.31,.29,2.25);
    block(stage,wood,x,.6,z+1.09,.73,1.3,.08);
    if(j%3===0)oval(stage,teal,x,h+.12,z,1,1.21,1);
    else for(const d of [-1,1])block(stage,0xc8713e,x+d*.86,h+.32,z,.32,.43,2.17);
    if(j<6)for(let k=0;k<5;k++)block(stage,k%2?cream:dye[j%4],x+(k-2)*.419,1.49,z+1.31,.42,.085,.74).rotation.x=.29;
  }
  for(let i=0;i<50;i++){
    const g=place(i/50,4.86);
    block(g,i%4?0xc7874d:stone,0,.378,0,1.33,.75,1.84);
    if(i%3===0)continue;
    for(const d of [-1,1]){
      oval(g,dye[(i+(d>0?1:0))%4],0,1.045,.39*d,.25,.34,.25);
      oval(g,0xd5975d,0,1.43,.39*d,.222,.23,.22);
      oval(g,cream,0,1.59,.39*d,.231,.114,.24);
    }
  }
  for(const d of [-1,1])for(const k of [-1,1]){
    const x=d*15.8,z=k*9.6;
    block(stage,wood,x,1.46,z,.38,3,.38);
    for(let n=0;n<7;n++){
      const a=n*6.28/7;
      const frond=oval(stage,n%2?0x568e4c:0x267556,x+.92*Math.sin(a),3,z+.92*Math.cos(a),.46,.21,1.16);
      frond.rotation.order='YXZ';frond.rotation.y=a;frond.rotation.x=.35;
    }
  }
  // A gold pennant tracks the previous best along the outer rail. It never
  // collides with anybody and only appears with a complete set of splits.
  if(o.pace){
    const ghost=o.standard=new T.Group();api.add(ghost);
    ghost.scale.setScalar(1.4);
    oval(ghost,0xffcb18,0,.06,0,.51,.08,.51);
    block(ghost,wood,0,.76,0,.076,1.34,.076);
    block(ghost,0xffcf36,.39,1.29,0,.91,.56,.085);
    block(ghost,0xffed9b,.4,1.3,0,.28,.28,.12).rotation.z=.785;
    oval(ghost,0xffd350,0,1.57,0,.13,.13,.13);
  }
  o.podium=[];
  for(const x of [-.99,.99,-2.97,2.97]){
    const g=new T.Group();o.podium.push(g);api.add(g);g.position.set(x,0,1.84);g.visible=false;
    block(g,wood,0,.29,0,1.93,.51,3.26);
    g.userData.trim=block(g,cream,0,.58,0,1.94,.14,3.29);
    g.userData.ribbon=block(g,teal,0,.26,1.65,.83,.46,.08);
    const wreath=g.userData.laurel=new T.Group();g.add(wreath);wreath.visible=false;
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const a=.28+i*.385;
      oval(wreath,0xffdf37,side*.84*Math.sin(a),2.2-.69*Math.cos(a),-.74,.12,.24,.12).rotation.z=side*(a-1.7);
    }
  }
  o.fans=[];
  for(let j=0;j<18;j++){
    const u=(j+.51)/18,r=road(u,5.65);
    const flag=new T.Group();flag.position.set(r.x,.19,r.z);api.add(flag);
    block(flag,wood,0,.83,0,.063,1.79,.063);
    block(flag,dye[j%4],.4,1.52,0,.81,.66,.078);
    block(flag,cream,.33,1.53,0,.27,.29,.102).rotation.z=.785;
    oval(flag,cream,0,1.98,0,.091,.091,.091);
    o.fans.push({u,flag});
  }
  // A stepped fountain with three jets behind the line. Leave the podium free.
  if(o.track===1)for(const sign of [-1,1]){
    const x=sign*9.08;
    for(const [r,h,c] of [[1.55,.22,wood],[1.42,.41,stone],[1.26,.44,teal],[.39,.8,cream],[.67,1,0x34b5b8]]){
      const basin=new T.Mesh(new T.CylinderGeometry(r,r,h,16),api.mat(c));stage.add(basin);basin.position.set(x,h/2,0);
    }
    for(let j=-1;j<=1;j++)oval(stage,0xa8f5eb,x+j*.26,1.14,0,.08,j?.34:.61,.08).rotation.z=-j*.42;
  }
  // Break up the terrain outside the track with low, batched details.
  for(let i=0;i<80;i++){
    const q=road((i+.3)/80,6.6+((i*47)%13)*.35);
    if(o.track===3){
      oval(stage,i%3?0x64bab9:0xace2d9,q.x,.04,q.z,.36+i%4*.23,.018,.055);
    }else if(o.track===5){
      block(stage,i%3?0x985988:0xffce60,q.x,.035,q.z,.16,.024,.16).rotation.y=.785;
    }else{
      oval(stage,i%2?o.trim:cream,q.x,.04,q.z,.07+i%3*.04,.055,.09);
    }
  }
  if(o.track===3)for(let i=0;i<16;i++){
    const q=road((i+.24)/16,-5.14);
    oval(stage,0x8cdbd4,q.x,.041,q.z,.41,.022,.06);
  }
  for(let i=0;i<140;i++){
    const r=road(i/140,i%2?2.63:-2.63);
    oval(stage,i%4<2?0xd68e51:0xf4c47f,r.x,.114,r.z,.088,.015,.067);
  }
  api.scenery(stage);
}


// Read the landing circles, then run together or split the sky between players.
function starfall(save){
  if(!save.arcade?.starfall?.found){LEVEL.startMessage='Find all three game doors to open Starfall.';return;}
  const rank=chosenStage(save,'starfall');
  const patterns=[
    [2,1,3,4,2,0,1,4,3,0,2,4],[2,0,2,4,2,1,3,1,0,3,4,2],
    [1,3,4,2,1,0,3,2,0,1,3,4],[3,2,0,1,3,4,1,2,4,3,1,0],
    [2,0,3,4,2,1,4,2,0,1,3,2]
  ][rank-1];
  const offsets=[[0,0,0,0,0],[0,-1.7,0,-1.7,0],[-2.4,1.1,2.1,1.1,-2.4],
    [1.55,-2.1,1.5,-2.1,1.55],[-2.3,2.2,-1.5,2.2,-2.3]][rank-1];
  const o={rank,courses:['First light','Little dipper','High arc','Lightning','Northern crown'],
    drops:[],caught:0,streak:0,best:0,round:0,finished:false,rest:1.2,airs:0,assists:0,misses:0};
  const lanes=[-6,-3,0,3,6],gold=0xffcc39,blue=0x397893;
  Object.assign(LEVEL,{
    id:'bonus-starfall',title:'Starfall',world:'Secret arcade',excursion:'secret',key:'starfall',outing:o,
    time:'night',bounds:{minX:-9,maxX:9,minZ:-5,maxZ:6},spawn:[0,2],terrain:()=>0,
    groundColor:(x,z)=>Math.abs(x%3)<.12?0x477ca0:0x263457,
    rim:false,life:false,horizon:false,approach:false,artDirection:{checkpointSigns:false},
    startMessage:'Catch gold stars. Jump for an early catch! Blue shows the next ring.',
    music:{bpm:124,notes:[60,67,72,76,74,72,67,64,62,69,74,77,76,74,69,67],bass:[36,43,40,43,38,45,41,43]},
    tasks:[{id:'sky',label:'Catch falling stars',total:12,icon:'⭐'}],
    playHint(){return 'Streak '+o.streak+' · Jump catches '+o.airs+(o.assists?' · Team passes '+o.assists:' · Blue is next');},
    introStory:null,ending:{message:'You filled the night sky!'},finale:{},isComplete:()=>o.finished&&o.rest<=0,
    objective(){return null;},
    build(api){
      const T=api.THREE;
      function put(shape,c,x,y,z){
        const m=new T.Mesh(shape,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);api.add(m);return m;
      }
      for(let i=0;i<12;i++)o.drops.push(put(new T.OctahedronGeometry(.33),blue,i*1.2-6.6,2.9+Math.cos(i*.57)*.52,-4.4));
      for(let i=0;i<5;i++){
        const x=lanes[i],ring=put(new T.TorusGeometry(1.32,.095,6,32),blue,x,.09,0);
        ring.rotation.x=Math.PI/2;
        const star=new T.Shape();
        for(let j=0;j<10;j++){
          const a=Math.PI*j/5,r=j%2?.37:.8;
          star[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
        }
        star.closePath();
        const token=put(new T.ExtrudeGeometry(star,{depth:.15,bevelEnabled:false}),gold,x,6,0);
        token.visible=false;
        const z=offsets[i];token.position.z=ring.position.z=z;
        (o.lanes??=[]).push({ring,token,x,z});
        const plinth=put(new T.CylinderGeometry(1.46,1.52,.095,32),0x3c5883,x,.027,z);
        const moon=put(new T.TorusGeometry(1.5,.043,6,32),0x7e96bf,x,.11,z);
        moon.rotation.x=-Math.PI/2;
        plinth.receiveShadow=true;
      }
      for(let i=0;i<11;i++){
        const a=o.drops[i].position,b=o.drops[i+1].position;
        const link=put(new T.BoxGeometry(Math.hypot(b.x-a.x,b.y-a.y),.055,.06),blue,(a.x+b.x)/2,(a.y+b.y)/2,-4.43);
        link.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);o.drops[i+1].thread=link;
      }
      for(let i=0;i<20;i++){
        const x=(i%2===0?1:-1)*(10.5+1.1*Math.sin(i)),z=5-Math.floor(i/2)*1.55;
        const y=.45+Math.cos(i*1.1)*.31;
        put(new T.CylinderGeometry(.23,.41,y,6),0x50649e,x,y/2,z);
        put(new T.OctahedronGeometry(.2),0xbdeff5,x,y+.16,z);
      }
      api.camZone({minX:-10,maxX:10,minZ:-6,maxZ:7,height:10,back:17,focus:[0,1,0],pull:1});
    },
    update(api,dt){
      o.rest-=dt;if(o.finished||o.rest>0)return;
      if(!o.active){
        const lane=patterns[o.round++%patterns.length];
        o.active=o.lanes[lane];o.active.token.visible=true;
        o.active.ring.material.color.setHex(gold);
        o.next=o.caught<11?o.lanes[patterns[o.round%patterns.length]]:null;
        if(o.next)o.next.ring.material.color.setHex(0x72eafa);
        const prev=o.prev||o.active;
        const travel=Math.hypot(prev.x-o.active.x,prev.z-o.active.z);
        o.duration=rank===1?2.9-.075*o.caught:Math.max(.98+travel*.085,2.32-.125*rank-.045*o.caught);
        o.duration+=Math.min(o.misses,2)*.34;o.left=o.duration;
      }
      const {token,ring,x,z}=o.active;
      o.left-=dt;token.position.y=.9+5.2*Math.max(0,o.left/o.duration);
      token.rotation.z=SQ.state.gentleMotion?0:o.left*.9;
      const players=api.activePlayers();
      const near=p=>!p.carriedBy&&Math.hypot(p.pos.x-x,p.pos.z-z)<1.65;
      const leap=players.find(p=>near(p)&&!p.onGround&&p.pos.y>.48&&Math.abs(p.pos.y+1.25-token.position.y)<1.04);
      if(o.left>0&&!leap)return;
      const caught=leap||players.find(near);
      if(caught){
        const dot=o.drops[o.caught++];
        dot.material.color.setHex(leap?0xffed99:gold);
        if(dot.thread)dot.thread.material.color.setHex(gold);
        o.misses=0;o.best=Math.max(o.best,++o.streak);
        if(leap){o.airs++;api.bell(4,.08);}
        if(o.receiver===caught.slot&&o.passer!==caught.slot){
          o.assists++;api.toast('Team pass!',750);api.bell(5,.12);
        }
        // A waiting sibling earns a pass by catching the very next star.
        o.receiver=o.next?players.find(p=>p!==caught&&Math.hypot(p.pos.x-o.next.x,p.pos.z-o.next.z)<1.65)?.slot:null;
        o.passer=caught.slot;
        api.bell((o.caught-1)%7);api.task('sky');api.puff(x,leap?leap.pos.y+1:1,z,gold,10);
      }else{o.streak=0;o.misses++;o.receiver=null;api.toast('Missed! Your stars are safe.',950);}
      if(o.next)o.next.ring.material.color.setHex(blue);
      o.prev=o.active;
      ring.material.color.setHex(blue);token.visible=false;o.active=null;
      o.finished=o.caught===12;o.rest=o.finished?1.3:.24;
    }
  });
}
// The five gardens share one harvest. A seed planted in a round bed needs
// water from a well. Adjacent blooms splash their neighbors.
function seedburst(save){
  if(!save.arcade?.locust?.found){LEVEL.startMessage=SQ.arcade.hint('locust');return;}
  const n=chosenStage(save,'seedburst'),count=3+n;
  const chapters=['Twin rows','Five petals','Terraces','Forked creek','Orchard ring'];
  const o={rank:n,chapters,relays:0,showers:0,assists:0,channels:[],beds:[],water:[0,0,0,0],clock:0,finished:false,blooms:0,best:0,chain:0,last:-100,wells:[]};
  // An open channel sends a drink in either direction. Plant both ends first.
  const [points,links,springs]=[
    [[[-5,3],[-5,-3],[5,3],[5,-3]],[[0,1],[2,3]],[[0,0]]],
    [[[0,-5],[-6,-2],[-4,3],[4,3],[6,-2]],[[2,1],[1,0],[0,4],[4,3]],[[0,0]]],
    [[[-7,-4],[0,-4],[7,-4],[-7,4],[0,4],[7,4]],[[0,1],[1,2],[3,4],[4,5]],[[-4,0],[4,0]]],
    [[[0,-5],[-4,-2],[4,-2],[-8,1],[-4,4],[4,4],[8,1]],[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]],[[0,2]]],
    [[[-5,3],[0,4],[5,3],[8,0],[5,-3],[0,-5],[-5,-3],[-8,0]],Array.from({length:8},(_,i)=>[i,(i+1)%8]),[[0,0]]]
  ][n-1];
  const nearest=p=>o.beds.find(b=>Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.6);
  const well=p=>o.wells.find(b=>Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.85);
  function bloom(api,b){
    if(b.done)return;
    b.done=true;b.bud.visible=false;b.flower.visible=true;b.pop=.5;
    o.chain=o.clock-o.last<7?o.chain+1:1;o.last=o.clock;o.best=Math.max(o.best,o.chain);
    o.blooms++;api.task('grow');api.bell(Math.min(6,o.blooms-1));api.puff(b.x,1.22,b.z,b.tint,16);
    for(const pipe of o.channels){
      const next=pipe.a===b?pipe.b:pipe.b===b?pipe.a:null;
      if(!next||next.done||!next.seed)continue;
      pipe.flow=1.3;pipe.reverse=pipe.b===b;o.relays++;
      // Renew the rest of this irrigation run while the team is tending it.
      // A restored plant never restores an already-spent drink.
      for(const edge of o.channels){
        const neighbor=edge.a===next?edge.b:edge.b===next?edge.a:null;
        if(neighbor?.seed&&!neighbor.done)neighbor.left=Math.max(8,neighbor.left);
      }
      next.left=24-2*n;
      api.puff(next.x,.6,next.z,0x74faff,6);
      if(++next.drinks>=next.need)bloom(api,next);
    }
    if(o.blooms===count)o.finished=true;
  }
  function action(api,p){
    if(well(p)){
      o.water[p.slot]=n<=2?3:2;
      // A rain barrel is earned by linked flowers, so either player can
      // release it at either well. It protects sprouts without replanting.
      if(o.showers<Math.floor(o.relays/2)){
        o.showers++;
        for(const b of o.beds)if(b.seed&&!b.done){
          b.left=24-2*n;api.puff(b.x,.74,b.z,0x86f8ff,6);
        }
        api.toast('Rain! All sprouts refreshed.',1300);api.bell(3);
      }
      api.sfx('pickup');api.puff(p.pos.x,1,p.pos.z,0x56ddec,8);return;
    }
    const b=nearest(p);
    if(!b||b.done){api.toast('Stand on an empty soil circle to plant.',1500);return;}
    if(!b.seed){b.plantedBy=p.slot;b.seed=true;b.bud.visible=true;b.left=24-2*n;api.sfx('build');return;}
    if(!o.water[p.slot]){api.toast('Fill your watering can at a blue well.',1700);return;}
    if(b.plantedBy!==p.slot&&b.drinks===0){
      o.assists++;api.toast('Team watering! Free splash',1300);
    }else o.water[p.slot]--;
    b.drinks++;b.left=24-2*n;
    api.puff(b.x,.8,b.z,0x77e4ff,8);
    if(b.drinks>=b.need)bloom(api,b);else api.bell(1);
  }
  Object.assign(LEVEL,{
    id:'bonus-seedburst',title:'Seedburst',world:'Secret arcade',key:'seedburst',excursion:'secret',outing:o,
    bounds:{minX:-11,maxX:11,minZ:-8,maxZ:9},spawn:[0,7],terrain:()=>0,groundColor:(x,z)=>Math.abs(x)<1.5||Math.abs(z)<1.5?0xe4c684:0x75aa5e,
    time:'day',life:false,rim:false,horizon:false,approach:false,artDirection:{checkpointSigns:false},introStory:null,finale:{},
    tasks:[{id:'grow',label:'Plant and water each garden bed',total:count}],isComplete:()=>o.finished,
    startMessage:'Plant both ends of a ditch. Water one to splash the next!',
    ending:{message:'You grew a garden together!'},objective(){
      const p=SQ.state.players.find(p=>p.joined);
      if(!p||o.finished)return null;
      const dist=b=>Math.hypot(p.pos.x-b.x,p.pos.z-b.z);
      const growing=o.beds.filter(b=>b.seed&&!b.done).sort((a,b)=>a.left-b.left||dist(a)-dist(b));
      const partner=growing.length===1&&growing[0].left>9&&growing[0].drinks===0&&
        o.channels.map(c=>c.a===growing[0]?c.b:c.b===growing[0]?c.a:null).find(b=>b&&!b.seed);
      const target=partner||(growing.length?(o.water[p.slot]?growing[0]:o.wells.slice().sort((a,b)=>dist(a)-dist(b))[0]):
        o.beds.filter(b=>!b.done).sort((a,b)=>dist(a)-dist(b))[0]);
      return target?[target.x,1,target.z]:null;
    },
    boardHUD(){
      const hint=o.driest<6?'Water orange sprout · '+Math.ceil(o.driest)+'s':
        o.showers<Math.floor(o.relays/2)?'Rain ready · Fill up to refresh sprouts':
        o.chain>1&&o.clock-o.last<7?'Burst ×'+o.chain+' · '+o.relays+' splashes':'Plant both ends before watering';
      return '<b>'+chapters[n-1]+' · '+o.blooms+'/'+count+' flowers</b><br>'+
        SQ.api.players().map(p=>'P'+(p.slot+1)+' 💧'+o.water[p.slot]).join(' · ')+'<br>'+hint;
    },
    build(api){
      const {T,oval,block,ring}=gardenKit(api);
      api.camZone({minX:-12,maxX:12,minZ:-9,maxZ:10,height:14,back:11,focus:[0,.6,1],pull:.82});
      const frame=new T.Group();api.add(frame);
      for(const side of [-1,1]){
        for(let j=-7;j<=8;j+=3)block(frame,0x975839,side*10.7,.54,j,.29,1.1,.29);
        for(const y of [.33,.83])block(frame,0xe9b16d,side*10.7,y,.5,.18,.2,15);
      }
      for(const [x,z] of springs){
        const g=new T.Group();g.position.set(x,0,z);api.add(g);o.wells.push({x,z});
        oval(g,0x336583,0,.14,0,1.27,.21,1.27);oval(g,0x58deff,0,.28,0,1.12,.17,1.12);ring(g,1.35,0xb1fcff,.12);
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5;
          block(g,j%2?0x658697:0xaac1cd,Math.sin(a)*1.28,.2,Math.cos(a)*1.28,.79,.42,.34).rotation.y=a;
        }
        oval(g,0x52d6ff,0,.79,0,.16,.61,.16);
        oval(g,0xc3faff,0,1.28,0,.38,.19,.38);
        api.interact({x,z,y:0,r:1.8,label:'Fill watering can',use:p=>action(api,p)});
      }
      points.slice(0,count).forEach(([x,z],i)=>{
        const g=new T.Group();g.position.set(x,0,z);api.add(g);
        const tint=[0xffd244,0xff7194,0xff8b44,0xdfb1ff][i%4];
        const bed={x,z,tint,need:n>=3&&i%2===0?2:1,drinks:0,seed:false,done:false};
        o.beds.push(bed);oval(g,0x784831,0,.04,0,1.38,.18,1.38);
        bed.rim=ring(g,1.35,0xffcf8b,.2);
        for(const d of [-.52,0,.52])oval(g,0x512c21,0,.2,d,1-Math.abs(d)*.4,.055,.097);
        bed.drops=Array.from({length:bed.need},(_,j)=>oval(g,0x45e6ff,(j-(bed.need-1)/2)*.48,.45,1,.17,.24,.17));
        const bud=bed.bud=new T.Group(),f=bed.flower=new T.Group();g.add(bud,f);bud.visible=f.visible=false;
        block(bud,0x457e29,0,.52,0,.12,.88,.12);
        for(const k of [-1,1])oval(bud,0x9dd340,.24*k,.79,0,.42,.13,.19).rotation.z=k*.48;
        block(f,0x367440,0,.84,0,.17,1.68,.17);
        const petals=5+(i+n)%4;
        for(let j=0;j<petals;j++){
          const a=2*Math.PI*j/petals;
          oval(f,tint,.61*Math.cos(a),1.6+.42*Math.sin(a),-.42*Math.sin(a),.43,.34,.33);
        }
        for(const d of [-1,1])oval(f,0x67b841,d*.36,.69,0,.53,.17,.24).rotation.z=d*.48;
        oval(f,0x814122,0,1.7,.16,.38,.35,.25);
        api.interact({x,z,y:0,r:1.55,available:()=>!bed.done,label:()=>!bed.seed?'Plant a seed':'Water · '+bed.drinks+'/'+bed.need,use:p=>action(api,p)});
      });
      for(const [i,j] of links){
        const a=o.beds[i],b=o.beds[j],d=Math.hypot(a.x-b.x,a.z-b.z)-2.25;
        const g=new T.Group();frame.add(g);g.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);
        g.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
        block(g,0xab7140,0,.035,0,.77,.08,d);
        const stream=block(g,0x46eaff,0,.1,0,.47,.05,d);
        const wave=oval(g,0xf5ffff,0,.22,0,.36,.22,.54);wave.visible=false;
        stream.visible=false;o.channels.push({a,b,stream,flow:0,wave,d});
      }
      for(let i=-9;i<=9;i+=3)api.tree(i,-7.8,.7);
    },
    update(api,dt){
      o.clock+=dt;
      for(const pipe of o.channels){
        pipe.flow=Math.max(0,pipe.flow-dt);
        pipe.stream.visible=pipe.flow>0||pipe.a.seed&&pipe.b.seed;
        pipe.wave.visible=pipe.flow>0&&!SQ.state.gentleMotion;
        if(pipe.wave.visible)pipe.wave.position.z=(pipe.reverse?-1:1)*pipe.d*(pipe.flow/1.3-.5);
      }
      o.driest=Infinity;
      for(const b of o.beds){
        for(let j=0;j<b.drops.length;j++)b.drops[j].visible=b.seed&&j>=b.drinks;
        b.rim.material.color.setHex(b.done?0x84fb62:!b.seed?0xffcf8b:b.left<6&&n>1?0xff511f:0x49eaff);
        if(b.done){b.pop=Math.max(0,b.pop-dt);b.flower.scale.setScalar(1+(SQ.state.gentleMotion?0:.3*Math.sin(b.pop*6.28)));continue;}
        if(!b.seed)continue;
        if(n>1){b.left-=dt;o.driest=Math.min(o.driest,b.left);}
        b.bud.scale.y=b.left<5?.54:1+.42*b.drinks;
        if(b.left<=0){b.seed=b.bud.visible=false;b.drinks=0;api.toast('Dry soil! Plant again. Your flowers are safe.',1900);}
      }
    }
  });
}

function bibleBowling(save){
  if(!SQ.canVisit('1-1',save)){LEVEL.startMessage='Finish In the Beginning to open Bible Bowling.';return;}
  const rank=chosenStage(save,'bowling');
  const courses=['Split Orchard','River Bend','Mill Gate','Quarry Jump','Crown Alley'];
  const hints=['Try each cluster','The river pulls right','Time the opening','Use the two ramps','Watch both gates'];
  const o={courses,misses:0,rails:[],pins:[],turn:0,aim:0,angle:0,rolls:0,down:0,finished:false,time:0,speed:0,delay:0};
  const names=['Haman','Goliath','Herod','Ahab','Jezebel','Pharaoh','Balak','Doeg','Abimelech','Athaliah'];
  const clamp=(v,d)=>Math.max(-d,Math.min(d,v));
  const team=()=>SQ.api.players().filter(SQ.outing.present);
  // Use the same path for the guide dots and the live ball. Step by distance
  // so a slow display cannot skip a narrow gate. A pin can still deflect a shot.
  const speed=13+rank;
  const opening=(rail,t)=>rail.center+rail.amplitude*Math.sin(rail.rate*t+rail.phase);
  const assisted=()=>o.misses>=2;
  function launch(){
    return {x:o.aim,y:.89,z:7,dx:o.angle,air:0,blocked:false};
  }
  function advance(b,d,t){
    const old=b.z;
    b.z-=d;
    const flow=rank===2&&!assisted()?Math.max(0,Math.min(4.3,old)-Math.max(-.8,old-d)):0;
    b.x+=d*b.dx+flow*.055*(Math.max(0,-.8-old+d)+flow*.5);
    b.dx+=flow*.055;
    if(Math.abs(b.x)>4.76){b.x=clamp(b.x,4.76);b.dx*=-.8;}
    if(rank===4&&old>3.75&&b.z<=3.75&&Math.abs(Math.abs(b.x-b.dx*(3.75-b.z))-2.85)<1.48)b.air=1;
    if(b.air)b.y=.89+2.45*Math.sin(Math.PI*Math.min(1,(3.75-b.z)/5.45));
    for(const rail of o.rails){
      if(old>rail.z&&b.z<=rail.z&&!assisted()&&b.y<1.84){
        const gap=opening(rail,t-(rail.z-b.z)/speed);
        if(rank===4||Math.abs(b.x-gap)>rail.half){
          const before=b.dx;
          b.dx=clamp(before*.28+(Math.sign(gap-b.x)||1)*.63,.8);
          b.x+=(b.dx-before)*(rail.z-b.z);b.blocked=true;
        }
      }
    }
  }
  function roll(){
    if(o.speed||o.delay||o.finished)return;
    o.rolls++;o.speed=speed;o.path=launch();o.hit=0;SQ.api.sfx('build');
  }
  function texture(T,c){
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
  }
  function embroidery(T,word,ball=false){
    if(/jsdom/.test(navigator.userAgent||''))return;
    const c=document.createElement('canvas');c.width=512;c.height=144;
    const ctx=c.getContext('2d');
    ctx.fillStyle=ball?'#103a32':'#301d2a';ctx.fillRect(0,0,512,144);
    ctx.strokeStyle='#f6cd70';ctx.lineWidth=9;ctx.strokeRect(5,5,502,134);
    ctx.fillStyle='#fff5cb';ctx.font='bold 108px Georgia';ctx.textAlign='center';ctx.fillText(word,256,107,478);
    const geometry=new T.PlaneGeometry(ball?1.24:1.06,ball?.42:.33,24,4);
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i);
      pos.setZ(i,ball?Math.sqrt(.815**2-x*x-y*y)-.815:-.65*x*x);
    }
    return new T.Mesh(geometry,new T.MeshBasicMaterial({map:texture(T,c)}));
  }
  function scales(T){
    if(/jsdom/.test(navigator.userAgent||''))return;
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const ctx=c.getContext('2d');ctx.fillStyle='#0b2d27';ctx.fillRect(0,0,1024,512);
    for(let row=-1;row<16;row++)for(let col=-1;col<=16;col++){
      const x=64*col+32*(row&1),y=row*32;
      const stripe=Math.abs(((col*2+(row&1)+32)%8)-4)+Math.abs((row+8)%8-4);
      const g=ctx.createLinearGradient(x,y,x,y+42);
      g.addColorStop(0,stripe<=2?'#154636':stripe===3?'#ffda75':'#54ba7d');
      g.addColorStop(1,stripe<=2?'#041d22':stripe===3?'#a5792b':'#0a5745');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-32,y);ctx.quadraticCurveTo(x-30,y+27,x,y+42);
      ctx.quadraticCurveTo(x+30,y+27,x+32,y);ctx.closePath();ctx.fill();
    }
    return texture(T,c);
  }
  Object.assign(LEVEL,{
    id:'outing-bowling',key:'bowling',world:'Campsite arcade',title:'Bible Bowling',excursion:'game',outing:o,life:false,rim:false,horizon:false,approach:false,
    terrain:()=>0,groundColor:()=>0x163542,spawn:[0,7],bounds:{minX:-10,maxX:10,minZ:-11,maxZ:10},
    tasks:[{id:'pins',label:'Clear the ten wooden pins',total:10}],isComplete:()=>o.finished,finale:{},introStory:null,objective:()=>null,
    startMessage:courses[rank-1]+' · '+hints[rank-1]+'. The figures are painted wooden pins.',
    ending:{message:'All ten pins down! One team, one score.'},
    boardHelp:'Move sideways to line up. Up and down angle the shot. Jump or Use to roll. Take turns until all ten fall.',
    boardHUD:()=>'<b>'+courses[rank-1]+' · '+rank+'/5 · '+o.down+'/10</b> · Rolls '+o.rolls+
      '<br>P'+((team()[o.turn%team().length]?.slot??0)+1)+' · ← → Aim · ↑ ↓ Angle · Jump to roll<br>'+
      (assisted()?'Clear lane · Follow the dots':hints[rank-1]),
    boardMove(p,input,dt){
      p.mesh.visible=p.shadow.visible=p.targetRing.visible=p.destRing.visible=false;
      if(p!==team()[o.turn%team().length]||o.speed||o.delay)return;
      o.aim=clamp(o.aim+input.mx*dt*5,4.65);o.angle=clamp(o.angle-input.mz*dt*.34,.38);
      if(input.jumpP||input.act)roll();
    },
    overheadView(s){
      const c=s.camera,dist=Math.max(10,7.9/c.aspect)/Math.tan(c.fov*Math.PI/360);
      s.camTarget??=new THREE.Vector3();s.camTarget.set(0,0,-.6);
      c.position.set(0,dist*.8,dist*.62);c.lookAt(0,0,-.6);c.updateMatrixWorld();return 0;
    },
    build(api){
      const T=api.THREE;
      const mesh=(geo,color,x,y,z,root)=>{const m=new T.Mesh(geo,api.mat(color));m.position.set(x,y,z);if(root)root.add(m);else api.add(m);return m;};
      const box=(x,y,z,w,h,d,c,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
      for(let i=-6;i<=6;i++)box(i*.85,.04,0,.84,.08,21,i%2?0xd69352:0xe2ad69);
      for(let side of [-1,1]){
        box(5.78*side,.33,0,.45,.62,21,0x653752);
        for(let j=-9;j<=9;j+=2)box(5.78*side,.67,j,.32,.06,.62,0xffc45c);
      }
      box(0,.095,5.4,11,.02,.1,0x994332);
      // Only rails outside the opening can turn the ball. Ivory caps mark
      // the edges. Pieces shrink into the side boards as their gap moves.
      function gate(z,half,amplitude,rate,phase){
        const parts=[-1,1].map(sign=>({
          beam:box(0,.45,z,1,.7,.32,0x994332),
          end:box(0,.48,z,.18,.8,.36,0xffe9ac),sign
        }));
        o.rails.push({z,half,center:0,amplitude,rate,phase,parts});
      }
      if(rank===2){
        for(let i=0;i<5;i++){
          const z=3.95-i*1.06;
          box(0,.1,z,10.9,.03,1,i%2?0x27889c:0x309cac);
          for(const x of [-4,-1.5,1,3.5])for(const side of [-1,1])
            box(x,.128,z+side*.135,.55,.025,.09,0xc3f2e4).rotation.y=side*.53;
        }
      }
      if(rank===3)gate(1,1.64,3.15,1.55,.3);
      if(rank===4){
        gate(1,.34,0,0,0);
        for(const side of [-1,1]){
          box(side*2.85,.25,4.37,2.92,.22,1.33,0x267755).rotation.x=.22;
          for(const s of [-1,1])box(side*2.85+s*.25,.4,4.32,.74,.08,.16,0xffd272).rotation.y=-s*.6;
        }
      }
      if(rank===5){gate(3.45,1.62,2.65,1.28,0);gate(.18,1.42,2.7,1.6,1.6);}
      // Asymmetric racks break the guaranteed centre strike. Leave space
      // between the two flanks so a spare is still a useful team shot.
      const racks=[
        [[0,-2],[-2.5,-3.6],[2.5,-3.6],[-3.9,-5.5],[-1.35,-5.5],[1.35,-5.5],[3.9,-5.5],[-2.6,-7.9],[0,-7.9],[2.6,-7.9]],
        [[-3.7,-2],[-1.25,-2.6],[1.25,-3.2],[3.7,-3.8],[-2.6,-5],[0,-5.6],[2.6,-6.3],[-3.7,-7.5],[-1.25,-8],[1.25,-8.6]],
        [[0,-2],[-1.45,-3.9],[1.45,-3.9],[-3.9,-4.2],[3.9,-4.2],[-2.65,-6.1],[2.65,-6.1],[0,-6.25],[-1.35,-8.4],[1.35,-8.4]],
        [[-2.85,-2.3],[2.85,-2.3],[-4.2,-4.4],[-1.55,-4.4],[1.55,-4.4],[4.2,-4.4],[-2.85,-6.6],[2.85,-6.6],[0,-6.6],[0,-8.7]],
        [[-4,-2.5],[0,-2],[4,-2.5],[-2.3,-4.15],[2.3,-4.15],[-3.65,-6.3],[0,-5.8],[3.65,-6.3],[-1.65,-8],[1.65,-8]]
      ];
      // Use the chapter actors, with identifying costume details sized to a pin.
      const wardrobe=[
        [0x512451,0x942935],[0x514b44,0x4c4338,0x352d28],[0x823041,0xd49748,0x523427],
        [0x343b72,0xf1bc59,0x4b3022],[0x713578,0x30a995],[0x174d89,0xe9b73c],
        [0x963329,0xedb768,0x393331],[0x275a55,0x9b5735,0x613022],[0x6e342a,0x416567,0x382727],[0x643274,0xe7af46]
      ];
      for(let r=0;r<4;r++)for(let j=0;j<=r;j++){
        const idx=o.pins.length,[robe,wrap,beard]=wardrobe[idx];
        const root=api.storyPerson(robe,wrap,idx===1?1.45:1.32,{register:false,beard,skin:[0xd9a274,0xb9845f,0xc68f65][idx%3]});
        api.add(root);root.name=names[idx];const [x,z]=racks[rank-1][idx];root.position.set(x,.1,z);
        const {head,body}=root.userData.storyActor;
        head.rotation.x=-.58;
        if(idx===0||idx===1){
          mesh(new T.CylinderGeometry(.36,.38,.19,24),idx?0x9b7944:0x5b233c,0,.6,0,head);
          mesh(new T.CylinderGeometry(.384,.384,.048,24),0xf2bf58,0,.53,0,head);
        }else if(idx!==7){
          mesh(new T.CylinderGeometry(.38,.36,.1,24),0xe9b447,0,.5,0,head);
          for(let k=0;k<8;k++)mesh(new T.ConeGeometry(.084,.15,5),0xffcb60,.334*Math.sin(k*.7854),.605,.334*Math.cos(k*.7854),head);
        }
        const word=embroidery(T,names[idx]);
        if(word){word.position.set(0,.43,.5);word.rotation.x=-.47;body.add(word);}
        o.pins.push({root,name:names[idx],down:false,vx:0,vz:0,life:0});
      }
      o.ball=new T.Group();api.add(o.ball);
      o.core=mesh(new T.SphereGeometry(.8,48,32),0x136f56,0,0,0,o.ball);
      const pattern=scales(T);
      if(pattern)o.core.material=new T.MeshPhongMaterial({color:0xffffff,map:pattern,shininess:44,specular:0x82978f});
      const book=embroidery(T,'BIBLE',true);
      if(book){book.position.set(0,.576,.576);book.rotation.x=-Math.PI/4;o.core.add(book);}
      for(const [x,z] of [[-.14,0],[.14,0],[0,.21]]){
        const hole=mesh(new T.SphereGeometry(.085,16,10),0x08191a,x,.74,z,o.core);
        hole.position.normalize().multiplyScalar(.799);hole.lookAt(hole.position.clone().multiplyScalar(2));hole.scale.z=.12;
      }
      o.dots=Array.from({length:23},(_,j)=>mesh(new T.SphereGeometry(.087,7,5),0x407271,0,.14,0));
      o.guide=launch();
    },
    update(api,dt){
      o.time+=dt;
      const ball=o.ball.position;
      for(const rail of o.rails){
        const x=opening(rail,o.time);
        for(const {beam,end,sign} of rail.parts){
          const edge=rank===4?0:x+sign*(rail.half+.48);
          beam.visible=end.visible=!assisted();
          beam.position.x=(edge+sign*5.54)/2;beam.scale.x=5.54-sign*edge;
          end.position.x=edge;
        }
      }
      const aiming=!o.speed&&!o.delay;
      if(aiming){ball.set(o.aim,.89,7);o.core.rotation.x=0;}
      const guide=o.guide;
      if(aiming)Object.assign(guide,launch());
      for(let i=0;i<o.dots.length;i++){
        const dot=o.dots[i];dot.visible=aiming;
        if(!aiming)continue;
        const dist=(i+1)*.64;
        advance(guide,.64,o.time+dist/speed);
        dot.position.set(guide.x,guide.y-.7,guide.z);
        dot.material.color.setHex(guide.blocked?0xff7540:0x1b5755);
      }
      function hit(pin,vx,vz){
        if(pin.down)return;pin.down=true;pin.vx=vx;pin.vz=vz;pin.life=.58;o.down++;o.hit++;api.task('pins');api.bell(Math.min(6,o.hit-1));
      }
      if(o.speed){
        const path=o.path;
        const touched=path.blocked;
        advance(path,dt*o.speed,o.time);
        ball.set(path.x,path.y,path.z);o.core.rotation.x-=dt*o.speed/.8;
        if(!touched&&path.blocked)api.sfx('pop');
        for(const p of o.pins)if(!p.down&&ball.distanceToSquared(p.root.position)<2.56){
          hit(p,(p.root.position.x-ball.x)*4+path.dx*o.speed*.4,-6.4);
          path.dx+=(ball.x-p.root.position.x)*1.8/o.speed;
        }
        if(ball.z< -10){o.speed=0;o.delay=.82;ball.y=-4;if(o.hit===10)api.toast('Strike!',1500);}
      }
      for(const p of o.pins)if(p.life>0){
        p.life-=dt;p.root.position.x+=dt*p.vx;p.root.position.z+=dt*p.vz;
        p.root.rotation.x=Math.max(-1.5,p.root.rotation.x-5*dt);
        if(p.life<=0)p.root.visible=false;
        for(const q of o.pins)if(!q.down&&q.root.position.distanceToSquared(p.root.position)<1.78)hit(q,p.vx*.6+(q.root.position.x-p.root.position.x)*3,-5.9);
      }
      if(o.delay>0&&(o.delay=Math.max(0,o.delay-dt))===0){
        o.turn++;o.angle=o.aim=0;o.finished=o.down===10;
        o.misses=o.hit?0:o.misses+1;
        if(!o.finished)api.toast(o.hit?o.hit+' down! · '+(10-o.down)+' to go':assisted()?'Clear lane! Aim at a pin.':'Miss · Try the green dots',1300);
        api.refreshHUD();
      }
    }
  });
}

// Advancement belongs to the save file. Replays plateau at stage five.
function arcadeRank(save,id){
 const last=save.arcadeSteps?.[id];
 return Number.isInteger(last)?Math.min(5,Math.max(1,last+1)):1;
}
function chosenStage(save,id){
 const unlocked=arcadeRank(save,id),choice=Number(new URLSearchParams(location.search).get(id==='chariot'?'circuit':'stage'));
 return Number.isInteger(choice)&&choice>=1&&choice<=unlocked?choice:unlocked;
}
function arcadeExtra(){return (LEVEL.arcadeStep||1)-1;}
if(['cup','game','secret','trail'].includes(LEVEL.excursion)){
 LEVEL.arcadeStep=LEVEL.key==='chariot'?LEVEL.outing.track:LEVEL.outing?.chapters?LEVEL.outing.rank:chosenStage(SQ.loadProgress(),LEVEL.key);
 LEVEL.world+=' · '+LEVEL.arcadeStep+'/5';
}
