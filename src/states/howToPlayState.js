import { CavernRenderer } from '../world/cavernRenderer.js';
import { ParticleSystem } from '../world/particles.js';

export class HowToPlayState {
  constructor() {
    this.time = 0;
    this.cavern = null;
    this.particles = null;
    this.backBtn = { x: 0, y: 0, w: 200, h: 44 };
  }

  enter({ canvas }) {
    this.cavern = new CavernRenderer(canvas.width, canvas.height);
    this.particles = new ParticleSystem(canvas.width, canvas.height, 55);
    this.backBtn = { x: canvas.width / 2 - 100, y: canvas.height - 82, w: 200, h: 44 };
  }

  update(dt, { input, stateManager }) {
    this.time += dt;
    this.particles.update(dt, this.time);

    if (input.isKeyPressed('Escape') || input.isKeyPressed('Enter')) {
      stateManager.change('menu');
      return;
    }

    if (input.pointer.justPressed) {
      const { x, y } = input.pointer;
      const b = this.backBtn;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        stateManager.change('menu');
      }
    }
  }

  render({ canvas }) {
    const { ctx, width, height } = canvas;
    this.cavern.renderBackground(ctx, this.time);
    this.cavern.renderSunlightOpenings(ctx, this.time);
    this.cavern.renderAmberWalls(ctx, this.time);
    this.particles.render(ctx, this.time);

    ctx.fillStyle = 'rgba(12, 6, 2, 0.72)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('HOW TO PLAY & CONTROLS', width / 2, 74);

    const lines = [
      '• Click concentric rings (or press 1, 2, 3) to rotate coupled gears.',
      '• Drag parabolic reflectors (or press Tab + A/D / Arrows) to aim sunbeams.',
      '• Concentrate reflected sunbeams into all Solar Receivers to charge them to 100%.',
      '• Watch out for falling amber resin! Press C to clear hardened resin (-15 if empty).',
      '• Press P or Esc to Pause, R for Instant Restart, and M to Mute/Unmute audio.',
    ];

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde68a';
    ctx.font = '16px system-ui, sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2 - 310, 145 + idx * 44);
    });

    const b = this.backBtn;
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BACK TO MENU', b.x + b.w / 2, b.y + 28);
  }
}
