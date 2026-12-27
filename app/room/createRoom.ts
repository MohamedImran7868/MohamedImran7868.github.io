import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { projects } from '~/content/projects';
import { skills } from '~/content/skills';
import type { Lang, Side, Words } from '~/content/types';
import { createArtwork, loadFonts } from './art/canvas';
import { caseCover, football, jersey, ledGlow, posters, skillPanel, softSpot } from './art/decor';
import { CODE_LENGTH, drawMonitor, drawPhone, drawTv, loadShots } from './art/screens';
import { createBall, GOAL, RADIUS } from './ball';
import { type Focus, tallViews, viewAt, wideViews } from './cameras';
import { createConfetti } from './confetti';
import { createConsole } from './console';
import { type Hit, isSameHit } from './hit';
import { createPenalty, type PenaltyResult } from './penalty';

const { damp, lerp, clamp, smoothstep } = THREE.MathUtils;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** -1 to 1 across the screen, with up as positive. */
export type ScreenPoint = { x: number; y: number };

export type RoomEvents = {
  goal: () => void;
  rep: () => void;
  lap: () => void;
  ballAway: (away: boolean) => void;
  penalty: (result: PenaltyResult) => void;
  penaltyReady: () => void;
};

export type Frame = {
  /** Where the visitor is between the places, 0 to 5. */
  at: number;
  dt: number;
  clock: number;
  /** Pointer lean and drag. */
  look: { x: number; y: number; dragX: number; dragY: number };
  narrow: boolean;
  /** Slow devices jump between places instead of gliding. */
  cut: boolean;
};

type RoomOptions = { calm: boolean; skipOpening: boolean; events: RoomEvents };

const ROBOT_HOME = V(1.9, 0.572, -2.42);
const DESK = V(-2.93, 1.56, -0.7);
const CASE_OUT = V(2.28, 1.342, -2.28);
// Places where something in the room opens by itself, counted as in `places`.
const STAGE = { projects: 1, skills: 3 };

const loadModels = async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const images = new THREE.TextureLoader();
  const [shell, things, day, night] = await Promise.all([
    loader.loadAsync('/room/room.glb'),
    loader.loadAsync('/room/things.glb'),
    images.loadAsync('/room/day.webp'),
    images.loadAsync('/room/night.webp'),
    loadShots(),
    loadFonts(),
  ]);
  for (const texture of [day, night]) {
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
  }
  const part = (name: string) => {
    const found = things.scene.getObjectByName(name);
    if (!(found instanceof THREE.Mesh) && !(found instanceof THREE.Group)) throw new Error(`The room is missing "${name}"`);
    return found;
  };
  return { shell: shell.scene, part, day, night };
};

/** From this width to height upwards the whole room fits beside the card. */
const FULL_ASPECT = 1.65;
/** Moving this many places in one frame is a jump, not scrolling. */
const JUMP = 0.4;
/** Seconds a jump takes. */
const FLIGHT = 0.8;

