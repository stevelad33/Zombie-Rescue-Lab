import { GameState } from "../game/types";

interface VictoryScreenProps {
  state: GameState;
  onRestart: () => void;
}

export function VictoryScreen({ state, onRestart }: VictoryScreenProps) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at center, rgba(0,40,80,0.95) 0%, rgba(0,5,20,0.98) 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Courier New', monospace",
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(255,220,0,0.05) 0%, transparent 70%)",
          animation: "pulse 2s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />

      <div style={{ textAlign: "center", zIndex: 1 }}>
        <div
          style={{
            fontSize: 11,
            letterSpacing: 8,
            color: "#ffdd44",
            marginBottom: 12,
            textShadow: "0 0 10px #ffaa00",
          }}
        >
          ★ MISSION ACCOMPLISHED ★
        </div>

        <h2
          style={{
            fontSize: "clamp(28px, 7vw, 62px)",
            color: "#ffdd44",
            textShadow: "0 0 30px #ffaa00, 0 0 60px #ff8800",
            margin: 0,
            letterSpacing: 3,
            lineHeight: 1,
          }}
        >
          HONZA
          <br />
          <span style={{ color: "#00ff88", textShadow: "0 0 30px #00aa44" }}>
            RESCUED!
          </span>
        </h2>

        <div
          style={{
            marginTop: 16,
            fontSize: 13,
            color: "#88bbff",
            lineHeight: 1.8,
            maxWidth: 400,
          }}
        >
          You fought through all 8 infected zones of Omega Labs,
          <br />
          eliminated every zombie threat, and brought Honza home safely.
          <br />
          <span style={{ color: "#ffdd44" }}>The outbreak has been contained.</span>
        </div>

        <div
          style={{
            marginTop: 24,
            padding: "14px 28px",
            background: "rgba(0,0,0,0.5)",
            border: "1px solid #442",
            display: "inline-block",
            fontSize: 14,
            color: "#888",
            lineHeight: 2,
          }}
        >
          <div style={{ color: "#ffcc44", fontSize: 20, marginBottom: 4 }}>
            Final Score: {state.score}
          </div>
          <div>All 8 Levels Completed</div>
          <div>Zombies Eliminated: <span style={{ color: "#00ff88" }}>{state.zombiesKilled}</span></div>
          <div>Antidotes Collected: <span style={{ color: "#88aaff" }}>{state.antidotesCollected}</span></div>
          <div>Final Health: <span style={{ color: "#ff8844" }}>{state.health} HP</span></div>
        </div>

        <button
          onClick={onRestart}
          style={{
            display: "block",
            marginTop: 24,
            padding: "12px 40px",
            background: "rgba(30,20,0,0.8)",
            border: "2px solid #ffdd44",
            color: "#ffdd44",
            fontSize: 16,
            fontFamily: "'Courier New', monospace",
            letterSpacing: 3,
            cursor: "pointer",
            textTransform: "uppercase",
            boxShadow: "0 0 20px rgba(255,220,0,0.3)",
            margin: "24px auto 0",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,200,0,0.15)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(30,20,0,0.8)";
          }}
        >
          PLAY AGAIN
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
