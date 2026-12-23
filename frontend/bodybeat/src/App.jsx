import {petIndex,companions} from "./engine/petRun.js";
import { RideCue } from "./components/RideCue";
import { ReadyMeter } from "./components/ReadyMeter";
import { ActionBanner } from "./components/ActionBanner";
import { Countdown } from "./components/Countdown";
import {selectedSong,soundtrack,songsFor,chooseSong} from "./storage/jukebox";
import {MotionLab} from "./components/MotionLab";
import {MotionMenu} from "./components/MotionMenu";
import {builtIn} from "./engine/remix";
import {nextCourse,marathonIndex} from "./engine/adventure";
import {patrol,patrolIndex} from "./engine/patrol.js";
import {kingdoms,unlocked} from "./engine/race.js";
import {stable,riderAt} from "./storage/stable.js";
import {loadCourseArt} from "./engine/scenery.js";
import {createRemix,RemixMeter} from "./components/Remix";
import {SongLibrary,useSongLibrary} from "./components/SongLibrary";
import { useRef, useState, useCallback, useEffect } from "react";
import { useVolcanoEngine } from "./engine/useVolcanoEngine";
import { PRACTICE_SETTINGS } from "./engine/guidedRoutine";
import { youtubeHelp } from "./engine/playerHelp";
import { preloadCoachCues } from "./audio/guidedVoice";
import { countPlaytestEvent } from "./storage/playtestStats";
import { HudOverlay } from "./components/HudOverlay";
import { LobbyOverlay } from "./components/LobbyOverlay";
import {Home,Results} from "./components/Family";
import {Coach} from "./components/Coach";
import {SAMPLE_TRACKS,drawTrack} from "./constants/sampleTracks";
import {loadFamily,saveFamily,award,day} from "./storage/family";
import {draftToRoutine} from "./engine/guidedRoutine";
import { YouTubePlayer } from "./components/YouTubePlayer";
import { parseYouTubeInput } from "./utils/youtubeUrl";
import { loadSavedRoutines } from "./storage/routineStorage";
import "./styles.css";
import "./dance.css";

const PREFS_KEY = "bodybeat_saved_prefs_v2";

function loadSavedPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// A right-side player may finish the session solo. Change only the round's
// view of the lineup, so a returning partner still owns the left lane.
function lineup(family,rightOnly){
  return rightOnly?{...family,turn:family.players.indexOf(riderAt(family,1)),second:family.turn}:family;
}

