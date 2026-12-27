import * as THREE from 'three';
import type { Project } from '~/content/projects';
import { createArtwork } from './art/canvas';
import { drawTray } from './art/screens';

const COLORS = ['#13264F', '#1F55D6', '#C2412D'];
const OPENS_AFTER = 1;
const LOWEST = 0.69;
const GAP = 0.135;
const X = 0.56;
const Z = -2.12;

/** The console opens in three trays that show what the project on the TV is built with. */
export const createConsole = (calm: boolean) => {
  const group = new THREE.Group();
  const trays = COLORS.map((color, i) => {
    const art = createArtwork(1000, 110);
    const tray = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.114, 0.2), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    const front = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.112), new THREE.MeshBasicMaterial({ map: art.texture }));
    front.position.z = 0.1005;
    tray.add(body, front);
    group.add(tray);
    // The first layer is what you see, so it sits on top.
    return { art, tray, color, spot: LOWEST + (COLORS.length - 1 - i) * GAP, amount: 0 };
  });
  let shownFor = 0;
  let next: Project | null = null;

  const draw = () => {
    if (!next) return;
    const { layers } = next;
    trays.forEach(({ art, color }, i) => drawTray(art, color, layers[i]!));
    next = null;
  };

  return {
    group,
    show(project: Project) {
      next = project;
      shownFor = 0;
    },
    update(dt: number, inView: boolean) {
      shownFor = inView ? shownFor + dt : 0;
      // New names are drawn while the trays are closed.
      if (next && trays.every(({ amount }) => amount < 0.02)) draw();
      trays.forEach((item, i) => {
        const order = COLORS.length - 1 - i;
        const open = !next && inView && shownFor > (calm ? 0 : OPENS_AFTER + order * 0.09);
        item.amount = calm ? Number(open) : THREE.MathUtils.damp(item.amount, Number(open), open ? 8 : 16, dt);
        const { tray, amount, spot } = item;
        tray.visible = amount > 0.02;
        tray.scale.setScalar(Math.max(0.001, amount));
        tray.position.set(THREE.MathUtils.lerp(0.4, X, amount), THREE.MathUtils.lerp(0.62, spot, amount), THREE.MathUtils.lerp(-2.45, Z, amount));
      });
    },
  };
};
