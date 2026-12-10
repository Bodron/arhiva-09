import { useRef } from 'react';

export default function SceneLayer({ className, close, ...props }) {
  const backdropPress = useRef(null);

  function pointerDown(event) {
    backdropPress.current = event.isPrimary && event.button === 0 && event.target.hasAttribute('data-scene-backdrop')
      ? { x: event.clientX, y: event.clientY }
      : null;
  }

  function click(event) {
    const press = backdropPress.current;
    backdropPress.current = null;
    if (press && event.target.hasAttribute('data-scene-backdrop')
      && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8) {
      close();
    }
  }

  return <section {...props} className={`scene-layer ${className}`} data-scene-backdrop=""
    onPointerDown={pointerDown} onPointerCancel={() => { backdropPress.current = null; }} onClick={click} />;
}
