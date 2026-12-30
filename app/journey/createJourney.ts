import { HalfFloatType, Raycaster, type Texture, Vector2, VSMShadowMap, WebGLRenderer, WebGLRenderTarget } from 'three';
import { pictures } from '~/content/pictures';
import { projects } from '~/content/projects';
import { type Page, pages } from '~/content/types';
import { createCameraRig, type View } from './cameraRig';
import { canvasTexture } from './kit/canvas';
import { applyNight, daylight, forgetNight } from './kit/daylight';
import { FONT } from './kit/looks';
import { clamp, damp, lerp } from './kit/math';
import { phoneScreen } from './models/phone';
import { findPassages } from './passages';
import { LAST, pageAt, TOTAL } from './plan';
import { createApproach } from './scenes/approach';
import { createContact } from './scenes/contact';
import { createHello } from './scenes/hello';
import { createProjects } from './scenes/projects';
import { studioLight } from './scenes/setting';
import type { SceneOptions, SceneWords } from './scenes/types';
import { createWork } from './scenes/work';
import { createSharpness } from './sharpness';
import { warmUp } from './warmUp';
import { readPoint, scrollToPoint, travel } from './travel';

export type Hit = { kind: 'project'; index: number } | { kind: 'globe' } | { kind: 'next'; page: number } | { kind: 'card' };
type JourneyOptions = { words: SceneWords; isNight: boolean; isCalm: boolean; onPage: (page: Page) => void };

/** The same rule as the phone layout in the styles. */
const isTallScreen = () => window.innerWidth <= 820 || window.innerWidth <= window.innerHeight;

/** How long the graphics card may take for one frame, in milliseconds. Leaves room for the page itself at 60 frames a second. */
const FRAME_BUDGET = 11;
/** Frames drawn after the last change, so that small movements can settle. */
const FRAMES_TO_SETTLE = 60;

/** The project pictures, cut from the top to the shape of the screen that shows them. */
const loadShots = () =>
  Promise.all(
    projects.map(async ({ slug, isMobile }): Promise<Texture> => {
      const image = new Image();
      image.src = pictures[slug][0];
      await image.decode();
      const ratio = isMobile ? phoneScreen.width / phoneScreen.height : 1.6;
      // Phones have small screens and little memory.
      const width = Math.min(image.width, isTallScreen() ? 1440 : 2560);
      const { pen, height, texture } = canvasTexture(width, Math.round(width / ratio));
      const scale = Math.max(width / image.width, height / image.height);
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(image, (width - image.width * scale) / 2, 0, image.width * scale, image.height * scale);
      return texture;
    }),
  );

const createScenes = (options: SceneOptions) => [
  createHello(),
  createProjects(options),
  createWork(options),
  createApproach(options),
  createContact(options),
];

