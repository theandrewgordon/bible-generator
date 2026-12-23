import { test, expect } from '@playwright/test';

test('browse shows real references on demand without moving the primary action', async ({page}) => {
  await page.setViewportSize({width: 360, height: 770});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/browse.html');
  const pack = page.locator('.bundle-card').filter({hasText:'Words of comfort'});
  const preview = pack.locator('.bundle-peek summary');
  const free = page.getByRole('link', {name:'Try free'});
  const rect = await free.boundingBox();
  await expect(pack.locator('.bundle-peek ol')).toBeHidden();
  await preview.focus();
  await page.keyboard.press('Enter');
  await expect(pack.locator('.bundle-peek li')).toHaveText(['Psalm 23:1', 'Isaiah 41:10', 'Matthew 11:28']);
  await expect(pack.locator('.bundle-peek li').first()).toHaveCSS('animation-name','none');
  expect((await free.boundingBox()).y + await page.evaluate(()=>scrollY)).toBeCloseTo(rect.y);
  const all = page.getByRole('link',{name:/See all 5/});
  await expect(all).toHaveAttribute('href', /#verses-heading$/);
  await all.focus();
  await page.keyboard.press('Escape');
  await expect(preview).toBeFocused();
  await expect(pack.locator('.bundle-peek ol')).toBeHidden();
});

test('previewing passages keeps the entire row of bundle actions in place',async ({page})=>{
  await page.setViewportSize({width:1280,height:800});
  await page.goto('/browse.html');
  await page.evaluate(()=>document.fonts.ready);
  const cards=page.locator('.bundle-card:visible');
  await expect(cards).toHaveCount(3);
  const positions=()=>cards.evaluateAll(rows=>rows.map(row=>{
    const actions=row.querySelector('.bundle-card__actions').getBoundingClientRect();
    const preview=row.querySelector('summary').getBoundingClientRect();
    return [actions.x+scrollX,actions.y+scrollY,preview.y+scrollY];
  }));
  const initial=await positions();
  expect(new Set(initial.map(([x])=>x)).size).toBe(3);
  for(const [index,open] of [[0,1],[1,2],[0,1],[1,0]]){
    const summary=cards.nth(index).locator('summary');
    await summary.press('Enter');
    await expect(page.locator('.bundle-peek[open]')).toHaveCount(open);
    expect(await positions()).toEqual(initial);
  }
});

test('favorites acknowledge only one save and keep focus when a filtered item disappears', async ({page}) => {
  const calls = [];
  let finish;
  await page.route('**/__api/toggle_favorite', async route => {
    const request = route.request();
    expect(request.headers()['x-csrftoken']).toBe('fixture-token');
    const {favorite} = request.postDataJSON();
    calls.push(favorite);
    if (calls.length===1) await new Promise(resolve => {finish=resolve;});
    await route.fulfill({json:{ok:true,favorite}});
  });
  await page.goto('/history.html');
  await page.locator('#recentBtn').click();
  const save=page.locator('.fav-btn[data-file="file0.pdf"]');
  await save.focus();
  await save.press('Enter');
  await expect(save).toHaveText('Saving…');
  await save.dispatchEvent('click');
  await expect.poll(()=>calls.length).toBe(1);
  await expect(save).toHaveAttribute('aria-pressed','false');
  finish();
  await expect(save).toHaveText('Saved');
  await expect(save).toHaveAttribute('aria-pressed','true');
  await page.locator('#favBtn').click();
  await expect(page.locator('#resultCount')).toHaveText('1 shown');
  await save.focus();
  await save.press('Space');
  await expect(page.locator('#savedFilter button')).toBeFocused();
  await expect(page.locator('#noResults')).toBeVisible();
  await page.locator('#savedFilter button').click();
  await expect(save).toHaveText('Save');
  expect(calls).toEqual([true,false]);
});

test('a failed favorite stays actionable without claiming a save', async ({page}) => {
  let attempts = 0;
  await page.route('**/__api/toggle_favorite', route => route.fulfill([
    {contentType:'text/html',body:'Sign in'},
    {json:{ok:true,favorite:false}},
    {status:503,json:{ok:false}},
    {json:{ok:true,favorite:true}},
  ][attempts++]));
  await page.goto('/history.html');
  await page.locator('#recentBtn').click();
  const save=page.locator('.fav-btn').first();
  for (let i=0;i<3;i++) {
    await save.click();
    await expect(save).toHaveText('Save');
    await expect(save).toBeEnabled();
    await expect(page.locator('.favorite-error').first()).toBeVisible();
  }
  await save.click();
  await expect(save).toHaveText('Saved');
  await expect(page.locator('.favorite-error').first()).toBeHidden();
});

function beeState(index = 0, score = 0) {
  return {
    phase:'question', question_index:index, question_total:5, translation:'WEB',
    team_mode:true, scoring_style:'cooperative', family_goal:100, family_score:score,
    teams:[{id:'gold', color:'gold', name:'Gold', players:1, score}],
    players:[{id:'p1',name:'Ari',team_id:'gold',score,connected:true}],
    answered_player_ids:[], viewer:{can_answer:true,has_answered:false,answer:null},
    question:{mode:'reference',label:'Find the verse',prompt:'Who is my shepherd?',choices:['The Lord','David']},
  };
}

async function beePage(page, role) {
  await page.route('**/api/family-bible-bee/rooms/DEMO', route => route.fulfill({json:beeState()}));
  await page.route('**/DEMO/heartbeat', route => route.fulfill({json:{ok:true}}));
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now()+1000));
  await page.goto('/bee-'+role+'.html');
  await expect(page.getByText('Who is my shepherd?')).toBeVisible();
}

