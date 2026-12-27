import * as THREE from 'three';

export type Artwork = { g: CanvasRenderingContext2D; w: number; h: number; texture: THREE.CanvasTexture };

export const createArtwork = (w: number, h: number): Artwork => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2D canvas is not available');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { g, w, h, texture };
};

export const titleFont = (size: number) => `600 ${size}px "Outfit Variable", sans-serif`;
export const bodyFont = (size: number, weight = 500) => `${weight} ${size}px "Nunito Sans Variable", sans-serif`;

export const loadFonts = () =>
  Promise.all([document.fonts.load(titleFont(60)), document.fonts.load(bodyFont(30, 600)), document.fonts.load(bodyFont(30, 700))]).catch(() => {
    // The pictures fall back to the system font.
  });

type Radius = number | number[];

export const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: Radius, color: string) => {
  g.beginPath();
  g.roundRect(x, y, w, h, radius);
  g.fillStyle = color;
  g.fill();
};

export const disc = (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
};

export const write = (
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = 'left',
) => {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = align;
  g.fillText(text, x, y);
};
