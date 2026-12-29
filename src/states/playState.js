import { CavernRenderer } from '../world/cavernRenderer.js';
import { ParticleSystem } from '../world/particles.js';

export class PlayState {
  constructor() {
    this.time = 0;
    this.cavern = null;
    this.particles = null;
    this.explorer = {
      x: 480,
      y: 360,
      radius: 10,
      speed: 220,
    };
  }

  enter({ canvas }) {
    this.cavern = new CavernRenderer(canvas.width, canvas.height);
    this.particles = new ParticleSystem(canvas.width, canvas.height, 95);
    this.explorer.x = canvas.width / 2;
    this.explorer.y = canvas.height - 120;
  }

  update(dt, { canvas, input, stateManager }) {
    this.time += dt;
    this.particles.update(dt, this.time);

    if (input.isKeyPressed('Escape')) {
      stateManager.change('menu');
      return;
    }

    let dx = 0;
    let dy = 0;

    if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) dx -= 1;
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) dx += 1;
    if (input.isKeyDown('ArrowUp') || input.isKeyDown('KeyW')) dy -= 1;
    if (input.isKeyDown('ArrowDown') || input.isKeyDown('KeyS')) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.explorer.x += dx * this.explorer.speed * dt;
    this.explorer.y += dy * this.explorer.speed * dt;

    this.explorer.x = Math.max(150, Math.min(canvas.width - 150, this.explorer.x));
    this.explorer.y = Math.max(70, Math.min(canvas.height - 85, this.explorer.y));
  }

  render({ canvas }) {
    const { ctx } = canvas;
    this.cavern.renderBackground(ctx, this.time);
    this.cavern.renderSunlightOpenings(ctx, this.time);
    this.cavern.renderAmberWalls(ctx, this.time);
    this.cavern.renderFossils(ctx);
    this.cavern.renderGoldenStructures(ctx, this.time);
    this.cavern.renderCrystals(ctx, this.time);
    this.particles.render(ctx, this.time);

    // Explorer wisp / lantern light
    const { x, y, radius } = this.explorer;
    const aura = ctx.createRadialGradient(x, y, 2, x, y, 75);
    aura.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    aura.addColorStop(0.4, 'rgba(245, 158, 11, 0.22)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, 75, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(254, 243, 199, 0.75)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / Arrows to explore • Esc for Menu', 18, 28);
  }
}
