import {
  BoxGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  PlaneGeometry,
  type Texture,
  TorusGeometry,
} from 'three';
import { canvasTexture } from '../kit/canvas';
import { onNight } from '../kit/daylight';
import { look } from '../kit/looks';
import { blackGlass, metal, plastic, print, screenOf } from '../kit/materials';
import { steadyRandom } from '../kit/math';
import { board, face, mesh } from '../kit/shapes';
import { phoneScreen } from './phone';

const WIDTH = 2.44;
const HEIGHT = 5.06;
/** Drawings on the layers have 500 pixels for every unit. */
const DRAWING = [1220, 2530] as const;
export const reader = { radius: 0.605, at: [0, 0.1, -0.028] as [number, number, number] };

/** 1. The glass and the screen. */
const createInterface = (picture: Texture) => {
  const layer = new Group();
  layer.add(
    mesh(board(WIDTH, HEIGHT, 0.06, 0.42, 0.018), blackGlass()),
    mesh(face(phoneScreen.width, phoneScreen.height, phoneScreen.radius), screenOf(picture), 0, 0, 0.033, false),
  );
  return layer;
};

/** Fine lines that wander over the board and end in a copper dot. */
const drawTraces = () => {
  const { pen, width, height, texture } = canvasTexture(...DRAWING);
  const random = steadyRandom(11);
  pen.fillStyle = '#10151B';
  pen.fillRect(0, 0, width, height);
  pen.lineWidth = 3;
  for (let i = 0; i < 150; i++) {
    let x = 90 + Math.round(random() * 52) * 20;
    let y = 90 + Math.round(random() * 116) * 20;
    pen.strokeStyle = `rgba(150,170,195,${0.14 + random() * 0.2})`;
    pen.beginPath();
    pen.moveTo(x, y);
    for (let bend = 0; bend < 3; bend++) {
      const length = 40 + Math.round(random() * 14) * 20;
      const angle = (Math.floor(random() * 4) * Math.PI) / 2 + (bend % 2 ? Math.PI / 4 : 0);
      x += Math.cos(angle) * length;
      y += Math.sin(angle) * length;
      pen.lineTo(x, y);
    }
    pen.stroke();
    pen.fillStyle = '#C6A768';
    pen.beginPath();
    pen.arc(x, y, 6, 0, 7);
    pen.fill();
  }
  return texture;
};

/** 120 tiny parts: two columns down the sides, then a row along the top and one along the bottom. */
const createSmallParts = () => {
  const count = 120;
  const parts = new InstancedMesh(new BoxGeometry(0.05, 0.026, 0.025), metal('#C9AD72', 0.3), count);
  const part = new Object3D();
  for (let i = 0; i < count; i++) {
    const isOdd = i % 2 === 1;
    const along = i - count / 2;
    if (along < 0) part.position.set(isOdd ? 1.06 : -1.06, -2.2 + i * 0.073, 0.036);
    else part.position.set(-1 + along * 0.0339, isOdd ? -2.28 : 2.3, 0.036);
    part.rotation.z = along < 0 ? 0 : Math.PI / 2;
    part.updateMatrix();
    parts.setMatrixAt(i, part.matrix);
  }
  return parts;
};

/** 2. The logic board: processor, memory, shields and fine copper lines. */
const createLogic = () => {
  const layer = new Group();
  const surface = new MeshPhysicalMaterial({ map: drawTraces(), roughness: 0.4, clearcoat: 0.5 });
  layer.add(
    mesh(board(WIDTH - 0.1, HEIGHT - 0.1, 0.05, 0.36, 0.01), plastic('#0C1014', 0.45)),
    mesh(face(WIDTH - 0.12, HEIGHT - 0.12, 0.35), surface, 0, 0, 0.0258, false),
  );
  const lid = metal('#CBCFD4', 0.28, { isBrushed: true });
  const shield = metal('#B5BAC1', 0.34);
  const memory = plastic('#0A0B0E', 0.32);
  for (const { at, size, material } of [
    { at: [0, 0.55], size: [1.12, 1.12, 0.1], material: lid },
    { at: [-0.62, 1.72], size: [0.78, 0.72, 0.07], material: memory },
    { at: [0.48, 1.72], size: [0.92, 0.72, 0.08], material: shield },
    { at: [-0.72, -0.55], size: [0.6, 0.62, 0.07], material: shield },
    { at: [0.2, -0.55], size: [0.86, 0.62, 0.06], material: memory },
    { at: [0.86, 0.55], size: [0.3, 0.92, 0.05], material: memory },
    { at: [-0.84, 0.62], size: [0.3, 0.7, 0.05], material: memory },
    { at: [0, -1.55], size: [1.7, 0.9, 0.08], material: shield },
  ]) {
    const [x = 0, y = 0] = at;
    const [width = 0, height = 0, depth = 0] = size;
    layer.add(mesh(board(width, height, depth, 0.045, 0.01), material, x, y, 0.025 + depth / 2));
  }
  layer.add(createSmallParts());
  return layer;
};

