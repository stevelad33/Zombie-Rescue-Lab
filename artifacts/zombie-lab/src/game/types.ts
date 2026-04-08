import * as THREE from "three";

export interface GameState {
  level: number;
  health: number;
  ammo: number;
  score: number;
  phase: "menu" | "playing" | "dead" | "levelComplete" | "levelTransition" | "victory";
  zombiesKilled: number;
  antidotesCollected: number;
}

export interface Zombie {
  mesh: THREE.Group;
  health: number;
  speed: number;
  id: number;
  isDead: boolean;
  deathTimer: number;
}

export interface Antidote {
  mesh: THREE.Mesh;
  collected: boolean;
  id: number;
}

export interface ToxicPool {
  mesh: THREE.Mesh;
  id: number;
  radius: number;
  position: THREE.Vector3;
}

export interface Bullet {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
}

export interface Exit {
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  isOpen: boolean;
}
