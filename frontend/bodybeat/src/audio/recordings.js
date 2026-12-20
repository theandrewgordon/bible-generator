// Download only the requested song or the next one in a marathon.
export class Recordings {
  prepare(ctx,file){
    if(!file || this.pending===file || this.ready===file)return;
    this.pending=file;
    fetch("/static/labs/bodybeat/music/"+file+".mp3")
      .then(response=>{
        if(!response.ok)throw Error("Music unavailable");
        return response.arrayBuffer();
      }).then(bytes=>ctx.decodeAudioData(bytes))
      .then(buffer=>{
        if(this.pending!==file)return;
        this.buffer=buffer;
        this.ready=file;
      }).catch(()=>{}).finally(()=>{
        if(this.pending===file)this.pending=null;
      });
  }
  stop(){
    if(this.source){
      this.source.stop();
      this.source.disconnect();
      this.source=null;
    }
  }
  // Enter on a bar boundary if the connection was slow. The game never waits for audio.
  schedule(ctx,out,file,time,beat,total,first,offset,silence){
    if(!file || beat>=total)return false;
    if(this.source && this.playing===file)return true;
    if(this.source)this.source=null; // The prior leg already has a scheduled stop.

    if(this.ready!==file || (beat!==first && beat%4!==0))return false;
    const source=ctx.createBufferSource();
    source.buffer=this.buffer;
    source.loop=true;
    source.loopEnd=148;
    const volume=ctx.createGain();
    source.connect(volume);
    volume.connect(out);
    const end=time+(total-beat)*.5;
    volume.gain.setValueAtTime(0,time);
    volume.gain.linearRampToValueAtTime(.79,time+.04);
    for(const start of silence){
      if(start+6<=beat||start>=total)continue;
      volume.gain.setValueAtTime(0,time+Math.max(0,(start-beat)*.5));
      volume.gain.setValueAtTime(.79,time+(start+6-beat)*.5);
    }
    volume.gain.setTargetAtTime(0,Math.max(time,end-.25),.055);
    source.start(time,(offset+beat*.5)%148);
    source.stop(end);
    this.playing=file;
    this.source=source;
    return true;
  }
}
