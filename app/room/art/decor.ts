import type * as THREE from 'three';
import { bodyFont, box, createArtwork, disc, titleFont, write } from './canvas';

export const jersey = () => {
  const { g, texture } = createArtwork(512, 560);
  const collar = () => {
    g.moveTo(170, 24);
    g.quadraticCurveTo(256, 82, 342, 24);
  };
  g.beginPath();
  collar();
  const outline = [
    [420, 52],
    [504, 190],
    [420, 236],
    [396, 200],
    [400, 540],
    [112, 540],
    [116, 200],
    [92, 236],
    [8, 190],
    [92, 52],
  ] as const;
  for (const [x, y] of outline) g.lineTo(x, y);
  g.closePath();
  g.save();
  g.clip();
  g.fillStyle = '#2F6BE8';
  g.fillRect(0, 0, 512, 560);
  g.fillStyle = '#4A82F2';
  for (let i = 0; i < 5; i++) g.fillRect(120 + i * 60, 0, 28, 560);
  g.fillStyle = '#FFC933';
  g.fillRect(0, 512, 512, 14);
  g.restore();
  g.lineWidth = 14;
  g.strokeStyle = '#FFC933';
  g.beginPath();
  collar();
  g.stroke();
  write(g, 'IMRAN', 256, 190, bodyFont(62, 700), '#FFFFFF', 'center');

  const point = (i: number, r: number): [number, number] => {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return [256 + r * Math.cos(angle), 330 + r * Math.sin(angle)];
  };
  disc(g, 256, 330, 74, 'rgba(255,251,248,.95)');
  g.strokeStyle = '#2F6BE8';
  g.lineWidth = 8;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(...point(i, 26));
    g.lineTo(...point(i, 72));
    g.stroke();
  }
  g.beginPath();
  for (let i = 0; i < 5; i++) g.lineTo(...point(i, 30));
  g.closePath();
  g.fillStyle = '#2F6BE8';
  g.fill();
  return texture;
};

const pitchPoster = () => {
  const { g, texture } = createArtwork(384, 516);
  g.fillStyle = '#4DB36B';
  g.fillRect(0, 0, 384, 516);
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = 7;
  g.strokeRect(44, 48, 296, 420);
  g.beginPath();
  g.moveTo(44, 258);
  g.lineTo(340, 258);
  g.stroke();
  g.beginPath();
  g.arc(192, 258, 58, 0, Math.PI * 2);
  g.stroke();
  g.strokeRect(118, 48, 148, 70);
  g.strokeRect(118, 398, 148, 70);
  disc(g, 192, 258, 13, '#FFC933');
  return texture;
};

const routePoster = () => {
  const { g, texture } = createArtwork(384, 516);
  g.fillStyle = '#FFFFFF';
  g.fillRect(0, 0, 384, 516);
  g.strokeStyle = '#E0CFC6';
  g.lineWidth = 12;
  for (let i = 0; i < 6; i++) {
    g.beginPath();
    g.moveTo(0, 60 + i * 90);
    g.lineTo(384, 20 + i * 100);
    g.stroke();
    g.beginPath();
    g.moveTo(40 + i * 74, 0);
    g.lineTo(10 + i * 80, 516);
    g.stroke();
  }
  g.strokeStyle = '#FF7352';
  g.lineWidth = 13;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(90, 420);
  g.bezierCurveTo(60, 260, 130, 90, 220, 110);
  g.bezierCurveTo(330, 130, 320, 300, 240, 310);
  g.bezierCurveTo(180, 320, 190, 420, 290, 420);
  g.stroke();
  disc(g, 90, 420, 18, '#2F6BE8');
  disc(g, 290, 420, 18, '#FFC933');
  return texture;
};

export const posters = () => [pitchPoster(), routePoster()] as const;

export const caseCover = (name: string, color: string) => {
  const { g, texture } = createArtwork(200, 280);
  g.fillStyle = color;
  g.fillRect(0, 0, 200, 280);
  disc(g, 150, 80, 110, 'rgba(255,255,255,.18)');
  write(g, name.charAt(0), 100, 172, titleFont(92), '#fff', 'center');
  return texture;
};

/** A skill as a small lit panel floating in the air. */
export const skillPanel = (name: string) => {
  const font = bodyFont(58, 700);
  const ruler = createArtwork(8, 8);
  ruler.g.font = font;
  const width = Math.ceil(ruler.g.measureText(name).width) + 84;
  const { g, texture } = createArtwork(width, 116);
  box(g, 4, 4, width - 8, 108, 26, '#13264F');
  g.lineWidth = 5;
  g.strokeStyle = '#FFD24D';
  g.stroke();
  g.textBaseline = 'middle';
  write(g, name, width / 2, 61, font, '#FFF6EC', 'center');
  return { texture, aspect: width / 116 };
};

/** A soft round spot, used for shadows and for the lamp's glow. */
export const softSpot = (size: number, inner: string, outer: string) => {
  const { g, texture } = createArtwork(size, size);
  const gradient = g.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  return texture;
};

/** The blurred rectangle of LED light behind a screen. */
export const ledGlow = () => {
  const { g, texture } = createArtwork(256, 160);
  g.filter = 'blur(17px)';
  g.fillStyle = '#fff';
  g.fillRect(44, 32, 168, 96);
  return texture;
};

type Point = [number, number, number];

/** A classic 32-panel ball: each pixel belongs to its nearest panel centre. */
export const football = (): THREE.CanvasTexture => {
  const golden = (1 + Math.sqrt(5)) / 2;
  const signs = [-1, 1];
  const pentagons: Point[] = [];
  const hexagons: Point[] = [];
  for (const a of signs) {
    for (const b of [-golden, golden]) pentagons.push([0, a, b], [a, b, 0], [b, 0, a]);
    for (const b of signs) {
      for (const c of signs) hexagons.push([a, b, c]);
      hexagons.push([0, a / golden, b * golden], [a / golden, b * golden, 0], [a * golden, 0, b / golden]);
    }
  }
  const centres = [...pentagons, ...hexagons].map(([x, y, z]) => {
    const length = Math.hypot(x, y, z);
    return [x / length, y / length, z / length] as const;
  });

  const { g, w, h, texture } = createArtwork(512, 256);
  const image = g.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const down = (y / h) * Math.PI;
      const round = (x / w) * Math.PI * 2;
      const dx = -Math.cos(round) * Math.sin(down);
      const dy = Math.cos(down);
      const dz = Math.sin(round) * Math.sin(down);
      let best = -2;
      let second = -2;
      let panel = 0;
      centres.forEach(([cx, cy, cz], i) => {
        // Pentagons are a little smaller than hexagons.
        const nearness = cx * dx + cy * dy + cz * dz - (i < pentagons.length ? 0.028 : 0);
        if (nearness > best) {
          second = best;
          best = nearness;
          panel = i;
        } else if (nearness > second) second = nearness;
      });
      const isSeam = best - second < 0.012;
      const color = isSeam ? [120, 128, 150] : panel < pentagons.length ? [42, 58, 102] : [250, 246, 242];
      image.data.set([...color, 255], (y * w + x) * 4);
    }
  }
  g.putImageData(image, 0, 0);
  return texture;
};
