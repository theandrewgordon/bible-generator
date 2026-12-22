/* Exodus 1:15–22; 2:1–10. The basket stays fixed among the flags.
 * The family explores an imagined riverbank route alongside Miriam; nobody steers a baby.
 */
const REEDS = { ferry:null, entryCrossed:false, dockReached:false, farReached:false, markers: [], pads: [], bridgeOpen:false, watching:false, told:false };
const LEVEL = {
  id: '3-1',
  bibleConnection: {"passage": "Exodus 1:22; 2:1–10", "text": "Pharaoh ordered Hebrew baby boys killed. Moses’ mother hid him among the reeds, his sister watched, and Pharaoh’s daughter spared him. Our boardwalk and family reed ferry are imagined bank crossings; nobody steers his basket or earns his rescue."},
  world: 'World 3-1',
  teamPads: false, rim: false,
  title: 'Among the Reeds',
  artDirection:{checkpointSigns:false},
  leafIcon:'🪷',leafColor:0xe8b9bf,courseTheme:'water',
  spawn:[0,80],bounds:{minX:-20,maxX:20,minZ:-39,maxZ:83},
  startMessage:"Gather on the ferry. Use the special action once to cross; it waits for friends.",
  intro:[{text:'And his sister stood afar off, to wit what would be done to him.',ref:'Exodus 2:4'}],
  introStory:[
    {art:'🧺',title:'A cruel command; a child spared',text:'Pharaoh ordered Hebrew baby boys killed. Moses\' mother hid him for three months, then put him in a waterproof basket among the reeds at the river\'s edge. His sister watched. Pharaoh\'s daughter found him crying and had compassion (Exodus 1:22; 2:1–6).'},
    {art:'🌿',title:'Just for our game',text:"Our ferry and footbridge are imagined. Gather aboard, then use the special action to cross. You can wade out of the shallows. Moses stays in his separate basket."}
  ],
  tasks:[{id:'bank',icon:'🌿',label:'Follow the three riverbank markers',total:3},{id:'watch',icon:'👀',label:'Watch the basket as Miriam',total:1,lockedUntil:'bank'},{id:'nurse',icon:'🧺',label:'Offer to find a nurse',total:1,lockedUntil:'watch'}],
  memoryVerse:{text:'And his sister stood afar off, to wit what would be done to him.',ref:'Exodus 2:4'},
  ending:{verse:{text:'And Pharaoh\'s daughter said to her, Go. And the maid went and called the child\'s mother.',ref:'Exodus 2:8'},message:'Pharaoh\'s cruel command did not stop God\'s care. Moses was spared, and his own mother nursed him.'},
  quiz:[
    {q:'Where did Moses\' mother put the basket?',ref:'Exodus 2:3',options:['Among the reeds by the river\'s edge','In a race down dangerous rapids','On top of a tower'],answer:0, explain: 'The basket was placed among the flags at the riverbank; it was not sent through rapids.'},
    {q:'Who watched from a distance?',ref:'Exodus 2:4',options:['A soldier','Moses\' sister','A fisherman'],answer:1, explain: 'His sister watched from a distance, then spoke to Pharaoh\'s daughter.'},
    {q:'Whom did Moses\' sister fetch to nurse the baby?',ref:'Exodus 2:7–9',options:['A boat builder','A palace guard','The child\'s own mother'],answer:2, explain: 'She fetched the baby\'s own mother, who was paid to nurse him.'}
  ],
  music:{bpm:88,notes:[69,0,72,74,76,74,72,0,69,67,69,72,74,72,69,0],bass:[45,45,41,41,43,43,45,45]},
  terrain(x,z){if(x<-9)return -1.8;if(z>46){const edge=Math.min(x+7,7-x,z-57,71-z);return edge>0?-.65*Math.min(1,edge/1.5):0;} if((Math.abs(z-17)<1.1||Math.abs(z+5)<1.1)&&x<10)return -1.45;return Math.sin(x*.2)*Math.sin(z*.15)*.04;},
  groundColor(x,z,h){return h<-.5?0x9e987c:Math.abs(x)<5?0xd5c698:0x7eaa73;},
  build(api){
    const T=api.THREE;
    const pool=(x,z,w,d,y=-.55)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshPhongMaterial({color:0x4a9eb5,transparent:true,opacity:.8,shininess:25}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);api.add(m);};
    REEDS.live=!!window.SQJourney&&!LEVEL.excursion;
    // The family ferry is an imagined exploration device, far from Moses' fixed basket.
    // All ordinary roles can wade out of this shallow inlet if they miss or leave the deck.
    pool(0,64,14,14,-.3);
    [[-2,78,3.8,2.8,.45],[0,76,7,4,.45],[0,52,7,4,.45],[3,49,3.8,2.8,.75],[0,46.5,3.8,2.8,.35]].forEach(([x,z,w,d,h])=>{
      const b=api.box({x,z,w,d,h,y:0,color:0xbcab83,tex:'wood',house:false});
      const strips=new T.Group();strips.position.set(x,h+.02,z);
      for(let k=-d/2+.3;k<d/2;k+=.55){const seam=new T.Mesh(new T.BoxGeometry(w-.1,.025,.035),api.mat(0x795c3d));seam.position.z=k;strips.add(seam);}api.add(strips);
    });
    const f=REEDS.ferry={z:71.5,target:71.5,near:71.5,far:56.5,state:'idle',mode:'party',origin:71.5,ready:true,warned:false};
    f.mover=api.mover({w:6.8,d:4.8,h:.35,color:0x9d8050,path:()=>[0,.1,f.z]});f.mover.mesh.material=api.texMat(0x9d8050,'weave');f.mover.mesh.name='family-reed-ferry';
    const reedMat=api.texMat(0xaf975e,'bark'),ferryDummy=new T.Object3D(),bundles=new T.InstancedMesh(new T.CylinderGeometry(.3,.3,6.7,10),reedMat,8);
    for(let k=0;k<8;k++){ferryDummy.position.set(0,-.35,-2.1+k*.6);ferryDummy.rotation.set(0,0,Math.PI/2);ferryDummy.updateMatrix();bundles.setMatrixAt(k,ferryDummy.matrix);}f.mover.mesh.add(bundles);
    for(const x of [-2.5,2.5]){const tie=new T.Mesh(new T.BoxGeometry(.08,.045,4.65),api.texMat(0x6f5538,'wood'));tie.position.set(x,.2,0);f.mover.mesh.add(tie);}
    const wheel=new T.Mesh(new T.TorusGeometry(.3,.065,8,16),api.texMat(0x6f5538,'wood'));wheel.position.set(2.5,.85,0);f.mover.mesh.add(wheel);f.wheel=wheel;
    const mast=new T.Mesh(new T.CylinderGeometry(.065,.075,.9,8),api.texMat(0x6f5538,'wood'));mast.position.set(2.5,.45,0);f.mover.mesh.add(mast);
    const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(3.6,1.1,77.5),new T.Vector3(2.5,1.1,71.5),new T.Vector3(3.6,1.1,50.5)]),new T.LineBasicMaterial({color:0x6f5538}));api.add(rope);f.rope=rope;
    for(const z of [77.5,50.5])api.box({x:3.6,z,w:.25,d:.25,h:1.4,color:0x6f5538,tex:'wood',house:false});
    const above=p=>!p.bubble&&!p.carriedBy&&Math.abs(p.pos.x)<3.25&&Math.abs(p.pos.z-f.mover.pos.z)<2.25&&p.pos.y>-.1&&p.pos.y<3.6;
    f.above=above;
    const aboard=p=>above(p)&&p.onGround&&p.standingOn===f.mover.platform&&!p.riding&&!p.seat;
    f.aboard=aboard;f.mover.platform.familyBoarding=true;
    // Dry land beyond either dock also counts: scouts never have to walk back to an exact ring.
    f.onBank=(p,z)=>{const foot=p.carriedBy||p;return !p.bubble&&!foot.bubble&&foot.onGround&&foot.pos.y>-.1&&(z===f.far?foot.pos.z<54.2:foot.pos.z>73.8);};
    f.atDestination=p=>f.onBank(p,f.target);
    f.safe=p=>above(p)||(p.carriedBy&&above(p.carriedBy))||f.atDestination(p);
    f.boarded=p=>aboard(p)||(p.carriedBy&&aboard(p.carriedBy))||f.atDestination(p);
    f.action=api.interact({x:0,z:f.z,y:.45,r:3.7,vRange:3.3,label:'Cross the inlet',
      status(){
        if(f.state==='moving')return 'Crossing the inlet…';
        if(f.state==='waiting'){const missing=api.players().filter(p=>!f.boarded(p)).map(p=>'P'+(p.slot+1));return 'Waiting for '+(missing.join(', ')||'friends')+'. Climb aboard.';}
        return !f.ready?'Arrived. Step ashore.':null;
      },
      can:p=>above(p)&&(f.state!=='idle'||!f.ready)||aboard(p)?true:'Climb onto the reed deck.',
      use(){
        // One request starts a trip. Waiting and continuing are automatic; repeated presses are harmless.
        if(f.state!=='idle'||!f.ready)return;
        f.origin=Math.abs(f.z-f.far)<.05?f.far:f.near;f.target=f.origin===f.near?f.far:f.near;
        f.mode='party';f.state='waiting';f.warned=false;api.sfx('rope');
      }
    });
    if(REEDS.live){
      // Mooring bells can be struck from the safety of the ferry. The
      // ride continues even if the whole family misses every one.
      f.bells=[[-1.72,68.85],[1.72,64.4],[-1.72,59.9]].map(([x,z])=>{
        const post=new T.Group(),side=Math.sign(x);
        const pole=new T.Mesh(new T.CylinderGeometry(.08,.15,2.35,8),api.texMat(0x81502c,'wood'));
        pole.position.set(3.83*side,.68,z);post.add(pole);
        const arm=new T.Mesh(new T.BoxGeometry(2.35,.12,.12),api.mat(0x90542a));
        arm.position.set(2.8*side,1.84,z);post.add(arm);
        const bell=new T.Mesh(new T.CylinderGeometry(.18,.38,.43,10),new T.MeshBasicMaterial({color:0xffcc58}));
        bell.position.set(x,1.54,z);post.add(bell);
        const knot=new T.Mesh(new T.SphereGeometry(.1,8,5),api.mat(0x805932));
        knot.position.set(x,1.26,z);post.add(knot);api.add(post);
        return {x,z,bell};
      });
      f.notes=0;
    }
    f.calls=[];
    [[2.4,76,f.near],[-2.4,52,f.far]].forEach(([x,z,target])=>{
      const call=new T.Mesh(new T.TorusGeometry(.3,.065,8,16),api.texMat(0x6f5538,'wood'));call.position.set(x,1.25,z);api.add(call);
      const post=new T.Mesh(new T.BoxGeometry(.13,1,.13),api.texMat(0x6f5538,'wood'));post.position.set(x,.8,z+.1);api.add(post);
      f.calls.push(api.interact({x,z,y:.45,r:2.6,vRange:.7,label:'Call ferry',available:p=>!above(p)&&Math.abs(f.z-target)>.1,
        status:()=>f.state==='moving'&&f.mode==='empty'&&f.target===target?'The ferry is coming…':null,
        can:()=>api.players().some(above)?'Friends are riding. Wait for the ferry.':f.state==='moving'&&f.target!==target?'Wait for the ferry to arrive.':true,
        use(){if(f.state==='moving')return;f.target=target;f.mode='empty';f.state='moving';api.sfx('rope');}
      }));
    });
    api.leaves([[-2,78,1.45],[0,76,1.45],[0,52,1.45],[3,49,1.75],[0,46.5,1.35],[0,43]]);
    api.camZone({minX:-9,maxX:10,minZ:68,maxZ:83,yaw:-.15,height:9,back:14,focus:[0,0,70],pull:.25});
    api.camZone({minX:-9,maxX:10,minZ:48,maxZ:68,yaw:.2,height:9,back:14,focus:[0,0,58],pull:.25});
    pool(-26,3,34,180);[17,-5].forEach(z=>pool(.5,z,19,1.9));
    api.hazard({x:-15,z:22,w:12,d:130},{maxY:-.8,msg:'Splash! Stay on the riverbank; the basket is safe among the reeds.'});
    [17,-5].forEach(z=>api.hazard({x:.5,z,w:19,d:1.8},{maxY:-.85,msg:'Hop the pale bank stones, or switch to the Fisherman to wade.',except:p=>p.role.id==='fisherman'}));
    [17,-5].forEach(z=>api.box({x:0,z,w:2.4,d:1.8,h:.45,y:-.2,color:0xd7d0b4,tex:'stone',house:false}));
    api.box({x:2,z:7,w:4.2,d:4,h:.9,color:0xc2b696,house:false});
    api.box({x:-1,z:-20.3,w:3.2,d:2.4,h:.9,color:0xc2b696,house:false});
    api.box({x:-3,z:-24,w:5,d:4,h:1.8,color:0xc2b696,house:false});
    // The upper path weaves around the river. A missed jump lands on the bank.
    if(REEDS.live){
      const high=[[-2,37,.85],[-4,34,1.65],[-3,30,2.4],[0,27,1.6],[2,24,.9],
        [3,-9,.95],[1,-12,1.75],[-2,-15,2.4],[-3,-18,1.7]];
      for(const [x,z,h] of high)api.rockBox({x,z,y:-.2,w:2.55,d:2.55,h:h+.2,color:0xc5a171});
      api.leaves(high.map(([x,z,h])=>[x,z,h+.94]));
    }
    const lookouts=REEDS.live?[[-3,30,2.4],[2,7,.9],[-3,-24,1.8]]:[[0,32,0],[2,7,.9],[-3,-24,1.8]];
    lookouts.forEach(([x,z,y])=>REEDS.markers.push(api.zone({x,z,y,vRange:.65,r:1.5,time:REEDS.live?.07:.6,color:0xbce3b0,onDone(){
      api.task('bank');
      if(REEDS.live){
        const n=api.taskCount('bank');
        if(n===1)api.narrate('Pharaoh ordered every Hebrew baby boy thrown into the Nile. One mother hid her son for three months.','Exodus 1:22–2:2');
        if(n===2)api.narrate('She sealed a basket with pitch and put her baby in it among the reeds. His sister watched from a distance.','Exodus 2:3–4');
        if(n===3)api.narrate('Pharaoh’s daughter came down to bathe. She saw the basket and sent her maid to get it.','Exodus 2:5');
      }
    }})));
    // Reeds are batched; the open bank keeps the next landing visible.
    const stalks=[];
    for(let z=80;z>-35;z-=2)for(let k=0;k<3;k++){
      if(z<=-26&&z>=-31)continue; // window from the bank to the basket
      stalks.push([-8.9-k*.54+.2*Math.cos(z),z+k*.4+.3*Math.sin(z*3+k)]);
    }
    const batch=new T.InstancedMesh(new T.CylinderGeometry(.035,.05,1.8,5),api.texMat(0x709455,'bark'),stalks.length),dummy=new T.Object3D();
    const blades=new T.InstancedMesh(new T.ConeGeometry(.11,1.25,4),api.mat(0x689845),stalks.length*2);
    const tips=new T.InstancedMesh(new T.CylinderGeometry(.065,.077,.33,6),api.mat(0x97542a),stalks.length);
    stalks.forEach(([x,z],i)=>{
      const h=.74+.23*Math.sin(i*1.83),lean=Math.sin(i)*.18;
      dummy.position.set(x,.22,z);dummy.rotation.set(0,0,lean);dummy.scale.y=h;
      dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
      dummy.position.set(x-.9*h*Math.sin(lean),.22+.9*h*Math.cos(lean),z);
      dummy.updateMatrix();tips.setMatrixAt(i,dummy.matrix);
      for(let j=0;j<2;j++){
        dummy.position.set(x+(j?.13:-.13),.14,z);
        dummy.rotation.set(.2*Math.sin(i),i*.45,j?-.48:.46);
        dummy.updateMatrix();blades.setMatrixAt(i*2+j,dummy.matrix);
      }
    });
    api.add(batch);api.add(blades);api.add(tips);
    const basket=new T.Mesh(new T.SphereGeometry(.65,14,9),api.texMat(0xb68c52,'weave'));basket.scale.set(1,.5,.8);basket.position.set(-11.4,-.2,-29);api.add(basket);REEDS.basket=basket;
    const cloth=new T.Mesh(new T.SphereGeometry(.49,12,8),api.texMat(0xf2e7cd,'cloth'));cloth.scale.set(1,.18,.8);cloth.position.set(-11.4,.03,-29);api.add(cloth);
    if(REEDS.live){
      // A sloping shelf under the attendant's feet. The open window
      // between the reeds leaves the basket visible from the bank.
      const silt=new T.Mesh(new T.SphereGeometry(1,14,8),api.mat(0x978568));
      silt.position.set(-10.68,-1.43,-29.9);silt.scale.set(1.72,.53,1.27);api.add(silt);
      // The child remains safely swaddled. The basket is never a vehicle.
      const baby=new T.Group();
      const wrap=new T.Mesh(new T.SphereGeometry(.32,14,9),api.texMat(0xffeecf,'cloth'));
      wrap.scale.set(1.2,.82,.88);baby.add(wrap);
      const head=new T.Mesh(new T.SphereGeometry(.21,14,9),api.mat(0xb97348));
      head.position.set(.31,.16,0);baby.add(head);
      for(const z of [-.068,.068]){
        const eye=new T.Mesh(new T.SphereGeometry(.024,6,4),api.mat(0x44261c));
        eye.position.set(.43,.317,z);baby.add(eye);
      }
      baby.position.set(-11.45,.16,-29);api.add(baby);REEDS.baby=baby;
      const lid=REEDS.lid=new T.Group();lid.position.set(-11.4,.19,-29.43);api.add(lid);
      const top=new T.Mesh(new T.SphereGeometry(.7,14,8),api.texMat(0xc68b4c,'weave'));
      top.scale.set(1,.48,.76);top.position.z=.43;lid.add(top);
      const edge=new T.Mesh(new T.TorusGeometry(.69,.036,6,22),api.mat(0xf1c376));
      edge.position.z=.43;edge.rotation.x=Math.PI/2;edge.scale.y=.76;lid.add(edge);
      const rim=new T.Mesh(new T.TorusGeometry(.61,.056,7,24),api.texMat(0xcd994d,'weave'));
      rim.rotation.x=Math.PI/2;rim.scale.y=.82;rim.position.set(-11.4,.065,-29);api.add(rim);
    }
    // Exodus 2:5–9. The princess takes pity before the sister offers help.
    const woman=(name,x,z,robe,scarf)=>{
      const m=api.storyPerson(robe,scarf,1.1,{beard:false,witness:name,register:false});
      m.position.set(x,0,z);api.add(m);return m;
    };
    const daughter=REEDS.daughter=woman('Pharaoh’s daughter',-7.6,-31,0x853884,0xffc959);
    const mother=REEDS.mother=woman('Moses’ mother',3,-32,0x217962,0xffe5b0);
    mother.visible=false;
    const aide=REEDS.aide=woman('Attendant',-8.35,-28.8,0xc97141,0xeee8c7);
    aide.rotation.y=-1.55;
    REEDS.call=0;
    api.interact({x:-7.48,z:-30,r:2.8,label:'Miriam · Offer to find a nurse',
      available:()=>REEDS.watching&&!REEDS.call,
      use(){
        REEDS.call=1;mother.visible=true;mother.rotation.y=-1.3;
        api.toast('Pharaoh’s daughter said, “Go.” Find your mother on the right.',4200);
        api.sfx('page');
      }});
    api.interact({x:3,z:-32,r:2.6,label:'Call Moses’ mother to the river',
      available:()=>REEDS.call===1,
      use(){
        REEDS.call=2;api.toast('His mother came. Pharaoh’s daughter asked her to nurse the baby.',4600);
        api.bell(1);
      }});
    api.tree(13,31,1.2);api.tree(14,-25,1.4);api.armor('sandals',0,38);
    api.fragment({x:-12,z:18,y:-.2,net:true});
    // Optional shared reed footbridge; solo Builder can pin the two separate supports.
    REEDS.bridge=api.box({x:7,z:-5,w:3.2,d:4.6,h:.22,y:.1,hidden:true,color:0xbc9c62,tex:'wood',house:false});
    [[5.3,-1],[8.7,-1]].forEach(([x,z])=>{const pad=api.zone({x,z,r:1,time:999,color:0xe7ba63});const s={x,z,pad,latched:false};REEDS.pads.push(s);
      api.interact({x,z,r:1.2,label:'Pin reed bridge support',can:p=>p.role.strong?true:REEDS.live?'Step on both rings within five seconds.':'The Builder can pin a support; teammates can stand on both rings.',use(){s.latched=true;pad.show(false);this.remove();api.sfx('rope');}});});
    api.fragment({x:7,z:-5,y:1.5});
    // Every role can hop the low lookout; the Scribe reads the tucked scroll there.
    api.stump(10,7,.7,1.1);api.stump(12.3,5,1.5,1.1);
    api.box({x:14.8,z:2.8,w:3.2,d:3.2,h:2.3,color:0xc2b696,house:false});
    REEDS.note=api.fragment({x:14.8,z:2.8,y:20});REEDS.note.mesh.visible=false;
    const note=new T.Mesh(new T.BoxGeometry(.6,.08,.5),api.mat(0xf0dfb5));note.position.set(14.8,2.42,2.8);api.add(note);
    api.interact({x:14.8,z:2.8,y:2.3,r:1.5,vRange:.8,label:'Read the tucked scroll',can:p=>p.role.id==='scribe'?true:'The Scribe can read the tucked scroll on this imagined lookout.',use(){this.remove();note.visible=false;REEDS.note.y=REEDS.note.baseY=3.5;REEDS.note.mesh.visible=true;api.sfx('page');}});
    // The optional course crosses the river on log-islands, starting on the dry bank.
    api.course([{x:-8,z:35,top:1,kind:'block'},{x:-11,z:33,top:1.4,kind:'float'},{x:-14,z:31,top:2.2,kind:'float'},
      {x:-16,z:28,top:3,kind:'crumble'},{x:-13,z:26,top:3.8,kind:'float'}]);
    api.camZone({minX:-19,maxX:-4,minZ:23,maxZ:39,yaw:-.25,height:9,back:13,focus:[-12,2,31],pull:.22});
    const start=REEDS.live?[[0,40],[-2,37],[-4,34],[-3,30],[0,27],[2,24]]:[[0,40],[0,32]];
    api.trail([...start,[0,22],[0,17],[0,13],[2,7],[0,0],[0,-5],[-1,-14],[-1,-20.3],[-3,-24],[-5,-29]],2.8);
    api.camZone({minX:-7,maxX:10,minZ:12,maxZ:23,yaw:.25,height:8,back:12,focus:[0,0,14],pull:.25});
    api.camZone({minX:-7,maxX:10,minZ:-10,maxZ:1,yaw:-.25,height:8,back:12,focus:[0,0,-8],pull:.25});
    api.camZone({minX:-9,maxX:5,minZ:-34,maxZ:-26,yaw:-.2,height:6.1,back:10,focus:[-8,.55,-30],pull:.62});
  },
  update(api,dt){
    const f=REEDS.ferry;
    if(f.state==='idle'&&!f.ready&&!api.players().some(f.above))f.ready=true;
    if(f.state==='moving'&&f.mode==='empty'&&api.players().some(f.above)){f.mode='party';f.state='waiting';}
    if(f.mode==='party'&&(f.state==='moving'||f.state==='waiting')){
      if(api.players().every(f.state==='waiting'?f.boarded:f.safe))f.state='moving';
      else {
        if(f.state==='moving'&&!f.warned){f.warned=true;api.toast('Climb back aboard. The ferry will wait.',2600);}
        f.state='waiting';
        // A whole party recovering back at its departure dock gets the empty ferry back automatically.
        if(!api.players().some(f.above)&&api.players().every(p=>f.onBank(p,f.origin))){f.target=f.origin;f.mode='empty';f.state='moving';}
      }
    }
    if(f.state==='moving'){
      const step=Math.min(Math.abs(f.target-f.z),dt*3.6);f.z+=Math.sign(f.target-f.z)*step;
      f.wheel.rotation.z-=Math.sign(f.target-f.mover.pos.z)*dt*3;
      api.players().filter(f.above).forEach(p=>p.workT=.2);
      if(Math.abs(f.target-f.z)<.001){f.z=f.target;f.ready=f.mode==='empty';f.state='idle';}
    }
    if(f.bells&&f.state==='moving'&&f.mode==='party'){
      if(!f.demo){f.demo=true;api.toast('Sway left, right, left to brush the gold bells!',2300);}
      for(const b of f.bells){
        if(b.hit||!api.activePlayers().some(p=>f.aboard(p)&&Math.hypot(p.pos.x-b.x,p.pos.z-b.z)<1.18))continue;
        b.hit=true;b.bell.material.color.setHex(0x63ebce);f.notes++;
        api.bell(2*f.notes);api.puff(b.x,1.35,b.z,0xffe4a6,5);
        if(f.notes===3){api.teamDiscovery('reed-bells','River melody');api.toast('River melody · Three bells!',1600);}
      }
    }
    f.action.z=f.mover.pos.z;
    const cable=f.rope.geometry.attributes.position;cable.setZ(1,f.mover.pos.z);cable.needsUpdate=true;
    if(!REEDS.dockReached&&api.activePlayers().some(p=>p.onGround&&Math.abs(p.pos.x)<3&&p.pos.z>74&&p.pos.z<77)){
      REEDS.dockReached=true;api.checkpoint({x:0,z:76,y:.45,label:'Reed ferry checkpoint'});
    }
    if(!REEDS.farReached&&api.activePlayers().some(p=>p.onGround&&Math.abs(p.pos.x)<3&&p.pos.z>50&&p.pos.z<54)){
      REEDS.farReached=true;api.checkpoint({x:0,z:52,y:.45,label:'Far bank checkpoint'});
    }
    if(!REEDS.entryCrossed&&api.activePlayers().some(p=>p.pos.z<46)){
      REEDS.entryCrossed=true;api.checkpoint({x:0,z:43.5,label:'Riverbank checkpoint'});api.toast('Follow the pale stones past three lookout markers. Moses stays safe in his separate basket.',3400);
    }
    if(REEDS.live&&!REEDS.bridgeOpen){
      for(const s of REEDS.pads){
        const on=api.near(s.x,s.z,1.05).some(p=>p.onGround&&Math.abs(p.pos.y)<.6);
        if(on&&!s.until)api.toast('Green for five seconds! Reach the other ring.',2200);
        if(on)s.until=api.time+5;
        if(s.until<=api.time)s.until=0;
        s.pad.ringMat.color.setHex(s.until?0x52dc79:0xe7ba63);
      }
    }
    if(!REEDS.bridgeOpen&&REEDS.pads.every(s=>s.latched||s.until||api.near(s.x,s.z,1.05).some(p=>Math.abs(p.pos.y)<.6))){REEDS.bridgeOpen=true;REEDS.bridge.show(true);REEDS.pads.forEach(s=>s.pad.show(false));api.sfx('bridge');}
    const r=REEDS;
    if(r.live&&api.taskDone('bank')){
      // Fixed basket. The attendant goes to it, the princess looks in,
      // then Miriam offers to call a nurse. It never becomes a player item.
      r.seen=(r.seen||0)+dt;
      const k=Math.min(1,r.seen/1.45),u=Math.max(0,Math.min(1,(r.seen-.67)/1.2));
      r.aide.position.x=-8.35-2.41*k;
      r.aide.position.y=-.91*k;
      r.aide.position.z=-28.8-1.06*k;
      r.daughter.position.x=-7.6-.66*u;
      r.daughter.position.z=-31+1.06*u;
      r.daughter.rotation.y=r.call===3?1.25:-1.08;
      const open=r.watching?Math.min(1,(r.lift=(r.lift||0)+dt*1.8)):0;
      r.lid.rotation.x=-open*2.45;
      r.lid.position.y=.19+Math.sin(open*Math.PI)*.36;
      r.baby.visible=open>.24;
      api.posePerson(r.aide,{dt,stride:k<1?.6:0,headPitch:.5,grip:k===1?[[0,.55,.49],[.24,.57,.59]]:null});
      api.posePerson(r.daughter,{dt,stride:u>0&&u<1?.62:0,headPitch:r.call===3?0:.45,talking:r.call===1,expression:r.call===3?'smile':'worry'});
    }
    if(!r.watching&&api.taskDone('bank')&&api.near(-5,-29,3).length){
      r.watching=true;api.task('watch');
      api.toast('The baby cried. Pharaoh’s daughter felt sorry for him. Miriam stepped forward.',3800);
    }
    if(!r.watching)return;
    if(r.live){
      r.baby.position.y=.16+.015*Math.sin(api.time*3);

      r.aide.rotation.y=-.73;
    }else{
    r.daughter.rotation.y=r.call===3?1.25:.68;
    api.posePerson(r.daughter,{dt,talking:r.call===1,expression:r.call===3?'smile':'worry'});
    api.posePerson(r.aide,{dt,headPitch:.38});
    }
    if(r.call===2){
      const m=r.mother;
      m.position.x=Math.max(r.live?-7.5:-5.7,m.position.x-dt*4.2);
      m.rotation.y=-1.16;
      api.posePerson(m,{dt,stride:1});
      if(m.position.x<=(r.live?-7.5:-5.7)){r.call=3;api.task('nurse');api.bell(2);}
    }
  },
  onPlay(api){
    REEDS.cast=api.storyCast([{name:'Miriam',robe:0x31779a,scarf:0xf1dcac,look:{age:'child',beard:false}}],{allowSwap:true});
  },
  playHint(){
    if(REEDS.ferry.bells&&REEDS.ferry.mode==='party'&&REEDS.ferry.state==='moving')return 'Brush the bells · '+REEDS.ferry.notes+'/3';
    if(REEDS.live&&REEDS.entryCrossed&&!REEDS.markers[0].done)return 'Jump up the rocks on the left to the first lookout.';
    if(REEDS.call===1)return 'Find Mother to the right of the riverbank.';
    if(REEDS.call===2)return 'Follow Mother back to Pharaoh’s daughter.';
    if(REEDS.watching&&!REEDS.call)return 'Speak to Pharaoh’s daughter beside the reeds.';
  },
  objective(api){
    if(!REEDS.entryCrossed&&api.activePlayers().every(p=>p.pos.z>=46)){
      const front=Math.min(...api.activePlayers().map(p=>p.pos.z));
      if(front>77)return[-2,1.5,78];
      if(!REEDS.farReached)return Math.abs(REEDS.ferry.z-REEDS.ferry.near)>.1&&front>74?[2.4,1.6,76]:[0,1.6,REEDS.ferry.mover.pos.z];
      return front>50?[3,1.8,49]:[0,1.4,43.5];
    }
    if(REEDS.live&&!REEDS.markers[0].done&&api.activePlayers().every(p=>p.pos.z>35))return [-2,1.5,37];
    if(REEDS.call===1)return [3,1,-32];
    if(REEDS.watching&&REEDS.call!==3)return [-7.48,1,-30];
    const z=REEDS.markers.find(s=>!s.done);return z?[z.x,z.y+1,z.z]:[-5,1,-29];},
  finale:{message:'Gather beyond the riverbank.',beacon:[0,1,-35],inZone:p=>Math.hypot(p.pos.x,p.pos.z+35)<4,
    onUpdate(api,t){if(t>.4&&!REEDS.told){REEDS.told=true;api.story([
      {art:'👩‍🍼',title:'His own mother',text:'And Pharaoh\'s daughter said to her, Go. And the maid went and called the child\'s mother.',ref:'Exodus 2:8'},
      {art:'🌿',title:'Moses is spared',text:'Moses\' mother nursed him. Later he became Pharaoh\'s daughter\'s son, and she named him Moses (Exodus 2:9–10). Pharaoh commanded death, but God preserved the child He would later send to lead Israel out of slavery.'}
    ],()=>{REEDS.end=api.time;});}return REEDS.end!==undefined&&api.time-REEDS.end>1.5;}}
};
