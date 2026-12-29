/**
 * Initializes and manages the HTML5 Canvas and its 2D rendering context.
 */
export class CanvasManager {
  /**
   * @param {string} canvasId - DOM id of the canvas element.
   * @param {number} width - Logical width of the game viewport.
   * @param {number} height - Logical height of the game viewport.
   */
  constructor(canvasId, width = 960, height = 540) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      throw new Error(`Canvas element with id "${canvasId}" not found.`);
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = width;
    this.height = height;
    this.dpr = window.devicePixelRatio || 1;

    this.resize(width, height);
  }

  /**
   * Sets logical dimensions and scales backing store for devicePixelRatio.
   * @param {number} width
   * @param {number} height
   */
  resize(width, height) {
    this.width = width;
    this.height = height;
    this.dpr = window.devicePixelRatio || 1;

    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  /**
   * Clears the entire logical canvas.
   * @param {string} [fillColor] - Optional background color to fill.
   */
  clear(fillColor = '#161b22') {
    this.ctx.fillStyle = fillColor;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}