/** Draws the journey on a canvas and follows the scroll position. It knows nothing about React. */
export const createJourney = async (canvas: HTMLCanvasElement, options: JourneyOptions) => {
  const [shots] = await Promise.all([loadShots(), document.fonts.load(`600 400px ${FONT}`)]);
  forgetNight();
  let { isNight, isCalm } = options;
  daylight.night = Number(isNight);

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  const environment = studioLight(renderer);
  const scenes = createScenes({ shots, words: options.words });
  for (const { scene } of scenes) scene.environment = environment;

  const rig = createCameraRig();
  /** Films the next page, which is then shown inside the opening of the current one. */
  const nextRig = createCameraRig();
  const openingView = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
  const nextView = openingView();
  /** Half the size, for as long as the opening takes up less than half of the screen. */
  const smallNextView = openingView();
  const sharpness = createSharpness();
  const view: View = { width: 1, height: 1, isTall: false };
  const pointer = { x: 0, y: 0 };
  const sway = { x: 0, y: 0 };
  const ray = new Raycaster();

  let passages = findPassages();
  let bar = document.getElementById('bar');
  let point = readPoint();
  let hovered: number | null = null;
  /** How far the camera has moved in on a project, from 0 to 1. */
  let closeUp = 0;
  let last = 0;
  let request = 0;
  let shownPage: Page | undefined;
  /** What the last picture and the last opening were drawn from. */
  let drawnFrom = '';
  let openingFrom = '';
  let framesLeft = FRAMES_TO_SETTLE;

  const resize = () => {
    view.width = window.innerWidth;
    view.height = canvas.clientHeight || window.innerHeight;
    view.isTall = isTallScreen();
    const ratio = sharpness.ratioFor(view);
    renderer.setPixelRatio(ratio);
    renderer.setSize(view.width, view.height, false);
    nextView.setSize(Math.round(view.width * ratio), Math.round(view.height * ratio));
    smallNextView.setSize(Math.round(nextView.width / 2), Math.round(nextView.height / 2));
    drawnFrom = openingFrom = '';
    rig.resize(view);
    nextRig.resize(view);
  };

  const ride = (dt: number) => {
    const { glide } = travel;
    if (!glide) return;
    glide.done = Math.min(1, glide.done + dt / glide.seconds);
    const eased = glide.done < 0.5 ? 2 * glide.done ** 2 : 1 - 2 * (1 - glide.done) ** 2;
    scrollToPoint(lerp(glide.from, glide.to, eased));
    if (glide.done === 1) travel.glide = null;
  };

  const draw = (now: number) => {
    const seconds = (now - last) / 1000;
    const dt = clamp(seconds, 0, 0.05);
    const time = isCalm ? 0 : now / 1000;
    last = now;

    ride(dt);
    const goal = readPoint();
    if (sharpness.judge(seconds, Math.abs(goal - point) > 0.004)) resize();
    point = isCalm || travel.cut ? goal : damp(point, goal, 7, dt);
    travel.cut = false;
    sway.x = isCalm ? 0 : damp(sway.x, pointer.x, 4, dt);
    sway.y = isCalm ? 0 : damp(sway.y, pointer.y, 4, dt);
    daylight.night = isCalm ? Number(isNight) : damp(daylight.night, Number(isNight), 5, dt);
    applyNight();

    const { page, part } = pageAt(point);
    const current = scenes[page];
    if (!current) return;
    const look = [sway.x.toFixed(3), sway.y.toFixed(3), daylight.night.toFixed(3)].join();
    const from = [look, point.toFixed(4), hovered, travel.project.index, travel.project.isOpen].join();
    framesLeft = from === drawnFrom ? framesLeft - 1 : FRAMES_TO_SETTLE;
    drawnFrom = from;
    if (current.isStill && framesLeft < 0) return;

    const { camera } = rig;
    let through = rig.place(current, page, part, view, sway);
    current.update({ part, time, dt, camera: camera.position, hovered, isTall: view.isTall });
    // Once more, because the object may have moved.
    if (through) through = rig.place(current, page, part, view, sway);

    const { index, isOpen } = travel.project;
    closeUp = isCalm ? Number(isOpen) : damp(closeUp, Number(isOpen), 6, dt);
    const device = current.projects?.[index];
    if (device && closeUp > 0.002) rig.approach(device, closeUp, view);

    const next = scenes[page + 1];
    if (next && current.opening?.mesh.visible && (page === 0 || part > current.dive - 0.4)) {
      nextRig.place(next, page + 1, 0, view, sway);
      next.update({ part: 0, time, dt, camera: nextRig.camera.position, hovered: null, isTall: view.isTall });
      const { size, x, y } = rig.frameOf(current.opening);
      const { uniforms } = current.opening.mesh.material;
      const target = size > 0.5 ? nextView : smallNextView;
      uniforms.map.value = target.texture;
      uniforms.size.value = size;
      uniforms.mid.value.set(x, y);
      uniforms.view.value.set(nextView.width, nextView.height);
      const nextFrom = [look, page, target.width].join();
      if (!next.isStill || nextFrom !== openingFrom) {
        renderer.setRenderTarget(target);
        renderer.render(next.scene, nextRig.camera);
        renderer.setRenderTarget(null);
        openingFrom = nextFrom;
      }
    }
    renderer.render(current.scene, camera);

    passages.show(page, part, { isHidden: isOpen || closeUp > 0.3, isStill: isCalm });
    if (bar) bar.style.transform = `scaleX(${point / TOTAL})`;
    const name = pages[through > 0.6 ? page + 1 : page];
    if (name && name !== shownPage) options.onPage(name);
    shownPage = name;
  };

  const loop = (now: number) => {
    request = requestAnimationFrame(loop);
    draw(now);
  };

  /** Finds a sharpness that this graphics card can keep up with, before the visitor sees the scene. */
  const tune = () => {
    const gl = renderer.getContext();
    const pixel = new Uint8Array(4);
    const timeFrames = (count: number) => {
      const start = performance.now();
      for (let i = 0; i < count; i++) {
        openingFrom = '';
        draw(performance.now());
        // Waits until the graphics card is done.
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      }
      return (performance.now() - start) / count;
    };
    timeFrames(2);
    while (timeFrames(4) > FRAME_BUDGET && !sharpness.isSoftest()) {
      sharpness.soften();
      resize();
    }
  };

  const cancelGlide = () => {
    travel.glide = null;
  };
  const takeOver = ['wheel', 'touchstart', 'keydown'] as const;
  window.addEventListener('resize', resize);
  for (const type of takeOver) window.addEventListener(type, cancelGlide, { passive: true });
  resize();
  applyNight();
  await warmUp(renderer, scenes, rig.camera, smallNextView);
  tune();

  return {
    /** Starts or stops drawing. Starting looks up the words again, as the page may have changed. */
    setDrawing(isDrawing: boolean) {
      cancelAnimationFrame(request);
      if (!isDrawing) return;
      passages = findPassages();
      bar = document.getElementById('bar');
      last = performance.now();
      shownPage = undefined;
      drawnFrom = '';
      request = requestAnimationFrame(loop);
    },
    setNight(next: boolean) {
      isNight = next;
    },
    setCalm(next: boolean) {
      isCalm = next;
    },
    setWords: (words: SceneWords) => scenes.forEach((scene) => scene.setWords?.(words)),
    point({ clientX, clientY }: { clientX: number; clientY: number }) {
      pointer.x = (clientX / view.width) * 2 - 1;
      pointer.y = (clientY / view.height) * 2 - 1;
    },
    /** What is under a point of the screen, if it can be used. */
    hitAt({ clientX, clientY }: { clientX: number; clientY: number }): Hit | null {
      if (travel.project.isOpen) return null;
      const { page } = pageAt(point);
      const current = scenes[page];
      if (!current) return null;
      ray.setFromCamera(new Vector2((clientX / view.width) * 2 - 1, 1 - (clientY / view.height) * 2), rig.camera);
      const index =
        current.projects?.findIndex((device) => device.visible && (ray.intersectObject(device)[0]?.distance ?? Infinity) < 19) ?? -1;
      if (index >= 0) return { kind: 'project', index };
      if (current.globe && ray.intersectObject(current.globe.object).length) return { kind: 'globe' };
      if (!ray.intersectObject(current.way).length) return null;
      return page === LAST ? { kind: 'card' } : { kind: 'next', page: page + 1 };
    },
    setHovered(hit: Hit | null) {
      hovered = hit?.kind === 'project' ? hit.index : null;
    },
    sendPayments: () => scenes.forEach(({ globe }) => globe?.send()),
    stop() {
      cancelAnimationFrame(request);
      window.removeEventListener('resize', resize);
      for (const type of takeOver) window.removeEventListener(type, cancelGlide);
      nextView.dispose();
      smallNextView.dispose();
      renderer.dispose();
    },
  };
};
export type Journey = Awaited<ReturnType<typeof createJourney>>;
