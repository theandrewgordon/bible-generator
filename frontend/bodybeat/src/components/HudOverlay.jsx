import { ScoreBadge } from "./ScoreBadge";
import { RoundTimer } from "./RoundTimer";
import { ActionBanner } from "./ActionBanner";
import { MissionTrack } from "./MissionTrack";
import { ComboBadge } from "./ComboBadge";
import { THEMES } from "../constants/themes";

export function HudOverlay({
  themeId, teamMode, resumePrompt,
  numPlayers,
  hudPlayers,
  timerDisplay,
  missionProgress,
  isUrgentTime,
  isContinuousDance,
  currentTrackInfo,
  latencyMs,
  onLatencyChange,
  isPlayingScreen,
  isPaused,
  isRecording,
  recordedCount,
  onRecordSpecialCue,
  onSkipSong,
  onFinishEarly,
  onTogglePause,
  onSyncBeatOne,
  onQuitToLobby,
  banner,
  guidedCue,
  practice
}) {
  const theme = THEMES[themeId] || THEMES.volcano;

  return (
    <>
      {guidedCue && !isPaused && (
        <div className="guided-cue">
          <span aria-hidden="true">{guidedCue.icon}</span>
          {guidedCue.next ? "Next: " : ""}{guidedCue.text}
        </div>
      )}
      <div id="hud">
        {/* Player 1 Stars / Points */}
        <div className="player-hud p1">
          {isRecording
            ? <div className="badge p1-badge"><span style={{color:"#00f0ff"}}>⏺ MOVES: {recordedCount}</span></div>
            : <ScoreBadge player={1} score={hudPlayers[0].score} duet={numPlayers===2} stars={isContinuousDance}/>}
          {!isRecording && <ComboBadge multiplier={hudPlayers[0].combo} player={1} />}
        </div>

        {/* Center Progress, Song Indicator, Timer & Pause */}
        <div id="center-hud">
          {isPlayingScreen && !isRecording && (
            <div className="badge mission-bar-badge">
              <span className="mission-label">
                {isContinuousDance
                  ? currentTrackInfo?.playlistTotal > 0
                    ? `🎵 SONG ${currentTrackInfo.playlistIndex + 1} OF ${currentTrackInfo.playlistTotal}`
                    : "🎵 CONTINUOUS DANCE"
                  : teamMode ? "TEAM "+missionProgress+"%" : practice ? "PRACTICE ROUND" : theme.missionLabel}
              </span>
              <MissionTrack theme={theme.id} progress={missionProgress} />
              <span className="mission-goal">
                {teamMode ? "★" : isContinuousDance ? "DANCE PARTY" : theme.missionGoalLabel}
              </span>
            </div>
          )}

          <div className="center-top-row">
            <RoundTimer time={timerDisplay} urgent={isUrgentTime} elapsed={isContinuousDance}/>

            {isPlayingScreen && (
              <button
                type="button"
                className="badge interactive-badge hud-action-btn"
                onClick={onTogglePause}
              >
                {isPaused ? "▶️ RESUME" : "⏸ PAUSE"}
              </button>
            )}

            {isPlayingScreen && isContinuousDance && !isRecording && (
              <button
                type="button"
                className="badge interactive-badge hud-action-btn"
                onClick={onFinishEarly}
              >
                🏁 FINISH
              </button>
            )}

            {isPlayingScreen && isRecording && (
              <button
                type="button"
                className="badge interactive-badge hud-action-btn save-rec-btn"
                onClick={onFinishEarly}
              >
                💾 SAVE ROUTINE
              </button>
            )}
          </div>
        </div>

        {/* Player 2 Stars / Points (Only when 2 players active) */}
        {numPlayers === 2 && !isRecording && (
          <div className="player-hud p2">
            <ScoreBadge player={2} score={hudPlayers[1].score} duet stars={isContinuousDance}/>
            <ComboBadge multiplier={hudPlayers[1].combo} player={2} />
          </div>
        )}
      </div>

      {/* Pause Menu & Simple Recovery Actions */}
      {isPlayingScreen && isPaused && (
        <div className="pause-modal-backdrop">
          <div className="setup-card pause-modal-card">
            <h2 style={{ margin: 0, color: "#fde047", letterSpacing: "1px" }}>PAUSED</h2>
            {resumePrompt}

            <div className="selector-row">
              <button
                type="button"
                className="toggle-btn active"
                onClick={onTogglePause}
              >
                ▶️ RESUME
              </button>
              {isContinuousDance ? (
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => {
                    onSkipSong?.();
                    onTogglePause();
                  }}
                >
                  ⏭ SKIP SONG
                </button>
              ) : null}
            </div>
            <details className="bb-timing">
              <summary>Music timing</summary>
              {!isContinuousDance&&(
                <button
                  type="button"
                  className="toggle-btn"
                  onClick={() => {
                    onSyncBeatOne();
                    onTogglePause();
                  }}
                >
                  🎯 SYNC BEAT 1
                </button>
              )}
            <div className="badge interactive-badge" style={{ justifyContent: "space-between" }}>
              <span>AIRPLAY DELAY</span>
              <input
                type="range"
                id="latency-slider"
                min="0"
                max="400"
                step="10"
                value={latencyMs}
                onChange={(e) => onLatencyChange(Number(e.target.value))}
              />
              <span id="latency-val">{latencyMs} ms</span>
            </div>

            </details>
            <button
              type="button"
              className="secondary-btn"
              style={{ width: "100%", padding: "12px" }}
              onClick={onQuitToLobby}
            >
              🏠 BACK TO MUSIC
            </button>
          </div>
        </div>
      )}

      {isPlayingScreen && isRecording && (
        <div className="record-cue-bar">
          <button type="button" className="cue-btn" onClick={() => onRecordSpecialCue("LAVA")}>
            🌋 + JUMP
          </button>
          <button type="button" className="cue-btn" onClick={() => onRecordSpecialCue("DUCK")}>
            ⚡ + DUCK
          </button>
          <button type="button" className="cue-btn" onClick={() => onRecordSpecialCue("FREEZE")}>
            ❄️ + FREEZE
          </button>
          <button type="button" className="cue-btn" onClick={() => onRecordSpecialCue("TRACE")}>
            〰️ + TRACE
          </button>
          <button type="button" className="cue-btn" onClick={() => onRecordSpecialCue("GATE")}>
            🙌 + GATE
          </button>
        </div>
      )}

      <ActionBanner banner={banner} paused={isPaused}/>
    </>
  );
}
