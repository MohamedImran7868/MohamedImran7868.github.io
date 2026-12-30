import type { BufferGeometry, Mesh, Object3D, Scene, ShaderMaterial, Texture, Vector2, Vector3 } from 'three';
import type { Page, Words } from '~/content/types';

export type SceneWords = Words['scene'];

export type OpeningMaterial = ShaderMaterial & {
  uniforms: { map: { value: Texture | null }; size: { value: number }; mid: { value: Vector2 }; view: { value: Vector2 } };
};

/** The face of an object that shows the next page, until the camera has gone through it. */
export type Opening = { mesh: Mesh<BufferGeometry, OpeningMaterial>; width: number; height: number };

export type Moment = {
  /** How far into the page the visitor is, from 0 to 1. */
  part: number;
  /** Seconds, or always 0 for visitors who asked for less motion. */
  time: number;
  dt: number;
  camera: Vector3;
  hovered: number | null;
  isTall: boolean;
};

export type PageScene = {
  scene: Scene;
  opening?: Opening;
  /** The object that leads to the next page when it is clicked. */
  way: Object3D;
  /** The part of the page at which the camera starts to go through the opening. */
  dive: number;
  /** Puts the camera position and the point it looks at into the two vectors. */
  follow: (part: number, position: Vector3, target: Vector3, isTall: boolean) => void;
  update: (moment: Moment) => void;
  setWords?: (words: SceneWords) => void;
  /** Nothing on this page moves by itself, so it is only drawn again after a change. */
  isStill?: boolean;
  /** Projects that can be opened. */
  projects?: Object3D[];
  /** The globe, which sends its payments again when clicked. */
  globe?: { object: Object3D; send: () => void };
};

/** `shots` has the first picture of each project. */
export type SceneOptions = { shots: Texture[]; words: SceneWords };
export type { Page };
