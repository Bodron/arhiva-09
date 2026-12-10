import * as T from 'three';
import { createRoomKit } from './room-kit';

const colors = {
  concrete: 0x434d59, ceiling: 0x333d48, floor: 0x4a5158, graphite: 0x18232d,
  rail: 0x566575, blue: 0x304a5a, rust: 0x705447, door: 0x334955,
  cream: 0xb9c3c5, orange: 0xc88b46, aisleStripe: 0x548c96, corridorWall: 0x252f36, raisedFloor: 0x505862,
};

export function createRelayRoom() {
  const kit = createRoomKit(colors, 0x171e2f, 0x161d2d);
  const { scene, box, tube, label, sign, lamp, block, blockers, shadeFloor, cable, bolts, cyan, amber, red, dark, batchStatic, dispose } = kit;
  const exit = 2.85;
  const corridor = { halfWidth: .88, widenAfterZ: -8.42, finishZ: -10.35 };
  const targets = [];
  const target = (id, x, y, z, radius) => targets.push({ id, point: new T.Vector3(x, y, z), radius });
  const litSign = { ink: '#d9f0f4', background: '#172935', glow: 0x495e64, font: 'bold 83px monospace' };
  const serviceSign = { ...litSign, ink: '#ffe1a6', background: '#382a20', glow: 0x66503b };

  box(0, -.12, 0, 11, .22, 13, 'raisedFloor');
  box(0, 3.87, 0, 11, .22, 13, 'ceiling');
  for (const x of [-5.5, 5.5]) box(x, 1.9, 0, .24, 3.8, 13, 'concrete');
  box(0, 1.9, 6.5, 11, 3.8, .24, 'concrete');
  box(-1.83, 1.9, -6.45, 7.34, 3.8, .26, 'concrete');
  box(4.68, 1.9, -6.45, 1.64, 3.8, .26, 'concrete');
  box(exit, 3.39, -6.45, 2.02, .83, .26, 'concrete');
  box(exit, -.12, -8.93, 2.55, .22, 5.32, 'floor');
  box(exit, 3.19, -8.93, 2.55, .2, 5.32, 'corridorWall');
  box(exit, -.12, -12.44, 2.06, .22, 1.75, 'corridorWall');
  box(exit, 3.01, -12.44, 2.06, .22, 1.75, 'graphite');
  box(exit, 1.49, -13.36, 2.06, 3, .18, 'black');
  for (const side of [-1, 1]) {
    const x = exit + side * 1.28;
    box(x, 1.6, -8.93, .19, 3.2, 5.32, 'corridorWall');
    box(exit + side * 1.02, 1.5, -12.44, .15, 3.01, 1.75, 'graphite');
    box(exit + side * 1.06, 1.46, -11.46, .24, 2.96, .27, 'rail');
    for (const z of [-7.62, -9.32, -10.9]) {
      box(x - side * .12, .72, z, .065, .28, .16, 'graphite');
      box(x - side * .161, .72, z, .026, .17, .1, amber);
    }
  }
  for (const z of [-6.83, -8.5, -10.18]) box(exit, 3.01, z, 2.55, .21, .16, 'rail');
  box(exit, 2.77, -11.46, 2.36, .39, .27, 'rail');
  label(exit, 2.77, -11.318, 1.43, .25, 'GALERIE TEHNICĂ', { ...serviceSign, font: 'bold 66px monospace' });

  for (const x of [-5.32, 5.32]) {
    box(x, .16, 0, .14, .32, 12.8, 'rail');
    box(x, 1.1, 0, .15, .1, 12.8, 'blue');
    for (const z of [-5.5, -2.85, .35, 3.6]) {
      box(x, 1.88, z, .26, 3.75, .32, 'graphite');
      box(x, 2.34, z, .29, .28, .57, 'rail');
    }
  }
  for (const z of [-5.5, -2.85, .35, 3.6]) {
    box(0, 3.56, z, 10.8, .32, .28, 'graphite');
    box(0, 3.71, z + .28, 10.8, .12, .09, 'rail');
  }
  for (const x of [-1.2, -.7, -.2, .3]) {
    tube(x, 3.37, -1.15, .053, 9.95, 'rail', [Math.PI / 2, 0, 0]);
    for (const z of [-5.4, -2.6, .64, 3.75]) box(x, 3.37, z, .13, .14, .11, 'rust');
  }
  for (const x of [-4.95, 4.95]) {
    tube(x, 3.1, 0, .09, 12.55, 'blue', [Math.PI / 2, 0, 0]);
  }
  for (const x of [1.3, 1.46]) {
    for (let i = 0; i < 10; i++) box(x, .002, 2.1 - i * .7, .048, .014, .32, 'aisleStripe');
  }
  for (let i = 0; i < 7; i++) box(-2.18, .003, 1.8 - i * .68, .076, .015, .27, 'orange');
  for (const [x, width, name] of [[-3.72, 1.9, 'PANOU ELECTRIC'], [3.82, 1.77, 'PUNCT DE SERVICE']]) {
    box(x, 2.67, .315, width + .07, .36, .076, 'graphite');
    for (const dx of [-.55, .55]) tube(x + dx, 3.14, .315, .024, .63, 'rail');
    label(x, 2.67, .36, width, .31, name, serviceSign);
  }

  // Transformer enclosure and its illuminated bus bars.
  block(-.62, -1.53, 2.13, 2.22);
  box(-.62, .1, -1.53, 2.17, .2, 2.25, 'rail');
  box(-.62, 1.32, -1.53, 1.82, 2.53, 1.94, 'graphite');
  box(-.62, 2.6, -1.53, 2.08, .17, 2.18, 'rail');
  for (const x of [-1.59, .35]) for (const z of [-2.57, -.49]) box(x, 1.35, z, .09, 2.64, .1, 'rail');
  const bus = [];
  for (const x of [-1.17, -.83, -.48, -.14]) {
    tube(x, 1.44, -.51, .075, 1.35, 'rust');
    for (let i = 0; i < 7; i++) tube(x, .91 + i * .17, -.51, .126, .031, 'rail');
    tube(x, 2.97, -1.53, .047, .72, 'rail');
    bus.push(box(x, 2.2, -.52, .11, .07, .07, dark));
  }
  for (const x of [-1.36, .13]) {
    box(x, 2.36, -.49, .15, .22, .09, 'rail');
    for (const offset of [-.08, .08]) tube(x, 2.37 + offset, -.431, .021, .021, 'cream', [Math.PI / 2, 0, 0]);
  }
  bolts(-.62, 1.31, -.48, 1.62, 1.95);
  for (const side of [-1, 1]) {
    const x = -.62 + side * .934;
    for (let i = 0; i < 9; i++) box(x, .55 + .086 * i, -1.58, .026, .019, 1.18, 'rail');
  }
  cable([[-3.62, 2.31, -.87], [-3.62, 3.13, -.87], [-3.41, 3.34, -.87], [-1.2, 3.34, -.87], [-1.2, 3.34, -1.53]], .037, 'rust');
  cable([[.34, 2.62, -1.53], [.34, 3.19, -1.53], [.56, 3.39, -1.53], [3.9, 3.39, -1.53], [4.25, 3.35, -1.86], [4.25, 3.35, -2.73],
    [4.25, 3.18, -2.95], [4.25, 1.63, -2.95]], .039, 'blue');
  label(-.62, 2.42, -.48, 1.3, .23, 'TRANSFORMATOR', { ...litSign, font: 'bold 64px monospace' });
  for (let i = 0; i < 12; i++) box(-1.69 + i * .194, .016, -.23, .085, .019, .25, 'orange', scene, -.37);

  // Breaker station, switching manual and the surveillance desk.
  block(-3.62, -.84, 2, .64);
  box(-3.62, 1.19, -.84, 2, 2.23, .62, 'graphite');
  box(-3.62, 1.56, -.505, 1.89, 1.18, .07, 'blue');
  bolts(-3.62, 1.56, -.456, 1.72, .99, 'cream');
  label(-3.62, 2.078, -.458, 1.57, .14, 'COMUTARE', { ...litSign, font: 'bold 99px monospace' });
  const switches = [];
  for (let i = 0; i < 4; i++) {
    const x = -4.22 + i * .4;
    box(x, 1.49, -.454, .245, .45, .053, 'black');
    const handle = box(x, 1.37, -.412, .153, .127, .072, 'rail');
    box(x, 1.82, -.444, .159, .075, .036, 'black');
    const led = box(x, 1.82, -.419, .107, .037, .023, dark);
    switches.push({ handle, led });
  }
  sign(-3.62, 1.934, -.454, 1.6, .125, (ctx, width, height) => {
    ctx.fillStyle = '#21343d';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#e1f0f2';
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [index, letter] of [...'ABCD'].entries()) ctx.fillText(letter, (index + .5) * width / 4, height / 2);
  }, { width: 512, height: 56, glow: 0x53656a });
  target('breakers', -3.62, 1.55, -.39, .7);
  box(-4.91, 1.6, -.83, .37, .63, .25, 'orange');
  label(-4.91, 1.61, -.698, .32, .5, 'MANUAL', { ink: '#fedfac', background: '#443123', font: 'bold 71px monospace' });
  target('manual', -4.91, 1.61, -.67, .34);

  block(3.76, .93, 2.65, .92);
  box(3.76, 1.01, .93, 2.65, .13, .94, 'rail');
  for (const x of [2.54, 4.98]) for (const z of [.55, 1.31]) box(x, .49, z, .11, .96, .1, 'graphite');
  box(4.49, 1.28, .72, .9, .43, .58, 'graphite');
  label(4.49, 1.35, 1.014, .69, .22, 'SERVICE', serviceSign);
  box(4.49, 1.42, .73, .32, .04, .29, 'rail');
  for (const [x, z, angle] of [[3.97, 1.12, .29], [4.14, 1.21, -.07]]) {
    box(x, 1.093, z, .24, .026, .047, 'rail', scene, angle);
    box(x - .093, 1.103, z + .019, .074, .04, .079, 'graphite', scene, angle);
  }
  box(4.94, 1.145, 1.17, .195, .13, .2, 'blue');
  box(4.94, 1.215, 1.17, .142, .021, .147, 'black');
  box(3.21, 1.082, 1.06, .75, .027, .55, 'orange');
  box(3.22, 1.105, 1.08, .65, .029, .46, 'paper');
  label(3.22, 1.121, 1.08, .6, .42, 'RAPORT', { tilt: -Math.PI / 2, ink: '#392718', background: '#e6ca96', font: 'bold 92px monospace' });
  tube(2.84, 1.11, .67, .16, .06, 'graphite');
  tube(2.84, 1.47, .67, .032, .69, 'rail');
  tube(3.01, 1.8, .67, .032, .37, 'rail', [0, 0, Math.PI / 2]);
  tube(3.2, 1.77, .67, .18, .095, 'graphite');
  tube(3.2, 1.716, .67, .148, .014, amber);
  target('report', 3.22, 1.11, 1.15, .46);

  // The three relay stations occupy separate aisles.
  const relayLeds = [];
  for (const [id, x, z] of [['r1', -3.7, -4.68], ['r2', -.68, -5.74], ['r3', 4.25, -2.71]]) {
    block(x, z, 1.17, .67);
    box(x, .63, z, 1.13, 1.26, .65, 'blue');
    box(x, .16, z, 1.18, .19, .69, 'rail');
    for (let i = 0; i < 5; i++) box(x, .48 + .088 * i, z + .329, .61, .025, .018, 'graphite');
    box(x, 1.49, z, 1.04, .58, .62, 'graphite');
    box(x, 1.806, z, 1.12, .078, .68, 'rail');
    box(x, 1.4, z + .323, .84, .32, .04, 'rail');
    bolts(x, 1.45, z + .354, .90, .39, 'cream');
    label(x, 1.65, z + .329, .88, .236, id.toUpperCase(), { ...litSign, font: 'bold 133px monospace' });
    relayLeds.push([id, box(x, 1.415, z + .354, .32, .07, .029, dark)]);
    for (const dx of [-.28, .28]) box(x + dx, 1.416, z + .35, .044, .045, .023, 'cream');
    target(id, x, 1.51, z + .362, .48);
  }
  box(-2.21, 1.67, -6.25, 1.01, .91, .12, 'rail');
  label(-2.21, 1.67, -6.183, .91, .82, 'CALIBRARE', { ink: '#432c1d', background: '#e1c48d', font: 'bold 83px monospace' });
  target('calibration', -2.21, 1.67, -6.15, .51);
  label(-2.45, 2.83, -6.276, 3.72, .32, 'STAȚIA DE RELEE / 02', litSign);

  // Exit airlock and console.
  const doorLeds = [];
  for (const x of [exit - .99, exit + .99]) {
    box(x, 1.41, -6.27, .18, 2.82, .35, 'rail');
    doorLeds.push(box(x, 1.68, -6.079, .045, 1.87, .035, red));
  }
  box(exit, 2.82, -6.28, 2.15, .23, .35, 'rail');
  const door = new T.Group();
  door.position.set(exit - .91, 0, -6.29);
  scene.add(door);
  box(.91, 1.4, 0, 1.81, 2.76, .16, 'door', door);
  box(.91, 1.43, .086, 1.53, 2.51, .04, 'blue', door);
  for (const y of [.54, 2.17]) box(.91, y, .117, 1.55, .08, .04, 'rail', door);
  label(.91, 1.54, .118, .93, .45, '02', { ...litSign, parent: door, font: 'bold 132px monospace' });
  label(exit, 3.09, -6.1, 1.64, .24, 'ECLUZĂ', litSign);
  target('exit', exit, 1.52, -6.12, .61);
  box(1.27, 1.61, -6.2, .75, .89, .25, 'rail');
  box(1.27, 1.61, -6.055, .61, .74, .06, 'graphite');
  label(1.27, 1.73, -6.019, .49, .26, 'ACCES', litSign);
  const consoleLed = box(1.27, 1.46, -6.008, .28, .05, .025, dark);
  target('access', 1.27, 1.61, -5.98, .42);
  for (let i = 0; i < 7; i++) box(1.91 + i * .28, .005, -5.67, .11, .025, .34, 'orange', scene, .35);

  const strips = [[-3.6, .72, amber], [.4, 1.34, cyan], [2.53, -4.85, cyan], [3.3, .29, amber]];
  for (const [x, z, material] of strips) {
    box(x, 3.68, z, 1.78, .17, .28, 'graphite');
    box(x, 3.587, z, 1.53, .03, .12, material);
  }
  scene.add(new T.HemisphereLight(0xdbe8fa, 0x84828c, 1.78));
  lamp(-3.74, 3.37, .78, 0xffcea1, 26, 8.8);
  lamp(.35, 3.35, 1.34, 0xc7ddfc, 26, 10);
  lamp(2.63, 3.4, -4.86, 0xb0e1f0, 26, 10);
  lamp(3.25, 1.64, .75, 0xffd2a1, 8, 5);
  lamp(-2.41, 3.14, -4.84, 0xb6cdee, 25, 9);
  lamp(exit, 2.36, -8.6, 0xfad5a0, 10, 5.5);

  shadeFloor(0, 13, [[3.5, 1.24, 3.29, 3.0, 'rgba(245,181,108,.19)'],
    [2.75, -5.17, 3.63, 3.72, 'rgba(113,191,221,.17)'], [-3.65, -.84, 4, 4, 'rgba(222,150,96,.11)']]);
  batchStatic([...bus, ...switches.flatMap(({ handle, led }) => [handle, led]), ...relayLeds.map(([, mesh]) => mesh), consoleLed, ...doorLeds]);
  function animate(dt, state) {
    door.rotation.y = T.MathUtils.damp(door.rotation.y, state.exitOpen ? 1.56 : 0, 4, dt);
    bus.forEach(mesh => { mesh.material = state.powered ? cyan : dark; });
    switches.forEach(({ handle, led }, index) => {
      const engaged = state.switches?.[index];
      handle.position.y = T.MathUtils.damp(handle.position.y, engaged ? 1.59 : 1.37, 15, dt);
      led.material = engaged ? amber : dark;
    });
    for (const [id, mesh] of relayLeds) mesh.material = state.readings?.includes(id) ? cyan : state.powered ? amber : dark;
    consoleLed.material = state.unlocked ? cyan : state.readings?.length === 3 ? amber : dark;
    doorLeds.forEach(mesh => { mesh.material = state.unlocked ? cyan : red; });
  }
  return { scene, blockers, targets, animate, dispose, spawn: [.41, 4.52, -.05], exit,
    corridor, canPassExit: () => door.rotation.y > 1.2 };
}
