import * as THREE from 'three';

export const RADIUS = 0.15;
export const GOAL = { x: -2.35, z: 1.55, half: 0.85, height: 1.05, back: -2.95 };
export const BALL_HOME = new THREE.Vector3(0.35, RADIUS, 1.75);

const GRAVITY = 9.8;
const KICK_SPEED = 6.2;
/** A kicked ball comes back by itself after this long, wherever it got stuck. */
const LONGEST_KICK = 5;

type Rectangle = { x0: number; x1: number; z0: number; z1: number };

// Furniture the ball bounces off.
const FURNITURE: Rectangle[] = [
  { x0: -3.2, x1: -2.28, z0: -1.8, z1: 0.32 },
  { x0: -0.27, x1: 2.27, z0: -2.9, z1: -2.15 },
  { x0: 2.5, x1: 3.2, z0: -1.55, z1: -0.15 },
  { x0: 0.5, x1: 1.6, z0: -1.3, z1: -0.2 },
  { x0: -2.1, x1: -1.55, z0: -0.95, z1: -0.3 },
  { x0: 2.3, x1: 3.1, z0: -2.2, z1: -1.8 },
  { x0: -0.2, x1: 0.2, z0: -1.12, z1: -0.78 },
];

const { clamp } = THREE.MathUtils;

type BallEvents = { onGoal: () => void; onAway: (away: boolean) => void };

/** The football: a small physics world with a floor, walls, furniture and one goal. */
export const createBall = (mesh: THREE.Object3D, { onGoal, onAway }: BallEvents) => {
  const position = BALL_HOME.clone();
  const velocity = new THREE.Vector3();
  const spin = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  let scored = false;
  let away = false;
  let restingFor = 0;
  let kickedFor = 0;

  const setAway = (next: boolean) => {
    if (away === next) return;
    away = next;
    onAway(next);
  };

  /** Bounces off a point on the floor plan, such as a post or the edge of a table. */
  const bounceOff = (x: number, z: number, reach: number, bounce: number) => {
    const dx = position.x - x;
    const dz = position.z - z;
    const distance = Math.hypot(dx, dz);
    if (distance === 0 || distance >= reach) return;
    const nx = dx / distance;
    const nz = dz / distance;
    position.x += nx * (reach - distance);
    position.z += nz * (reach - distance);
    const towards = velocity.x * nx + velocity.z * nz;
    if (towards < 0) {
      velocity.x -= bounce * towards * nx;
      velocity.z -= bounce * towards * nz;
    }
  };

  const keepInside = (side: 'x' | 'z', low: number, high: number) => {
    if (position[side] < low) {
      position[side] = low;
      velocity[side] = Math.abs(velocity[side]) * 0.62;
    } else if (position[side] > high) {
      position[side] = high;
      velocity[side] = -Math.abs(velocity[side]) * 0.62;
    }
  };

  const moveInGoal = () => {
    if (!scored && velocity.x < 0) {
      scored = true;
      onGoal();
    }
    const net = GOAL.back + RADIUS + position.y * 0.35;
    if (position.x < net) {
      position.x = net;
      velocity.x *= -0.12;
      velocity.z *= 0.4;
    }
    const room = GOAL.half - RADIUS;
    const offset = position.z - GOAL.z;
    if (Math.abs(offset) > room) {
      position.z = GOAL.z + Math.sign(offset) * room;
      velocity.z *= -0.2;
    }
  };

  const step = (dt: number) => {
    velocity.y -= GRAVITY * dt;
    position.addScaledVector(velocity, dt);
    if (position.y < RADIUS) {
      position.y = RADIUS;
      velocity.y = velocity.y < -0.7 ? -velocity.y * 0.52 : 0;
    }
    const drag = Math.exp(-(position.y <= RADIUS + 0.001 ? 0.85 : 0.1) * dt);
    velocity.x *= drag;
    velocity.z *= drag;

    const inGoal = position.x < GOAL.x && Math.abs(position.z - GOAL.z) < GOAL.half && position.y < GOAL.height;
    if (inGoal) moveInGoal();
    else if (position.y < GOAL.height) {
      for (const side of [-1, 1]) bounceOff(GOAL.x, GOAL.z + side * GOAL.half, RADIUS + 0.04, 1.7);
    }
    keepInside('x', -3.18 + RADIUS, 3.2 - RADIUS);
    keepInside('z', -2.75 + RADIUS, 2.8 - RADIUS);
    for (const { x0, x1, z0, z1 } of FURNITURE) bounceOff(clamp(position.x, x0, x1), clamp(position.z, z0, z1), RADIUS, 1.6);

    const speed = Math.hypot(velocity.x, velocity.z);
    if (speed > 0.01) {
      axis.set(velocity.z / speed, 0, -velocity.x / speed);
      mesh.quaternion.premultiply(spin.setFromAxisAngle(axis, (speed * dt) / RADIUS));
    }
    restingFor = speed < 0.12 ? restingFor + dt : 0;
  };

  const launch = (next: THREE.Vector3) => {
    velocity.copy(next);
    scored = false;
    restingFor = 0;
    kickedFor = 0;
    setAway(true);
  };

  const place = (at: THREE.Vector3) => {
    position.copy(at);
    velocity.set(0, 0, 0);
    scored = false;
    setAway(false);
  };

  return {
    position,
    velocity,
    launch,
    place,
    /** Kicks along the floor in a direction, or at the goal when none is given. */
    kick(direction?: THREE.Vector3) {
      const aim =
        direction ?? new THREE.Vector3(GOAL.x - 0.3 - position.x, 0, GOAL.z + (Math.random() - 0.5) * 1.1 - position.z).normalize();
      launch(new THREE.Vector3(aim.x * KICK_SPEED, 1.6 + Math.random() * 1.2, aim.z * KICK_SPEED));
    },
    update(dt: number, comesBack: boolean) {
      const steps = 4;
      for (let i = 0; i < steps; i++) step(dt / steps);
      kickedFor += dt;
      const settled = restingFor > (scored ? 1.1 : 0.6) || kickedFor > LONGEST_KICK;
      if (comesBack && away && settled) {
        place(BALL_HOME);
        position.y = 1.2;
      }
      mesh.position.copy(position);
    },
  };
};

export type Ball = ReturnType<typeof createBall>;
