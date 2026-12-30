import {
  BackSide,
  type BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Fog,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SphereGeometry,
  Vector2,
  type Vector3,
  type WebGLRenderer,
} from 'three';
import { canvasTexture } from '../kit/canvas';
import { daylight, onNight } from '../kit/daylight';
import { FONT, look } from '../kit/looks';
import { onTop } from '../kit/materials';
import { clamp, lerp } from '../kit/math';
import type { Opening, OpeningMaterial, Page, PageScene } from './types';

/** A photo studio: dark room, long strip lights, one big soft box overhead. It gives metal its clean highlights. */
export const studioLight = (renderer: WebGLRenderer) => {
  const studio = new Scene();
  const walls = new ShaderMaterial({
    side: BackSide,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:
      'varying vec3 p; void main(){ float y = normalize(p).y; gl_FragColor = vec4(mix(vec3(.10,.11,.13), vec3(.62,.65,.70), smoothstep(-.55, .75, y)), 1.); }',
  });
  studio.add(new Mesh(new SphereGeometry(30, 48, 24), walls));
  const lamps: { at: [number, number, number]; size: [number, number]; power: number }[] = [
    { at: [0, 15, 2], size: [15, 8], power: 5.5 },
    { at: [-15, 4, 4], size: [2.2, 17], power: 9 },
    { at: [-15, 4, -3], size: [0.8, 17], power: 5 },
    { at: [15, 5, 3], size: [3.4, 15], power: 5 },
    { at: [4, 4, 16], size: [7, 9], power: 1.7 },
    { at: [0, 9, -15], size: [20, 2], power: 5 },
  ];
  for (const { at, size, power } of lamps) {
    const lamp = new Mesh(new PlaneGeometry(...size), new MeshBasicMaterial({ color: new Color(power, power, power), side: DoubleSide }));
    lamp.position.set(...at);
    lamp.lookAt(0, 0, 0);
    studio.add(lamp);
  }
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(studio, 0.008);
  generator.dispose();
  return texture;
};

/** An empty page: its backdrop, its fog and its lights, by day and by night. */
export const createSetting = (page: Page, { hasShadows = false } = {}) => {
  const scene = new Scene();
  const { day, night, isDeep } = look.pages[page];
  const [dayMiddle, dayEdge] = [new Color(day[0]), new Color(day[1])];
  const [nightMiddle, nightEdge] = [new Color(night[0]), new Color(night[1])];

  // Soft light behind the object, and a little grain so the shades stay smooth.
  const uniforms = { mid: { value: new Color() }, edge: { value: new Color() }, at: { value: new Vector2(0.62, 0.56) } };
  const backdrop = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `uniform vec3 mid, edge; uniform vec2 at; varying vec2 p;
        float random(vec2 q){ return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          float d = smoothstep(0., 1., length((p - at) * vec2(1.05, .95)) * 1.18);
          gl_FragColor = vec4(mix(mid, edge, d), 1.);
          #include <colorspace_fragment>
          gl_FragColor.rgb += (random(gl_FragCoord.xy) - .5) / 160.;
        }`,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -100;
  scene.add(backdrop);

  const fog = new Fog('#fff', 26, 70);
  scene.fog = fog;
  const sky = new HemisphereLight('#ffffff', '#8E99A8', 0.5);
  const sun = new DirectionalLight('#ffffff', 2);
  sun.position.set(-6, 12, 8);
  scene.add(sky, sun, sun.target);
  if (hasShadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    // Each page asks for new shadows when something has moved.
    sun.shadow.autoUpdate = false;
    sun.shadow.needsUpdate = true;
    sun.shadow.radius = 3.5;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -9, far: 45 });
  }

  onNight((amount) => {
    uniforms.mid.value.lerpColors(dayMiddle, nightMiddle, amount);
    uniforms.edge.value.lerpColors(dayEdge, nightEdge, amount);
    fog.color.copy(uniforms.mid.value).lerp(uniforms.edge.value, 0.55);
    sky.intensity = lerp(isDeep ? 0.3 : 0.6, 0.22, amount);
    sun.intensity = lerp(isDeep ? 1.7 : 1.9, 1.2, amount);
    scene.environmentIntensity = lerp(isDeep ? 0.95 : 1.05, 0.8, amount);
  });
  return { scene, sun, isDeep };
};

