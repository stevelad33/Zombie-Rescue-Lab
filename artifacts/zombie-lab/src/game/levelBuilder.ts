import * as THREE from "three";
import {
  ROOM_SIZE,
  WALL_HEIGHT,
  LEVEL_CONFIGS,
  ZOMBIE_HEALTH,
  ZOMBIE_SPEED,
} from "./constants";
import { Zombie, Antidote, ToxicPool, Exit } from "./types";

const LEVEL_PALETTES = [
  { floor: 0xe8f4f8, wall: 0x74b9d4, ceiling: 0xf0faff, accent: 0x5ba3c9 },
  { floor: 0xf0ead0, wall: 0x8bc34a, ceiling: 0xfffde8, accent: 0x6a9f38 },
  { floor: 0xfce4ec, wall: 0xf48fb1, ceiling: 0xfff0f5, accent: 0xe91e8c },
  { floor: 0xe8f5e9, wall: 0x66bb6a, ceiling: 0xf1fff2, accent: 0x388e3c },
  { floor: 0xfff3e0, wall: 0xffb74d, ceiling: 0xfffdf0, accent: 0xf57c00 },
  { floor: 0xede7f6, wall: 0x9575cd, ceiling: 0xf8f4ff, accent: 0x7e57c2 },
  { floor: 0xe3f2fd, wall: 0x42a5f5, ceiling: 0xf0f8ff, accent: 0x1976d2 },
  { floor: 0xfff9c4, wall: 0xffcc02, ceiling: 0xfffff0, accent: 0xff9800 },
];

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
  createMazeWalls(scene, level, collisionWalls);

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
  const palette = LEVEL_PALETTES[level] ?? LEVEL_PALETTES[0];

  const floorGeo = new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE, 10, 10);
  const floorMat = new THREE.MeshLambertMaterial({ color: palette.floor });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const ceilGeo = new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE);
  const ceilMat = new THREE.MeshLambertMaterial({ color: palette.ceiling });
  const ceiling = new THREE.Mesh(ceilGeo, ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_HEIGHT;
  scene.add(ceiling);

  const wallMat = new THREE.MeshLambertMaterial({ color: palette.wall });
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

  addLabDetails(scene, level, palette);
  addLighting(scene, level, palette);

  const gridHelper = new THREE.GridHelper(ROOM_SIZE, 10, palette.accent, 0xdddddd);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);
}

