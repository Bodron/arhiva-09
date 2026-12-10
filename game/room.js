import * as T from 'three';
import { indexOrder, symbols } from './puzzles.mjs';
import { createRoomKit } from './room-kit';
import { seeded } from './random.mjs';

export function createRoom() {
  const { scene, box, tube, label, sign, lamp, block, blockers, shadeFloor, cable, bolts, cyan, amber, red, dark, batchStatic, dispose } =
    createRoomKit({ corridorWall: 0x202925, corridorFloor: 0x161d1a, corridorEnd: 0x070c0a, wainscot: 0x293b35 });
  const corridor = { halfWidth: 1, widenAfterZ: -8.45, finishZ: -12.75 };
  box(0, -0.12, 0, 11, 0.22, 13, 'floor');
  box(0, 3.87, 0, 11, 0.22, 13, 'ceiling');
  box(-5.5, 1.9, 0, 0.24, 3.8, 13, 'concrete');
  box(5.5, 1.9, 0, 0.24, 3.8, 13, 'concrete');
  box(0, 1.9, 6.5, 11, 3.8, 0.24, 'concrete');
  box(-2.8, 1.9, -6.45, 5.4, 3.8, 0.26, 'concrete');
  box(3.65, 1.9, -6.45, 3.7, 3.8, 0.26, 'concrete');
  box(0.85, 3.37, -6.45, 1.9, 0.86, 0.26, 'concrete');
  box(.85, -.12, -10.22, 2.7, .22, 7.88, 'corridorFloor');
  box(.85, 3.18, -10.22, 2.7, .22, 7.88, 'corridorWall');
  box(.85, 1.55, -14.15, 2.72, 3.16, .18, 'corridorEnd');
  for (const x of [-.49, 2.19]) {
    box(x, 1.55, -10.22, .2, 3.19, 7.88, 'corridorWall');
    const inside = x < .85 ? x + .12 : x - .12;
    box(inside, .16, -10.22, .055, .3, 7.82, 'corridorFloor');
    for (const z of [-7.65, -9.44, -11.23, -13.02]) {
      box(inside, .26, z, .068, .145, .29, 'black');
      const marker = z > -10 ? cyan : z < -12 ? amber : dark;
      box(x < .85 ? inside + .044 : inside - .044, .26, z, .021, .035, .13, marker);
    }
  }
  for (const z of [-6.79, -8.56, -10.33, -12.1]) box(.85, 2.94, z, 2.53, .26, .15, 'graphite');
  for (const z of [-4.3, -0.8, 2.7, 6.1]) {
    box(0, 3.57, z, 10.8, 0.28, 0.28, 'graphite');
    for (const x of [-5.28, 5.28]) box(x, 1.79, z, 0.23, 3.55, 0.34, 'graphite');
  }
  for (const x of [-5.35, 5.35]) {
    box(x, .66, 0, .072, 1.11, 12.52, 'wainscot');
    box(x, 0.14, 0, 0.1, 0.27, 12.55, 'graphite');
    box(x, 1.14, 0, 0.1, 0.12, 12.55, 'rust');
  }
  for (const [x, w] of [[-2.75, 5.25], [3.65, 3.67]]) {
    box(x, .65, -6.291, w, 1.06, .061, 'wainscot');
    box(x, 0.14, -6.29, w, 0.27, 0.1, 'graphite');
    box(x, 1.14, -6.29, w, 0.12, 0.1, 'rust');
  }
  for (const x of [-4.68, -4.89, 4.88]) {
    tube(x, 3.35, 0, 0.065, 12.65, 'rust', [Math.PI / 2, 0, 0]);
    for (const z of [-5.9, -3.3, -0.6, 2.6, 5.2]) box(x, 3.35, z, 0.2, 0.19, 0.12, 'rail');
  }
  tube(-2.1, 2.98, -6.23, .07, 6.2, 'rust', [0, 0, Math.PI / 2]);
  tube(-1.12, 2.32, -6.23, .07, 1.25, 'rust');
  tube(2.45, 2.75, -6.23, .043, 1.75, 'rust');
  cable([[2.45, 2.79, -6.22], [2.64, 2.96, -6.22], [3.92, 2.96, -6.22], [4.96, 2.96, -6.22], [4.96, 2.2, -6.22]], .03, 'rust');

  for (const x of [-0.16, 1.86]) {
    box(x, 1.42, -6.30, 0.17, 2.83, .31, 'rail');
    box(x, 1.43, -6.11, .033, 2.73, .033, 'cream');
  }
  box(0.85, 2.84, -6.30, 2.2, .22, .31, 'rail');
  box(0.85, 0.025, -6.26, 2, .05, .31, 'rail');
  bolts(.85, 2.82, -6.129, 2, .096, 'cream');
  const door = new T.Group();
  door.position.set(-0.06, 0, -6.33);
  scene.add(door);
  box(.91, 1.41, 0, 1.81, 2.77, .13, 'door', door);
  box(.91, 1.58, .074, 1.52, 1.82, .05, 'graphite', door);
  box(.91, 1.58, .105, 1.42, 1.72, .03, 'door', door);
  box(.91, 0.4, .087, 1.7, .42, .04, 'rail', door);
  box(1.62, 1.22, .135, .18, .29, .05, 'black', door);
  box(1.49, 1.23, .175, .25, .04, .06, 'cream', door);
  label(.9, 1.85, .132, .82, .42, '09', { parent: door, ink: '#b7b9a7', font: 'bold 133px monospace' });
  label(.85, 3.07, -6.16, 1.43, .235, '⟵  IEȘIRE  ⟶', { ink: '#a5ead5', background: '#18352e', glow: 0x51796d, font: 'bold 92px monospace' });
  box(.85, 2.76, -6.09, 1.78, .045, .065, cyan);

  // Floor markings guide the eye toward the exit.
  for (const x of [-.27, 1.96]) {
    for (let i = 0; i < 10; i++) box(x, .001, -5.9 + i * .62, .055, .008, .39, 'rust');
  }
  for (let i = 0; i < 7; i++) box(-.03 + i * .29, .004, -5.67, .11, .014, .4, 'orange', scene, -.35);

  // Left-hand storage racks and equipment.
  const random = seeded(963);
  for (const z of [-3.88, -1.08, 1.72]) {
    block(-4.7, z, 1.23, 2.23);
    for (const dx of [-.51, .51]) for (const dz of [-1.04, 1.04]) {
      box(-4.72 + dx, 1.44, z + dz, .08, 2.88, .08, 'rail');
      for (let y = .24; y < 2.7; y += .26) box(-4.669 + dx, y, z + dz, .022, .035, .036, 'black');
    }
    for (const y of [.23, .98, 1.72, 2.48]) {
      box(-4.72, y, z, 1.1, .085, 2.15, 'rail');
      for (let i = 0; i < 3; i++) {
        const h = .26 + random() * .34;
        const w = .34 + random() * .27;
        const front = -4.49 + random() * .14;
        const zz = z - .67 + i * .66;
        const colors = ['wood', 'blue', 'rust', 'graphite'];
        box(front - .2, y + .042 + h / 2, zz, .48, h, w, colors[Math.floor(random() * colors.length)]);
        box(front + .044, y + .057 + h * .57, zz, .018, .065, .15, 'paper');
        box(front + .052, y + .057 + h * .57, zz, .022, .013, .095, 'black');
        if (y !== 2.48) box(front + .048, y + .05 + h * .83, zz - w * .29, .022, h * .26, .047, 'cream');
        if (i === 1) box(front - .2, y + .055 + h, zz, .53, .033, w + .035, 'graphite');
      }
    }
  }
  for (const [z, name] of [[-3.88, 'DOSARE'], [-1.08, 'REGISTRE'], [1.72, 'INVENTAR']]) {
    box(-4.182, 2.933, z, .13, .184, .82, 'graphite');
    label(-4.113, 2.933, z, .78, .154, name, { angle: Math.PI / 2, font: 'bold 91px monospace' });
  }
  label(-3.5, 2.67, -6.28, 2.45, .25, 'DEPOZIT / SECTOR 09', { font: 'bold 87px monospace' });
  box(-3.48, 1.58, -6.235, 1.58, 1.38, .13, 'wood');
  sign(-3.48, 1.59, -6.162, 1.44, 1.24, (ctx, w, h) => {
    ctx.fillStyle = '#d6b98a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#63563a';
    ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.fillStyle = '#423b2b';
    ctx.font = 'bold 35px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('INDEXUL ARHIVEI', w / 2, 67);
    ctx.font = '22px monospace';
    ctx.fillText('ORDINE DE INVENTARIERE', w / 2, 106);
    ctx.font = '65px serif';
    ctx.fillText(indexOrder.map(id => symbols.find(symbol => symbol.id === id).icon).join('    '), w / 2, 221);
    ctx.font = '18px monospace';
    ctx.fillText('09 / REGISTRU INTERN', w / 2, 304);
  }, { height: 360 });
  box(-1.15, 1.48, -6.17, .64, .79, .25, 'rail');
  box(-1.15, 1.48, -6.026, .52, .66, .05, 'graphite');
  bolts(-1.15, 1.48, -5.992, .43, .56, 'cream');
  label(-1.15, 1.63, -5.994, .42, .2, 'ϟ', { ink: '#f6bd73', font: 'bold 139px sans-serif' });
  const powerLed = box(-1.15, 1.32, -5.994, .105, .034, .02, red);
  box(2.44, 1.53, -6.16, .68, .71, .27, 'rail');
  box(2.44, 1.53, -6.013, .56, .61, .05, 'graphite');
  bolts(2.44, 1.53, -5.986, .47, .49);
  const scannerLed = box(2.44, 1.62, -5.98, .42, .19, .025, dark);
  for (let i = 0; i < 3; i++) box(2.32 + i * .12, 1.41, -5.98, .053, .045, .024, 'cream');

  // Workbench, service lamp, paper and inventory safe.
  block(3.78, -3.83, 2.62, 1.26);
  box(3.78, 1.02, -3.83, 2.65, .16, 1.24, 'wood');
  box(3.78, .9, -3.28, 2.63, .13, .11, 'rust');
  for (const x of [2.59, 4.97]) for (const z of [-4.34, -3.33]) box(x, .5, z, .105, 1, .1, 'graphite');
  box(4.48, .55, -3.83, .75, .76, .98, 'graphite');
  for (const y of [.31, .55, .79]) {
    box(4.48, y, -3.325, .72, .2, .06, 'rail');
    box(4.48, y + .012, -3.278, .26, .035, .05, 'cream');
  }
  for (const [x, z, angle] of [[2.64, -3.51, -.18], [2.7, -3.64, .08]]) {
    box(x, 1.113, z, .19, .024, .035, 'rust', scene, angle);
    box(x + .075, 1.114, z + .008, .038, .024, .023, 'cream', scene, angle);
  }
  box(3.42, 1.114, -4.19, .41, .052, .24, 'blue', scene, .06);
  box(3.42, 1.147, -4.19, .37, .019, .213, 'paper', scene, .06);
  box(3.43, 1.16, -4.174, .26, .013, .152, 'wood', scene, -.07);
  box(3.16, 1.11, -3.58, .64, .03, .46, 'paper', scene, -.12);
  sign(3.16, 1.128, -3.58, .58, .41, (ctx, w, h) => {
    ctx.fillStyle = '#cfb688';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4c3828';
    ctx.font = 'bold 35px monospace';
    ctx.fillText('JURNAL DE SERVICE', 30, 60);
    ctx.fillRect(30, 78, 450, 4);
    for (let i = 0; i < 7; i++) ctx.fillRect(30, 102 + i * 17, 420 - (i % 3) * 25, 2);
  }, { tilt: -Math.PI / 2, angle: -.12 });
  box(4.26, 1.43, -4.25, 1.06, .65, .075, 'black');
  for (const x of [3.774, 4.746]) box(x, 1.43, -3.952, .088, .65, .65, 'graphite');
  for (const y of [1.147, 1.713]) box(4.26, y, -3.952, .89, .084, .65, 'rail');
  box(4.26, 1.202, -3.883, .53, .027, .43, 'black');
  for (const x of [4.14, 4.38]) box(x, 1.241, -3.833, .052, .06, .14, 'rail');
  const safeDoor = new T.Group();
  safeDoor.position.set(3.77, 1.43, -3.60);
  scene.add(safeDoor);
  box(.49, 0, 0, .98, .56, .075, 'rail', safeDoor);
  label(.49, .10, .04, .74, .13, 'INVENTAR', { parent: safeDoor, font: 'bold 84px monospace' });
  for (let i = 0; i < 4; i++) box(.34 + i * .105, -.095, .047, .071, .075, .055, 'black', safeDoor);
  box(.49, 0, -.057, .83, .45, .058, 'graphite', safeDoor);
  const fuse = new T.Group();
  const fuseRest = new T.Vector3(4.26, 1.324, -3.825);
  const fuseLift = new T.Vector3(4.27, 1.67, -3.37);
  const fuseHand = new T.Vector3();
  const fuseAxis = [0, 0, Math.PI / 2];
  tube(0, 0, 0, .063, .36, 'orange', fuseAxis, fuse);
  for (const x of [-.171, .171]) tube(x, 0, 0, .073, .064, 'cream', fuseAxis, fuse);
  box(0, .005, .065, .11, .032, .015, amber, fuse);
  fuse.position.copy(fuseRest);
  scene.add(fuse);
  tube(2.82, 1.13, -4.16, .19, .055, 'black');
  tube(2.82, 1.47, -4.16, .031, .7, 'rust');
  tube(3, 1.82, -4.16, .027, .39, 'rust', [0, 0, Math.PI / 2]);
  tube(3.21, 1.75, -4.16, .25, .14, 'graphite');
  tube(3.21, 1.671, -4.16, .203, .02, amber);
  box(4.44, 1.9, -6.215, 1.45, .94, .13, 'graphite');
  const vent = 18;
  for (let i = 0; i < vent; i++) box(3.81 + i * .074, 1.9, -6.138, .035, .75, .035, 'rail');
  bolts(4.44, 1.9, -6.129, 1.31, .79, 'cream');
  label(4.38, 2.58, -6.278, 1.19, .26, 'VENTILAȚIE', { font: 'bold 83px monospace' });
  block(4.78, -.83, 1.02, 1.33);
  for (let i = 0; i < 2; i++) {
    const y = .27 + i * .46;
    box(4.78, y, -.85, .96, .48, 1.16, i ? 'wood' : 'rust');
    for (const z of [-1.34, -.36]) box(4.286, y, z, .06, .49, .12, 'rail');
    box(4.28, y, -.85, .045, .11, .44, 'graphite');
  }
  label(5.366, 2.14, -1.85, 1.12, .63, 'ACCES RESTRICȚIONAT', { angle: -Math.PI / 2, ink: '#e1b575', font: 'bold 65px monospace' });

  for (const [x, z, glow] of [[-3.5, -4.85, amber], [.85, -5.72, cyan], [-2, 1.7, amber]]) {
    box(x, 3.68, z, 1.43, .13, .31, 'graphite');
    box(x, 3.601, z, 1.19, .041, .132, glow);
    for (const dx of [-.52, -.27, 0, .27, .52]) box(x + dx, 3.572, z, .04, .06, .23, 'rail');
  }
  scene.add(new T.HemisphereLight(0xd3e3d0, 0x535849, 1.65));
  lamp(-3.45, 3.33, -4.9, 0xffc58a, 28, 10);
  lamp(.86, 3.42, -5.87, 0x90edcf, 36, 9);
  lamp(3.21, 1.59, -4.09, 0xffb26d, 9, 5.1);
  lamp(3.7, 2.8, -1.9, 0xf2bd83, 24, 9);
  lamp(-2.05, 3.33, 1.69, 0xe9bf8e, 25, 10);
  lamp(.85, 2.51, -7.42, 0x94ecd4, 6.5, 5.1);

  const targets = [
    { id: 'note', point: new T.Vector3(3.16, 1.13, -3.55), radius: .47 },
    { id: 'index', point: new T.Vector3(-3.48, 1.59, -6.15), radius: .75 },
    { id: 'cabinet', point: new T.Vector3(4.27, 1.43, -3.48), radius: .52, available: state => !state.cabinet },
    { id: 'fuse', point: new T.Vector3(4.26, 1.33, -3.58), radius: .37,
      available: state => state.fuse === 'available' && safeDoor.rotation.y < -1.8 },
    { id: 'power', point: new T.Vector3(-1.15, 1.48, -5.96), radius: .41 },
    { id: 'scanner', point: new T.Vector3(2.44, 1.53, -5.96), radius: .39 },
    { id: 'exit', point: new T.Vector3(.85, 1.48, -6.09), radius: .61 },
  ];

  shadeFloor(0, 13, [[3.3, -3.13, 4.2, 3.1, 'rgba(222,157,90,.17)'],
    [.85, -5.42, 3.64, 3.32, 'rgba(87,192,162,.17)']]);
  batchStatic([powerLed, scannerLed]);

  let pickupTime = 0;
  const pickupDuration = .64;
  function animate(dt, state, camera, reducedMotion) {
    door.rotation.y = T.MathUtils.damp(door.rotation.y, state.exitOpen ? 1.56 : 0, 4, dt);
    safeDoor.rotation.y = T.MathUtils.damp(safeDoor.rotation.y, state.cabinet ? -2.36 : 0, 5, dt);
    if (state.fuse === 'available' || state.fuse === 'missing') {
      pickupTime = 0;
      fuse.visible = state.fuse === 'available';
      fuse.position.copy(fuseRest);
      fuse.rotation.set(0, 0, 0);
    } else if (reducedMotion || pickupTime >= pickupDuration) {
      fuse.visible = false;
    } else {
      pickupTime += dt;
      const progress = Math.min(1, pickupTime / pickupDuration);
      fuse.visible = progress < 1;
      fuse.rotation.set(progress * .8, -progress * 1.3, progress * .6);
      if (progress < .48) {
        fuse.position.lerpVectors(fuseRest, fuseLift, T.MathUtils.smoothstep(progress, 0, .48));
      } else {
        camera.localToWorld(fuseHand.set(.32, -.7, -.63));
        fuse.position.lerpVectors(fuseLift, fuseHand, T.MathUtils.smoothstep(progress, .48, 1));
      }
    }
    powerLed.material = state.fuse === 'installed' ? cyan : red;
    scannerLed.material = state.unlocked ? cyan : state.fuse === 'installed' ? amber : dark;
  }

  return { scene, blockers, targets, animate, dispose, spawn: [.05, 3.65, .092], exit: .85,
    corridor, canPassExit: () => door.rotation.y > 1.2 };
}
