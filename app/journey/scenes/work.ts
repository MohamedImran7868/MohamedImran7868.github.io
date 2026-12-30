import { Group } from 'three';
import { clamp, lerp, smoothstep } from '../kit/math';
import { vec } from '../kit/vec';
import { face } from '../kit/shapes';
import { chipFace, createCard, type Finish } from '../models/card';
import { createGlobe } from '../models/globe';
import { createBigWord, createOpening, createPath, createSetting } from './setting';
import type { PageScene, SceneOptions } from './types';

/** How far down the last card hangs. */
const END = -34;
const finishes: Finish[] = ['graphite', 'silver', 'cobalt'];

/** Page 3. Inside the phone: down through payments, to the chip on one card. */
export const createWork = ({ words }: SceneOptions): PageScene => {
  const { scene } = createSetting('work');
  const title = createBigWord(words.work, { height: 6.2, isDeep: true });
  title.object.position.set(0, 1.6, -7);

  const fan = new Group();
  const cards = finishes.map((finish) => createCard(finish).object);
  fan.add(...cards);
  const globe = createGlobe(2.6);
  globe.object.position.set(0.6, -10.4, 0);
  const figures = ['300+', '100+', '30+'].map((text, i) => createBigWord(text, { height: 3, isDeep: true, strength: i === 1 ? 9 : 7 }));

  const { object: card, chip } = createCard('graphite');
  const scale = 1.5;
  card.scale.setScalar(scale);
  card.position.set(0, END, 0);
  scene.add(title.object, fan, globe.object, ...figures.map(({ object }) => object), card);
  const { width, height, radius } = chipFace;

  return {
    scene,
    opening: createOpening(card, {
      geometry: face(width, height, radius),
      width: width * scale,
      height: height * scale,
      at: [-1.42, 0.22, 0.0338],
    }),
    way: card,
    globe: { object: globe.object, send: globe.send },
    dive: 0.8,
    setWords: (next) => title.write(next.work),
    follow: createPath((isTall) => {
      const z = isTall ? 17 : 13.5;
      return [
        { at: 0, camera: vec(0, 0, z), target: vec(0, 0.4, 0) },
        { at: 0.13, camera: vec(0, -0.6, z), target: vec(0, -0.6, 0) },
        { at: 0.38, camera: vec(0, -10.2, z), target: vec(0, -10.2, 0) },
        { at: 0.6, camera: vec(0, -20.4, z), target: vec(0, -20.4, 0) },
        { at: 0.8, camera: vec(0, END + 0.3, z), target: vec(0, END, 0) },
      ];
    }),
    update({ part, time, camera, dt, isTall }) {
      globe.update(time, dt);
      // On a phone the words sit at the bottom, so the globe grows in only above them.
      globe.object.scale.setScalar(isTall ? clamp(smoothstep(globe.object.position.y - camera.y, -4.8, -1.6), 0.001, 1) : 1);

      const spread = smoothstep(part, 0, 0.13);
      fan.position.set(isTall ? 0 : 0.4, lerp(camera.y, -0.6, 0.2) + smoothstep(part, 0.2, 0.34) * 7, 0);
      fan.rotation.set(-0.32, -0.62 + spread * 0.12 + Math.sin(time * 0.3) * 0.03, 0.1);
      fan.scale.setScalar(isTall ? 0.86 : 1);
      cards.forEach((each, i) =>
        each.position.set((i - 1) * lerp(0.2, 0.62, spread), (1 - i) * lerp(0.2, 0.78, spread), (1 - i) * lerp(0.2, 0.9, spread)),
      );

      figures.forEach((figure, i) => {
        figure.show = smoothstep(part, 0.42 + i * 0.035, 0.54 + i * 0.035);
        figure.object.scale.setScalar(isTall ? 0.9 : 1);
        figure.object.position.set(isTall ? 0 : 1.2, -18.2 - i * 2.4 - (1 - figure.show) * 1.2, -1);
      });

      card.rotation.set(lerp(-0.7, 0, smoothstep(part, 0.66, 0.84)), lerp(1.5, 0, smoothstep(part, 0.62, 0.84)), 0);
      chip.material.opacity = 1 - smoothstep(part, 0.85, 0.93);
      chip.visible = part < 0.93;
    },
  };
};
