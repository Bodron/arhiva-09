import * as T from 'three';
import { createRoom } from './room';
import { createRelayRoom } from './relay-room';
import { createObservatoryRoom } from './observatory-room';

const radius = .29;
const roomFactories = { 1: createRoom, 2: createRelayRoom, 3: createObservatoryRoom };

export function createEngine(host, input, callbacks) {
  const touch = matchMedia('(pointer: coarse)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new T.WebGLRenderer({ antialias: !touch.matches, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.19;
  renderer.domElement.setAttribute('aria-label', 'Cameră 3D');
  host.append(renderer.domElement);

  let level = 1;
  let room = createRoom();
  const camera = new T.PerspectiveCamera(61, 1, .05, 27);
  camera.rotation.order = 'YXZ';
  const keys = new Set();
  const direction = new T.Vector3();
  const toTarget = new T.Vector3();
  const pixelCap = touch.matches ? 1.4 : 1.65;
  let pixelRatio = Math.min(devicePixelRatio, pixelCap);
  let yaw = 0;
  let pitch = 0;
  let x = 0;
  let z = 0;
  let stride = 0;
  let bob = 0;
  let focus = null;
  let frame = 0;
  let last = performance.now();
  let sample = 0;
  let measured = 0;
  let drag = null;
  let escaped = false;
  let dirty = true;
  let animation = .9;
  let previousState;
  const shortcuts = { KeyQ: 'journal', KeyJ: 'journal', KeyH: 'hint' };

  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    camera.aspect = width / height;
    const portraitFov = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(23)) / camera.aspect);
    camera.fov = T.MathUtils.clamp(T.MathUtils.radToDeg(portraitFov), 61, 94);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    dirty = true;
  }
  function reset() {
    [x, z, yaw] = room.spawn;
    pitch = .005;
    stride = 0;
    bob = 0;
    escaped = false;
    focus = null;
    dirty = true;
  }
  function setLevel(next) {
    if (next !== level) {
      const nextRoom = roomFactories[next]();
      room.dispose();
      renderer.renderLists.dispose();
      room = nextRoom;
      level = next;
    }
    reset();
  }
  function lock() {
    if ((input.current.touch ?? touch.matches) || !input.current.active || document.pointerLockElement === renderer.domElement) return;
    try { renderer.domElement.requestPointerLock?.()?.catch(() => {}); } catch {}
  }
  function release() {
    keys.clear();
    drag = null;
    focus = null;
    if (document.pointerLockElement === renderer.domElement) document.exitPointerLock?.();
  }
  function controls(event) {
    const code = event.code;
    if (event.type === 'keyup') {
      keys.delete(code);
      return;
    }
    if (code === 'Escape' && input.current.active && document.pointerLockElement !== renderer.domElement) {
      callbacks.pause();
    }
    if (!input.current.active) return;
    if (shortcuts[code] && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) {
      callbacks.menu(shortcuts[code]);
      return;
    }
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space'].includes(code)) {
      event.preventDefault();
      keys.add(code);
    }
    if ((code === 'KeyE' || code === 'Space') && !event.repeat && focus) callbacks.interact(focus);
  }
  function mouseMove(event) {
    if (event.pointerType !== 'mouse' || !input.current.active || (!drag && document.pointerLockElement !== renderer.domElement)) return;
    const dx = document.pointerLockElement === renderer.domElement ? event.movementX : event.clientX - drag.x;
    const dy = document.pointerLockElement === renderer.domElement ? event.movementY : event.clientY - drag.y;
    yaw -= dx * .0026;
    pitch -= dy * .0026;
    if (drag) drag = { x: event.clientX, y: event.clientY };
  }
  function mouseDown(event) {
    if (!input.current.active || event.pointerType !== 'mouse' || event.button !== 0) return;
    if (document.pointerLockElement !== renderer.domElement) {
      drag = { x: event.clientX, y: event.clientY };
      lock();
    } else if (focus) {
      callbacks.interact(focus);
    }
  }
  function mouseUp() { drag = null; }
  let hadLock = false;
  function lockChanged() {
    const locked = document.pointerLockElement === renderer.domElement;
    if (hadLock && !locked && input.current.active) callbacks.pause();
    hadLock = locked;
  }
  function blur() {
    keys.clear();
    if (input.current.active) callbacks.pause();
  }
  function visibilityChanged() {
    if (document.hidden) blur();
  }
  function clearTarget() {
    if (focus === null) return;
    focus = null;
    callbacks.focus(null);
  }
  function outsideRoom(testX, testZ, exitOpen) {
    if (testX < -5.05 || testX > 5.05 || testZ > 6.06) return true;
    if (testZ < -6.0) {
      const passage = room.corridor && testZ < room.corridor.widenAfterZ ? room.corridor : null;
      const left = passage?.halfWidth ?? .6;
      const right = passage?.halfWidth ?? .63;
      if (!exitOpen || room.canPassExit?.() === false || testX < room.exit - left || testX > room.exit + right) return true;
    }
    return false;
  }
  function blocked(testX, testZ, state) {
    if (room.blocked ? room.blocked(testX, testZ, state) : outsideRoom(testX, testZ, state.exitOpen)) return true;
    return room.blockers.some(b => Math.abs(testX - b.x) < b.w / 2 + radius && Math.abs(testZ - b.z) < b.d / 2 + radius);
  }
  function lookingAt() {
    camera.getWorldDirection(direction);
    let best = null;
    let score = Infinity;
    for (const target of room.targets) {
      if (target.available && !target.available(input.current.game)) continue;
      if (room.canInspect?.(target, camera.position) === false) continue;
      if (target.id === 'exit' && input.current.game.exitOpen) continue;
      const facing = target.facingZ ?? (target.id === 'note' ? 0 : 1);
      if (facing && (camera.position.z - target.point.z) * facing <= 0) continue;
      toTarget.copy(target.point).sub(camera.position);
      const distance = toTarget.dot(direction);
      if (distance < .18 || toTarget.lengthSq() > 3.0 ** 2) continue;
      const offset = Math.sqrt(Math.max(0, toTarget.lengthSq() - distance ** 2));
      if (offset > target.radius) continue;
      const priority = offset / target.radius;
      if (priority < score) {
        best = target.id;
        score = priority;
      }
    }
    if (best !== focus) {
      focus = best;
      callbacks.focus(best);
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const interval = (now - last) / 1000;
    const dt = Math.min(interval, .04);
    last = now;
    const state = input.current;
    if (state.game !== previousState) {
      animation = 1.25;
      previousState = state.game;
    }
    if (state.active) {
      sample += interval;
      measured++;
      if (sample > 2.2) {
        if (measured / sample < 44 && pixelRatio > .8) {
          pixelRatio = Math.max(.8, pixelRatio * .83);
          resize();
        }
        sample = 0;
        measured = 0;
      }

      yaw -= (state.look.x * 2.22 + (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * 1.65) * dt;
      pitch -= (state.look.y * 1.63 + (Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))) * 1.2) * dt;
      pitch = T.MathUtils.clamp(pitch, -1.19, 1.19);

      const horizontal = Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + state.move.x;
      const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS')) - state.move.y;
      const length = Math.max(1, Math.hypot(horizontal, forward));
      const step = 2.85 * dt / length;
      const nx = x + step * (horizontal * Math.cos(yaw) - forward * Math.sin(yaw));
      const nz = z + step * (-horizontal * Math.sin(yaw) - forward * Math.cos(yaw));
      const oldX = x;
      const oldZ = z;
      if (!blocked(nx, z, state.game)) x = nx;
      if (!blocked(x, nz, state.game)) z = nz;
      const moving = oldX !== x || oldZ !== z;
      stride += moving ? dt * 10 : 0;
      bob = T.MathUtils.damp(bob, moving && !motion.matches ? .025 : 0, 10, dt);

      if (z < (room.corridor?.finishZ ?? -7.12) && !escaped) {
        escaped = true;
        callbacks.win();
      }
    } else {
      sample = 0;
      measured = 0;
      clearTarget();
    }

    if (!state.active && !dirty && animation <= 0) return;
    animation -= dt;
    dirty = false;
    camera.position.set(x, 1.65 + Math.sin(stride) * bob, z);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    if (state.active) lookingAt();
    room.animate(dt, state.game, camera, motion.matches);
    renderer.render(room.scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  window.addEventListener('keydown', controls);
  window.addEventListener('keyup', controls);
  window.addEventListener('pointermove', mouseMove);
  window.addEventListener('pointerup', mouseUp);
  window.addEventListener('blur', blur);
  document.addEventListener('visibilitychange', visibilityChanged);
  document.addEventListener('pointerlockchange', lockChanged);
  renderer.domElement.addEventListener('pointerdown', mouseDown);
  reset();
  resize();
  tick(performance.now());

  return {
    setLevel, lock, release,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('keydown', controls);
      window.removeEventListener('keyup', controls);
      window.removeEventListener('pointermove', mouseMove);
      window.removeEventListener('pointerup', mouseUp);
      window.removeEventListener('blur', blur);
      document.removeEventListener('visibilitychange', visibilityChanged);
      document.removeEventListener('pointerlockchange', lockChanged);
      renderer.domElement.removeEventListener('pointerdown', mouseDown);
      release();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