// Maze wall definitions per level: [centerX, centerZ, widthX, widthZ]
// Level 0 path (verified): start(0,0) → south to z=-3 → east past x=3 (gap z=-5→-1) →
//   east past x=6 (gap z=-5→2) → east to x=7.5 → north past z=-1 (gap at x>6.5) →
//   east past x=8.2 (gap at z>-1) → exit (8.5, 0)
const MAZE_WALLS: [number, number, number, number][][] = [
  // Level 0 — Full labyrinth "Lab Entrance"
  [
    [3,    -7,    0.4,  4  ],  // A1: x=3, z=−9→−5
    [3,     4,    0.4, 10  ],  // A2: x=3, z=−1→9  (blocks direct east at z=0)
    [6,    -7,    0.4,  4  ],  // B1: x=6, z=−9→−5
    [6,     5.5,  0.4,  7  ],  // B2: x=6, z=2→9
    [8.2,  -5,    0.4,  8  ],  // C:  x=8.2, z=−9→−1 (forces north approach to exit)
    [2.75, -1,    7.5,  0.4],  // D:  z=−1, x=−1→6.5, gap at x>6.5
    [-3,    4,   12,    0.4],  // E:  z=4, x=−9→3   (north dead-end block)
    [-4.5, -5,    9,    0.4],  // F:  z=−5, x=−9→0  (south dead-end block)
    [-4,   -1.5,  0.4,  7  ],  // G:  x=−4, z=−5→2  (western corridor wall)
    [-1,    7,   14,    0.4],  // H:  z=7, x=−8→6   (north dead-end top)
  ],
  // Level 1 — Z-shaped channels "Research Wing"
  [
    [-2.5,  3,   13,   0.4],   // horizontal: z=3, x=−9→4 (gap east)
    [ 2.5, -3,   13,   0.4],   // horizontal: z=−3, x=−4→9 (gap west)
    [-5,    0,    0.4,  6  ],  // western pillar wall
  ],
  // Level 2 — Pillar corridor "Specimen Storage"
  [
    [-4, -3,  0.4,  8],
    [-4,  5,  0.4,  6],
    [ 4,  3,  0.4,  8],
    [ 4, -5,  0.4,  6],
    [ 0,  0,  6,    0.4],
  ],
  // Level 3 — Grid dividers "Containment Zone"
  [
    [-5,  0,  0.4, 14],
    [ 2,  0,  0.4, 14],
    [ 0,  5,  5,   0.4],
    [ 0, -5,  5,   0.4],
  ],
  // Level 4 — Defensive positions "Reactor Core"
  [
    [-3, -3, 10,   0.4],
    [-3,  3, 10,   0.4],
    [-6,  0,  0.4,  6],
    [ 3,  0,  0.4,  6],
    [ 7,  3,  0.4, 14],
  ],
  // Level 5 — Dense barriers "Mutation Chamber"
  [
    [-2,  0,  0.4, 18],
    [ 4,  0,  0.4, 18],
    [ 1,  5,  6,   0.4],
    [ 1, -5,  6,   0.4],
    [-6,  4,  0.4, 12],
    [ 7, -4,  0.4, 12],
  ],
  // Level 6 — Maximum complexity "Director's Lab"
  [
    [-4,  0,  0.4, 18],
    [ 0,  0,  0.4, 18],
    [ 5,  2,  0.4, 16],
    [-2,  6,  8,   0.4],
    [-2, -6,  8,   0.4],
    [ 3,  6, 10,   0.4],
    [ 3, -6, 10,   0.4],
  ],
  // Level 7 — Final boss open room "Rescue Honza"
  [
    [-6, -4,  0.4, 12],
    [-6,  4,  0.4, 12],
    [ 0, -7, 12,   0.4],
    [ 0,  7, 12,   0.4],
  ],
];

function createMazeWalls(
  scene: THREE.Scene,
  level: number,
  collisionWalls: THREE.Box3[]
) {
  const defs = MAZE_WALLS[level] ?? [];
  const palette = LEVEL_PALETTES[level] ?? LEVEL_PALETTES[0];
  const wallColor = new THREE.Color(palette.wall).lerp(new THREE.Color(0xffffff), 0.35);
  const mat = new THREE.MeshLambertMaterial({ color: wallColor });

  for (const [cx, cz, wx, wz] of defs) {
    const geo = new THREE.BoxGeometry(wx, WALL_HEIGHT, wz);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, WALL_HEIGHT / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    const box = new THREE.Box3(
      new THREE.Vector3(cx - wx / 2, 0, cz - wz / 2),
      new THREE.Vector3(cx + wx / 2, WALL_HEIGHT, cz + wz / 2)
    );
    collisionWalls.push(box);
  }
}

