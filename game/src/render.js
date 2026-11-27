// Canvas rendering — flat autumn art drawn in code
import { HazardKind } from './hazards.js';

export const Colors = {
  SKY: '#c89142',
  GROUND: '#a67c52',
  GROUND_DARK: '#8f6a3e',
  SUN: '#f4d35e',
  TREE: '#7b3f00',
  OVEN: '#2a1a0e',
  OVEN_GLOW: '#ffb02a',
  KNIFE: '#b9c4c6',
  CORN: '#f4d03f',
  FEATHER: '#f5b7b1',
};

export function fillRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function drawTurkey(ctx, t, ox = 0, oy = 0) {
  const x = t.x + ox, y = t.y + oy;
  ctx.save();

  // Tail feathers (fanned)
  const fanW = 60, fanH = 40;
  ctx.save();
  ctx.translate(x - 20, y + 12);
  ctx.rotate(t.tailAngle);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(i * 4, -i * 10, i * 6, -fanH, i * 8, -fanH - 6);
    ctx.bezierCurveTo(i * 10, -fanH - 2, i * 12, -fanH / 2, i * 14, 0);
    ctx.fillStyle = i % 2 === 0 ? '#c0392b' : '#e74c3c';
    ctx.fill();
  }
  ctx.restore();

  // Body
  ctx.beginPath();
  ctx.ellipse(x + 12, y + 20, 16, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = t.invulnTimer > 0 && Math.floor(Date.now() / 80) % 2 ? '#f5b7b1' : '#8b4513';
  ctx.fill();
  ctx.strokeStyle = '#4a230a'; ctx.lineWidth = 2; ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.arc(x + 32, y + 14, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#6b3a1a'; ctx.fill(); ctx.stroke();
  // Wattle (red)
  ctx.beginPath();
  ctx.ellipse(x + 36, y + 18, 4, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e74c3c'; ctx.fill();
  // Eye
  ctx.beginPath(); ctx.arc(x + 36, y + 12, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#fff'; ctx.fill();

  // Legs
  ctx.strokeStyle = '#d2691e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 6, y + 34); ctx.lineTo(x + 6, y + 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 18, y + 34); ctx.lineTo(x + 18, y + 48); ctx.stroke();

  ctx.restore();
}

export function drawFarmer(ctx, f) {
  const x = f.x, y = f.y;
  ctx.save();

  // Hat
  ctx.beginPath();
  ctx.ellipse(x + 22, y + 6, 20, 9, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#5d4037'; ctx.fill();
  ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath();
  ctx.rect(x + 2, y - 2, 40, 8);
  ctx.fillStyle = '#5d4037'; ctx.fill(); ctx.stroke();

  // Head
  ctx.beginPath(); ctx.arc(x + 22, y + 14, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#d2b48c'; ctx.fill(); ctx.strokeStyle = '#3e2723'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 17, y + 11, 2, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill();

  // Body/apron
  ctx.beginPath();
  ctx.rect(x + 4, y + 24, 36, 32);
  ctx.fillStyle = f.state === 'caught' ? '#e74c3c' : '#b8860b'; ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.rect(x + 10, y + 24, 24, 30);
  ctx.fillStyle = '#fff'; ctx.fill(); // apron

  // Arms (reaching when caught)
  ctx.strokeStyle = '#d2b48c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 4, y + 32); ctx.lineTo(x + (f.state === 'caught' ? -4 : -4), y + 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 40, y + 32); ctx.lineTo(x + (f.state === 'caught' ? 48 : 48), y + 40); ctx.stroke();

  // Legs
  ctx.strokeStyle = '#4a230a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 12, y + 56); ctx.lineTo(x + 12, y + 56); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 32, y + 56); ctx.lineTo(x + 32, y + 56); ctx.stroke();

  // Pitchfork (chase tool)
  ctx.strokeStyle = '#8b6914'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 28); ctx.lineTo(x + 40, y + 8); ctx.lineTo(x + 48, y + 6); ctx.stroke();

  ctx.restore();
}

export function drawOven(ctx, h) {
  const x = h.x, y = h.y;
  h.extra.glow = (h.extra.glow || 0) + 0.1;
  const glow = Math.abs(Math.sin(h.extra.glow)) * 60 + 40;

  // Door
  fillRect(ctx, x, y, h.width, h.height, Colors.OVEN);
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 4, y + 4, h.width - 8, h.height - 8);

  // Glowing window
  const g = ctx.createRadialGradient(x + h.width / 2, y + h.height / 2, 2, x + h.width / 2, y + h.height / 2, 22);
  g.addColorStop(0, '#ffea00');
  g.addColorStop(0.4, '#ff8c00');
  g.addColorStop(1, 'rgba(255,140,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x + h.width / 2 - 24, y + h.height / 2 - 24, 48, 48);

  // Fire glow aura
  ctx.fillStyle = `rgba(255,176,42,${0.25 + Math.sin(h.extra.glow) * 0.1})`;
  ctx.fillRect(x - 8, y - 8, h.width + 16, h.height + 16);
  ctx.fillStyle = '#b22222';
  ctx.fillRect(x + h.width / 2 - 12, y + h.height - 8, 24, 8); // grate
}

export function drawKnife(ctx, h) {
  const x = h.x + h.width / 2, y = h.y + h.height / 2;
  const t = h.anim * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t) * 0.4);
  // Shiny glow
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  glow.addColorStop(0, 'rgba(255,255,255,0.6)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(-24, -24, 48, 48);
  // Blade (larger)
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(9, 21);
  ctx.lineTo(0, 24);
  ctx.lineTo(-9, 21);
  ctx.closePath();
  ctx.fillStyle = Colors.KNIFE; ctx.fill();
  ctx.strokeStyle = '#8d99ae'; ctx.lineWidth = 2; ctx.stroke();
  // Shine line
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(3, 18); ctx.stroke();
  // Handle
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-4, 21, 8, 12);
  ctx.restore();
}

export function drawFence(ctx, h) {
  fillRect(ctx, h.x, h.y, h.width, h.height, '#8d6e63');
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
  for (let i = 0; i <= 5; i++) {
    const px = h.x + (h.width / 5) * i;
    ctx.beginPath(); ctx.moveTo(px, h.y); ctx.lineTo(px, h.y + h.height); ctx.stroke();
  }
}

export function drawHay(ctx, h) {
  fillRect(ctx, h.x, h.y, h.width, h.height, '#d4af37');
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
  ctx.strokeRect(h.x, h.y, h.width, h.height);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(h.x + 10 + i * 15, h.y); ctx.lineTo(h.x + 10 + i * 15, h.y + h.height); ctx.stroke();
  }
}

export function drawCorn(ctx, h) {
  const cx = h.x + h.width / 2, cy = h.y + h.height / 2;
  ctx.fillStyle = Colors.CORN;
  ctx.beginPath(); ctx.arc(cx, cy, h.width / 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.lineTo(cx - 6, cy - 2); ctx.stroke();
}

export function drawFeather(ctx, h) {
  const cx = h.x + h.width / 2, cy = h.y + h.height / 2;
  ctx.fillStyle = Colors.FEATHER;
  ctx.beginPath(); ctx.ellipse(cx, cy, h.width / 2, h.height / 2, Math.PI / 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawBackground(ctx, w, h, distance) {
  // Sky
  fillRect(ctx, 0, 0, w, h, Colors.SKY);
  // Sun
  const sunG = ctx.createRadialGradient(w - 120, 100, 10, w - 120, 100, 40);
  sunG.addColorStop(0, Colors.SUN);
  sunG.addColorStop(1, 'rgba(244,211,94,0)');
  ctx.fillStyle = sunG; ctx.beginPath(); ctx.arc(w - 120, 100, 40, 0, Math.PI * 2); ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  [60, 260, 460].forEach(cx => {
    const cy = 80 + Math.sin((cx + distance * 0.1) * 0.005) * 10;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 24, cy + 4, 28, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2); ctx.fill();
  });

  // Distant hills
  ctx.fillStyle = '#9c6a3c';
  ctx.beginPath(); ctx.moveTo(0, h - 60);
  ctx.lineTo(0, h);
  for (let i = 0; i <= w; i += 40) {
    ctx.lineTo(i, h - 60 + Math.sin(i * 0.02) * 15);
  }
  ctx.lineTo(w, h);
  ctx.fill();

  // Ground
  const groundY = h - 110;
  fillRect(ctx, 0, groundY, w, h - groundY, Colors.GROUND);
  ctx.fillStyle = Colors.GROUND_DARK;
  ctx.fillRect(0, groundY, w, 4); // dirt line

  // Path scroll offset
  const scroll = -(distance * 3) % 120;
  ctx.fillStyle = '#4a230a';
  ctx.fillRect(scroll, groundY + 40, 1000, 26);

  return groundY;
}

export function drawFarmDetails(ctx, w, h, distance) {
  const groundY = h - 110;
  // Fence posts background
  ctx.strokeStyle = '#8b6914'; ctx.lineWidth = 3;
  const postOff = (distance * 4) % 60;
  for (let px = postOff - 60; px < w; px += 60) {
    ctx.beginPath(); ctx.moveTo(px, groundY + 30); ctx.lineTo(px, groundY + 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px - 20, groundY + 60); ctx.lineTo(px + 20, groundY + 60); ctx.stroke();
  }
  return groundY;
}

export function drawHazard(ctx, h) {
  switch (h.kind) {
    case HazardKind.OVEN: drawOven(ctx, h); break;
    case HazardKind.KNIFE: drawKnife(ctx, h); break;
    case HazardKind.FENCE: drawFence(ctx, h); break;
    case HazardKind.HAY: drawHay(ctx, h); break;
    case HazardKind.CORN: drawCorn(ctx, h); break;
    case HazardKind.FEATHER: drawFeather(ctx, h); break;
  }
}