/** Tables of records, joined to each other. */
const drawTables = () => {
  const { pen, texture } = canvasTexture(...DRAWING);
  pen.strokeStyle = pen.fillStyle = '#fff';
  pen.lineWidth = 6;
  const joins: [number, number][][] = [
    [
      [570, 420],
      [615, 420],
      [615, 640],
      [660, 640],
    ],
    [
      [570, 1240],
      [615, 1240],
      [615, 900],
      [660, 900],
    ],
    [
      [350, 850],
      [350, 1080],
    ],
    [
      [570, 1500],
      [660, 1500],
    ],
    [
      [570, 2040],
      [615, 2040],
      [615, 1760],
      [660, 1760],
    ],
  ];
  for (const join of joins) {
    pen.beginPath();
    join.forEach(([x, y]) => pen.lineTo(x, y));
    pen.stroke();
    for (const end of [join[0], join.at(-1)]) {
      if (!end) continue;
      pen.beginPath();
      pen.arc(...end, 13, 0, 7);
      pen.fill();
    }
  }
  const tables: [x: number, y: number, width: number, height: number][] = [
    [130, 230, 440, 620],
    [660, 520, 430, 500],
    [130, 1080, 440, 560],
    [660, 1290, 430, 620],
    [130, 1880, 440, 400],
  ];
  for (const [x, y, width, height] of tables) {
    pen.beginPath();
    pen.roundRect(x, y, width, height, 22);
    pen.stroke();
    pen.globalAlpha = 0.9;
    pen.beginPath();
    pen.roundRect(x, y, width, 84, [22, 22, 0, 0]);
    pen.fill();
    pen.globalAlpha = 0.6;
    for (let row = y + 136; row < y + height - 30; row += 74) {
      pen.fillRect(x + 36, row, width * 0.34, 12);
      pen.fillRect(x + width * 0.6, row, width * 0.28, 12);
    }
    pen.globalAlpha = 1;
  }
  return texture;
};

/** 3. The data: records etched in glass. */
const createData = () => {
  const layer = new Group();
  const glass = new MeshPhysicalMaterial({
    color: '#C9D6EA',
    roughness: 0.12,
    transparent: true,
    opacity: 0.3,
    clearcoat: 1,
    side: DoubleSide,
    depthWrite: false,
  });
  const pane = mesh(board(WIDTH - 0.1, HEIGHT - 0.1, 0.06, 0.37, 0.014), glass);
  pane.receiveShadow = false;
  const etching = print(drawTables());
  const day = new Color(look.accent.day);
  const night = new Color('#BFD2FF');
  onNight((amount) => etching.color.lerpColors(day, night, amount));
  layer.add(pane, mesh(new PlaneGeometry(WIDTH - 0.1, HEIGHT - 0.1), etching, 0, 0, 0.034, false));
  return layer;
};

const drawFingerprint = () => {
  const { pen, width, height, texture } = canvasTexture(512, 512);
  pen.fillStyle = '#0B0D11';
  pen.fillRect(0, 0, width, height);
  pen.strokeStyle = '#DDE3EC';
  pen.lineWidth = 9;
  pen.lineCap = 'round';
  [0.25, 0.9, 0.1, 0.55, 0.3, 0.8, 0.2, 0.6, 0.4].forEach((reach, i) => {
    const radius = 20 + i * 20;
    pen.beginPath();
    pen.ellipse(256, 270, radius * 0.84, radius, 0, Math.PI * (0.85 - reach * 0.35), Math.PI * (2.1 + reach * 0.3));
    pen.stroke();
  });
  return texture;
};

/** 4. The case, with a charging coil around the fingerprint reader. */
const createSecurity = () => {
  const layer = new Group();
  const copper = metal('#C98F62', 0.3);
  const [x, y, z] = reader.at;
  layer.add(
    mesh(board(WIDTH, HEIGHT, 0.2, 0.42, 0.03, [WIDTH - 0.18, HEIGHT - 0.18, 0.33]), metal('#A4A8AE', 0.27, { isBrushed: true })),
    mesh(board(WIDTH - 0.1, HEIGHT - 0.1, 0.04, 0.37, 0.008), metal('#4A4F57', 0.5), 0, 0, -0.07),
    mesh(new TorusGeometry(0.62, 0.02, 16, 160), metal('#D5D8DC', 0.2), x, y, -0.03),
    mesh(board(1.5, 0.62, 0.06, 0.06, 0.012), plastic('#0C0E12', 0.4), 0, -1.55, -0.02),
    mesh(board(0.9, 0.5, 0.06, 0.06, 0.012), metal('#B5BAC1', 0.34), 0, 1.6, -0.02),
  );
  for (let turn = 0; turn < 9; turn++) layer.add(mesh(new TorusGeometry(0.72 + turn * 0.036, 0.0145, 10, 160), copper, x, y, -0.035));
  const screw = new CylinderGeometry(0.06, 0.06, 0.03, 32).rotateX(Math.PI / 2);
  const steel = metal('#C9CDD2', 0.25);
  for (const side of [-0.92, 0.92]) for (const end of [-2.2, 2.2]) layer.add(mesh(screw, steel, side, end, -0.035));

  const ridges = new MeshBasicMaterial({ map: drawFingerprint(), transparent: true });
  const fingerprint = mesh(new CircleGeometry(reader.radius, 128), ridges, x, y, z + 0.002, false);
  layer.add(fingerprint);
  return { layer, fingerprint };
};

/** The four layers of an app, as the four layers of a phone. Front first. */
export const createLayers = (picture: Texture) => {
  const { layer: security, fingerprint } = createSecurity();
  return { layers: [createInterface(picture), createLogic(), createData(), security], security, fingerprint };
};