function addLabDetails(scene: THREE.Scene, level: number, palette: (typeof LEVEL_PALETTES)[0]) {
  const tableGeo = new THREE.BoxGeometry(2, 0.8, 1);
  const tableMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const tableEdgeMat = new THREE.MeshLambertMaterial({ color: palette.accent });

  const tablePositions = [
    [-6, 0.4, -6],
    [6, 0.4, -6],
    [-6, 0.4, 6],
    [6, 0.4, 6],
  ];
  const beakerColors = [0xff6b9d, 0x4ecdc4, 0xffe66d, 0x96e6a1, 0xa29bfe];

  for (let idx = 0; idx < tablePositions.length; idx++) {
    const p = tablePositions[idx];
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(p[0], p[1], p[2]);
    table.castShadow = true;
    scene.add(table);

    const legGeo = new THREE.BoxGeometry(0.1, 0.4, 0.1);
    const offsets = [[-0.85, -0.6, -0.4], [0.85, -0.6, -0.4], [-0.85, -0.6, 0.4], [0.85, -0.6, 0.4]];
    for (const o of offsets) {
      const leg = new THREE.Mesh(legGeo, tableEdgeMat);
      leg.position.set(p[0] + o[0], p[1] + o[1], p[2] + o[2]);
      scene.add(leg);
    }

    for (let b = 0; b < 3; b++) {
      const beakerGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.28, 8);
      const bColor = beakerColors[(idx * 3 + b) % beakerColors.length];
      const beakerMat = new THREE.MeshLambertMaterial({
        color: bColor,
        transparent: true,
        opacity: 0.8,
      });
      const beaker = new THREE.Mesh(beakerGeo, beakerMat);
      beaker.position.set(p[0] + (b - 1) * 0.35, p[1] + 0.55, p[2]);
      scene.add(beaker);

      const light = new THREE.PointLight(bColor, 0.4, 2);
      light.position.set(p[0] + (b - 1) * 0.35, p[1] + 0.7, p[2]);
      scene.add(light);
    }
  }

  const starPositions = [[-8, 0, -8], [8, 0, -8], [-8, 0, 8], [8, 0, 8]];
  const starColors = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0x96e6a1];
  for (let i = 0; i < starPositions.length; i++) {
    const p = starPositions[i];
    const boxGeo = new THREE.BoxGeometry(0.7, 0.9, 0.7);
    const boxMat = new THREE.MeshLambertMaterial({ color: starColors[i % starColors.length] });
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.position.set(p[0], 0.45, p[2]);
    box.castShadow = true;
    scene.add(box);

    const topGeo = new THREE.BoxGeometry(0.5, 0.15, 0.5);
    const topMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const top = new THREE.Mesh(topGeo, topMat);
    top.position.set(p[0], 0.97, p[2]);
    scene.add(top);

    const signGeo = new THREE.PlaneGeometry(0.5, 0.3);
    const signMat = new THREE.MeshLambertMaterial({ color: 0xffff00, side: THREE.DoubleSide });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(p[0], 0.55, p[2] + 0.36);
    scene.add(sign);
  }
}

function addLighting(scene: THREE.Scene, level: number, palette: (typeof LEVEL_PALETTES)[0]) {
  const ambient = new THREE.AmbientLight(0xffffff, 2.5);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(5, 8, 5);
  sun.castShadow = true;
  scene.add(sun);

  const ceilLight1 = new THREE.PointLight(0xffffff, 2.0, 18);
  ceilLight1.position.set(-4, WALL_HEIGHT - 0.3, -4);
  ceilLight1.castShadow = true;
  scene.add(ceilLight1);

  const ceilLight2 = new THREE.PointLight(0xffffff, 2.0, 18);
  ceilLight2.position.set(4, WALL_HEIGHT - 0.3, 4);
  ceilLight2.castShadow = true;
  scene.add(ceilLight2);

  const accentLight = new THREE.PointLight(palette.accent, 1.2, 15);
  accentLight.position.set(0, WALL_HEIGHT - 0.3, 0);
  scene.add(accentLight);
}

