import { MathUtils, type Object3D, PerspectiveCamera, Quaternion } from 'three';
import { clamp, lerp, smoothstep } from './kit/math';
import { vec } from './kit/vec';
import { LAST, lengthOf } from './plan';
import type { PageScene } from './scenes/types';

export type View = { width: number; height: number; isTall: boolean };
/** Where the visitor's pointer has pushed the camera, from -1 to 1. */
export type Sway = { x: number; y: number };

const WIDE_ASPECT = 1.65;

/** On arrival the view is centred, then it slides aside for the words. */
const roomForWords = (page: number, part: number) => (page === 0 ? 1 : smoothstep(part * lengthOf(page), 0, page === LAST ? 0.3 : 0.55));

const slideAside = (camera: PerspectiveCamera, { width, height, isTall }: View, amount: number) => {
  if (isTall) camera.setViewOffset(width, height, 0, height * 0.15 * amount, width, height);
  else camera.setViewOffset(width, height, -width * 0.17 * amount, 0, width, height);
};

/** A camera that follows a page's path, then goes through its opening. */
export const createCameraRig = () => {
  const camera = new PerspectiveCamera(36, 1, 0.25, 160);
  const position = vec(0, 0, 0);
  const target = vec(0, 0, 0);
  const middle = vec(0, 0, 0);
  const outward = vec(0, 0, 0);
  const arm = vec(0, 0, 0);
  const turn = new Quaternion();

  return {
    camera,
    resize({ width, height, isTall }: View) {
      camera.aspect = width / height;
      const wide = MathUtils.radToDeg(2 * Math.atan(Math.tan(0.314) * Math.max(1, WIDE_ASPECT / camera.aspect)));
      camera.fov = isTall ? 56 : wide;
      camera.updateProjectionMatrix();
    },
    /** Places the camera for a part of a page. Returns how far it has gone through the opening. */
    place({ follow, opening, dive }: PageScene, page: number, part: number, view: View, sway: Sway) {
      follow(Math.min(part, dive), position, target, view.isTall);
      let through = 0;
      if (opening && part > dive) {
        through = (part - dive) / (1 - dive);
        const { mesh, width, height } = opening;
        mesh.updateWorldMatrix(true, false);
        mesh.getWorldPosition(middle);
        outward.set(0, 0, 1).applyQuaternion(mesh.getWorldQuaternion(turn));
        const perUnit = Math.tan(MathUtils.degToRad(camera.fov / 2)) * 2;
        const near = Math.min(height / perUnit, width / (perUnit * camera.aspect)) * 0.9;
        const far = arm.subVectors(position, middle).length();
        const eased = through * through * (3 - 2 * through);
        // Even steps in size, not in distance, make the zoom feel smooth.
        arm
          .normalize()
          .lerp(outward, smoothstep(through, 0, 0.75))
          .normalize()
          .multiplyScalar(far * (near / far) ** eased);
        position.copy(middle).add(arm);
        target.lerp(middle, smoothstep(through, 0, 0.5));
      }
      const freedom = 1 - smoothstep(through, 0, 0.6);
      camera.position.copy(position);
      camera.position.x += sway.x * 0.55 * freedom;
      camera.position.y -= sway.y * 0.3 * freedom;
      camera.lookAt(target);
      slideAside(camera, view, roomForWords(page, part) * (1 - smoothstep(through, 0.05, 0.7)));
      return through;
    },
    /** Moves in on a project. Call it after `place`. */
    approach(device: Object3D, amount: number, view: View) {
      outward.set(0, 0, 1).applyQuaternion(device.quaternion);
      arm.copy(device.position).addScaledVector(outward, 5.2);
      camera.position.lerp(arm, amount);
      camera.lookAt(middle.copy(target).lerp(device.position, amount));
      slideAside(camera, view, 1 - amount);
    },
    /** Where an opening is on the screen, and how much of the screen the next page takes in it. */
    frameOf({ mesh, width, height }: NonNullable<PageScene['opening']>) {
      mesh.getWorldPosition(middle);
      camera.updateMatrixWorld();
      const perUnit = Math.tan(MathUtils.degToRad(camera.fov / 2)) * 2 * middle.distanceTo(camera.position);
      const size = Math.min(1, Math.max(height / perUnit, width / (perUnit * camera.aspect)) * 1.04);
      middle.project(camera);
      const pull = clamp(1 - size ** 3, 0, 1);
      return { size, x: lerp(0.5, 0.5 + middle.x / 2, pull), y: lerp(0.5, 0.5 + middle.y / 2, pull) };
    },
  };
};
export type CameraRig = ReturnType<typeof createCameraRig>;
