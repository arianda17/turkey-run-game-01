// Game loop, states, screens — the main entry point
import { initInput, Keys, consumeJump, consumeRestart } from './input.js';
import { initAudio, SFX } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { generateHazards, HazardKind, checkCollision } from './hazards.js';
import { drawTurkey, drawFarmer, drawHazard, drawBackground, drawFarmDetails } from './render.js';
import { parseShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width = 960;
const H = canvas.height = 540;

initInput(canvas);
initAudio();

const SCREEN_TITLE = 'title';
const SCREEN_PLAY = 'play';
const SCREEN_END = 'end';

let screen = SCREEN_TITLE;
let bestScore = 0;
let bestDistance = 0;
let difficulty = 0;
let hazards = [];
let spawnTimer = 0;
let spawnInterval = 0.8; // first hazard batch within ~1s of starting
let shakeTimer = 0;
let flashTimer = 0;
let spottedTimer = 0;
let cameraX = 0; // world-X of the left edge of the viewport; camera follows the turkey
let endReason = ''; // 'caught' | 'escaped'
let gameOver = false;
let escapeTimer = 0;

const input = { left: false, right: false, up: false, down: false, jump: false };

function readInput() {
  input.left = Keys.left;
  input.right = Keys.right;
  input.up = Keys.up;
  input.down = Keys.down;
  input.jump = consumeJump();
  if (consumeRestart() && (screen === SCREEN_TITLE || screen === SCREEN_END)) {
    startGame();
  }
}

function startGame() {
  Turkey.reset(H - 110);
  Farmer.reset(H - 110);
  difficulty = 0;
  hazards = [];
  spawnTimer = 0;
  spawnInterval = 2.5;
  shakeTimer = 0;
  flashTimer = 0;
  spottedTimer = 0;
  endReason = '';
  gameOver = false;
  escapeTimer = 0;
  screen = SCREEN_PLAY;
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {}
}

function update(dt) {
  readInput();

  if (screen === SCREEN_TITLE) {
    if (Keys.jump || input.jump) startGame();
    return;
  }

  if (screen === SCREEN_END) {
    if (consumeRestart()) startGame();
    return;
  }

  // Play
  Turkey.update(dt, H - 110, input);

  // Farmer update
  Farmer.update(dt, Turkey, difficulty);

  // "SPOTTED!" feedback
  if (Farmer.isSpotted()) {
    if (spottedTimer <= 0) SFX.spotted();
    spottedTimer = 1.5;
  }
  if (spottedTimer > 0) spottedTimer -= dt;

  // Distance + difficulty
  difficulty = Math.floor(Turkey.distance / 100);

  // Spawn hazards
  spawnTimer += dt;
  if (spawnTimer >= spawnInterval) {
    spawnTimer = 0;
    const newHaz = generateHazards(W, H, H - 110, Turkey.distance, difficulty, cameraX);
    hazards.push(...newHaz);
    spawnInterval = Math.max(1.2, 1.8 - difficulty * 0.1);
  }

  // Update hazards
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    h.update(dt);
    if (h.kind === HazardKind.KNIFE) h.x -= 3 * dt * 60; // knives slide left
    h.x -= 2 * dt * 60; // world scroll
    if (h.isOffScreen(H, cameraX)) hazards.splice(i, 1);
  }

  // Collision detection
  if (Turkey.invulnTimer <= 0) {
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i];
      if (!h.active) continue;
      if (h.kind === HazardKind.CORN || h.kind === HazardKind.FEATHER) continue;
      if (checkCollision(Turkey, h)) {
        if (Turkey.takeHit()) {
          SFX.hit();
          flashTimer = 0.3;
          shakeTimer = 0.4;
          h.active = false;
          if (Turkey.lives <= 0) {
            endReason = 'caught';
            gameOver = true;
            screen = SCREEN_END;
            SFX.caught();
            if (Turkey.score > bestScore) bestScore = Turkey.score;
            if (Turkey.distance > bestDistance) bestDistance = Turkey.distance;
          }
        }
        break;
      }
    }
  }

  // Pickup collection
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    if (!h.active) continue;
    if (h.kind === HazardKind.CORN || h.kind === HazardKind.FEATHER) {
      if (checkCollision(Turkey, h)) {
        h.active = false;
        hazards.splice(i, 1);
        if (h.kind === HazardKind.CORN) {
          Turkey.score += 10;
          SFX.corn();
        } else {
          Turkey.applyBoost();
          SFX.corn();
        }
      }
    }
  }

  // Farmer caught turkey?
  const gap = Turkey.x - Farmer.x;
  if (gap < 30 && Farmer.state === 'chase') {
    if (Turkey.takeHit()) {
      SFX.hit();
      flashTimer = 0.3;
      shakeTimer = 0.4;
      if (Turkey.lives <= 0) {
        endReason = 'caught';
        gameOver = true;
        screen = SCREEN_END;
        SFX.caught();
        if (Turkey.score > bestScore) bestScore = Turkey.score;
        if (Turkey.distance > bestDistance) bestDistance = Turkey.distance;
      }
    }
  }

  // Escape check — turkey reaches forest (distance >= 1000m)
  if (Turkey.distance >= 1000) {
    endReason = 'escaped';
    gameOver = true;
    screen = SCREEN_END;
    SFX.escape();
    if (Turkey.score > bestScore) bestScore = Turkey.score;
    if (Turkey.distance > bestDistance) bestDistance = Turkey.distance;
  }

  // Screen shake decay
  if (shakeTimer > 0) shakeTimer -= dt;
  if (flashTimer > 0) flashTimer -= dt;

  // Update HUD
  document.getElementById('score').textContent = Turkey.score;
  document.getElementById('distance').textContent = Turkey.distance;
  const hearts = document.querySelectorAll('.heart');
  hearts.forEach((h, i) => {
    h.classList.toggle('full', i < Turkey.lives);
  });

  // Camera follows the turkey: turkey sits ~30% from the left edge.
  cameraX = Math.max(0, Turkey.x - W * 0.3);
}