export const createRoom = async (renderer: THREE.WebGLRenderer, { calm, skipOpening, events }: RoomOptions) => {
  const { shell, part, day, night } = await loadModels();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 80);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const state = {
    night: false,
    project: 0,
    skill: 0,
    focus: null as Focus | null,
    lastFocus: 'guide' as Focus,
    hover: null as Hit | null,
    focusAmount: 0,
    stage: 0,
    isFirstFrame: true,
    sinceStart: calm || skipOpening ? 9 : 0,
    typed: 0,
    typingClock: 0,
    paidLeft: 0,
    netShake: 0,
    // Each of these runs from 0 to 1 and rests at 1.
    rep: 1,
    lap: 1,
    wave: 1,
    point: 1,
    press: 1,
    buzz: 1,
  };
  let screens: Words['screens'] | null = null;

  // ---- the room itself, with two baked light passes that fade into each other
  const nightMix = { value: 0 };
  const power = { value: 0 };
  const baked = new THREE.MeshBasicMaterial({ map: day });
  baked.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { nightMap: { value: night }, nightMix, power });
    shader.fragmentShader =
      'uniform sampler2D nightMap;\nuniform float nightMix;\nuniform float power;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        'diffuseColor *= mix(texture2D(map, vMapUv), texture2D(nightMap, vMapUv), nightMix) * vec4(vec3(power), 1.);',
      );
  };
  shell.traverse((object) => {
    if (object instanceof THREE.Mesh) object.material = baked;
  });
  scene.add(shell);

  const sky = new THREE.HemisphereLight('#ffffff', '#d9d2c8', 1.5);
  const sun = new THREE.DirectionalLight('#fff6e6', 2.2);
  const bulb = new THREE.PointLight('#ffb765', 0, 9, 1.6);
  sun.position.set(4, 7, 6);
  bulb.position.set(-0.3, 1.8, -1.9);
  scene.add(sky, sun, bulb);

  // ---- flat pictures: screens, posters and the shirt on the wall
  const paper: THREE.MeshBasicMaterial[] = [];
  const picture = (w: number, h: number, map: THREE.Texture, at: THREE.Vector3, turn = 0, options: THREE.MeshBasicMaterialParameters = {}) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, ...options }));
    mesh.position.copy(at);
    mesh.rotation.y = turn;
    scene.add(mesh);
    return mesh;
  };
  const tvArt = createArtwork(1152, 653);
  const monitorArt = createArtwork(840, 472);
  const phoneArt = createArtwork(280, 560);
  const tv = picture(1.87, 1.06, tvArt.texture, V(0.95, 1.56, -2.678));
  const monitor = picture(1.18, 0.67, monitorArt.texture, V(-2.951, 1.56, -0.7), Math.PI / 2);
  const [pitch, route] = posters();
  paper.push(
    picture(0.62, 0.84, pitch, V(-3.146, 2.1, 1.05), Math.PI / 2).material,
    picture(0.62, 0.84, route, V(-3.146, 2.1, 1.95), Math.PI / 2).material,
    picture(0.8, 0.875, jersey(), V(2.55, 2.27, -2.7), 0, { alphaTest: 0.5 }).material,
  );

  const shadowMap = softSpot(64, 'rgba(38,20,28,.62)', 'rgba(38,20,28,0)');
  const shadow = (w: number, d: number, x = 0, y = 0.024, z = 0) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };

  // ---- things that move
  const place = (name: string, x: number, y: number, z: number, turn = 0) => {
    const group = new THREE.Group();
    group.add(part(name));
    group.position.set(x, y, z);
    group.rotation.y = turn;
    scene.add(group);
    return group;
  };
  const dumbbell = place('dumbbell', 2.05, 0.165, 0.35, 0.5);
  const dumbbellShadow = shadow(0.75, 0.5, 2.05, 0.024, 0.35);
  dumbbellShadow.rotation.z = 0.5;

  const shoes = [
    { x: 1.75, z: 1.95, turn: 0.5, side: -0.12, beat: 0, name: 'shoeA' },
    { x: 1.86, z: 2.18, turn: 0.62, side: 0.12, beat: Math.PI, name: 'shoeB' },
  ].map((shoe) => ({ ...shoe, body: place(shoe.name, shoe.x, 0.017, shoe.z, shoe.turn), shadow: shadow(0.6, 0.4) }));

  const robot = place('robot', ROBOT_HOME.x, ROBOT_HOME.y, ROBOT_HOME.z);
  const arm = new THREE.Group();
  arm.add(part('arm'));
  arm.position.set(0.15, 0.19, 0);
  robot.add(arm);
  const robotShadow = shadow(0.38, 0.3);

  const pad = place('controller', 0.28, 0.063, -0.02, -0.5);
  shadow(0.42, 0.26, 0.28, 0.064, -0.02);

  const phone = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.156, 0.312), new THREE.MeshBasicMaterial({ map: phoneArt.texture }));
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = 0.0085;
  phone.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.33), new THREE.MeshStandardMaterial({ color: '#2A3A66', roughness: 0.4 })), glass);
  phone.position.set(-0.02, 0.468, -0.95);
  phone.rotation.y = 0.55;
  scene.add(phone);

  const caseModel = part('case');
  const cases = projects.map(({ name, color }, i) => {
    const group = new THREE.Group();
    const body = caseModel.clone();
    if (body instanceof THREE.Mesh) body.material = new THREE.MeshStandardMaterial({ color, roughness: 0.45 });
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.27), new THREE.MeshBasicMaterial({ map: caseCover(name, color) }));
    cover.rotation.y = Math.PI / 2;
    cover.position.x = 0.0262;
    paper.push(cover.material);
    group.add(body, cover);
    const slot = V(2.24 + i * 0.13, 1.342, -2.64);
    group.position.copy(slot);
    scene.add(group);
    return { group, slot };
  });

  const consoleTrays = createConsole(calm);
  scene.add(consoleTrays.group);

  // ---- football
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 40, 28), new THREE.MeshStandardMaterial({ map: football(), roughness: 0.5 }));
  const ballShadow = shadow(0.42, 0.42);
  scene.add(ballMesh);
  const confetti = createConfetti();
  scene.add(confetti.mesh);
  const ball = createBall(ballMesh, {
    onAway: events.ballAway,
    onGoal: () => {
      state.netShake = 1;
      if (!penalty.ballIsIn()) events.goal();
    },
  });
  const penalty = createPenalty(ball, robot, ROBOT_HOME, calm, {
    onReady: events.penaltyReady,
    onResult: (result) => {
      if (result === 'goal' && !calm) confetti.burst();
      events.penalty(result);
    },
  });

  const net = createNet();
  scene.add(net);

  // ---- lamp glow, and LED light behind the two screens
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: softSpot(128, 'rgba(255,196,120,.75)', 'rgba(255,170,90,0)'),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  glow.position.set(-0.52, 1.95, -2.35);
  glow.scale.setScalar(2.4);
  scene.add(glow);

  const ledOptions = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
  const leds = [
    picture(1.95, 1.4, ledGlow(), V(-3.13, 1.56, -0.7), Math.PI / 2, ledOptions).material,
    picture(3, 2, ledGlow(), V(0.95, 1.56, -2.735), 0, ledOptions).material,
  ];

  const panels = skills.map(({ name, at }) => {
    const { texture, aspect } = skillPanel(name);
    const mesh = picture(0.235 * aspect, 0.235, texture, DESK, 0, { transparent: true, depthTest: false });
    return { mesh, at, chosen: 0 };
  });

  // ---- what can be touched. Invisible boxes give small things a fair target.
  type Target = { mesh: THREE.Object3D; hit: Hit; /** The thing that grows a little under the pointer. */ body?: THREE.Object3D; warmth: number };
  const targets: Target[] = [];
  const touch = (hit: Hit, [w, h, d]: [number, number, number], at: THREE.Vector3, parent: THREE.Object3D = scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    mesh.position.copy(at);
    parent.add(mesh);
    targets.push({ mesh, hit, body: parent === scene ? undefined : parent, warmth: 0 });
  };
  touch({ name: 'lamp' }, [0.6, 2.2, 0.6], V(-0.52, 1.1, -2.42));
  touch({ name: 'tv' }, [1.9, 1.1, 0.1], V(0.95, 1.56, -2.7));
  touch({ name: 'monitor' }, [0.1, 0.8, 1.3], V(-2.95, 1.56, -0.7));
  touch({ name: 'phone' }, [0.42, 0.2, 0.46], V(0, 0.03, 0), phone);
  touch({ name: 'ball' }, [0.46, 0.46, 0.46], V(0, 0, 0), ballMesh);
  touch({ name: 'dumbbell' }, [0.7, 0.42, 0.42], V(0, 0, 0), dumbbell);
  touch({ name: 'robot' }, [0.42, 0.62, 0.36], V(0, 0.25, 0), robot);
  touch({ name: 'pad' }, [0.4, 0.18, 0.3], V(0, 0.04, 0), pad);
  shoes.forEach(({ body }) => touch({ name: 'shoes' }, [0.52, 0.32, 0.3], V(0, 0.12, 0), body));
  cases.forEach(({ group }, index) => touch({ name: 'case', index }, [0.12, 0.3, 0.24], V(0, 0, 0), group));
  panels.forEach(({ mesh }, index) => targets.push({ mesh, hit: { name: 'skill', index }, warmth: 0 }));

  const ray = new THREE.Raycaster();
  const castFrom = ({ x, y }: ScreenPoint) => ray.setFromCamera(new THREE.Vector2(x, y), camera);
  const pointOn = (point: ScreenPoint, plane: THREE.Plane) => {
    castFrom(point);
    return ray.ray.intersectPlane(plane, new THREE.Vector3());
  };
  const floor = new THREE.Plane(V(0, 1, 0), -RADIUS);
  const goalFace = new THREE.Plane(V(1, 0, 0), -GOAL.x);

  /** Advances a 0 to 1 timer and reports the moment it ends. */
  const run = (key: 'rep' | 'lap' | 'wave' | 'point' | 'press' | 'buzz', dt: number, seconds: number, onEnd?: () => void) => {
    if (state[key] >= 1) return 1;
    state[key] = Math.min(1, state[key] + dt / seconds);
    if (state[key] >= 1) onEnd?.();
    return state[key];
  };

  const warmthOf = (hit: Hit) => targets.find((target) => isSameHit(target.hit, hit))?.warmth ?? 0;
  const updateHover = (dt: number) => {
    for (const target of targets) {
      const isOver = Number(state.hover !== null && isSameHit(target.hit, state.hover));
      target.warmth = calm ? isOver : damp(target.warmth, isOver, 12, dt);
      target.body?.scale.setScalar(1 + target.warmth * 0.12);
    }
  };

  const updateLight = (dt: number, clock: number) => {
    nightMix.value = calm ? Number(state.night) : damp(nightMix.value, Number(state.night), 5, dt);
    state.sinceStart += dt;
    // Opening shot: the screens wake first, then the room lights up.
    const awake = smoothstep(state.sinceStart, 0.1, 0.5);
    const lit = lerp(0.42, 1, smoothstep(state.sinceStart, 0.9, 2.3));
    const dark = nightMix.value;
    power.value = lit;
    sky.intensity = lerp(1.7, 1, dark) * lit;
    sun.intensity = lerp(2.2, 0.5, dark) * lit;
    bulb.intensity = dark * 9 * lit;
    scene.environmentIntensity = lerp(0.6, 0.3, dark) * lit;
    glow.material.opacity = (dark * 0.8 + warmthOf({ name: 'lamp' }) * 0.35) * lit;
    net.material.opacity = 0.62 * lit;
    for (const material of paper) material.color.setRGB(lerp(1, 0.84, dark) * lit, lerp(1, 0.84, dark) * lit, lerp(1, 0.88, dark) * lit);
    for (const screen of [tv, monitor, glass]) screen.material.color.setScalar(awake);
    const screenWarmth = [warmthOf({ name: 'monitor' }), warmthOf({ name: 'tv' })];
    leds.forEach((material, i) => {
      material.color.setHSL(0.56 + Math.sin((calm ? 0 : clock * 0.35) + i * 1.7) * 0.06, 0.85, 0.6);
      material.opacity = awake * (lerp(lit < 1 ? 0.55 : 0.3, 0.55, dark) + (screenWarmth[i] ?? 0) * 0.35);
    });
  };

  const updateSkills = ({ dt, clock, narrow }: Frame) => {
    const out = state.focusAmount > 0.5 ? 0 : clamp(1 - Math.abs(state.stage - STAGE.skills) * 1.6, 0, 1);
    panels.forEach((panel, i) => {
      const { mesh, at } = panel;
      const [across, height, away] = at;
      // A phone is narrow, so the panels move in from the edges.
      const side = across * (narrow ? 0.86 : 1);
      const isChosen = i === state.skill;
      const amount = smoothstep(out, i * 0.035, 0.6 + i * 0.035);
      const drift = calm ? 0 : Math.sin(clock * 0.7 + i * 2.1) * 0.03;
      panel.chosen = calm ? Number(isChosen) : damp(panel.chosen, Number(isChosen), 7, dt);
      mesh.visible = amount > 0.01;
      mesh.position.set(
        lerp(DESK.x, -2.75 + away + panel.chosen * 0.3, amount),
        lerp(DESK.y, height + drift, amount),
        DESK.z - side * amount,
      );
      mesh.scale.setScalar(Math.max(0.001, amount * (1 + (calm ? 0 : panel.chosen * 0.32) + warmthOf({ name: 'skill', index: i }) * 0.1)));
      mesh.quaternion.copy(camera.quaternion);
      mesh.renderOrder = isChosen ? 2 : 1;
      mesh.material.opacity = lerp(0.86, 1, panel.chosen);
      mesh.material.color.setScalar(lerp(calm ? 0.65 : 0.8, 1, panel.chosen));
    });
  };

  const updateBall = (dt: number) => {
    ball.update(dt, !penalty.isOn());
    const { x, y, z } = ball.position;
    const isOnRug = Math.hypot(x - 0.75, z + 0.55) < 1.45;
    ballShadow.position.set(x, isOnRug ? 0.066 : 0.024, z);
    ballShadow.material.opacity = clamp(1 - (y - RADIUS) * 0.8, 0.15, 1);
    state.netShake = Math.max(0, state.netShake - dt * 1.3);
    net.position.x = calm ? 0 : -Math.sin(state.netShake * 26) * state.netShake * 0.07;
    confetti.update(dt);
  };

  const updateGym = (dt: number) => {
    const rep = run('rep', dt, 1.5, events.rep);
    const lift = Math.sin(Math.PI * smoothstep(rep, 0, 1));
    dumbbell.position.y = 0.165 + lift * 0.95;
    dumbbell.rotation.x = lift * 0.35;
    dumbbellShadow.material.opacity = 1 - lift * 0.65;
  };

  const updateJog = (dt: number) => {
    const lap = run('lap', dt, 3.4, events.lap);
    const isRunning = lap < 1;
    const angle = smoothstep(lap, 0, 1) * Math.PI * 2 + 0.35;
    const onPath = isRunning ? smoothstep(lap, 0, 0.1) * (1 - smoothstep(lap, 0.9, 1)) : 0;
    for (const { x, z, turn, side, beat, body, shadow: under } of shoes) {
      const across = 1.12 + side;
      const deep = 0.72 + side * 0.6;
      const step = Math.max(0, Math.sin(lap * 62 + beat)) * onPath;
      body.position.set(lerp(x, 0.72 + across * Math.cos(angle), onPath), 0.017 + step * 0.2, lerp(z, 1.72 + deep * Math.sin(angle), onPath));
      // Toes point along +x, so the heading is the direction of travel around the loop.
      body.rotation.y = lerp(turn, Math.atan2(-deep * Math.cos(angle), -across * Math.sin(angle)), onPath);
      body.rotation.z = -step * 0.35;
      under.position.set(body.position.x, 0.025, body.position.z);
      under.rotation.z = body.rotation.y;
    }
  };

  const updateRobot = (dt: number, clock: number) => {
    const wave = Math.sin(Math.PI * run('wave', dt, 1.8));
    const pointing = Math.sin(Math.PI * run('point', dt, 0.9));
    penalty.update(dt, clock);
    if (penalty.isOn()) {
      arm.rotation.z = 0.5;
      const onBench = robot.position.y > 0.5 && robot.position.z < -2;
      robotShadow.position.set(robot.position.x, onBench ? 0.575 : 0.026, robot.position.z);
      return;
    }
    arm.rotation.z = wave * (2.5 + Math.sin(clock * 16) * 0.35) + pointing * 1.6;
    robot.position.copy(ROBOT_HOME);
    robot.position.y += Math.abs(Math.sin(state.wave * 9.4)) * 0.09 * wave;
    robot.rotation.set(0, 0.35 + (calm ? 0 : Math.sin(clock * 0.6) * 0.12), 0);
    robotShadow.position.set(ROBOT_HOME.x, 0.575, -2.4);
  };

  const updateShelf = (dt: number) => {
    const press = Math.sin(Math.PI * run('press', dt, 0.5));
    pad.position.y = 0.063 + press * 0.12;
    pad.rotation.z = press * 0.3;
    const buzz = run('buzz', dt, 0.35);
    phone.position.x = -0.02 + Math.sin(buzz * 31) * 0.006 * (1 - buzz);

    const follow = calm ? 1 : 1 - Math.exp(-7 * dt);
    cases.forEach(({ group, slot }, i) => {
      const isOut = i === state.project;
      group.position.lerp(isOut ? CASE_OUT : slot, follow);
      group.rotation.y += ((isOut ? 0.25 - Math.PI / 2 : 0) - group.rotation.y) * follow;
    });
    consoleTrays.update(dt, Math.abs(state.stage - STAGE.projects) < 0.3 && !state.focus);
  };

  const updateTyping = (dt: number) => {
    state.typingClock += dt;
    if (state.typingClock < 0.07 || !screens) return;
    state.typingClock = 0;
    const wasPaid = state.paidLeft > 0;
    state.paidLeft = Math.max(0, state.paidLeft - 0.07);
    const isTyping = state.typed < CODE_LENGTH;
    if (isTyping || wasPaid) {
      state.typed = calm ? CODE_LENGTH : Math.min(CODE_LENGTH, state.typed + 2);
      drawMonitor(monitorArt, state.typed, state.paidLeft, screens.paid);
    } else if (!calm && Math.random() < 0.004) state.typed = 0;
  };

  const from = V(0, 0, 0);
  const to = V(0, 1, 0);
  // A menu jump flies the camera straight from where it is, instead of through every place on the way.
  const pose = { from: V(0, 0, 0), to: V(0, 1, 0), near: 0 };
  const flight = { from: V(0, 0, 0), to: V(0, 1, 0), near: 0, done: 1 };
  let lastAt = 0;
  const updateCamera = ({ at, dt, look, narrow, cut }: Frame) => {
    const jumps = calm || cut || state.isFirstFrame;
    state.isFirstFrame = false;
    if (!jumps && Math.abs(at - lastAt) > JUMP) {
      flight.from.copy(pose.from);
      flight.to.copy(pose.to);
      flight.near = pose.near;
      flight.done = 0;
      state.stage = at;
    }
    lastAt = at;
    state.stage = jumps ? at : damp(state.stage, at, 4.2, dt);
    if (state.focus) state.lastFocus = state.focus;
    state.focusAmount = jumps ? Number(Boolean(state.focus)) : damp(state.focusAmount, Number(Boolean(state.focus)), 4.2, dt);

    const views = narrow ? tallViews : wideViews;
    viewAt(views, state.stage, from, to);
    const focusView = views[state.lastFocus];
    from.lerp(focusView.from, state.focusAmount);
    to.lerp(focusView.to, state.focusAmount);

    let near = Math.max(Math.min(1, state.stage), state.focusAmount);
    if (flight.done < 1) {
      flight.done = jumps ? 1 : Math.min(1, flight.done + dt / FLIGHT);
      const along = smoothstep(flight.done, 0, 1);
      from.lerpVectors(flight.from, from, along);
      to.lerpVectors(flight.to, to, along);
      from.y += Math.sin(Math.PI * along) * 0.5;
      near = lerp(flight.near, near, along);
    }
    pose.from.copy(from);
    pose.to.copy(to);
    pose.near = near;

    const turn = look.dragX * lerp(1, 0.6, near) + (calm ? 0 : look.x * lerp(0.07, 0.035, near));
    from.sub(to).applyAxisAngle(camera.up, -clamp(turn, -0.62, 0.62));
    from.y += clamp(look.dragY, -0.5, 0.5) * 3;
    camera.position.copy(from.add(to));
    camera.lookAt(to);

    // On a desktop the room sits to the right of the card. On a phone it sits above it, or below the opening text.
    const { innerWidth: w, innerHeight: h } = window;
    camera.aspect = w / h;
    // A squarer window sees more height, so the room is never cut at the sides.
    const squareness = narrow ? 1 : Math.max(1, FULL_ASPECT / camera.aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(narrow ? 34 : 27) / 2) * squareness));
    if (narrow) camera.setViewOffset(w, h, 0, h * lerp(-0.165, 0.17, near), w, h);
    else camera.setViewOffset(w, h, -w * 0.19, 0, w, h);
  };

  return {
    scene,
    camera,
    setNight(isNight: boolean) {
      state.night = isNight;
    },
    setWords(words: Words['screens'], lang: Lang) {
      screens = words;
      drawPhone(phoneArt, words.newMessage);
      drawMonitor(monitorArt, state.typed, state.paidLeft, words.paid);
      this.showProject(state.project, lang);
    },
    showProject(index: number, lang: Lang) {
      const project = projects[index];
      if (!project) return;
      state.project = index;
      drawTv(tvArt, project, project.text[lang].kind);
      consoleTrays.show(project);
    },
    showSkill(index: number) {
      state.skill = index;
    },
    setHover(hit: Hit | null) {
      state.hover = hit;
    },
    setFocus(focus: Focus | null) {
      state.focus = focus;
    },
    kick(direction?: THREE.Vector3) {
      if (calm) events.goal();
      else ball.kick(direction);
    },
    /** Kicks towards the point on the floor where a flick ended. */
    flick(point: ScreenPoint) {
      if (penalty.isOn()) {
        const spot = ball.position;
        const onFloor = pointOn(point, floor);
        if (onFloor && onFloor.x < spot.x - 0.05 && onFloor.x > GOAL.x) {
          const slope = (onFloor.z - spot.z) / (onFloor.x - spot.x);
          return penalty.shootAt(spot.z + slope * (GOAL.x - spot.x) - GOAL.z, 0.45);
        }
        const onGoal = pointOn(point, goalFace);
        return onGoal ? penalty.shootAt(onGoal.z - GOAL.z, clamp(onGoal.y, RADIUS, 1.4)) : false;
      }
      const end = pointOn(point, floor);
      if (!end) return false;
      end.sub(ball.position).setY(0);
      if (end.length() < 0.05) return false;
      this.kick(end.normalize());
      return true;
    },
    rep() {
      if (calm) events.rep();
      else if (state.rep >= 1) state.rep = 0;
    },
    jog() {
      if (calm) events.lap();
      else if (state.lap >= 1) state.lap = 0;
    },
    wave() {
      if (!calm) state.wave = 0;
    },
    point() {
      if (!calm) state.point = 0;
    },
    press() {
      if (!calm) state.press = 0;
    },
    buzz() {
      if (!calm) state.buzz = 0;
    },
    pay() {
      state.paidLeft = 2.6;
    },
    penalty: {
      start: () => penalty.start(),
      stop: () => penalty.stop(),
      shoot: (side: Side) => penalty.shoot(side),
      celebrate: () => {
        if (!calm) confetti.burst();
      },
    },
    pick(point: ScreenPoint): Hit | null {
      castFrom(point);
      const [first] = ray.intersectObjects(
        targets.map(({ mesh }) => mesh).filter((mesh) => mesh.visible),
        false,
      );
      return targets.find(({ mesh }) => mesh === first?.object)?.hit ?? null;
    },
    /** Where the TV picture is on the page, in CSS pixels. Null when the TV is not in view. */
    tvRectangle() {
      if (Math.abs(state.stage - STAGE.projects) > 0.3 || state.focus) return null;
      const corner = (x: number, y: number) => {
        const point = tv.localToWorld(V(x * 0.935, y * 0.53, 0)).project(camera);
        return { x: ((point.x + 1) / 2) * window.innerWidth, y: ((1 - point.y) / 2) * window.innerHeight };
      };
      const corners = [corner(-1, 1), corner(1, 1), corner(-1, -1), corner(1, -1)];
      const xs = corners.map(({ x }) => x);
      const ys = corners.map(({ y }) => y);
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
    },
    update(frame: Frame) {
      const { dt, clock } = frame;
      updateCamera(frame);
      updateHover(dt);
      updateLight(dt, clock);
      updateSkills(frame);
      updateBall(dt);
      updateGym(dt);
      updateJog(dt);
      updateRobot(dt, clock);
      updateShelf(dt);
      updateTyping(dt);
    },
  };
};

export type Room = Awaited<ReturnType<typeof createRoom>>;

/** The goal net: a grid of lines that runs back along the top, then down to the floor. */
function createNet() {
  const COLUMNS = 14;
  const ROWS = 9;
  const TOP = 0.35;
  const knot = (column: number, row: number): [number, number, number] => {
    const down = row / ROWS;
    const height = down < TOP ? 1 : 1 - (down - TOP) / (1 - TOP);
    return [GOAL.x - (GOAL.x - GOAL.back) * down, GOAL.height * height, GOAL.z + ((column / COLUMNS) * 2 - 1) * GOAL.half];
  };
  const points: number[] = [];
  for (let column = 0; column <= COLUMNS; column++) {
    for (let row = 0; row < ROWS; row++) points.push(...knot(column, row), ...knot(column, row + 1));
  }
  for (let row = 0; row <= ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) points.push(...knot(column, row), ...knot(column + 1, row));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#fffaf5', transparent: true, opacity: 0.62 }));
}