function createZombie(scene: THREE.Scene, index: number, level: number): Zombie {
  const group = new THREE.Group();

  const bodyColors = [0x81c784, 0xa5d6a7, 0x66bb6a, 0x4db6ac, 0x80cbc4];
  const shirtColors = [0xef9a9a, 0xf48fb1, 0xff8a65, 0xffb74d, 0x80deea];
  const bodyColor = bodyColors[index % bodyColors.length];
  const shirtColor = shirtColors[index % shirtColors.length];

  const bodyMat = new THREE.MeshLambertMaterial({ color: shirtColor });
  const skinMat = new THREE.MeshLambertMaterial({ color: bodyColor });

  const bodyGeo = new THREE.BoxGeometry(0.65, 0.9, 0.38);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.95;
  group.add(body);

  const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 1.65;
  group.add(head);

  const eyeGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const eyeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const eyePupilMat = new THREE.MeshLambertMaterial({ color: 0x222222 });

  const leftEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEyeWhite.position.set(-0.11, 1.7, 0.26);
  group.add(leftEyeWhite);
  const rightEyeWhite = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEyeWhite.position.set(0.11, 1.7, 0.26);
  group.add(rightEyeWhite);

  const pupilGeo = new THREE.SphereGeometry(0.04, 6, 6);
  const leftPupil = new THREE.Mesh(pupilGeo, eyePupilMat);
  leftPupil.position.set(-0.11, 1.7, 0.3);
  group.add(leftPupil);
  const rightPupil = new THREE.Mesh(pupilGeo, eyePupilMat);
  rightPupil.position.set(0.11, 1.7, 0.3);
  group.add(rightPupil);

  const mouthGeo = new THREE.BoxGeometry(0.2, 0.06, 0.05);
  const mouthMat = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, 1.56, 0.26);
  group.add(mouth);

  const hatGeo = new THREE.CylinderGeometry(0.22, 0.26, 0.18, 8);
  const hatMat = new THREE.MeshLambertMaterial({ color: 0x5c3317 });
  const hat = new THREE.Mesh(hatGeo, hatMat);
  hat.position.set(0, 1.95, 0);
  group.add(hat);

  const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
  const legMat = new THREE.MeshLambertMaterial({ color: 0x5c85d6 });
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.16, 0.36, 0);
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.16, 0.36, 0);
  group.add(rightLeg);

  const shoeGeo = new THREE.BoxGeometry(0.26, 0.14, 0.32);
  const shoeMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.16, 0.07, 0.04);
  group.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.16, 0.07, 0.04);
  group.add(rightShoe);

  const armGeo = new THREE.BoxGeometry(0.22, 0.64, 0.22);
  const leftArm = new THREE.Mesh(armGeo, bodyMat);
  leftArm.position.set(-0.44, 1.0, 0.22);
  leftArm.rotation.x = 0.5;
  group.add(leftArm);
  const rightArm = new THREE.Mesh(armGeo, bodyMat);
  rightArm.position.set(0.44, 1.0, 0.22);
  rightArm.rotation.x = 0.5;
  group.add(rightArm);

  const handGeo = new THREE.SphereGeometry(0.12, 6, 6);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.set(-0.44, 0.72, 0.52);
  group.add(leftHand);
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.set(0.44, 0.72, 0.52);
  group.add(rightHand);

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
    deathTimer: 0.5,
  };
}

