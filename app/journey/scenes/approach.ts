import { CircleGeometry, Group } from 'three';
import { lerp, smoothstep } from '../kit/math';
import { vec } from '../kit/vec';
import { createLayers, reader } from '../models/layers';
import { createBigWord, createFloor, createOpening, createPath, createSetting } from './setting';
import type { PageScene, SceneOptions } from './types';

/** When each of the first three layers starts to lift away. */
const leaving = [0.315, 0.475, 0.635];

/** Page 4. Through the chip: one app, taken apart layer by layer. */
export const createApproach = ({ shots, words }: SceneOptions): PageScene => {
  const [picture] = shots;
  if (!picture) throw new Error('The first project needs a picture');
  const { scene, sun, isDeep } = createSetting('approach', { hasShadows: true });
  const { layers, security, fingerprint } = createLayers(picture);
  const app = new Group();
  app.position.y = 2.4;
  app.add(...layers);
  const title = createBigWord(words.approach, { height: 6, isDeep });
  title.object.position.set(0, 3.6, -9);
  title.object.scale.setScalar(0.8);
  scene.add(app, title.object, createFloor(-1.6, 0.2));

  return {
    scene,
    opening: createOpening(security, { geometry: new CircleGeometry(reader.radius, 128), width: 0.86, height: 0.86, at: reader.at }),
    way: app,
    dive: 0.82,
    setWords: (next) => title.write(next.approach),
    follow: createPath((isTall) => {
      const z = isTall ? 17 : 12.6;
      return [
        { at: 0, camera: vec(0, 2.9, z), target: vec(0, 2.3, 0) },
        { at: 0.2, camera: vec(0, 3.2, z), target: vec(0, 2.3, 0) },
        { at: 0.7, camera: vec(0, 2.9, z - 1.4), target: vec(0, 2.35, 0) },
        { at: 0.82, camera: vec(0, 2.5, z - 3), target: vec(0, 2.5, 0) },
      ];
    }),
    update({ part, time }) {
      sun.shadow.needsUpdate = true;
      const apart = smoothstep(part, 0.03, 0.19);
      const turned = 1 - smoothstep(part, 0.67, 0.81);
      app.rotation.set(
        lerp(0.05, 0.3, apart) * turned,
        (lerp(-0.35, -0.76, apart) + Math.sin(time * 0.35) * 0.03) * turned,
        lerp(0, 0.06, apart) * turned,
      );
      const gone = leaving.map((start) => smoothstep(part, start, start + 0.085));
      const lead = gone.reduce((sum, amount) => sum + amount, 0) / 2;
      const spacing = lerp(0.17, 1.35, apart * turned);
      layers.forEach((layer, i) => {
        const away = gone[i] ?? 0;
        layer.position.set(-away * 1.5, away * 8.5, (1.5 - i + lead) * spacing + away * 1.6);
        layer.rotation.x = -away * 0.5;
        layer.visible = away < 0.995;
      });
      fingerprint.material.opacity = 1 - smoothstep(part, 0.855, 0.93);
      fingerprint.visible = part < 0.93;
      title.show = 1 - smoothstep(part, 0.18, 0.3);
    },
  };
};
