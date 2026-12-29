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
    this.level = 1;

    this.reset();
  }

  loadLevel(level) {
    this.level = level;
    this.reset();
  }

  reset() {
    this.solved = false;

    // 4 concentric geared rings with tooth counts, angular velocity (momentum), and light channels.
    this.rings = [
      {
        radius: 156,
        thickness: 22,
        teeth: 28,
        angle: (1 / this.slots) * Math.PI * 2,
        targetAngle: (1 / this.slots) * Math.PI * 2,
        vel: 0,
        channels: [0, 4],
        color: '#d97706',
        highlight: '#fbbf24',
      },
      {
        radius: 122,
        thickness: 22,
        teeth: 20,
        angle: (3 / this.slots) * Math.PI * 2,
        targetAngle: (3 / this.slots) * Math.PI * 2,
        vel: 0,
        channels: [0, 2, 4],
        color: '#b45309',
        highlight: '#fcd34d',
      },
      {
        radius: 88,
        thickness: 20,
        teeth: 14,
        angle: (2 / this.slots) * Math.PI * 2,
        targetAngle: (2 / this.slots) * Math.PI * 2,
        vel: 0,
        channels: [0, 4],
        color: '#92400e',
        highlight: '#fde047',
      },
      {
        radius: 56,
        thickness: 18,
        teeth: 8,
        angle: (0 / this.slots) * Math.PI * 2,
        targetAngle: (0 / this.slots) * Math.PI * 2,
        vel: 0,
        channels: [0, 4],
        color: '#78350f',
        highlight: '#fef08a',
      },
    ];

    // Sunlight sources at outer perimeter (slot indices 0..7)
    if (this.level >= 3) {
      this.sources = [
        { slot: 0, label: 'Right' },
        { slot: 2, label: 'Bottom' },
        { slot: 4, label: 'Left' },
        { slot: 6, label: 'Top' },
      ];
    } else {
      this.sources = [
        { slot: 6, label: 'Top' },    // 270 deg (top)
        { slot: 0, label: 'Right' },  // 0 deg (right)
      ];
    }

    // Solar receivers at outer perimeter
    if (this.level >= 3) {
      this.receivers = [
        { slot: 1, energized: false, activation: 0 },
        { slot: 3, energized: false, activation: 0 },
        { slot: 5, energized: false, activation: 0 },
        { slot: 7, energized: false, activation: 0 },
      ];
    } else if (this.level >= 2) {
      this.receivers = [
        { slot: 1, energized: false, activation: 0 }, // 45 deg
        { slot: 3, energized: false, activation: 0 }, // 135 deg
        { slot: 5, energized: false, activation: 0 }, // 225 deg
      ];
    } else {
      this.receivers = [
        { slot: 2, energized: false, activation: 0 }, // 90 deg (bottom)
        { slot: 4, energized: false, activation: 0 }, // 180 deg (left)
      ];
    }

    // Hidden path node unlocked by special reflector combination (2+ beams)
    this.hiddenNode = {
      slot: this.level >= 3 ? 6 : 7,
      energized: false,
      activation: 0,
      unlocked: false,
    };

    this._evaluateBeams();
  }

  /**
   * Rotates a ring by `dir` slots (+1 clockwise, -1 counter-clockwise)
   * and transfers direction-dependent angular momentum to neighboring rings using gear ratios.
   */
  rotateRing(index, dir = 1) {
    const ring = this.rings[index];
    if (!ring) return;

    const baseDelta = (dir / this.slots) * Math.PI * 2;
    const impulse = dir * 3.2;

    ring.targetAngle += baseDelta;
    ring.vel += impulse;

    // Propagate outward (i - 1) with opposite direction & gear ratio
    let prevDelta = baseDelta;
    let prevImpulse = impulse;
    for (let i = index - 1; i >= 0; i--) {
      const ratio = this.rings[i + 1].teeth / this.rings[i].teeth;
      prevDelta = -prevDelta * ratio;
      prevImpulse = -prevImpulse * ratio;
      this.rings[i].targetAngle += prevDelta;
      this.rings[i].vel += prevImpulse;
    }

    // Propagate inward (i + 1) with opposite direction & gear ratio
    prevDelta = baseDelta;
    prevImpulse = impulse;
    for (let i = index + 1; i < this.rings.length; i++) {
      const ratio = this.rings[i - 1].teeth / this.rings[i].teeth;
      prevDelta = -prevDelta * ratio;
      prevImpulse = -prevImpulse * ratio;
      this.rings[i].targetAngle += prevDelta;
      this.rings[i].vel += prevImpulse;
    }

    // Hidden path node unlocked by special reflector combination (2+ beams)
    this.hiddenNode = {
      slot: this.level >= 3 ? 6 : 7,
      energized: false,
      activation: 0,
      unlocked: false,
    };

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
    const step = Math.round((ring.angle / (Math.PI * 2)) * this.slots);
    const normalized = ((slot - step) % this.slots + this.slots) % this.slots;
    return ring.channels.includes(normalized);
  }

  /**
   * Updates ring gear momentum, receiver activation animations, and reflected beams.
   */
  update(dt, reflectedBeams = [], surgeActive = false) {
    const damping = Math.exp(-5.5 * dt);
    const spring = Math.min(1, dt * 10);
    for (const ring of this.rings) {
      ring.angle += ring.vel * dt;
      ring.vel *= damping;
      ring.angle += (ring.targetAngle - ring.angle) * spring;
    }

    this._evaluateBeams(reflectedBeams, surgeActive);

    const chargeRate = surgeActive ? 4.4 : 2.2;
    for (const rec of this.receivers) {
      if (rec.energized) {
        rec.activation = Math.min(1, rec.activation + dt * chargeRate);
      } else {
        rec.activation = Math.max(0, rec.activation - dt * 1.4);
      }
    }

    if (this.hiddenNode.energized) {
      this.hiddenNode.activation = Math.min(1, this.hiddenNode.activation + dt * chargeRate);
      if (this.hiddenNode.activation >= 0.99) {
        this.hiddenNode.unlocked = true;
      }
    } else {
      this.hiddenNode.activation = Math.max(0, this.hiddenNode.activation - dt * 1.2);
    }

    this.solved = this.receivers.every((r) => r.activation >= 0.99);
  }

  _countBeamsHitting(rx, ry, reflectedBeams, hitRadius = 22) {
    let count = 0;
    for (const b of reflectedBeams) {
      const vx = rx - b.x;
      const vy = ry - b.y;
      const proj = vx * b.dx + vy * b.dy;
      if (proj < 0 || proj > b.length) continue;
      const closestX = b.x + b.dx * proj;
      const closestY = b.y + b.dy * proj;
      if (Math.hypot(rx - closestX, ry - closestY) <= hitRadius) {
        count += 1;
      }
    }
    return count;
  }

  _evaluateBeams(reflectedBeams = [], surgeActive = false) {
    const hitRadius = surgeActive ? 48 : 22;
    for (const rec of this.receivers) {
      const angle = this._slotAngle(rec.slot);
      const rx = this.cx + Math.cos(angle) * 195;
      const ry = this.cy + Math.sin(angle) * 195;
      rec.energized = this._countBeamsHitting(rx, ry, reflectedBeams, hitRadius) > 0;
    }

    if (this.hiddenNode) {
      const hAngle = this._slotAngle(this.hiddenNode.slot);
      const hx = this.cx + Math.cos(hAngle) * 195;
      const hy = this.cy + Math.sin(hAngle) * 195;
      const requiredBeams = surgeActive ? 1 : 2;
      this.hiddenNode.energized =
        this._countBeamsHitting(hx, hy, reflectedBeams, hitRadius) >= requiredBeams;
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

      // Gear teeth along outer rim
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.angle);
      ctx.fillStyle = ring.color;
      const outerR = ring.radius + ring.thickness / 2;
      for (let t = 0; t < ring.teeth; t++) {
        const a = (t / ring.teeth) * Math.PI * 2;
        ctx.save();
        ctx.rotate(a);
        ctx.fillRect(outerR - 2, -3, 6, 6);
        ctx.restore();
      }
      ctx.restore();

      // Light-conducting channel notches
      for (const ch of ring.channels) {
        const angle = ring.angle + this._slotAngle(ch);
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

    // Solar Receivers with activation animations & progress rings
    for (const rec of this.receivers) {
      const angle = this._slotAngle(rec.slot);
      const rx = cx + Math.cos(angle) * 195;
      const ry = cy + Math.sin(angle) * 195;

      // Expanding activation aura
      if (rec.activation > 0) {
        const auraR = 18 + rec.activation * 16 + Math.sin(time * 5) * 2;
        const aura = ctx.createRadialGradient(rx, ry, 2, rx, ry, auraR);
        aura.addColorStop(0, `rgba(254, 240, 138, ${0.75 * rec.activation})`);
        aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(rx, ry, auraR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = rec.energized ? '#fef08a' : '#451a03';
      ctx.beginPath();
      ctx.arc(rx, ry, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = rec.energized ? '#fde047' : '#b45309';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Circular progress indicator
      if (rec.activation > 0) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          rx,
          ry,
          19,
          -Math.PI / 2,
          -Math.PI / 2 + rec.activation * Math.PI * 2
        );
        ctx.stroke();
      }
    }

    // Hidden Path Node (requires 2+ reflectors combined)
    if (this.hiddenNode) {
      const hAngle = this._slotAngle(this.hiddenNode.slot);
      const hx = cx + Math.cos(hAngle) * 195;
      const hy = cy + Math.sin(hAngle) * 195;
      ctx.strokeStyle = this.hiddenNode.unlocked ? '#38bdf8' : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(hx, hy, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (this.hiddenNode.unlocked) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
