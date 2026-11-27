// Farmer chaser AI — pursues turkey, gains when turkey stumbles
export const Farmer = {
  x: -100, y: 0, width: 44, height: 56,
  baseSpeed: 3.5, speed: 3.5, maxSpeed: 9,
  animTime: 0, state: 'chase', // chase, caught
  seenTimer: 0, // for "SPOTTED!" feedback

  reset(startY) {
    this.x = -100; this.y = startY; this.speed = this.baseSpeed;
    this.animTime = 0; this.state = 'chase'; this.seenTimer = 0;
  },

  update(dt, turkey, difficulty) {
    this.animTime += dt * 60;

    // Difficulty scales farmer speed
    const targetSpeed = Math.min(this.baseSpeed + difficulty * 0.8, this.maxSpeed);

    // Farmer accelerates toward target speed
    if (this.speed < targetSpeed) this.speed += dt * 0.5;
    else if (this.speed > targetSpeed) this.speed -= dt * 0.3;

    // Chase logic with rubber-banding: farmer must stay visible behind turkey
    const gap = turkey.x - this.x;
    if (gap > 250) {
      // Too far behind — rubber-band sprint to close the gap
      this.x += this.speed * 2.2 * dt * 60;
      this.state = 'chase';
      this.seenTimer = 0;
    } else if (gap > 80) {
      // Visible chase
      this.x += this.speed * 1.3 * dt * 60;
      this.state = 'chase';
      if (this.seenTimer === 0) this.seenTimer = 1.5; // trigger "SPOTTED!"
      else this.seenTimer -= dt;
    } else if (gap > 0) {
      // Close — match turkey speed roughly
      this.x += Math.min(this.speed * 1.1, turkey.speed * 1.1) * dt * 60;
      this.state = 'chase';
      this.seenTimer = 1.5;
    } else {
      // Caught up
      this.state = 'caught';
    }

    // Ground sync
    this.y = turkey.y;
  },

  isSpotted() { return this.seenTimer > 0; },
};