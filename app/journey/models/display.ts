import { Group, type Texture } from 'three';
import { blackGlass, metal, screenOf } from '../kit/materials';
import { board, face, mesh, slab } from '../kit/shapes';

/** A slim desktop display on a machined stand, for the web and desktop projects. */
export const createDisplay = (picture: Texture) => {
  const object = new Group();
  const aluminium = metal('#D0D3D8', 0.38);
  object.add(
    mesh(board(6.7, 4.24, 0.1, 0.13, 0.014), aluminium),
    mesh(board(6.66, 4.2, 0.014, 0.115, 0.004), blackGlass(), 0, 0, 0.048, false),
    mesh(face(6.48, 4.05, 0.04), screenOf(picture), 0, 0, 0.0565, false),
    mesh(board(1.35, 2.1, 0.07, 0.04, 0.012), aluminium, 0, -1.6, -0.34),
    mesh(slab(2.1, 1.55, 0.055, 0.08, 0.012), aluminium, 0, -2.6, -0.1),
  );
  return object;
};
