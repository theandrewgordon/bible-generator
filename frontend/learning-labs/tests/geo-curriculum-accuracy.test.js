import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {placeQuestions} from '../geo/places.js';
import {capitalQuestions} from '../geo/capitals.js';
import {pointOnFeature} from '../geo/locations.js';

const data=JSON.parse(readFileSync(new URL('../geo/data.json',import.meta.url),'utf8'));
const all=[...data.quest,...data.compare,...placeQuestions];
const qaById=new Map(all.map(q=>[q.id,q]));
const capitalById=new Map(capitalQuestions.map(q=>[q.id,q]));

test('every published geography question has a unique ID and a defensible answer slot',()=>{
 assert.equal(all.length,726);
 assert.equal(qaById.size,726,'Duplicate geography question IDs');
 assert.equal(data.quest.length,125);
 assert.equal(data.compare.length,55);
 assert.equal(placeQuestions.length,546);
 for(const q of all){
  assert.ok(Array.isArray(q.terms)||typeof q.answer==='string',q.id+' lacks answer');
  assert.equal(q.terms?2:3,q.terms?q.terms.length:q.choices.length,q.id+' answer options');
  if(q.terms){
   assert.ok(q.explanation&&q.example,q.id+' missing comparison explanation or example');
   assert.ok(!/try explaining.*name an example/i.test(q.example),q.id+' placeholder example');
  }else{
   assert.ok(q.choices.includes(q.answer),q.id+' correct answer is not offered');
   assert.equal(new Set(q.choices.map(x=>x.trim().toLocaleLowerCase())).size,3,q.id+' duplicate answers');
   assert.equal(q.clues.length,3,q.id+' must have three clues');
   assert.ok(q.clues.every(s=>s.trim().length>=12),q.id+' empty or generic clue');
  }
 }
});

test('all 245 national and state capital stars lie inside the matching depicted country outline',()=>{
 assert.equal(capitalQuestions.length,246);
 let checked=0;
 for(const c of capitalQuestions){
  if(!c.capitalMap.marker){assert.equal(c.branch,'antarctica');continue;}
  assert.ok(pointOnFeature(c.capitalMap.outline,...c.capitalMap.marker),
   c.id+' ('+c.answer+') star lies outside its map');
  checked++;
 }
 assert.equal(checked,245);
});

test('changing political and split-capital special cases remain accurately qualified',()=>{
 const cases=[
  ['country-gq','Ciudad de la Paz',/capital of Equatorial Guinea/i],
  ['country-id','Jakarta',/capital of Indonesia/i],
  ['country-za','Pretoria',/executive capital/i],
  ['country-nl','Amsterdam',/constitutional capital/i],
  ['country-na','Yaren',/no official capital/i],
  ['country-bj','Porto-Novo',/capital of Benin/i],
  ['country-lk','Sri Jayawardenepura Kotte',/legislative capital/i],
  ['country-bo','Sucre',/constitutional capital/i],
  ['country-ch','Bern',/federal city and seat of government/i],
  ['country-ye',"Sana'a",/constitutional capital/i],
  ['country-ps','Ramallah',/Palestinian Authority administers parts/i],
  ['country-il','Jerusalem',/government designates/i],
 ];
 for(const [id,answer,wording] of cases){
  const q=capitalById.get(id);
  assert.ok(q,id+' must exist');
  assert.equal(q.answer,answer,id+' capital changed');
  assert.match(q.clues[0],wording,id+' requires nuance');
 }
});

test('corrected landform definitions cannot regress to known scientific ambiguities',()=>{
 const q=new Map(data.quest.map(x=>[x.answer,x]));
 assert.match(q.get('current').clues[0],/can reverse direction/i);
 assert.match(q.get('island').clues[1],/low-tide paths/i);
 assert.match(q.get('cave').clues[0],/large enough for a person to enter/i);
 assert.match(q.get('aquifer').clues[0],/supply water to wells or springs/i);
 assert.match(q.get('reef').clues[1],/deeper water/i);
 assert.match(q.get('meander').clues[0],/winding bend/i);
});