test('Bible Bee locks once after acknowledgment, retries and keeps the reveal separate',async ({page}) => {
  let attempts = 0, release;
  await page.route('**/DEMO/answer',async route=>{
    expect(route.request().postDataJSON()).toEqual({choice:1});
    if (++attempts===1) {
      await new Promise(resolve=>{release=resolve;});
      return route.fulfill({status:503,json:{error:'Please try again'}});
    }
    return route.fulfill({json:{ok:true}});
  });
  await beePage(page,'player');
  await page.locator('[data-choice="1"]').click();
  await page.locator('#confirm-answer').evaluate(el=>{el.click();el.click();});
  await expect(page.locator('.answer-lock')).toHaveText('Sending your answer…');
  await expect(page.locator('[data-choice="0"]')).toBeDisabled();
  await expect(page.locator('.answer-lock svg')).toHaveCount(0);
  await expect.poll(()=>attempts).toBe(1);
  release();
  await expect(page.locator('#confirm-answer')).toBeEnabled();
  await page.locator('#confirm-answer').click();
  await expect(page.locator('.answer-lock svg')).toBeVisible();
  await expect(page.locator('.answer-feedback.good,.answer-feedback.try,.revealed-verse')).toHaveCount(0);
  expect(attempts).toBe(2);
});

test('the lobby marks only a new arrival and confirms both paired phones',async ({page})=>{
  await beePage(page,'display');
  const show=(next,resumed=false)=>page.evaluate(([s,r])=>render(s,r),[next,resumed]);
  const lobby={...beeState(),phase:'lobby',control_mode:'hosted',deck_name:'Family favorites'};
  await show(lobby);
  const names=page.locator('[data-lobby-player]');
  await expect(names).toHaveText(['Ari']);
  await expect(page.locator('.bee-joined')).toHaveCount(0);
  lobby.players.push({id:'p2',name:'Sam',team_id:'gold',connected:true});
  await show(lobby);
  await expect(names).toHaveText(['Ari','Sam']);
  await expect(page.locator('.bee-joined')).toHaveText('Sam');
  await show(lobby);
  await expect(page.locator('.bee-joined')).toHaveCount(0);
  lobby.control_mode='team_auto';
  lobby.controller_status={gold:true,blue:false};
  await show(lobby,true);
  await expect(page.locator('.bee-joined')).toHaveCount(0);
  await expect(page.locator('.display-count')).toContainText('1 of 2');
  lobby.controller_status.blue=true;
  await show(lobby);
  await expect(page.locator('.display-lobby h1')).toHaveText('Everyone’s ready!');
  await expect(page.locator('.display-count.bee-joined')).toContainText('2 of 2');
  await show(lobby);
  await expect(page.locator('.bee-joined')).toHaveCount(0);
});

