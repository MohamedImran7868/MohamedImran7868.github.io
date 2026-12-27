import { pictures } from '~/content/pictures';
import { type Project, type ProjectSlug, projects } from '~/content/projects';
import { type Artwork, bodyFont, box, disc, titleFont, write } from './canvas';

const shots = new Map<ProjectSlug, HTMLImageElement>();

export const loadShots = () =>
  Promise.all(
    projects.map(async ({ slug }) => {
      const url = pictures[slug];
      if (!url) return;
      const image = new Image();
      image.src = url;
      await image.decode().catch(() => {
        // The TV shows the project name on its colour instead.
      });
      if (image.naturalWidth) shots.set(slug, image);
    }),
  );

const TV_WIDTH = 960;
const TV_HEIGHT = 544;

const drawLedgerPhone = (g: CanvasRenderingContext2D) => {
  box(g, 610, 70, 250, 440, 30, '#FBFAF6');
  box(g, 610, 70, 250, 190, [30, 30, 0, 0], '#1E3524');
  write(g, 'RM 512.40', 735, 190, titleFont(44), '#fff', 'center');
  [70, 120, 46, 96, 140].forEach((height, i) => box(g, 638 + i * 42, 450 - height, 26, height, 6, i === 4 ? '#33573D' : '#9BC3A5'));
};

const drawUprightShot = (g: CanvasRenderingContext2D, shot: HTMLImageElement) => {
  g.save();
  g.translate(610, 24);
  g.beginPath();
  g.roundRect(0, 0, 236, 496, 30);
  g.clip();
  g.drawImage(shot, 0, 0, 236, 496);
  g.restore();
};

const drawName = (g: CanvasRenderingContext2D, name: string, note: string) => {
  let size = 82;
  g.font = titleFont(size);
  const lines = name.length > 12 && name.includes(' ') ? name.split(' ') : [name];
  while (Math.max(...lines.map((line) => g.measureText(line).width)) > 440) {
    size -= 4;
    g.font = titleFont(size);
  }
  lines.forEach((line, i) => write(g, line, 56, 270 + (i - (lines.length - 1) / 2) * size, titleFont(size), '#fff'));

  let noteSize = 27;
  g.font = bodyFont(noteSize);
  while (g.measureText(note).width > 490) {
    noteSize -= 1;
    g.font = bodyFont(noteSize);
  }
  write(g, note, 60, 330 + ((lines.length - 1) * size) / 2, bodyFont(noteSize), '#fff');
};

/** The project on the TV: its real screenshot, or its name on its own colour. */
export const drawTv = ({ g, w, h, texture }: Artwork, project: Project, note: string) => {
  const shot = shots.get(project.slug);
  g.save();
  g.scale(w / TV_WIDTH, h / TV_HEIGHT);
  if (shot && !project.upright) {
    g.drawImage(shot, 0, 0, shot.width, (shot.width * TV_HEIGHT) / TV_WIDTH, 0, 0, TV_WIDTH, TV_HEIGHT);
  } else {
    g.fillStyle = project.color;
    g.fillRect(0, 0, TV_WIDTH, TV_HEIGHT);
    disc(g, 720, 270, 330, 'rgba(255,255,255,.12)');
    if (shot) drawUprightShot(g, shot);
    else if (project.slug === 'pocketledger') drawLedgerPhone(g);
    drawName(g, project.name, note);
  }
  g.restore();
  texture.needsUpdate = true;
};

// Made-up code. Nothing from the real product is shown.
const code: [keyword: string, rest: string][] = [
  ['const', ' pay = async (to, amount) => {'],
  ['  if', ' (amount > limit) throw overLimit()'],
  ['  const', ' ok = await verify(user)'],
  ['  if', ' (!ok) return askAgain()'],
  ['  const', ' receipt = await send(to, amount)'],
  ['  return', ' receipt'],
  ['', '}'],
  ['', ''],
  ['pay', "('kopitiam', 8.50)"],
];

export const CODE_LENGTH = code.reduce((sum, [keyword, rest]) => sum + keyword.length + rest.length, 0);

const drawReceipt = ({ g, w, h }: Artwork, opacity: number, label: string) => {
  g.globalAlpha = opacity;
  box(g, w / 2 - 200, h / 2 - 80, 400, 160, 28, '#FFFFFF');
  disc(g, w / 2 - 130, h / 2, 36, '#3E7C5B');
  g.strokeStyle = '#fff';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(w / 2 - 146, h / 2);
  g.lineTo(w / 2 - 133, h / 2 + 13);
  g.lineTo(w / 2 - 112, h / 2 - 13);
  g.stroke();
  write(g, 'RM 8.50', w / 2 - 74, h / 2 - 4, titleFont(42), '#13264F');
  write(g, label, w / 2 - 74, h / 2 + 34, bodyFont(25), '#4A5E88');
  g.globalAlpha = 1;
};

export const drawMonitor = (art: Artwork, typed: number, paidLeft: number, paidLabel: string) => {
  const { g, w, h, texture } = art;
  g.fillStyle = '#122658';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1C3672';
  g.fillRect(0, 0, w, 44);
  ['#FF7352', '#FFC933', '#4DB36B'].forEach((color, i) => disc(g, 28 + i * 28, 22, 8, color));

  let left = typed;
  g.font = '500 25px ui-monospace, Consolas, monospace';
  g.textAlign = 'left';
  for (const [i, [keyword, rest]] of code.entries()) {
    if (left <= 0) break;
    const y = 88 + i * 38;
    const shownKeyword = keyword.slice(0, left);
    const shownRest = rest.slice(0, Math.max(0, left - keyword.length));
    const x = 32 + g.measureText(shownKeyword).width;
    g.fillStyle = '#FFD24D';
    g.fillText(shownKeyword, 32, y);
    g.fillStyle = '#E6EEFF';
    g.fillText(shownRest, x, y);
    left -= keyword.length + rest.length;
    if (left <= 0) {
      g.fillStyle = '#FFD24D';
      g.fillRect(x + g.measureText(shownRest).width + 4, y - 22, 12, 28);
    }
  }
  if (paidLeft > 0) drawReceipt(art, Math.min(1, paidLeft * 3), paidLabel);
  texture.needsUpdate = true;
};

export const drawPhone = ({ g, w, h, texture }: Artwork, label: string) => {
  g.fillStyle = '#2F6BE8';
  g.fillRect(0, 0, w, h);
  disc(g, w * 0.8, h * 0.2, 90, '#9DB7DC');
  write(g, '20:27', w / 2, 120, titleFont(64), '#fff', 'center');
  box(g, 18, 190, w - 36, 96, 24, '#FFFFFF');
  disc(g, 62, 238, 24, '#FFC933');
  write(g, label, 98, 247, bodyFont(24, 600), '#13264F');
  texture.needsUpdate = true;
};

/** A console tray: which layer it is, and the tools in it. */
export const drawTray = ({ g, w, h, texture }: Artwork, color: string, tools: string) => {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  g.textBaseline = 'middle';
  let size = 62;
  g.font = bodyFont(size, 700);
  while (g.measureText(tools).width > w - 60) {
    size -= 2;
    g.font = bodyFont(size, 700);
  }
  write(g, tools, w / 2, h / 2 + 3, bodyFont(size, 700), '#fff', 'center');
  texture.needsUpdate = true;
};
