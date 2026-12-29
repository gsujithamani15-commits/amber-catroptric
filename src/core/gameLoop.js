/**
 * Manages the requestAnimationFrame loop with clamped deltaTime.
 */
export class GameLoop {
  /**
   * @param {Object} options
   * @param {(dt: number) => void} options.onUpdate - Called each frame with delta time in seconds.
   * @param {() => void} options.onRender - Called each frame to draw.
   * @param {number} [options.maxDelta=0.05] - Maximum delta time in seconds to prevent huge jumps.
   */
  constructor({ onUpdate, onRender, maxDelta = 0.05 }) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.maxDelta = maxDelta;

    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTimestamp = 0;
    this.fps = 0;

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  setPaused(paused) {
    this.paused = paused;
    if (!paused) {
      this.lastTimestamp = performance.now();
    }
  }

  _tick(timestamp) {
    if (!this.running) return;

    const rawDelta = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;

    if (rawDelta > 0) {
      this.fps = Math.round(1 / rawDelta);
    }

    const dt = Math.min(rawDelta, this.maxDelta);

    if (!this.paused) {
      this.onUpdate(dt);
    }
    this.onRender();

    this.rafId = requestAnimationFrame(this._tick);
  }
}
