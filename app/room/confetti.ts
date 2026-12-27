import * as THREE from 'three';
import { GOAL } from './ball';

const COLORS = ['#FFC933', '#2F6BE8', '#FF7352', '#FFFFFF'];
const PIECES = 72;
const LASTS = 1.6;

/** Paper confetti in the room's colours. It falls once per goal. */
export const createConfetti = () => {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.085), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), PIECES);
  mesh.visible = false;
  mesh.frustumCulled = false;
  const color = new THREE.Color();
  const pieces = Array.from({ length: PIECES }, (_, i) => {
    mesh.setColorAt(i, color.set(COLORS[i % COLORS.length] ?? '#FFFFFF'));
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.5 + Math.random() * 1.3;
    return {
      out: Math.abs(Math.cos(angle)) * speed * 1.1,
      across: Math.sin(angle) * speed * 1.5,
      up: 1.2 + Math.random() * 2,
      turn: [Math.random() * 6, Math.random() * 6, Math.random() * 6] as const,
    };
  });
  const piece = new THREE.Object3D();
  let time = LASTS;

  return {
    mesh,
    burst() {
      time = 0;
    },
    update(dt: number) {
      time += dt;
      mesh.visible = time < LASTS;
      if (!mesh.visible) return;
      pieces.forEach(({ out, across, up, turn }, i) => {
        piece.position.set(GOAL.x + 0.3 + out * time, 1.05 + up * time - 2.2 * time * time, GOAL.z + across * time);
        piece.rotation.set(turn[0] + time * 4, turn[1] + time * 3, turn[2]);
        piece.scale.setScalar(Math.min(1, (LASTS - time) * 4));
        piece.updateMatrix();
        mesh.setMatrixAt(i, piece.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
};
