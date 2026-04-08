import { LEVEL_CONFIGS } from "../game/constants";

interface MenuScreenProps {
  onStart: () => void;
}

export function MenuScreen({ onStart }: MenuScreenProps) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(135deg, #e0f7fa 0%, #e8f5e9 40%, #fce4ec 80%, #fff3e0 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        color: "#333",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {["⭐","🧪","💊","🔬","✨","🌟","💫"].map((emoji, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              fontSize: 28 + (i % 3) * 8,
              left: `${8 + i * 13}%`,
              top: `${5 + (i % 4) * 22}%`,
              opacity: 0.25,
              animation: `float${i % 3} ${3 + i * 0.4}s ease-in-out infinite`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", zIndex: 1, padding: "16px 24px", maxWidth: 500 }}>
        <div
          style={{
            display: "inline-block",
            background: "#ffeb3b",
            color: "#e65100",
            borderRadius: 20,
            padding: "4px 18px",
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2,
            marginBottom: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          }}
        >
          🧪 ADVENTURE AWAITS! 🧪
        </div>

        <h1
          style={{
            fontSize: "clamp(32px, 8vw, 64px)",
            fontWeight: 900,
            margin: 0,
            lineHeight: 1,
            letterSpacing: 1,
          }}
        >
          <span
            style={{
              background: "linear-gradient(135deg, #43a047, #66bb6a)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "block",
              textShadow: "none",
              filter: "drop-shadow(0 2px 4px rgba(67,160,71,0.3))",
            }}
          >
            ZOMBIE
          </span>
          <span
            style={{
              background: "linear-gradient(135deg, #1e88e5, #42a5f5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              display: "block",
              filter: "drop-shadow(0 2px 4px rgba(30,136,229,0.3))",
            }}
          >
            LABORATORY
          </span>
        </h1>

        <div
          style={{
            fontSize: 15,
            color: "#e91e8c",
            fontWeight: 700,
            marginTop: 8,
            letterSpacing: 1,
          }}
        >
          🦸 Rescue Honza — 8 Levels! 🦸
        </div>

        <div
          style={{
            marginTop: 16,
            padding: "12px 18px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 16,
            border: "2px solid #b3e5fc",
            fontSize: 13,
            color: "#555",
            lineHeight: 1.8,
            textAlign: "left",
            boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          }}
        >
          <div style={{ color: "#1e88e5", fontWeight: 800, marginBottom: 4 }}>🗺️ MISSION</div>
          Honza is trapped in the abandoned Omega Labs!
          <br />
          Fight through 8 zones, <span style={{ color: "#43a047", fontWeight: 700 }}>zap all the silly zombies</span>,
          grab <span style={{ color: "#e91e8c", fontWeight: 700 }}>pink antidotes</span> for health,
          and <span style={{ color: "#9c27b0", fontWeight: 700 }}>jump over purple puddles</span>.
          <br />
          Bring Honza home safe! 💪
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "6px 16px",
            marginTop: 12,
            padding: "10px 14px",
            background: "rgba(255,255,255,0.7)",
            borderRadius: 12,
            fontSize: 12,
            color: "#555",
            fontWeight: 600,
            textAlign: "left",
          }}
        >
          <div>⬆️ WASD — Move</div>
          <div>🖱️ Mouse — Look around</div>
          <div>🦘 Space — Jump</div>
          <div>🔫 Click — Shoot</div>
          <div>🔄 R — Reload gun</div>
          <div>💉 Walk over antidotes</div>
        </div>

        <div
          style={{
            marginTop: 10,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            fontSize: 11,
            color: "#888",
            padding: "8px 4px",
          }}
        >
          {LEVEL_CONFIGS.map((lc, i) => (
            <div
              key={i}
              style={{
                background: i === 7 ? "rgba(255,200,0,0.2)" : "rgba(255,255,255,0.5)",
                borderRadius: 8,
                padding: "3px 8px",
                fontWeight: i === 7 ? 700 : 400,
                color: i === 7 ? "#f57c00" : "#777",
                border: i === 7 ? "1px solid #ffb74d" : "none",
              }}
            >
              {i + 1}. {lc.name}
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          style={{
            marginTop: 18,
            padding: "14px 52px",
            background: "linear-gradient(135deg, #43a047, #66bb6a)",
            border: "none",
            borderRadius: 30,
            color: "#fff",
            fontSize: 20,
            fontWeight: 900,
            fontFamily: "'Segoe UI', Arial, sans-serif",
            letterSpacing: 2,
            cursor: "pointer",
            textTransform: "uppercase",
            boxShadow: "0 4px 20px rgba(67,160,71,0.5), 0 2px 4px rgba(0,0,0,0.15)",
            transition: "all 0.2s",
            transform: "scale(1)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.07)";
            e.currentTarget.style.boxShadow = "0 6px 28px rgba(67,160,71,0.6), 0 2px 6px rgba(0,0,0,0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(67,160,71,0.5), 0 2px 4px rgba(0,0,0,0.15)";
          }}
        >
          🎮 ENTER LAB!
        </button>

        <div style={{ marginTop: 8, fontSize: 11, color: "#aaa" }}>
          Click game area to capture mouse for aiming
        </div>
      </div>

      <style>{`
        @keyframes float0 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-12px) rotate(5deg); } }
        @keyframes float1 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-18px) rotate(-8deg); } }
        @keyframes float2 { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-8px) rotate(12deg); } }
      `}</style>
    </div>
  );
}