function createAntidote(scene: THREE.Scene, index: number): Antidote {
  const group = new THREE.Group();

  const bottleGeo = new THREE.CylinderGeometry(0.13, 0.16, 0.5, 10);
  const bottleMat = new THREE.MeshLambertMaterial({
    color: 0xff5eb0,
    transparent: true,
    opacity: 0.85,
  });
  const bottle = new THREE.Mesh(bottleGeo, bottleMat);
  group.add(bottle);

  const capGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.1, 8);
  const capMat = new THREE.MeshLambertMaterial({ color: 0xff1493 });
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.position.y = 0.3;
  group.add(cap);

  const crossV = new THREE.BoxGeometry(0.06, 0.3, 0.06);
  const crossH = new THREE.BoxGeometry(0.3, 0.06, 0.06);
  const crossMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const cv = new THREE.Mesh(crossV, crossMat);
  cv.position.z = 0.17;
  group.add(cv);
  const ch = new THREE.Mesh(crossH, crossMat);
  ch.position.z = 0.17;
  group.add(ch);

  const angle = (index / 4) * Math.PI * 2 + 0.3;
  const r = 3 + Math.random() * 5;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  group.position.set(
    Math.max(-8, Math.min(8, x)),
    0.6,
    Math.max(-8, Math.min(8, z))
  );

  const glowGeo = new THREE.SphereGeometry(0.4, 8, 8);
  const glowMat = new THREE.MeshLambertMaterial({
    color: 0xff69b4,
    transparent: true,
    opacity: 0.18,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.copy(group.position);
  scene.add(glow);

  const light = new THREE.PointLight(0xff69b4, 1.2, 4);
  light.position.copy(group.position);
  scene.add(light);

  const starGeo = new THREE.SphereGeometry(0.06, 4, 4);
  const starMat = new THREE.MeshLambertMaterial({
    color: 0xffff00,
    emissive: 0xffff00,
    emissiveIntensity: 1,
  });
  for (let i = 0; i < 4; i++) {
    const star = new THREE.Mesh(starGeo, starMat);
    const a = (i / 4) * Math.PI * 2;
    star.position.set(Math.cos(a) * 0.35, 0.2, Math.sin(a) * 0.35);
    group.add(star);
  }

  scene.add(group);
  return { mesh: group as unknown as THREE.Mesh, collected: false, id: index };
}

function createToxicPool(scene: THREE.Scene, index: number): ToxicPool {
  const radius = 0.8 + Math.random() * 0.7;
  const geo = new THREE.CircleGeometry(radius, 16);
  const mat = new THREE.MeshLambertMaterial({
    color: 0xb39ddb,
    transparent: true,
    opacity: 0.88,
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

  const rimGeo = new THREE.RingGeometry(radius, radius + 0.15, 16);
  const rimMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(x, 0.03, z);
  scene.add(rim);

  const warningGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
  const warningMat = new THREE.MeshLambertMaterial({ color: 0xffeb3b });
  const warning = new THREE.Mesh(warningGeo, warningMat);
  warning.position.set(x + radius * 0.6, 0.18, z + radius * 0.6);
  warning.rotation.y = Math.PI / 4;
  scene.add(warning);

  const bubbleLight = new THREE.PointLight(0xce93d8, 1.5, 5);
  bubbleLight.position.set(x, 0.4, z);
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
  const color = isLastLevel ? 0xffcc02 : 0x00e676;
  const frameColor = isLastLevel ? 0xff6f00 : 0x00b248;

  const frameGeo = new THREE.BoxGeometry(1.8, 2.8, 0.22);
  const frameMat = new THREE.MeshLambertMaterial({ color: frameColor });
  const frame = new THREE.Mesh(frameGeo, frameMat);

  const doorGeo = new THREE.BoxGeometry(1.4, 2.4, 0.1);
  const doorMat = new THREE.MeshLambertMaterial({
    color,
    transparent: true,
    opacity: 0.65,
  });
  const door = new THREE.Mesh(doorGeo, doorMat);

  const arrowGeo = new THREE.ConeGeometry(0.25, 0.5, 3);
  const arrowMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const arrow = new THREE.Mesh(arrowGeo, arrowMat);
  arrow.rotation.z = Math.PI / 2;
  arrow.position.set(0.1, 0, 0.12);
  door.add(arrow);

  const group = new THREE.Group();
  group.add(frame);
  group.add(door);
  frame.position.y = 1.4;
  door.position.y = 1.4;

  const pos = new THREE.Vector3(8.5, 1.4, 0);
  group.position.copy(pos);
  group.position.y = 0;

  const exitLight = new THREE.PointLight(color, 2.5, 7);
  exitLight.position.set(pos.x, 2, pos.z);
  scene.add(exitLight);

  const starGeo = new THREE.SphereGeometry(0.12, 6, 6);
  const starMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffaa, emissiveIntensity: 1 });
  for (let i = 0; i < 5; i++) {
    const star = new THREE.Mesh(starGeo, starMat);
    const a = (i / 5) * Math.PI * 2;
    star.position.set(pos.x + Math.cos(a) * 1.2, 3.0, pos.z + Math.sin(a) * 0.3);
    scene.add(star);
  }

  scene.add(group);

  return {
    mesh: group as unknown as THREE.Mesh,
    position: new THREE.Vector3(8.5, 0, 0),
    isOpen: false,
  };
}
