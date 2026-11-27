// ?shot= query support — force a specific screen for clean screenshots
export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'end') return shot;
  return null;
}

export function stageShot(name, ctx) {
  // This is called from main.js after game state init; stage the screen
  if (name === 'start') {
    // already on title screen
  } else if (name === 'play') {
    // force play screen with some distance
    // will be handled by main.js
  } else if (name === 'end') {
    // will be handled by main.js
  }
}