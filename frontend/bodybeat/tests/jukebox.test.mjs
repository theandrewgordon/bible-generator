import {test} from "node:test";
import assert from "node:assert/strict";
import {linkSong,addSong,chooseSong,favorite,songsFor,removeSong,selectedSong,courseCue,surprise} from "../src/storage/jukebox.js";
import {stable} from "../src/storage/stable.js";
import {award} from "../src/storage/family.js";
const a="abcdEFGH123",b="ZYX1234_ab8";
const family={players:[{name:"Sun",rideStars:10},{name:"Sky"}],turn:0};
test("a shared playlist link selects just the video, never a lookalike host",()=>{
  for(const url of ["https://youtu.be/"+a,"https://music.youtube.com/watch?v="+a+"&list=PL123456789","https://youtube.com/shorts/"+a])assert.equal(linkSong(url).id,a);
  assert.equal(linkSong("https://youtube.com.example.com/watch?v="+a),null);
  assert.equal(linkSong("https://youtube.com/playlist?list=PL123456789"),null);
});
test("each profile remembers its own song and hearts, family removals clear both",()=>{
  let f=favorite(addSong(family,{id:a,title:"First"}),a);
  f=addSong({...f,turn:1},{id:b,title:"Second"});
  assert.equal(selectedSong(f).id,b);
  assert.equal(songsFor(f)[0].id,b);
  assert.equal(songsFor({...f,turn:0})[0].id,a);
  assert.equal(selectedSong({...f,turn:0}).id,a);
  f=removeSong(chooseSong(f,a),a);
  assert.ok(f.players.every(p=>!p.song&&!p.favorites.includes(a)));
  assert.equal(award(f,[],{}).songs.length,1);
});
test("surprise rotates worlds and respects owned characters and favorites",()=>{
  let f=favorite(addSong(addSong(family,{id:a}),{id:b}),a);
  for(let i=0;i<100;i++){
    const next=surprise(f);
    assert.notEqual(f.lastSurprise,next.lastSurprise);
    assert.equal(next.players[0].mount,stable(next.players[0]).chosen.name);
    assert.equal(next.players[0].song,a);
    f=next;
  }
});
test("slow and fast maps keep all 19 obstacles in the 40 second adventure",()=>{
  for(const bpm of [65,93,120,167]){
    const map={beats:Array.from({length:160},(_,i)=>Math.round(i*60000/bpm)),bpm,confidence:95,sections:["verse","chorus"]};
    let prev=0;
    for(let beat=4;beat<=76;beat+=4){
      const {due}=courseCue(map,3,beat);
      assert.ok(due-prev>1.49&&due<43&&Math.abs(due-3-beat*.5)<=.241);
      prev=due;
    }
  }
  assert.equal(courseCue(null,3,4).due,5);
  assert.equal(courseCue({beats:Array.from({length:32},(_,i)=>i*500),confidence:94,bpm:120,sections:["verse","chorus"]},3,4).chorus,true);
});
