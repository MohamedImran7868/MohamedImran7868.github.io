import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, type Material, Mesh, Shape } from 'three';

/** A mesh in its place, casting and catching shadows unless told otherwise. */
export const mesh = <M extends Material>(geometry: BufferGeometry, material: M, x = 0, y = 0, z = 0, hasShadow = true) => {
  const made = new Mesh(geometry, material);
  made.position.set(x, y, z);
  made.castShadow = made.receiveShadow = hasShadow;
  return made;
};

/** Turns something that faces +z to face up. */
export const layFlat = <T extends Mesh>(made: T) => {
  made.rotation.x = -Math.PI / 2;
  return made;
};

const outline = (width: number, height: number, radius: number) => {
  const shape = new Shape();
  const x = width / 2;
  const y = height / 2;
  const turn = Math.PI / 2;
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -turn, 0);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, turn);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, turn, turn * 2);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, turn * 2, turn * 3);
  return shape;
};

type Hole = [width: number, height: number, radius: number];

/** A machined board facing +z: exact size, a hairline chamfer, front face at z = depth / 2. */
export const board = (width: number, height: number, depth: number, radius: number, edge = 0.015, hole?: Hole) => {
  const shape = outline(width - edge * 2, height - edge * 2, Math.max(0.001, radius - edge));
  if (hole) shape.holes.push(outline(...hole));
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - edge * 2,
    bevelEnabled: true,
    bevelSize: edge,
    bevelThickness: edge,
    bevelSegments: 3,
    curveSegments: 28,
  });
  return geometry.translate(0, 0, -depth / 2 + edge);
};

/** The same, lying flat with its top at y = 0. */
export const slab = (width: number, depth: number, height: number, radius: number, edge = 0.015) =>
  board(width, depth, height, radius, edge)
    .rotateX(-Math.PI / 2)
    .translate(0, -height / 2, 0);

/** Just a face, with a picture mapped edge to edge. Built as a fan, so no thin triangles blur the picture. */
export const face = (width: number, height: number, radius: number) => {
  const rim = outline(width, height, radius).getPoints(28);
  const positions = [0, 0, 0];
  const uvs = [0.5, 0.5];
  const triangles: number[] = [];
  rim.forEach((point, i) => {
    positions.push(point.x, point.y, 0);
    uvs.push(point.x / width + 0.5, point.y / height + 0.5);
    triangles.push(0, i + 1, ((i + 1) % rim.length) + 1);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
};
