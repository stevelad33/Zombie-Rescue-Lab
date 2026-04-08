import { GameState } from "../game/types";
import { MAX_HEALTH, AMMO_PER_CLIP, LEVEL_CONFIGS } from "../game/constants";

interface HUDProps {
  state: GameState;
}

export function HUD({ state }: HUDProps) {
  const config = LEVEL_CONFIGS[state.level] || LEVEL_CONFIGS[LEVEL_CONFIGS.length - 1];
  const healthPct = (state.health / MAX_HEALTH) * 100;
  const ammoPct = (state.ammo / AMMO_PER_CLIP) * 100;

  const healthColor =
    state.health > 60
      ? "#00ff88"
      : state.health > 30
        ? "#ffaa00"
        : "#ff2200";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: "'Courier New', monospace",
        color: "#fff",
        userSelect: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(0,0,0,0.7)",
          border: "1px solid #334",
          padding: "4px 18px",
          fontSize: 12,
          letterSpacing: 2,
          color: "#88aaff",
          textTransform: "uppercase",
        }}
      >
        Level {state.level + 1} — {config.name}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 40,
          left: 24,
          width: 200,
        }}
      >
        <div style={{ fontSize: 11, color: "#aaa", marginBottom: 3, letterSpacing: 1 }}>
          HEALTH
        </div>
        <div
          style={{
            width: "100%",
            height: 12,
            background: "rgba(0,0,0,0.5)",
            border: "1px solid #334",
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${healthPct}%`,
              height: "100%",
              background: healthColor,
              transition: "width 0.2s, background 0.3s",
              boxShadow: `0 0 6px ${healthColor}`,
            }}
          />
        </div>
        <div style={{ fontSize: 13, color: healthColor, marginTop: 2 }}>
          {state.health} / {MAX_HEALTH}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 40,
          right: 24,
          textAlign: "right",
        }}
      >
        <div style={{ fontSize: 11, color: "#aaa", marginBottom: 3, letterSpacing: 1 }}>
          AMMO
        </div>
        <div style={{ fontSize: 22, color: "#ffcc44", fontWeight: "bold" }}>
          {state.ammo} <span style={{ fontSize: 13, color: "#886" }}>/ {AMMO_PER_CLIP}</span>
        </div>
        <div
          style={{
            width: 120,
            height: 8,
            background: "rgba(0,0,0,0.5)",
            border: "1px solid #554",
            marginLeft: "auto",
            marginTop: 4,
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${ammoPct}%`,
              height: "100%",
              background: "#ffcc44",
              boxShadow: "0 0 4px #ffaa00",
            }}
          />
        </div>
        <div style={{ fontSize: 10, color: "#666", marginTop: 4 }}>
          [R] Reload
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 60,
          right: 20,
          background: "rgba(0,0,0,0.6)",
          border: "1px solid #334",
          padding: "6px 12px",
          fontSize: 12,
        }}
      >
        <div style={{ color: "#ff4444" }}>Score: {state.score}</div>
        <div style={{ color: "#888" }}>Zombies: {state.zombiesKilled}</div>
        <div style={{ color: "#00ff88" }}>Antidotes: {state.antidotesCollected}</div>
      </div>

      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-50%)",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 20,
            height: 2,
            background: "rgba(255,255,255,0.8)",
            position: "absolute",
            top: -1,
            left: -10,
          }}
        />
        <div
          style={{
            width: 2,
            height: 20,
            background: "rgba(255,255,255,0.8)",
            position: "absolute",
            top: -10,
            left: -1,
          }}
        />
        <div
          style={{
            width: 6,
            height: 6,
            border: "1.5px solid rgba(255,255,255,0.6)",
            borderRadius: "50%",
            position: "absolute",
            top: -3,
            left: -3,
          }}
        />
      </div>

      {state.health <= 30 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "3px solid rgba(255,0,0,0.3)",
            boxShadow: "inset 0 0 40px rgba(255,0,0,0.15)",
            pointerEvents: "none",
            animation: "pulse 0.8s ease-in-out infinite",
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          bottom: 10,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: 10,
          color: "rgba(100,100,120,0.8)",
          letterSpacing: 2,
        }}
      >
        WASD Move | SPACE Jump | MOUSE Aim | CLICK Shoot | R Reload
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
