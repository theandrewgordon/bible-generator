import {baseline,soloTest,fixedSize} from "./motionOptions.js";
import {fitGuide} from "./motionFeedback.js";
import {petIndex,petWorld,runFrame,fullBody,appleMove,sampleJump} from "./petRun.js";
import {adaptBody,displayPoint,lockPlayer} from "./motion.js";
import {framingAdvice,setupLight} from "./motionQuality.js";
import {cameraFeed,openWorker} from "./motionFeed.js";
import {startReport} from "./trackingReport.js";
import {courseCue} from "../storage/jukebox.js";
import {colorAssist} from "./colorAssist.js";
import {readyPlayers,framingCue,inFrame,replaySignal,resumeProgress,teamBreak,returningLanes} from "./playSignals.js";
import {patrolIndex,fire,weapon,patrolMove} from "./patrol.js";
import {newRace,advanceRace,rideMotion,raceStatus,raceHit,laneInput,rideEvent} from "./race.js";
import {steering} from "./encounter.js";
import {neutralBody,trackFrame,confirmGesture,followRider} from "./tracking.js";
import {beginEncounter,landMove,shiftEncounters,holdMove} from "./encounter.js";
import {danceLights} from "./stageArt.js";
import {flightMove,obstacles,cleared,drawFlight,sideMove} from "./sky.js";
import {poses,matchesPose,act} from "./remix.js";
import {timeFor, beatAt, choreography} from "../audio/songMap.js";
import {loadSavedYouTubeBeatmap} from "../audio/BeatSyncEngine.js";
import {measure, tune, targetFor, judge, recordAttempt, gateCharge, duckLine, mirrorPose, challengeSeen, survived} from "./movement";
import {section} from "./phrases";
import { useEffect, useRef, useState, useCallback } from "react";
import { PoseLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import {
  ALL_LIMBS,
  EXTRA_LANDMARKS,
  APPROACH_BEATS,
  getActiveLimbs,
  formatTime
} from "../constants/gameConfig";
import { THEMES } from "../constants/themes";
import { SoundEngine } from "../audio/SoundEngine";
import { MicBeatDetector } from "../audio/MicBeatDetector";
import { speakCoach } from "../audio/voiceCoach";
import { createGuidedChart, MOVE_CUES, moveForMode, moveTargets, replayTip } from "./guidedRoutine";
import { countPlaytestEvent } from "../storage/playtestStats";
import {moveHelp,stage,hostLine,worlds,prompts} from "./adventure.js";
import { playCoachCue,loadHost,stopCoachCue } from "../audio/guidedVoice";
import { GameClock } from "./GameClock";
import { AdaptivePlayerTracker } from "./AdaptivePlayerTracker";
import { ChallengeScheduler } from "./ChallengeScheduler";
import { RoundLifecycleController } from "./RoundLifecycleController";
import { resolveTrackRhythm } from "../audio/syncState";
import {
  drawMirroredVideo,
  drawLaneDivider,
  drawLavaWave,
  drawLaserLine,
  drawPowerGate,
  drawTracePath,
  drawTarget,limbCursor,drawHitAward,
  drawCoachSilhouette
} from "./canvasRenderer";
import { recordHighScore, saveRoutine } from "../storage/routineStorage";
import { saveYouTubeBeatmap } from "../audio/BeatSyncEngine";

function createPlayerModel(id, name, accentColor) {
  return {
    id,
    name,
    accentColor,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    runEnergy: 0,
    isTurbo: false,
    prevMotionY: {},
    prevLandmarkPos: {},
    lastRecordedBeat: {},
    smoothedLandmarks: {},
    trailHistory: {},
    survivedChallenge: true
  };
}

function getMirroredTorsoCentroid(landmarks) {
  const nose = landmarks[0];
  const lShoulder = landmarks[12];
  const rShoulder = landmarks[11];
  if (lShoulder && rShoulder && lShoulder.visibility > 0.3 && rShoulder.visibility > 0.3) {
    return {
      cx: 1 - (lShoulder.x + rShoulder.x) * 0.5,
      cy: (lShoulder.y + rShoulder.y) * 0.5
    };
  }
  return {
    cx: nose ? 1 - nose.x : 0.5,
    cy: nose ? nose.y : 0.5
  };
}

export function useVolcanoEngine({
  videoRef,
  canvasRef,
  ytPlayerRef,
  ytReadyRef,
  settings,
  latencyMs,
  onBpmDetected,
  onRoutineSaved,
  onAutoPair,
  onFallbackToBuiltinMusic
}) {
  const [aiReady, setAiReady] = useState(false);
  const [visionAttempt, setVisionAttempt] = useState(0);
  const [guidance,guide]=useState("");
  const [lesson,teach]=useState(false);
  const [fitting, setFitting] = useState(0);
  const [finale,setFinale]=useState(0);
  const [teamEnergy,setEnergy] = useState(0);
  const [cameraPreview, setCameraPreview] = useState(false);
  const [framingStatus, setFramingStatus] = useState("OFF");
  const [resolvedBodyMode, setResolvedBodyMode] = useState("hands");
  const [effectivePlayersCount, setEffectivePlayersCount] = useState(1);
  const [recoveryError, setRecoveryError] = useState(null);
  const [screen, setScreen] = useState("lobby"); // "lobby" | "preparing_media" | "countdown" | "playing" | "podium"
  const [guidedCue, setGuidedCue] = useState(null);
  const [nextRoundTip, setNextRoundTip] = useState(null);
  const [countdownNumber, setCountdownNumber] = useState(null);
  const [soloHold,setSoloHold]=useState(null);
  const [resumeHold,setResumeHold]=useState(null);
  const [finding,setFinding]=useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [banner, setBanner] = useState({ visible: false, text: "", gradient: "" });
  const [timerDisplay, setTimerDisplay] = useState(() => formatTime(settings.duration));
  const [missionProgress, setMissionProgress] = useState(0);
  const [isUrgentTime, setIsUrgentTime] = useState(false);
  const [currentTrackInfo, setCurrentTrackInfo] = useState(null);
  const [podiumResults, setPodiumResults] = useState([]);
  const [highScoreInfo, setHighScoreInfo] = useState({ best: 0, isNewRecord: false });
  const [micLearning, setMicLearning] = useState(false);
  const [micMode, setMicMode] = useState("tab");
  const [micLevel, setMicLevel] = useState(0);
  const [beatFlash, setBeatFlash] = useState(false);
  const [recordedCount, setRecordedCount] = useState(0);
  const [hudPlayers, setHudPlayers] = useState([
    { score: 0, combo: 1, runEnergy: 0, isTurbo: false },
    { score: 0, combo: 1, runEnergy: 0, isTurbo: false }
  ]);

  const soundRef = useRef(null);
  if (!soundRef.current) soundRef.current = new SoundEngine();

  const micRef = useRef(null);
  if (!micRef.current) micRef.current = new MicBeatDetector();

  const lifecycleRef = useRef(null);
  if (!lifecycleRef.current) lifecycleRef.current = new RoundLifecycleController();

  const clockRef = useRef(null);
  if (!clockRef.current) {
    clockRef.current = new GameClock({
      getAudioTime: () => soundRef.current?.currentTime || 0,
      getYouTubeState: () => {
        const player = ytPlayerRef?.current;
        if (!player || !ytReadyRef?.current || typeof player.getCurrentTime !== "function") {
          return { ready: false, playing: false, time: 0 };
        }
        const state = typeof player.getPlayerState === "function" ? player.getPlayerState() : 1;
        return {
          ready: true,
          playing: state === 1,
          time: player.getCurrentTime()
        };
      }
    });
  }

  const playerTrackerRef = useRef(null);
  if (!playerTrackerRef.current) {
    playerTrackerRef.current = new AdaptivePlayerTracker({ hysteresisMs: 1500 });
  }

  const schedulerRef = useRef(null);
  if (!schedulerRef.current) {
    schedulerRef.current = new ChallengeScheduler();
  }

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const latencySecRef = useRef(latencyMs / 1000);
  latencySecRef.current = latencyMs / 1000;

  const gameRef = useRef({
    poseLandmarker: null,
    lastVideoTime: -1,
    cameraReady: false,
    isPlaying: false,
    noPlayerSinceMs: null,
    playerReturnedSinceMs: null,
    remainingAtPause: 0,
    roundEndTime: 0,
    lastTickNow: null,
    lastCountdownSec: -1,
    currentBeatNum: 0,
    lastYtBeatIndex: -1,
    activeTrackRhythm: {
      rhythmTier: "free",
      bpm: 116,
      firstBeatSeconds: 0,
      hasPhaseLock: false
    },
    songsCompleted: 0,
    beatPulse: 0,
    lavaLevel: 0,
    gateCharge: 0,
    activeChallenge: null,
    liveMicBeatCount: 0,
    activePlayerIndices: [0],
    effectivePlayers: 1,
    identityAmbiguous: false,
    activeBodyMode: "hands",
    recordedEvents: [],
    targets: [],
    traces: [],
    particles: [],
    embers: [],
    floatingTexts: [],
    players: [
      createPlayerModel(0, "PLAYER 1", "#00f0ff"),
      createPlayerModel(1, "PLAYER 2", "#ff2a85")
    ]
  });

  useEffect(() => {
    if (screen === "lobby") {
      const isPlaylist = settings.youtubeSource?.type === "playlist";
      setTimerDisplay(isPlaylist ? "00:00" : formatTime(settings.duration));
      setMissionProgress(0);
      setIsUrgentTime(false);
    }
  }, [settings.duration, settings.youtubeSource?.type, screen]);

  useEffect(() => {
    let cancelled = false;
    let landmarker;
    const game = gameRef.current;
    const video = videoRef.current;
    const sound = soundRef.current;
    const mic = micRef.current;

    async function loadVision(background=true,delegate="GPU") {
      const vision = { wasmLoaderPath, wasmBinaryPath };
      const options = {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
          delegate
        },
        runningMode: "VIDEO",
        numPoses: 2,
        minPoseDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      };
      if(background && video && typeof Worker==="function" && typeof OffscreenCanvas==="function"){
        try{
          const worker=await openWorker(vision,options);
          if(cancelled){worker.terminate();return;}
          game.feed=cameraFeed(video,worker,()=>{
            game.feed=null;
            if(!cancelled)loadVision(delegate==="GPU","CPU");
          });
          setAiReady(true);
          return;
        }catch{if(cancelled)return;}
      }
      try {
        try {
          landmarker = await PoseLandmarker.createFromOptions(vision, options);
        } catch {
          if (cancelled) return;
          landmarker = await PoseLandmarker.createFromOptions(vision, {
            ...options,
            baseOptions: { ...options.baseOptions, delegate: "CPU" }
          });
        }
        if (cancelled) {
          landmarker.close();
          return;
        }
        game.poseLandmarker = landmarker;
        setAiReady(true);
      } catch {
        if (!cancelled) {
          setRecoveryError({
            kind: "vision",
            title: "Movement tracking couldn’t load",
            message: "Check your connection and try again."
          });
        }
      }
    }

    loadVision();
    return () => {
      cancelled = true;
      game.feed?.close();game.feed=null;
      game.poseLandmarker?.close();
      game.poseLandmarker = null;
      video?.srcObject?.getTracks().forEach((track) => track.stop());
      sound?.stopLoop();
      mic?.stop();
    };
  }, [videoRef, visionAttempt]);

  const retryVision = useCallback(() => {
    setRecoveryError(null);
    setAiReady(false);
    setVisionAttempt((attempt) => attempt + 1);
  }, []);

  const syncHud = useCallback(() => {
    const [p0, p1] = gameRef.current.players;
    setHudPlayers([
      {
        tip:p0.tipUntil>performance.now()?p0.tip:"",armed:p0.gun?.armed,race:raceStatus(p0.race),score: p0.score, rideStars:p0.rideStars,
        combo: Math.min(4, 1 + Math.floor(p0.combo / 5)),
        runEnergy: p0.runEnergy,
        isTurbo: p0.isTurbo
      },
      {
        tip:p1.tipUntil>performance.now()?p1.tip:"",armed:p1.gun?.armed,race:raceStatus(p1.race),score: p1.score, rideStars:p1.rideStars,
        combo: Math.min(4, 1 + Math.floor(p1.combo / 5)),
        runEnergy: p1.runEnergy,
        isTurbo: p1.isTurbo
      }
    ]);
  }, []);

  const addScore = useCallback((playerIdx, points, x, y, text, color, beat=null, timingHit=false) => {
    const g = gameRef.current;
    const p = g.players[playerIdx];
    const opts=settingsRef.current;
    if (g.effectivePlayers===2 && opts.team!=="versus") {
      const paired=g.lastHit && g.lastHit.playerIdx!==playerIdx && performance.now()-g.lastHit.time<700;
      const gain=opts.team==="together" ? (paired ? 2 : 0) : (paired ? 2 : 1);
      g.shared+=gain;
      g.lastHit=paired ? null : {playerIdx,time:performance.now()};
      setEnergy(Math.min(100,Math.round(100*g.shared/Math.max(2,Math.floor(opts.duration/(opts.style==="freeze"?7:opts.team==="mirror"?4:3))))));
    }
    if (opts.voiceCoach && !opts.remix?.flight && playerIdx===0 && p.combo===4) playCoachCue("You've got it!");
    p.combo++;
    p.hits++;
    if (p.combo > p.maxCombo) p.maxCombo = p.combo;

    const streakMult = Math.min(4, 1 + Math.floor(p.combo / 5));
    const gold=opts.remix && (opts.remix.flight?stage(opts.remix,beat).final:beat>=64);
    if(gold){
      p.gold.add(beat);
      g.gold.add(beat);
      setFinale(g.gold.size);
    }
    const total = points * streakMult * (gold?2:1);
    p.score += total;

    const prefix = g.effectivePlayers === 2 ? `P${playerIdx + 1} ` : "";
    g.floatingTexts.push({
      x,
      y,
      text: `${prefix}${gold?"★ ×2 ":""}${text} +${total}`,
      color,
      alpha: 1,
      award: timingHit ? {perfect:text==="PERFECT!",points:total,player:playerIdx,
        split:g.effectivePlayers===2,double:Boolean(gold)} : null,
      vy: -2.2
    });
    syncHud();
  }, [syncHud]);

  const softenCombo = useCallback((playerIdx) => {
    const isPlaylist = settingsRef.current.youtubeSource?.type === "playlist";
    if (isPlaylist || settingsRef.current.noFail) return; // Continuous Dance never punishes misses
    const p = gameRef.current.players[playerIdx];
    const diff = settingsRef.current.difficulty || "normal";
    if (diff !== "easy") {
      p.combo = 0;
      syncHud();
    }
  }, [syncHud]);

  const getEffectiveBpm = useCallback(() => {
    if (settingsRef.current.audioSource === "youtube") {
      return gameRef.current.activeTrackRhythm?.bpm || settingsRef.current.bpm || 116;
    }
    return settingsRef.current.bpm || 128;
  }, []);

  const spawnTarget = useCallback((playerIdx, limbId, x, y) => {
    const limb = ALL_LIMBS.find((l) => l.id === limbId);
    if (!limb) return;
    const beatSec = 60 / getEffectiveBpm();
    const tick = clockRef.current.tick();
    const now = tick.trackNow;
    const isSplit = gameRef.current.effectivePlayers === 2;
    const isFreePlay =
      settingsRef.current.audioSource === "youtube" &&
      gameRef.current.activeTrackRhythm?.rhythmTier !== "matched";
    const player=gameRef.current.players[playerIdx];
    const opts=settingsRef.current;
    const level=tune(player,opts);
    const canvas=canvasRef.current;
    const point=targetFor(player.body,limbId,x,y,playerIdx,isSplit,level,canvas.width,canvas.height);
    const g=gameRef.current;
    const hitTime=opts.audioSource==="youtube" && g.songMap && g.guidedChart ?
      timeFor(g.songMap,g.currentBeatNum+APPROACH_BEATS) : now+APPROACH_BEATS*beatSec;
    const windowSec=(isFreePlay ? .78 : .48)-level*.085;
    gameRef.current.targets.push({
      playerIdx, limbId:limb.id, label:limb.label, color:limb.color,
      ...point, window:windowSec,
      beat:g.currentBeatNum+APPROACH_BEATS,
      spawnTime: now,
      hitTime,
      expireTime: hitTime + windowSec
    });
  }, [getEffectiveBpm]);

  const spawnRandomTargetForPlayer = useCallback((playerIdx) => {
    const bodyMode = gameRef.current.activeBodyMode;
    const isSplit = gameRef.current.effectivePlayers === 2;
    const pool = getActiveLimbs(bodyMode);
    const limb = pool[Math.floor(Math.random() * pool.length)];
    const isLeftLimb = limb.id.startsWith("left");
    const zoneY = bodyMode === "hands" ? limb.zoneYHands : limb.zoneYFull;
    const y = zoneY[0] + Math.random() * (zoneY[1] - zoneY[0]);

    let x;
    if (!isSplit) {
      x = isLeftLimb ? 0.16 + Math.random() * 0.32 : 0.52 + Math.random() * 0.32;
    } else {
      const laneMin = playerIdx === 0 ? 0.07 : 0.56;
      const laneWidth = 0.37;
      x = isLeftLimb
        ? laneMin + Math.random() * (laneWidth * 0.48)
        : laneMin + laneWidth * 0.52 + Math.random() * (laneWidth * 0.48);
    }
    spawnTarget(playerIdx, limb.id, x, y);
  }, [spawnTarget]);

  const spawnChoreoStep = useCallback((playerIdx, beatNum) => {
    const bodyMode = gameRef.current.activeBodyMode;
    const isSplit = gameRef.current.effectivePlayers === 2;
    const step = Math.floor(beatNum / 2) % 8;
    const laneMin = !isSplit ? 0.14 : playerIdx === 0 ? 0.06 : 0.54;
    const laneSpan = !isSplit ? 0.72 : 0.40;

    const patterns = [
      [{ limb: "left_hand", rx: 0.25, y: 0.42 }],
      [{ limb: "right_hand", rx: 0.75, y: 0.42 }],
      [{ limb: "left_hand", rx: 0.20, y: 0.28 }],
      [{ limb: "right_hand", rx: 0.80, y: 0.28 }],
      [
        { limb: "left_hand", rx: 0.24, y: 0.18 },
        { limb: "right_hand", rx: 0.76, y: 0.18 }
      ],
      [{ limb: "left_hand", rx: 0.35, y: 0.24 }],
      [
        bodyMode === "full"
          ? { limb: "left_foot", rx: 0.28, y: 0.74 }
          : { limb: "left_hand", rx: 0.22, y: 0.55 }
      ],
      [
        bodyMode === "full"
          ? { limb: "right_foot", rx: 0.72, y: 0.74 }
          : { limb: "right_hand", rx: 0.78, y: 0.55 }
      ]
    ];

    for (const move of patterns[step]) {
      spawnTarget(playerIdx, move.limb, laneMin + move.rx * laneSpan, move.y);
    }
  }, [spawnTarget]);

  const spawnTracePattern = useCallback((playerIdx, shapeIdx = null) => {
    const isSplit = gameRef.current.effectivePlayers === 2;
    const beatSec = 60 / getEffectiveBpm();
    const now = clockRef.current.tick().trackNow;
    const laneMin = !isSplit ? 0.16 : playerIdx === 0 ? 0.06 : 0.54;
    const laneW = !isSplit ? 0.68 : 0.40;

    const shapes = [
      {
        name: "PRAISE ARC",
        limbId: "right_hand",
        pts: [
          { rx: 0.15, y: 0.56 },
          { rx: 0.30, y: 0.32 },
          { rx: 0.50, y: 0.22 },
          { rx: 0.70, y: 0.32 },
          { rx: 0.85, y: 0.56 }
        ]
      },
      {
        name: "LEFT SWEEP",
        limbId: "left_hand",
        pts: [
          { rx: 0.85, y: 0.56 },
          { rx: 0.70, y: 0.32 },
          { rx: 0.50, y: 0.22 },
          { rx: 0.30, y: 0.32 },
          { rx: 0.15, y: 0.56 }
        ]
      },
      {
        name: "HALO CIRCLE",
        limbId: "right_hand",
        pts: [
          { rx: 0.50, y: 0.20 },
          { rx: 0.76, y: 0.34 },
          { rx: 0.50, y: 0.52 },
          { rx: 0.24, y: 0.34 },
          { rx: 0.50, y: 0.20 }
        ]
      },
      {
        name: "LIGHTNING ZIG",
        limbId: "left_hand",
        pts: [
          { rx: 0.22, y: 0.24 },
          { rx: 0.74, y: 0.36 },
          { rx: 0.26, y: 0.48 },
          { rx: 0.78, y: 0.60 }
        ]
      }
    ];

    const chosen = shapes[(shapeIdx !== null ? shapeIdx : Math.floor(Math.random() * shapes.length)) % shapes.length];
    const limb = ALL_LIMBS.find((l) => l.id === chosen.limbId);

    const body = gameRef.current.players[playerIdx].body;
    const points = chosen.pts.map(({rx,y})=>{
      if(!body) return {x:laneMin+rx*laneW,y};
      const edge=isSplit?playerIdx*.5:0;
      return {x:Math.max(edge+.05,Math.min(edge+(isSplit?.45:.95),body.x+(rx-.5)*body.rx*1.7)),
              y:Math.max(.15,Math.min(.85,body.y+(y-.42)*body.ry*2))};
    });
    gameRef.current.traces.push({
      playerIdx,
      limbId: limb.id,
      label: `${limb.label} • ${chosen.name}`,
      color: limb.color,
      points,
      completedIdx: 0,
      spawnTime: now,
      endTime: now + 4.5 * beatSec
    });
  }, [getEffectiveBpm]);

  const triggerChallenge = useCallback((type, beatNum, announce = true) => {
    const g = gameRef.current;
    const { audioSource, themeId, voiceCoach } = settingsRef.current;
    const bodyMode = g.activeBodyMode;
    const theme = THEMES[themeId] || THEMES.volcano;
    const beatSec = 60 / getEffectiveBpm();
    const playSfx = audioSource === "synth" || audioSource === "mp3";
    const now = clockRef.current.tick().trackNow;
    const activeIndices = g.activePlayerIndices;

    g.players.forEach(p=>{p.survivedChallenge=true; p.seen=0; p.required=0; p.anchor=null;});
    g.gateCharge = 0;

    if (type === "LAVA") {
      g.activeChallenge = {
        type: "LAVA",
        startBeat: beatNum,
        endBeat: beatNum + 7,
        graceUntil: now + beatSec * 1.5
      };
      setBanner({
        visible: true,
        move: g.guidedChart || bodyMode !== "full" ? "hands" : "jump",
        text: g.guidedChart ? "HANDS HIGH!" : bodyMode !== "full" ? theme.floorBannerHands : theme.floorBannerFull,
        gradient: "linear-gradient(90deg, #ea580c, #dc2626)"
      });
      speakCoach(theme.floorVoice, voiceCoach && announce);
      if (playSfx && !theme.isChoreoMode) soundRef.current.playLavaRumble();
    } else if (type === "DUCK") {
      g.activeChallenge = { type: "DUCK", graceUntil:now+beatSec*1.5, startBeat: beatNum, endBeat: beatNum + 6 };
      setBanner({
        visible: true,
        move: "duck",
        text: theme.overheadBanner,
        gradient: "linear-gradient(90deg, #dc2626, #991b1b)"
      });
      speakCoach(theme.overheadVoice, voiceCoach && announce);
      if (playSfx && !theme.isChoreoMode) soundRef.current.playLaserSweep();
    } else if (type === "FREEZE") {
      g.targets = [];
      g.activeChallenge = {
        type: "FREEZE",
        startBeat: beatNum,
        endBeat: beatNum + 6,
        graceUntil: now + beatSec * 1.35
      };
      setBanner({
        visible: true,
        move: "freeze",
        text: theme.freezeBanner,
        gradient: "linear-gradient(90deg, #0891b2, #0284c7)"
      });
      speakCoach(theme.freezeVoice, voiceCoach && announce);
      soundRef.current.playFreezeBell();
    } else if (type === "GATE") {
      g.targets = [];
      g.activeChallenge = {
        type: "GATE",
        startBeat: beatNum,
        endBeat: beatNum + 7,
        completed: false
      };
      setBanner({
        visible: true,
        move: "hands",
        text: theme.gateBanner,
        gradient: "linear-gradient(90deg, #ca8a04, #16a34a)"
      });
      speakCoach(theme.gateVoice, voiceCoach);
      soundRef.current.playGateChord();
    } else if (type === "JUMP") {
      g.activeChallenge = { type: "JUMP", startBeat: beatNum, endBeat: beatNum + 6 };
      setBanner({
        visible: true,
        move: "hands",
        text: theme.celebrationBanner,
        gradient: "linear-gradient(90deg, #0284c7, #2563eb)"
      });
      speakCoach(theme.celebrationVoice, voiceCoach);
      soundRef.current.playHitChime(true, 1.25);
      if (g.effectivePlayers === 1) {
        const pIdx = activeIndices[0] ?? 0;
        spawnTarget(pIdx, "left_hand", 0.32, 0.15);
        spawnTarget(pIdx, "right_hand", 0.68, 0.15);
      } else {
        spawnTarget(0, "left_hand", 0.14, 0.15);
        spawnTarget(0, "right_hand", 0.36, 0.15);
        spawnTarget(1, "left_hand", 0.64, 0.15);
        spawnTarget(1, "right_hand", 0.86, 0.15);
      }
    }
  }, [getEffectiveBpm, spawnTarget]);

  const recordSpecialCue = useCallback((cueType) => {
    const g = gameRef.current;
    if (!g.isPlaying || !settingsRef.current.isRecording) return;
    const beatNum = g.currentBeatNum;
    if (cueType === "TRACE") {
      const shapeIdx = g.recordedEvents.filter((e) => e.kind === "trace").length;
      g.recordedEvents.push({ beat: beatNum, kind: "trace", shapeIdx });
      setRecordedCount(g.recordedEvents.length);
      spawnTracePattern(0, shapeIdx);
      return;
    }
    g.recordedEvents.push({ beat: beatNum, kind: "challenge", challengeType: cueType });
    setRecordedCount(g.recordedEvents.length);
    triggerChallenge(cueType, beatNum);
  }, [spawnTracePattern, triggerChallenge]);

  const handleVisualBeat = useCallback((beatNum) => {
    const g = gameRef.current;
    const canvas = canvasRef.current;
    if (!g.isPlaying || clockRef.current.isPaused || g.identityAmbiguous || !canvas) return;

    g.currentBeatNum = beatNum;
    g.beatPulse = 1.0;
    const { themeId, isRecording, activeRoutine } = settingsRef.current;
    const theme = THEMES[themeId] || THEMES.volcano;
    const activeIndices = g.activePlayerIndices;
    const isSplit = g.effectivePlayers === 2;

    if (g.activeChallenge && beatNum >= g.activeChallenge.endBeat) {
      setGuidedCue(null);
      const cType = g.activeChallenge.type;
      if (!isRecording && (cType === "DUCK" || cType === "LAVA" || cType === "FREEZE")) {
        const pts = cType === "LAVA" ? 60 : 50;
        const label =
          cType === "LAVA"
            ? theme.floorWinText
            : cType === "FREEZE"
              ? theme.freezeWinText
              : theme.overheadWinText;
        for (const pIdx of activeIndices) {
          if (g.players[pIdx].required>.35 && g.players[pIdx].seen>=.72*g.players[pIdx].required)
            recordAttempt(g.players[pIdx],survived(g.players[pIdx]));
          if (survived(g.players[pIdx])) {
            const zoneCenterX = !isSplit ? 0.5 : pIdx === 0 ? 0.25 : 0.75;
            addScore(pIdx, pts, canvas.width * zoneCenterX, canvas.height * 0.35, label, "#fde047");
            soundRef.current.playHitChime(true, pIdx === 0 ? 1.0 : 1.12);
          }
        }
      }
      g.activeChallenge = null;
      setBanner((b) => ({ ...b, visible: false }));
    }

    if (isRecording) return;

    if (g.guidedChart) {
      const cueSettings = settingsRef.current;
      const {style,team,duration,bpm,voiceCoach,gameMode,difficulty}=cueSettings;
      const flight=cueSettings.remix?.flight;
      if(cueSettings.remix?.index===petIndex)return;
      const leg=flight?stage(cueSettings.remix,beatNum):null;
      const line=flight?hostLine(cueSettings.remix,beatNum):null;
      if(flight){
        g.world=leg.index;
        g.stageProgress=leg.local/(cueSettings.remix.marathon?300:80);
        if(cueSettings.adventureVoice && cueSettings.remix.index!==patrolIndex && line)playCoachCue(line);
        if(leg.rest){
          if(leg.local%100===0)g.players.forEach(p=>{p.poseGoal=null;});
          if(leg.local%100===0)for(const p of g.players){
            p.jumpHeld=false;
            p.reinsHeld=false;
          }
          setGuidedCue({icon:"♫",text:leg.local<20?"March in place":"Take a breather",move:"dance"});
          return;
        }
        if(cueSettings.remix.marathon && leg.local%100===20)setGuidedCue(null);
      }
      const part=flight ? (leg.final?"Double points":leg.world.loot) : cueSettings.remix ? act(beatNum) : g.songMap ? (g.songMap.sections?.[Math.floor(beatNum/8)] || "On beat") : section(beatNum,Math.floor(duration*bpm/60));
      if (!g.songMap && voiceCoach && !cueSettings.practice && !activeRoutine && [44,140].includes(beatNum) && style==="dance")
        playCoachCue(beatNum===44 ? "Here comes the chorus!" : "One more time together!");
      const mirror=team==="mirror" && isSplit && !cueSettings.practice;
      const passive=style==="freeze" && !cueSettings.practice && !activeRoutine && !mirror;
      if (mirror && beatNum%8===0) {
        g.leadStart=mirrorPose(g.players[0],canvas.height);
        setGuidedCue({text:"P1 • Choose a reach",icon:"↔",move:"dance"});
      }
      const adapt=(move,p)=>{
        const restricted=gameMode==="seated" || gameMode==="hands" || (gameMode==="auto" && p.body?.seated);
        if(flight)return flightMove(move,gameMode==="hands"||gameMode==="seated");
        return moveForMode(move, restricted || (!p.feet && move?.startsWith("step")) ? "hands" : gameMode,difficulty);
      };
      if (mirror && beatNum%8===4) {
        const pose=mirrorPose(g.players[0],canvas.height);
        const move=pose!==g.leadStart ? pose : null;

        setGuidedCue(move ? {...MOVE_CUES[move],move,next:true,text:"P2 • "+MOVE_CUES[move].text} : {text:"P1 • Lift a hand",icon:"↑",move:"reach_up"});
        if (move) {
          for(const [id,x,y] of moveTargets(move)) spawnTarget(1,id,.54+x*.4,y);
          addScore(0,10,canvas.width*.25,canvas.height*.4,"LEADER","#fde047");
        }
      }
      if (mirror) return;
      const playground=cueSettings.remix?.playground;
      const drill=n=>n>0&&n%6===0?(cueSettings.drill||"leap"):undefined;
      const raw=playground?drill(beatNum+APPROACH_BEATS):g.guidedChart[beatNum+APPROACH_BEATS];
      const current=playground?undefined:g.guidedChart[beatNum];
      const option=flight&&g.world===5?rideEvent(beatNum+(raw?APPROACH_BEATS:0),cueSettings.remix.level,cueSettings.remix.route):null;
      const sharedMove=(m)=>adapt(m,{body:{seated:activeIndices.some(i=>g.players[i].body?.seated)},feet:activeIndices.every(i=>g.players[i].feet)});
      const rest=beatNum%8===1 && !cueSettings.practice && !activeRoutine && moveTargets(sharedMove(raw)).length && activeIndices.every(i=>tune(g.players[i],cueSettings)<=-2);
      if (rest) {
        setGuidedCue({text:"Catch your breath",icon:"♫",move:"dance"});
        g.restBeat=beatNum+APPROACH_BEATS;
        return;
      }
      if (beatNum===g.restBeat) { setGuidedCue(null); return; }
      const preview=sharedMove(raw);
      const actual=sharedMove(current);
      if (passive && g.activeChallenge?.type==="FREEZE" && !current) return;
      if (preview || actual) {
        const move=preview||actual;
        const choose=(option?.open||playground)&&/^(bank|steer)_/.test(move);
        const cue=choose?{icon:"↔",text:move.startsWith("steer")?"Reach either side":"Pick a side"}:flight?obstacles[move]:MOVE_CUES[move];
        if(!flight||preview||activeIndices.some(i=>g.players[i].poseGoal))
          setGuidedCue({...cue,move:cue.demo||move,next:!!preview && !flight,part,beat:beatNum+(preview?APPROACH_BEATS:0)});
        if(preview && !choose && cueSettings.remix?.index!==patrolIndex && (flight?cueSettings.adventureVoice:voiceCoach) && !line)playCoachCue(cue.text);
      } else if (passive && !g.activeChallenge && beatNum%2===0) {
        setGuidedCue({...MOVE_CUES.dance,move:"dance"});
      } else if (!flight && !g.activeChallenge && g.guidedChart[beatNum-2]) setGuidedCue(null);
      if (raw) for(const i of activeIndices) {
        const p=g.players[i];
        const level=tune(p,cueSettings);
        const reach=preview;
        if(flight&&p.poseGoal){
          const missed=p.poseGoal;
          g.report?.outcome(missed.name,missed.lastMatch!=null?"too brief":missed.seen<=.3?"limited visibility":"pose missed");
          if(missed.seen>.3){recordAttempt(p,false);softenCombo(i);g.misses++;}
        }
        if(Object.hasOwn(poses,reach) || flight && Object.hasOwn(obstacles,reach)){
          const beat=beatNum+APPROACH_BEATS;
          const cueTime=flight&&cueSettings.audioSource==="youtube"?courseCue(g.songMap,g.roundEndTime-cueSettings.duration,beat):null;
          const due=cueTime?.due??(g.songMap ? timeFor(g.songMap,beat) : clockRef.current.tick().trackNow+APPROACH_BEATS*60/getEffectiveBpm());
          p.poseGoal={name:reach,beat,due,chorus:cueTime?.chorus,held:0,seen:0,gold:flight && stage(cueSettings.remix,beat).final};
          if(option){
            Object.assign(p.poseGoal,option);
            if(playground)p.poseGoal.open=true;
          }
          if(flight){p.tip="";beginEncounter(p,g.world);}
        }
        if (level<=-2 && beatNum%8===1 && !cueSettings.practice && !activeRoutine && moveTargets(reach).length) {
          g.floatingTexts.push({x:canvas.width*(i?.75:.25),y:canvas.height*.34,text:"REST",color:"#fff",alpha:1,vy:-.25});
          continue;
        }
        for(const [id,x,y] of moveTargets(reach)) spawnTarget(i,id,isSplit ? (i ? .54 : .06)+x*.4 : x,y);
        if(level===2 && !cueSettings.remix && !cueSettings.predictable && (reach==="reach_left" || reach==="reach_right")){
          const side=reach==="reach_left" ? .72 : .28;
          spawnTarget(i,side>.5?"right_hand":"left_hand",isSplit?(i?.54:.06)+side*.4:side,.3);
          g.targets.at(-1).bonus=true;
        }
      }
      if (["duck","freeze","gate","lava"].includes(actual)) triggerChallenge(actual.toUpperCase(),beatNum,false);
      return;
    }

    if (activeRoutine && Array.isArray(activeRoutine.events)) {
      const dueEvents = activeRoutine.events.filter((ev) => ev.beat === beatNum);
      for (const ev of dueEvents) {
        if (ev.kind === "challenge") {
          if (settingsRef.current.gameMode === "seated" && ev.challengeType !== "FREEZE") continue;
          triggerChallenge(ev.challengeType, beatNum);
        } else if (ev.kind === "trace") {
          for (const pIdx of activeIndices) {
            spawnTracePattern(pIdx, ev.shapeIdx ?? 0);
          }
        } else if (ev.kind === "target") {
          if (settingsRef.current.gameMode === "seated" && ev.limbId?.endsWith("_foot")) continue;
          if (!isSplit) {
            spawnTarget(activeIndices[0] ?? 0, ev.limbId, ev.x, ev.y);
          } else {
            spawnTarget(0, ev.limbId, 0.06 + ev.x * 0.40, ev.y);
            spawnTarget(1, ev.limbId, 0.54 + ev.x * 0.40, ev.y);
          }
        }
      }
      return;
    }

    const isPlaylist = settingsRef.current.youtubeSource?.type === "playlist";
    const action = schedulerRef.current.evaluateBeat({
      beatNum,
      hasActiveChallenge: Boolean(g.activeChallenge),
      hasActiveTraces: g.traces.length > 0,
      difficulty: isPlaylist ? "easy" : settingsRef.current.difficulty || "normal"
    });

    if (action.type === "CHALLENGE") {
      if (settingsRef.current.gameMode !== "seated" || action.challengeType === "FREEZE") {
        triggerChallenge(action.challengeType, beatNum);
      }
      return;
    }

    if (action.type === "TRACE") {
      for (const pIdx of activeIndices) {
        spawnTracePattern(pIdx, action.shapeIdx + pIdx);
      }
      return;
    }

    if (action.type === "REACH") {
      const intensities = settingsRef.current.phraseIntensity;
      const phraseIdx = Math.floor(beatNum / 8);
      const sectionEnergy = Array.isArray(intensities) && intensities[phraseIdx] !== undefined
        ? intensities[phraseIdx]
        : 0.65;

      if (sectionEnergy < 0.35) {
        if (beatNum % 4 === 0) {
          for (const pIdx of activeIndices) {
            const laneX = !isSplit ? 0.32 : pIdx === 0 ? 0.22 : 0.72;
            spawnTarget(pIdx, "left_hand", laneX, 0.38);
          }
        }
        return;
      }

      if (theme.isChoreoMode) {
        for (const pIdx of activeIndices) {
          spawnChoreoStep(pIdx, beatNum);
        }
      } else if (!isSplit) {
        const pIdx = activeIndices[0] ?? 0;
        if (g.targets.length < 3) spawnRandomTargetForPlayer(pIdx);
      } else {
        const p0Count = g.targets.filter((t) => t.playerIdx === 0).length;
        const p1Count = g.targets.filter((t) => t.playerIdx === 1).length;
        if (beatNum % 4 === 0) {
          if (p0Count < 2) spawnRandomTargetForPlayer(0);
          if (p1Count < 2) spawnRandomTargetForPlayer(1);
        } else {
          const targetPlayer = (beatNum / 2) % 2;
          if ((targetPlayer === 0 ? p0Count : p1Count) < 2) {
            spawnRandomTargetForPlayer(targetPlayer);
          }
        }
      }
    }
  }, [addScore, canvasRef, spawnChoreoStep, spawnRandomTargetForPlayer, spawnTarget, spawnTracePattern, triggerChallenge]);

  const startLoopWithCurrentSettings = useCallback((firstBeat = 0) => {
    const { trackId, audioSource } = settingsRef.current;
    const bpm = getEffectiveBpm();
    const muteSynthDrums = audioSource === "youtube" || audioSource === "mic";
    soundRef.current.startLoop({
      route:settingsRef.current.remix?.route||0,remix:!!settingsRef.current.remix,marathon:!!settingsRef.current.remix?.marathon,
      phase:Math.max(0,settingsRef.current.firstBeatSeconds||0),
      total:Math.floor(settingsRef.current.duration*bpm/60),
      silence:settingsRef.current.style==="freeze" ? Object.entries(gameRef.current.guidedChart||{}).filter(([,m])=>m==="freeze").map(([b])=>+b) : [],
      bpm,
      trackId,
      muteSynthDrums,
      latencyOffsetSec: latencySecRef.current,
      firstBeat,
      useCustomAudio: audioSource === "mp3",
      onVisualBeat: (beatNum) => {
        if (settingsRef.current.audioSource !== "mic") {
          handleVisualBeat(beatNum);
        }
      }
    });
  }, [getEffectiveBpm, handleVisualBeat]);

  const pauseGame = useCallback((reason = "user") => {
    const g = gameRef.current;
    if (!g.isPlaying) return;
    if (!lifecycleRef.current.requestPause(reason)) return;
    g.report?.pause(reason==="tracking" && performance.now()-g.fresh>550?"camera":reason);
    if (reason === "tracking") {
      g.trackingPauses++;
      countPlaytestEvent("tracking_pauses");
    }

    stopCoachCue();
    const pausedAt = clockRef.current.pause();
    g.remainingAtPause = Math.max(0, g.roundEndTime - pausedAt);
    soundRef.current.stopLoop();
    setCountdownNumber(null);

    if (
      settingsRef.current.audioSource === "youtube" &&
      reason !== "media" &&
      ytPlayerRef?.current?.pauseVideo
    ) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    }

    g.resumeGesture=reason==="user"&&settingsRef.current.handsFree&&!settingsRef.current.isRecording?{}:null;
    setResumeHold(g.resumeGesture?-1:null);
    setFinding(reason==="tracking"?"player":false);
    setIsPaused(true);
    setScreen("playing");
    setBanner({
      visible: true,
      text:
        reason === "tracking"
          ? "👋 STEP INTO THE PICTURE!"
          : reason === "media"
            ? "⏳ MUSIC PAUSED..."
            : "⏸ PAUSED",
      gradient: "linear-gradient(90deg, #475569, #334155)"
    });
  }, [ytPlayerRef]);

  const resumeGame = useCallback((source = "user") => {
    const g = gameRef.current;
    if (!g.isPlaying || !clockRef.current.isPaused) return;

    g.resumeGesture=null;
    setResumeHold(null);
    if (source==="tracking") {
      lifecycleRef.current.startPlaying();
      setScreen("playing");
      setFinding(false);
    }
    if (settingsRef.current.audioSource === "youtube" && (source === "user" || source==="tracking")) {
      lifecycleRef.current.pauseReason = "media";
      setBanner({
        visible: true,
        text: "⏳ RESUMING MUSIC...",
        gradient: "linear-gradient(90deg, #0284c7, #0369a1)"
      });
      if (ytPlayerRef?.current?.playVideo) {
        try {
          ytPlayerRef.current.playVideo();
        } catch {
          // User can tap video box directly if needed
        }
      }
      return;
    }

    if (source === "user" && !lifecycleRef.current.requestUserResume()) return;

    const pausedDuration = clockRef.current.resume();
    const tick = clockRef.current.tick();
    const now = tick.trackNow;

    if (settingsRef.current.audioSource !== "youtube") {
      g.players.forEach(p=>{if(p.poseGoal)p.poseGoal.due+=pausedDuration;shiftEncounters(p,pausedDuration);});
      g.targets.forEach((t) => {
        t.spawnTime += pausedDuration;
        t.hitTime += pausedDuration;
        t.expireTime += pausedDuration;
      });
      g.traces.forEach((tr) => {
        tr.spawnTime += pausedDuration;
        tr.endTime += pausedDuration;
      });
      if (g.activeChallenge?.graceUntil) {
        g.activeChallenge.graceUntil += pausedDuration;
      }
    }

    // The first simulation step after a pause must exclude countdown time.
    g.lastTickNow = now;
    g.roundEndTime = now + g.remainingAtPause;
    setFinding(false);
    setIsPaused(false);
    setBanner((b) => ({ ...b, visible: false }));
    if (settingsRef.current.audioSource !== "youtube") {
      startLoopWithCurrentSettings(g.guidedChart ? g.currentBeatNum + 1 : 0);
    }
  }, [startLoopWithCurrentSettings, ytPlayerRef]);

  const runCancellableCountdown = useCallback(async (onComplete) => {
    const token = lifecycleRef.current.beginCountdown();
    setScreen("countdown");
    const opts=settingsRef.current;
    if(!gameRef.current.isPlaying && opts.remix?.flight && opts.remix.index!==patrolIndex && opts.adventureVoice && !opts.remix.marathon)
      playCoachCue(stage(opts.remix,0).world.intro);

    for (const step of [3, 2, 1]) {
      if (!lifecycleRef.current.isTokenValid(token)) {
        setCountdownNumber(null);
        return false;
      }
      setCountdownNumber(step);
      soundRef.current.playCountdownTick(false);
      await new Promise((r) => setTimeout(r, 700));
    }

    if (!lifecycleRef.current.isTokenValid(token)) {
      setCountdownNumber(null);
      return false;
    }

    setCountdownNumber("GO!");
    soundRef.current.playCountdownTick(true);
    await new Promise((r) => setTimeout(r, 400));

    if (!lifecycleRef.current.isTokenValid(token)) {
      setCountdownNumber(null);
      return false;
    }

    setCountdownNumber(null);
    onComplete();
    return true;
  }, []);

  /**
   * Called whenever YouTube advances to a new song inside a playlist (or loads initial song).
   * Clears previous song targets/challenges, resolves per-track rhythm, and preserves Session Time & Scores.
   */
  const applySongMap=useCallback((id,map)=>{
    const g=gameRef.current;
    const opts=settingsRef.current;
    if(opts.audioSource!=="youtube" || g.videoId && g.videoId!==id && g.isPlaying) return;
    const timingChanged=g.videoId!==id || g.songMap?.revision!==map.revision || map.confidence<80;
    g.videoId=id;
    g.songMap=map.confidence>=80 ? map : null;
    g.activeTrackRhythm={bpm:map.bpm,firstBeatSeconds:map.firstBeatSeconds,
      rhythmTier:g.songMap?"matched":"basic"};
    if (g.isPlaying && !opts.activeRoutine && !opts.isRecording) {
      g.guidedChart=choreography(map,opts);
      if(timingChanged){
        g.players.forEach(p=>{p.poseGoal=null;});
        g.targets=[];g.traces=[];g.activeChallenge=null;g.lastYtBeatIndex=-1;
        setGuidedCue(null);setBanner(b=>({...b,visible:false}));
      }
    }
  },[]);
  const handleYouTubeTrackChanged = useCallback((trackMeta) => {
    const g = gameRef.current;
    const rhythm = resolveTrackRhythm(trackMeta?.videoId);
    g.activeTrackRhythm = rhythm;
    g.videoId=trackMeta.videoId;
    const stored=loadSavedYouTubeBeatmap(g.videoId)?.shared;
    g.songMap=stored?.confidence>=80 ? stored : null;
    if(g.isPlaying && !settingsRef.current.activeRoutine){
      g.guidedChart=choreography(g.songMap,settingsRef.current);
      setGuidedCue(null);
    }
    setCurrentTrackInfo(trackMeta);

    if (g.isPlaying) {
      g.players.forEach(p=>{p.poseGoal=null;});
      g.songsCompleted++;
      g.targets = [];
      g.traces = [];
      g.activeChallenge = null;
      g.lavaLevel = 0;
      g.gateCharge = 0;
      g.lastYtBeatIndex = -1;
      g.lastTickNow = null;
      clockRef.current.resetTrack(0);
      schedulerRef.current.reset();

      if (trackMeta?.title) {
        setBanner({
          visible: true,
          text: `🎵 NEXT SONG: ${trackMeta.title.toUpperCase()}`,
          gradient: "linear-gradient(90deg, #0284c7, #2563eb)"
        });
        setTimeout(() => {
          setBanner((b) => (b.text.startsWith("🎵 NEXT SONG:") ? { ...b, visible: false } : b));
        }, 2800);
      }
    }
  }, []);

  const skipPlaylistSong = useCallback(() => {
    if (ytPlayerRef?.current?.nextVideo) {
      try {
        ytPlayerRef.current.nextVideo();
      } catch {
        // Ignore
      }
    }
  }, [ytPlayerRef]);

  const beginRound = useCallback((overrideSettings = null) => {
    const g = gameRef.current;
    if (overrideSettings) {
      settingsRef.current = { ...settingsRef.current, ...overrideSettings };
    }
    const { duration, isRecording, themeId, voiceCoach, audioSource, numPlayers } = settingsRef.current;
    const theme = THEMES[themeId] || THEMES.volcano;

    lifecycleRef.current.startPlaying();
    clockRef.current.reset(audioSource === "youtube" ? "youtube" : "audio");
    playerTrackerRef.current.reset(numPlayers, performance.now());
    playerTrackerRef.current.lastSingleCenterX=g.players[0].body?.x??.5;
    playerTrackerRef.current.effectivePlayers=numPlayers;
    g.effectivePlayers=numPlayers;
    g.teamBreak={};
    setSoloHold(null);
    g.activePlayerIndices=numPlayers===2 ? [0,1] : [0];
    setEffectivePlayersCount(numPlayers);
    g.restBeat=null;
    g.gold=new Set();
    setFinale(0);
    g.shared=0;
    g.lastHit=null;
    setEnergy(0);
    schedulerRef.current.reset();

    g.targets = [];
    g.traces = [];
    g.particles = [];
    g.floatingTexts = [];
    g.recordedEvents = [];
    g.activeChallenge = null;
    g.noPlayerSinceMs = null;
    g.playerReturnedSinceMs = null;
    g.lavaLevel = 0;
    g.gateCharge = 0;
    g.songsCompleted = 0;
    g.lastCountdownSec = -1;
    g.liveMicBeatCount = 0;
    g.currentBeatNum = -1;
    g.flightRoute=settingsRef.current.remix?.route||0;
    g.world=settingsRef.current.remix?.flight?stage(settingsRef.current.remix,0).index:0;
    g.friends=settingsRef.current.remix?.friends;
    g.run=g.world===petWorld?{lanes:[],seconds:0,hint:"Run in place",scored:0}:null;
    g.stageProgress=0;
    if(audioSource==="youtube"){
      const source=settingsRef.current.youtubeSource;
      const current=ytPlayerRef.current?.getVideoData?.()?.video_id;
      g.videoId=source?.videoId || current || source?.requestedVideoId || g.videoId;
      const saved=loadSavedYouTubeBeatmap(g.videoId);
      g.activeTrackRhythm=resolveTrackRhythm(g.videoId);
      g.songMap=saved?.shared?.confidence>=80?saved.shared:null;
    } else g.songMap=null;
    g.guidedChart = settingsRef.current.activeRoutine?.guidedMoves || choreography(g.songMap,settingsRef.current) || createGuidedChart(settingsRef.current);
    g.report=isRecording?null:startReport(numPlayers);
    const capture=videoRef.current?.srcObject?.getVideoTracks?.()[0]?.getSettings?.();
    if(capture?.width)g.report?.camera(capture);
    g.trackingPauses = 0;
    g.identityAmbiguous=false;
    g.misses = 0;
    setGuidedCue(null);
    setNextRoundTip(null);
    if (!isRecording) countPlaytestEvent("rounds_started");
    g.lastYtBeatIndex = -1;
    g.lastTickNow = null;

    g.players.forEach((p,i) => {
      const opts=settingsRef.current;
      p.race=(opts.remix?.index===8||opts.remix?.marathon)?newRace(opts.remix,opts.mountIndex?.[i]):null;
      p.poseGoal=null;
      p.encounters=[];
      p.tip="";
      p.gun=opts.remix?.index===patrolIndex?weapon():null;
      p.rideStars=0;
      p.jumpHeld=false;
      p.reinsHeld=false;
      p.stance=null;
      p.riderFrame=null;
      p.reference=p.lock=p.pending=p.grounded=p.adaptedAt=p.gatheredAt=p.previousGap=undefined;
      p.uncertain=false;
      p.gold=new Set();
      p.recent=[];
      p.successes=p.attempts=p.perfect=0;
      p.score = 0;
      p.combo = 0;
      p.maxCombo = 0;
      p.hits = 0;
      p.runEnergy = 0;
      p.isTurbo = false;
      p.prevMotionY = {};
      p.prevLandmarkPos = {};
      p.lastRecordedBeat = {};
      p.trailHistory = {};
      p.survivedChallenge = true;
    });

    syncHud();
    setRecordedCount(0);
    setMissionProgress(0);
    setFinding(false);
    setIsPaused(false);
    setBanner(
      isRecording
        ? {
            visible: true,
            text: "⏺ RECORDING ROUTINE — PUNCH & KICK ON THE BEAT!",
            gradient: "linear-gradient(90deg, #dc2626, #991b1b)"
          }
        : { visible: false, text: "", gradient: "" }
    );
    setIsUrgentTime(false);
    const isPlaylist = settingsRef.current.youtubeSource?.type === "playlist";
    setTimerDisplay(isPlaylist ? "00:00" : formatTime(duration));
    setScreen("playing");

    if (!isRecording && !settingsRef.current.remix?.flight) speakCoach(`Let's dance! ${theme.subtitle}`, voiceCoach);

    if (audioSource !== "youtube") {
      startLoopWithCurrentSettings();
      g.roundEndTime = clockRef.current.tick().trackNow + 0.25 + duration;
    } else {
      if (ytPlayerRef?.current?.playVideo) {
        try {
          ytPlayerRef.current.playVideo();
        } catch {
          // Ignore
        }
      }
      const startTick = clockRef.current.tick();
      g.roundEndTime = startTick.trackNow + duration;
    }
    g.isPlaying = true;
  }, [startLoopWithCurrentSettings, syncHud, ytPlayerRef]);

  const handleYouTubePlaying = useCallback(() => {
    const decision = lifecycleRef.current.handleExternalMediaPlaying();
    if (decision.action === "START_COUNTDOWN") {
      runCancellableCountdown(() => beginRound());
    } else if (decision.action === "RESUME_MEDIA") {
      resumeGame("media");
    }
  }, [beginRound, resumeGame, runCancellableCountdown]);

  const handleYouTubePaused = useCallback(() => {
    const decision = lifecycleRef.current.handleExternalMediaPaused();
    if (decision.action === "PAUSE_MEDIA") {
      pauseGame("media");
    }
  }, [pauseGame]);

  const recoverWithBuiltinMusic = useCallback(() => {
    const { shouldRestartRound } = lifecycleRef.current.recoverToBuiltinMusic();
    const course=settingsRef.current.remix?.flight;
    const builtinPatch = {
      audioSource: "synth",
      trackId: course?settingsRef.current.trackId:"volcano-dash",
      bpm: course?120:128,
      familySong:false,
      youtubeSource: null,
      hasPhaseLock: true,
      hasTempoEstimate: true,
      syncConfidence: 100
    };
    settingsRef.current = { ...settingsRef.current, ...builtinPatch };
    onFallbackToBuiltinMusic?.();
    setRecoveryError(null);
    setCountdownNumber(null);

    if (shouldRestartRound) {
      beginRound(builtinPatch);
    } else {
      setScreen("lobby");
    }
  }, [beginRound, onFallbackToBuiltinMusic]);

  const syncBeatOne = useCallback(() => {
    const g = gameRef.current;
    if (!g.isPlaying) return;
    g.targets = [];
    g.traces = [];
    g.beatPulse = 1.0;

    if (settingsRef.current.audioSource === "youtube" && ytPlayerRef?.current?.getCurrentTime) {
      const ytSec = ytPlayerRef.current.getCurrentTime();
      const bpm = getEffectiveBpm();
      const beatSec = 60 / bpm;
      const phaseOffset = Number((ytSec % beatSec).toFixed(3));
      g.lastYtBeatIndex = Math.floor((ytSec - phaseOffset) / beatSec);
      const vid = currentTrackInfo?.videoId || settingsRef.current.youtubeSource?.videoId;
      if (vid) {
        g.songMap=null;
        saveYouTubeBeatmap(vid, {
          bpm,
          firstBeatSeconds: phaseOffset,
          confidence: 92
        });
        g.activeTrackRhythm = resolveTrackRhythm(vid);
      }
      if (onBpmDetected) {
        onBpmDetected({
          bpm,
          firstBeatSeconds: phaseOffset,
          confidence: 92,
          hasPhaseLock: true
        });
      }
    } else {
      startLoopWithCurrentSettings();
    }

    const canvas = canvasRef.current;
    if (canvas) {
      g.floatingTexts.push({
        x: canvas.width * 0.5,
        y: canvas.height * 0.25,
        text: "🎯 BEAT ALIGNED!",
        color: "#00f0ff",
        alpha: 1,
        vy: -1.5
      });
    }
  }, [canvasRef, currentTrackInfo?.videoId, getEffectiveBpm, onBpmDetected, startLoopWithCurrentSettings, ytPlayerRef]);

  const stopAudioLearner = useCallback(() => {
    micRef.current.stop();
    setMicLearning(false);
    setMicLevel(0);
    setBeatFlash(false);
  }, []);

  const startAudioLearner = useCallback(async (mode = "tab") => {
    try {
      await micRef.current.start({
        mode,
        onLevel: (lvl) => setMicLevel(lvl),
        onBpmLearned: (detectedBpm) => {
          if (onBpmDetected) onBpmDetected(detectedBpm);
        },
        onBeat: () => {
          setBeatFlash(true);
          setTimeout(() => setBeatFlash(false), 110);
          if (
            gameRef.current.isPlaying &&
            !clockRef.current.isPaused &&
            settingsRef.current.audioSource === "mic"
          ) {
            gameRef.current.liveMicBeatCount++;
            handleVisualBeat(gameRef.current.liveMicBeatCount);
          }
        }
      });
      setMicMode(mode);
      setMicLearning(true);
    } catch (err) {
      setRecoveryError({
        title: "Audio Listener Unavailable",
        message: `Could not capture ${mode} audio (${err.message}). Play with Built-In Music instead!`
      });
    }
  }, [onBpmDetected, handleVisualBeat]);

  const finishRound = useCallback(() => {
    const g = gameRef.current;
    if (!g.isPlaying) return;
    g.isPlaying = false;
    g.targets = [];
    g.traces = [];
    g.particles = [];
    g.floatingTexts = [];
    g.activeChallenge = null;
    g.lavaLevel = 0;
    lifecycleRef.current.resetToLobby(settingsRef.current.audioSource);
    soundRef.current.stopLoop();
    micRef.current.stop();
    soundRef.current.playVictoryFanfare();

    if (settingsRef.current.audioSource === "youtube" && ytPlayerRef?.current?.pauseVideo) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    }

    setFinding(false);
    setIsPaused(false);
    setBanner((b) => ({ ...b, visible: false }));
    setIsUrgentTime(false);
    setMissionProgress(100);
    if (!settingsRef.current.isRecording) {
      g.report?.finish();
      g.report=null;
      countPlaytestEvent("rounds_finished");
      setNextRoundTip(replayTip({
        misses: g.misses,
        trackingPauses: g.trackingPauses,
        difficulty: settingsRef.current.difficulty,
        gameMode: settingsRef.current.gameMode
      }));
    }

    if (settingsRef.current.isRecording || !settingsRef.current.handsFree) {
      g.feed?.stop();
      g.cameraReady=false;
      videoRef.current?.srcObject?.getTracks().forEach(track=>track.stop());
      if(videoRef.current) videoRef.current.srcObject=null;
      setCameraPreview(false);
    }
    if (settingsRef.current.isRecording) {
      const s = settingsRef.current;
      const newRoutine = {
        id: `routine_${Date.now()}`,
        name: s.routineName?.trim() || `Custom Routine (${s.bpm} BPM)`,
        bpm: s.bpm,
        themeId: s.themeId,
        gameMode: g.activeBodyMode,
        youtubeUrl: s.youtubeUrl || "",
        events: g.recordedEvents
      };
      const updatedList = saveRoutine(newRoutine);
      onRoutineSaved?.(updatedList, newRoutine);
      setScreen("lobby");
      return;
    }

    const activePlayers = g.players
      .slice(0, g.effectivePlayers)
      .map((p) => ({
        race:raceStatus(p.race),rideStars:p.rideStars,gold:p.gold.size,attempts:p.attempts, successes:p.successes, perfect:p.perfect,
        id: p.id,
        name: p.name,
        accentColor: p.accentColor,
        score: p.score,
        hits: p.hits,
        maxCombo: p.maxCombo
      }));

    const topScore = Math.max(...activePlayers.map((p) => p.score));
    if (!settingsRef.current.practice) setHighScoreInfo(recordHighScore(settingsRef.current, topScore));
    setPodiumResults(activePlayers);
    stopCoachCue();
    setScreen("podium");
  }, [onRoutineSaved, ytPlayerRef]);

  const enableCameraPreview = useCallback(async (menuId) => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecoveryError({
          kind: "camera",
          title: "Camera Not Supported",
          message: "Open BodyBeat over HTTPS in Safari or Chrome to allow camera access."
        });
        return false;
      }
      if (!gameRef.current.cameraReady) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate:{ideal:30} },
          audio: false
        });
        if(!videoRef.current||(typeof menuId==="number"&&menuId!==gameRef.current.menuId)){
          stream.getTracks().forEach(t=>t.stop());
          return false;
        }
        const video = videoRef.current;
        video.setAttribute("playsinline", "true");
        video.muted = true;
        video.srcObject = stream;
        await video.play();
        if (video.readyState < 2) {
          await new Promise((res) => video.addEventListener("loadeddata", res, { once: true }));
        }
        if(typeof menuId==="number"&&menuId!==gameRef.current.menuId)return false;
        gameRef.current.cameraReady = true;
        gameRef.current.fresh=performance.now();
      }
      setCameraPreview(true);
      setRecoveryError(null);
      return true;
    } catch (err) {
      if(typeof menuId==="number"&&menuId!==gameRef.current.menuId)return false;
      if(videoRef.current?.srcObject){
        videoRef.current.srcObject.getTracks().forEach(t=>t.stop());
        videoRef.current.srcObject=null;
      }
      setRecoveryError({
        kind: "camera",
        title: "Camera Permission Needed",
        message: `Please allow camera access in your browser settings to play (${err.message}).`
      });
      return false;
    }
  }, [videoRef]);

  const openMenu=useCallback(async()=>{
    const g=gameRef.current;
    if(g.inMenu||g.isPlaying)return;
    g.inMenu=true;
    g.menuId=(g.menuId||0)+1;
    const id=g.menuId;
    g.menuFrame=null;
    setScreen("picker");
    // Unlock sound on the initial tap, before browser permission or gestures.
    void Promise.resolve(soundRef.current.ensureContext()).catch(()=>{});
    if(!await enableCameraPreview(id)&&id===g.menuId){
      g.inMenu=false;
      setScreen("lobby");
    }
  },[enableCameraPreview]);

  const startingRef = useRef(false);
  const startGame = useCallback(async (overrides,lanes=[],calibration) => {
    if (lifecycleRef.current.phase !== "lobby" || startingRef.current) return;
    startingRef.current = true;
    gameRef.current.inMenu=false;
    gameRef.current.menuFrame=null;
    if (overrides) settingsRef.current = { ...settingsRef.current, ...overrides };
    if(overrides?.remix?.flight && overrides.remix.index!==patrolIndex && settingsRef.current.adventureVoice){
      const list=overrides.remix.marathon?worlds:[stage(overrides.remix,0).world];
      loadHost([...list.flatMap(w=>[w.intro,w.twist,w.finish]),...prompts,
        ...Array.from(new Set(Object.values(overrides.activeRoutine.guidedMoves)),m=>obstacles[m].text),
        "Reach left","Reach right","Hands high"]);
    }
    try {
      setRecoveryError(null);
      await soundRef.current.ensureContext();
      if(settingsRef.current.audioSource==="synth")soundRef.current.prepareSong(settingsRef.current.trackId);

      if (settingsRef.current.audioSource === "mic" && !micRef.current.isListening) {
        await micRef.current.start({
          mode: "mic",
          onLevel: (lvl) => setMicLevel(lvl),
          onBpmLearned: (detectedBpm) => {
            if (onBpmDetected) onBpmDetected(detectedBpm);
          },
          onBeat: () => {
            if (
              gameRef.current.isPlaying &&
              !clockRef.current.isPaused &&
              settingsRef.current.audioSource === "mic"
            ) {
              gameRef.current.liveMicBeatCount++;
              handleVisualBeat(gameRef.current.liveMicBeatCount);
            }
          }
        });
        setMicMode("mic");
        setMicLearning(true);
      }

      if ("wakeLock" in navigator) {
        try {
          await navigator.wakeLock.request("screen");
        } catch {
          // Ignore
        }
      }

      const camOk = await enableCameraPreview();
      if (!camOk) {
        micRef.current.stop();
        countPlaytestEvent("camera_errors");
        return;
      }
      countPlaytestEvent("camera_ready");

      const game=gameRef.current;
      game.practiceMs=0;game.practiceFrame=null;game.demoComplete=null;game.demo=false;game.skipLesson=false;teach(false);guide("");
      game.fitStart=0; game.pairSince=null; game.lastGoodFit=0;
      const returning=calibration??lanes.map(i=>game.players[i].body);
      game.players.forEach((p,i)=>{p.samples=[];p.smoothedLandmarks={};p.body=returning[i]||null;});
      game.returning=[];
      playerTrackerRef.current.reset(settingsRef.current.numPlayers,performance.now());
      game.relaxed=false;
      if(!returning.length||settingsRef.current.remix?.index===patrolIndex&&!game.blastLearned){
        if(returning.length){
          game.demo=true;setFitting(0);teach(true);
          game.players.forEach(p=>{p.gun=weapon();});
        }
        setScreen("fit");
        setFitting(0);
        const ready=await new Promise(resolve=>{game.fit=resolve;});
        game.fit=null;
        if (!ready) return;
      }
      const prep = lifecycleRef.current.beginPreparingMedia(settingsRef.current.audioSource);
      if (prep.phase === "preparing_media") {
        if (!settingsRef.current.youtubeSource) {
          recoverWithBuiltinMusic();
          return;
        }
        setScreen("preparing_media");
        if (ytReadyRef?.current && ytPlayerRef?.current?.playVideo) {
          try {
            ytPlayerRef.current.playVideo();
            if (ytPlayerRef.current.getPlayerState?.() === 1) {
              handleYouTubePlaying();
            }
          } catch {
            // Stay in preparing_media where user can tap PLAY MUSIC or Built-In Music
          }
        }
        return;
      }

      await runCancellableCountdown(() => beginRound());
    } catch (err) {
      console.error("Start game failed:", err);
      lifecycleRef.current.resetToLobby(settingsRef.current.audioSource);
      setScreen("lobby");
      setCountdownNumber(null);
      setRecoveryError({
        title: "Could Not Start Dance",
        message: "Try again with Built-in Music."
      });
    } finally {
      startingRef.current = false;
    }
  }, [
    beginRound,
    enableCameraPreview,
    handleVisualBeat,
    handleYouTubePlaying,
    onBpmDetected,
    recoverWithBuiltinMusic,
    runCancellableCountdown,
    ytPlayerRef,
    ytReadyRef
  ]);

  const quitToLobby = useCallback(() => {
    stopCoachCue();
    const g = gameRef.current;
    g.report?.finish();
    g.report=null;
    g.fit?.(false);
    g.fit=null;
    g.inMenu=false;
    g.menuFrame=null;
    g.menuId=(g.menuId||0)+1;
    g.blastLearned=false;
    g.feed?.stop();
    g.cameraReady=false;
    videoRef.current?.srcObject?.getTracks().forEach(t=>t.stop());
    if (videoRef.current) videoRef.current.srcObject=null;
    setCameraPreview(false);
    micRef.current.stop();
    g.isPlaying = false;
    g.targets = [];
    g.traces = [];
    g.particles = [];
    g.floatingTexts = [];
    g.activeChallenge = null;
    lifecycleRef.current.resetToLobby(settingsRef.current.audioSource);
    soundRef.current.stopLoop();
    if (settingsRef.current.audioSource === "youtube" && ytPlayerRef?.current?.pauseVideo) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore
      }
    }
    setFinding(false);
    setIsPaused(false);
    setCountdownNumber(null);
    setBanner((b) => ({ ...b, visible: false }));
    setScreen("lobby");
  }, [ytPlayerRef]);

  // Main 60 FPS Render & Tracking Loop
  useEffect(() => {
    let rafId;
    let frameCounter = 0;
    const refine=colorAssist(),measureLight=setupLight();

    const renderLoop = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const g = gameRef.current;

      if(!g.cameraReady){g.feed?.stop();refine(null,[],0);}
      const packet=g.cameraReady&&video?g.feed?.read({
        setup:!!g.fit||g.inMenu,
        cuffs:baseline||!!settingsRef.current.cuffs,
        capacity:soloTest&&g.isPlaying&&settingsRef.current.numPlayers===1?1:2,
        limit:fixedSize
      }):null;
      if(packet&&performance.now()-packet.ms<260)g.fresh=packet.ms;
      else if (g.poseLandmarker && g.cameraReady && video && video.readyState>=2 && video.currentTime!==g.lastVideoTime) g.fresh=performance.now();
      if(g.cameraReady && performance.now()-g.fresh>550 && g.isPlaying && !settingsRef.current.isRecording){
        const life=lifecycleRef.current;
        g.playerReturnedSinceMs=null;
        if(life.pauseReason==="tracking" && life.phase==="countdown"){
          life.cancelCountdown("playing");
          setScreen("playing");
          setCountdownNumber(null);
        }else if(!clockRef.current.isPaused)pauseGame("tracking");
        if(life.pauseReason==="tracking")setFinding("camera");
      }
      if (g.cameraReady && performance.now()-g.fresh>2800 && (g.inMenu || g.fit || settingsRef.current.isRecording || (g.isPlaying && video?.srcObject?.active===false))) {
        quitToLobby();
        setRecoveryError({kind:"camera", title:"Camera stopped",message:"Reconnect your camera, then tap Play again."});
      }
      if (video && canvas && video.readyState >= 2 && g.cameraReady) {
        // Keep tracking, timing and hit detection in the original camera space.
        // Only the projected adventure scene uses the display's aspect ratio.
        const w=video.videoWidth,h=video.videoHeight;
        const scenic=g.isPlaying&&settingsRef.current.remix?.flight&&lifecycleRef.current.pauseReason!=="tracking";
        const vw=globalThis.innerWidth||w,vh=globalThis.innerHeight||h;
        const scale=Math.min(globalThis.devicePixelRatio||1,1920/Math.max(vw,vh),Math.sqrt(2073600/(vw*vh)));
        const sw=scenic?Math.max(1,Math.round(vw*scale)):w;
        const sh=scenic?Math.max(1,Math.round(vh*scale)):h;
        if(canvas.width!==sw||canvas.height!==sh){canvas.width=sw;canvas.height=sh;}
        const ctx=canvas.getContext("2d");
        const { numPlayers, gameMode, themeId, isRecording, duration, audioSource, youtubeSource } =
          settingsRef.current;
        const isContinuousPlaylist = youtubeSource?.type === "playlist";
        const theme = THEMES[themeId] || THEMES.volcano;
        const isFrozen = g.activeChallenge?.type === "FREEZE";
        const paused = clockRef.current.isPaused;
        if(g.isPlaying&&!paused)g.report?.draw(performance.now());

        const tick = clockRef.current.tick();
        const now = tick.trackNow;
        const dtSource = g.lastTickNow !== null ? Math.max(0, now - g.lastTickNow) : 0;
        g.lastTickNow = now;

        let isOverlapFrozen = Boolean(g.isPlaying && !paused && g.effectivePlayers === 2 && g.identityAmbiguous);

        if (isOverlapFrozen && dtSource > 0) {
          g.roundEndTime += dtSource;
          g.targets.forEach((t) => {
            t.spawnTime += dtSource;
            t.hitTime += dtSource;
            t.expireTime += dtSource;
          });
          g.traces.forEach((tr) => {
            tr.spawnTime += dtSource;
            tr.endTime += dtSource;
          });
          if (g.activeChallenge?.graceUntil) {
            g.activeChallenge.graceUntil += dtSource;
          }
        }

        const externalCourse=audioSource==="youtube"&&settingsRef.current.remix?.flight;
        const bpm = getEffectiveBpm();
        const phase =
          audioSource === "youtube"
            ? g.activeTrackRhythm?.firstBeatSeconds || 0
            : settingsRef.current.firstBeatSeconds || 0;

        if (tick.seekDetected && g.isPlaying) {
          g.players.forEach(p=>{p.poseGoal=null;});
          g.targets = [];
          g.traces = [];
          g.roundEndTime += tick.seekDelta;
          if (audioSource === "youtube"&&!externalCourse) {
            const beatSec = 60 / bpm;
            g.lastYtBeatIndex = g.songMap ? beatAt(g.songMap,now) : Math.floor((now - phase) / beatSec);
          }
        }

        if (g.isPlaying && !paused && !isOverlapFrozen && audioSource === "youtube" && tick.ready && tick.playing) {
          const beatSec = 60 / bpm;
          const beatIdx = externalCourse?Math.floor((now-g.roundEndTime+duration)*2):g.songMap ? beatAt(g.songMap,now) : Math.floor((now - phase) / beatSec);
          if (beatIdx > g.lastYtBeatIndex && beatIdx >= 0) {
            g.lastYtBeatIndex = beatIdx;
            handleVisualBeat(beatIdx);
          }
        }

        if (g.isPlaying && !paused && !isOverlapFrozen && tick.ready && tick.playing) {
          if (settingsRef.current.remix?.playground){
            g.roundEndTime=now+40;
          }else if (isContinuousPlaylist) {
            // Continuous Dance: session time counts up across songs without ending at 90 seconds
            if (frameCounter % 6 === 0) {
              setTimerDisplay(formatTime(tick.sessionNow));
              setIsUrgentTime(false);
              // Gentle song-cycle progress bar
              const songCyclePct = ((tick.sessionNow % 180) / 180) * 100;
              setMissionProgress(songCyclePct);
            }
          } else {
            if(g.run)g.roundEndTime=now+duration-g.run.seconds;
            const remaining = g.roundEndTime - now;
            if (remaining <= 0) {
              finishRound();
            } else {
              if (frameCounter % 6 === 0) {
                setTimerDisplay(formatTime(remaining));
                setIsUrgentTime(remaining <= 10);
                const pct = Math.min(100, Math.max(0, ((duration - remaining) / duration) * 100));
                setMissionProgress(pct);
              }
              if (remaining <= 10) {
                const wholeSec = Math.ceil(remaining);
                if (wholeSec <= 5 && wholeSec !== g.lastCountdownSec) {
                  g.lastCountdownSec = wholeSec;
                  soundRef.current.playCountdownTick(wholeSec === 1);
                }
              }
            }
          }
        }

        const visualNow = now - latencySecRef.current;

        if (!paused) g.beatPulse *= 0.88;
        const allTrackable = [...EXTRA_LANDMARKS, ...ALL_LIMBS];

        const freshPose=packet ? performance.now()-packet.ms<260 :
          g.poseLandmarker && video.currentTime!==g.lastVideoTime;
        if(g.inMenu&&!freshPose){
          rafId=requestAnimationFrame(renderLoop);
          return;
        }
        if (freshPose) {
          g.lastVideoTime = video.currentTime;
          const nowMs = packet?.ms??performance.now();
          let results;
          try {
            results=packet??g.poseLandmarker.detectForVideo(video, nowMs);
            g.fresh=nowMs;
          } catch {
            quitToLobby();
            setRecoveryError({kind:"vision",title:"Tracking stopped",message:"Reload motion tracking to play again."});
            rafId=requestAnimationFrame(renderLoop);
            return;
          }
          if(lifecycleRef.current.pauseReason==="tracking")setFinding("player");
          const detected = results.landmarks || [];

          const room=packet||((g.fit||g.inMenu)&&measureLight(video,detected[0],nowMs));
          const detectedItems = detected.map((lm) => ({
            lm,
            ...getMirroredTorsoCentroid(lm)
          }));
          if(g.inMenu){
            const people=detectedItems.slice().sort((a,b)=>a.cx-b.cx);
            const adjusted=packet||!(baseline||settingsRef.current.cuffs)?people.map(p=>p.lm):refine(video,people.map(p=>p.lm),nowMs);
            g.menuFrame={ms:nowMs,w,h,backlit:room?.backlit,light:room?.light,people:people.map((p,i)=>({...p,lm:adjusted[i]}))};
            rafId=requestAnimationFrame(renderLoop);
            return;
          }
          const setup=g.fit&&!g.demo&&numPlayers===1
            ?readyPlayers(detectedItems,w,h,g.relaxed):null;
          if(setup?.pair && settingsRef.current.autoPair){
            g.pairSince ??= nowMs;
            if(nowMs-g.pairSince>350)onAutoPair?.();
          }else g.pairSince=null;
          const candidates=g.isPlaying&&numPlayers===1
            ?lockPlayer(g.players[0],detectedItems,nowMs):(setup?.candidates??detectedItems);
          const assigned=playerTrackerRef.current.assignPoses(candidates,numPlayers,nowMs);
          const uncertain=playerTrackerRef.current.identityAmbiguous;
          const assignedPoses=uncertain?[null,null]:packet||!(baseline||settingsRef.current.cuffs)?assigned:refine(video,assigned,nowMs,g.isPlaying&&!paused?g.report:null);
          if(g.isPlaying&&!paused&&uncertain&&!g.identityAmbiguous)
            g.report?.outcome("pair",playerTrackerRef.current.pair.reason||"unclear lanes");

          for (let pIdx = 0; pIdx < 2; pIdx++) {
            const p = g.players[pIdx];
            trackFrame(p,assignedPoses[pIdx],allTrackable,w,h,nowMs);
            if(g.isPlaying&&!paused&&pIdx<numPlayers&&!playerTrackerRef.current.identityAmbiguous)
              adaptBody(p,w,h,nowMs);
            if(g.isPlaying&&settingsRef.current.remix?.flight&&!paused&&!playerTrackerRef.current.identityAmbiguous){
              followRider(p,w,h,nowMs);
              if(p.gun&&pIdx<numPlayers&&fire(p,w,h,nowMs)){
                soundRef.current.playBlast?.();
                p.gun.visual=visualNow;
                syncHud();
              }
            }
          }

          if(g.isPlaying&&!paused)g.report?.sample(nowMs,g.players,assignedPoses,
            playerTrackerRef.current.identityAmbiguous,detected.length,packet,w,h);
          const adaptive = playerTrackerRef.current.update({
            selectedCapacity: numPlayers,
            detectedCount: candidates.length,
            p0Visible: Boolean(assignedPoses[0]),
            p1Visible: Boolean(assignedPoses[1]),
            nowMs
          });

          if (adaptive.layoutChanged && !(g.isPlaying && numPlayers===2)) {
            g.targets = [];
            g.traces = [];
            if (g.activeChallenge?.type === "GATE") {
              g.activeChallenge = null;
              setBanner((b) => ({ ...b, visible: false }));
            }
            setEffectivePlayersCount(adaptive.effectivePlayers);
          }

          if(g.fit&&g.demo){
            const pilots=g.players.slice(0,numPlayers);
            // The first shot teaches the move. A child who needs longer can
            // keep practicing during play without walking over to Start now.
            const present=inFrame(assignedPoses,numPlayers,playerTrackerRef.current.identityAmbiguous);
            if(present&&g.practiceFrame!=null)g.practiceMs+=Math.min(150,nowMs-g.practiceFrame);
            g.practiceFrame=present?nowMs:null;
            setFitting(Math.min(100,Math.floor(g.practiceMs/70)));
            for(const p of pilots)if(!p.gun.count&&fire(p,w,h,nowMs))soundRef.current.playBlast?.();
            guide(pilots.map((p,i)=>(numPlayers>1?"P"+(i+1)+" · ":"")+
              (p.gun.count?"Blast!":p.gun.armed?"Spread arms wide!":"Bring hands together at chest height")).join("　"));
            if(pilots.every(p=>p.gun.count))g.demoComplete??=nowMs;
            if(g.skipLesson||(present&&(g.practiceMs>=7000||g.demoComplete!=null&&nowMs-g.demoComplete>650))){
              g.blastLearned=!g.skipLesson;
              g.demo=false;teach(false);g.fit(true);g.fit=null;
            }
          }else if (g.fit) {
            const bodies=assignedPoses.slice(0,numPlayers).map(lm=>measure(lm,w,h,g.relaxed));
            const cropped=settingsRef.current.remix?.index===petIndex&&!assignedPoses.slice(0,numPlayers).every(fullBody);
            const advice=room?.backlit?"Face a light or close the blinds":cropped?"Step back · Show head to feet":numPlayers===1&&framingAdvice(room?.light,assignedPoses[0],bodies[0],
              gameMode==="full"||gameMode==="auto"&&settingsRef.current.remix?.flight);
            guide(g.pairSince?"Two players!":advice||framingCue(assignedPoses.slice(0,numPlayers),bodies,playerTrackerRef.current.identityAmbiguous,g.relaxed));
            if(nowMs-g.lastGoodFit>250 || g.fitCount!==numPlayers ||
              bodies.some((body,i)=>body&&Math.abs(body.x-(g.players[i].samples.at(-1)?.x??body.x))>.13)){
              g.fitCount=numPlayers;
              g.fitStart=0;
              g.players.forEach(p=>{p.samples=[];});
            }
            const valid=!cropped&&bodies.every(Boolean) && !g.pairSince && !playerTrackerRef.current.identityAmbiguous;
            if(valid){
              if(!g.fitStart)g.fitStart=nowMs;
              g.lastGoodFit=nowMs;
              bodies.forEach((body,i)=>{
                const samples=g.players[i].samples;
                samples.push(body);
                if(samples.length>30)samples.shift();
              });
            }else if(g.pairSince||nowMs-g.lastGoodFit>125){
              g.fitStart=0;
              g.players.forEach(p=>{p.samples=[];});
            }
            const progress=g.fitStart?Math.min(valid&&g.players[0].samples.length>=4?100:95,
              Math.floor(((valid?nowMs:g.lastGoodFit)-g.fitStart)/8)):0;
            setFitting(progress);
            if (progress===100) {
              bodies.forEach((_,i)=>{g.players[i].body=neutralBody(g.players[i].samples);});
              if(settingsRef.current.remix?.index===patrolIndex){
                g.demo=true;setFitting(0);teach(true);
                g.players.forEach(p=>{p.gun=weapon();});
              }else{
                g.fit(true);
                g.fit=null;
              }
            }
          }
          if(!g.isPlaying&&!g.fit){
            const lanes=detected.length>numPlayers?[]:returningLanes(g.players,assignedPoses,playerTrackerRef.current.identityAmbiguous);
            if(lanes.join()!==g.returning?.join())g.lanesSince=nowMs;
            g.returning=lanes;
          }
          const breakChoice=g.isPlaying&&numPlayers===2&&settingsRef.current.remix?.flight&&settingsRef.current.handsFree
            ?teamBreak(g.teamBreak,assignedPoses,g.players,playerTrackerRef.current.identityAmbiguous,h,nowMs,
              lifecycleRef.current.pauseReason==="tracking"&&lifecycleRef.current.phase==="playing"):null;
          if(breakChoice)setSoloHold(breakChoice.progress);
          if (g.isPlaying && numPlayers===2) {
            adaptive.effectivePlayers=2;
            adaptive.activePlayerIndices=breakChoice?.indices??[0,1];
            adaptive.identityAmbiguous=breakChoice?!breakChoice.present:playerTrackerRef.current.identityAmbiguous || !assignedPoses.every(Boolean);
          }
          const wasAmbiguous = g.identityAmbiguous;
          g.effectivePlayers = adaptive.effectivePlayers;
          g.activePlayerIndices = adaptive.activePlayerIndices;
          g.identityAmbiguous = adaptive.identityAmbiguous;
          isOverlapFrozen=Boolean(g.isPlaying&&!paused&&g.effectivePlayers===2&&g.identityAmbiguous);

          if(g.run&&g.isPlaying&&!paused){
            const run=g.run;
            runFrame(run,assignedPoses,g.activePlayerIndices,nowMs,g.report,g.identityAmbiguous);
            if(!g.identityAmbiguous)for(const idx of g.activePlayerIndices){
              if(sampleJump(run.lanes[idx],assignedPoses[idx],nowMs,g.players[idx].body))
                g.report?.outcome("P"+(idx+1)+" jump","takeoff");
              else if(run.lanes[idx].rejectedAt===nowMs)
                g.report?.outcome("P"+(idx+1)+" jump","foot lift without confirmed takeoff");
            }
            if(!run.hint)for(const idx of g.activePlayerIndices){
              if(appleMove(run.lanes[idx],assignedPoses[idx],run.seconds)){
                g.report?.outcome("P"+(idx+1)+" apple","launched");
                addScore(idx,25,w*.7,h*.53,"Apple!","#ffec76",Math.floor(run.seconds/2)*4);
              }
            }
            if(run.seconds>=2*(run.scored+1)&&run.scored<20){
              const beat=run.scored++*4;
              for(const idx of g.activePlayerIndices)addScore(idx,10,w/2,h*.55,"Paw print","#fff399",beat);
            }
          }
          if (g.isPlaying && !clockRef.current.isPaused && g.effectivePlayers === 2) {
            if (g.identityAmbiguous && !wasAmbiguous) {
              setBanner({
                visible: true,
                text: "📍 FIND YOUR SPOTS! P1 LEFT • P2 RIGHT",
                gradient: "linear-gradient(90deg, #0284c7, #db2777)"
              });
            } else if (!g.identityAmbiguous && wasAmbiguous && !g.activeChallenge) {
              setBanner((b) => ({ ...b, visible: false }));
            }
          }


          if(g.isPlaying&&!paused)g.report?.decision(nowMs,performance.now());
          for(const p of g.players) p.feet=!!(p.smoothedLandmarks.left_foot?.visible && p.smoothedLandmarks.right_foot?.visible);
          const feetVisible=g.activePlayerIndices.every(i=>g.players[i].feet && !g.players[i].body?.seated);
          const nextBodyMode = playerTrackerRef.current.updateBodyMode({
            requestedMode: gameMode,
            feetVisible,
            nowMs
          });

          if (g.activeBodyMode !== nextBodyMode) {
            g.activeBodyMode = nextBodyMode;
            setResolvedBodyMode(nextBodyMode);
          }

          if(paused && g.resumeGesture && lifecycleRef.current.pauseReason==="user"){
            const present=!document.hidden&&(breakChoice?.present??inFrame(assignedPoses,numPlayers,g.identityAmbiguous));
            const progress=resumeProgress(g.resumeGesture,present?g.activePlayerIndices.map(i=>g.players[i]):[],h,nowMs);
            setResumeHold(progress);
            if(progress===100){
              for(const p of g.players)p.jumpHeld=true;
              resumeGame("user");
            }
          }
          // Camera tracking-loss pause & cancellable return countdown
          if (g.isPlaying && !isRecording) {
            if (!(breakChoice?.present??inFrame(assignedPoses,numPlayers,g.identityAmbiguous))) {
              g.playerReturnedSinceMs = null;
              if (lifecycleRef.current.phase === "countdown") {
                lifecycleRef.current.cancelCountdown("playing");
                setScreen("playing");
                setCountdownNumber(null);
              }
              if (!clockRef.current.isPaused) {
                if (!g.noPlayerSinceMs) g.noPlayerSinceMs = nowMs;
                // Pet Run already freezes on the first incomplete sample.
                // Stay on the trail through brief occlusions and jumps.
                if (nowMs - g.noPlayerSinceMs >= (g.run?5000:1350)) {
                  pauseGame("tracking");
                }
              }
            } else {
              g.noPlayerSinceMs = null;
              if (
                lifecycleRef.current.pauseReason === "tracking" &&
                lifecycleRef.current.phase === "playing"
              ) {
                if (!g.playerReturnedSinceMs) g.playerReturnedSinceMs = nowMs;
                if (nowMs - g.playerReturnedSinceMs >= 600) {
                  g.playerReturnedSinceMs = null;
                  runCancellableCountdown(() => {
                    resumeGame("tracking");
                  });
                }
              }
            }
          }
        }

        if(scenic){
          if(g.world===5&&!paused&&!isOverlapFrozen&&g.currentBeatNum>=0){
            for(const idx of g.activePlayerIndices){
              const rider=g.players[idx],r=rider.race;
              if(!r)continue;
              const hands=gameMode==="hands"||gameMode==="seated";
              const input=laneInput(rider,w,steering(rider,w),hands);
              const lm=rider.smoothedLandmarks;
              const tracked=!g.identityAmbiguous&&performance.now()-rider.lastSample<220&&
                (lm.nose?.visible||lm.l_shoulder?.visible&&lm.r_shoulder?.visible||false);
              const coins=advanceRace(r,dtSource,tracked?input:0,tracked);
              if(idx===g.activePlayerIndices[0]&&!settingsRef.current.calm){
                if(r.justLanded)soundRef.current.playLanding?.();
                else if(r.hoof)soundRef.current.playHooves?.();
              }
              if(coins){
                rider.rideStars+=coins;
                soundRef.current.playHitChime(true,1.65);
                syncHud();
              }
            }
          }
          ctx.setTransform(1,0,0,1,0,0);
          drawFlight(ctx,sw,sh,visualNow,g,settingsRef.current.calm,video,settingsRef.current.sideView,settingsRef.current.mountIndex,settingsRef.current.saddleView,w,h);
          ctx.setTransform(sw/w,0,0,sh/h,0,0);
        }else{
          ctx.setTransform(1,0,0,1,0,0);
          drawMirroredVideo(ctx, video, w, h, g.beatPulse, theme, isFrozen, visualNow, settingsRef.current.calm);
          if(g.isPlaying && !isFrozen)danceLights(ctx,w,h,visualNow,g.beatPulse,settingsRef.current.calm);
        }

        const activeLimbs = getActiveLimbs(g.activeBodyMode);

        const inCourse=g.isPlaying && settingsRef.current.remix?.flight;
        if (!inCourse && g.effectivePlayers === 2) drawLaneDivider(ctx, w, h, g.beatPulse,
          settingsRef.current.calm || isFrozen || paused || isOverlapFrozen);

        const anyTurbo = g.activePlayerIndices.some((idx) => g.players[idx].isTurbo);
        if (!inCourse && !settingsRef.current.calm && !paused && !isFrozen && Math.random() < (anyTurbo ? 0.65 : 0.25)) {
          g.embers.push({
            x: Math.random() * w,
            y: h + 10,
            vy: -(1.5 + Math.random() * 3),
            vx: (Math.random() - 0.5) * 1.5,
            size: 2 + Math.random() * 4,
            alpha: 0.85
          });
        }
        for (let i = g.embers.length - 1; i >= 0; i--) {
          const em = g.embers[i];
          if (!paused && !isFrozen) {
            em.x += em.vx;
            em.y += em.vy;
            em.alpha -= 0.008;
          }
          if (em.alpha <= 0 || em.y < 0) {
            g.embers.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = em.alpha;
          ctx.fillStyle = isFrozen ? "#67e8f9" : anyTurbo ? theme.turboEmberColor : theme.emberColor;
          ctx.beginPath();
          ctx.arc(em.x, em.y, em.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (!inCourse && !isFrozen && !settingsRef.current.calm) {
          ctx.strokeStyle = anyTurbo
            ? `rgba(${theme.turboBorderRgb}, ${0.4 + g.beatPulse * 0.5})`
            : `rgba(${theme.borderRgb}, ${0.2 + g.beatPulse * 0.45})`;
          ctx.lineWidth = 8 + g.beatPulse * 10;
          ctx.strokeRect(0, 0, w, h);
        }

        if (g.isPlaying && !paused && isRecording) {
          const p0 = g.players[g.activePlayerIndices[0] ?? 0];
          for (const limb of activeLimbs) {
            const lm = p0.smoothedLandmarks[limb.id];
            if (!lm?.visible) continue;
            const prev = p0.prevLandmarkPos[limb.id];
            if (prev) {
              const speedNorm = Math.hypot((lm.x - prev.x) / w, (lm.y - prev.y) / h);
              const lastBeat = p0.lastRecordedBeat[limb.id] ?? -10;
              if (speedNorm > 0.042 && g.currentBeatNum - lastBeat >= 2) {
                p0.lastRecordedBeat[limb.id] = g.currentBeatNum;
                const normX = Math.min(0.92, Math.max(0.08, lm.x / w));
                const normY = Math.min(0.88, Math.max(0.12, lm.y / h));
                g.recordedEvents.push({
                  beat: g.currentBeatNum,
                  kind: "target",
                  limbId: limb.id,
                  x: Number(normX.toFixed(3)),
                  y: Number(normY.toFixed(3))
                });
                setRecordedCount(g.recordedEvents.length);
                soundRef.current.playHitChime(true, 1.15);
                g.floatingTexts.push({
                  x: lm.x,
                  y: lm.y - 20,
                  text: `⏺ ${limb.label}`,
                  color: limb.color,
                  alpha: 1,
                  vy: -1.8
                });
              }
            }
            p0.prevLandmarkPos[limb.id] = { x: lm.x, y: lm.y };
          }
        }

        if (g.isPlaying && !paused && !isRecording && !isOverlapFrozen && !g.identityAmbiguous && performance.now()-g.fresh<260) {
          for (const pIdx of g.activePlayerIndices) {
            const p = g.players[pIdx];

            const goal=p.poseGoal;
            if(goal && visualNow>=goal.due-(inCourse?1.44:.34)){
              const lm=p.smoothedLandmarks;
              const visible=lm.left_hand?.visible && lm.right_hand?.visible;
              if(visualNow>goal.due+.58){
                g.report?.outcome(goal.name,goal.lastMatch!=null?"too brief":goal.seen<=.3?"limited visibility":"pose missed");
                if(goal.seen>.3){recordAttempt(p,false);softenCombo(pIdx);g.misses++;}
                p.tip="";
                p.poseGoal=null;
              } else {
                const dt=Math.min(.075,dtSource);
                const torso=lm.l_shoulder?.visible&&lm.r_shoulder?.visible;
                if(visible||torso&&/^(bank_|tunnel|leap|slide_|squat)/.test(goal.name))goal.seen+=dt;
                const flying=settingsRef.current.remix?.flight;
                if(flying && visualNow>=goal.due-.72 && !goal.helpShown){
                  goal.helpShown=true;
                  p.tip=moveHelp(p);
                  p.tipUntil=performance.now()+1050;
                }
                const choice=goal.open&&/^(bank|steer)_/.test(goal.name);
                const turn=choice?sideMove(goal,p,w,h):null;
                const move=turn||goal.name;
                const match=choice?!!turn:flying&&p.gun?patrolMove(move,p,w,h):flying?cleared(move,p,w,h):matchesPose(move,p,w,h);
                const assisted=flying&&g.world===5&&p.race?.power>0&&visualNow>=goal.due&&
                  (p.race.mount===3||p.race.mount===2&&goal.name!=="reins");
                if(assisted&&!match)goal.assist=true;
                if(goal.name==="blast"?match:flying?confirmGesture(goal,match||assisted,p.lastSample,turn):holdMove(goal,match,dt,p.lastSample)){
                  g.report?.outcome(move,goal.assist?"assisted":"hit");
                  const perfect=Math.abs(visualNow-goal.due)<.24;
                  recordAttempt(p,true);
                  if(perfect) p.perfect++;
                  if(flying){
                    p.tip="";
                    if(goal.name==="leap")p.jumpHeld=true;
                    if(goal.name==="reins")p.reinsHeld=true;
                    if(choice)goal.name=move;
                    landMove(p,goal,visualNow);
                    if(g.activePlayerIndices.every(i=>i===pIdx||!g.players[i].poseGoal))
                      setGuidedCue(cue=>cue&&{...cue,confirmed:true});
                  }
                  const star=flying && g.world===5;
                  if(star){
                    p.rideStars++;
                    if(!goal.assist)raceHit(p.race);
                    rideMotion(p.race,goal.name);
                  }
                  const chorus=goal.chorus&&!goal.assist;
                  if(chorus&&star)p.race.power=Math.max(p.race.power,2.5);
                  addScore(pIdx,(perfect?45:30)*(chorus?2:1),p.body.x*w,h*.38,chorus?"♫ CHORUS ×2":star?"★ +1":flying?"CLEAR!":perfect?"PERFECT POSE!":"GOT IT!", "#fff373",goal.beat);
                  soundRef.current.playHitChime(perfect,1.3);
                  p.poseGoal=null;
                }
              }
            }
            if (g.activeChallenge && now > g.activeChallenge.graceUntil) {
              const ids=g.activeChallenge.type==="DUCK" ? ["nose"] :
                g.activeChallenge.type==="LAVA" && !g.guidedChart && g.activeBodyMode==="full" ? ["left_foot","right_foot"] : ["left_hand","right_hand"];
              challengeSeen(p,g.activeChallenge,dtSource,ids);
            }
            if (isFrozen && g.activeChallenge && now > g.activeChallenge.graceUntil && p.survivedChallenge) {
              const lh = p.smoothedLandmarks.left_hand;
              const rh = p.smoothedLandmarks.right_hand;
              if (!p.anchor && lh?.visible && rh?.visible) p.anchor=[lh.x,lh.y,rh.x,rh.y];
              const moved=p.anchor && lh?.visible && rh?.visible && Math.max(
                Math.hypot(lh.x-p.anchor[0],lh.y-p.anchor[1]),
                Math.hypot(rh.x-p.anchor[2],rh.y-p.anchor[3])
              ) > (p.body?.ry || .35)*h*.34;
              if (moved) {
                p.survivedChallenge = false;
                softenCombo(pIdx);
                soundRef.current.playHazardZap();
                const popX = g.effectivePlayers === 1 ? w * 0.5 : pIdx === 0 ? w * 0.25 : w * 0.75;
                g.floatingTexts.push({
                  x: popX,
                  y: h * 0.38,
                  text: `${g.effectivePlayers === 2 ? `P${pIdx + 1} ` : ""}${theme.freezeFailText}`,
                  color: "#67e8f9",
                  alpha: 1,
                  vy: -1.5
                });
              }
            }
            if (p.smoothedLandmarks.left_hand?.visible) {
              p.prevLandmarkPos.lh = { x: p.smoothedLandmarks.left_hand.x, y: p.smoothedLandmarks.left_hand.y };
            }
            if (p.smoothedLandmarks.right_hand?.visible) {
              p.prevLandmarkPos.rh = { x: p.smoothedLandmarks.right_hand.x, y: p.smoothedLandmarks.right_hand.y };
            }
          }
          if (frameCounter % 4 === 0) syncHud();

          if (g.activeChallenge?.type === "GATE") {
            const gateY = h * .24;
            let allHandsUp = g.activePlayerIndices.length > 0;
            for (const pIdx of g.activePlayerIndices) {
              const p = g.players[pIdx];
              const lh = p.smoothedLandmarks.left_hand;
              const rh = p.smoothedLandmarks.right_hand;
              const line = p.body ? Math.max(.14,p.body.y-p.body.ry*.4)*h : gateY;
              ctx.save();
              const split=g.effectivePlayers===2;
              if(split) ctx.translate(pIdx*w/2,0);
              const leftUp = !!lh?.visible && lh.y <= line;
              const rightUp = !!rh?.visible && rh.y <= line;
              drawPowerGate(ctx, split ? w/2 : w, h, g.gateCharge, 1, line,
                [leftUp, rightUp], visualNow, settingsRef.current.calm);
              ctx.restore();
              if (!leftUp || !rightUp) {
                allHandsUp = false;
              }
            }
            if (!g.activeChallenge.completed) {
              g.gateCharge = gateCharge(g.gateCharge,dtSource,allHandsUp);
              if (g.gateCharge >= 1) {
                g.activeChallenge.completed = true;
                for (const pIdx of g.activePlayerIndices) {
                  const popX = g.effectivePlayers === 1 ? w * 0.5 : pIdx === 0 ? w * 0.25 : w * 0.75;
                  addScore(pIdx, 100, popX, gateY + 45, theme.gateWinText, "#4ade80");
                  soundRef.current.playHitChime(true, 1.35);
                }
              }
            }

          }

          const targetLava = g.activeChallenge && g.activeChallenge.type === "LAVA" ? 1 : 0;
          g.lavaLevel += (targetLava - g.lavaLevel) * 0.1;
          if (g.lavaLevel > 0.02) {
            const lavaTopY = drawLavaWave(ctx, w, h, g.lavaLevel, g.activeBodyMode, theme, visualNow, settingsRef.current.calm);
            if (g.activeChallenge?.type === "LAVA" && now > g.activeChallenge.graceUntil) {
              for (const pIdx of g.activePlayerIndices) {
                const p = g.players[pIdx];
                if (!p.survivedChallenge) continue;
                let burned = false;
                if (g.activeBodyMode === "full" && !g.guidedChart) {
                  const lf = p.smoothedLandmarks.left_foot;
                  const rf = p.smoothedLandmarks.right_foot;
                  if ((lf?.visible && lf.y > lavaTopY) || (rf?.visible && rf.y > lavaTopY)) {
                    burned = true;
                  }
                } else {
                  const lh = p.smoothedLandmarks.left_hand;
                  const rh = p.smoothedLandmarks.right_hand;
                  const nose = p.smoothedLandmarks.nose;
                  const threshY = nose?.visible ? nose.y + 30 : h * 0.42;
                  if ((lh?.visible && lh.y > threshY) || (rh?.visible && rh.y > threshY)) {
                    burned = true;
                  }
                }
                if (burned) {
                  p.survivedChallenge = false;
                  softenCombo(pIdx);
                  soundRef.current.playHazardZap();
                  const popX = g.effectivePlayers === 1 ? w * 0.5 : pIdx === 0 ? w * 0.25 : w * 0.75;
                  g.floatingTexts.push({
                    x: popX,
                    y: lavaTopY - 24,
                    text: `${g.effectivePlayers === 2 ? `P${pIdx + 1} ` : ""}${theme.floorFailText}`,
                    color: "#fde047",
                    alpha: 1,
                    vy: -1.6
                  });
                }
              }
            }
          }

          if (g.activeChallenge?.type === "DUCK") {


            for (const pIdx of g.activePlayerIndices) {
              const p = g.players[pIdx];
              const nose = p.smoothedLandmarks.nose;
              const laserY=h*duckLine(p.body);
              const split=g.effectivePlayers===2;
              ctx.save();
              if(split) ctx.translate(pIdx*w/2,0);
              drawLaserLine(ctx,split?w/2:w,laserY,nose?.visible && nose.y<laserY,theme,visualNow,settingsRef.current.calm);
              ctx.restore();
              if (now>g.activeChallenge.graceUntil && nose?.visible && nose.y < laserY) {

                if (p.survivedChallenge) {
                  p.survivedChallenge = false;
                  softenCombo(pIdx);
                  soundRef.current.playHazardZap();
                  const popX = g.effectivePlayers === 1 ? w * 0.5 : pIdx === 0 ? w * 0.25 : w * 0.75;
                  g.floatingTexts.push({
                    x: popX,
                    y: laserY - 20,
                    text: `${g.effectivePlayers === 2 ? `P${pIdx + 1} ` : ""}${theme.overheadFailText}`,
                    color: "#ef4444",
                    alpha: 1,
                    vy: -1.5
                  });
                }
              }
            }

          }

          for (let i = g.traces.length - 1; i >= 0; i--) {
            const tr = g.traces[i];
            const p = g.players[tr.playerIdx];
            if (visualNow > tr.endTime) {
              g.traces.splice(i, 1);
              continue;
            }
            const limb = p.smoothedLandmarks[tr.limbId];
            const nextPt = tr.points[tr.completedIdx + 1];
            if (!g.identityAmbiguous && limb?.visible && nextPt) {
              const nx = nextPt.x * w;
              const ny = nextPt.y * h;
              if (Math.hypot(limb.x - nx, limb.y - ny) < h*.095) {
                tr.completedIdx++;
                soundRef.current.playHitChime(false, 1.05 + tr.completedIdx * 0.08);
                for (let j = 0; j < 8; j++) {
                  const a = (Math.PI * 2 * j) / 8;
                  g.particles.push({
                    x: nx,
                    y: ny,
                    vx: Math.cos(a) * 3.5,
                    vy: Math.sin(a) * 3.5,
                    color: "#fde047",
                    alpha: 1
                  });
                }
                if (tr.completedIdx >= tr.points.length - 1) {
                  addScore(tr.playerIdx, 75, nx, ny, "TRACE COMPLETE!", "#fde047");
                  soundRef.current.playHitChime(true, 1.35);
                  g.traces.splice(i, 1);
                  continue;
                }
              }
            }
            drawTracePath(ctx, tr, w, h, visualNow, settingsRef.current.calm);
          }

          for (let i = g.targets.length - 1; i >= 0; i--) {
            const t = g.targets[i];
            const tx = t.x * w;
            const ty = t.y * h;
            const p = g.players[t.playerIdx];

            if (!g.identityAmbiguous && visualNow > t.expireTime) {
              if(!t.bonus)g.report?.outcome(t.limbId,!t.observed?"hidden":t.near?"near miss":"out of reach");
              if (!t.observed || t.bonus) { g.targets.splice(i,1); continue; }
              recordAttempt(p,false);
              g.misses++;
              g.targets.splice(i, 1);
              softenCombo(t.playerIdx);
              if (!isContinuousPlaylist && !settingsRef.current.noFail) {
                g.floatingTexts.push({ x: tx, y: ty, text: "ALMOST!", color: "#94a3b8", alpha: 1, vy: -1.2 });
              }
              continue;
            }

            const limb = p.smoothedLandmarks[t.limbId];
            if (limb?.visible && Math.abs(visualNow-t.hitTime)<t.window) t.observed=true;
            const age=Number.isFinite(limb?.ms)?Math.min(.1,Math.max(0,performance.now()-limb.ms)/1000):0;
            const timingLabel=judge(t,performance.now()-limb?.ms>160?null:limb,visualNow-age,w,h,(p.body?.span||0)*w);
            if (!g.identityAmbiguous && timingLabel) {
              recordAttempt(p,true);
              g.report?.outcome(t.limbId,"hit");
              const isPerfect=timingLabel==="PERFECT!";
              if (isPerfect) p.perfect++;
              addScore(
                t.playerIdx,
                isPerfect ? 25 : 15,
                tx,
                ty,
                timingLabel,
                isPerfect ? "#fde047" : "#38bdf8", t.beat, true
              );
              soundRef.current.playHitChime(isPerfect, t.playerIdx === 0 ? 1.0 : 1.12);
              g.targets.splice(i, 1);
              continue;
            }
            drawTarget(ctx, t, tx, ty, visualNow, theme.targetStyle, settingsRef.current.calm);
          }
        } else if (paused || isOverlapFrozen) {
          for (const t of g.targets) {
            drawTarget(ctx, t, t.x * w, t.y * h, visualNow, theme.targetStyle, settingsRef.current.calm);
          }
        }

        if (g.isPlaying && !g.guidedChart && !isRecording && theme.isChoreoMode) {
          drawCoachSilhouette(ctx, w, h, g.targets, g.activeChallenge, g.beatPulse,
            g.activeBodyMode, settingsRef.current.calm);
        }

        if (g.fit && gameRef.current.cameraReady) {
          ctx.save();
          if(settingsRef.current.remix?.index===petIndex)for(let i=0;i<numPlayers;i++)
            fitGuide(ctx,w,h,(i+.5)/numPlayers,!!g.fitStart,performance.now(),settingsRef.current.calm);
          ctx.setLineDash(g.fitStart?[]:[12,10]);
          ctx.strokeStyle = g.fitStart?"#beff68":"rgba(255,255,255,.65)";
          ctx.lineWidth = 3;
          ctx.strokeRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84);
          ctx.restore();

          if (frameCounter % 10 === 0) {
            const p0 = g.players[0].smoothedLandmarks;
            const handsOk = p0.left_hand?.visible && p0.right_hand?.visible;
            const feetOk = p0.left_foot?.visible && p0.right_foot?.visible;
            if (handsOk && feetOk) setFramingStatus("READY_FULL");
            else if (handsOk) setFramingStatus("UPPER_ONLY");
            else setFramingStatus("SEARCHING");
          }
        }

        for (const pIdx of g.activePlayerIndices) {
          const p = g.players[pIdx];
          if(inCourse)continue;
          if (g.effectivePlayers === 2 && p.smoothedLandmarks.nose?.visible) {
            const nose = p.smoothedLandmarks.nose;
            ctx.save();
            ctx.font = "900 15px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = p.accentColor;
            ctx.shadowColor = "rgba(0,0,0,0.85)";
            ctx.shadowBlur = 6;
            ctx.fillText(`P${pIdx + 1}`, nose.x, Math.max(125, nose.y - 55));
            ctx.restore();
          }

          for (const limb of activeLimbs) {
            const l=displayPoint(p.smoothedLandmarks[limb.id],performance.now(),(p.body?.span||.14)*w);
            if (!l) {
              p.trailHistory[limb.id] = [];
              continue;
            }
            const trail = p.trailHistory[limb.id] || [];
            trail.push({ x: l.x, y: l.y });
            if(trail.length>6)trail.shift();
            p.trailHistory[limb.id]=trail;
            const radius=Math.max(10,Math.min(26,h*(g.effectivePlayers===2?.029:.034)));
            ctx.save();
            ctx.globalAlpha=l.fade??1;
            limbCursor(ctx,l,limb.id,trail,radius,isFrozen,settingsRef.current.calm);
            ctx.restore();
          }
        }

        for (let i = g.particles.length - 1; i >= 0; i--) {
          const pt = g.particles[i];
          if (!paused) {
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.alpha -= 0.04;
          }
          if (pt.alpha <= 0) {
            g.particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        for (let i = g.floatingTexts.length - 1; i >= 0; i--) {
          const ft = g.floatingTexts[i];
          if (ft.award) {
            if (!paused) ft.alpha -= Math.min(.1,dtSource)/.68;
            if (ft.alpha<=0) g.floatingTexts.splice(i,1);
            else drawHitAward(ctx,ft,w,h,settingsRef.current.calm);
            continue;
          }
          if (!paused) {
            ft.y += ft.vy;
            ft.alpha -= 0.025;
          }
          if (ft.alpha <= 0) {
            g.floatingTexts.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = ft.alpha;
          ctx.font = "900 20px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = ft.color;
          ctx.shadowColor = "rgba(0,0,0,0.8)";
          ctx.shadowBlur = 6;
          ctx.fillText(ft.text, ft.x, ft.y);
          ctx.restore();
        }
      }

      if(g.isPlaying)g.report?.rendered(performance.now());
      frameCounter++;
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [addScore, canvasRef, finishRound, getEffectiveBpm, pauseGame, resumeGame, runCancellableCountdown, softenCombo, syncHud, videoRef]);

  return {
    aiReady, fitting, guidance,lesson,skipLesson:()=>{gameRef.current.skipLesson=true;}, teamEnergy, finale, setRecoveryError,
    relaxFit: () => { gameRef.current.relaxed=true; },
    finding, resumeHold,soloHold,
    openMenu,
    readMenuFrame:()=>{
      const g=gameRef.current;
      return g.inMenu&&g.cameraReady&&performance.now()-g.menuFrame?.ms<220?g.menuFrame:null;
    },
    menuChime:move=>soundRef.current.playHitChime(move==="pick"||move==="pair",move==="back"?.8:1.1),
    returningPlayers:()=>{
      const g=gameRef.current;
      return g.cameraReady&&performance.now()-g.fresh<200&&performance.now()-g.lanesSince>=450?g.returning||[]:[];
    },
    voteSignal: () => {
      const g=gameRef.current;
      if(!g.cameraReady||performance.now()-g.fresh>200||g.identityAmbiguous)return -1;
      return replaySignal(g.players,videoRef.current.videoWidth,videoRef.current.videoHeight,true);
    },
    cameraPreview,
    framingStatus,
    resolvedBodyMode,
    effectivePlayersCount,
    currentTrackInfo,
    recoveryError,
    clearRecoveryError: () => setRecoveryError(null),
    retryVision,
    recoverWithBuiltinMusic,
    enableCameraPreview,
    screen,
    setScreen,
    countdownNumber,
    isPaused,
    banner,
    guidedCue,
    nextRoundTip,
    timerDisplay,
    missionProgress,
    isUrgentTime,
    hudPlayers,
    podiumResults,
    highScoreInfo,
    recordedCount,
    recordSpecialCue,
    micLearning,
    micMode,
    micLevel,
    beatFlash,
    startAudioLearner,
    stopAudioLearner,
    startGame,
    beginRound,
    pauseGame: () => pauseGame("user"),
    resumeGame: () => resumeGame("user"),
    handleYouTubePlaying,
    handleYouTubePaused,
    handleYouTubeTrackChanged, applySongMap,
    skipPlaylistSong,
    syncBeatOne,
    finishRound,
    quitToLobby,
    loadCustomAudio: async (file) => {
      try {
        setRecoveryError(null);
        return await soundRef.current.loadCustomAudio(file);
      } catch (err) {
        setRecoveryError({
          title: "Could Not Read Audio File",
          message: `Try another MP3/WAV file or play Built-In Music (${err.message}).`
        });
        onFallbackToBuiltinMusic?.();
        return null;
      }
    },
    clearCustomAudio: () => soundRef.current.clearCustomAudio()
  };
}
