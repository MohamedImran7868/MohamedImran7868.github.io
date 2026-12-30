import { Group, type Texture } from 'three';
import { projects } from '~/content/projects';
import { projectStop } from '../plan';
import { damp, lerp, smoothstep } from '../kit/math';
import { vec } from '../kit/vec';
import { face } from '../kit/shapes';
import { createDisplay } from '../models/display';
import { createPhone, phoneScreen } from '../models/phone';
import { createBigWord, createFloor, createOpening, createPath, createSetting } from './setting';
import type { PageScene, SceneOptions } from './types';

const GAP = 15;
const placeOf = (index: number) => -11 - index * GAP;
/** The phone that leads to the next page stands after the last project. */
const END = placeOf(projects.length) + 1;

/** A phone shows its front and its back, everything else is on a display. */
const createDevice = (picture: Texture, isMobile: boolean) => {
  const device = new Group();
  if (!isMobile) {
    const display = createDisplay(picture);
    display.scale.setScalar(0.96);
    display.position.y = 0.02;
    return device.add(display);
  }
  const front = createPhone(picture).object;
  const back = createPhone().object;
  front.scale.setScalar(0.94);
  back.scale.setScalar(0.94);
  front.position.set(-1.05, 0, 0.7);
  front.rotation.y = 0.3;
  back.position.set(1.35, 0, -0.9);
  back.rotation.y = Math.PI - 0.42;
  return device.add(front, back);
};

/** Page 2. Inside the laptop: past the projects, each on the device it was made for. */
export const createProjects = ({ shots }: SceneOptions): PageScene => {
  const { scene, sun, isDeep } = createSetting('projects', { hasShadows: true });
  scene.add(createFloor(-1.16, 0.24));

  const stands = projects.flatMap(({ name, isMobile = false }, i) => {
    const shot = shots[i];
    if (!shot) return [];
    const device = createDevice(shot, isMobile);
    const firstWord = name.split(' ')[0] ?? name;
    const title = createBigWord(firstWord, { height: 4.6 * Math.min(1, 6.5 / firstWord.length), isDeep });
    title.object.position.set(0, 4.3, placeOf(i) - 5);
    scene.add(device, title.object);
    return { device, title, side: i % 2 ? -1 : 1, lift: 0 };
  });

  const { object: phone, front } = createPhone();
  phone.position.set(0, 1.5, END);
  scene.add(phone);
  const { width, height, radius } = phoneScreen;
  let drawnPart = -1;

  return {
    scene,
    opening: createOpening(phone, { geometry: face(width, height, radius), width, height, at: [0, 0, front] }),
    way: phone,
    isStill: true,
    projects: stands.map(({ device }) => device),
    dive: 0.9,
    follow: createPath((isTall) => {
      const distance = isTall ? 16 : 11.5;
      return [
        { at: 0, camera: vec(0, 1.7, 9), target: vec(0, 1.5, -6) },
        ...projects.map((_, i) => ({
          at: projectStop(i),
          camera: vec(0, 1.9, placeOf(i) + distance),
          target: vec(0, 1.45, placeOf(i)),
        })),
        { at: 0.9, camera: vec(0, 1.5, END + (isTall ? 11 : 9)), target: vec(0, 1.5, END) },
      ];
    }),
    update({ part, camera, hovered, dt, isTall }) {
      // Tall screens stand further back, so everything has to arrive earlier.
      const arrival = isTall ? 18 : 13.5;
      if (part !== drawnPart || hovered !== null) sun.shadow.needsUpdate = true;
      drawnPart = part;
      sun.position.set(-6, 12, camera.z - 3);
      sun.target.position.set(0, 0, camera.z - 12);
      stands.forEach((stand, i) => {
        const { device, title, side } = stand;
        const place = placeOf(i);
        const distance = camera.z - place;
        // Projects slide in from the side as the camera nears, and swing out as it passes.
        const passed = smoothstep(8.6 - distance, 0, 6);
        const ahead = i ? smoothstep(distance, arrival, arrival + 7.5) : 0;
        device.position.set(side * (passed * 12 + ahead * 15), 1.5, place + passed * 1.5);
        device.rotation.y = side * (-0.2 - passed * 0.8 - ahead * 0.5);
        device.visible = passed < 0.995 && ahead < 0.995;
        stand.lift = damp(stand.lift, hovered === i ? 1 : 0, 10, dt);
        device.scale.setScalar(1 + stand.lift * 0.025);
        title.show = (1 - ahead) * (1 - passed);
      });
      phone.rotation.y = lerp(-3.5, 0, smoothstep(part, 0.775, 0.905));
      const away = smoothstep(camera.z - END, arrival, arrival + 7.5);
      phone.position.x = away * 15;
      phone.visible = away < 0.995;
    },
  };
};
