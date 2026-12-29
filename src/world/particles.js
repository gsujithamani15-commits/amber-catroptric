/**
 * Atmospheric particle system for floating golden dust motes,
 * light-shaft sparkles, and rising amber embers.
 */
export class ParticleSystem {
  /**
   * @param {number} width
   * @param {number} height
   * @param {number} [count=90]
   */
  constructor(width, height, count = 90) {
    this.width = width;
    this.height = height;
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push(this._createParticle(true));
    }
  }

  _createParticle(randomY = false) {
    const isEmber = Math.random() < 0.25;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : this.height + Math.random() * 20,
      vx: (Math.random() - 0.5) * (isEmber ? 18 : 10),
      vy: isEmber ? -(12 + Math.random() * 22) : -(3 + Math.random() * 10),
      radius: isEmber ? 1.5 + Math.random() * 2.2 : 0.8 + Math.random() * 1.8,
      alpha: 0.2 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 1 + Math.random() * 2.5,
      isEmber,
    };
  }

  update(dt, time) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += (p.vx + Math.sin(time * 0.8 + p.phase) * 6) * dt;
      p.y += p.vy * dt;

      if (p.y < -10 || p.x < -10 || p.x > this.width + 10) {
        this.particles[i] = this._createParticle(false);
      }
    }
  }

  render(ctx, time) {
    ctx.save();
    for (const p of this.particles) {
      const pulse = 0.55 + 0.45 * Math.sin(time * p.phaseSpeed + p.phase);
      const alpha = p.alpha * pulse;

      if (p.isEmber) {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.5);
        grad.addColorStop(0, `rgba(255, 220, 120, ${alpha})`);
        grad.addColorStop(0.4, `rgba(245, 158, 11, ${alpha * 0.6})`);
        grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(253, 230, 138, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
