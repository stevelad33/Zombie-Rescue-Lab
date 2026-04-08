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
        background: "linear-gradient(135deg, #ffebee 0%, #fce4ec 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        color: "#333",
      }}
    >
      <div style={{ textAlign: "center", padding: 24 }}>
        <div style={{ fontSize: 72, marginBottom: 8, animation: "wobble 0.8s ease-in-out infinite" }}>
          🧟
        </div>

        <h2
          style={{
            fontSize: "clamp(28px, 7vw, 54px)",
            fontWeight: 900,
            margin: 0,
            color: "#e53935",
            letterSpacing: 2,
          }}
        >
          OH NO!
        </h2>
        <div style={{ fontSize: 18, color: "#e57373", fontWeight: 700, marginTop: 4 }}>
          The zombies got you...
        </div>

        <div
          style={{
            marginTop: 20,
            padding: "16px 28px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 16,
            border: "2px solid #ffcdd2",
            display: "inline-block",
            fontSize: 14,
            color: "#666",
            lineHeight: 2.0,
            textAlign: "center",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          }}
        >
          <div>Level reached: <strong style={{ color: "#e53935" }}>{state.level + 1}</strong></div>
          <div>⭐ Score: <strong style={{ color: "#f59e0b" }}>{state.score}</strong></div>
          <div>💀 Zombies zapped: <strong style={{ color: "#43a047" }}>{state.zombiesKilled}</strong></div>
          <div>💉 Antidotes: <strong style={{ color: "#e91e8c" }}>{state.antidotesCollected}</strong></div>
          <div style={{ color: "#9c27b0", marginTop: 4, fontWeight: 700 }}>
            Honza is still waiting for you!
          </div>
        </div>

        <div>
          <button
            onClick={onRestart}
            style={{
              marginTop: 24,
              padding: "14px 48px",
              background: "linear-gradient(135deg, #ef5350, #e53935)",
              border: "none",
              borderRadius: 30,
              color: "#fff",
              fontSize: 18,
              fontWeight: 900,
              fontFamily: "'Segoe UI', Arial, sans-serif",
              letterSpacing: 2,
              cursor: "pointer",
              textTransform: "uppercase",
              boxShadow: "0 4px 18px rgba(239,83,80,0.45)",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.07)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            🔄 TRY AGAIN!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes wobble {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }
      `}</style>
    </div>
  );
}
