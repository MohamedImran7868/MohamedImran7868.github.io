import { Group, MeshPhysicalMaterial, PlaneGeometry } from 'three';
import { canvasTexture } from '../kit/canvas';
import { FONT } from '../kit/looks';
import { metal, print } from '../kit/materials';
import { board, face, mesh } from '../kit/shapes';

const finishes = {
  graphite: { base: '#2F3339', mark: 'rgba(235,238,242,.9)' },
  silver: { base: '#9BA0A7', mark: 'rgba(26,30,37,.85)' },
  cobalt: { base: '#17378F', mark: 'rgba(255,255,255,.92)' },
};
export type Finish = keyof typeof finishes;

const WIDTH = 4.28;
const HEIGHT = 2.7;
export const chipFace = { width: 0.62, height: 0.48, radius: 0.078 };

/** Gold contacts with cut lines. */
const drawChip = () => {
  const [width, height] = [560, 440];
  const { pen, texture } = canvasTexture(width, height);
  const gold = pen.createLinearGradient(0, 0, width, height);
  gold.addColorStop(0, '#EBD9AE');
  gold.addColorStop(0.5, '#CDB07A');
  gold.addColorStop(1, '#E3CC98');
  pen.fillStyle = gold;
  pen.fillRect(0, 0, width, height);
  pen.strokeStyle = '#6E5A33';
  pen.lineWidth = 7;
  // The left half, then the same lines mirrored.
  for (const isMirrored of [false, true]) {
    pen.save();
    if (isMirrored) pen.transform(-1, 0, 0, 1, width, 0);
    pen.stroke(new Path2D('M0 146H170M0 294H170M170 0V100L200 130V310L170 340V440M200 146H280M200 294H280'));
    pen.restore();
  }
  return texture;
};

const drawPrint = (mark: string) => {
  const { pen, texture } = canvasTexture(1712, 1080);
  pen.strokeStyle = pen.fillStyle = mark;
  pen.lineCap = 'round';
  const arc = (x: number, y: number, radius: number, from: number, to: number) => {
    pen.beginPath();
    pen.arc(x, y, radius, from, to);
    pen.stroke();
  };
  pen.lineWidth = 11;
  for (let i = 0; i < 4; i++) arc(1500, 190, 28 + i * 27, -0.72, 0.72);
  pen.lineWidth = 5;
  arc(1470, 925, 62, 0, 7);
  arc(1548, 925, 62, 0, 7);
  pen.font = `600 58px ${FONT}`;
  pen.fillText('Debit', 130, 958);
  return texture;
};

/** A metal payment card. No bank, no name and no number on it. */
export const createCard = (finish: Finish) => {
  const { base, mark } = finishes[finish];
  const object = new Group();
  const contacts = new MeshPhysicalMaterial({ map: drawChip(), roughness: 0.3, metalness: 0.75, transparent: true });
  const chip = mesh(face(chipFace.width, chipFace.height, chipFace.radius), contacts, -1.42, 0.22, 0.0345, false);
  object.add(
    mesh(board(WIDTH, HEIGHT, 0.05, 0.16, 0.01), metal(base, 0.5, { isBrushed: true })),
    mesh(new PlaneGeometry(WIDTH, HEIGHT), print(drawPrint(mark)), 0, 0, 0.0262, false),
    mesh(board(0.64, 0.5, 0.018, 0.085, 0.006), metal('#D9C08B', 0.28), -1.42, 0.22, 0.024, false),
    chip,
  );
  return { object, chip };
};
