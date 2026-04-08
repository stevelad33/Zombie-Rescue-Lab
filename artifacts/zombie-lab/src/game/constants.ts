export const LEVELS = 8;
export const PLAYER_SPEED = 5;
export const PLAYER_HEIGHT = 1.7;
export const GRAVITY = -15;
export const JUMP_FORCE = 7;
export const SHOOT_RANGE = 30;
export const ZOMBIE_SPEED = 1.8;
export const ZOMBIE_DAMAGE = 10;
export const ZOMBIE_HEALTH = 3;
export const ANTIDOTE_HEAL = 25;
export const MAX_HEALTH = 100;
export const TOXIC_DAMAGE = 15;
export const ROOM_SIZE = 20;
export const WALL_HEIGHT = 4;
export const BULLET_SPEED = 40;
export const SHOOT_COOLDOWN = 0.4;
export const AMMO_PER_CLIP = 12;

export const LEVEL_CONFIGS = [
  { zombies: 2, antidotes: 3, toxicPools: 1, name: "Lab Entrance" },
  { zombies: 3, antidotes: 3, toxicPools: 2, name: "Research Wing" },
  { zombies: 4, antidotes: 2, toxicPools: 2, name: "Specimen Storage" },
  { zombies: 5, antidotes: 2, toxicPools: 3, name: "Containment Zone" },
  { zombies: 6, antidotes: 2, toxicPools: 3, name: "Reactor Core" },
  { zombies: 7, antidotes: 2, toxicPools: 4, name: "Mutation Chamber" },
  { zombies: 8, antidotes: 1, toxicPools: 4, name: "Director's Lab" },
  { zombies: 10, antidotes: 3, toxicPools: 5, name: "Rescue Honza" },
];
