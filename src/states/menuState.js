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
    this.playBtn = { x: canvas.width / 2 - 110, y: canvas.height / 2 + 12, w: 220, h: 46 };
    this.howToBtn = { x: canvas.width / 2 - 110, y: canvas.height / 2 + 72, w: 220, h: 44 };
  }

  update(dt, { input, stateManager }) {
    this.time += dt;
    this.particles.update(dt, this.time);

    if (input.isKeyPressed('Enter') || input.isKeyPressed('Space')) {
      stateManager.change('play');
      return;
    }

    if (input.pointer.justPressed) {
      const { x, y } = input.pointer;
      if (this._hit(this.playBtn, x, y)) {
        stateManager.change('play');
      } else if (this._hit(this.howToBtn, x, y)) {
        stateManager.change('howto');
      }
    }
  }

  _hit(b, x, y) {
    return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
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
    ctx.fillText('AMBER CAVERN', width / 2, height / 2 - 42);

    this._drawButton(ctx, this.playBtn, 'PLAY', '#d97706');
    this._drawButton(ctx, this.howToBtn, 'HOW TO PLAY', '#78350f');
  }

  _drawButton(ctx, b, label, fill) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + 29);
  }
}
