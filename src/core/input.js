/**
 * Handles keyboard and pointer input with per-frame state tracking.
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;

    this.keysDown = new Set();
    this.keysPressed = new Set();
    this.keysReleased = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      isDown: false,
      justPressed: false,
      justReleased: false,
    };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  isKeyPressed(code) {
    return this.keysPressed.has(code);
  }

  isKeyReleased(code) {
    return this.keysReleased.has(code);
  }

  /**
   * Clears single-frame edge states. Call at the end of each update tick.
   */
  endFrame() {
    this.keysPressed.clear();
    this.keysReleased.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }

  _onKeyDown(event) {
    if (!this.keysDown.has(event.code)) {
      this.keysPressed.add(event.code);
    }
    this.keysDown.add(event.code);
  }

  _onKeyUp(event) {
    this.keysDown.delete(event.code);
    this.keysReleased.add(event.code);
  }

  _updatePointerCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.clientWidth ? rect.width / this.canvas.clientWidth : 1;
    const scaleY = this.canvas.clientHeight ? rect.height / this.canvas.clientHeight : 1;
    this.pointer.x = (event.clientX - rect.left) / scaleX;
    this.pointer.y = (event.clientY - rect.top) / scaleY;
  }

  _onPointerMove(event) {
    this._updatePointerCoords(event);
  }

  _onPointerDown(event) {
    this._updatePointerCoords(event);
    if (!this.pointer.isDown) {
      this.pointer.justPressed = true;
    }
    this.pointer.isDown = true;
  }

  _onPointerUp(event) {
    this._updatePointerCoords(event);
    if (this.pointer.isDown) {
      this.pointer.justReleased = true;
    }
    this.pointer.isDown = false;
  }
}
