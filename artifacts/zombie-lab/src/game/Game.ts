import * as THREE from "three";
import {
  PLAYER_SPEED,
  PLAYER_HEIGHT,
  GRAVITY,
  JUMP_FORCE,
  SHOOT_RANGE,
  ZOMBIE_DAMAGE,
  ANTIDOTE_HEAL,
  MAX_HEALTH,
  TOXIC_DAMAGE,
  ROOM_SIZE,
  SHOOT_COOLDOWN,
  AMMO_PER_CLIP,
  BULLET_SPEED,
} from "./constants";
import { GameState, Zombie, Antidote, ToxicPool, Bullet, Exit } from "./types";
import { buildLevel } from "./levelBuilder";

export class Game {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private canvas: HTMLCanvasElement;

  private playerVelocity = new THREE.Vector3();
  private playerOnGround = false;
  private yaw = 0;
  private pitch = 0;

  private keys: Record<string, boolean> = {};
  private mouseButtons: Record<number, boolean> = {};

  private zombies: Zombie[] = [];
  private antidotes: Antidote[] = [];
  private toxicPools: ToxicPool[] = [];
  private bullets: Bullet[] = [];
  private exit: Exit | null = null;
  private collisionWalls: THREE.Box3[] = [];

  private shootCooldown = 0;
  private toxicCooldown = 0;
  private levelClearTimer = 0;
  private animTime = 0;
  private isTransitioning = false;
  private transitionTimer = 0;

  private gunMesh: THREE.Group;
  private muzzleFlash: THREE.PointLight;
  private muzzleFlashTimer = 0;

  private crosshair: HTMLDivElement | null = null;
  private onStateChange: (state: Partial<GameState>) => void;
  private currentState: GameState;

  private disposed = false;
  private boundOnKeyDown: (e: KeyboardEvent) => void;
  private boundOnKeyUp: (e: KeyboardEvent) => void;
  private boundOnMouseMove: (e: MouseEvent) => void;
  private boundOnMouseDown: (e: MouseEvent) => void;
  private boundOnMouseUp: (e: MouseEvent) => void;
  private animFrameId: number | null = null;
  private lastTime = performance.now();

  constructor(
    canvas: HTMLCanvasElement,
    initialState: GameState,
    onStateChange: (state: Partial<GameState>) => void
  ) {
    this.canvas = canvas;
    this.currentState = { ...initialState };
    this.onStateChange = onStateChange;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0xddf0ff, 0.035);
    this.scene.background = new THREE.Color(0xddf0ff);

    this.camera = new THREE.PerspectiveCamera(
      75,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100
    );
    this.camera.position.set(0, PLAYER_HEIGHT, 0);

    this.gunMesh = this.createGun();
    this.camera.add(this.gunMesh);
    this.scene.add(this.camera);

    this.muzzleFlash = new THREE.PointLight(0xff8800, 0, 3);
    this.muzzleFlash.position.set(0.35, -0.25, -1.8);
    this.camera.add(this.muzzleFlash);

    this.resize();
    this.loadLevel(this.currentState.level);

    this.boundOnKeyDown = this.onKeyDown.bind(this);
    this.boundOnKeyUp = this.onKeyUp.bind(this);
    this.boundOnMouseMove = this.onMouseMove.bind(this);
    this.boundOnMouseDown = this.onMouseDown.bind(this);
    this.boundOnMouseUp = this.onMouseUp.bind(this);

    window.addEventListener("keydown", this.boundOnKeyDown);
    window.addEventListener("keyup", this.boundOnKeyUp);
    window.addEventListener("mousemove", this.boundOnMouseMove);
    window.addEventListener("mousedown", this.boundOnMouseDown);
    window.addEventListener("mouseup", this.boundOnMouseUp);

