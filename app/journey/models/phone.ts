import {
  BoxGeometry,
  CircleGeometry,
  Group,
  LatheGeometry,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  RingGeometry,
  type Texture,
  Vector2,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { blackGlass, metal, plastic, screenOf } from '../kit/materials';
import { board, face, mesh } from '../kit/shapes';

const WIDTH = 2.44;
const HEIGHT = 5.06;
const DEPTH = 0.25;
export const phoneScreen = { width: 2.31, height: 4.93, radius: 0.34 };

const createLens = () => {
  const lens = new Group();
  const profile = [
    [0.19, 0],
    [0.225, 0],
    [0.225, 0.065],
    [0.21, 0.08],
    [0.196, 0.08],
    [0.19, 0.07],
  ].map(([x, y]) => new Vector2(x, y));
  const ring = new LatheGeometry(profile, 72).rotateX(Math.PI / 2);
  lens.add(
    mesh(ring, metal('#C9CDD2', 0.18)),
    mesh(new CircleGeometry(0.193, 64), blackGlass(), 0, 0, 0.06, false),
    mesh(new RingGeometry(0.085, 0.1, 48), new MeshBasicMaterial({ color: '#23272E' }), 0, 0, 0.062, false),
    mesh(new CircleGeometry(0.05, 32), new MeshPhysicalMaterial({ color: '#16233F', roughness: 0.05, clearcoat: 1 }), 0, 0, 0.063, false),
  );
  return lens;
};

const createCameras = () => {
  const cameras = new Group();
  cameras.add(mesh(board(1.16, 1.16, 0.07, 0.32, 0.02), metal('#AEB2B8', 0.3), 0, 0, 0.025));
  for (const [x, y] of [
    [-0.27, 0.27],
    [-0.27, -0.27],
    [0.27, 0],
  ] as const) {
    const lens = createLens();
    lens.position.set(x, y, 0.06);
    cameras.add(lens);
  }
  const flash = new MeshPhysicalMaterial({ color: '#F6F1E2', roughness: 0.3 });
  cameras.add(mesh(new CircleGeometry(0.055, 32), flash, 0.3, 0.4, 0.0615, false));
  return cameras;
};

/** A phone, 2.44 by 5.06, facing +z, with the cameras on its back. `front` is how far its screen is from the middle. */
export const createPhone = (picture?: Texture) => {
  const object = new Group();
  const frame = metal('#A4A8AE', 0.27, { isBrushed: true });
  const seam = metal('#6F747B', 0.5);
  const panel = board(WIDTH - 0.05, HEIGHT - 0.05, 0.02, 0.395, 0.008);
  object.add(
    mesh(board(WIDTH, HEIGHT, DEPTH, 0.42, 0.034), frame),
    mesh(panel, blackGlass(), 0, 0, DEPTH / 2 - 0.004, false),
    mesh(panel, metal('#B9BDC3', 0.5), 0, 0, -DEPTH / 2 + 0.004, false),
  );

  // Antenna lines, buttons and the port.
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      object.add(
        mesh(new BoxGeometry(0.012, 0.028, DEPTH - 0.07), seam, x * (WIDTH / 2 - 0.005), y * 1.95, 0, false),
        mesh(new BoxGeometry(0.028, 0.012, DEPTH - 0.07), seam, x * 0.72, y * (HEIGHT / 2 - 0.005), 0, false),
      );
    }
  }
  for (const { side, y, length } of [
    { side: 1, y: 0.85, length: 0.66 },
    { side: -1, y: 1.5, length: 0.24 },
    { side: -1, y: 1.05, length: 0.42 },
    { side: -1, y: 0.52, length: 0.42 },
  ]) {
    object.add(mesh(new RoundedBoxGeometry(0.035, length, 0.085, 4, 0.015), frame, side * (WIDTH / 2 + 0.008), y, 0));
  }
  object.add(mesh(new RoundedBoxGeometry(0.3, 0.02, 0.085, 4, 0.008), plastic('#08090B'), 0, -HEIGHT / 2, 0, false));

  const cameras = createCameras();
  cameras.rotation.y = Math.PI;
  cameras.position.set(0.52, 1.83, -DEPTH / 2);
  object.add(cameras);

  const front = DEPTH / 2 + 0.008;
  if (picture) object.add(mesh(face(phoneScreen.width, phoneScreen.height, phoneScreen.radius), screenOf(picture), 0, 0, front, false));
  return { object, front };
};
