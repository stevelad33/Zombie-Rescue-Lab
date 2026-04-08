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
        background: "linear-gradient(135deg, #fffde7 0%, #fff9c4 30%, #e8f5e9 70%, #e3f2fd 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        color: "#333",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {["🎊","🎉","⭐","🌟","💫","🎈","🏆","🎊","🎉","⭐"].map((emoji, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              fontSize: 24 + (i % 3) * 10,
              left: `${5 + i * 9.5}%`,
              top: `${3 + (i % 4) * 22}%`,
              opacity: 0.35,
              animation: `confetti${i % 3} ${2.5 + i * 0.3}s ease-in-out infinite`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", zIndex: 1, padding: 24 }}>
        <div style={{ fontSize: 80, marginBottom: 8, animation: "bounce 0.6s ease-in-out infinite alternate" }}>
          🏆
        </div>

        <div
          style={{
            display: "inline-block",
            background: "linear-gradient(135deg, #ffcc02, #ff9800)",
            color: "#fff",
            borderRadius: 20,
            padding: "4px 20px",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2,
            marginBottom: 10,
            boxShadow: "0 3px 12px rgba(255,152,0,0.4)",
          }}
        >
          ★ MISSION ACCOMPLISHED! ★
        </div>

        <h2
          style={{
            fontSize: "clamp(28px, 8vw, 62px)",
            fontWeight: 900,
            margin: 0,
            lineHeight: 1.05,
            letterSpacing: 1,
          }}
        >
          <span
            style={{
              background: "linear-gradient(135deg, #f57c00, #ffcc02)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "block",
              filter: "drop-shadow(0 2px 4px rgba(245,124,0,0.3))",
            }}
          >
            HONZA
          </span>
          <span
            style={{
              background: "linear-gradient(135deg, #43a047, #66bb6a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "block",
              filter: "drop-shadow(0 2px 4px rgba(67,160,71,0.3))",
            }}
          >
            IS FREE! 🎉
          </span>
        </h2>

        <div
          style={{
            marginTop: 12,
            fontSize: 14,
            color: "#555",
            lineHeight: 1.8,
            maxWidth: 380,
          }}
        >
          You battled through all <strong>8 zones</strong> of Omega Labs,
          defeated every zombie, and rescued Honza!
          <br />
          <span style={{ color: "#43a047", fontWeight: 700 }}>The lab is safe again! 🧪</span>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: "14px 28px",
            background: "rgba(255,255,255,0.88)",
            borderRadius: 16,
            border: "2px solid #ffe082",
            display: "inline-block",
            fontSize: 14,
            color: "#555",
            lineHeight: 2.0,
            boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ color: "#f59e0b", fontSize: 20, fontWeight: 900, marginBottom: 4 }}>
            ⭐ Final Score: {state.score}
          </div>
          <div>🏁 All 8 Levels Completed!</div>
          <div>💀 Zombies Defeated: <strong style={{ color: "#43a047" }}>{state.zombiesKilled}</strong></div>
          <div>💉 Antidotes Collected: <strong style={{ color: "#e91e8c" }}>{state.antidotesCollected}</strong></div>
          <div>❤️ Final Health: <strong style={{ color: "#e53935" }}>{state.health} HP</strong></div>
        </div>

        <div>
          <button
            onClick={onRestart}
            style={{
              marginTop: 22,
              padding: "14px 48px",
              background: "linear-gradient(135deg, #f57c00, #ffcc02)",
              border: "none",
              borderRadius: 30,
              color: "#fff",
              fontSize: 18,
              fontWeight: 900,
              fontFamily: "'Segoe UI', Arial, sans-serif",
              letterSpacing: 2,
              cursor: "pointer",
              textTransform: "uppercase",
              boxShadow: "0 4px 18px rgba(245,124,0,0.45)",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.07)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            🎮 PLAY AGAIN!
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          from { transform: translateY(0px) scale(1); }
          to { transform: translateY(-12px) scale(1.05); }
        }
        @keyframes confetti0 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-14px) rotate(12deg); } }
        @keyframes confetti1 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(-8deg); } }
        @keyframes confetti2 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-10px) rotate(18deg); } }
      `}</style>
    </div>
  );
}
