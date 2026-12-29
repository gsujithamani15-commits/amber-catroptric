import { CavernRenderer } from '../world/cavernRenderer.js';
import { ParticleSystem } from '../world/particles.js';
import { AmberPuzzle } from '../puzzle/amberPuzzle.js';

export class PlayState {
  constructor() {
    this.time = 0;
    this.cavern = null;
    this.particles = null;
    this.puzzle = null;
  }

  enter({ canvas }) {
    this.cavern = new CavernRenderer(canvas.width, canvas.height);
    this.particles = new ParticleSystem(canvas.width, canvas.height, 95);
    this.puzzle = new AmberPuzzle(canvas.width / 2, canvas.height / 2 + 8);
  }

  update(dt, { input, stateManager }) {
    this.time += dt;
    this.particles.update(dt, this.time);

    if (input.isKeyPressed('Escape')) {
      stateManager.change('menu');
      return;
    }

    if (input.isKeyPressed('KeyR')) {
      this.puzzle.reset();
    }

    if (input.isKeyPressed('Digit1')) this.puzzle.rotateRing(0, 1);
    if (input.isKeyPressed('Digit2')) this.puzzle.rotateRing(1, 1);
    if (input.isKeyPressed('Digit3')) this.puzzle.rotateRing(2, 1);

    if (input.pointer.justPressed) {
      this.puzzle.handleClick(input.pointer.x, input.pointer.y);
    }
  }

  render({ canvas }) {
    const { ctx, width } = canvas;
    this.cavern.renderBackground(ctx, this.time);
    this.cavern.renderSunlightOpenings(ctx, this.time);
    this.cavern.renderAmberWalls(ctx, this.time);
    this.cavern.renderFossils(ctx);
    this.cavern.renderGoldenStructures(ctx, this.time);
    this.cavern.renderCrystals(ctx, this.time);

    this.puzzle.render(ctx, this.time);
    this.particles.render(ctx, this.time);

    ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click rings (or 1 / 2 / 3) to rotate • R to Reset • Esc for Menu', 18, 28);

    if (this.puzzle.solved) {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SOLAR RECEIVERS ENERGIZED!', width / 2, 48);
    }
  }
}
