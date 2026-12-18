// A safe controls/traversal yard, outside the chronological Bible campaign.
const YARD={};
const LEVEL={id:'practice-yard',world:'Practice yard',title:'Run, Jump, Explore',practice:true,town:false,teamPads:false,props:false,trails:false,decor:false,
 spawn:[0,22],bounds:{minX:-22,maxX:22,minZ:-24,maxZ:28},terrain(){return 0;},groundColor(){return 0x91ac72;},finishTheme:'welcome',
 startMessage:'Run and jump on the low steps. Ride the lift; open its upper latch. Try a rope and explore!',
 intro:[],introStory:[{art:'🌱',title:'Practice together',text:'This is our game’s practice yard. There are unlimited retries. Use the same run, jump and special-action buttons as the adventure. You can leave through the pause menu any time.'}],
 tasks:[{id:'lift',icon:'🪜',label:'Open the lift’s upper latch',total:1},{id:'room',icon:'🔎',label:'Explore the little store',total:1}],
 ending:{message:'Good work, team! Return whenever you want to practice.'},quiz:[],
 build(api){
  [[0,16,.7],[0,13,1.4],[0,10,2.1]].forEach(([x,z,h])=>api.box({x,z,w:4,d:2.2,h,color:0xac8650,tex:'wood',house:false}));
  api.box({x:0,z:7,w:5,d:3,h:2.1,color:0xac8650,tex:'wood',house:false});
  api.box({x:5,z:3,w:4,d:5,h:4.2,color:0xac8650,tex:'wood',house:false});
  YARD.lift=api.teamLift({x:0,z:3,bottom:2.1,top:4.2,w:5,d:4.2,control:[-2,2.1,7],release:[5,4.2,3],onLatch(){api.task('lift');api.checkpoint({x:5,y:4.2,z:3,label:'Practice lift'});}});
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
  YARD.dash=api.teamTrial({id:'practice-hops',start:[0,0,20],stages:[[0,.7,16,1.9],[0,1.4,13,1.9],[0,2.1,10,1.9]],seconds:24,label:'Try the optional jump dash'});
  api.camZone({minX:-5,maxX:10,minZ:-10,maxZ:20,yaw:.55,height:10,back:15,focus:[2,2,5],pull:.25});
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
  if(!camp&&!game&&!chapter||window.SQ_BUILD?.edition==='demo')return;
  const gate=camp?null:game?game[2]:chapter.id;
  if(gate&&!SQ.canVisit(gate,save)){
    LEVEL.startMessage='Finish the chapter first. Enjoy the practice yard!';
    LEVEL.introStory=[{title:'This outing is still closed',text:LEVEL.startMessage}];return;
  }
  const key=camp?'camp':game?game[0]:chapter.id,world=+(gate||'1')[0],number=chapters.indexOf(chapter);
  const palette=[0,0x94bd63,0xe4bd79,0xcf995d,0x9fb958,0xb7b083,0x9abb71,0xb7a374,0x8bb798];
  const colors=[0xd85440,0xe49d32,0x339c92,0x557ac1,0x9a649d];
  const keepsakes=['Carved dove','Brass compass','Blue tassel','Little harp','Clay lamp','Woven net','Olive branch','Ship in a bottle'];
  // Individual routes keyed by permanent chapter ID (the visible chapter order can change).
  // One column per landing, 3 is the centre. Each crossing has its own line and scenery.
  const paths={
    '1-1':['35432123','Orchid Canopy','grove'],'1-2':['32123454','Fig Tree Bend','grove'],
    '1-3':['33553311','Shipwright’s Scaffold','wharf'],'1-4':['34565432','Mist Falls','falls'],
    '1-5':['31234565','Brickmaker’s Spiral','arch'],
    '2-1':['35313531','Constellation Walk','night'],'2-2':['32101353','Well of Echoes','falls'],
    '2-3':['33445566','Stairway at Dusk','night'],'2-4':['31012345','Mountain Pass','cave'],
    '2-5':['35533113','Under the Granary','arch'],'2-6':['32464213','Palace Garden','grove'],
    '3-1':['32131234','Papyrus Pools','falls'],'3-2':['34654210','Ember Ridge','cave'],
    '3-3':['31335543','Doorway Lanterns','night'],'3-4':['35311353','Under the Waves','reef'],
    '3-5':['34202453','Windblown Dunes','arch'],'3-6':['33101235','Thunder Caves','cave'],
    '3-7':['34531345','Woven Courtyard','arch'],'3-8':['35421346','Watchtower Run','arch'],
    '3-9':['32453542','Reed Rafts','wharf'],
    '4-1':['32012353','Gleaner’s Garden','grove'],'4-2':['33542102','Lamp in the Night','night'],
    '4-3':['34321024','Five Stone Canyon','cave'],'4-4':['31024313','Crystal Hollow','cave'],
    '4-5':['35342354','Vineyard Pass','grove'],'4-6':['34664202','Cedar Beams','arch'],
    '5-1':['32245654','Olive Terrace','grove'],'5-2':['35543202','Whispering Gorge','cave'],
    '5-3':['32024564','Deep Sea Grotto','reef'],'5-4':['31345642','Marble Hall','arch'],
    '5-5':['35321013','Blazing Kilns','cave'],'5-6':['31013421','Den of Shadows','night'],
    '5-7':['34642135','Queen’s Courtyard','grove'],'5-8':['32466421','Rampart Run','arch'],
    '6-1':['33201346','Moonlit Pasture','night'],'6-2':['35653101','Oasis Springs','falls'],
    '6-3':['35423531','Awning Alley','roof'],'6-4':['31245643','Fishermen’s Wharf','wharf'],
    '6-5':['32453113','Picnic Hill','grove'],'6-6':['33564642','Whitecaps','reef'],
    '7-1':['35313432','Innkeeper’s Road','arch'],'7-2':['33134532','Sycamore Branches','grove'],
    '7-3':['34532310','Lamplit Rooftops','roof'],'7-4':['32345644','Olive Grove','grove'],
    '7-5':['32102464','Morning Garden','falls'],
    '8-1':['33531356','Sunrise Stairs','roof'],'8-2':['31235321','Bread Market','roof'],
    '8-3':['32113464','Desert Spring','falls'],'8-4':['35642131','Basket Makers','roof'],
    '8-5':['31202464','Iron Gate','arch'],'8-6':['34645310','Midnight Song','night'],
    '8-7':['33464231','Aqueduct','arch'],'8-8':['35321246','Broken Mast','wharf'],
    '8-9':['34210246','The River Garden','falls']
  };
  const complete=chapters.filter(c=>save.levels[c.id]?.done);
  const unlocked=Array.from(new Set([1,...complete.map(c=>+c.id[0])]));
  const actions=[],goals=[],l=LEVEL;
  const state=l.outing={goals,actions,key,world,found:0,theme:!camp&&!game?paths[key][2]:null};
  const roleReady=complete.some(c=>+c.id[0]>=6)||world>=6;
  Object.assign(l,{
    id:'outing-'+key,world:camp?'Family campsite':game?'Family games':'Secret trails',
    title:camp?'Evening by the fire':game?game[1]:chapter.name,
    excursion:camp?'camp':game?'game':'trail',key,allowApostle:roleReady,
    spawn:[0,20],bounds:{minX:-22,maxX:22,minZ:-32,maxZ:26},time:camp||key==='treasure'?'sunset':'day',
    startMessage:camp?'Visit the fire, tents and miniature islands. Use the signs to explore.':game?game[3]:'Follow the ribbons. Find three lights, then look behind the cloth.',
    tasks:camp?[]:[{id:'outing',label:game?game[1]:'Find three lights and the keepsake',total:4}],
    ending:{message:game?'The whole team shares this finish.':'Every keepsake lights a new bead by the fire.'},
    introStory:null,finale:{},keepsake:keepsakes[world-1],
    groundColor(x,z){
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
          const threshold=title==='Story steps'||title==='Family gallery'?5.4:1.25;
          a.visible=distance<21&&distance>threshold;a.material.opacity=Math.max(0,Math.min(1,(21-distance)/5,(distance-threshold)*1.9));
        });
        if(a){a.position.set(x,y+2.2,z);api.add(a);}
        disc(x,y+.9,z,.065,1.8,0x775334);
      }
      function tent(x,z,c){
        const canvas=mesh(new T.ConeGeometry(3.15,3.4,4),c,x,1.72,z);
        canvas.rotation.y=Math.PI/4;
        box(x,.8,z+1.64,1.34,1.75,.16,0x633924).rotation.x=-.53;
        disc(x,3.48,z,.09,.68,0x70401c);box(x+.42,3.66,z,.88,.46,.06,0xffe293);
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
      if(camp){
        // The village changes with the family's progress. All four colors are local save data.
        state.tents=[];
        for(let j=0;j<4;j++){
          const x=(j-1.5)*5.5,z=23;
          let color=Number.isInteger(save.tentColors?.[j])&&colors[save.tentColors[j]]?save.tentColors[j]:j;
          const cloth=mesh(new T.ConeGeometry(2.15,2.25,4),colors[color],x,1.15,z);cloth.rotation.y=.785;
          box(x,.67,z-1.22,1.03,1.32,.09,0x5f3f33).rotation.x=.43;
          state.tents.push(cloth);
          spot(x,z-1.65,'Dye tent '+(j+1),()=>{
            color=(color+1)%colors.length;cloth.material.color.setHex(colors[color]);api.sfx('build');
            if(!SQ.outing.decorate(j,color))api.toast('Color changed for this visit.',1800);
          },1.24);
        }
        for(const d of [-1,1]){
          const x=d*15;
          box(x,.13,16,5.6,.26,5,0x90522c);
          for(const dx of [-2.8,2.8])box(x+dx,.24,16,.19,.46,5.3,0x70412c);
        }
        complete.forEach((chapter,j)=>{
          const x=(j%2?15:-15)+(Math.floor(j/2)%6-2.5)*.81,z=14.3+Math.floor(j/12)*.83;
          const plant=orb(x,.48,z,.27,0x448547);plant.scale.y=1.4;
          orb(x,.87,z,.2,colors[+chapter.id[0]%5]);
        });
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
          sign(5,0,16,'Every chapter!','Celebrate by the fire');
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
            spot(x,z,'Inspect '+keepsakes[w-1],()=>api.toast('World '+w+' · '+keepsakes[w-1],1800));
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
        desk(-9,12,0xa45233,'Games','Pick a team game',go('index.html#games'));
        desk(9,12,0x3977a6,'Trails','Find keepsakes',go('index.html#trails'));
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
        }else{
          const relay=key==='relay';
          if(!relay)wallPair(8,7);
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
        l.startMessage=title+' · Find three lights, then look behind the cloth.';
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
              const x=d*(14.7+j%3),z=17-5*j;
              const color=[0xf47d68,0xf8bb6b,0xd16f97][j%3];
              for(const s of [-1,0,1]){
                const pts=[[0,0,0],[s*.22,.64,0],[s*.64,1.25,.2],[s*.67,1.84+.52*Math.cos(j+s),.28]].map(a=>new T.Vector3(...a));
                mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),10,.125,6),color,x,.03,z);
                orb(x+pts[3].x,pts[3].y,z+.28,.145,color);
              }
              const fish=new T.Group();api.add(fish);
              const c=j%2?0xffc369:0x6cdade;
              orb(0,0,0,.38,c,fish).scale.set(1.72,.92,.55);
              const tail=mesh(new T.ConeGeometry(.33,.46,3),0xe46f4a,-.7,0,0,fish);tail.rotation.z=-Math.PI/2;
              for(const side of [-1,1])orb(.36,.09,.16*side,.061,0x1e3644,fish);
              school.push({fish,d,j});
            }
          }
          actions.push((dt,t)=>{
            for(const {fish,d,j} of school){
              const u=j*.61+(S.gentleMotion?0:t*.29);
              fish.position.set(d*(13+Math.cos(u+j)*1.66),2.95+j%3+.33*Math.sin(3*u),-3+16*Math.sin(u));
              fish.rotation.y=Math.atan2(-16*Math.cos(u),-d*1.66*Math.sin(u+j));
              fish.children[1].rotation.y=S.gentleMotion?0:.29*Math.sin(8*t+j);
            }
          });
        }
        if(theme==='wharf'||theme==='falls'||theme==='reef'){
          for(const d of [-1,1]){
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
        bunting(0,-19,15,6.7);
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
        const route=state.route=[];
        for(let j=0;j<8;j++){
          const x=dir*offsets[j],z=14-j*(4.14+(number%3)*.14);
          const y=.82+j*.59+.18*Math.sin(j+number);
          const w=3.2+((number+j)%4)*.25;
          const a=platform(x,y,z,w,3.3,colors[(j+world)%5]);
          for(const d of [-1,1]){
            box(d*(w*.5-.14),-.07,0,.11,.38,3.31,0xffdb94,a.mesh);
            if(j%2===1)disc(d*(w*.5-.22),-y/2,0,.14,Math.max(.3,y-.34),0x8e6040,a.mesh);
          }
          box(0,.19,0,.35,.04,3.22,0xffdf89,a.mesh);
          if((j+number)%5===2||theme==='roof'&&j%3===1)a.platform.bouncy=.26;
          if(theme==='roof'){
            for(let k=-2;k<=2;k++)box(k*w/5,.19,0,w/5,.05,3.22,k%2?0xffedb2:0x368b91,a.mesh);
          }
          if(theme==='wharf'){
            for(const side of [-1,1])disc(side*(w/2-.18),-.43,0,.16,.97,0x97512d,a.mesh);
          }
          if(theme==='cave'||theme==='night'){
            const lamp=orb(w/2-.24,.45,-1.36,.16,0xffda73,a.mesh);lamp.material.emissive.setHex(0xffad33);
          }
          route.push({x,y,z,w});
          a.platform.ribbonBit=1<<j;
          const seal=disc(0,.227,.95,.27,.028,0x694c29,a.mesh);
          actions.push(()=>{
            if(!seal.lit&&(state.landed&(1<<j))){
              seal.lit=true;seal.material.color.setHex(0xffda65);seal.material.emissive.setHex(0xd48519);
            }
          });
          if([1,4,7].includes(j))add(x,y,z,prize(x,y+1,z),p=>inside(p,x,y,z,1.73,.94));
        }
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
        const curtain=box(sx,2.37,sz+2.32,6,2.74,.12,colors[world%5]);
        for(let j=-2;j<=2;j++)box(j,0,.09,.1,2.72,.06,0xffc779,curtain);
        const token=carving(world,sx,2.26,sz,1.25);
        const last=add(sx,1,sz,token,p=>state.found===3&&inside(p,sx,1,sz,1.7,1.2),true);
        actions.push((dt,t,team)=>{
          const open=state.found>=3||team.some(p=>inside(p,sx,1,sz,3.4,3));
          curtain.scale.x+=((open?.015:1)-curtain.scale.x)*Math.min(1,dt*5);
          token.visible=state.found===3;
          if(state.found===3)last.ordered=false;
        });
        sign(sx,0,sz+4,'Hidden room','Find all three lights');
        if(world===1||world===4||world===7)ropeBridge(11,-9);
        if(world===2||world===3||world===5)tent(11,-14,colors[world%5]);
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
    if(['night','cave','reef'].includes(theme))l.time='night';
  }
  if(game)l.tasks[0].total=({pots:12,flock:6,caravan:8,vault:8,harvest:7,treasure:6,relay:8,fish:6})[key];
})();
