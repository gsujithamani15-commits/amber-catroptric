/**
 * Circular-ring sunlight & solar-receiver puzzle board.
 * Players rotate concentric amber/golden rings to align light channels
 * between sunlight sources and solar receivers.
 */
export class AmberPuzzle {
  /**
   * @param {number} cx - Center X of the puzzle board.
   * @param {number} cy - Center Y of the puzzle board.
   */
  constructor(cx, cy) {
    this.cx = cx;
    this.cy = cy;
    this.slots = 8; // 45-degree increments
    this.solved = false;

    this.reset();
  }

  reset() {
    this.solved = false;

    // 3 concentric rings; each has two opposite light-conducting channels (offset 0 and 4)
    // plus a secondary prism branch on the middle ring.
    this.rings = [
      {
        radius: 145,
        thickness: 26,
        step: 1,
        channels: [0, 4],
        color: '#d97706',
        highlight: '#fbbf24',
      },
      {
        radius: 105,
        thickness: 26,
        step: 3,
        channels: [0, 2, 4],
        color: '#b45309',
        highlight: '#fcd34d',
      },
      {
        radius: 65,
        thickness: 24,
        step: 2,
        channels: [0, 4],
        color: '#92400e',
        highlight: '#fef08a',
      },
    ];

    // Sunlight sources at outer perimeter (slot indices 0..7)
    this.sources = [
      { slot: 6, label: 'Top' },    // 270 deg (top)
      { slot: 0, label: 'Right' },  // 0 deg (right)
    ];

    // Solar receivers at outer perimeter
    this.receivers = [
      { slot: 2, energized: false }, // 90 deg (bottom)
      { slot: 4, energized: false }, // 180 deg (left)
    ];

    this._evaluateBeams();
  }

  /**
   * Rotates a ring by `dir` slots (+1 clockwise, -1 counter-clockwise).
   */
  rotateRing(index, dir = 1) {
    const ring = this.rings[index];
    if (!ring) return;
    ring.step = (ring.step + dir + this.slots) % this.slots;
    this._evaluateBeams();
  }

  /**
   * Handles pointer click in canvas coordinates.
   * @returns {boolean} True if a ring was clicked.
   */
  handleClick(x, y) {
    const dx = x - this.cx;
    const dy = y - this.cy;
    const dist = Math.hypot(dx, dy);

    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const half = r.thickness / 2 + 4;
      if (dist >= r.radius - half && dist <= r.radius + half) {
        this.rotateRing(i, 1);
        return true;
      }
    }
    return false;
  }

  _hasChannelAt(ring, slot) {
    const normalized = ((slot - ring.step) % this.slots + this.slots) % this.slots;
    return ring.channels.includes(normalized);
  }

  _evaluateBeams() {
    for (const rec of this.receivers) {
      rec.energized = false;
    }

    this.activeBeams = [];

    for (const src of this.sources) {
      // Beam enters from outer source slot toward the center
      const s = src.slot;
      const r0Open = this._hasChannelAt(this.rings[0], s);
      const r1Open = r0Open && this._hasChannelAt(this.rings[1], s);
      const r2Open = r1Open && this._hasChannelAt(this.rings[2], s);

      // Determine how far inward the beam reaches
      let innerRadius = this.rings[0].radius + this.rings[0].thickness / 2;
      if (r0Open) innerRadius = this.rings[1].radius + this.rings[1].thickness / 2;
      if (r1Open) innerRadius = this.rings[2].radius + this.rings[2].thickness / 2;
      if (r2Open) innerRadius = 0;

      this.activeBeams.push({
        slot: s,
        fromR: 195,
        toR: innerRadius,
      });

      // If beam reaches the center core, it can exit through any aligned opposite/branched channel
      if (r2Open) {
        for (const rec of this.receivers) {
          const rs = rec.slot;
          const out2 = this._hasChannelAt(this.rings[2], rs);
          const out1 = out2 && this._hasChannelAt(this.rings[1], rs);
          const out0 = out1 && this._hasChannelAt(this.rings[0], rs);

          if (out0) {
            rec.energized = true;
            this.activeBeams.push({
              slot: rs,
              fromR: 0,
              toR: 195,
            });
          }
        }
      }
    }

    this.solved = this.receivers.every((r) => r.energized);
  }

  _slotAngle(slot) {
    return (slot / this.slots) * Math.PI * 2;
  }

  render(ctx, time) {
    const { cx, cy } = this;
    ctx.save();

    // Stone & gold backing plate
    const plateGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 195);
    plateGrad.addColorStop(0, 'rgba(45, 22, 6, 0.92)');
    plateGrad.addColorStop(0.85, 'rgba(28, 12, 3, 0.95)');
    plateGrad.addColorStop(1, 'rgba(18, 8, 2, 0)');
    ctx.fillStyle = plateGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 195, 0, Math.PI * 2);
    ctx.fill();

    // Concentric rings
    for (let i = 0; i < this.rings.length; i++) {
      const ring = this.rings[i];

      // Ring body
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.thickness;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Golden rim
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.radius + ring.thickness / 2, 0, Math.PI * 2);
      ctx.stroke();

      // Light-conducting channel notches
      for (const ch of ring.channels) {
        const angle = this._slotAngle(ring.step + ch);
        const x1 = cx + Math.cos(angle) * (ring.radius - ring.thickness / 2);
        const y1 = cy + Math.sin(angle) * (ring.radius - ring.thickness / 2);
        const x2 = cx + Math.cos(angle) * (ring.radius + ring.thickness / 2);
        const y2 = cy + Math.sin(angle) * (ring.radius + ring.thickness / 2);

        ctx.strokeStyle = ring.highlight;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    // Active sunlight beams
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const beam of this.activeBeams) {
      const angle = this._slotAngle(beam.slot);
      const x1 = cx + Math.cos(angle) * beam.fromR;
      const y1 = cy + Math.sin(angle) * beam.fromR;
      const x2 = cx + Math.cos(angle) * beam.toR;
      const y2 = cy + Math.sin(angle) * beam.toR;

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();

    // Central Amber Core
    const corePulse = 0.75 + 0.25 * Math.sin(time * 3);
    const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
    coreGrad.addColorStop(0, this.solved ? '#ffffff' : '#fef08a');
    coreGrad.addColorStop(0.5, this.solved ? '#fbbf24' : '#d97706');
    coreGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34 * (this.solved ? 1.2 : corePulse), 0, Math.PI * 2);
    ctx.fill();

    // Sunlight Sources
    for (const src of this.sources) {
      const angle = this._slotAngle(src.slot);
      const sx = cx + Math.cos(angle) * 195;
      const sy = cy + Math.sin(angle) * 195;

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Solar Receivers
    for (const rec of this.receivers) {
      const angle = this._slotAngle(rec.slot);
      const rx = cx + Math.cos(angle) * 195;
      const ry = cy + Math.sin(angle) * 195;

      ctx.fillStyle = rec.energized ? '#fef08a' : '#451a03';
      ctx.beginPath();
      ctx.arc(rx, ry, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rec.energized ? '#fde047' : '#b45309';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();
  }
}
