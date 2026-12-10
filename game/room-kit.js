import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintSurface } from './room-textures';

const palette = {
  concrete: 0x333b38, ceiling: 0x272d2a, floor: 0x343937, graphite: 0x171f1e,
  rail: 0x47504a, rust: 0x6d4c32, door: 0x263532, black: 0x101716,
  cream: 0xb8a075, orange: 0xca8240, wood: 0x563b27, paper: 0xdcc49a,
  blue: 0x45625e, red: 0x743f2d,
};

function texture(draw, width = 512, height = width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createRoomKit(colors = {}, atmosphere = 0x151d1b, background = 0x141c1a) {
  const scene = new T.Scene();
  scene.background = new T.Color(background);
  scene.fog = new T.FogExp2(atmosphere, 0.032);
  const cube = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1, 1, 1, 12);
  const plane = new T.PlaneGeometry();
  const materialTextures = {
    concrete: ['concrete', 3.1], ceiling: ['concrete', 3.1], wainscot: ['concrete', 3.1],
    corridorWall: ['concrete', 3.1], corridor: ['concrete', 2.8],
    floor: ['tile', 1.18], corridorFloor: ['tile', 1.18], raisedFloor: ['rubber', 1.14],
    door: ['paint'], blue: ['paint'], violet: ['paint'], graphite: ['paint'],
    rail: ['steel'], rust: ['steel'], brass: ['steel'], wood: ['wood'],
  };
  const textures = new Map();
  const materials = Object.fromEntries(Object.entries({ ...palette, ...colors }).map(([name, color]) => {
    const [type, tileSize] = materialTextures[name] ?? [];
    if (type && !textures.has(type)) {
      const map = texture((ctx, size) => paintSurface(ctx, size, type, 43 + type.length * 17), 256);
      if (tileSize) map.wrapS = map.wrapT = T.RepeatWrapping;
      textures.set(type, map);
    }
    const map = textures.get(type) ?? null;
    const material = new T.MeshStandardMaterial({ color, map, roughness: type === 'steel' ? .67 : .83, metalness: type === 'steel' ? .18 : 0 });
    if (tileSize) material.userData.tileSize = tileSize;
    return [name, material];
  }));
  const cyan = new T.MeshBasicMaterial({ color: 0x80ddc3 });
  const amber = new T.MeshBasicMaterial({ color: 0xffcb85 });
  const red = new T.MeshBasicMaterial({ color: 0xec8751 });
  const dark = new T.MeshBasicMaterial({ color: 0x20302a });
  const materialOf = material => typeof material === 'string' ? materials[material] : material;
  function piece(geometry, position, scale, material, parent = scene, rotation = [0, 0, 0]) {
    const mesh = new T.Mesh(geometry, materialOf(material));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    parent.add(mesh);
    return mesh;
  }
  const box = (x, y, z, w, h, d, m, parent = scene, angle = 0) => piece(cube, [x, y, z], [w, h, d], m, parent, [0, angle, 0]);
  const tube = (x, y, z, r, length, m, rotation, parent = scene) => piece(cylinder, [x, y, z], [r, length, r], m, parent, rotation);
  function sign(x, y, z, w, h, draw, options = {}) {
    const map = texture(draw, options.width ?? 512, options.height ?? 256);
    const material = options.transparent
      ? new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
      : new T.MeshStandardMaterial({ map, roughness: 0.91, emissive: options.glow ?? 0, emissiveMap: options.glow ? map : null });
    return piece(plane, [x, y, z], [w, h, 1], material, options.parent, [options.tilt ?? 0, options.angle ?? 0, 0]);
  }
  function label(x, y, z, w, h, words, options = {}) {
    return sign(x, y, z, w, h, (ctx, a, b) => {
      ctx.fillStyle = options.background ?? '#212a26';
      ctx.fillRect(0, 0, a, b);
      ctx.strokeStyle = options.ink ?? '#ad9972';
      ctx.lineWidth = 5;
      ctx.strokeRect(16, 16, a - 32, b - 32);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = options.font ?? 'bold 68px monospace';
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillText(words, a / 2, b / 2 + 3, a - 58);
    }, options);
  }
  function lamp(x, y, z, color, energy, distance) {
    const light = new T.PointLight(color, energy, distance, 2);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const blockers = [];
  const block = (x, z, w, d) => blockers.push({ x, z, w, d });

  function shadeFloor(centerZ, depth, lightPools = []) {
    sign(0, -.007, centerZ, 11, depth, (ctx, width, height) => {
      function gradient(x, z, w, d, core, outer) {
        ctx.save();
        ctx.translate((x + 5.5) / 11 * width, (z - centerZ + depth / 2) / depth * height);
        ctx.scale(w / 22 * width, d / (2 * depth) * height);
        const shade = ctx.createRadialGradient(0, 0, .11, 0, 0, 1);
        shade.addColorStop(0, core);
        shade.addColorStop(1, outer);
        ctx.fillStyle = shade;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
      for (const [x, z, w, d, color] of lightPools) gradient(x, z, w, d, color, 'rgba(0,0,0,0)');
      for (const { x, z, w, d } of blockers) {
        if (Math.abs(z - centerZ) > depth / 2 + d / 2) continue;
        gradient(x, z, w + 1.1, d + 1.15, 'rgba(8,11,13,.72)', 'rgba(8,11,13,0)');
      }
      for (const x of [-5.55, 5.55]) gradient(x, centerZ, 1.6, depth * 1.85, 'rgba(14,14,13,.66)', 'rgba(14,14,13,0)');
    }, { width: 512, height: 512, transparent: true, tilt: -Math.PI / 2 });
  }

  function cable(points, thickness, material) {
    const up = new T.Vector3(0, 1, 0);
    const start = new T.Vector3();
    const delta = new T.Vector3();
    const center = new T.Vector3();
    for (let index = 1; index < points.length; index++) {
      start.fromArray(points[index - 1]);
      delta.fromArray(points[index]).sub(start);
      center.copy(start).addScaledVector(delta, .5);
      const section = tube(center.x, center.y, center.z, thickness, delta.length() + thickness, material);
      section.quaternion.setFromUnitVectors(up, delta.normalize());
    }
  }

  function bolts(x, y, z, w, h, material = 'rail', parent = scene) {
    for (const dx of [-w / 2, w / 2]) for (const dy of [-h / 2, h / 2]) {
      tube(x + dx, y + dy, z, .022, .018, material, [Math.PI / 2, 0, 0], parent);
    }
  }

  function tileUv(geometry, size) {
    const { position, normal, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      if (Math.abs(normal.getY(i)) > .5) uv.setXY(i, x / size, z / size);
      else if (Math.abs(normal.getX(i)) > .5) uv.setXY(i, z / size, y / size);
      else uv.setXY(i, x / size, y / size);
    }
  }

  function batchStatic(movingMeshes = []) {
    const mutable = new Set(movingMeshes);
    const batches = new Map();
    const transform = new T.Matrix4();
    for (const mesh of [...scene.children]) {
      if (!mesh.isMesh || mutable.has(mesh) || mesh.geometry === plane) continue;
      mesh.updateMatrix();
      const geometry = mesh.geometry.clone().applyMatrix4(transform.copy(mesh.matrix));
      if (mesh.material.userData.tileSize) tileUv(geometry, mesh.material.userData.tileSize);
      const parts = batches.get(mesh.material) ?? [];
      parts.push(geometry);
      batches.set(mesh.material, parts);
      scene.remove(mesh);
    }
    for (const [material, parts] of batches) {
      scene.add(new T.Mesh(mergeGeometries(parts), material));
      parts.forEach(geometry => geometry.dispose());
    }
  }

  function dispose() {
    const geometries = new Set([cube, cylinder, plane]);
    const allMaterials = new Set([...Object.values(materials), cyan, amber, red, dark]);
    scene.traverse(object => {
      if (object.isMesh) {
        geometries.add(object.geometry);
        allMaterials.add(object.material);
      }
    });
    const maps = new Set(textures.values());
    geometries.forEach(geometry => geometry.dispose());
    allMaterials.forEach(material => {
      if (material.map) maps.add(material.map);
      material.dispose();
    });
    maps.forEach(map => map.dispose());
  }

  return { scene, box, tube, label, sign, lamp, block, blockers, shadeFloor, cable, bolts, cyan, amber, red, dark, batchStatic, dispose };
}
