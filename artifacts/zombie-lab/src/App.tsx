import { useEffect, useRef, useState, useCallback } from "react";
import { Game } from "./game/Game";
import { GameState } from "./game/types";
import { AMMO_PER_CLIP } from "./game/constants";
import { HUD } from "./components/HUD";
import { MenuScreen } from "./components/MenuScreen";
import { GameOverScreen } from "./components/GameOverScreen";
import { LevelCompleteScreen } from "./components/LevelCompleteScreen";
import { VictoryScreen } from "./components/VictoryScreen";

const INITIAL_STATE: GameState = {
  level: 0,
  health: 100,
  ammo: AMMO_PER_CLIP,
  score: 0,
  phase: "menu",
  zombiesKilled: 0,
  antidotesCollected: 0,
};

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [gameState, setGameState] = useState<GameState>({ ...INITIAL_STATE });

  const handleStateChange = useCallback((partial: Partial<GameState>) => {
    setGameState((prev) => ({ ...prev, ...partial }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      if (gameRef.current) gameRef.current.resize();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const startGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (gameRef.current) {
      gameRef.current.dispose();
      gameRef.current = null;
    }

    const initState: GameState = {
      ...INITIAL_STATE,
      phase: "playing",
    };
    setGameState(initState);

    gameRef.current = new Game(canvas, initState, handleStateChange);
    gameRef.current.requestPointerLock();
  }, [handleStateChange]);

  const handleNextLevel = useCallback(() => {
    if (!gameRef.current) return;
    gameRef.current.nextLevel();
    setGameState((prev) => ({
      ...prev,
      phase: "playing",
      level: prev.level + 1,
    }));
    canvasRef.current?.requestPointerLock();
  }, []);

  const handleRestart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (gameRef.current) {
      gameRef.current.restart();
      setGameState({
        ...INITIAL_STATE,
        phase: "playing",
      });
    } else {
      startGame();
    }
  }, [startGame]);

  useEffect(() => {
    return () => {
      if (gameRef.current) {
        gameRef.current.dispose();
        gameRef.current = null;
      }
    };
  }, []);

  const isPlaying = gameState.phase === "playing";

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        background: "#ddf0ff",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          cursor: gameState.phase === "playing" ? "none" : "default",
        }}
      />

      {isPlaying && <HUD state={gameState} />}

      {gameState.phase === "menu" && <MenuScreen onStart={startGame} />}

      {gameState.phase === "dead" && (
        <GameOverScreen state={gameState} onRestart={handleRestart} />
      )}

      {gameState.phase === "levelComplete" && (
        <LevelCompleteScreen state={gameState} onNextLevel={handleNextLevel} />
      )}

      {gameState.phase === "victory" && (
        <VictoryScreen state={gameState} onRestart={handleRestart} />
      )}

      {gameState.phase === "playing" && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            display: document.pointerLockElement ? "none" : "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              background: "rgba(0,0,0,0.7)",
              border: "1px solid #334",
              padding: "12px 24px",
              fontFamily: "monospace",
              color: "#88aaff",
              fontSize: 14,
              letterSpacing: 2,
              cursor: "pointer",
              pointerEvents: "all",
            }}
            onClick={() => canvasRef.current?.requestPointerLock()}
          >
            CLICK TO RESUME / LOCK MOUSE
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
