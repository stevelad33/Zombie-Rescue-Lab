import * as THREE from "three";
import {
  ROOM_SIZE,
  WALL_HEIGHT,
  LEVEL_CONFIGS,
  ZOMBIE_HEALTH,
  ZOMBIE_SPEED,
} from "./constants";
import { Zombie, Antidote, ToxicPool, Exit } from "./types";

export function buildLevel(
  scene: THREE.Scene,
  level: number
): {
  zombies: Zombie[];
  antidotes: Antidote[];
  toxicPools: ToxicPool[];
  exit: Exit;
  collisionWalls: THREE.Box3[];
} {
  const config = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[LEVEL_CONFIGS.length - 1];

  const zombies: Zombie[] = [];
  const antidotes: Antidote[] = [];
  const toxicPools: ToxicPool[] = [];
  const collisionWalls: THREE.Box3[] = [];

  buildRoom(scene, level, collisionWalls);

  for (let i = 0; i < config.zombies; i++) {
    const z = createZombie(scene, i, level);
    zombies.push(z);
  }

  for (let i = 0; i < config.antidotes; i++) {
    const a = createAntidote(scene, i);
    antidotes.push(a);
  }

  for (let i = 0; i < config.toxicPools; i++) {
    const t = createToxicPool(scene, i);
    toxicPools.push(t);
  }

  const exit = createExit(scene, level);

  return { zombies, antidotes, toxicPools, exit, collisionWalls };
}

function buildRoom(
  scene: THREE.Scene,
  level: number,
  collisionWalls: THREE.Box3[]
) {
  const isLastLevel = level === 7;
  const floorColor = isLastLevel ? 0x2a0a0a : 0x1a1a2e;
  const wallColor = isLastLevel ? 0x3a0505 : 0x0f3460;

  const floorGeo = new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE, 10, 10);
  const floorMat = new THREE.MeshLambertMaterial({ color: floorColor });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ceilGeo = new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE);
  const ceilMat = new THREE.MeshLambertMaterial({ color: 0x050510 });
  const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_HEIGHT;
  scene.add(ceiling);

  const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
  const wallGeo = new THREE.BoxGeometry(ROOM_SIZE, WALL_HEIGHT, 0.2);

  const wallConfigs = [
    { pos: [0, WALL_HEIGHT / 2, -ROOM_SIZE / 2], rotY: 0 },
    { pos: [0, WALL_HEIGHT / 2, ROOM_SIZE / 2], rotY: 0 },
    { pos: [-ROOM_SIZE / 2, WALL_HEIGHT / 2, 0], rotY: Math.PI / 2 },
    { pos: [ROOM_SIZE / 2, WALL_HEIGHT / 2, 0], rotY: Math.PI / 2 },
  ];

  for (const wc of wallConfigs) {
    const w = new THREE.Mesh(wallGeo, wallMat);
    w.position.set(wc.pos[0], wc.pos[1], wc.pos[2]);
    w.rotation.y = wc.rotY;
    w.castShadow = true;
    w.receiveShadow = true;
    scene.add(w);
    const box = new THREE.Box3().setFromObject(w);
    collisionWalls.push(box);
  }

  addLabDetails(scene, level);
  addLighting(scene, level);

  const gridHelper = new THREE.GridHelper(ROOM_SIZE, 10, 0x002244, 0x001133);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);
}

