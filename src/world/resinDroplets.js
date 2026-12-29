/**
 * Spawns falling amber resin droplets from the cavern ceiling,
 * simulates gravity-driven falling movement, detects floor/surface collisions,
 * and renders impact splash animations + glowing resin puddles.
 */
export class ResinDropletManager {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.floorY = height - 70;
    this.droplets = [];
    this.impacts = [];
    this.puddles = [];
    this.spawnTimer = 0;
    this.spawnInterval = 1.1;
  }

  _spawnDroplet() {
    this.droplets.push({
      x: 170 + Math.random() * (this.width - 340),
      y: 38 + Math.random() * 14,
      vy: 30 + Math.random() * 25,
      radius: 3.5 + Math.random() * 2.5,
    });
  }

  _createImpact(x, y) {
    this.impacts.push({
      x,
      y,
      radius: 3,
      maxRadius: 22 + Math.random() * 10,
      alpha: 0.9,
    });

    this.puddles.push({
      x,
      y,
      rx: 8 + Math.random() * 6,
      ry: 3 + Math.random() * 2,
      life: 1,
    });

    if (this.puddles.length > 14) {
      this.puddles.shift();
    }
  }

  update(dt) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0;
      this._spawnDroplet();
    }

    const gravity = 320;
    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.vy += gravity * dt;
      d.y += d.vy * dt;

      if (d.y >= this.floorY) {
        this._createImpact(d.x, this.floorY);
        this.droplets.splice(i, 1);
      }
    }

    for (let i = this.impacts.length - 1; i >= 0; i--) {
      const imp = this.impacts[i];
      imp.radius += 55 * dt;
      imp.alpha -= 2.2 * dt;
      if (imp.alpha <= 0) {
        this.impacts.splice(i, 1);
      }
    }

    for (let i = this.puddles.length - 1; i >= 0; i--) {
      const p = this.puddles[i];
      p.life -= 0.12 * dt;
      if (p.life <= 0) {
        this.puddles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();

    // Glowing amber resin puddles on the cavern floor
    for (const p of this.puddles) {
      ctx.fillStyle = `rgba(245, 158, 11, ${0.55 * p.life})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Impact splash ripples
    for (const imp of this.impacts) {
      ctx.strokeStyle = `rgba(254, 240, 138, ${imp.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(imp.x, imp.y, imp.radius, imp.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Falling amber resin droplets
    for (const d of this.droplets) {
      const grad = ctx.createRadialGradient(d.x, d.y, 1, d.x, d.y, d.radius * 2);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.5, '#f59e0b');
      grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.radius * 0.85, d.radius * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
