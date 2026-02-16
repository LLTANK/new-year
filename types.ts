export type Point3D = [number, number, number];

export interface Particle {
  id: number;
  x: number;
  y: number;
  z: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  vx: number;
  vy: number;
  vz: number;
  color: [number, number, number]; // r, g, b
  size: number;
}

export enum AppMode {
  HEART = 'HEART',
  TEXT = 'TEXT',
}

export interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  decay: number;
}

export interface Firework {
  x: number;
  y: number;
  targetY: number;
  color: string;
  particles: FireworkParticle[];
  exploded: boolean;
  dead: boolean;
  vy: number;
}