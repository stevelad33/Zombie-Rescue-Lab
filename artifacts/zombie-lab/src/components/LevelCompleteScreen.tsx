import { GameState } from "../game/types";
import { LEVEL_CONFIGS } from "../game/constants";

interface LevelCompleteScreenProps {
  state: GameState;
  onNextLevel: () => void;
}

export function LevelCompleteScreen({ state, onNextLevel }: LevelCompleteScreenProps) {
  const nextLevel = state.level + 1;
  const nextConfig = LEVEL_CONFIGS[nextLevel];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(0,10,30,0.92)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Courier New', monospace",
        color: "#fff",
      }}
    >
      <div style={{ fontSize: 11, letterSpacing: 6, color: "#00ff88", marginBottom: 8 }}>
        — ZONE CLEARED —
      </div>
      <h2
        style={{
          fontSize: "clamp(28px, 6vw, 54px)",
          color: "#00ff88",
          textShadow: "0 0 20px #00ff88",
          margin: 0,
          letterSpacing: 3,
        }}
      >
        LEVEL {state.level + 1} COMPLETE
      </h2>
      <div style={{ color: "#88aaff", marginTop: 8, fontSize: 14 }}>
        {LEVEL_CONFIGS[state.level]?.name}
      </div>

      <div
        style={{
          marginTop: 20,
          padding: "12px 24px",
          background: "rgba(0,0,0,0.5)",
          border: "1px solid #224",
          fontSize: 13,
          color: "#888",
          lineHeight: 2,
          textAlign: "center",
        }}
      >
        <div>Score: <span style={{ color: "#ffcc44" }}>{state.score}</span></div>
        <div>Zombies killed: <span style={{ color: "#00ff88" }}>{state.zombiesKilled}</span></div>
        <div>Antidotes: <span style={{ color: "#88aaff" }}>{state.antidotesCollected}</span></div>
        <div>Health: <span style={{ color: "#ff8844" }}>{state.health}</span></div>
      </div>

      {nextConfig && (
        <div style={{ marginTop: 16, color: "#556", fontSize: 12 }}>
          Next: <span style={{ color: "#aaa" }}>{nextConfig.name}</span>
          {" "}—{" "}
          <span style={{ color: "#ff6644" }}>{nextConfig.zombies} zombies</span>,{" "}
          <span style={{ color: "#88ff66" }}>{nextConfig.antidotes} antidotes</span>,{" "}
          <span style={{ color: "#88ff00" }}>{nextConfig.toxicPools} toxic pools</span>
        </div>
      )}

      <button
        onClick={onNextLevel}
        style={{
          marginTop: 24,
          padding: "12px 40px",
          background: "rgba(0,20,40,0.8)",
          border: "2px solid #00aaff",
          color: "#00aaff",
          fontSize: 16,
          fontFamily: "'Courier New', monospace",
          letterSpacing: 3,
          cursor: "pointer",
          textTransform: "uppercase",
          boxShadow: "0 0 15px rgba(0,170,255,0.3)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(0,100,200,0.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(0,20,40,0.8)";
        }}
      >
        NEXT LEVEL →
      </button>
    </div>
  );
}
