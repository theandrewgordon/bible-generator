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
  const game=SQ.games.find(row=>row[0]===query.get('game'));
  const chapter=chapters.find(row=>row.id===query.get('trail'));
  const camp=query.has('camp'),S=SQ.state;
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
  const palette=[0,0x94bd63,0xe4bd79,0xcf995d,0x9fb958,0xb7b083,0x9abb71,0xb7a374,0x8bb798];
  const colors=[0xd85440,0xe49d32,0x339c92,0x557ac1,0x9a649d];
  const keepsakes=['Carved dove','Brass compass','Blue tassel','Little harp','Clay lamp','Woven net','Olive branch','Ship in a bottle'];
  const paths=SQ.trailPaths;
  const complete=chapters.filter(c=>save.levels[c.id]?.done);
  const unlocked=Array.from(new Set([1,...complete.map(c=>+c.id[0])]));
  const actions=[],goals=[],l=LEVEL;
  const state=l.outing={goals,actions,key,world,found:0,theme:!camp&&!game&&!cup?paths[key][2]:null};
  const roleReady=complete.some(c=>+c.id[0]>=6)||world>=6;
  Object.assign(l,{
    id:'outing-'+key,world:camp?'Family campsite':game?'Family games':'Secret trails',
    title:camp?'Evening by the fire':game?game[1]:cup?'Keepsake Cup':chapter.name,
    excursion:camp?'camp':game?'game':'trail',key,allowApostle:roleReady,
    spawn:[0,20],bounds:{minX:-22,maxX:22,minZ:-32,maxZ:26},time:camp||key==='treasure'?'sunset':'day',
    startMessage:camp?(query.get('nest')==='1'?null:'Meet Pip at the blue perch!'):game?game[3]:'Follow the ribbons. Find three lights to open the room.',
    tasks:camp?[]:[{id:'outing',label:game?game[1]:'Find three lights and the keepsake',total:4}],
    ending:{message:game?'The whole team shares this finish.':'Every keepsake lights a new bead by the fire.'},
    introStory:null,finale:{},keepsake:keepsakes[world-1],
    groundColor(x,z){
      if(cup){
        if(Math.abs(x)>8.75||z< -7.5||z>10)return 0x83af60;
        return Math.floor((z+7.5)/2.5)%2?0x52a16d:0x63af74;
      }
      if(camp)return Math.hypot(x,z-4)<6||Math.abs(x)<2.5||Math.abs(z-4)<2.5?0xd5ab6c:0x749f64;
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
        if(camp&&a)actions.push((dt,t,team)=>{
          const distance=Math.min(...team.map(p=>Math.hypot(p.pos.x-x,p.pos.z-z)));
          const threshold=title==='Story steps'||title==='Family gallery'?5.4:2.55;
          // Foreground garden boards can cover the action prompt by the cup.
          const garden=z===19&&Math.abs(x)===15;
          const nearGarden=!garden||team.some(p=>Math.abs(p.pos.x-x)<9&&p.pos.z>z-5.6);
          a.visible=nearGarden&&distance<17&&distance>threshold;a.material.opacity=Math.max(0,Math.min(1,(17-distance)/4,(distance-threshold)*1.45));
        });
        if(a){a.position.set(x,y+2.2,z);api.add(a);}
        disc(x,y+.9,z,.065,1.8,0x775334);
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
              const x=sx+(i-6)*3.6,z=-34-2*Math.cos(i*4);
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
              bar(0,-.61,-34.2-k*5,220,.42,5.01,[0x408b92,0x4e9d9f,0x5aa9b2,0x69b6bf,0x7bbec9][k]);
              for(let j=0;j<12;j++){
                const x=(j-6)*4.1+1.98*Math.sin(k*5+j);
                petal(x,-.39,-33.3-k*5-1.54*Math.cos(j*7+k),.62+j%3*.55,.034,.12,0xc0eef2);
              }
            }
            for(let j=0;j<4;j++){
              const x=sx+[-17,-8,7,15][j],z=-36-(j%2)*3.1;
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
          if(i===0||i===7){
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
        const fish=new T.Group();api.add(fish);
        const c=j%2?0xffc369:0x6cdade;
        orb(0,0,0,.38,c,fish).scale.set(1.72,.92,.55);
        const tail=mesh(new T.ConeGeometry(.33,.46,3),0xe46f4a,-.7,0,0,fish);
        tail.rotation.z=-Math.PI/2;fish.userData.fin=tail;
        for(const side of [-1,1])orb(.36,.09,.16*side,.061,0x1e3644,fish);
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
      function cliffClimb(){
        const climb=state.climb={suns:0,flags:[],ladders:[],credit:[0,0,0,0]};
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
          const x=Math.sin(j*.87)*2.85,z=14-4.3*j,y=.85+j*.67,side=x<0?-1:1;
          const a=api.box({x,z,w:3.9,d:3.5,h:y,tex:'stone',house:false,color:j%2?0xbe754a:0xb55c36,aimPad:true});
          const ledge={id:j,x,y,z,side,pl:a.platform,at:null,sun:false};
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
          const pad=ledge.target=disc(x,y+.027,z,.91,.034,0xffba36);
          cap(x,y+.055,z,.73,.018,umbra);
          cap(x,y+.075,z,.59,.02,brass);
          for(let i=0;i<8;i++){
            const angle=i*Math.PI/4;
            beam(x+Math.sin(angle)*1.05,y+.038,z+Math.cos(angle)*1.05,.12,.025,.24,ink(cream)).rotation.y=angle;
          }
          // A flat halo marks the next landing. An upright hoop would
          // invite a fly-through, which doesn't raise a flag.
          const halo=new T.Mesh(new T.RingGeometry(1.25,1.36,32),
            new T.MeshBasicMaterial({color:0xfff5a6}));
          halo.rotation.x=-Math.PI/2;halo.position.set(x,y+.046,z);api.add(halo);
          const goal=ledge.goal=add(x,y,z,halo,
            p=>p.onGround&&!p.carriedBy&&!p.seat&&p.standingOn===a.platform,true);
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
              p.standingOn===flag.pl&&Math.hypot(p.pos.x-flag.x,p.pos.z-flag.z)<=.91);
            if(hit)light(flag,hit);
          }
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
        spot(x,z,()=>locks.every(l=>l.on)?title:'Jump on the two gold pads',p=>{
          if(!locks.every(l=>l.on)){api.toast('Jump onto both gold pads beside the stand.',2200);return;}
          SQ.outing.equip(p,piece);api.sfx('pickup');api.toast(title,1700);
        });
      }
      if(!['reef','cave','roof','arch'].includes(state.theme))for(let j=0;j<(camp?6:7);j++)for(const d of [-1,1])api.tree(d*(18+j%2),19-j*7,.86+.12*(j%3));
      if(cup){
        keepsakePitch({T,api,S,state,actions,worlds,keepsakes,carving,mesh,box,disc,orb});
        return;
      }
      if(camp){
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
        // Musical pavilion. Each pad plays the motif of whoever lands on it.

        sign(13,0,-8,'Music steps','Jump to play a tune');
        for(let i=0;i<4;i++){
          const x=10.5+(i%2)*3.3,z=-11-Math.floor(i/2)*3;
          const a=platform(x,.52,z,2.7,2.4,colors[i]);
          disc(x,.56,z,.65,.085,0xffe5a8);
          let held=false;
          actions.push((dt,t,team)=>{
            const p=team.find(p=>p.standingOn===a.platform&&p.onGround);
            if(p&&!held){SQ.outing.playPhrase(p.role.id,i,true);api.puff(x,1,z,colors[i],5);p.happyT=.8;}
            held=!!p;
          });
        }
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
        sign(0,0,7,'Hearth','Change the music');
        spot(0,6,'Choose campfire music',()=>{
          song=(song+1)%(unlocked.length+1);
          SQ.outing.tune(unlocked[song]);
          api.toast(song<unlocked.length?'World '+unlocked[song]+' · Campfire music':'Listen to the fire',2000);
        },3);
        function desk(x,z,c,title,hint,run){
          tent(x,z,c);sign(x,0,z+2.4,title,hint);spot(x,z+3,hint,run,2.8);
        }
        const go=url=>()=>{SQ.outing.saveSetup();location.href=url;};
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
          spot(mat.position.x,mat.position.z,'Play Keepsake Cup',go('practice.html?cup=1'),1.8);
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
        desk(-9,12,0xa45233,'Games',trip?'Continue game night':'Pick a team game',go(trip?'index.html#night':'index.html#games'));
        desk(9,12,0x3977a6,'Trails','Find keepsakes',go('index.html#trails'));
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
        api.conversation({person:guide,speaker:'Keeper',label:'Talk to the camp keeper',clue(){return {text:complete.length?'I remember '+(complete.find(c=>c.id===save.last)||complete[complete.length-1]).name+'. Your family has '+lit+' keepsakes by the fire.':'Welcome! Finish a chapter to bring its island and a new trail back to camp.'};}});
        actions.push((dt,t,team)=>api.posePerson(guide,{dt,talking:team.some(p=>p.pos.distanceTo(guide.position)<3),expression:'wonder'}));
        for(const [id,kind,x,z] of [['1-1','sheep',5,10],['1-3','donkey',-6,-4],['2-2','camel',7,-4],['4-3','sheep',4,12]]){
          if(save.levels[id]?.done)api.follower({kind,x,z,ride:kind!=='sheep',call:true});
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
        // Bounded, local 5 Hz samples. Records are opt-in, and a team never races a solo ghost.
        if(SQ.outing.records()&&['caravan','vault','harvest','pots'].includes(key)){
          const track=state.track=[],past=save.games?.[key]?.pace;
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
        if(key!=='treasure')bunting(0,-22,14,4.8);
        if(key==='pots'){
          for(let j=0;j<12;j++){
            const x=(j%4-1.5)*4.4,z=13-6*Math.floor(j/4),c=colors[j%5];
            const vase=new T.Group();api.add(vase);vase.position.set(x,0,z);
            orb(0,.58,0,.62,c,vase);disc(0,1.08,0,.31,.45,c,vase);
            disc(0,1.29,0,.42,.1,0xffdd84,vase);disc(0,.6,0,.64,.12,0xffdd84,vase);
            add(x,0,z,vase,p=>(p.rollT||p.impactAt===S.time)&&inside(p,x,0,z,p.rollT?1.45:3.5));
          }
          sign(0,0,16,'Pottery yard','Move + Trick / V / X×2');
        }else if(key==='flock'){
          const pen=disc(0,.03,-10,4.8,.06,0x36bd80);
          sign(0,0,-13,'Sheep pen','Bring the flock');
          for(let j=0;j<6;j++){
            const x=(j%3-1)*7,z=j<3?12:4;
            const o=add(x,0,z,new T.Group(),()=>false);
            const f=api.follower({kind:'sheep',x,z,deliverTo:{x:0,z:-10,r:4.8},
              parkAt:[(j%3-1)*2,0,-9-Math.floor(j/3)*2],onDeliver:p=>win(o,p)});
            actions.push(()=>{o.x=f.pos.x;o.z=f.pos.z;});
          }
        }else if(key==='caravan'){
          for(let j=0;j<4;j++)api.follower({kind:'camel',x:(j-1.5)*3,z:17,ride:true,call:false,rideSpeed:1.32,seat:1.43});
          for(let j=0;j<8;j++){
            const z=11-5*j,x=5*Math.sin(j*1.29);
            add(x,0,z,arch(x,z,0xec9034),p=>p.riding&&inside(p,x,0,z,2.8,3.8),true);
          }
        }else if(key==='fish'){
          disc(0,.04,8,6,.08,0x399ea9);sign(0,0,5,'Gold ring','Use when fish enters');
          const hoop=mesh(new T.TorusGeometry(1.42,.11,7,32),0xffcf47,0,.23,11);
          hoop.rotation.x=Math.PI/2;
          const fish=orb(0,.33,11,.48,0xff9548);fish.scale.set(1.65,.75,.75);
          const tail=mesh(new T.ConeGeometry(.46,.64,3),0xe17035,-.98,0,0,fish);tail.rotation.z=-Math.PI/2;
          orb(.45,.17,.24,.085,0x28252c,fish);
          let wait=0;
          for(let j=0;j<6;j++)add(0,0,11,new T.Group(),()=>false);
          actions.push((dt,t)=>{
            wait=Math.max(0,wait-dt);fish.visible=!wait;
            fish.position.x=4.45*Math.sin(t*(1.7+state.found*.08));
            fish.rotation.y=Math.cos(t*(1.7+state.found*.08))>0?0:Math.PI;
            hoop.material.emissive.setHex(!wait&&Math.abs(fish.position.x)<1.45?0xffa811:0x442200);
          });
          spot(0,11,'Cast when the fish is in the ring',p=>{
            if(wait||state.found>=goals.length)return;
            if(Math.abs(fish.position.x)>1.45){api.sfx('pop');return;}
            wait=.64;win(goals[state.found],p);
          },5.6);
        }else if(key==='treasure'){
          for(let j=0;j<6;j++){
            const x=(j%3-1)*9,z=10-14*Math.floor(j/3);
            tent(x,z,colors[j%5]);
            const xx=x+(j%2?2:-2),zz=z-2.35;
            add(xx,0,zz,prize(xx,1,zz),p=>inside(p,xx,0,zz));
          }
        }else if(key==='harvest'){
          for(let j=0;j<7;j++){
            const x=(j%2?4:-4),z=13-5*j;
            for(let k=0;k<5;k++){
              const dx=x+(k-2)*.26;
              box(dx,.72,z,.12,1.4,.12,0xbd8724);
              orb(dx,1.4,z,.21,0xffde68).scale.y=1.9;
            }
            add(x,0,z,prize(x,2,z),p=>inside(p,x,0,z,1.55,2.6));
          }
          api.sweeper({x:0,z:5,length:7,speed:1.1});api.sweeper({x:0,z:-9,length:7,speed:-1.3});
        }else if(key==='vault'){
          cliffClimb();
        }else{
          const relay=key==='relay';
          for(let j=0;j<8;j++){
            const x=relay?(j%2?1.65:-1.65):Math.sin(j*.87)*2.85,z=14-4.3*j,y=.85+(relay?j%3*.7:j*.67);
            const a=platform(x,y,z,3.9,3.5,colors[j%5]);
            if(relay)a.platform.bouncy=.32;
            const ring=mesh(new T.TorusGeometry(1.22,.105,8,28),0xffce48,x,y+1.25,z);
            add(x,y,z,ring,p=>inside(p,x,y,z,1.74,.86)&&(!relay||p===api.activePlayers()[state.found%api.activePlayers().length]),true);
          }
          if(relay)sign(0,0,17,'Take turns','Follow the player number');
        }
      }else{
        // The chapter number controls the turns, spacing and obstacle pattern.
        // Each route has a solid ground return and is jumpable by the Builder.
        const dir=number%2?-1:1;
        const [line,title,theme]=paths[key];
        const offsets=Array.from(line,c=>Number(c)-3);
        state.theme=theme;l.title=title;
        l.keepsake=title+' · '+keepsakes[world-1];
        l.startMessage=title+' · Find three lights to open the room.';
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
            const water=box(d*17,.055,-4,7,.085,51,accent);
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
        const names={helmet:'Helmet · Break cracks',belt:'Belt · Swing',sandals:'Sandals · Run fast',shield:'Shield · Slide',breastplate:'Breastplate · Push'};
        supply(-5,17,piece,names[piece]);
        bunting(dir*4,-29,15,6.9);
        // The ground and skyline vary by region, while the return under the route stays open.
        if(!['reef','arch','cave','roof','falls'].includes(theme))for(let j=0;j<5;j++){
          const x=(j%2?1:-1)*(14+j%3),z=15-j*8;
          if(world===1||world===4)api.tree(x,z,.7+j*.09,world===4?0xbcb043:0x428959);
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
        for(let j=0;j<8;j++){
          const x=dir*offsets[j],z=14-j*(4.14+(number%3)*.14);
          const y=.82+j*.59+.18*Math.sin(j+number);
          const w=3.2+((number+j)%4)*.25;
          const deckPaint=finishDecks?(key==='1-1'?0x6db54e:0x955331):colors[(j+world)%5];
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
          route.push({x,y,z,w});
          a.platform.ribbonBit=1<<j;
          const seal=disc(0,finishDecks ? .27 : .227,.95,.27,.028,0x694c29,a.mesh);
          actions.push(()=>{
            if(!seal.lit&&(state.landed&(1<<j))){
              seal.lit=true;seal.material.color.setHex(0xffda65);seal.material.emissive.setHex(0xd48519);
            }
          });
          if([1,4,7].includes(j))add(x,y,z,prize(x,y+1,z),p=>inside(p,x,y,z,1.73,.94));
        }
        if(finishDecks)finishDecks(route);
        if(state.reef)reefSteps(route);
        state.clean=true;state.landed=0;
        // Once a player starts the crossing, falls cost only the optional ribbon.
        actions.push((dt,t,team)=>{
          for(const p of team){
            if(p.onRibbon&&p.onGround&&p.pos.y<.35&&state.landed!==255)state.clean=false;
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
          spot(-5,12,heavy?'Push the heavy block':'Break the cracked block',p=>{
            if(!p.armor[piece]){api.toast('Find the equipment on the stand.',1700);return;}
            rock.show(false);if(heavy){
              rock.mesh.position.x-=3.6;rock.mesh.visible=true;
              rock.platform.minX-=3.6;rock.platform.maxX-=3.6;rock.platform.on=true;
            }
            pad.platform.on=true;api.sfx('build');api.puff(-5,1,10,0xc2a078,10);
          }).available=()=>!pad.platform.on;
        }
        const sx=dir*4,sz=-25;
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
        if(o.ordered&&o!==active){o.obj.visible=false;continue;}
        if(o.ordered&&o===active)o.obj.visible=true;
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
      if(key==='relay'&&next&&team.length){
        const slot=team[state.found%team.length].slot+1;
        if(state.turn!==slot){state.turn=slot;api.toast('P'+slot+' · Your turn!',1800);}
      }
    }
  });
  if(chapter&&!camp&&!game){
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
  if(game)l.tasks[0].total=({pots:12,flock:6,caravan:8,vault:8,harvest:7,treasure:6,relay:8,fish:6})[key];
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
    misses:0,flight:null,boostUntil:0,helper:null,clock:0,cheer:0
  };
  const grass=0x155f5a,ivory=0xffefc7,gold=0xffcf40,wood=0x8d462d,red=0xc64231;
  const tee=4.6,goalZ=-6.4,railZ=-3.7;
  const order=[1,0,2,1,2,0,1,0];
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
      label:p=>p.onGround?'Kick the ball':'Lob the ball',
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
  function laneTip(){
    const side=['Left','Center','Right'][cup.active.i];
    return cup.high&&cup.misses<2?side+' · Jump, then kick':keepsakes[cup.world-1]+' · '+side;
  }
  function serve(){
    cup.active=cup.lanes[order[cup.scored]];
    const w=worlds[cup.scored%worlds.length];
    cup.world=w;
    cup.high=cup.scored%3===2||cup.scored===cup.rounds-1;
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
  function kick(p,lane){
    if(cup.flight||cup.active!==lane||S.finaleStarted||p.bubble||p.carriedBy)return;
    const lob=!p.onGround;
    // A kick launched while the blue plates are lit keeps the clear lane
    // even if the last second expires before the ball reaches the rail.
    cup.flight={lane,player:p,lob,t:0,duration:lob ? .92 : .69,checked:false,
      brake:cup.clock<cup.boostUntil?cup.helper:null};
    cup.shots++;api.sfx('jump');api.puff(lane.x,.55,tee,ivory,5);
  }
  function resolve(f,scored){
    f.returning=true;f.scored=scored;f.t=0;f.from=ball.position.clone();
    cup.cheer=scored ? .88 : 0;
    if(!scored){
      cup.misses++;cup.streak=0;api.sfx('land');api.puff(f.lane.x,ball.position.y,ball.position.z,ivory,7);
      api.toast(cup.misses>=2?'Clear shot! Try again.':cup.high?'Jump and kick through the hoop, or step on blue.':'Jump, then kick to lob over the stripes.',2300);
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
    }else if(cup.scored===1)api.toast('Dodge the stripes. Stand on blue to lower them.',3000);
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
    keeper.position.x=7.15*Math.sin(cup.clock*(1.55+.105*cup.scored));
    keeper.visible=!!guarding&&!cup.high;
    hoop.visible=!!guarding&&cup.high&&(!cup.flight||!cup.flight.returning);
    if(cup.active&&!cup.flight){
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
        if(cup.active){
          serve();api.refreshHUD();
          if(f.scored&&cup.high&&!boosted)api.toast('Jump, then kick through the gold hoop!',2100);
        }
        else ball.visible=shadow.visible=false;
      }
    }else{
      const u=Math.min(1,f.t/f.duration);
      ball.position.set(f.lane.x,.86+u*.26+(f.lob?3.05:1.45)*4*u*(1-u),tee+(goalZ-tee)*u);
      // Resolve the crossing once even at the lowest supported frame rate.
      if(!f.checked&&ball.position.z<=(cup.high?hoop.position.z:railZ)){
        f.checked=true;
        if(clear&&cup.scored&&cup.misses<2){
          const assist=f.brake||cup.helper;
          if(team.includes(assist))f.helper=assist;
        }
        if(guarding&&!f.lob&&(cup.high||Math.abs(keeper.position.x-f.lane.x)<1.84))resolve(f,false);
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
