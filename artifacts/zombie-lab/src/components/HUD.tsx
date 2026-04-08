import { GameState } from "../game/types";
import { MAX_HEALTH, AMMO_PER_CLIP, LEVEL_CONFIGS } from "../game/constants";

interface HUDProps {
  state: GameState;
}

const LEVEL_ACCENT_COLORS = [
  "#5ba3c9", "#6a9f38", "#e91e8c", "#388e3c",
  "#f57c00", "#7e57c2", "#1976d2", "#ff9800",
];

export function HUD({ state }: HUDProps) {
  const config = LEVEL_CONFIGS[state.level] || LEVEL_CONFIGS[LEVEL_CONFIGS.length - 1];
  const healthPct = (state.health / MAX_HEALTH) * 100;
  const ammoPct = (state.ammo / AMMO_PER_CLIP) * 100;
  const accent = LEVEL_ACCENT_COLORS[state.level % LEVEL_ACCENT_COLORS.length];

  const healthColor =
    state.health > 60 ? "#22c55e" : state.health > 30 ? "#f59e0b" : "#ef4444";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: "'Segoe UI', Arial, sans-serif",
        color: "#fff",
        userSelect: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(255,255,255,0.92)",
          border: `2px solid ${accent}`,
          borderRadius: 20,
          padding: "5px 20px",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: 1,
          color: accent,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        Level {state.level + 1} — {config.name}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 36,
          left: 20,
          background: "rgba(255,255,255,0.88)",
          borderRadius: 14,
          padding: "10px 14px",
          width: 190,
          boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 700, color: "#666", marginBottom: 4, letterSpacing: 0.5 }}>
          ❤️ HEALTH
        </div>
        <div
          style={{
            width: "100%",
            height: 14,
            background: "#e5e7eb",
            borderRadius: 7,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${healthPct}%`,
              height: "100%",
              background: healthColor,
              borderRadius: 7,
              transition: "width 0.3s, background 0.3s",
              boxShadow: `0 0 6px ${healthColor}88`,
            }}
          />
        </div>
        <div style={{ fontSize: 13, color: healthColor, fontWeight: 700, marginTop: 3 }}>
          {state.health} / {MAX_HEALTH}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 36,
          right: 20,
          background: "rgba(255,255,255,0.88)",
          borderRadius: 14,
          padding: "10px 14px",
          minWidth: 130,
          textAlign: "right",
          boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
        }}
      >
        <div style={{ fontSize: 11, fontWeight: 700, color: "#666", marginBottom: 4, letterSpacing: 0.5 }}>
          🔫 AMMO
        </div>
        <div style={{ fontSize: 24, color: "#f59e0b", fontWeight: 800, lineHeight: 1 }}>
          {state.ammo}
          <span style={{ fontSize: 13, color: "#aaa", fontWeight: 400 }}> /{AMMO_PER_CLIP}</span>
        </div>
        <div
          style={{
            width: "100%",
            height: 8,
            background: "#e5e7eb",
            borderRadius: 4,
            marginTop: 4,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${ammoPct}%`,
              height: "100%",
              background: "#f59e0b",
              borderRadius: 4,
            }}
          />
        </div>
        <div style={{ fontSize: 10, color: "#aaa", marginTop: 4 }}>Press R to reload</div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 56,
          right: 16,
          background: "rgba(255,255,255,0.88)",
          borderRadius: 14,
          padding: "8px 14px",
          fontSize: 12,
          boxShadow: "0 2px 10px rgba(0,0,0,0.15)",
          lineHeight: 1.8,
          fontWeight: 600,
        }}
      >
        <div style={{ color: "#f59e0b" }}>⭐ {state.score}</div>
        <div style={{ color: "#ef4444" }}>💀 {state.zombiesKilled}</div>
        <div style={{ color: "#22c55e" }}>💉 {state.antidotesCollected}</div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <div style={{ width: 22, height: 3, background: "rgba(0,0,0,0.6)", position: "absolute", top: -1.5, left: -11, borderRadius: 2 }} />
        <div style={{ width: 3, height: 22, background: "rgba(0,0,0,0.6)", position: "absolute", top: -11, left: -1.5, borderRadius: 2 }} />
        <div style={{
          width: 8, height: 8,
          border: "2px solid rgba(0,0,0,0.5)",
          borderRadius: "50%",
          position: "absolute",
          top: -4, left: -4,
        }} />
      </div>

      {state.phase === "levelTransition" && (
        <div
          style={{
            position: "absolute",
            top: "38%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            pointerEvents: "none",
            animation: "popIn 0.35s cubic-bezier(0.175,0.885,0.32,1.275) both",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #43e97b, #38f9d7)",
              color: "#fff",
              fontFamily: "'Segoe UI', Arial, sans-serif",
              fontWeight: 900,
              fontSize: 42,
              letterSpacing: 2,
              padding: "18px 52px",
              borderRadius: 24,
              boxShadow: "0 6px 32px rgba(67,233,123,0.55), 0 2px 8px rgba(0,0,0,0.18)",
              whiteSpace: "nowrap",
              textShadow: "0 2px 8px rgba(0,0,0,0.2)",
            }}
          >
            ✅ LEVEL CLEAR!
          </div>
          <div style={{
            marginTop: 10,
            color: "#fff",
            fontSize: 16,
            fontWeight: 700,
            fontFamily: "'Segoe UI', Arial, sans-serif",
            textShadow: "0 1px 6px rgba(0,0,0,0.5)",
            letterSpacing: 1,
          }}>
            Next level loading… 🚀
          </div>
        </div>
      )}

      {state.health <= 30 && state.phase !== "levelTransition" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "5px solid rgba(239,68,68,0.5)",
            boxShadow: "inset 0 0 50px rgba(239,68,68,0.2)",
            pointerEvents: "none",
            animation: "healthPulse 0.7s ease-in-out infinite",
            borderRadius: 2,
          }}
        />
      )}


      <div
        style={{
          position: "absolute",
          bottom: 8,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(255,255,255,0.7)",
          borderRadius: 20,
          padding: "3px 14px",
          fontSize: 10,
          color: "#888",
          fontWeight: 600,
          letterSpacing: 1,
          whiteSpace: "nowrap",
        }}
      >
        WASD Move &nbsp;|&nbsp; SPACE Jump &nbsp;|&nbsp; Mouse Aim &nbsp;|&nbsp; Click Shoot &nbsp;|&nbsp; R Reload
      </div>

      <style>{`
        @keyframes healthPulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.9; }
        }
        @keyframes popIn {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
