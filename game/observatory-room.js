import * as T from 'three';
import { createRoomKit } from './room-kit';
import { stations } from './observatory-puzzle.mjs';

const colors = {
  concrete: 0x494250, ceiling: 0x302e3b, floor: 0x44454e, graphite: 0x222835,
  rail: 0x606774, door: 0x32445a, brass: 0x8c653b, violet: 0x423d5d,
  blue: 0x2f4770, orange: 0xb88036, corridor: 0x202b38, raisedFloor: 0x465060,
};

export function createObservatoryRoom() {
  const { scene, box, tube, label, sign, lamp, blockers, block, shadeFloor, cable, bolts, cyan, amber, red, dark, batchStatic, dispose } =
    createRoomKit(colors, 0x151a2a, 0x141927);
  const targets = [];
  const consoleX = 2.92;
  const inner = { x: .3, z: -6.4 };
  const outer = { x: 1.38, z: -16.52 };
  const caption = { ink: '#eadbc0', background: '#2b242d', glow: 0x615249, font: 'bold 81px monospace' };
  const instrument = { ink: '#d0e7fb', background: '#172743', glow: 0x4d667e, font: 'bold 95px monospace' };
  const paper = { background: '#dbbd89', ink: '#483327', font: 'bold 84px monospace' };
  const target = (id, x, y, z, radius, facingZ = 1, available) =>
    targets.push({ id, point: new T.Vector3(x, y, z), radius, facingZ, available });

  function wallWithDoor({ x, z }) {
    const gap = 2.12;
    box((-5.5 + x - gap / 2) / 2, 1.9, z, x - gap / 2 + 5.5, 3.8, .24, 'concrete');
    box((5.5 + x + gap / 2) / 2, 1.9, z, 5.5 - x - gap / 2, 3.8, .24, 'concrete');
    box(x, 3.38, z, gap, .84, .24, 'concrete');
    for (const side of [-1, 1]) box(x + side * .99, 1.43, z + .06, .14, 2.86, .34, 'rail');
    box(x, 2.83, z + .06, 2.15, .22, .33, 'rail');
    box(x, .015, z + .06, 1.87, .03, .42, 'brass');
  }

  box(0, -.12, -.17, 11, .22, 13.06, 'floor');
  box(0, -.12, -11.46, 11, .22, 10.15, 'raisedFloor');
  box(0, 3.87, -5, 11, .22, 23.1, 'ceiling');
  for (const x of [-5.5, 5.5]) {
    box(x, 1.9, -5, .22, 3.8, 23.15, 'concrete');
    box(x * .973, .17, -5, .11, .32, 23.1, 'graphite');
  }
  box(0, 1.9, 6.46, 11, 3.8, .23, 'concrete');
  wallWithDoor(inner);
  wallWithDoor(outer);
  for (const z of [3.45, .25, -2.95, -6.1, -8.9, -12.2, -15.35]) {
    box(0, 3.56, z, 10.82, .27, .2, 'graphite');
    for (const x of [-5.31, 5.31]) box(x, 1.94, z, .19, 3.73, .3, 'rail');
  }

  function gate(config, name, id, surface, opens) {
    const { x, z } = config;
    const door = new T.Group();
    door.position.set(x, 0, z + .14);
    scene.add(door);
    box(0, 1.4, 0, 1.91, 2.72, .135, surface, door);
    box(0, 1.5, .077, 1.66, 1.48, .029, 'graphite', door);
    for (const y of [.49, 2.38]) box(0, y, .077, 1.68, .07, .03, 'rail', door);
    label(0, 1.62, .099, .69, .37, id, { ...instrument, parent: door, font: 'bold 125px monospace' });
    label(x, 3.05, z + .153, 1.89, .27, name, caption);
    const led = box(x, 2.73, z + .239, 1.64, .057, .059, red);
    return {
      led,
      open: () => door.position.x < x - 1.66,
      animate(dt, state) {
        door.position.x = T.MathUtils.damp(door.position.x, opens(state) ? x - 1.99 : x, 5, dt);
        led.material = opens(state) ? cyan : red;
      },
    };
  }

  const divider = gate(inner, 'SALA DE OBSERVAȚIE', '02', 'violet', state => state.aligned);
  const exit = gate(outer, 'EVACUARE', 'IEȘIRE', 'door', state => state.exitOpen);
  target('partition', inner.x, 1.45, inner.z + .32, .64, 1, state => !state.aligned);
  target('exit', outer.x, 1.45, outer.z + .32, .63);

  function desk(x, z, w = 2.15) {
    block(x, z, w, .98);
    box(x, 1.01, z, w, .14, .99, 'wood');
    for (const dx of [-w / 2 + .11, w / 2 - .11]) for (const dz of [-.36, .36]) {
      box(x + dx, .48, z + dz, .11, .96, .11, 'graphite');
    }
    box(x, .77, z - .36, w - .14, .12, .11, 'rail');
  }

  function wallDocument(id, x, y, z, name, w, facingZ = 1) {
    box(x, y, z, w + .09, .76, .11, 'rail');
    label(x, y, z + facingZ * .059, w, .67, name,
      { ...paper, angle: facingZ < 0 ? Math.PI : 0 });
    target(id, x, y, z + facingZ * .075, Math.min(.62, w * .51), facingZ);
  }

  desk(3.57, 1.08);
  box(4.15, 1.093, .99, .61, .024, .57, 'violet');
  for (const [x, z, r] of [[4.17, .88, .12], [4.31, 1.12, .085]]) {
    tube(x, 1.129, z, r, .046, 'brass');
    tube(x, 1.156, z, r * .74, .02, 'blue');
  }
  box(4.02, 1.118, 1.23, .17, .029, .033, 'cream', scene, -.2);
  box(3.53, 1.092, 1.19, .7, .034, .49, 'paper');
  label(3.53, 1.112, 1.19, .63, .4, 'REGISTRU', { ...paper, tilt: -Math.PI / 2 });
  target('balance', 3.53, 1.12, 1.25, .5, 0);
  wallDocument('ratio', -3.94, 1.61, -1.72, 'MULTIPLICATOR', 1.12);
  wallDocument('offset', -3.61, 1.61, -6.239, 'CARNET DE SERVICE', 1.29);
  label(-3.52, 2.65, -6.269, 2.67, .33, 'ATELIER OPTIC', caption);
  box(-3.71, 1.13, -1.85, 2.64, 2.21, .21, 'graphite');
  for (const y of [.45, .85]) box(-3.7, y, -1.729, 2.27, .22, .11, 'rail');
  block(-3.71, -1.85, 2.64, .21);

  // The central lens rack visually separates the work areas.
  block(-.63, -2.55, 1.86, 1.47);
  box(-.63, .62, -2.55, 1.84, 1.23, 1.45, 'violet');
  box(-.63, 1.28, -2.55, 1.98, .14, 1.53, 'rail');
  for (const x of [-1.17, -.65, -.12]) {
    tube(x, 1.57, -2.56, .218, .26, 'brass', [Math.PI / 2, 0, 0]);
    tube(x, 1.57, -2.402, .164, .036, 'blue', [Math.PI / 2, 0, 0]);
    box(x, 1.42, -2.56, .104, .18, .45, 'graphite');
  }
  for (let i = 0; i < 9; i++) box(-1.55 + i * .225, .003, -1.61, .115, .017, .27, 'orange', scene, -.43);

  box(consoleX, 1.15, -5.95, 1.63, 2.29, .57, 'graphite');
  box(consoleX, 1.59, -5.642, 1.41, 1.06, .065, 'violet');
  bolts(consoleX, 1.59, -5.596, 1.28, .92, 'brass');
  label(consoleX, 1.99, -5.603, 1.24, .19, 'CONSOLĂ OPTICĂ', instrument);
  const needles = [];
  for (const [i, letter] of [...'ABC'].entries()) {
    const x = consoleX - .43 + i * .43;
    tube(x, 1.54, -5.58, .148, .063, 'brass', [Math.PI / 2, 0, 0]);
    const needle = box(x, 1.54, -5.532, .025, .205, .035, 'cream');
    needles.push(needle);
    label(x, 1.27, -5.605, .24, .18, letter, { ...instrument, font: 'bold 114px monospace' });
  }
  const opticLight = box(consoleX, 1.11, -5.6, .83, .046, .039, red);
  block(consoleX, -5.95, 1.63, .57);
  target('optics', consoleX, 1.54, -5.5, .68);

  box(4.56, 2.02, -6.27, 1.46, 1.23, .102, 'rail');
  sign(4.56, 2.02, -6.214, 1.35, 1.12, (ctx, w, h) => {
    ctx.fillStyle = '#273244';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#647a91';
    ctx.strokeRect(15, 15, w - 30, h - 30);
    ctx.font = 'bold 27px monospace';
    ctx.fillStyle = '#d3dfde';
    ctx.fillText('SECȚIUNE OPTICĂ', 35, 57);
    ctx.strokeStyle = '#9db0bb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(39, 180);
    ctx.lineTo(w - 37, 180);
    ctx.stroke();
    for (const [x, width, size] of [[149, 36, 80], [274, 20, 65], [379, 28, 48]]) {
      ctx.beginPath();
      ctx.ellipse(x, 180, width, size, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e0b06f';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(56, 180 + side * 55);
      ctx.lineTo(148, 180 + side * 55);
      ctx.lineTo(299, 180 - side * 26);
      ctx.lineTo(444, 180);
      ctx.stroke();
    }
  }, { height: 320 });
  bolts(4.56, 2.02, -6.202, 1.27, 1.05, 'brass');
  for (const y of [.76, 1.08]) {
    box(4.54, y, -6.151, 1.24, .058, .278, 'rail');
    for (const [index, x] of [4.16, 4.54, 4.92].entries()) {
      tube(x, y + .092, -6.146, .098 + index * .014, .116, index === 1 ? 'brass' : 'graphite');
      tube(x, y + .156, -6.146, .074 + index * .014, .025, 'blue');
    }
  }

  // The next room is lit from a star chart and connected receiver outlets.
  box(-2.58, 2.58, -16.434, 3.84, 1.25, .079, 'rail');
  sign(-2.58, 2.58, -16.39, 3.74, 1.16, (ctx, w, h) => {
    ctx.fillStyle = '#17233d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7493b1';
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = '#3a5271';
    ctx.lineWidth = 1;
    for (let x = 31; x < w - 15; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 36);
      ctx.lineTo(x, h - 16);
      ctx.stroke();
    }
    for (let y = 37; y < h - 10; y += 22) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#c5d5e9';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('CÂMP STELAR / OBSERVATOR', 23, 26);
    for (let i = 0; i < 38; i++) {
      const x = 21 + (i * 73 + i * i * 13) % (w - 42);
      const y = 19 + (i * 37 + i * i * 23) % (h - 38);
      ctx.fillStyle = i % 4 ? '#8baac2' : '#ffe2a1';
      ctx.fillRect(x, y, i % 4 ? 2 : 4, i % 4 ? 2 : 4);
    }
    for (const shape of [[[55,115],[92,103],[122,79],[153,100],[183,64]], [[232,124],[262,155],[301,133],[314,86],[272,73]], [[358,120],[399,110],[429,132],[468,98]]]) {
      ctx.strokeStyle = '#739ac4';
      ctx.beginPath();
      shape.forEach(([x,y], index) => index ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.stroke();
      ctx.fillStyle = '#ffe3a8';
      for (const [x,y] of shape) ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }, { width: 512, height: 192, glow: 0x526979 });
  wallDocument('survey', -3.79, 1.58, -8.28, 'ORIENTARE', 1.04);
  wallDocument('routeLog', 4.57, 1.58, -14.67, 'URMĂRIRE', 1.05);
  wallDocument('atlas', -3.65, 1.47, -16.373, 'ATLAS', 1.16);
  for (const [x, z] of [[-3.79, -8.39], [4.57, -14.78]]) {
    box(x, 1.36, z, 1.25, 2.69, .106, 'violet');
    block(x, z, 1.25, .14);
  }

  const position = {
    west: [-3.71, -10.30, 1], south: [2.86, -7.35, -1],
    east: [3.83, -10.83, 1], north: [-.77, -15.76, 1],
  };
  const receiverLeds = [];
  for (const [id, { letter, name }] of Object.entries(stations)) {
    const [x, z, facing] = position[id];
    block(x, z, 1.15, .62);
    box(x, .63, z, 1.13, 1.26, .62, 'blue');
    box(x, 1.46, z, 1.1, .52, .61, 'graphite');
    box(x, 1.76, z, 1.18, .095, .68, 'rail');
    if (facing === 1) bolts(x, 1.47, z + .317, .96, .41, 'brass');
    label(x, 1.53, z + facing * .316, .92, .25, `${letter} / ${name.toUpperCase()}`,
      { ...instrument, angle: facing < 0 ? Math.PI : 0 });
    receiverLeds.push([id, box(x, 1.27, z + facing * .331, .58, .05, .039, dark)]);
    target(id, x, 1.5, z + facing * .369, .51, facing);
    for (let i = 0; i < 5; i++) box(x - .4 + i * .2, .01, z + facing * .52, .106, .02, .2, 'brass');
  }

  block(0, -11.84, 1.98, 1.85);
  tube(0, .21, -11.84, .91, .4, 'graphite');
  tube(0, .09, -11.84, .96, .06, 'rail');
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    tube(Math.cos(angle) * .78, .429, -11.84 + Math.sin(angle) * .78, .027, .034, 'brass');
  }
  tube(0, .56, -11.84, .56, .35, 'rail');
  tube(0, 1.19, -11.84, .24, 1.15, 'brass');
  const axis = new T.Vector3(0, 1, 0).applyEuler(new T.Euler(1.02, 0, -.31));
  const scopeCenter = new T.Vector3(0, 1.98, -11.84);
  function scopeRing(distance, radius, length, material) {
    const { x, y, z } = scopeCenter.clone().addScaledVector(axis, distance);
    tube(x, y, z, radius, length, material, [1.02, 0, -.31]);
  }
  scopeRing(0, .34, 2.18, 'blue');
  scopeRing(-.99, .365, .17, 'rail');
  scopeRing(-1.14, .21, .24, 'graphite');
  scopeRing(-1.29, .237, .08, 'brass');
  scopeRing(.16, .364, .13, 'rail');
  scopeRing(.68, .374, .075, 'brass');
  scopeRing(1.07, .443, .26, 'graphite');
  scopeRing(1.184, .446, .054, 'brass');
  scopeRing(1.216, .388, .029, 'black');
  const objectiveLens = scopeCenter.clone().addScaledVector(axis, 1.234);
  const image = sign(objectiveLens.x, objectiveLens.y, objectiveLens.z, .71, .71, (ctx, w) => {
    const glass = ctx.createRadialGradient(w * .37, w * .27, 0, w * .53, w * .51, w * .57);
    glass.addColorStop(0, '#bee6ee');
    glass.addColorStop(.18, '#65a1b1');
    glass.addColorStop(.4, '#355e86');
    glass.addColorStop(.79, '#181d40');
    glass.addColorStop(1, '#060a17');
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w * .476, 0, Math.PI * 2);
    ctx.fillStyle = glass;
    ctx.fill();
    ctx.strokeStyle = '#8aa9bfc0';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, { width: 192, height: 192, transparent: true });
  image.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), axis);
  for (const x of [-.82, .82]) {
    for (let i = 0; i < 12; i++) box(x, .004, -7.38 - i * .71, .05, .015, .32, 'brass');
  }

  const printerX = -3.57;
  const printerZ = -12.73;
  desk(printerX, printerZ, 1.72);
  box(printerX, 1.35, printerZ, 1.22, .56, .6, 'graphite');
  label(printerX, 1.54, printerZ + .31, 1.03, .15, 'IMPRIMANTĂ', instrument);
  box(printerX, 1.32, printerZ + .32, .68, .09, .045, 'black');
  const printerLed = box(printerX, 1.19, printerZ + .321, .28, .04, .05, dark);
  const slip = box(printerX, 1.265, printerZ + .29, .49, .026, .34, 'paper');
  target('printer', printerX, 1.39, printerZ + .355, .54, 1, state => !state.calibrated || state.clues.includes('slip'));

  box(3.28, 1.55, -16.31, .88, .98, .24, 'rail');
  box(3.28, 1.55, -16.177, .72, .84, .055, 'graphite');
  bolts(3.28, 1.55, -16.136, .62, .74, 'brass');
  label(3.28, 1.71, -16.142, .61, .24, 'EVACUARE', instrument);
  const finalLed = box(3.28, 1.33, -16.133, .43, .08, .04, red);
  target('final', 3.28, 1.55, -16.1, .49);
  target('slip', printerX, 1.28, printerZ + .46, .39, 1,
    state => state.calibrated && !state.clues.includes('slip') && slip.position.z > printerZ + .41);

  box(outer.x, -.12, -18.46, 2.5, .22, 3.9, 'corridor');
  box(outer.x, 3.03, -18.46, 2.5, .19, 3.9, 'corridor');
  box(outer.x, 1.5, -20.47, 2.5, 3.1, .18, 'black');
  for (const x of [outer.x - 1.17, outer.x + 1.17]) {
    box(x, 1.5, -18.49, .19, 3.1, 3.92, 'corridor');
    for (const z of [-17.41, -18.75, -19.92]) box(x + (x < outer.x ? .112 : -.112), .61, z, .04, .06, .25, amber);
  }

  for (const [x, z, light] of [[-3.4, -.4, amber], [3.42, 1.04, amber], [1.25, -4.6, cyan], [-.8, -8.1, cyan], [1.6, -13.1, cyan]]) {
    box(x, 3.67, z, 1.49, .16, .27, 'graphite');
    box(x, 3.575, z, 1.27, .04, .122, light);
  }
  scene.add(new T.HemisphereLight(0xd6def4, 0x797583, 2.0));
  lamp(-3.53, 3.27, -.42, 0xffc28b, 25, 9);
  lamp(3.4, 3.25, 1.09, 0xffd4a5, 26, 8);
  lamp(1.18, 3.25, -4.61, 0xc9d6fc, 28, 10);
  lamp(-.79, 3.22, -8.16, 0xa3c7ff, 28, 10);
  lamp(1.58, 3.27, -13.18, 0x99ccff, 32, 10);
  lamp(-3.58, 2.93, -14.62, 0xc1a8ff, 19, 8);
  lamp(outer.x, 2.35, -17.63, 0xffcb87, 9, 5);

  cable([[3.28, 2.04, -16.29], [3.28, 2.55, -16.29], [3.07, 2.82, -16.29],
    [2.59, 2.82, -16.29]], .025, 'brass');
  shadeFloor(-.17, 13.06, [[3.48, 1.46, 4.1, 4.04, 'rgba(236,160,93,.16)'],
    [1.2, -5.1, 4.8, 4, 'rgba(142,143,223,.12)']]);
  shadeFloor(-11.46, 10.15, [[0, -11.2, 4.8, 4.35, 'rgba(100,139,237,.20)'],
    [-3.68, -14.64, 3.6, 3.55, 'rgba(183,143,226,.15)']]);
  batchStatic([...needles, opticLight, ...receiverLeds.map(([, mesh]) => mesh), printerLed, slip, finalLed, divider.led, exit.led]);
  function animate(dt, state) {
    divider.animate(dt, state);
    exit.animate(dt, state);
    needles.forEach((needle, index) => {
      needle.rotation.z = T.MathUtils.damp(needle.rotation.z, -((state.dials?.[index] ?? 1) - 3.5) * .48, 10, dt);
    });
    opticLight.material = state.aligned ? cyan : red;
    receiverLeds.forEach(([id, mesh]) => { mesh.material = state.route?.includes(id) ? cyan : dark; });
    printerLed.material = state.calibrated ? amber : dark;
    slip.visible = state.calibrated && !state.clues?.includes('slip');
    slip.position.z = T.MathUtils.damp(slip.position.z, state.calibrated ? printerZ + .45 : printerZ + .19, 4, dt);
    finalLed.material = state.unlocked ? cyan : state.calibrated ? amber : red;
  }

  function blocked(x, z, state) {
    if (x < -5.05 || x > 5.05 || z > 6.06) return true;
    if (z > -6.80 && z < -5.98 && (!state.aligned || !divider.open() || Math.abs(x - inner.x) > .66)) return true;
    if (z < -16.10 && (!state.exitOpen || !exit.open() || Math.abs(x - outer.x) > (z < -17.05 ? .82 : .65))) return true;
    return false;
  }

  function canInspect(target, player) {
    return (target.point.z < inner.z) === (player.z < inner.z);
  }

  return { scene, blockers, targets, animate, dispose, blocked, canInspect,
    spawn: [.37, 4.92, -.04], corridor: { finishZ: -19.5 } };
}
