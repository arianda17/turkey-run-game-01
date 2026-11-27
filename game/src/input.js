// Input handling — keyboard and mouse
export const Keys = {
  left: false, right: false, up: false, down: false, jump: false, restart: false,
};

const keyMap = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  Space: 'jump', KeyR: 'restart', Enter: 'restart',
};

export function initInput(canvas) {
  window.addEventListener('keydown', e => {
    const k = keyMap[e.code];
    if (k) {
      // Movement keys track held state; jump/restart are sticky until consumed.
      if (k === 'left' || k === 'right' || k === 'up' || k === 'down') Keys[k] = true;
      else Keys[k] = true;
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', e => {
    const k = keyMap[e.code];
    if (k && (k === 'left' || k === 'right' || k === 'up' || k === 'down')) Keys[k] = false;
    // jump / restart stay true until consumed
  });
  canvas.addEventListener('click', () => { Keys.jump = true; });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
}

export function consumeJump() {
  if (Keys.jump) { Keys.jump = false; return true; }
  return false;
}

export function consumeRestart() {
  if (Keys.restart) { Keys.restart = false; return true; }
  return false;
}