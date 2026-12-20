import {Recordings} from "./recordings.js";
import {worlds} from "../engine/adventure.js";
import {arrange} from "./arrangement.js";
import { SAMPLE_TRACKS } from "../constants/sampleTracks";
import { analyzeLocalAudioBuffer } from "./BeatSyncEngine";

export class SoundEngine {
  constructor() {
    this.recordings=new Recordings();
    this.ctx = null;
    this.customBuffer = null;
    this.activeSource = null;
    this.schedulerTimer = null;
    this.nextNoteTime = 0;
    this.currentBeat = 0;
    this.isRunning = false;
  }

  async ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  get currentTime() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  async loadCustomAudio(file) {
    const arrayBuf = await file.arrayBuffer();
    const tempCtx = new (window.AudioContext || window.webkitAudioContext)();
    this.customBuffer = await tempCtx.decodeAudioData(arrayBuf);
    const analysis = analyzeLocalAudioBuffer(this.customBuffer);
    await tempCtx.close();
    return analysis;
  }

  clearCustomAudio() {
    this.customBuffer = null;
  }

  prepareSong(id){
    this.recordings.prepare(this.ctx,SAMPLE_TRACKS.find(track=>track.id===id)?.file);
  }

  startLoop({ route=0,remix=false,marathon=false,phase=0, total=180, silence=[], bpm, trackId = "volcano-dash", muteSynthDrums = false, latencyOffsetSec, onVisualBeat, firstBeat = 0, useCustomAudio = true }) {
    this.stopLoop();
    const beatSec = 60 / bpm;
    const startOffset = this.ctx.currentTime + 0.25;
    this.music=this.ctx.createGain();
    this.music.gain.value=.74;
    this.music.connect(this.ctx.destination);
    const defaultTrack = SAMPLE_TRACKS.find((t) => t.id === trackId) || SAMPLE_TRACKS[0];

    if(!muteSynthDrums && !useCustomAudio)
      this.prepareSong(marathon?worlds[Math.floor(firstBeat/300)]?.trackId:trackId);
    const customBuffer = useCustomAudio ? this.customBuffer : null;
    const run = this.loopGeneration;
    if (customBuffer && !muteSynthDrums) {
      this.activeSource = this.ctx.createBufferSource();
      this.activeSource.buffer = customBuffer;
      this.activeSource.loop = true;
      this.activeSource.connect(this.ctx.destination);
      this.activeSource.start(startOffset,firstBeat ? (phase+beatSec*firstBeat)%customBuffer.duration : 0);
    }

    this.nextNoteTime = startOffset+(customBuffer && !firstBeat ? phase : 0);
    this.currentBeat = firstBeat;
    this.isRunning = true;

    const tick = () => {
      if (!this.isRunning) return;
      while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
        const beatNum = this.currentBeat;
        const time = this.nextNoteTime;

        if (!customBuffer && !muteSynthDrums) {
          const leg=marathon?beatNum%300:beatNum;
          const track=marathon?SAMPLE_TRACKS.find(t=>t.id===worlds[Math.floor(beatNum/300)]?.trackId)||defaultTrack:defaultTrack;
          if(marathon && (leg===260 || beatNum===firstBeat && leg>260 && this.recordings.ready===track.file))
            this.prepareSong(worlds[Math.floor(beatNum/300)+1]?.trackId);
          if(marathon && leg===0)this.prepareSong(track.id);
          const recorded=bpm===120 && this.recordings.schedule(this.ctx,this.music,track.file,time,leg,
            marathon?300:total,marathon?firstBeat%300:firstBeat,remix && !marathon?route*48:0,silence);
          if(!recorded && !silence.some(b=>beatNum>=b && beatNum<b+6)){
            const gold=marathon?284:64;
            const rest=marathon && leg%100<20;
            const notes=arrange(track,leg,marathon?300:total,rest);
            for(const {kind,at,hz,len,level} of notes){
              const start=time+beatSec*at;
              if(kind==="kick"){
                if(!remix || leg<gold-4 || leg>=gold)this.playKick(start);
              }else if(kind==="snare")this.playSnare(start);
              else if(kind==="hat")this.playHiHat(start);
              else if(kind==="bass")this.playBass(start,hz,beatSec*len,track.rootType);
              else this.playLead(start,hz,beatSec*len,kind==="lead"?track.leadType:"sine",level,kind==="chord");
            }
          }
        }

        const delayMs = Math.max(0, (time + latencyOffsetSec - this.ctx.currentTime) * 1000);
        setTimeout(() => {
          if (this.isRunning && this.loopGeneration === run) onVisualBeat(beatNum);
        }, delayMs);

        this.nextNoteTime += beatSec;
        this.currentBeat++;
      }
      this.schedulerTimer = setTimeout(tick, 25);
    };

