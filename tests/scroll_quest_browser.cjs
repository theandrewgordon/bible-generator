'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{spawn}=require('node:child_process');
const {chromium}=require(process.env.SCROLL_QUEST_PLAYWRIGHT||'../frontend/node_modules/playwright');
const root=path.resolve(__dirname,'..');

// Use a separate, disposable account store for the fully unlocked roster.
// The host toolbar makes the available height smaller than the phone screen.
async function checkTravelerChoices(browser,base){
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 try{
  await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  await page.addInitScript(()=>{
   const pads=[0,1,2,3].map(index=>({index,connected:true,id:'Pad '+index,mapping:'standard',
    axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}));
   window.testPads=pads;
   Object.defineProperty(navigator,'getGamepads',{value:()=>window.testPads});
  });
  await page.goto(base+'/labs/scroll-quest/play');
  const frame=page.frames().find(f=>f.url().includes('/bundle/index.html'));
  await frame.waitForSelector('#sq-files[open]');
  const press=(i,key='a')=>frame.evaluate(([i,key])=>SQFiles.pad(i,{[key]:true},{}),[i,key]);
  const step=()=>frame.locator('#sq-files').getAttribute('data-step');
  const picks=frame.locator('#sq-files .pick');
  await frame.evaluate(()=>{window.savedPads=window.testPads;window.testPads=[];});
  await picks.first().tap();await picks.first().tap();
  assert.equal(await step(),'role');
  assert.match(await frame.locator('#sq-files footer').innerText(),/tap a traveler/i);
  await frame.locator('#sq-files > button').tap();
  assert.equal(await step(),'count','Solo Back should retrace the touch path without controller pairing');
  await frame.locator('#sq-files > button').tap();
  await frame.evaluate(()=>{window.testPads=window.savedPads;});
  // Reopen the file list to read the updated save preview.
  await frame.evaluate(()=>SQSave.write({levels:{},apostleUnlocked:true}));
  await press(1);await press(1,'back');await press(1);
  await frame.locator('#sq-files[data-step=count] .pick').nth(3).click();
  const order=[1,0,3,2];
  for(const pad of order)await press(pad);
  for(const [turn,pad] of order.entries()){
   const choices=frame.locator('#sq-files[data-step=role] .pick');
   assert.equal(await choices.count(),5-turn);
   const current=()=>frame.evaluate(()=>[document.getElementById('file-heading').innerText,document.activeElement.innerText]);
   const before=await current();
   assert.ok(before[0].startsWith('P'+(turn+1)+' · Controller '+(pad+1)));
   for(const other of order.filter(i=>i!==pad)){
    for(const key of ['right','a','back'])await press(other,key);
    assert.deepEqual(await current(),before,'Only the current player can change a traveler or go back');
   }
   if(turn===1){
    await press(pad,'back');
    assert.match((await current())[0],/^P1 /);
    await press(order[0]);
    assert.deepEqual(await current(),before,'The active player can undo and resume the previous choice');
   }
   for(const [width,height] of [[320,680],[568,320],[640,320],[761,320],[844,390],[1920,1080]]){
    await page.setViewportSize({width,height});
    await frame.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const overflow=await frame.locator('#sq-files').evaluate(box=>({
     width:box.scrollWidth-box.clientWidth,height:box.scrollHeight-box.clientHeight,
     clipped:[...box.querySelectorAll('button,small,.seats span')]
      .filter(el=>el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1)
      .map(el=>el.textContent.trim().slice(0,40))
    }));
    assert.deepEqual(overflow,{width:0,height:0,clipped:[]},
     'All travelers, seats and Back should fit for P'+(turn+1)+' at '+width+'×'+height+' '+JSON.stringify(overflow));
   }
   await press(pad);
  }
  await frame.waitForSelector('#sq-files[data-step=review]');
  console.log('PASS four players can see all available travelers, seats and Back in the embedded game');
 }finally{await page.close();}
}