    this.animate();
  }

  private createGun(): THREE.Group {
    const group = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(0.12, 0.15, 0.5);
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    const barrelGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8);
    const barrelMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, -0.4);
    group.add(barrel);

    const gripGeo = new THREE.BoxGeometry(0.1, 0.18, 0.12);
    const grip = new THREE.Mesh(gripGeo, bodyMat);
    grip.position.set(0, -0.15, 0.1);
    grip.rotation.x = 0.2;
    group.add(grip);

    group.position.set(0.35, -0.3, -0.6);
    return group;
  }

  private loadLevel(level: number) {
    while (this.scene.children.length > 0) {
      this.scene.remove(this.scene.children[0]);
    }
    this.scene.add(this.camera);

    this.zombies = [];
    this.antidotes = [];
    this.toxicPools = [];
    this.bullets = [];
    this.exit = null;
    this.collisionWalls = [];

    const { zombies, antidotes, toxicPools, exit, collisionWalls } =
      buildLevel(this.scene, level);

    this.zombies = zombies;
    this.antidotes = antidotes;
    this.toxicPools = toxicPools;
    this.exit = exit;
    this.collisionWalls = collisionWalls;

    this.camera.position.set(0, PLAYER_HEIGHT, 0);
    this.playerVelocity.set(0, 0, 0);
    this.playerOnGround = false;
    this.yaw = 0;
    this.pitch = 0;
    this.levelClearTimer = 0;
    this.isTransitioning = false;
    this.transitionTimer = 0;
    this.currentState.ammo = AMMO_PER_CLIP;
    this.onStateChange({ ammo: AMMO_PER_CLIP });
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private onKeyDown(e: KeyboardEvent) {
    this.keys[e.code] = true;
    if (e.code === "KeyR") {
      this.currentState.ammo = AMMO_PER_CLIP;
      this.onStateChange({ ammo: AMMO_PER_CLIP });
    }
  }

  private onKeyUp(e: KeyboardEvent) {
    this.keys[e.code] = false;
  }

  private onMouseMove(e: MouseEvent) {
    if (document.pointerLockElement !== this.canvas) return;
    const sensitivity = 0.002;
    this.yaw -= e.movementX * sensitivity;
    this.pitch -= e.movementY * sensitivity;
    this.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.pitch));
  }

  private onMouseDown(e: MouseEvent) {
    this.mouseButtons[e.button] = true;
    if (e.button === 0 && document.pointerLockElement === this.canvas) {
      this.shoot();
    } else if (e.button === 0) {
      this.canvas.requestPointerLock();
    }
  }

  private onMouseUp(e: MouseEvent) {
    this.mouseButtons[e.button] = false;
  }

  private shoot() {
    if (this.shootCooldown > 0) return;
    if (this.currentState.ammo <= 0) return;
    if (this.currentState.phase !== "playing") return;

    this.currentState.ammo -= 1;
    this.onStateChange({ ammo: this.currentState.ammo });
    this.shootCooldown = SHOOT_COOLDOWN;
    this.muzzleFlashTimer = 0.08;
    this.muzzleFlash.intensity = 3;

    this.gunMesh.position.z = -0.5;

    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(this.camera.quaternion);

    const bulletGeo = new THREE.SphereGeometry(0.04, 4, 4);
    const bulletMat = new THREE.MeshLambertMaterial({
      color: 0xffdd44,
      emissive: 0xffaa00,
      emissiveIntensity: 1,
    });
    const bulletMesh = new THREE.Mesh(bulletGeo, bulletMat);
    bulletMesh.position.copy(this.camera.position);
    bulletMesh.position.addScaledVector(direction, 0.5);
    this.scene.add(bulletMesh);

    this.bullets.push({
      mesh: bulletMesh,
      velocity: direction.multiplyScalar(BULLET_SPEED),
      life: SHOOT_RANGE / BULLET_SPEED,
    });
  }

  private animate() {
    if (this.disposed) return;
    this.animFrameId = requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const delta = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.animTime += delta;

    if (this.currentState.phase === "playing" || this.currentState.phase === "levelTransition") {
      this.update(delta);
    }

    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;

    this.renderer.render(this.scene, this.camera);
  }

  private update(delta: number) {
    this.updatePlayer(delta);
    this.updateBullets(delta);
    this.updateZombies(delta);
    this.updateAntidotes();
    this.updateToxic(delta);
    this.updateExit(delta);
    this.updateGun(delta);

    if (this.shootCooldown > 0) this.shootCooldown -= delta;
    if (this.toxicCooldown > 0) this.toxicCooldown -= delta;
    if (this.muzzleFlashTimer > 0) {
      this.muzzleFlashTimer -= delta;
      if (this.muzzleFlashTimer <= 0) this.muzzleFlash.intensity = 0;
    }

    if (this.isTransitioning && this.transitionTimer > 0) {
      this.transitionTimer -= delta;
      if (this.transitionTimer <= 0) {
        this.isTransitioning = false;
        this.nextLevel();
      }
    }
  }

  private updatePlayer(delta: number) {
    const moveDir = new THREE.Vector3(0, 0, 0);
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    if (this.keys["KeyW"] || this.keys["ArrowUp"]) moveDir.addScaledVector(forward, 1);
    if (this.keys["KeyS"] || this.keys["ArrowDown"]) moveDir.addScaledVector(forward, -1);
    if (this.keys["KeyA"] || this.keys["ArrowLeft"]) moveDir.addScaledVector(right, -1);
    if (this.keys["KeyD"] || this.keys["ArrowRight"]) moveDir.addScaledVector(right, 1);

    if (moveDir.length() > 0) moveDir.normalize();

    this.playerVelocity.x = moveDir.x * PLAYER_SPEED;
    this.playerVelocity.z = moveDir.z * PLAYER_SPEED;

    if ((this.keys["Space"] || this.keys["KeyJ"]) && this.playerOnGround) {
      this.playerVelocity.y = JUMP_FORCE;
      this.playerOnGround = false;
    }

    this.playerVelocity.y += GRAVITY * delta;

    const half = ROOM_SIZE / 2 - 0.5;
    const pr = 0.4;

    const nextX = Math.max(-half, Math.min(half,
      this.camera.position.x + this.playerVelocity.x * delta));
    const boxX = new THREE.Box3(
      new THREE.Vector3(nextX - pr, 0.1, this.camera.position.z - pr),
      new THREE.Vector3(nextX + pr, PLAYER_HEIGHT * 0.9, this.camera.position.z + pr)
    );
    let blockedX = false;
    for (const wall of this.collisionWalls) {
      if (boxX.intersectsBox(wall)) { blockedX = true; break; }
    }
    if (!blockedX) this.camera.position.x = nextX;

    const nextZ = Math.max(-half, Math.min(half,
      this.camera.position.z + this.playerVelocity.z * delta));
    const boxZ = new THREE.Box3(
      new THREE.Vector3(this.camera.position.x - pr, 0.1, nextZ - pr),
      new THREE.Vector3(this.camera.position.x + pr, PLAYER_HEIGHT * 0.9, nextZ + pr)
    );
    let blockedZ = false;
    for (const wall of this.collisionWalls) {
      if (boxZ.intersectsBox(wall)) { blockedZ = true; break; }
    }
    if (!blockedZ) this.camera.position.z = nextZ;
    this.camera.position.y += this.playerVelocity.y * delta;

    if (this.camera.position.y <= PLAYER_HEIGHT) {
      this.camera.position.y = PLAYER_HEIGHT;
      this.playerVelocity.y = 0;
      this.playerOnGround = true;
    }

    const walkBob = moveDir.length() > 0.1 ? Math.sin(this.animTime * 8) * 0.02 : 0;
    this.camera.position.y += walkBob * delta * 10;
  }

  private updateBullets(delta: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.life -= delta;
      b.mesh.position.addScaledVector(b.velocity, delta);

      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.bullets.splice(i, 1);
        continue;
      }

      let hit = false;
      for (const z of this.zombies) {
        if (z.isDead) continue;
        const dist = b.mesh.position.distanceTo(z.mesh.position);
        if (dist < 0.8) {
          z.health -= 1;
          this.scene.remove(b.mesh);
          this.bullets.splice(i, 1);
          hit = true;

          if (z.health <= 0) {
            z.isDead = true;
            z.deathTimer = 0.5;
            this.currentState.score += 100;
            this.currentState.zombiesKilled += 1;
            this.onStateChange({
              score: this.currentState.score,
              zombiesKilled: this.currentState.zombiesKilled,
            });
          }
          break;
        }
      }
      if (hit) continue;
    }
  }

  private updateZombies(delta: number) {
    const playerPos = this.camera.position.clone();
    playerPos.y = 0;

    for (const z of this.zombies) {
      if (z.isDead) {
        z.deathTimer -= delta;
        z.mesh.position.y -= delta * 1.5;
        if (z.deathTimer <= 0) {
          z.mesh.position.y = -5;
        }
        continue;
      }

      const zPos = z.mesh.position.clone();
      zPos.y = 0;
      const dir = playerPos.clone().sub(zPos);
      const dist = dir.length();

      if (dist > 0.01) {
        dir.normalize();
        z.mesh.position.x += dir.x * z.speed * delta;
        z.mesh.position.z += dir.z * z.speed * delta;
        z.mesh.lookAt(
          playerPos.x,
          z.mesh.position.y,
          playerPos.z
        );
      }

      const legSwing = Math.sin(this.animTime * 4 + z.id) * 0.3;
      const leftLeg = z.mesh.children[3] as THREE.Mesh;
      const rightLeg = z.mesh.children[4] as THREE.Mesh;
      if (leftLeg) leftLeg.rotation.x = legSwing;
      if (rightLeg) rightLeg.rotation.x = -legSwing;

      const actualDist = this.camera.position.distanceTo(z.mesh.position);
      if (actualDist < 1.2 && this.toxicCooldown <= 0) {
        this.toxicCooldown = 1.0;
        this.currentState.health -= ZOMBIE_DAMAGE;
        this.currentState.health = Math.max(0, this.currentState.health);
        this.onStateChange({ health: this.currentState.health });

        if (this.currentState.health <= 0) {
          this.onStateChange({ phase: "dead" });
          this.currentState.phase = "dead";
          if (document.pointerLockElement) document.exitPointerLock();
        }
      }
    }
  }

  private updateAntidotes() {
    const t = this.animTime;
    for (const a of this.antidotes) {
      if (a.collected) continue;
      a.mesh.position.y = 0.5 + Math.sin(t * 2 + a.id) * 0.1;
      a.mesh.rotation.y = t * 1.5;

      const dist = this.camera.position.distanceTo(a.mesh.position);
      if (dist < 1.2) {
        a.collected = true;
        a.mesh.visible = false;
        this.currentState.health = Math.min(
          MAX_HEALTH,
          this.currentState.health + ANTIDOTE_HEAL
        );
        this.currentState.antidotesCollected += 1;
        this.onStateChange({
          health: this.currentState.health,
          antidotesCollected: this.currentState.antidotesCollected,
        });
      }
    }
  }

  private updateToxic(delta: number) {
    const playerPos2D = new THREE.Vector3(
      this.camera.position.x,
      0,
      this.camera.position.z
    );

    for (const pool of this.toxicPools) {
      pool.mesh.rotation.z = this.animTime * 0.5;
      const dist = playerPos2D.distanceTo(pool.position);
      if (dist < pool.radius && this.toxicCooldown <= 0) {
        this.toxicCooldown = 0.5;
        this.currentState.health -= TOXIC_DAMAGE;
        this.currentState.health = Math.max(0, this.currentState.health);
        this.onStateChange({ health: this.currentState.health });

        if (this.currentState.health <= 0) {
          this.onStateChange({ phase: "dead" });
          this.currentState.phase = "dead";
          if (document.pointerLockElement) document.exitPointerLock();
        }
      }
    }
  }

  private updateExit(delta: number) {
    if (!this.exit) return;

    const aliveZombies = this.zombies.filter((z) => !z.isDead).length;
    if (aliveZombies === 0 && !this.exit.isOpen) {
      this.exit.isOpen = true;
    }

    if (!this.exit.isOpen) return;

    const dist = this.camera.position.distanceTo(this.exit.position);
    if (dist < 2.5 && !this.isTransitioning) {
      this.isTransitioning = true;
      if (this.currentState.level >= 7) {
        this.onStateChange({ phase: "victory" });
        this.currentState.phase = "victory";
        if (document.pointerLockElement) document.exitPointerLock();
      } else {
        this.transitionTimer = 1.8;
        this.onStateChange({ phase: "levelTransition" });
        this.currentState.phase = "levelTransition";
      }
    }
  }

  private updateGun(delta: number) {
    const targetZ = -0.6;
    this.gunMesh.position.z += (targetZ - this.gunMesh.position.z) * 10 * delta;

    const walkBob =
      (this.keys["KeyW"] ||
        this.keys["KeyS"] ||
        this.keys["KeyA"] ||
        this.keys["KeyD"])
        ? Math.sin(this.animTime * 8) * 0.02
        : 0;
    this.gunMesh.position.y = -0.3 + walkBob;
    this.gunMesh.position.x = 0.35 + walkBob * 0.5;
  }

  nextLevel() {
    this.isTransitioning = false;
    this.transitionTimer = 0;
    const nextLevel = this.currentState.level + 1;
    this.currentState.level = nextLevel;
    this.currentState.phase = "playing";
    this.onStateChange({ level: nextLevel, phase: "playing" });
    this.loadLevel(nextLevel);
  }

  restart() {
    this.currentState = {
      level: 0,
      health: 100,
      ammo: AMMO_PER_CLIP,
      score: 0,
      phase: "playing",
      zombiesKilled: 0,
      antidotesCollected: 0,
    };
    this.onStateChange({ ...this.currentState });
    this.loadLevel(0);
    this.canvas.requestPointerLock();
  }

  requestPointerLock() {
    this.canvas.requestPointerLock();
  }

  dispose() {
    this.disposed = true;
    if (this.animFrameId !== null) cancelAnimationFrame(this.animFrameId);
    window.removeEventListener("keydown", this.boundOnKeyDown);
    window.removeEventListener("keyup", this.boundOnKeyUp);
    window.removeEventListener("mousemove", this.boundOnMouseMove);
    window.removeEventListener("mousedown", this.boundOnMouseDown);
    window.removeEventListener("mouseup", this.boundOnMouseUp);
    this.renderer.dispose();
    if (document.pointerLockElement === this.canvas) document.exitPointerLock();
  }
}
