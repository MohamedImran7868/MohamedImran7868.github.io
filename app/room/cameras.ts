import * as THREE from 'three';

type View = { from: THREE.Vector3; to: THREE.Vector3 };
type Point = [number, number, number];

const view = (from: Point, to: Point): View => ({ from: new THREE.Vector3(...from), to: new THREE.Vector3(...to) });

export type Focus = 'guide' | 'penalty';

type Views = { places: View[] } & Record<Focus, View>;

// One view per place, in the order of `places` in the content.
export const wideViews: Views = {
  places: [
    view([11.9, 8.6, 12.6], [0.1, 1, 0]),
    view([2.5, 2.1, 3.9], [1.45, 1.32, -2.5]),
    view([1.7, 2.75, 1.7], [-2.75, 1.42, -0.68]),
    view([4.3, 2.35, 2], [-2.3, 1.78, -0.7]),
    view([5.3, 4.5, 7.2], [-0.1, 0.42, 0.95]),
    view([1, 1.75, 0.35], [0.02, 0.5, -0.93]),
  ],
  guide: view([2.5, 1.35, 1.2], [1.75, 0.85, -2.42]),
  penalty: view([3.3, 1.35, 1.75], [-2.35, 0.62, 1.55]),
};

export const tallViews: Views = {
  places: [
    view([13.6, 9.6, 14.6], [0, 1.5, 0]),
    view([3, 2.6, 7.2], [1.4, 1.25, -2.5]),
    view([3.6, 3.6, 2.7], [-2.75, 1.4, -0.68]),
    view([7.6, 3.1, 3.8], [-2.3, 1.5, -0.7]),
    view([5, 8.8, 12.6], [-1.05, 0.1, 1.1]),
    view([1.9, 3.1, 1.75], [0.05, 0.12, -0.5]),
  ],
  guide: view([2.35, 1.35, 1.9], [1.72, 0.9, -2.42]),
  penalty: view([5.6, 1.75, 1.55], [-2.35, 0.62, 1.55]),
};

/** Writes the camera position and target for a stage between two places. */
export const viewAt = ({ places }: Views, stage: number, from: THREE.Vector3, to: THREE.Vector3) => {
  const last = places.length - 1;
  const i = Math.min(last - 1, Math.floor(stage));
  const here = places[i] ?? places[0]!;
  const next = places[i + 1] ?? here;
  const between = THREE.MathUtils.smoothstep(stage - i, 0, 1);
  from.lerpVectors(here.from, next.from, between);
  to.lerpVectors(here.to, next.to, between);
  // Rise a little between places so the camera passes over the furniture.
  from.y += Math.sin(Math.PI * between) * 0.7;
};