test('Bee TV distinguishes a miss, partial credit, a goal, a replay and the finale',async ({page})=>{
  await beePage(page,'display');
  const show = (state,resumed=false)=>page.evaluate(([next,resuming])=>render(next,resuming),[state,resumed]);
  function result(index,score,correct,partial=false) {
    const s=beeState(index,score);
    s.phase='reveal';
    s.last_result={correct,oral_judgments:partial?{p1:'almost'}:{}};
    Object.assign(s.question,{correct:0,reference:'Psalm 23:1',answer_text:'The Lord is my shepherd.'});
    return s;
  }
  const paper=page.locator('.spark-shower');
  const bump=page.locator('.display-team-card .bump');
  await expect(page.locator('.display-reveal,.correct-answer,.spark-shower')).toHaveCount(0);
  await show(result(0,5,0));
  await expect(page.locator('.display-reveal')).toContainText('Psalm 23:1');
  await expect(page.locator('.display-topline')).toContainText('Let’s read it together');
  await expect(bump).toHaveCount(0);
  await expect(paper).toHaveCount(0);
  await show(beeState(1,5));
  await show(result(1,35,0,true));
  await expect(page.locator('.display-topline')).toContainText('Almost there!');
  await expect(bump).toHaveText('35');
  await expect(paper).toHaveCount(0);
  await show(beeState(2,35));
  await show(result(2,105,1));
  await expect(bump).toHaveText('105');
  await expect(paper).toHaveCount(1);
  await show(result(2,105,1));
  await expect(page.locator('.spark-shower,.bump')).toHaveCount(0);
  await show(beeState(3,35));
  await show(result(3,105,1),true);
  await expect(page.locator('.spark-shower,.bump')).toHaveCount(0);
  await show({...beeState(3,105),phase:'finished'});
  await expect(paper).toHaveCount(1);
  await show({...beeState(3,105),phase:'finished'});
  await expect(paper).toHaveCount(0);
  await expect(page.locator('.display-final')).toHaveCSS('position','relative');
  expect(await page.locator('.display-final').evaluate(el=>getComputedStyle(el,'::before').display)).toBe('none');
  const asSolo=s=>({...s, teams:[],team_mode:false});
  await show(asSolo(beeState(0,0)));
  await show(asSolo(result(0,25,1)));
  await expect(page.locator('[data-bee-total].bump')).toHaveText('25');
  const twoTeams=(s,blue)=>{
    s.teams.push({id:'blue',color:'blue',name:'Blue',score:blue,players:1});
    s.players.push({id:'p2',team_id:'blue',name:'Sam',score:blue});
    if(s.last_result)s.last_result.correct_players=['p1'];
    return s;
  };
  await show(twoTeams(beeState(1,25),0));
  await show(twoTeams(result(1,50,1),5));
  await expect(bump).toHaveText('50');
  await expect(page.locator('.team-blue strong')).toHaveText('5');
  await page.emulateMedia({reducedMotion:'reduce'});
  // Wait for the browser to deliver its media change, even with the game
  // clock paused. The existing score must settle before the next question.
  await expect.poll(()=>page.evaluate(()=>GameStage.quietMotion())).toBe(true);
  await expect(bump).toHaveCount(0);
  await expect(page.locator('.team-gold strong')).toHaveText('50');
  await show(beeState(4,35));
  await show(result(4,105,1));
  await expect(page.locator('.spark-shower,.bump')).toHaveCount(0);
  await expect(page.locator('.display-team-card strong')).toHaveText('105');
});

test('classic Family Game Night celebrates a shared milestone only once',async ({page})=>{
  await beePage(page,'display');
  const show=(round,phase,points,resumed=false)=>page.evaluate(([round,phase,points,resumed])=>{
    // Use the same display controller with a fresh stage, as the classic
    // game does on every poll. A replay may have the same recorded score.
    const stage=document.querySelector('.display-stage');
    stage.replaceChildren();
    GameStage.render({round_index:round,phase,teams:[],players:[],family:{},
      family_goal:100,family_score:points,scoring_style:'cooperative',
      last_result:{outcome:'correct'}},'act',resumed);
  },[round,phase,points,resumed]);
  const paper=page.locator('.spark-shower');
  await show(0,'round',0);
  await show(0,'reveal',50);
  await expect(paper).toHaveCount(0);
  await show(1,'round',50);
  await show(1,'reveal',100);
  await expect(paper).toHaveCount(1);
  const motion=page.getByRole('button',{name:'Reduce motion'});
  await motion.click();
  await expect(paper).toHaveCount(0);
  await motion.click();
  await expect(paper).toHaveCount(0);
  await show(1,'reveal',100);
  await expect(paper).toHaveCount(0);
  await show(1,'finished',100);
  await expect(paper).toHaveCount(1);
  await show(1,'finished',100,true);
  await expect(paper).toHaveCount(0);
});

test('a completed task keeps Undo in reach and a stale save cannot acknowledge the undo',async ({page})=>{
  const data={revision:1, family:{configured:true,name:'Our family',people:[]}, today:'2026-12-23',
    items:['Feed dog','Water plants'].map((title,i)=>({title,id:'item-'+i,status:'open',area:'home',priority:'normal',due_date:'2026-12-23',created_at:'2026-12-22T10:00:0'+i}))};
  const updates=[];
  let release;
  await page.route('**/__api/weekflow.today_state',async route=>{
    if(route.request().method()==='GET')return route.fulfill({json:data});
    updates.push(route.request().postDataJSON());
    if(updates.length===1)await new Promise(resolve=>{release=resolve;});
    if(updates.length===2)return route.fulfill({contentType:'text/html',body:'Login required'});
    return route.fulfill({json:{revision:updates.length+1}});
  });
  await page.goto('/weekflow.html');
  const feed=page.getByRole('button',{name:'Complete Feed dog',exact:true});
  await feed.focus();
  await feed.press('Enter');
  const undo=page.getByRole('button',{name:'Undo completion of Feed dog'});
  await expect(undo).toBeFocused();
  await expect.poll(()=>updates.length).toBe(1);
  await undo.press('Enter');
  await expect(feed).toBeFocused();
  await expect(page.locator('#dueTodayCount')).toHaveText('2');
  release();
  await expect(page.locator('#saveStatus')).toContainText('retry automatically');
  expect(updates.map(u=>[u.revision,u.items[0].status])).toEqual([[1,'completed'],[2,'open']]);
  await page.evaluate(()=>window.dispatchEvent(new Event('online')));
  await expect(page.locator('#saveStatus')).toHaveText('Saved to your family list');
  expect(updates[2].revision).toBe(2);
});