    tick();
    return startOffset;
  }

  stopLoop() {
    this.recordings.stop();
    this.music?.disconnect();
    this.loopGeneration = (this.loopGeneration ?? 0) + 1;
    this.isRunning = false;
    if (this.schedulerTimer) {
      clearTimeout(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.activeSource) {
      try {
        this.activeSource.stop();
      } catch {
        // Ignore if already stopped
      }
      this.activeSource = null;
    }
  }

  playBlast(){
    if(!this.ctx)return;
    const time=this.ctx.currentTime;
    for(const hz of [970,580]){
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain();
      osc.type="triangle";
      osc.frequency.setValueAtTime(hz,time);
      osc.frequency.exponentialRampToValueAtTime(62,time+.22);
      gain.gain.setValueAtTime(.14,time);
      gain.gain.exponentialRampToValueAtTime(.001,time+.24);
      osc.connect(gain);gain.connect(this.ctx.destination);
      osc.start(time);osc.stop(time+.25);
    }
  }
  playHooves(){
    if(!this.ctx||!this.music)return;
    for(const offset of [0,.105,.325,.51]){
      const time=this.ctx.currentTime+offset;
      const osc=this.ctx.createOscillator(),volume=this.ctx.createGain();
      osc.frequency.setValueAtTime(offset===0?240:310,time);
      osc.frequency.exponentialRampToValueAtTime(70,time+.065);
      volume.gain.setValueAtTime(.092,time);
      volume.gain.exponentialRampToValueAtTime(.001,time+.075);
      osc.connect(volume);volume.connect(this.music);
      osc.start(time);osc.stop(time+.08);
    }
  }
  playLanding(){
    if(!this.ctx||!this.music)return;
    const time=this.ctx.currentTime+1;
    const osc=this.ctx.createOscillator(),volume=this.ctx.createGain();
    osc.frequency.setValueAtTime(158,time);
    osc.frequency.exponentialRampToValueAtTime(47,time+.13);
    volume.gain.setValueAtTime(.2,time);
    volume.gain.exponentialRampToValueAtTime(.001,time+.16);
    osc.connect(volume);volume.connect(this.music);
    osc.start(time);osc.stop(time+.17);
  }

  playKick(time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);
    gain.gain.setValueAtTime(0.55, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);
    osc.connect(gain);
    gain.connect(this.music);
    osc.start(time);
    osc.stop(time + 0.18);
  }

  playSnare(time) {
    const bufferSize = this.ctx.sampleRate * 0.12;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 950;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.music);
    noise.start(time);
  }

  playHiHat(time) {
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.05);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.09, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.music);
    noise.start(time);
  }

  playBass(time, freq, beatSec, waveType = "triangle") {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, time);

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + beatSec * 0.85);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.music);
    osc.start(time);
    osc.stop(time + beatSec * 0.85);
  }

  playLead(time, freq, beatSec, waveType, level, pad) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(.0001,time);
    gain.gain.linearRampToValueAtTime(level,time+(pad?.046:.009));
    gain.gain.exponentialRampToValueAtTime(0.001, time + beatSec);
    osc.connect(gain);
    gain.connect(this.music);
    osc.start(time);
    osc.stop(time + beatSec);
  }

  playFreezeBell() {
    if (!this.ctx) return;
    [1318.5, 1975.5].forEach((freq, i) => {
      const now = this.ctx.currentTime + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  playGateChord() {
    if (!this.ctx) return;
    [523.25, 659.25, 783.99].forEach((freq) => {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  playHitChime(isPerfect, pitchShift = 1.0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    const baseFreq = (isPerfect ? 659.25 : 493.88) * pitchShift;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.14);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playLavaRumble() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duration = 0.85;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 3.2;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(90, now);
    filter.frequency.linearRampToValueAtTime(240, now + 0.4);
    filter.frequency.linearRampToValueAtTime(80, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.45, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  playLaserSweep() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.38);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playHazardZap() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.25);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  playCountdownTick(isFinal) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isFinal ? 880 : 587.33, now);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playVictoryFanfare() {
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = this.ctx.currentTime + idx * 0.11;
      const dur = idx === notes.length - 1 ? 0.55 : 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    });
  }
}
