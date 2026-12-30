import {
  Color,
  MeshBasicMaterial,
  type MeshBasicMaterialParameters,
  MeshPhysicalMaterial,
  type MeshPhysicalMaterialParameters,
  RepeatWrapping,
  type Texture,
} from 'three';
import { canvasTexture } from './canvas';
import { onNight } from './daylight';
import { look } from './looks';
import { clamp, lerp, steadyRandom } from './math';

/** Fine grain, so metal looks blasted or brushed and never like plastic. */
const grain = (isBrushed: boolean) => {
  const size = 512;
  const { pen, texture } = canvasTexture(size, size, true);
  const image = pen.createImageData(size, size);
  const random = steadyRandom(7);
  for (let y = 0; y < size; y++) {
    let value = random();
    for (let x = 0; x < size; x++) {
      value = isBrushed ? value * 0.985 + random() * 0.015 + (random() < 0.01 ? (random() - 0.5) * 0.3 : 0) : random();
      image.data.fill(178 + clamp(value, 0, 1) * 77, (y * size + x) * 4, (y * size + x) * 4 + 3);
      image.data[(y * size + x) * 4 + 3] = 255;
    }
  }
  pen.putImageData(image, 0, 0);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.setScalar(isBrushed ? 0.5 : 1.6);
  return texture;
};

let grains: { blasted: Texture; brushed: Texture } | undefined;

type MetalOptions = MeshPhysicalMaterialParameters & { isBrushed?: boolean };

export const metal = (color: string, roughness: number, { isBrushed = false, ...more }: MetalOptions = {}) => {
  grains ??= { blasted: grain(false), brushed: grain(true) };
  return new MeshPhysicalMaterial({ color, metalness: 1, roughness, roughnessMap: isBrushed ? grains.brushed : grains.blasted, ...more });
};

export const blackGlass = () => new MeshPhysicalMaterial({ color: '#050608', roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03 });
export const plastic = (color: string, roughness = 0.55) => new MeshPhysicalMaterial({ color, roughness });

/** Pulls a thin layer towards the camera, so it never flickers against the surface behind it. */
export const onTop = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -40 };

/** A lit screen showing a picture as it is. */
export const screenOf = (map: Texture) => {
  const material = new MeshBasicMaterial({ map, fog: false, toneMapped: false, ...onTop });
  onNight((night) => material.color.setScalar(lerp(1, 0.88, night)));
  return material;
};

/** Print on a surface, see-through where nothing was drawn. */
export const print = (map: Texture, more: MeshBasicMaterialParameters = {}) =>
  new MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, ...more });

/** The accent colour, as a thin light. */
export const accent = (more: MeshBasicMaterialParameters = {}) => {
  const material = new MeshBasicMaterial({ fog: false, ...more });
  const day = new Color(look.accent.day);
  const night = new Color(look.accent.night);
  onNight((amount) => material.color.lerpColors(day, night, amount));
  return material;
};