/** A floor you only see through the shadows on it. */
export const createFloor = (y: number, opacity: number) => {
  const floor = new Mesh(new PlaneGeometry(260, 80), new ShadowMaterial({ color: '#05080F', opacity, fog: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = y;
  floor.receiveShadow = true;
  return floor;
};

type BigWordOptions = { height: number; isDeep: boolean; strength?: number };

/** Large, quiet type behind an object. `show` fades it from 0 to 1. */
export const createBigWord = (text: string, { height, isDeep, strength = 1 }: BigWordOptions) => {
  const LINE = 500;
  const font = `600 400px ${FONT}`;
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false });
  const object = new Mesh(new PlaneGeometry(1, 1), material);
  const ink = new Color(look.ink);
  const paper = new Color(look.paper);
  const word = {
    object,
    show: 1,
    write(next: string) {
      const probe = canvasTexture(8, 8);
      probe.pen.font = font;
      const width = Math.ceil(probe.pen.measureText(next).width) + 30;
      const { pen, texture } = canvasTexture(width, LINE);
      pen.font = font;
      pen.fillStyle = '#fff';
      pen.fillText(next, 12, 380);
      material.map?.dispose();
      material.map = texture;
      material.needsUpdate = true;
      object.geometry.dispose();
      object.geometry = new PlaneGeometry((height * width) / LINE, height);
    },
  };
  object.onBeforeRender = (renderer) => {
    const light = isDeep ? 1 : daylight.night;
    material.color.copy(light > 0.5 ? paper : ink);
    // Inside an opening the colours are mixed before they are corrected for the screen, which makes light type stronger and dark type weaker.
    const isInOpening = renderer.getRenderTarget() !== null;
    const correction = isInOpening ? (light > 0.5 ? 0.3 : 2) : 1;
    material.opacity = word.show * strength * lerp(0.085, 0.1, light) * correction;
  };
  word.write(text);
  return word;
};

/** Shows a drawing of the next page, placed by the camera, on whatever shape it is given. */
const createOpeningMaterial = (): OpeningMaterial => {
  const uniforms: OpeningMaterial['uniforms'] = {
    map: { value: null },
    mid: { value: new Vector2(0.5, 0.5) },
    size: { value: 1 },
    view: { value: new Vector2(1, 1) },
  };
  const material = new ShaderMaterial({
    ...onTop,
    uniforms,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec2 mid, view; uniform float size;
      void main(){
        gl_FragColor = vec4(texture2D(map, .5 + (gl_FragCoord.xy / view - mid) / size).rgb, 1.);
        #include <colorspace_fragment>
      }`,
  });
  return Object.assign(material, { uniforms });
};

type OpeningOptions = { geometry: BufferGeometry; width: number; height: number; at: [x: number, y: number, z: number] };

export const createOpening = (parent: Object3D, { geometry, width, height, at }: OpeningOptions): Opening => {
  const mesh = new Mesh(geometry, createOpeningMaterial());
  mesh.position.set(...at);
  parent.add(mesh);
  return { mesh, width, height };
};

type Key = { at: number; camera: Vector3; target: Vector3 };

const followKeys = (keys: Key[]) => (part: number, position: Vector3, target: Vector3) => {
  let i = 0;
  while (i < keys.length - 2 && part > (keys[i + 1]?.at ?? 1)) i += 1;
  const from = keys[i];
  const to = keys[i + 1];
  if (!from || !to) return;
  const u = clamp((part - from.at) / (to.at - from.at), 0, 1);
  const eased = u * u * (3 - 2 * u);
  position.lerpVectors(from.camera, to.camera, eased);
  target.lerpVectors(from.target, to.target, eased);
};

/** A camera path through a few places, one for wide screens and one for tall ones. */
export const createPath = (keysFor: (isTall: boolean) => Key[]): PageScene['follow'] => {
  const wide = followKeys(keysFor(false));
  const tall = followKeys(keysFor(true));
  return (part, position, target, isTall) => (isTall ? tall : wide)(part, position, target);
};
