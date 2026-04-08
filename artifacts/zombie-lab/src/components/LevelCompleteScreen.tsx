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
        background: "linear-gradient(135deg, #e8f5e9 0%, #e3f2fd 50%, #f3e5f5 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        color: "#333",
      }}
    >
      <div style={{ textAlign: "center", padding: 24 }}>
        <div style={{ fontSize: 68, marginBottom: 8, animation: "spin 1s ease-in-out" }}>
          🌟
        </div>

        <div
          style={{
            display: "inline-block",
            background: "#43a047",
            color: "#fff",
            borderRadius: 20,
            padding: "4px 18px",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2,
            marginBottom: 8,
          }}
        >
          ZONE CLEARED!
        </div>

        <h2
          style={{
            fontSize: "clamp(26px, 6vw, 50px)",
            fontWeight: 900,
            margin: 0,
            color: "#2e7d32",
            letterSpacing: 1,
          }}
        >
          LEVEL {state.level + 1} DONE!
        </h2>
        <div style={{ color: "#1976d2", fontWeight: 700, marginTop: 4, fontSize: 15 }}>
          {LEVEL_CONFIGS[state.level]?.name}
        </div>

        <div
          style={{
            marginTop: 18,
            padding: "14px 28px",
            background: "rgba(255,255,255,0.88)",
            borderRadius: 16,
            border: "2px solid #c8e6c9",
            display: "inline-block",
            fontSize: 14,
            color: "#555",
            lineHeight: 2.0,
            textAlign: "center",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          }}
        >
          <div>⭐ Score: <strong style={{ color: "#f59e0b" }}>{state.score}</strong></div>
          <div>💀 Zombies zapped: <strong style={{ color: "#43a047" }}>{state.zombiesKilled}</strong></div>
          <div>💉 Antidotes collected: <strong style={{ color: "#e91e8c" }}>{state.antidotesCollected}</strong></div>
          <div>❤️ Health remaining: <strong style={{ color: "#e53935" }}>{state.health}</strong></div>
        </div>

        {nextConfig && (
          <div
            style={{
              marginTop: 12,
              padding: "8px 16px",
              background: "rgba(255,255,255,0.7)",
              borderRadius: 12,
              fontSize: 12,
              color: "#777",
            }}
          >
            Next up: <strong style={{ color: "#333" }}>{nextConfig.name}</strong>
            {" — "}
            <span style={{ color: "#e53935" }}>{nextConfig.zombies} zombies</span>
            {", "}
            <span style={{ color: "#e91e8c" }}>{nextConfig.antidotes} antidotes</span>
            {", "}
            <span style={{ color: "#9c27b0" }}>{nextConfig.toxicPools} puddles</span>
          </div>
        )}

        <div>
          <button
            onClick={onNextLevel}
            style={{
              marginTop: 20,
              padding: "14px 48px",
              background: "linear-gradient(135deg, #1e88e5, #42a5f5)",
              border: "none",
              borderRadius: 30,
              color: "#fff",
              fontSize: 18,
              fontWeight: 900,
              fontFamily: "'Segoe UI', Arial, sans-serif",
              letterSpacing: 2,
              cursor: "pointer",
              textTransform: "uppercase",
              boxShadow: "0 4px 18px rgba(30,136,229,0.45)",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.07)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            NEXT LEVEL ➡️
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: scale(0.5) rotate(-30deg); opacity: 0; }
          60% { transform: scale(1.15) rotate(5deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
