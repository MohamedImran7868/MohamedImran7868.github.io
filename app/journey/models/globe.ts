import {
  CircleGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Object3D,
  QuadraticBezierCurve3,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
} from 'three';
import { accent } from '../kit/materials';
import { vec } from '../kit/vec';
import { mesh } from '../kit/shapes';
import { land } from './land';

type Place = [latitude: number, longitude: number];
const kualaLumpur: Place = [3.1, 101.7];
// Singapore, Jakarta, Bangkok, Manila, Tokyo, Delhi, Sydney, Dubai and Hong Kong.
const destinations: Place[] = [
  [1.35, 103.8],
  [-6.2, 106.8],
  [13.7, 100.5],
  [14.6, 121],
  [35.7, 139.7],
  [28.6, 77.2],
  [-33.9, 151.2],
  [25.2, 55.3],
  [22.3, 114.2],
];
/** Below this the points are Antarctica, which only adds clutter. */
const SOUTH_EDGE = -56;

/** The world as fine points, with payments leaving Malaysia. */
export const createGlobe = (radius: number) => {
  const object = new Group();
  const pointAt = ([latitude, longitude]: Place) => {
    const up = (latitude * Math.PI) / 180;
    const around = ((longitude - 102) * Math.PI) / 180;
    return vec(Math.cos(up) * Math.sin(around), Math.sin(up), Math.cos(up) * Math.cos(around)).multiplyScalar(radius);
  };

  const sea = new MeshPhysicalMaterial({ color: '#0B0E13', roughness: 0.32, metalness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  object.add(mesh(new SphereGeometry(radius * 0.985, 96, 64), sea));

  const places: Place[] = [];
  for (let i = 0; i < land.length; i += 2) {
    const place: Place = [(land[i] ?? 0) / 10, (land[i + 1] ?? 0) / 10];
    if (place[0] >= SOUTH_EDGE) places.push(place);
  }
  const dots = new InstancedMesh(new CircleGeometry(radius * 0.0095, 6), new MeshBasicMaterial({ color: '#C9D6EE' }), places.length);
  const dot = new Object3D();
  places.forEach((place, i) => {
    const point = pointAt(place);
    dot.position.copy(point);
    dot.lookAt(point.multiplyScalar(2));
    dot.updateMatrix();
    dots.setMatrixAt(i, dot.matrix);
  });
  object.add(dots);

  const home = pointAt(kualaLumpur);
  const routes = destinations.map((destination) => {
    const end = pointAt(destination);
    const height = radius * 1.02 + home.distanceTo(end) * 0.32;
    const top = home.clone().add(end).normalize().multiplyScalar(height);
    const curve = new QuadraticBezierCurve3(home, top, end);
    const payment = new Mesh(new SphereGeometry(radius * 0.014, 12, 8), new MeshBasicMaterial({ color: '#fff' }));
    object.add(new Mesh(new TubeGeometry(curve, 48, radius * 0.0042, 6), accent({ transparent: true, opacity: 0.75 })), payment);
    return { curve, payment };
  });

  const rim = new Mesh(
    new TorusGeometry(radius * 1.02, radius * 0.004, 8, 160),
    new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.25 }),
  );
  object.add(rim);

  // From 0 to 1 while a tap makes the payments swell.
  let burst = 1;
  return {
    object,
    send: () => {
      burst = 0;
    },
    update(time: number, dt: number) {
      burst = Math.min(1, burst + dt / 1.5);
      const swell = 1 + Math.sin(Math.PI * burst) * 1.6;
      object.rotation.set(0.16, 0.12 + Math.sin(time * 0.16) * 0.4, 0);
      rim.quaternion.copy(object.quaternion).invert();
      routes.forEach(({ curve, payment }, i) => {
        curve.getPointAt((time * 0.22 + i * 0.17) % 1, payment.position);
        payment.scale.setScalar(swell);
      });
    },
  };
};
