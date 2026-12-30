import { DirectionalLight } from 'three';
import { look } from '../kit/looks';
import { vec } from '../kit/vec';
import { createNameCard } from '../models/nameCard';
import { createPath, createSetting } from './setting';
import type { PageScene, SceneOptions } from './types';

/** Page 5. Through the fingerprint: a name card. */
export const createContact = ({ words }: SceneOptions): PageScene => {
  const { scene, sun } = createSetting('contact');
  const { object: card, shine, write } = createNameCard();
  card.position.y = 2.3;
  sun.position.set(5, 7, 4);
  const rim = new DirectionalLight(look.accent.night, 5);
  rim.position.set(-9, 1, -2);
  scene.add(card, rim);
  write(words.role, words.scope);

  return {
    scene,
    way: card,
    dive: 1,
    setWords: (next) => write(next.role, next.scope),
    follow: createPath((isTall) => {
      const z = isTall ? 17 : 11.5;
      return [
        { at: 0, camera: vec(0, 2.5, z), target: vec(0, 2.2, 0) },
        { at: 1, camera: vec(0, 2.4, z - 0.8), target: vec(0, 2.2, 0) },
      ];
    }),
    update({ time }) {
      card.rotation.set(-0.1 + Math.sin(time * 0.5) * 0.05, -0.36 + Math.sin(time * 0.37) * 0.12, 0.02);
      shine.offset.x = 0.42 + card.rotation.y * 1.1;
    },
  };
};
