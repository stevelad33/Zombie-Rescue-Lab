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
        background: "linear-gradient(180deg, #000511 0%, #0a0020 50%, #1a0005 100%)",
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
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,50,100,0.05) 40px, rgba(0,50,100,0.05) 41px), repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,50,100,0.05) 40px, rgba(0,50,100,0.05) 41px)",
          pointerEvents: "none",
        }}
      />

      <div style={{ textAlign: "center", zIndex: 1, padding: 24 }}>
        <div
          style={{
            fontSize: 11,
            letterSpacing: 6,
            color: "#ff4444",
            marginBottom: 8,
            textTransform: "uppercase",
          }}
        >
          ⚠ Biohazard Warning ⚠
        </div>

        <h1
          style={{
            fontSize: "clamp(28px, 6vw, 56px)",
            fontWeight: "bold",
            color: "#00ff88",
            textShadow: "0 0 20px #00ff88, 0 0 40px #00aa44",
            margin: 0,
            letterSpacing: 3,
            lineHeight: 1.1,
          }}
        >
          ZOMBIE
          <br />
          <span style={{ color: "#88aaff", textShadow: "0 0 20px #88aaff" }}>
            LABORATORY
          </span>
        </h1>

        <div
          style={{
            fontSize: 14,
            color: "#ffaa44",
            marginTop: 12,
            letterSpacing: 2,
          }}
        >
          Rescue Honza — 8 Levels
        </div>

        <div
          style={{
            marginTop: 24,
            padding: "12px 20px",
            background: "rgba(0,0,0,0.5)",
            border: "1px solid #334",
            maxWidth: 380,
            fontSize: 12,
            color: "#aabb",
            lineHeight: 1.8,
            textAlign: "left",
          }}
        >
          <div style={{ color: "#ff4444", marginBottom: 6 }}>MISSION BRIEFING</div>
          Honza has been captured deep inside the abandoned Omega Labs.
          <br />
          Fight through 8 infected zones, eliminate all zombies, collect
          antidotes to restore health, and avoid the toxic radioactive spills.
          <br />
          <span style={{ color: "#00ff88" }}>Rescue him before it's too late.</span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            marginTop: 16,
            maxWidth: 380,
            fontSize: 11,
            color: "#666",
          }}
        >
          <div>WASD — Move</div>
          <div>MOUSE — Aim & Look</div>
          <div>SPACE — Jump</div>
          <div>CLICK — Shoot</div>
          <div>R — Reload</div>
          <div>8 LEVELS — Increasing difficulty</div>
        </div>

        <div
          style={{
            marginTop: 16,
            maxWidth: 380,
            fontSize: 11,
            color: "#888",
          }}
        >
          <div style={{ color: "#aaa", marginBottom: 4 }}>LEVELS:</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
            {LEVEL_CONFIGS.map((lc, i) => (
              <div key={i} style={{ color: i === 7 ? "#ffdd44" : "#667" }}>
                {i + 1}. {lc.name}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onStart}
          style={{
            marginTop: 24,
            padding: "14px 48px",
            background: "rgba(0,20,10,0.8)",
            border: "2px solid #00ff88",
            color: "#00ff88",
            fontSize: 18,
            fontFamily: "'Courier New', monospace",
            letterSpacing: 4,
            cursor: "pointer",
            textTransform: "uppercase",
            boxShadow: "0 0 20px rgba(0,255,136,0.3)",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,255,136,0.15)";
            e.currentTarget.style.boxShadow = "0 0 30px rgba(0,255,136,0.5)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(0,20,10,0.8)";
            e.currentTarget.style.boxShadow = "0 0 20px rgba(0,255,136,0.3)";
          }}
        >
          ENTER LAB
        </button>

        <div
          style={{
            marginTop: 10,
            fontSize: 10,
            color: "#444",
            letterSpacing: 1,
          }}
        >
          Click game area to capture mouse
        </div>
      </div>
    </div>
  );
}
