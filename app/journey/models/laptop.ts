import { type BufferGeometry, CircleGeometry, CylinderGeometry, Group, MeshBasicMaterial, PlaneGeometry, RingGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canvasTexture } from '../kit/canvas';
import { FONT } from '../kit/looks';
import { blackGlass, metal, plastic, print } from '../kit/materials';
import { board, face, layFlat, mesh, slab } from '../kit/shapes';

type Key = [label: string, units: number];
const single = (labels: string): Key[] => [...labels].map((label) => [label, 1]);

const rows: Key[][] = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i): Key => [`F${i + 1}`, 1]), ['', 1]],
  [...single('`1234567890-='), ['delete', 1.5]],
  [['tab', 1.5], ...single('QWERTYUIOP[]\\')],
  [['caps lock', 1.8], ...single("ASDFGHJKL;'"), ['return', 1.7]],
  [['shift', 2.3], ...single('ZXCVBNM,./'), ['shift', 2.2]],
  [
    ['fn', 1],
    ['ctrl', 1],
    ['alt', 1],
    ['cmd', 1.25],
    ['', 5],
    ['cmd', 1.25],
    ['alt', 1],
    ['◂', 1],
    ['▾', 1],
    ['▸', 1],
  ],
];

const DECK = { width: 4.84, depth: 1.87, middle: -0.72 };
const UNIT = DECK.width / 14.5;
const GAP = 0.036;
const rowDepth = (row: number) => (row === 0 ? 0.2 : 0.325);

/** The keys, and one sheet of print with all their labels. */
const createKeyboard = () => {
  const keyboard = new Group();
  const keys: BufferGeometry[] = [];
  const scale = 3000 / DECK.width;
  const { pen, texture } = canvasTexture(3000, 1160);
  pen.fillStyle = '#E8EBEF';
  pen.textBaseline = 'middle';

  let z = DECK.middle - 1.825 / 2;
  rows.forEach((row, r) => {
    const depth = rowDepth(r);
    let x = -DECK.width / 2;
    for (const [label, units] of row) {
      const width = units * UNIT - GAP;
      const middle = { x: x + (units * UNIT) / 2, z: z + depth / 2 };
      keys.push(new RoundedBoxGeometry(width, 0.03, depth - GAP, 3, 0.012).translate(middle.x, 0.013, middle.z));
      x += units * UNIT;

      const isWord = label.length > 2 || label === 'fn';
      pen.font = `500 ${r === 0 ? 34 : isWord ? 38 : 72}px ${FONT}`;
      const at = { x: (middle.x + DECK.width / 2) * scale, y: (middle.z - DECK.middle + DECK.depth / 2) * scale };
      if (isWord && units >= 1.5) {
        // Wide keys carry their label in the outer corner.
        const isRight = label === 'delete' || label === 'return' || (label === 'shift' && middle.x > 0);
        pen.textAlign = isRight ? 'right' : 'left';
        const inset = (isRight ? 1 : -1) * ((width * scale) / 2 - 26);
        pen.fillText(label, at.x + inset, at.y + (r ? ((depth - GAP) * scale) / 2 - 40 : 0));
      } else {
        pen.textAlign = 'center';
        pen.fillText(label, at.x, at.y);
      }
    }
    z += depth;
  });
  // One shape for all keys, so they are drawn in one go.
  keyboard.add(mesh(mergeGeometries(keys), plastic('#17191D', 0.5)));
  keyboard.add(layFlat(mesh(new PlaneGeometry(DECK.width, DECK.depth), print(texture, { opacity: 0.82 }), 0, 0.0288, DECK.middle, false)));
  return keyboard;
};

const speakerHoles = () => {
  const { pen, texture } = canvasTexture(80, 780);
  pen.fillStyle = 'rgba(20,23,28,.8)';
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 5; x++) {
      pen.beginPath();
      pen.arc(8 + x * 16, 8 + y * 16, 3.6, 0, 7);
      pen.fill();
    }
  }
  return print(texture);
};

/** A laptop, 5.6 wide. `lid` turns on the hinge, and `screen` is the size of the picture area in it. */
export const createLaptop = () => {
  const object = new Group();
  const shell = metal('#B4B8BE', 0.46);
  object.add(mesh(slab(5.6, 3.86, 0.125, 0.23, 0.016), shell));
  object.add(layFlat(mesh(face(DECK.width + 0.08, 1.91, 0.07), plastic('#08090B', 0.7), 0, 0.0012, DECK.middle, false)));
  object.add(createKeyboard());
  const reader = mesh(new RingGeometry(0.062, 0.068, 48), new MeshBasicMaterial({ color: '#6B727C' }), 0, 0, 0, false);
  reader.position.set(DECK.width / 2 - UNIT / 2, 0.0292, DECK.middle - 1.825 / 2 + 0.1);
  object.add(layFlat(reader));

  const holes = speakerHoles();
  for (const side of [-1, 1]) object.add(layFlat(mesh(new PlaneGeometry(0.18, 1.75), holes, side * 2.6, 0.001, DECK.middle, false)));

  // The trackpad with its hairline gap, the thumb notch and the ports.
  object.add(
    layFlat(mesh(face(2.13, 1.27, 0.075), new MeshBasicMaterial({ color: '#7E858E' }), 0, 0.002, 1.05, false)),
    layFlat(mesh(face(2.114, 1.254, 0.07), metal('#A9AEB5', 0.4), 0, 0.006, 1.05, false)),
    mesh(new RoundedBoxGeometry(0.72, 0.034, 0.03, 3, 0.012), metal('#7E848C', 0.5), 0, -0.012, 1.922),
  );
  for (const { z, width } of [
    { z: -1.45, width: 0.19 },
    { z: -1.12, width: 0.19 },
    { z: -0.8, width: 0.07 },
  ]) {
    object.add(mesh(new RoundedBoxGeometry(0.012, 0.055, width, 3, 0.006), plastic('#0A0B0D'), -2.798, -0.064, z));
  }

  const hinge = mesh(new CylinderGeometry(0.05, 0.05, 4.7, 32), plastic('#0B0C0E', 0.45), 0, 0.012, -1.87);
  hinge.rotation.z = Math.PI / 2;
  const lid = new Group();
  lid.position.set(0, 0.03, -1.88);
  lid.add(
    mesh(board(5.6, 3.72, 0.052, 0.23, 0.012), shell, 0, 1.88, 0),
    mesh(board(5.55, 3.67, 0.012, 0.21, 0.004), blackGlass(), 0, 1.88, 0.025, false),
    mesh(new CircleGeometry(0.018, 24), new MeshBasicMaterial({ color: '#1E2A44' }), 0, 3.655, 0.0325, false),
  );
  object.add(hinge, lid);
  return { object, lid, screen: { width: 5.37, height: 3.4, radius: 0.075 } };
};