(async()=>{
 const server=spawn(process.env.BROWSER_TEST_PYTHON||'python3',[path.join(__dirname,'scroll_quest_server.py')],{cwd:root,env:process.env});
 let logs='';server.stderr.on('data',b=>logs+=b);
 let browser;
 try{
  const base=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Server did not start: '+logs)),20000);
   let output='';server.stdout.on('data',b=>{output+=b;const found=output.match(/SCROLL_QUEST_URL=(http:\/\/127\.0\.0\.1:\d+)/);if(found){clearTimeout(timer);resolve(found[1]);}});
   server.on('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code+': '+logs));});
  });
  browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
  await checkTravelerChoices(browser,base);
  const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage(),errors=[];
  // Isolate pointer tests from live gamepads on the machine running Chromium.
  await page.addInitScript(()=>Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPads||[]}));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/.test(m.text()))errors.push(m.text());});
  await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  // The owner must be recognized even when another cookie precedes it.
  await context.addCookies([{name:'sq_test_account',value:'first@example.test',url:base}]);
  await page.goto(base+'/labs/scroll-quest');
  if(process.env.SCROLL_QUEST_SCREENSHOT)await page.screenshot({path:process.env.SCROLL_QUEST_SCREENSHOT+'-landing.png',fullPage:true});
  await page.getByRole('link',{name:'Play Scroll Quest',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow?.SQSave);
  let frame=page.frames().find(f=>f.url().includes('/bundle/index.html'));
  await frame.waitForFunction(()=>window.SQSave);
  if(process.env.SCROLL_QUEST_SCREENSHOT)await page.screenshot({path:process.env.SCROLL_QUEST_SCREENSHOT+'-play.png'});
  async function pickFile(file){
   await frame.locator('#sq-files[open] .pick').nth(file-1).click();
   await frame.waitForSelector('#sq-files[open][data-step=count]');
   assert.equal(await frame.evaluate(()=>document.activeElement.textContent.includes('Solo')),true);
   await frame.locator('#sq-files .pick').first().click();
   await frame.locator('#sq-files .pick').first().click();
   await frame.locator('#sq-files .go').click();
   await frame.waitForFunction(number=>window.SQSave?.slot===number&&!!document.querySelector('#files-open:not([hidden])')&&!window.SQFiles?.active,file);
  }
  // Pair in the opposite order to the physical controller list. The same
  // device must never claim a sibling's seat, including after a disconnect.
  await frame.locator('#sq-files[open] .pick').first().click();
  await frame.locator('#sq-files[data-step=count] .pick').nth(1).click();
  const press=(i,key='a')=>frame.evaluate(([index,button])=>SQFiles.pad(index,{[button]:true},{}),[i,key]);
  const seats=()=>frame.locator('#sq-files .seats span').allTextContents();
  await frame.evaluate(()=>{window.__testPads=[0,1].map(index=>({
    index,connected:true,id:'Test '+index,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))
  }));});
  await press(1);await press(1);
  assert.deepEqual(await seats(),['P1 · ✓ Controller 2','P2 · Press A']);
  assert.match(await frame.textContent('#sq-files .owner'),/^P1/);
  await press(0);
  const assigned=['P1 · ✓ Controller 2','P2 · ✓ Controller 1'];
  assert.deepEqual(await seats(),assigned);
  assert.equal(await frame.locator('#sq-files .seats button').count(),0);
  assert.equal(await frame.locator('#sq-files .pick').evaluateAll(choices=>
   choices.filter(el=>getComputedStyle(el).outlineStyle==='solid').length
  ),1,'Only the current controller choice should have the gold focus ring');
  if(process.env.SCROLL_QUEST_SCREENSHOT)await page.screenshot({path:process.env.SCROLL_QUEST_SCREENSHOT+'-pairing.png'});
  await press(1);assert.deepEqual(await seats(),assigned);
  await press(0);assert.deepEqual(await seats(),assigned);
  await frame.evaluate(()=>{window.__testPads[1]=null;});
  await frame.click('#sq-files[data-step=review] .go');
  assert.deepEqual(await seats(),['P1 · Press A','P2 · ✓ Controller 1']);
  await press(0);assert.match(await frame.textContent('#sq-files .owner'),/^P2/);
  await frame.evaluate(()=>{window.__testPads=[];});
  await press(0,'back');await press(0,'back');
  await pickFile(1);
  assert.equal(await frame.evaluate(()=>SQSave.party().length),1);
  // Verify the real embedded map under the website's asset and save policies.
  await frame.click('#atlas-open');
  await frame.waitForSelector('#atlas-view[open]');
  assert.match(await frame.textContent('#atlas-name'),/^1-1/);
  assert.equal(await frame.isEnabled('#atlas-play'),true);
  await frame.click('#atlas-next');
  await frame.waitForFunction(()=>document.querySelector('#atlas-name').textContent.startsWith('1-2'));
  assert.equal(await frame.isDisabled('#atlas-play'),true);
  await frame.click('#atlas-music');
  await frame.waitForFunction(()=>document.querySelector('#atlas-music').getAttribute('aria-pressed')==='true');
  await page.keyboard.press('Escape');
  await frame.waitForSelector('#atlas-view',{state:'hidden'});
  await frame.waitForFunction(()=>document.querySelector('#atlas-music').getAttribute('aria-pressed')==='false');
  const first=await frame.evaluate(()=>{
   localStorage.setItem('scrollquest.order','all');localStorage.setItem('scrollquest.challenge','practice');
   SQSave.write({levels:{'1-1':{done:true,stars:2}},last:'1-1'});
   const scope=document.cookie.match(/faithsparks_labs_owner=([a-f0-9]{64})/)[1];
   return {scope,progress:SQSave.read(),key:FaithSparksLabsStorage.labsStorageKey('scrollquest.progress.v1')};
  });
  assert.equal(first.key,'faithsparks.labs.account.'+first.scope+'.scrollquest.progress.v1');
  assert.equal(first.progress.levels['1-1'].stars,2);
  for(const level of ['1-1-eden','3-2-bush','5-7-esther','8-1-pentecost','8-10-patmos','8-11-lamb','8-12-multitude','8-13-king','8-9-tree-of-life']){
   await frame.goto(base+'/labs/scroll-quest/bundle/world-'+level+'.html');
   await frame.waitForFunction(()=>window.SQ&&SQ.state.players.length>0);
   assert.notEqual(await frame.evaluate(()=>SQ.state.phase),'lobby');
   await frame.evaluate(()=>{let n=0;while(SQ.state.phase==='story'&&n++<20)SQ._nextStory();});
   await frame.waitForTimeout(250);
   assert.equal(await frame.evaluate(()=>document.getElementById('sq-error')?.textContent||null),null);
   assert(await frame.evaluate(()=>SQ.state.players[0].shadow.material.map?.isDataTexture));
   console.log('PASS protected WebGL chapter '+level);
  }
  await page.setViewportSize({width:390,height:844});
  assert((await page.locator('iframe').boundingBox()).height>600);
  const oldFrame=frame;
  const accountReload=page.waitForEvent('framenavigated',f=>f===page.mainFrame());
  await context.addCookies([{name:'sq_test_account',value:'second@example.test',url:base}]);
  // A request establishes the new account owner cookie while the old game remains open.
  assert.equal((await context.request.get(base+'/labs/scroll-quest')).status(),200);
  let stale=null;try{stale=await oldFrame.evaluate(()=>({progress:SQSave.read(),stored:localStorage.getItem('scrollquest.progress.v1')}));}catch(error){if(!/detached|destroyed|navigation|closed/i.test(error.message))throw error;}
  if(stale){assert.equal(stale.stored,null);assert(!stale.progress.levels['1-1']);}
  // Observe the actual owner-change reload instead of racing it with goto.
  await accountReload;
  await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow?.SQSave);
  frame=page.frames().find(f=>f.url().includes('/bundle/index.html'));await frame.waitForFunction(()=>window.SQSave);
  assert.equal(await frame.evaluate(()=>Object.keys(SQSave.read().levels).length),0);
  // The live account-change case was exercised above. Leave the second account's
  // page before switching back, so its cookie-change reload cannot cancel goto.
  await page.goto('about:blank');
  await context.addCookies([{name:'sq_test_account',value:'first@example.test',url:base}]);
  await page.goto(base+'/labs/scroll-quest/play');await page.waitForFunction(()=>document.querySelector('iframe')?.contentWindow?.SQSave);
  frame=page.frames().find(f=>f.url().includes('/bundle/index.html'));await frame.waitForFunction(()=>window.SQSave);
  assert.equal(await frame.evaluate(()=>SQSave.read().levels['1-1'].stars),2);
  await frame.waitForSelector('#files-open:not([hidden])');
  await frame.waitForSelector('#sq-files[open][data-step=file]');
  await pickFile(2);
  const {levels}=require('../faithsparks/content/scroll_quest/release-manifest.json');
  assert.equal(await frame.locator('a.level').count(),levels);
  assert.equal(await frame.locator('a.level.locked').count(),levels-1);
  assert.equal(await frame.locator('a.level[data-mystery]').count(),0);
  assert.equal(await frame.evaluate(()=>{sessionStorage.setItem('sq.arcadeTest','1');return SQ.arcade.testing();}),false);
  assert.equal(await frame.evaluate(()=>SQ.setting('challenge')),'adventure');
  assert.equal(await frame.evaluate(()=>Object.keys(SQSave.read().levels).length),0);
  await frame.evaluate(()=>SQSave.write({levels:{'1-1':{done:true,stars:1}}}));
  await frame.evaluate(()=>sessionStorage.removeItem('sq.arcadeTest'));
  await frame.click('#files-open');await pickFile(3);
  assert.equal(await frame.locator('a.level.locked').count(),0);
  assert.equal(await frame.evaluate(()=>Object.keys(SQSave.read().levels).length),0);
  // A returning two-player family can choose Solo without clearing progress.
  await frame.evaluate(()=>SQSave.rememberParty(1,[0,1]));
  await frame.click('#files-open');await pickFile(1);
  assert.deepEqual(await frame.evaluate(()=>SQSave.party()),[0]);
  assert.equal(await frame.evaluate(()=>SQSave.read().levels['1-1'].stars),2);
  console.log('PASS three separate files, including original progress');
  await frame.goto(base+'/labs/scroll-quest/bundle/practice.html?camp=1&plaza=1');
  await frame.waitForFunction(()=>window.SQ?.state?.players?.some(p=>p.joined));
  assert.equal(await frame.evaluate(()=>SQ.state.players.filter(p=>p.joined).length),1);
  assert.notEqual(await frame.evaluate(()=>SQ.state.phase),'lobby');
  await frame.goto(base+'/labs/scroll-quest/bundle/index.html#home');
  await frame.waitForSelector('#files-open:not([hidden])');
  assert.equal(await frame.evaluate(()=>SQFiles.active),false);
  console.log('PASS prior duo to solo at campsite and no repeated setup on return');
  // Exercise the real browser download and both Ark entries inside the account frame.
  await frame.locator('a.tile[href="#settings"]').click();
  await frame.getByRole('button',{name:'Family saves'}).click();
  const [backup]=await Promise.all([
   page.waitForEvent('download'),frame.getByText('Save a backup',{exact:true}).click()
  ]);
  assert.equal(backup.suggestedFilename(),'scroll-quest-full-backup.json');
  const saved=JSON.parse(await require('node:fs/promises').readFile(await backup.path(),'utf8'));
  assert.equal(saved.progress.levels['1-1'].stars,2);
  assert.ok(frame.url().endsWith('/bundle/index.html'));
  const map=frame.url();
  await frame.evaluate(()=>SQSave.write({w8:1,levels:{'1-1':{done:true,stars:2},'1-2':{done:true}}}));
  await frame.goto(map+'?test=ark#outings');
  await frame.locator('#outing-list .outing').filter({hasText:'The Great Ark Adventure'}).click();
  await frame.waitForFunction(()=>window.SQ?.state?.level?.title==='The Great Ark Adventure');
  assert.equal(new URL(frame.url()).searchParams.get('adventure'),'1');
  await page.addInitScript(()=>{if(location.pathname.endsWith('world-1-3-ark.html'))window.SQ_TOUCH=true;});
  await page.setViewportSize({width:568,height:390});
  await frame.goto(map+'#w1');
  await frame.locator('a.level[data-id="1-3"]').click();
  await frame.waitForFunction(()=>window.SQ?.state?.level?.title==='Two by Two');
  assert.equal(await frame.evaluate(()=>SQSave.read().levels['1-1'].stars),2);
  console.log('PASS embedded backup, extended Ark and original campaign chapter');
  // Rotate during play. On a phone the narration has to clear both the
  // action card and the onscreen buttons, even on a short landscape screen.
  await frame.waitForFunction(()=>window.SQ?.state?.players?.some(p=>p.joined));
  await frame.evaluate(()=>{
   // Walk-in courses start well before the flock. Position the traveler at
   // its original spawn so the game's own resolver draws the call control.
   const s=SQ.state;
   function advance(frames){
    for(let i=0;i<frames;i++){
     if(s.phase==='story')SQ._nextStory();
     SQ._frame(1/60);
    }
   }
   advance(80);
   if(s.approach){
    const [x,z]=s.approach.oldSpawn,p=SQ.api.players()[0];
    p.pos.set(x-2.4,SQ.api.groundAt(x-2.4,z),z);
    p.vel.set(0,0,0);p.lastSafe.copy(p.pos);
    SQ._crossApproach(p.pos);
   }
   advance(125);
  });
  await frame.waitForSelector('#sq-actions .sq-action-card');
  await frame.waitForSelector('#sq-touch .tb.jump');
  for(const viewport of [{width:568,height:390},{width:390,height:844}]){
   await page.setViewportSize(viewport);
   await frame.evaluate(()=>SQ.api.narrate('Noah did everything God commanded him to do.','Genesis 6:22'));
   await frame.waitForSelector('#sq-field-voice');
   const collisions=await frame.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const text=document.getElementById('sq-field-voice').getBoundingClientRect();
    return [...document.querySelectorAll('#sq-actions,#sq-hud,#sq-touch .tb')].filter(el=>{
     const r=el.getBoundingClientRect();
     return r.width&&getComputedStyle(el).visibility!=='hidden'&&r.left<text.right&&r.right>text.left&&r.top<text.bottom&&r.bottom>text.top;
    }).map(el=>el.id||el.dataset.b);
   });
   assert.deepEqual(collisions,[],`Caption covered controls at ${viewport.width}px`);
  }
  console.log('PASS Ark captions clear the touch controls in both orientations');
  await context.addCookies([{name:'sq_test_access',value:'free',url:base}]);
  const denied=await context.request.get(base+'/labs/scroll-quest/bundle/models/nature.js');assert.equal(denied.status(),403);
  assert.deepEqual(errors,[]);
  console.log('PASS local saves survive navigation, isolate accounts, and block stale tabs; mobile shell and asset membership gate work');
 }finally{if(browser)await browser.close();server.kill('SIGTERM');}
})().catch(e=>{console.error(e);process.exitCode=1;});
