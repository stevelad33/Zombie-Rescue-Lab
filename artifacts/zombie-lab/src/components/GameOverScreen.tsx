import { GameState } from "../game/types";

interface GameOverScreenProps {
  state: GameState;
  onRestart: () => void;
}

export function GameOverScreen({ state, onRestart }: GameOverScreenProps) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(60,0,0,0.92)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Courier New', monospace",
        color: "#fff",
      }}
    >
      <div
        style={{
          fontSize: 11,
          letterSpacing: 6,
          color: "#ff4444",
          marginBottom: 8,
        }}
      >
        — INFECTED —
      </div>
      <h2
        style={{
          fontSize: "clamp(32px, 7vw, 64px)",
          color: "#ff2200",
          textShadow: "0 0 20px #ff0000",
          margin: 0,
          letterSpacing: 3,
        }}
      >
        YOU DIED
      </h2>
      <div
        style={{
          marginTop: 16,
          color: "#ff8866",
          fontSize: 13,
        }}
      >
        The lab claimed another victim.
      </div>
      <div
        style={{
          marginTop: 20,
          padding: "12px 24px",
          background: "rgba(0,0,0,0.5)",
          border: "1px solid #441",
          fontSize: 13,
          color: "#888",
          lineHeight: 2,
          textAlign: "center",
        }}
      >
        <div>Level reached: <span style={{ color: "#aaa" }}>{state.level + 1}</span></div>
        <div>Score: <span style={{ color: "#ff4444" }}>{state.score}</span></div>
        <div>Zombies killed: <span style={{ color: "#00ff88" }}>{state.zombiesKilled}</span></div>
        <div>Antidotes collected: <span style={{ color: "#88aaff" }}>{state.antidotesCollected}</span></div>
        <div style={{ color: "#ff6644", marginTop: 4 }}>Honza is still waiting...</div>
      </div>

      <button
        onClick={onRestart}
        style={{
          marginTop: 24,
          padding: "12px 40px",
          background: "rgba(40,0,0,0.8)",
          border: "2px solid #ff4444",
          color: "#ff4444",
          fontSize: 16,
          fontFamily: "'Courier New', monospace",
          letterSpacing: 3,
          cursor: "pointer",
          textTransform: "uppercase",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(255,50,50,0.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(40,0,0,0.8)";
        }}
      >
        TRY AGAIN
      </button>
    </div>
  );
}
