// Execute the worker entry point with synthetic frames. No network or camera.
const vm=require("node:vm");
const {build}=require("esbuild");
const assert=require("node:assert/strict");
(async()=>{
  const out=await build({
    entryPoints:[require.resolve("../src/engine/pose.worker.js")],bundle:true,write:false,
    plugins:[{name:"mock-model",setup(b){
      b.onResolve({filter:/^@mediapipe/},()=>({path:"fake",namespace:"model"}));
      b.onLoad({filter:/.*/,namespace:"model"},()=>({contents:"export const PoseLandmarker=self.model"}));
    }}]
  });
  const posts=[],capacities=[],delegates=[];
  let reads=0,closed=0;
  class Canvas{
    constructor(width,height){Object.assign(this,{width,height});}
    getContext(type){
      if(type==="webgl2")return {getExtension:()=>null};
      return {canvas:this,drawImage(){},getImageData(){reads++;return {data:new Uint8ClampedArray(320*180*4)}}};
    }
  }
  const self={postMessage:m=>posts.push(m),model:{async createFromOptions(v,o){
    delegates.push(o.baseOptions.delegate);
    if(o.baseOptions.delegate==="GPU")throw Error("no GPU");
    return {detectForVideo(){return {landmarks:[]}},setOptions({numPoses}){capacities.push(numPoses)}};
  }}};
  vm.runInNewContext(out.outputFiles[0].text,{self,performance,OffscreenCanvas:Canvas});
  await self.onmessage({data:{options:{baseOptions:{delegate:"GPU"}}}});
  assert.deepEqual(delegates,["GPU","CPU"]);assert.ok(posts.pop().ready);
  const sample=async(ms,options)=>{
    const frame={width:1280,height:720,close(){closed++;}};
    await self.onmessage({data:{frame,ms,id:1,seq:ms,capacity:2,...options}});
    const result=posts.pop();assert.equal(result.seq,ms);return result;
  };
  assert.equal((await sample(1,{setup:true})).width,960);
  await sample(250,{setup:true});assert.equal(reads,1);
  await sample(501,{setup:true});assert.equal(reads,2);
  assert.equal((await sample(600,{capacity:1,limit:640})).width,640);
  await sample(650,{capacity:1});assert.equal(reads,2);
  await sample(700,{cuffs:true});assert.equal(reads,3);
  assert.deepEqual(capacities,[1,2]);assert.equal(closed,6);
  console.log("Worker fallback, readback cadence, resolution, pose count, timestamps and frame disposal passed");
})().catch(e=>{console.error(e);process.exitCode=1;});