function addLabDetails(scene: THREE.Scene, level: number) {
  const tableGeo = new THREE.BoxGeometry(2, 0.8, 1);
  const tableMat = new THREE.MeshLambertMaterial({ color: 0x333355 });

  const tablePositions = [
    [-6, 0.4, -6],
    [6, 0.4, -6],
    [-6, 0.4, 6],
    [6, 0.4, 6],
  ];
  for (const p of tablePositions) {
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(p[0], p[1], p[2]);
    table.castShadow = true;
    scene.add(table);

    const beakerGeo = new THREE.CylinderGeometry(0.1, 0.12, 0.3, 8);
    const beakerColor = level % 2 === 0 ? 0x00ff88 : 0xff4400;
    const beakerMat = new THREE.MeshLambertMaterial({
      color: beakerColor,
      transparent: true,
      opacity: 0.7,
    });
    const beaker = new THREE.Mesh(beakerGeo, beakerMat);
    beaker.position.set(p[0] + 0.3, p[1] + 0.55, p[2]);
    scene.add(beaker);
  }

  const barrelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.7, 12);
  const barrelMat = new THREE.MeshLambertMaterial({ color: 0x444400 });
  const barrelPositions = [
    [-8, 0.35, -8],
    [8, 0.35, -8],
    [-8, 0.35, 8],
    [8, 0.35, 8],
  ];
  for (const p of barrelPositions) {
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.position.set(p[0], p[1], p[2]);
    barrel.castShadow = true;
    scene.add(barrel);

    const warningGeo = new THREE.PlaneGeometry(0.4, 0.3);
    const warningMat = new THREE.MeshLambertMaterial({
      color: 0xffff00,
      side: THREE.DoubleSide,
    });
    const warning = new THREE.Mesh(warningGeo, warningMat);
    warning.position.set(p[0], p[1] + 0.1, p[2] + 0.31);
    scene.add(warning);
  }
}

function addLighting(scene: THREE.Scene, level: number) {
  const ambientColor = level === 7 ? 0x220000 : 0x111122;
  const ambient = new THREE.AmbientLight(ambientColor, 1.2);
  scene.add(ambient);

  const ceilLight1 = new THREE.PointLight(0x4488ff, 1.5, 20);
  ceilLight1.position.set(-4, WALL_HEIGHT - 0.2, -4);
  ceilLight1.castShadow = true;
  scene.add(ceilLight1);

  const ceilLight2 = new THREE.PointLight(0x4488ff, 1.5, 20);
  ceilLight2.position.set(4, WALL_HEIGHT - 0.2, 4);
  ceilLight2.castShadow = true;
  scene.add(ceilLight2);

  if (level >= 3) {
    const redLight = new THREE.PointLight(0xff2200, 0.8, 15);
    redLight.position.set(0, WALL_HEIGHT - 0.2, 0);
    scene.add(redLight);
  }

  if (level === 7) {
    const dangerLight = new THREE.PointLight(0xff0000, 2, 25);
    dangerLight.position.set(0, 1.5, 0);
    scene.add(dangerLight);
  }
}

function createZombie(scene: THREE.Scene, index: number, level: number): Zombie {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2d4a1e });

  const bodyGeo = new THREE.BoxGeometry(0.6, 0.9, 0.35);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.95;
  group.add(body);

  const headGeo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
  const headMat = new THREE.MeshLambertMaterial({ color: 0x3d5a2e });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 1.62;
  group.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const eyeMat = new THREE.MeshLambertMaterial({
    color: 0xff0000,
    emissive: 0xff0000,
    emissiveIntensity: 0.8,
  });
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.1, 1.68, 0.23);
  group.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.1, 1.68, 0.23);
  group.add(rightEye);

  const legGeo = new THREE.BoxGeometry(0.22, 0.7, 0.22);
  const legMat = new THREE.MeshLambertMaterial({ color: 0x1a2e0a });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.15, 0.35, 0);
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.15, 0.35, 0);
  group.add(rightLeg);

  const armGeo = new THREE.BoxGeometry(0.2, 0.6, 0.2);
  const armMat = new THREE.MeshLambertMaterial({ color: 0x2d4a1e });
  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-0.4, 1.0, 0.2);
  leftArm.rotation.x = 0.4;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(0.4, 1.0, 0.2);
  rightArm.rotation.x = 0.4;
  group.add(rightArm);

  let spawnX: number, spawnZ: number;
  const angle = (index / 8) * Math.PI * 2 + Math.random() * 0.5;
  const radius = 4 + Math.random() * 4;
  spawnX = Math.cos(angle) * radius;
  spawnZ = Math.sin(angle) * radius;

  if (Math.abs(spawnX) > ROOM_SIZE / 2 - 1) spawnX = Math.sign(spawnX) * (ROOM_SIZE / 2 - 1.5);
  if (Math.abs(spawnZ) > ROOM_SIZE / 2 - 1) spawnZ = Math.sign(spawnZ) * (ROOM_SIZE / 2 - 1.5);

  group.position.set(spawnX, 0, spawnZ);
  group.castShadow = true;
  scene.add(group);

  return {
    mesh: group,
    health: ZOMBIE_HEALTH + Math.floor(level / 2),
    speed: ZOMBIE_SPEED + level * 0.15,
    id: index,
    isDead: false,
    deathTimer: 0,
  };
}