export default function App() {
  const [family,change]=useState(loadFamily);
  const initialFamily=useRef(family);
  useEffect(()=>{if(family!==initialFamily.current)saveFamily(family);},[family]);
  const [lab,setLab]=useState(false);
  const [panel,setPanel]=useState("");
  const [mix,setMix]=useState(null);
  const [practice, setPractice] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);

  const [savedRoutines, setSavedRoutines] = useState(() => loadSavedRoutines());

  const [settings, setSettings] = useState(() => {
    const prefs = loadSavedPrefs();
    const savedYtUrl = prefs.lastYouTubeUrl || "";
    const parsedYt = savedYtUrl ? parseYouTubeInput(savedYtUrl) : null;
    return {
      style:"dance",team:"team",adapt:true,noFail:true,skin:0,stage:0,handsFree:true,
      shuffle:true,...prefs.dance,
      themeId: prefs.themeId || "worship",
      numPlayers: prefs.numPlayers || 1,
      gameMode: prefs.gameMode || "auto",
      difficulty: prefs.difficulty || "normal",
      duration: prefs.duration || 90,
      bpm: prefs.bpm || 118,
      firstBeatSeconds: 0,
      syncConfidence: 100,
      hasPhaseLock: !parsedYt,
      hasTempoEstimate: !parsedYt,
      isAnalyzingAudio: false,
      phraseIntensity: null,
      trackId: prefs.trackId || "joyful-praise",
      ytLoadState: parsedYt ? "loading" : "idle",
      audioSource: parsedYt ? "youtube" : "synth",
      youtubeUrl: savedYtUrl,
      youtubeSource: parsedYt,
      activeRoutine: null,
      activeRoutineId: null,
      isRecording: false,
      routineName: "",
      voiceCoach: prefs.voiceCoach !== undefined ? prefs.voiceCoach : false
    };
  });

  useEffect(() => {
    if (settings.voiceCoach) preloadCoachCues();
  }, [settings.voiceCoach]);

  const [hasReturningPlaylist, setHasReturningPlaylist] = useState(() => {
    const prefs = loadSavedPrefs();
    return Boolean(prefs.lastYouTubeUrl && parseYouTubeInput(prefs.lastYouTubeUrl)?.type === "playlist");
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          dance:Object.fromEntries(["style","team","adapt","cuffs","noFail","calm","gentle","handsFree","shuffle","remaining","adventureVoice","predictable","skin","stage"].map(k=>[k,settings[k]])),
          themeId: settings.themeId,
          numPlayers: settings.numPlayers,
          gameMode: settings.gameMode,
          difficulty: settings.difficulty,
          duration: settings.duration,
          bpm: settings.bpm,
          trackId: settings.trackId,
          voiceCoach: settings.voiceCoach,
          lastYouTubeUrl: !settings.familySong && settings.youtubeSource ? settings.youtubeUrl : ""
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [
    settings,
    settings.themeId,
    settings.numPlayers,
    settings.gameMode,
    settings.difficulty,
    settings.duration,
    settings.bpm,
    settings.trackId,
    settings.voiceCoach,
    settings.youtubeUrl,
    settings.youtubeSource
  ]);

  const [latencyMs, setLatencyMs] = useState(() =>
    Number(localStorage.getItem("bodybeat_latency_ms") || 0)
  );

  const handleLatencyChange = (ms) => {
    setLatencyMs(ms);
    localStorage.setItem("bodybeat_latency_ms", String(ms));
  };

  const updateSettings = useCallback((patch) => {
    if (patch.youtubeSource !== undefined && patch.youtubeSource!==settings.youtubeSource) {
      ytReadyRef.current = false;
    }
    setSettings((prev) => ({ ...prev, ...patch }));
  }, [settings.youtubeSource]);

  const handleFallbackToBuiltinMusic = useCallback(() => {
    ytReadyRef.current = false;
    setMix(m=>m?{...m,audioSource:"synth",youtubeSource:null,bpm:120,familySong:false}:m);
    setSettings((prev) => ({
      ...prev,
      familySong:false,
      audioSource: "synth",
      trackId: "joyful-praise",
      bpm: 118,
      youtubeSource: null,
      hasPhaseLock: true,
      hasTempoEstimate: true,
      syncConfidence: 100
    }));
  }, []);

  const handleBpmDetected = useCallback((payload) => {
    if (typeof payload === "number") {
      setSettings((prev) => ({
        ...prev,
        bpm: payload,
        hasTempoEstimate: true,
        hasPhaseLock: false
      }));
      return;
    }
    setSettings((prev) => ({
      ...prev,
      bpm: payload.bpm,
      ...(payload.firstBeatSeconds !== undefined ? { firstBeatSeconds: payload.firstBeatSeconds } : {}),
      syncConfidence: payload.confidence ?? prev.syncConfidence,
      hasTempoEstimate: true,
      hasPhaseLock: Boolean(payload.hasPhaseLock)
    }));
  }, []);

  const handleRoutineSaved = useCallback((updatedList, newRoutine) => {
    setSavedRoutines(updatedList);
    setSettings((prev) => ({
      ...prev,
      isRecording: false,
      activeRoutine: newRoutine,
      activeRoutineId: newRoutine.id,
      hasPhaseLock: true,
      hasTempoEstimate: true
    }));
  }, []);

  const group=lineup(family,mix?.rightOnly);
  const updateGroup=update=>change(current=>{
    const changed=update(lineup(current,mix?.rightOnly));
    return mix?.rightOnly?{...current,players:changed.players,weekly:changed.weekly,week:changed.week}:changed;
  });
  const racing=mix?.remix.index===8||mix?.remix.marathon;
  const runtime=mix?{...settings,...mix,mountIndex:[0,1].map(i=>stable(riderAt(group,i)).chosen.art)}:settings;
  const {
    aiReady, finale, fitting, guidance,lesson,skipLesson,relaxFit, finding, resumeHold, soloHold, returningPlayers, voteSignal, teamEnergy, setRecoveryError,
    cameraPreview,
    framingStatus,
    resolvedBodyMode,
    effectivePlayersCount,
    currentTrackInfo,
    recoveryError,
    clearRecoveryError,
    retryVision,
    recoverWithBuiltinMusic,
    enableCameraPreview,openMenu,readMenuFrame,menuChime,
    screen,
    guidedCue,
    nextRoundTip,
    countdownNumber,
    isPaused,
    banner,
    timerDisplay,
    missionProgress,
    isUrgentTime,
    hudPlayers,
    podiumResults,
    recordedCount,
    recordSpecialCue,
    micLearning,
    micMode,
    micLevel,
    beatFlash,
    startAudioLearner,
    stopAudioLearner,
    startGame,
    pauseGame,
    resumeGame,
    handleYouTubePlaying,
    handleYouTubePaused,
    handleYouTubeTrackChanged, applySongMap,
    skipPlaylistSong,
    syncBeatOne,
    finishRound,
    quitToLobby,
    loadCustomAudio,
    clearCustomAudio
  } = useVolcanoEngine({
    videoRef,
    canvasRef,
    ytPlayerRef,
    ytReadyRef,
    settings: practice ? { ...settings, ...PRACTICE_SETTINGS } : runtime,
    latencyMs,
    onBpmDetected: handleBpmDetected,
    onRoutineSaved: handleRoutineSaved,
    onAutoPair:()=>updateSettings({numPlayers:2,autoPair:false}),
    onFallbackToBuiltinMusic: handleFallbackToBuiltinMusic
  });

  const source=runtime.youtubeSource;
  const [track,setTrack]=useState(null);
  const videoId=source?.type==="playlist" ?
    (track?.source===source ? track.videoId : source.requestedVideoId) : source?.videoId;
  const library=useSongLibrary({
    videoId,player:ytPlayerRef,screen,buildDance:!mix,
    active:!practice && runtime.audioSource==="youtube" && (screen!=="lobby"||!!panel),
    apply:(id,map)=>{
      applySongMap(id,map);
      if(!mix)updateSettings({bpm:map.bpm,firstBeatSeconds:map.firstBeatSeconds,syncConfidence:map.confidence,
        hasPhaseLock:map.confidence>=80,hasTempoEstimate:true});
    }
  });
  useEffect(()=>{
    if(screen!=="preparing_media"||!runtime.familySong)return;
    const timer=setTimeout(()=>recoverWithBuiltinMusic(),10000);
    return ()=>clearTimeout(timer);
  },[screen,runtime.familySong,recoverWithBuiltinMusic]);
  const isContinuousDance = !practice && runtime.youtubeSource?.type === "playlist";
  useEffect(()=>{
    const hide=()=>{
      if(document.hidden && screen==="playing" && !isPaused) pauseGame();
      if(document.hidden && ["picker","podium","fit","countdown","preparing_media"].includes(screen)) quitToLobby();
    };
    document.addEventListener("visibilitychange",hide);
    return ()=>document.removeEventListener("visibilitychange",hide);
  },[screen,isPaused,pauseGame,quitToLobby]);

  useEffect(()=>{if(screen==="lobby") setMix(null);},[screen]);
  const credited=useRef(null);
  useEffect(()=>{
    if(screen!=="podium" || practice || credited.current===podiumResults) return;
    credited.current=podiumResults;
    updateGroup(f=>award(f,podiumResults,runtime));
  },[screen,podiumResults,settings,practice,mix]);

  const launch=(opts)=>{
    if(opts.familySong)ytReadyRef.current=false;
    setMix(null);
    setPractice(false);
    updateSettings(opts);
    startGame({...settings,...opts,practice:false});
  };
  const play=(overrides={})=>{
    const draw=settings.shuffle && !overrides.trackId?drawTrack(settings.trackId,settings.remaining):null;
    const track=SAMPLE_TRACKS.find(t=>t.id===(draw?.id||settings.trackId))||SAMPLE_TRACKS[1];
    const style=overrides.style||settings.style;
    launch({autoPair:false,remaining:draw?.remaining??settings.remaining,audioSource:"synth",trackId:track.id,bpm:track.bpm,activeRoutine:null,activeRoutineId:null,
      youtubeSource:null,isRecording:false,daily:false,firstBeatSeconds:0,
      ...soundtrack(overrides.daily?null:selectedSong(family)),
      themeId:style==="lava"?"volcano":style==="praise"?"worship":settings.themeId,...overrides});
  };
  const daily=routine=>{
    const t=SAMPLE_TRACKS[day()%SAMPLE_TRACKS.length];
    play({daily:true,team:"team",numPlayers:1,trackId:routine?"joyful-praise":t.id,bpm:routine?118:t.bpm,
      duration:60,style:["dance","match","praise"][day()%3],activeRoutine:routine?draftToRoutine({...routine,duration:60},"daily"):null});
  };
  const playMix=(index,pack,route=0,mode={},lanes=[],selection)=>{
    const rightOnly=lanes.length===1&&(lanes[0]===1||!!mix?.rightOnly);
    const group=selection?.draft??lineup(family,rightOnly);
    const previous=group.players[group.turn].remixBest?.[index===marathonIndex?"tour6":index===8?"unicorn":index]||0;
    const round=createRemix(index,pack,settings,previous,settings.predictable?0:route);
    const options=companions(index-3);
    if(options)round.remix.friends=[0,1].map(i=>mode.friends?.[i]||options[0]);
    setPractice(false);
    if(index===8&&mode.playground){
      round.remix.playground=true;
      round.remix.name="Riding school";
      round.duration=40;
    }else if(index===8&&kingdoms[mode.level]&&mode.level<=unlocked(riderAt(group))){
      round.remix.level=mode.level;
      round.remix.name=kingdoms[mode.level].name;
      round.trackId=kingdoms[mode.level].track;
    }
    if(index!==petIndex&&round.remix.flight&&!round.remix.marathon&&!round.remix.playground){
      Object.assign(round,soundtrack(selectedSong(group)));
      if(round.familySong)ytReadyRef.current=false;
    }
    round.rightOnly=rightOnly;
    if(selection||mix?.cameraMenu){
      round.cameraMenu=true;
      round.handsFree=true;
    }
    round.mountIndex=[0,1].map(i=>stable(riderAt(group,i)).chosen.art);
    if(round.remix.flight)loadCourseArt(index===marathonIndex?"tour":index-3,round.mountIndex,false,round.remix.level);
    round.startStars=[0,1].map(i=>stable(riderAt(group,i)).stars);
    setMix(round);
    const players={numPlayers:selection?.anchors.length||lanes.length||1,autoPair:!selection&&!lanes.length};
    updateSettings(players);
    startGame({...round,...players,practice:false},lanes,selection?.anchors);
  };
  const pickByCamera=(test=false)=>{
    setLab(test==="tracking");
    setMix(null);
    setPractice(false);
    setPanel("");
    ytReadyRef.current=false;
    openMenu();
  };
  const startPractice = () => {
    setMix(null);
    setPractice(true);
    startGame({...PRACTICE_SETTINGS,numPlayers:1});
  };
  const home=()=>{
    quitToLobby();
    setMix(null);
    setPanel("");
    setPractice(false);
    if(settings.daily) updateSettings({daily:false,activeRoutine:null});
  };
  const next=(gesture=false)=>{
    const lanes=gesture&&mix?.remix.flight?returningPlayers():[];
    if(mix?.remix.flight){
      const {index,pack,route}=mix.remix;
      if(mix.remix.level!=null){
        const level=Math.min(mix.remix.level+1,unlocked(riderAt(group)));
        return playMix(8,pack,(route+1)%3,{level},lanes);
      }
      const nextWorld=nextCourse(index).id;
      return playMix(nextWorld,pack,(route+1)%3,{},lanes);
    }
    if(mix)return playMix((mix.remix.index+1)%3,mix.remix.pack);
    if(!practice&&runtime.familySong){
      const list=songsFor(family);
      const song=list[(list.findIndex(s=>s.id===videoId)+1)%list.length];
      if(song){change(f=>chooseSong(f,song.id));return play(soundtrack(song));}
    }
    if(!practice && settings.team==="relay"){
      change(f=>({...f,turn:(f.turn+1)%f.players.length}));
      if(settings.activeRoutine?.guidedMoves) return startGame();
    }
    if(!practice && settings.audioSource==="youtube" && isContinuousDance) {
      const index=((currentTrackInfo?.playlistIndex??0)+1)%Math.max(1,currentTrackInfo?.playlistTotal||1);
      if (source.queue) ytPlayerRef.current?.cuePlaylist?.(source.queue,index);
      else ytPlayerRef.current?.cuePlaylist?.({list:source.playlistId,index});
      startGame();
      return;
    }
    if(settings.shuffle && !practice)return play();
    const t=SAMPLE_TRACKS[(SAMPLE_TRACKS.findIndex(t=>t.id===settings.trackId)+1)%SAMPLE_TRACKS.length];
    play(practice?{numPlayers:1,team:"team"}:{trackId:t.id,bpm:t.bpm});
  };
  const resumePrompt=resumeHold!=null&&<div className="bb-resume">
    <strong>{resumeHold<0?"Lower both hands":effectivePlayersCount===2?"Both players, hands up!":"Hold both hands up to play"}</strong>
    <progress aria-label="Resume" value={Math.max(0,resumeHold)} max="100"/>
  </div>;
  return (
    <div id="game-container" className={settings.calm?"quiet":""}>
      {screen==="picker"&&lab&&<MotionLab video={videoRef} read={readMenuFrame} exit={home} chime={menuChime} calm={settings.calm}/>}
      {screen==="picker"&&!lab&&<MotionMenu family={family} read={readMenuFrame} chime={menuChime} exit={home}
        calm={settings.calm} launch={(card,draft,anchors)=>{
          change(draft);
          if(card.id==="dance"){
            const opts={...soundtrack(selectedSong(draft)),numPlayers:anchors.length,autoPair:false,team:"team",
              handsFree:true,style:"dance",daily:false,activeRoutine:null,isRecording:false};
            if(!opts.familySong)Object.assign(opts,{audioSource:"synth",youtubeSource:null});
            updateSettings(opts);
            startGame({...settings,...opts,practice:false},[],anchors);
            return;
          }
          playMix(card.id,builtIn,Math.floor(Math.random()*3),card,[],{draft,anchors});
        }}/>}
      {screen==="lobby" && mix && !recoveryError && <div className="bb-fit"><strong>Starting {mix.remix.name}…</strong><small>Allow camera access to begin.</small></div>}
      {screen==="lobby" && !mix && !panel && <Home cameraMenu={pickByCamera} playMix={playMix} settings={settings} patch={updateSettings} play={play}
        studio={parents=>{
          if(!parents) updateSettings({familySong:false,audioSource:"youtube",activeRoutine:null,activeRoutineId:null,isRecording:false});
          setPanel(parents?"parents":"music");
        }} family={family} change={change}
        practice={startPractice} ready={aiReady} launchDaily={daily}/>}
      {screen==="fit" && <div className="bb-fit">
        <small>{mix?.remix.name||(!practice&&runtime.team==="relay"?family.players[family.turn].name+"’s turn":practice?"Practice":"BodyBeat")} · {settings.numPlayers===2&&!practice?"One on each side":"Stand with space to move"}</small>
        <strong role="status">{lesson?"Practice blast":guidance||"Raise both hands"}</strong>
        {lesson&&<small>{guidance}</small>}
        {lesson?<progress aria-label="Practice time" max="100" value={fitting}/>:<ReadyMeter value={fitting}/>}
        {settings.numPlayers===2 && !practice && !lesson && <button onClick={()=>updateSettings({numPlayers:1,autoPair:false,team:"team"})}>Just me</button>}
        <div className="bb-row"><button onClick={home}>Cancel</button>{lesson?<button onClick={skipLesson}>Start now</button>:<button onClick={relaxFit}>Use lower reach</button>}</div>
      </div>}
      {screen==="playing" && mix && !isPaused && <div className={mix.remix.flight?"course-stack":undefined}><RemixMeter drill={settings.drill} mix={mix.remix} timer={timerDisplay}
        riders={hudPlayers.slice(0,effectivePlayersCount).map((p,i)=>({...riderAt(group,i),race:p.race,rideStars:mix.startStars[i]+(p.rideStars||0)}))} points={hudPlayers[0].score} cue={guidedCue} finale={finale}/>
        {mix.remix.flight&&guidedCue&&<RideCue key={guidedCue.beat} cue={guidedCue}/>}
      </div>}
      {screen==="playing" && !runtime.isRecording && !isPaused && !mix?.remix.flight &&
        <div className="bb-guide"><Coach cue={guidedCue} bpm={practice?118:runtime.bpm} skin={settings.skin} calm={settings.calm} points={hudPlayers.reduce((n,p)=>n+p.score,0)}/>
        {guidedCue?.part&&<small>{guidedCue.part}</small>}</div>}
      <video ref={videoRef} autoPlay muted playsInline />
      <canvas ref={canvasRef} />

      {!practice && (screen!=="lobby" || panel || mix) && screen!=="picker" && !(runtime.familySong&&screen==="podium") && runtime.audioSource === "youtube" && source && (
        <YouTubePlayer
          youtubeSource={source}
          isPlayingScreen={screen === "playing"}
          playerInstanceRef={ytPlayerRef}
          onPlayerLoading={() => {
            ytReadyRef.current = false;
            setSettings((prev) => ({ ...prev, ytLoadState: "loading" }));
          }}
          onPlayerReady={target => {
            ytReadyRef.current = true;
            clearRecoveryError();
            if(runtime.familySong&&!source.queue&&screen==="preparing_media")target.playVideo?.();
          }}
          onPlayerCued={() => {
            if(runtime.familySong&&source.queue&&screen==="preparing_media")ytPlayerRef.current?.playVideo?.();
            ytReadyRef.current = true;
            setSettings((prev) => ({ ...prev, ytLoadState: "cued" }));
          }}
          onAutoplayBlocked={() => {
            setSettings((prev) => ({ ...prev, ytLoadState: "cued" }));
          }}
          onTrackChanged={(meta) => {
            setTrack({source,videoId:meta.videoId});
            if(runtime.familySong&&meta.title)change(f=>({...f,songs:f.songs?.map(s=>s.id===meta.videoId&&s.auto?{...s,title:meta.title.slice(0,64),auto:false}:s)}));
            handleYouTubeTrackChanged(meta);
            if (!runtime.familySong && source?.type === "playlist") {
              setHasReturningPlaylist(true);
            }
          }}
          onPlayerError={(errInfo) => {
            ytReadyRef.current = false;
            const code = typeof errInfo === "object" ? errInfo?.code : errInfo;
            if(runtime.familySong&&screen==="preparing_media"){recoverWithBuiltinMusic();return;}
            const reason = youtubeHelp(code);
            if (isContinuousDance) countPlaytestEvent("playlist_errors");
            setSettings((prev) => ({
              ...prev,
              ytLoadState: "error",
              ytErrorDetail: reason
            }));
            if (screen !== "lobby") {
              setRecoveryError({
                title: isContinuousDance ? "Couldn't play this playlist." : "Having trouble playing this song.",
                message: reason
              });
              quitToLobby();
            }
          }}
          onPlaylistEnded={finishRound}
          onVideoEnded={finishRound}
          onVideoPaused={handleYouTubePaused}
          onVideoPlaying={() => {
            setSettings((prev) => ({ ...prev, ytLoadState: "playing" }));
            handleYouTubePlaying();
          }}
        />
      )}

      {screen==="playing" && !mix && !runtime.familySong && library.id && !isPaused && <SongLibrary key={library.id} library={library} live/>}
      {screen==="playing" && mix?.remix.flight && !isPaused && <>
        <div className="course-stats">
          <strong>{mix.remix.playground?"Practice":timerDisplay}</strong>
          {hudPlayers.slice(0,effectivePlayersCount).map((p,i)=>
            <span key={i}>{effectivePlayersCount===2?"P"+(i+1)+" ":""}{p.score} pts</span>)}
        </div>
        <div className="course-controls">
          {mix.remix.index!==petIndex&&mix.remix.index!==patrolIndex&&<button onClick={()=>updateSettings(
            racing&&settings.sideView?{sideView:false,saddleView:true}:
            racing&&settings.saddleView?{sideView:false,saddleView:false}:
            {sideView:!settings.sideView,saddleView:false})}>
            {settings.sideView?"First person":racing&&settings.saddleView?"Chase view":"Side view"}
          </button>}
          <button onClick={pauseGame}>Ⅱ PAUSE</button>
        </div>
        {mix.remix.playground&&<div className="ride-drills">
          {[["leap","Jump"],["bank_left","Steer"],["reins","Reins"]].map(([move,label])=>
            <button key={move} aria-pressed={(settings.drill||"leap")===move} onClick={()=>updateSettings({drill:move})}>{label}</button>)}
          <button onClick={home}>Done</button>
        </div>}
        {hudPlayers.slice(0,effectivePlayersCount).some(p=>p.tip)&&<div className="motion-tip">{hudPlayers.slice(0,effectivePlayersCount).map((p,i)=>p.tip&&<span key={i}>{effectivePlayersCount===2?"P"+(i+1)+" ":""}{p.tip}</span>)}</div>}
        {mix.remix.index===patrolIndex&&<div className="gun-bar">{hudPlayers.slice(0,effectivePlayersCount).map((p,i)=>
          <b key={i} className={p.armed?"armed":""}>{effectivePlayersCount>1?"P"+(i+1)+" · ":""}{p.armed?"Blaster ready":"Hands in to charge"}</b>)}</div>}
        {guidedCue&&!guidedCue.confirmed&&<div className="move-model"><Coach cue={guidedCue.text==="Spread arms to blast"&&!hudPlayers[0].armed?{move:"heart",text:"Hands in"}:guidedCue} skin={settings.skin} calm={settings.calm}/></div>}

        <ActionBanner banner={banner} paused={isPaused}/>
      </>}
      {screen==="playing" && finding && <div className="bb-fit bb-return">
        {soloHold!=null&&finding==="player"?<>
          <strong role="status">{soloHold<0?"Playing solo? Lower both hands":"Hold both hands up to keep playing"}</strong>
          <progress aria-label="Continue solo" max="100" value={Math.max(0,soloHold)}/>
        </>:<strong role="status">{finding==="camera"?"Waiting for camera":effectivePlayersCount===2?"One on each side":"Step back into view"}</strong>}
        <small>Game paused · We’ll count you back in</small>
        <button onClick={home}>Back home</button>
      </div>}
      {screen==="playing" && !finding && mix?.remix.flight && isPaused && (
        <div className="pause-modal-backdrop" style={{zIndex:28}}>
          <div className="setup-card pause-modal-card">
            <h3>{banner.text||"Paused"}</h3>
            {resumePrompt}
            <button className="toggle-btn active" onClick={()=>resumeGame()}>▶ RESUME</button>
            <button className="secondary-btn" onClick={home}>BACK TO ADVENTURES</button>
          </div>
        </div>
      )}
      {screen === "playing" && !finding && !mix?.remix.flight && (
        <HudOverlay resumePrompt={resumePrompt}
          themeId={settings.themeId}
          numPlayers={effectivePlayersCount}
          hudPlayers={hudPlayers}
          timerDisplay={timerDisplay}
          missionProgress={effectivePlayersCount===2 && runtime.team!=="versus"?teamEnergy:missionProgress}
          teamMode={effectivePlayersCount===2 && runtime.team!=="versus"}
          isUrgentTime={isUrgentTime}
          isContinuousDance={isContinuousDance}
          currentTrackInfo={currentTrackInfo}
          latencyMs={latencyMs}
          onLatencyChange={handleLatencyChange}
          isPlayingScreen={screen === "playing"}
          isPaused={isPaused}
          isRecording={runtime.isRecording}
          recordedCount={recordedCount}
          onRecordSpecialCue={recordSpecialCue}
          onSkipSong={skipPlaylistSong}
          onFinishEarly={finishRound}
          onTogglePause={()=>isPaused?resumeGame():pauseGame()}
          onSyncBeatOne={syncBeatOne}
          onQuitToLobby={home}
          banner={banner}
          guidedCue={guidedCue}
          practice={practice}
        />
      )}

      {screen === "preparing_media" && (
        <div className="pause-modal-backdrop" style={{ zIndex: 28 }}>
          <div className="setup-card pause-modal-card">
            <h3 style={{ margin: 0, color: "#fde047" }}>{runtime.familySong?"Starting your song…":"Music needs a tap to start."}</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#e2e8f0", lineHeight: 1.4 }}>
              {runtime.familySong?"Tap Play Music or keep moving. Game music starts automatically if needed.":<>Press <strong>PLAY MUSIC</strong> to start the music.</>}
            </p>
            <div className="selector-row">
              <button
                type="button"
                className="toggle-btn active"
                onClick={() => {
                  try {
                    ytPlayerRef.current?.playVideo?.();
                  } catch {
                    // Ignore
                  }
                }}
              >
                ▶️ PLAY MUSIC
              </button>
              <button
                type="button"
                className="toggle-btn"
                onClick={recoverWithBuiltinMusic}
              >
                🎵 PLAY BUILT-IN MUSIC
              </button>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={home}
            >
              CHOOSE MUSIC
            </button>
          </div>
        </div>
      )}

      {screen === "countdown" && countdownNumber !== null && (
        <div className={`countdown-overlay${finding ? " returning" : ""}`}>
          <Countdown key={countdownNumber} step={countdownNumber} />
          <div className="countdown-sub" role="status">{finding
            ? effectivePlayersCount===2 ? "✓ Both players in view" : "✓ Back in view"
            : mix?.remix.flight?mix.remix.name:mix?"Copy the coach!":"GET READY TO DANCE!"}</div>
        </div>
      )}

      {screen === "lobby" && panel && (
        <LobbyOverlay
          library={library} back={home} parents={panel==="parents"}
          aiReady={aiReady}
          cameraPreview={cameraPreview}
          framingStatus={framingStatus}
          resolvedBodyMode={resolvedBodyMode}
          onEnableCameraPreview={enableCameraPreview}
          settings={settings}
          onUpdateSettings={updateSettings}
          savedRoutines={savedRoutines}
          onRoutinesChanged={setSavedRoutines}
          onAudioFileSelected={loadCustomAudio}
          onClearCustomAudio={clearCustomAudio}
          micLearning={micLearning}
          micMode={micMode}
          micLevel={micLevel}
          beatFlash={beatFlash}
          onStartAudioLearner={startAudioLearner}
          onStopAudioLearner={stopAudioLearner}
          hasReturningPlaylist={hasReturningPlaylist}
          onStart={() => {
            setPractice(false);
            launch({autoPair:false,daily:false,team:settings.activeRoutine?.relay?"relay":"team"});
          }}
          onStartPractice={startPractice}
        />
      )}

      {screen === "podium" && (
        <Results cameraMenu={pickByCamera} change={updateGroup} family={group} opts={runtime} finale={finale} results={podiumResults} practice={practice} home={home}
          tip={practice||mix?null:nextRoundTip} tryTip={()=>launch(nextRoundTip.patch)}
          again={gesture=>{
            if(mix) return playMix(mix.remix.index,mix.remix.pack,mix.remix.route,mix.remix,gesture&&mix.remix.flight?returningPlayers():[]);
            if(practice) return startPractice();
            if(settings.shuffle && settings.audioSource==="synth" && !settings.activeRoutine)return play({autoPair:settings.autoPair});
            if(settings.familySong)ytReadyRef.current=false;
            else if(settings.audioSource==="youtube") ytPlayerRef.current?.seekTo?.(0,true);
            startGame();
          }} next={next} signal={voteSignal} energy={teamEnergy}/>
      )}

      {recoveryError && (
        <div className="pause-modal-backdrop" style={{ zIndex: 40 }}>
          <div className="setup-card pause-modal-card">
            <h3 style={{ margin: 0, color: "#fde047" }}>{recoveryError.title}</h3>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "#e2e8f0", lineHeight: 1.4 }}>
              {recoveryError.message}
            </p>
            <div className="selector-row">
              {recoveryError.kind ? (
                <button
                  type="button"
                  className="toggle-btn active"
                  onClick={recoveryError.kind === "vision" ? retryVision : () => {
                    setPractice(false);
                    setMix(null);
                    clearRecoveryError();
                  }}
                >
                  {recoveryError.kind === "vision" ? "Try again" : "Back to setup"}
                </button>
              ) : (
                <>
                  <button type="button" className="toggle-btn active" onClick={recoverWithBuiltinMusic}>
                    🎵 PLAY BUILT-IN MUSIC
                  </button>
                  <button type="button" className="toggle-btn" onClick={clearRecoveryError}>
                    CHOOSE MUSIC
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
