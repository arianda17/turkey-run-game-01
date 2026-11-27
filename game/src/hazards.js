// Hazards and pickups — oven, knives, fences, hay bales, corn, feathers
export const HazardKind = { OVEN: 'oven', KNIFE: 'knife', FENCE: 'fence', HAY: 'hay', CORN: 'corn', FEATHER: 'feather' };

export class Hazard {
  constructor(kind, x, y, w, h, extra = {}) {
    this.kind = kind; this.x = x; this.y = y; this.width = w; this.height = h;
    this.active = true; this.speed = 0; this.anim = 0; this.extra = extra;
  }
  update(dt) { this.anim += dt * 60; if (this.speed) this.y += this.speed * dt * 60; }
  isOffScreen(canvasH, cameraX = 0) { return this.y > canvasH + 200 || this.x < cameraX - 200; }
}

export function generateHazards(canvasW, canvasH, groundY, distance, difficulty, cameraX = 0) {
  const hazards = [];
  const types = [HazardKind.KNIFE, HazardKind.FENCE, HazardKind.OVEN];
  if (distance > 500) types.push(HazardKind.HAY);

  const gap = Math.max(120, 300 - difficulty * 20);
  const count = 3 + Math.floor(difficulty / 2);

  for (let i = 0; i < count; i++) {
    const x = cameraX + canvasW + i * gap + Math.random() * 100;
    const r = Math.random();
    if (r < 0.35) {
      // Knife dropping (frequent, spawns early)
      hazards.push(new Hazard(HazardKind.KNIFE, x, -60, 16, 50, { speed: 4 + difficulty * 0.5 }));
    } else if (r < 0.55) {
      // Fence
      hazards.push(new Hazard(HazardKind.FENCE, x, groundY - 40, 60, 40));
    } else if (r < 0.75) {
      // Oven (stationary glowing) — appears from early on
      hazards.push(new Hazard(HazardKind.OVEN, x, groundY - 60, 70, 60, { glow: 0 }));
    } else {
      // Hay bale
      hazards.push(new Hazard(HazardKind.HAY, x, groundY - 30, 50, 30));
    }
  }

  // Pickups — corn and feathers
  for (let i = 0; i < 4; i++) {
    const x = cameraX + canvasW + Math.random() * 800;
    const y = groundY - 30 - Math.random() * 80;
    if (Math.random() < 0.7) {
      hazards.push(new Hazard(HazardKind.CORN, x, y, 20, 20));
    } else {
      hazards.push(new Hazard(HazardKind.FEATHER, x, y, 24, 24));
    }
  }

  return hazards;
}

export function checkCollision(a, b) {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}