function createAntidote(scene: THREE.Scene, index: number): Antidote {
  const geo = new THREE.CylinderGeometry(0.12, 0.15, 0.5, 8);
  const mat = new THREE.MeshLambertMaterial({
    color: 0x00ff88,
    emissive: 0x00aa44,
    emissiveIntensity: 0.5,
  });
  const mesh = new THREE.Mesh(geo, mat);

  const angle = (index / 4) * Math.PI * 2 + 0.3;
  const r = 3 + Math.random() * 5;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  mesh.position.set(
    Math.max(-8, Math.min(8, x)),
    0.6,
    Math.max(-8, Math.min(8, z))
  );

  const glowGeo = new THREE.SphereGeometry(0.3, 8, 8);
  const glowMat = new THREE.MeshLambertMaterial({
    color: 0x00ff88,
    transparent: true,
    opacity: 0.2,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.copy(mesh.position);
  scene.add(glow);

  const light = new THREE.PointLight(0x00ff88, 0.8, 3);
  light.position.copy(mesh.position);
  scene.add(light);

  scene.add(mesh);

  return { mesh, collected: false, id: index };
}

function createToxicPool(scene: THREE.Scene, index: number): ToxicPool {
  const radius = 0.8 + Math.random() * 0.8;
  const geo = new THREE.CircleGeometry(radius, 16);
  const mat = new THREE.MeshLambertMaterial({
    color: 0x88ff00,
    emissive: 0x44aa00,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0.85,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;

  let x = (Math.random() - 0.5) * 14;
  let z = (Math.random() - 0.5) * 14;

  if (Math.abs(x) < 1.5 && Math.abs(z) < 1.5) {
    x += x > 0 ? 3 : -3;
    z += z > 0 ? 3 : -3;
  }

  mesh.position.set(x, 0.02, z);

  const bubbleLight = new THREE.PointLight(0x88ff00, 1.2, 4);
  bubbleLight.position.set(x, 0.3, z);
  scene.add(bubbleLight);

  scene.add(mesh);

  return {
    mesh,
    id: index,
    radius,
    position: new THREE.Vector3(x, 0, z),
  };
}

function createExit(scene: THREE.Scene, level: number): Exit {
  const isLastLevel = level === 7;
  const color = isLastLevel ? 0xffdd00 : 0x00aaff;

  const frameGeo = new THREE.BoxGeometry(1.5, 2.5, 0.2);
  const frameMat = new THREE.MeshLambertMaterial({
    color: isLastLevel ? 0xffa500 : 0x004488,
  });
  const frame = new THREE.Mesh(frameGeo, frameMat);

  const doorGeo = new THREE.BoxGeometry(1.2, 2.2, 0.1);
  const doorMat = new THREE.MeshLambertMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.3,
    transparent: true,
    opacity: 0.6,
  });
  const door = new THREE.Mesh(doorGeo, doorMat);

  const group = new THREE.Group();
  group.add(frame);
  group.add(door);

  const pos = new THREE.Vector3(8.5, 1.25, 0);
  group.position.copy(pos);
  group.position.y = 0;
  frame.position.y = 1.25;
  door.position.y = 1.25;

  const exitLight = new THREE.PointLight(color, 1.5, 6);
  exitLight.position.set(pos.x, 2, pos.z);
  scene.add(exitLight);

  const label = isLastLevel ? "RESCUE HONZA" : "EXIT";
  scene.add(group);

  return {
    mesh: group as unknown as THREE.Mesh,
    position: new THREE.Vector3(8.5, 0, 0),
    isOpen: false,
  };
}
