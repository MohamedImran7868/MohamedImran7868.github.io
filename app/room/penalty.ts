import * as THREE from 'three';
import type { Side } from '~/content/types';
import { type Ball, BALL_HOME, GOAL, RADIUS } from './ball';

export type PenaltyResult = 'goal' | 'saved' | 'missed';

type PenaltyEvents = { onResult: (result: PenaltyResult) => void; onReady: () => void };
type Phase = 'off' | 'walking' | 'ready' | 'shot' | 'over' | 'leaving';

const { lerp, smoothstep, clamp } = THREE.MathUtils;

const SPOT = new THREE.Vector3(0.35, RADIUS, GOAL.z);
const LINE = new THREE.Vector3(-2.12, 0, GOAL.z);
const SPEED = 8;
const WALK = 0.9;
const DIVE_DELAY = 0.15;
const DIVE = 0.35;
const NO_RESULT_AFTER = 1.4;
const BACK_TO_LINE_AFTER = 1.5;

// Seen from behind the ball, left is towards +z.
const sideOffset: Record<Side, number> = { left: 0.55, middle: 0, right: -0.55 };
const sides: Side[] = ['left', 'middle', 'right'];

const sideOf = (offset: number): Side => {
  if (Math.abs(offset) < 0.28) return 'middle';
  return offset > 0 ? 'left' : 'right';
};

const randomSide = () => sides[Math.floor(Math.random() * sides.length)] ?? 'middle';

/** Three shots against the robot. The robot guesses one of three sides, so slow hands never lose. */
export const createPenalty = (ball: Ball, robot: THREE.Object3D, home: THREE.Vector3, calm: boolean, { onResult, onReady }: PenaltyEvents) => {
  let phase: Phase = 'off';
  let time = 0;
  let shotAt: Side = 'middle';
  let guess: Side = 'middle';

  const enter = (next: Phase) => {
    phase = next;
    time = 0;
  };

  const finish = (result: PenaltyResult) => {
    enter('over');
    onResult(result);
  };

  const getReady = () => {
    ball.place(SPOT);
    enter('ready');
    onReady();
  };

  /** Aims at a point on the goal line: `offset` from its middle and `height` above the floor. */
  const shootAt = (offset: number, height: number) => {
    if (phase !== 'ready') return false;
    shotAt = sideOf(offset);
    guess = randomSide();
    if (calm) {
      const onTarget = Math.abs(offset) < GOAL.half - RADIUS;
      finish(!onTarget ? 'missed' : guess === shotAt ? 'saved' : 'goal');
      return true;
    }
    const distance = GOAL.x - 0.1 - ball.position.x;
    const flight = Math.abs(distance) / SPEED;
    ball.launch(
      new THREE.Vector3(distance / flight, (height - RADIUS) / flight + 4.9 * flight, (GOAL.z + offset - ball.position.z) / flight),
    );
    enter('shot');
    return true;
  };

  const walk = (from: THREE.Vector3, to: THREE.Vector3) => {
    const along = smoothstep(time / WALK, 0, 1);
    robot.position.lerpVectors(from, to, along);
    robot.position.y += Math.abs(Math.sin(along * Math.PI * 3)) * 0.28;
    robot.rotation.set(0, lerp(0.35, Math.PI / 2, from === home ? along : 1 - along), 0, 'YXZ');
  };

  const stand = (sway: number) => {
    robot.position.set(LINE.x, Math.abs(Math.sin(sway)) * 0.03, LINE.z + Math.sin(sway) * 0.12);
    robot.rotation.set(0, Math.PI / 2, 0, 'YXZ');
  };

  const dive = (amount: number) => {
    const direction = Math.sign(sideOffset[guess]);
    const hop = Math.sin(Math.PI * amount) * 0.12;
    robot.position.set(LINE.x, direction ? 0.12 * amount + hop : hop, LINE.z + direction * 0.4 * amount);
    robot.rotation.set(0, Math.PI / 2, direction * 1.3 * amount, 'YXZ');
  };

  const moveShot = () => {
    const amount = 1 - (1 - clamp((time - DIVE_DELAY) / DIVE, 0, 1)) ** 3;
    dive(amount);
    if (guess === shotAt && ball.position.x < LINE.x + 0.28) {
      ball.velocity.x = Math.abs(ball.velocity.x) * 0.4;
      ball.velocity.z *= 0.4;
      finish('saved');
    } else if (time > NO_RESULT_AFTER) finish('missed');
  };

  return {
    isOn: () => phase !== 'off',
    start() {
      ball.place(SPOT);
      if (calm) {
        stand(0);
        getReady();
      } else enter('walking');
    },
    stop() {
      if (phase === 'off') return;
      ball.place(BALL_HOME);
      enter(calm ? 'off' : 'leaving');
    },
    shoot: (side: Side) => shootAt(sideOffset[side] + (Math.random() - 0.5) * 0.12, 0.35 + Math.random() * 0.3),
    shootAt,
    /** The ball crossed the line. Returns false when no shot was being taken. */
    ballIsIn() {
      if (phase !== 'shot') return false;
      finish('goal');
      return true;
    },
    update(dt: number, clock: number) {
      time += dt;
      switch (phase) {
        case 'off':
          break;
        case 'walking':
          walk(home, LINE);
          if (time >= WALK) getReady();
          break;
        case 'ready':
          stand(calm ? 0 : (clock * Math.PI * 2) / 1.4);
          break;
        case 'shot':
          moveShot();
          break;
        case 'over':
          if (!calm) dive(1 - smoothstep(time, BACK_TO_LINE_AFTER - 0.6, BACK_TO_LINE_AFTER));
          if (time > (calm ? 0.4 : BACK_TO_LINE_AFTER)) getReady();
          break;
        case 'leaving':
          walk(LINE, home);
          if (time >= WALK) enter('off');
          break;
      }
    },
  };
};
