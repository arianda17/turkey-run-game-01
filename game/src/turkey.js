// Turkey player — movement, jump, state
export const Turkey = {
  x: 80, y: 0, width: 40, height: 48,
  vx: 0, vy: 0, onGround: true,
  speed: 6, jumpPower: 16, gravity: 0.8,
  animTime: 0, tailAngle: 0,
  boostTimer: 0, boostMult: 1.5,
  lives: 3, invulnTimer: 0,
  score: 0, distance: 0,
  state: 'idle', // idle, run, jump, hit, escape
  shakeOffset: { x: 0, y: 0 },

  reset(startY) {
    this.x = 80; this.y = startY; this.vx = 0; this.vy = 0; this.onGround = true;
    this.animTime = 0; this.tailAngle = 0; this.boostTimer = 0; this.lives = 3;
    this.invulnTimer = 0; this.score = 0; this.distance = 0; this.state = 'idle';
    this.shakeOffset = { x: 0, y: 0 };
  },

  update(dt, groundY, input) {
    if (this.invulnTimer > 0) this.invulnTimer -= dt;

    // Screen shake decay
    this.shakeOffset.x *= 0.9;
    this.shakeOffset.y *= 0.9;

    const spd = this.speed * (this.boostTimer > 0 ? this.boostMult : 1);
    if (this.boostTimer > 0) this.boostTimer -= dt;

    // Horizontal input
    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    this.vx = dir * spd;

    // Jump
    if (input.jump && this.onGround) {
      this.vy = -this.jumpPower;
      this.onGround = false;
      this.state = 'jump';
    }

    // Physics
    this.vy += this.gravity;
    this.x += this.vx * dt * 60;
    this.y += this.vy * dt * 60;

    // Ground collision
    if (this.y >= groundY - this.height) {
      this.y = groundY - this.height;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'jump') this.state = dir !== 0 ? 'run' : 'idle';
    }

    // World bounds
    this.x = Math.max(0, Math.min(this.x, 20000)); // large right bound

    // Animation
    this.animTime += dt * 60;
    if (this.state === 'run') this.tailAngle = Math.sin(this.animTime * 0.3) * 0.3;
    else if (this.state === 'jump') this.tailAngle = -0.5;
    else this.tailAngle = Math.sin(this.animTime * 0.1) * 0.15;

    // Distance tracking
    this.distance = Math.floor(this.x / 10);
    if (typeof window !== 'undefined') window.__turkeyX = this.x;
  },

  applyBoost() { this.boostTimer = 5; }, // 5 seconds
  takeHit() {
    if (this.invulnTimer > 0) return false;
    this.lives--;
    this.invulnTimer = 1.5;
    this.shakeOffset = { x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 8 };
    this.state = 'hit';
    return true;
  },
};