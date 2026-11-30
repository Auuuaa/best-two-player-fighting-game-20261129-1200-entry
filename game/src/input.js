// Keyboard for both fighters plus the mouse: one shared listener, edges
// computed per frame so a held key never re-fires an attack.
import { CONTROLS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const HELD = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  let click = null;

  window.addEventListener('keydown', (event) => {
    if (HELD.has(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    down.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    down.delete(event.code);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  });

  function padFor(index) {
    const keys = CONTROLS[index];
    return {
      left: down.has(keys.left),
      right: down.has(keys.right),
      jump: pressed.has(keys.jump),
      block: down.has(keys.block),
      punch: pressed.has(keys.punch),
      kick: pressed.has(keys.kick),
      bolt: pressed.has(keys.bolt),
    };
  }

  return {
    // Edges stay set until takeActions runs at the end of the frame, so a
    // jump or a punch pressed this frame is never eaten by screen handling.
    takePads() {
      return [padFor(0), padFor(1)];
    },
    takeActions() {
      let actions = 0;
      if (pressed.has('Enter') || pressed.has('Space')) actions |= ACTION_CONFIRM;
      if (pressed.has('KeyP') || pressed.has('Escape')) actions |= ACTION_PAUSE;
      pressed.clear();
      return actions;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    // Held for tests and screenshots: press and release keys synthetically.
    press(code) {
      pressed.add(code);
      down.add(code);
    },
    release(code) {
      down.delete(code);
    },
  };
}
