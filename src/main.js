import { CanvasManager } from './core/canvas.js';
import { GameLoop } from './core/gameLoop.js';
import { InputManager } from './core/input.js';
import { StateManager } from './core/stateManager.js';
import { MenuState } from './states/menuState.js';
import { PlayState } from './states/playState.js';
import { HowToPlayState } from './states/howToPlayState.js';

function init() {
  const canvas = new CanvasManager('game-canvas', 960, 540);
  const input = new InputManager(canvas.canvas);

  const context = {
    canvas,
    input,
    stateManager: null,
  };

  const stateManager = new StateManager(context);
  context.stateManager = stateManager;

  stateManager.register('menu', new MenuState());
  stateManager.register('play', new PlayState());
  stateManager.register('howto', new HowToPlayState());
  stateManager.change('menu');

  const loop = new GameLoop({
    onUpdate: (dt) => {
      stateManager.update(dt);
      input.endFrame();
    },
    onRender: () => {
      stateManager.render();
    },
  });

  loop.start();
}

window.addEventListener('DOMContentLoaded', init);
