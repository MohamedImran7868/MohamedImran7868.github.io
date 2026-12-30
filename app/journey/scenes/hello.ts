import { lerp, smoothstep } from '../kit/math';
import { vec } from '../kit/vec';
import { face } from '../kit/shapes';
import { createLaptop } from '../models/laptop';
import { createBigWord, createFloor, createOpening, createPath, createSetting } from './setting';
import type { PageScene } from './types';

/** Page 1. A laptop opens, and you go in through its screen. */
export const createHello = (): PageScene => {
  const { scene, sun, isDeep } = createSetting('hello', { hasShadows: true });
  const { object: laptop, lid, screen } = createLaptop();
  const name = createBigWord('Imran', { height: 9.4, isDeep, strength: 1.1 });
  name.object.position.set(0, 4.3, -7);
  scene.add(laptop, createFloor(-0.128, 0.28), name.object);
  const { width, height, radius } = screen;
  let drawnPart = -1;

  return {
    scene,
    opening: createOpening(lid, { geometry: face(width, height, radius), width, height, at: [0, 1.9, 0.034] }),
    way: laptop,
    isStill: true,
    dive: 0.56,
    follow: createPath((isTall) => {
      const back = isTall ? 1.16 : 1;
      return [
        { at: 0, camera: vec(2.2, 5.6, 14.6 * back), target: vec(0, 1.75, 0) },
        { at: 0.42, camera: vec(-0.6, 3.4, 11.6 * back), target: vec(0, 1.9, 0) },
        { at: 0.6, camera: vec(0, 2.7, 10 * back), target: vec(0, 2, -1.5) },
      ];
    }),
    update({ part, isTall }) {
      if (part !== drawnPart) sun.shadow.needsUpdate = true;
      drawnPart = part;
      lid.rotation.x = lerp(0.42, -0.16, smoothstep(part, 0.02, 0.42));
      laptop.rotation.y = lerp(-0.52, 0, smoothstep(part, 0.04, 0.55));
      name.object.scale.setScalar(isTall ? 0.54 : 0.74);
      name.object.position.y = (isTall ? 4.9 : 3) + part * 4;
    },
  };
};