function render() {
  ctx.save();
  if (shakeTimer > 0) {
    ctx.translate(Turkey.shakeOffset.x, Turkey.shakeOffset.y);
  }
  // Background is drawn in screen space (parallax based on distance, not camera).
  const groundY = drawBackground(ctx, W, H, Turkey.distance);
  drawFarmDetails(ctx, W, H, Turkey.distance);

  if (screen === SCREEN_TITLE) {
    drawTitleScreen();
    ctx.restore();
    return;
  }

  // Camera follows the turkey: translate game objects so turkey sits ~30% from the left.
  ctx.translate(-cameraX, 0);

  if (screen === SCREEN_PLAY) {
    // Draw hazards
    for (const h of hazards) {
      if (h.active) drawHazard(ctx, h);
    }
    // Draw turkey
    drawTurkey(ctx, Turkey);
    // Draw farmer
    drawFarmer(ctx, Farmer);

    // "SPOTTED!" overlay
    if (spottedTimer > 0) {
      ctx.fillStyle = `rgba(255,0,0,${spottedTimer * 0.5})`;
      ctx.font = 'bold 48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SPOTTED!', cameraX + W / 2, H / 2 - 80);
      ctx.textAlign = 'left';
    }

    // Flash on hit
    if (flashTimer > 0) {
      ctx.fillStyle = `rgba(255,0,0,${flashTimer})`;
      ctx.fillRect(cameraX, 0, W, H);
    }
  }

  if (screen === SCREEN_END) {
    // Draw final frame behind the overlay
    for (const h of hazards) {
      if (h.active) drawHazard(ctx, h);
    }
    drawTurkey(ctx, Turkey);
    drawFarmer(ctx, Farmer);
  }

  ctx.restore(); // undo camera translate

  if (screen === SCREEN_END) {
    drawEndScreen(); // drawn in screen space
  }
}

function drawTitleScreen() {
  // Dark overlay
  ctx.fillStyle = 'rgba(26,21,16,0.5)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4d03f';
  ctx.font = 'bold 56px monospace';
  ctx.fillText('TURKEY ESCAPE', W / 2, 160);

  ctx.fillStyle = '#f5e6cc';
  ctx.font = '24px monospace';
  ctx.fillText('Make the best turkey escape game', W / 2, 200);

  ctx.font = '18px monospace';
  ctx.fillStyle = '#c89142';
  ctx.fillText('Press ENTER or click to start', W / 2, 320);

  ctx.font = '14px monospace';
  ctx.fillStyle = '#a67c52';
  ctx.fillText('Controls: Arrow keys / WASD to move, Space to jump, click to jump', W / 2, 370);
  ctx.fillText('Avoid the oven, knives, fences and the farmer. Collect corn for points!', W / 2, 395);
  ctx.fillText('Feathers give a speed boost. Reach 1000m to escape!', W / 2, 420);

  // Draw a preview turkey and farmer on title
  drawTurkey(ctx, { x: W / 2 - 120, y: H - 160, width: 40, height: 48, tailAngle: 0.3, invulnTimer: 0 }, 0, 0);
  drawFarmer(ctx, { x: W / 2 + 80, y: H - 160, width: 44, height: 56, state: 'chase' });
  ctx.textAlign = 'left';
}

function drawEndScreen() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.fillStyle = endReason === 'escaped' ? '#2ecc71' : '#e74c3c';
  ctx.font = 'bold 64px monospace';
  ctx.fillText(endReason === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', W / 2, H / 2 - 60);

  ctx.fillStyle = '#f5e6cc';
  ctx.font = '28px monospace';
  ctx.fillText(`Score: ${Turkey.score}`, W / 2, H / 2);
  ctx.fillText(`Distance: ${Turkey.distance}m`, W / 2, H / 2 + 40);

  ctx.font = '18px monospace';
  ctx.fillStyle = '#c89142';
  ctx.fillText('Press R or click Restart', W / 2, H / 2 + 100);

  // Restart button
  ctx.fillStyle = '#8b6914';
  ctx.fillRect(W / 2 - 100, H / 2 + 120, 200, 44);
  ctx.strokeStyle = '#d4a542'; ctx.lineWidth = 3;
  ctx.strokeRect(W / 2 - 100, H / 2 + 120, 200, 44);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('RESTART', W / 2, H / 2 + 148);

  ctx.textAlign = 'left';
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  // Toggle HUD visibility based on screen
  const hud = document.getElementById('hud');
  if (hud) hud.hidden = (screen !== SCREEN_PLAY);
  render();
  requestAnimationFrame(loop);
}

// Shots support — force a specific screen for clean screenshots

const shotName = parseShot();
if (shotName === 'play') {
  startGame();
  // Advance a bit so HUD shows distance
  for (let i = 0; i < 60; i++) update(1 / 60);
} else if (shotName === 'end') {
  startGame();
  // Force end screen
  Turkey.lives = 0;
  endReason = 'caught';
  gameOver = true;
  screen = SCREEN_END;
}

requestAnimationFrame(loop);

// Restart button click
canvas.addEventListener('click', (e) => {
  if (screen === SCREEN_END) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (mx >= W / 2 - 100 && mx <= W / 2 + 100 && my >= H / 2 + 120 && my <= H / 2 + 164) {
      startGame();
    }
  }
  // Audio context resume on first click
  try { const ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) {}
});