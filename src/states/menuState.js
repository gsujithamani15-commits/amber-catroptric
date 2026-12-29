import { CavernRenderer } from '../world/cavernRenderer.js';
import { ParticleSystem } from '../world/particles.js';

export class MenuState {
  constructor() {
    this.time = 0;
    this.cavern = null;
    this.particles = null;
  }

  enter({ canvas }) {
    this.cavern = new CavernRenderer(canvas.width, canvas.height);
    this.particles = new ParticleSystem(canvas.width, canvas.height, 70);
  }

  update(dt, { input, stateManager }) {
    this.time += dt;
    this.particles.update(dt, this.time);

    if (input.isKeyPressed('Enter') || input.isKeyPressed('Space') || input.pointer.justPressed) {
      stateManager.change('play');
    }
  }

  render({ canvas }) {
    const { ctx, width, height } = canvas;
    this.cavern.renderBackground(ctx, this.time);
    this.cavern.renderSunlightOpenings(ctx, this.time);
    this.cavern.renderAmberWalls(ctx, this.time);
    this.cavern.renderFossils(ctx);
    this.cavern.renderGoldenStructures(ctx, this.time);
    this.cavern.renderCrystals(ctx, this.time);
    this.particles.render(ctx, this.time);

    // Subtle dark vignette for title legibility
    ctx.fillStyle = 'rgba(12, 6, 2, 0.45)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AMBER CAVERN', width / 2, height / 2 - 20);

    ctx.fillStyle = '#fcd34d';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press Enter, Space, or Click to Explore', width / 2, height / 2 + 26);
  }
}
