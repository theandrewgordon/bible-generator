// The landing page owns the chooser. Gameplay and backups use the same SQSave instance.
(()=>{
  'use strict';
  const save=window.SQSave,open=document.getElementById('files-open');
  if(!save||!open||save.edition==='demo')return;
  const landing=!location.hash&&!new URLSearchParams(location.search).has('next');
  const dialog=document.createElement('dialog');
  dialog.id='sq-files';dialog.setAttribute('aria-labelledby','file-heading');
  const style=document.createElement('style');
  style.textContent=`
  #sq-files{width:min(770px,94vw);box-sizing:border-box;max-height:94dvh;overflow:auto;padding:clamp(13px,3vw,30px);border-radius:26px;
    border:2px solid #f5cc72;color:#fff6db;background:radial-gradient(ellipse at 50% -40%,#256873,#102c42 75%);box-shadow:0 18px 55px #0008;text-align:center;font:600 16px/1.4 system-ui}
  #sq-files::backdrop{background:#061b2fca;backdrop-filter:blur(7px)}
  #sq-files header{color:#ffda85;letter-spacing:2px;text-transform:uppercase;font-size:13px}
  #sq-files h2{margin:5px 0 16px;color:#fff5d9;font:bold clamp(24px,4vw,37px)/1.15 Georgia}
  #sq-files .picks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(125px,100%),1fr));gap:12px;margin:12px 0}
  #sq-files button{background:#154756;color:#fff7db;border-radius:16px;border:2px solid #54858c;box-shadow:0 4px #061e2c;cursor:pointer;
    font:bold 17px/1.25 system-ui;min-height:46px;min-width:0;white-space:normal;padding:12px 8px;touch-action:manipulation}
  #sq-files .pick{border-top:5px solid var(--ink);display:grid;gap:8px;align-content:start;justify-items:center}
  #sq-files button:focus,#sq-files button:hover{outline:3px solid #ffd778;outline-offset:2px;background:#206478}
  #sq-files button small{display:block;color:#d0f0e9;font:600 14px/1.35 system-ui}
  #sq-files .seal{background:var(--ink);font:700 30px/54px Georgia;width:54px;border-radius:50%;color:white;box-shadow:inset 0 0 0 3px #ffffff50;text-shadow:0 2px 3px #0006}
  #sq-files footer{color:#c7e5df;font-size:13px;margin-top:18px}
  #sq-files .go{background:#f6c764;color:#30251c;border-color:#ffdc98;margin:6px 10px;padding-inline:28px}
  #sq-files button.go:focus,#sq-files button.go:hover{outline-color:white;background:#ffe397;color:#362009}
  #sq-files .message{max-width:54ch;margin:10px auto;color:#ffdd93;font-size:14px}
  #sq-files .pick{overflow:hidden;position:relative;isolation:isolate}
  #sq-files .pick .seal{box-shadow:inset 0 0 0 3px #fff4cc88,0 3px 6px #07192c55}
  #sq-files[data-step="file"] .pick{background:linear-gradient(#245970,#113548)}
  #sq-files .vista{position:absolute;inset:0 0 auto 0;width:100%;height:68px;z-index:-1;pointer-events:none}
  #sq-files[data-step="file"] .pick:focus{border-color:#ffdc85;background:#215469}
  @media(prefers-reduced-motion:no-preference){
    #sq-files[data-step="role"] .pick:is(:hover,:focus) .seal{animation:sqSalute .58s ease-out both}
    @keyframes sqSalute{35%{transform:translateY(-5px) rotate(-12deg)}70%{transform:rotate(7deg)}100%{transform:scale(1.08)}}
  }
  @media(max-width:530px),(max-height:450px){#sq-files .vista{display:none}}
  @media(max-width:530px){#sq-files .picks{grid-template-columns:1fr}#sq-files .pick{grid-template-columns:40px 1fr;gap:4px;align-items:center;text-align:left;justify-items:start;padding:9px}
  #sq-files .seal{grid-row:1/4;width:34px;font-size:21px;line-height:34px}#sq-files .pick small{grid-column:2}}
  @media(max-height:450px) and (min-width:531px){#sq-files .seal{display:none}#sq-files h2{margin:2px}#sq-files .pick{gap:3px}#sq-files footer{margin-top:6px}}
  `;
  document.head.append(style);document.body.append(dialog);
  const colors=['#2874ce','#17836c','#9358c7','#cb7827','#ac2453'];
  let step,slot,n,roles,roster,lead,devices,box,back,notice;
  const options=()=>Array.from(dialog.querySelectorAll('button'));
  const pads=()=>Array.from(navigator.getGamepads?.()||[]).slice(0,4);
  const available=()=>pads().flatMap((g,i)=>g?.connected?['gp'+i]:[]);
  const fileKey=number=>'scrollquest.progress.v1'+(number===1?'':'.file'+number)+'.party';
  function preference(number){
    try{const p=JSON.parse(localStorage.getItem(fileKey(number)));if(Array.isArray(p)&&p.length>0&&p.length<=4)return p;}catch{}
    return [];
  }
  function node(tag,parent,text,cls){
    const el=document.createElement(tag);el.textContent=text||'';el.className=cls||'';parent.append(el);return el;
  }
  function pick(text,detail,symbol,color,run){
    const b=node('button',box,'','pick');b.style.setProperty('--ink',color);
    node('span',b,symbol,'seal').setAttribute('aria-hidden','true');node('span',b,text);
    if(detail)node('small',b,detail);b.onclick=run;return b;
  }
  function render(title,goBack){
    dialog.replaceChildren();dialog.dataset.step=step;back=goBack;
    node('header',dialog,step==='file'?'✦  Scroll Quest  ✦':'Scroll Quest   /   File '+slot);
    const heading=node('h2',dialog,title);heading.id='file-heading';heading.setAttribute('aria-live','polite');
    box=node('div',dialog,'','picks');
    notice=node('div',dialog,'','message');notice.setAttribute('role','status');
    if(back)node('button',dialog,'‹ Back').onclick=back;
    node('footer',dialog,'Arrows or stick to move  ·  A or Enter to choose  ·  B to go back');
    dialog.scrollTop=0;
  }
  function files(){
    step='file';render('Choose your save file',allowCancel?()=>dialog.close():null);
    for(let k=1;k<=3;k++){
      const data=save.filePreview(k),rows=Object.values(data.levels).filter(r=>r.done);
      const last=Array.from(document.querySelectorAll('a.level')).find(a=>a.dataset.id===data.last);
      const b=pick('File '+k,data.damaged?'Needs recovery':rows.length?rows.length+(rows.length===1?' chapter':' chapters')+'  ·  ★ '+rows.reduce((sum,r)=>sum+(r.stars||0),0):'New adventure',k,colors[k-1],()=>{
        slot=k;roster=SQ.startingRoles(data);roles=preference(k);n=roles.length||1;
        if(!allowCancel&&roles.length&&new Set(roles).size===n&&roles.every(r=>Number.isInteger(r)&&roster[r])){
          review();dialog.querySelector('.go').click();
        }else count();
      });
      // Illustrated bookmarks. No SVG focus stops in the controller grid.
      const ns='http://www.w3.org/2000/svg',picture=document.createElementNS(ns,'svg');
      picture.setAttribute('viewBox','0 0 220 68');picture.setAttribute('preserveAspectRatio','none');
      picture.setAttribute('class','vista');picture.setAttribute('aria-hidden','true');
      function mark(tag,attrs){
        const part=document.createElementNS(ns,tag);
        for(const [key,value] of Object.entries(attrs))part.setAttribute(key,value);
        picture.append(part);
      }
      const [sky,haze,ridge,front]=[['#f5bb68','#f9dd91','#af634a','#45354a'],['#67cec8','#c0efdb','#237b80','#133e52'],['#585594','#ffc99e','#413970','#201f48']][k-1];
      mark('rect',{width:220,height:68,fill:sky});
      mark('circle',{cx:k===2?47:178,cy:k===3?19:33,r:k===3?11:18,fill:haze});
      mark('path',{fill:ridge,d:'M0 43L32 18 65 43 83 31 120 53 166 27 195 44 220 20V68H0Z'});
      mark('path',{fill:front,d:['M0 33Q64 67 120 51T220 41V68H0Z','M0 52Q30 40 76 55T162 52T220 56V68H0Z','M0 40H16V28H25V42H33V22L40 12 47 22V39H63V49L119 59 159 44H179V34H190V42H200V25H220V68H0Z'][k-1]});
      if(k===1)for(const x of [15,24,41,190,203])mark('path',{fill:front,transform:'translate('+x+' '+(x%11+5)+')',d:'M-7 42L-3 33H-5L0 20 5 33H3L8 42Z'});
      if(k===2)mark('path',{fill:front,d:'M157 46H200L193 52H165ZM175 43V11L159 43ZM178 43V18L196 43Z'});
      for(const x of [9,57,68,151,210])mark('circle',{cx:x,cy:7+x%13,r:1.15,fill:'#fff5c5'});
      b.append(picture);
      if(k===2)node('small',b,'Bible order · Earn unlocks');
      if(last)node('small',b,last.firstChild.textContent.trim());
      const party=preference(k);
      if(party.length)node('small',b,party.length===1?'1 player':party.length+' players');
    }
    notice.textContent='Each file has its own chapters, treasures and arcade rewards.';
    options()[save.slot-1].focus();
  }
  function count(){
    step='count';render('How many players?',files);
    for(let k=1;k<=4;k++)pick(k===1?'Solo':k+' players','',k,colors[k-1],()=>{
      n=k;roles=roles.slice(0,n);choose(0);
    });
    options()[n-1].focus();
  }
  function choose(i){
    step='role';render('Player '+(i+1)+' · Choose a traveler',i?()=>choose(i-1):count);
    let preferred;
    roster.forEach((r,index)=>{
      if(roles.slice(0,i).includes(index))return;
      const b=pick(r.name,r.trait,['🐑','🐟','📜','🔨','🕊'][index],r.css,()=>{
        const other=roles.indexOf(index,i+1);
        if(other>=0)roles[other]=roles[i];
        roles[i]=index;
        if(i+1<n)choose(i+1);else review();
      });
      if(index===roles[i])preferred=b;
    });
    notice.textContent=roles.slice(0,i).map((r,j)=>'P'+(j+1)+' · '+roster[r].name).join('    ')||
      (roster.length===4?'The Apostle joins in World 6.':'Each traveler can be picked once.');
    (preferred||options()[0]).focus();
  }
  function review(){
    step='review';render('Ready for adventure?',()=>choose(n-1));
    const connected=available(),pool=[...connected,'kb1','kb2'];
    if(connected.includes(lead))pool.unshift(...pool.splice(pool.indexOf(lead),1));
    devices=roles.map((_,i)=>pool[i]||'waiting'+i);
    const rows=roles.map((r,i)=>pick('P'+(i+1)+' · '+roster[r].name,'','',roster[r].css,()=>{
      const list=[...available(),'kb1','kb2'],next=list[(list.indexOf(devices[i])+1)%list.length],other=devices.indexOf(next);
      if(other>=0)devices[other]=devices[i];
      devices[i]=next;labels();
    }));
    function labels(){
      rows.forEach((b,i)=>{
        const dev=devices[i];
        b.querySelector('.seal').textContent=i+1;
        const label=b.querySelector('small')||node('small',b);
        label.textContent=dev==='kb1'?'WASD / Touch':dev==='kb2'?'Arrow keys':dev.startsWith('gp')?'Controller '+(+dev.slice(2)+1):'Join in lobby';
      });
      notice.textContent=devices.some(d=>d.startsWith('waiting'))?'Press a button on another controller to connect it, or join in the chapter lobby.':'Select a traveler above to change their controls.';
    }
    labels();
    const go=node('button',dialog,'To the islands  ›','go');dialog.insertBefore(go,dialog.querySelector('footer'));
    go.onclick=()=>{
      const gp=pads();
      const list=roles.map((role,i)=>({role,device:devices[i]}));
      while(list.length<4)list.push(null);
      try{
        if(devices.some(d=>d.startsWith('gp')&&!gp[d.slice(2)]?.connected)||devices[0].startsWith('waiting'))return review();
        save.choose(slot);
        try{
          const key=k=>save.sessionKey(k,slot);
          sessionStorage.setItem(key('setup'),JSON.stringify(list));
          sessionStorage.setItem(key('chosen'),JSON.stringify(gp.map(g=>g?.id??null)));
          for(const k of ['padReturn','menuPad','arcadeParty','retry'])sessionStorage.removeItem(key(k));
        }catch(e){save.choose(save.slot);throw e;}
      }catch{
        notice.textContent='This browser blocked save selection. Allow site storage or continue with File '+save.slot+'.';
        go.textContent='Continue with File '+save.slot;go.onclick=()=>dialog.close();return;
      }
      try{localStorage.setItem(fileKey(slot),JSON.stringify(roles));}catch{}
      if(save.slot!==slot){history.replaceState(null,'','#home');location.reload();return;}
      dialog.close();update();SQMenu.showHome();
    };
    go.focus();
  }
  function update(){open.hidden=false;open.textContent='File '+save.slot+' · Change file or players';}
  let allowCancel=false;
  function show(event){allowCancel=!!event;lead=null;dialog.showModal();files();}
  function move(d){
    const buttons=options(),i=buttons.indexOf(document.activeElement);
    buttons[(i+d+buttons.length)%buttons.length]?.focus();
  }
  window.SQFiles={get active(){return dialog.open;},pad(i,s,old){
    if(step==='review'&&s.a&&!old.a&&devices.some(d=>d.startsWith('waiting'))&&!devices.includes('gp'+i)){review();return;}
    if(s.a&&!old.a){if(step==='file')lead='gp'+i;document.activeElement?.click();}
    else if(s.back&&!old.back)back?.();
    else if(s.left&&!old.left||s.up&&!old.up)move(-1);
    else if(s.right&&!old.right||s.down&&!old.down)move(1);
  }};
  dialog.oncancel=e=>{e.preventDefault();back?.();};
  document.addEventListener('keydown',e=>{
    if(!dialog.open)return;
    e.stopImmediatePropagation();
    if(e.key==='Tab')return;
    e.preventDefault();if(e.repeat)return;
    if(['Escape','Backspace'].includes(e.key))back?.();
    else if(['ArrowLeft','ArrowUp'].includes(e.key))move(-1);
    else if(['ArrowRight','ArrowDown'].includes(e.key))move(1);
    else if(['Enter',' '].includes(e.key))document.activeElement?.click();
  },true);
  open.onclick=show;
  document.addEventListener('DOMContentLoaded',()=>{update();if(!landing)return;
    try{
      const party=JSON.parse(sessionStorage.getItem(save.sessionKey('setup')));
      if(party?.[0]&&sessionStorage.getItem(save.sessionKey('chosen')))return;
    }catch{}
    show();});
})();
