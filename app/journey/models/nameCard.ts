import { Group, PlaneGeometry, RepeatWrapping } from 'three';
import { logo } from '~/lib/logo';
import { EMAIL } from '~/lib/site';
import { canvasTexture } from '../kit/canvas';
import { FONT, look } from '../kit/looks';
import { metal, print } from '../kit/materials';
import { board, face, mesh } from '../kit/shapes';

const LOGO_SCALE = 5.6;

/** A band of light to slide across the metal. */
const createShine = () => {
  const { pen, texture } = canvasTexture(512, 64);
  const band = pen.createLinearGradient(0, 0, 512, 0);
  const stops: [at: number, strength: number][] = [
    [0, 0],
    [0.3, 0],
    [0.47, 0.75],
    [0.53, 0.75],
    [0.62, 0.12],
    [0.7, 0.3],
    [0.78, 0],
    [1, 0],
  ];
  for (const [at, strength] of stops) band.addColorStop(at, `rgba(255,255,255,${strength})`);
  pen.fillStyle = band;
  pen.fillRect(0, 0, 512, 64);
  texture.wrapS = RepeatWrapping;
  texture.rotation = 0.5;
  return texture;
};

/** The last thing you see: an engraved metal name card. */
export const createNameCard = () => {
  const object = new Group();
  const { pen, width, height, texture } = canvasTexture(1960, 1140);
  const shine = createShine();
  object.add(
    mesh(board(4.9, 2.85, 0.07, 0.07, 0.014), metal('#D2D5DA', 0.4, { isBrushed: true })),
    mesh(new PlaneGeometry(4.9, 2.85), print(texture), 0, 0, 0.0365, false),
    mesh(face(4.86, 2.81, 0.055), print(shine), 0, 0, 0.0358, false),
  );
  const write = (role: string, scope: string) => {
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = '#12161C';
    pen.globalAlpha = 1;
    pen.font = `600 132px ${FONT}`;
    pen.fillText('Mohamed Imran', 130, 250);
    pen.globalAlpha = 0.86;
    pen.font = `500 62px ${FONT}`;
    pen.fillText(role, 134, 350);
    pen.fillText(scope, 134, 930);
    pen.fillText(EMAIL, 134, 1012);
    pen.setTransform(LOGO_SCALE, 0, 0, LOGO_SCALE, width - 130 - logo.width * LOGO_SCALE, 150);
    pen.globalAlpha = 1;
    pen.fill(new Path2D(logo.m));
    pen.fillStyle = look.accent.day;
    pen.fill(new Path2D(logo.i));
    pen.resetTransform();
    texture.needsUpdate = true;
  };
  return { object, shine, write };
};
