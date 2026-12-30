import type { Object3D, PerspectiveCamera, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { PageScene } from './scenes/types';

/** Lets the page answer in between, also in a tab that is in the background. */
const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Draws every object of every page once, before the visitor can see it. The graphics card prepares its programs,
 * pictures and shapes on the first draw, which would otherwise make each page stutter on the first visit.
 */
export const warmUp = async (renderer: WebGLRenderer, scenes: PageScene[], camera: PerspectiveCamera, opening: WebGLRenderTarget) => {
  for (const { scene } of scenes) {
    const changed: { object: Object3D; visible: boolean; frustumCulled: boolean }[] = [];
    scene.traverse((object) => {
      changed.push({ object, visible: object.visible, frustumCulled: object.frustumCulled });
      object.visible = true;
      object.frustumCulled = false;
    });
    // The canvas and the openings need their own versions of each program.
    for (const target of [null, opening]) {
      renderer.setRenderTarget(target);
      await renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      await breathe();
    }
    for (const { object, ...before } of changed) Object.assign(object, before);
  }
};
