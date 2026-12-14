import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeLocationRows,locationMaps,pointOnFeature,questionGeography} from '../geo/locations.js';
import {placeQuestions} from '../geo/places.js';
import closeups from '../geo/location-insets.json' with {type:'json'};

// This tests the actual polygons and visible numbered marks, rather than only
// matching a capital/coordinate string in two related data files.
const playable=placeQuestions.filter(q=>q.id.startsWith('location-')||q.id.startsWith('island-chain-'));

test('country/state atlas coordinates point to their own geographic outline',()=>{
 let groundLocations=0,insetOnly=0;
 for(const [branch,rows] of Object.entries(completeLocationRows)){
  for(const row of rows){
   const point=locationMaps[branch].points[row.name];
   if(!point){
    assert.ok(closeups[row.name],`No land outline or inset for ${row.name}`);
    insetOnly++;continue;
   }
   const [shape,x,y]=point;
   assert.equal(shape,row.code,`Wrong territory outline for ${row.name} in ${branch}`);
   assert.ok(locationMaps[branch].paths[shape],`Missing outline for ${row.name}`);
   assert.ok(Number.isFinite(x)&&Number.isFinite(y),`Non-numeric pin for ${row.name}`);
   assert.ok(pointOnFeature(locationMaps[branch].paths[shape],x,y),`Pin falls off ${row.name}'s land`);
   groundLocations++;
  }
 }
 assert.equal(groundLocations,216);
 assert.equal(insetOnly,29);
});

test('every playable map question has three numbered visible pins on their actual shapes',()=>{
 assert.equal(playable.length,210);
 const ids=new Set();
 for(const q of playable){
  assert.ok(!ids.has(q.id),`Repeated geography question ID ${q.id}`);
  ids.add(q.id);
  const correctLocation=q.locations[Number(q.answer)-1];
  assert.equal(correctLocation,q.islandGroup?q.locations[Number(q.answer)-1]:q.target);
  const scene=questionGeography(q);
  assert.equal(scene.view.length,4);
  assert.ok(scene.view.every(Number.isFinite));
  const pins=scene.panels.flatMap(panel=>(panel.numbered||[]).map(pin=>({pin,panel})));
  assert.deepEqual(pins.map(({pin})=>String(pin.number)).sort(),['1','2','3'],q.id);
  for(const {pin,panel} of pins){
   assert.ok(panel.paths[pin.id],`No recognizable landform for ${q.id}, marker ${pin.number}`);
   assert.ok(pointOnFeature(panel.paths[pin.id],pin.x,pin.y),
    `Marker ${pin.number} lies outside its displayed landform: ${q.id}`);
  }
 }
});
