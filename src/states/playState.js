export class PlayState {
  constructor() {
    this.player = {
      x: 480,
      y: 270,
      size: 32,
      speed: 260,
    };
  }

  enter({ canvas }) {
    this.player.x = canvas.width / 2;
    this.player.y = canvas.height / 2;
  }

  update(dt, { canvas, input, stateManager }) {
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

    this.player.x += dx * this.player.speed * dt;
    this.player.y += dy * this.player.speed * dt;

    const half = this.player.size / 2;
    this.player.x = Math.max(half, Math.min(canvas.width - half, this.player.x));
    this.player.y = Math.max(half, Math.min(canvas.height - half, this.player.y));
  }

  render({ canvas }) {
    const { ctx } = canvas;
    canvas.clear('#161b22');

    const half = this.player.size / 2;
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(this.player.x - half, this.player.y - half, this.player.size, this.player.size);

    ctx.fillStyle = '#8b949e';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('WASD / Arrows to move • Esc for Menu', 16, 28);
  }
}
