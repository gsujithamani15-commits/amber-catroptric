export class MenuState {
  enter() {
    // Initialize menu state if needed
  }

  update(_dt, { input, stateManager }) {
    if (input.isKeyPressed('Enter') || input.isKeyPressed('Space') || input.pointer.justPressed) {
      stateManager.change('play');
    }
  }

  render({ canvas }) {
    const { ctx, width, height } = canvas;
    canvas.clear('#0d1117');

    ctx.fillStyle = '#f0f6fc';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AMBER', width / 2, height / 2 - 24);

    ctx.fillStyle = '#8b949e';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press Enter, Space, or Click to Start', width / 2, height / 2 + 24);
  }
}