test('checking two tasks in a row leaves the next target in place',async ({page})=>{
  const today='2026-12-23';
  const data={revision:1,today,family:{configured:true,name:'Our family',people:[]},
    items:['Feed dog','Water plants','Fold towels'].map((title,i)=>({
      title,id:'item-'+i,status:'open',area:'home',priority:'normal',due_date:today,created_at:'2026-12-22T10:00:0'+i,
    }))};
  await page.route('**/__api/weekflow.today_state',route=>{
    const req=route.request();
    return route.fulfill({json:req.method()==='GET'?data:{revision:req.postDataJSON().revision+1}});
  });
  await page.goto('/weekflow.html');
  const check=title=>page.getByRole('button',{name:'Complete '+title,exact:true});
  const last=check('Fold towels');
  await expect(last).toBeVisible();
  // Center the group. A top-aligned first checkbox can be clipped by a
  // fraction of a pixel, making WebKit scroll before pointerdown.
  await check('Water plants').evaluate(button=>button.scrollIntoView({block:'center',behavior:'instant'}));
  const scroll=await page.evaluate(()=>window.scrollY);
  const y=(await last.boundingBox()).y;
  for(const title of ['Feed dog','Water plants']){
    await check(title).click();
    await expect(page.getByRole('button',{name:'Undo completion of '+title})).toBeFocused();
    expect(await page.evaluate(()=>window.scrollY)).toBe(scroll);
    expect((await last.boundingBox()).y).toBeCloseTo(y,0);
    await expect(page.locator('.wft-mark.just-finished')).toHaveCount(1);
  }
  await page.getByRole('button',{name:'Undo completion of Feed dog'}).click();
  await expect(check('Feed dog')).toBeFocused();
  await expect(page.getByRole('button',{name:'Undo completion of Water plants'})).toBeVisible();
  await expect(page.locator('.wft-mark.just-finished')).toHaveCount(0);
  expect((await last.boundingBox()).y).toBeCloseTo(y,0);
});

test('builder keeps the passage and only marks the steps already completed',async ({page})=>{
  await page.goto('/gathering.html');
  await page.locator('[name=verse]').fill('John 3:16');
  await page.getByRole('button',{name:'Continue to printables'}).click();
  await expect(page.locator('.gathering-passage')).toContainText('John 3:16');
  await expect(page.locator('.gathering-steps svg')).toHaveCount(1);
  await page.getByRole('button',{name:'Continue to review'}).click();
  await expect(page.locator('.gathering-steps svg')).toHaveCount(2);
  await page.getByRole('button',{name:/Passage, step completed/}).click();
  await expect(page.locator('.gathering-steps svg')).toHaveCount(0);
  await expect(page.locator('[name=verse]')).toHaveValue('John 3:16');
});

test('printable game keeps ready controls tied to a valid response and clears stale previews',async ({page})=>{
  await page.goto('/games.html');
  let attempts=0, release;
  await page.route('**/games.html',async route=>{
    if(++attempts===1) await new Promise(resolve=>{release=resolve;});
    return route.fulfill({contentType:'application/pdf',body:attempts===1?'%PDF-1.7':'<html>Please sign in</html>'});
  });
  await page.locator('#confirmWords').check();
  const create=page.locator('#createGameBtn');
  await create.click();
  await expect(create).toBeDisabled();
  await expect(page.locator('#game-ready')).toContainText('Preparing the print file');
  await expect(page.locator('#game-ready a')).toHaveCount(0);
  await expect.poll(()=>attempts).toBe(1);
  release();
  await expect(page.getByRole('link',{name:'Preview file'})).toBeVisible();
  await expect(page.locator('#game-ready')).toContainText('not saved in My Library');
  await create.click();
  await expect(page.locator('#game-ready [role=alert]')).toContainText('No usable game');
  await expect(page.locator('#game-ready a')).toHaveCount(0);
  await expect(create).toBeEnabled();
});
