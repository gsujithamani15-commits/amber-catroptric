/**
 * Interactive parabolic reflectors with:
 * - Mouse dragging to aim
 * - Keyboard controls (Tab to cycle, Left/Right or A/D to rotate)
 * - Smooth rotation animations
 * - Per-reflector angle restrictions [minAngle, maxAngle]
 */
export class ParabolicReflectorManager {
  constructor() {
    this.loadLevel(1);
  }

  loadLevel(level) {
    if (level >= 3) {
      this.reflectors = [
        {
          x: 230,
          y: 155,
          sourceX: 230,
          sourceY: 0,
          radius: 32,
          angle: 0.45,
          targetAngle: 0.45,
          minAngle: -0.35,
          maxAngle: 1.55,
        },
        {
          x: 730,
          y: 155,
          sourceX: 760,
          sourceY: 0,
          radius: 32,
          angle: Math.PI - 0.45,
          targetAngle: Math.PI - 0.45,
          minAngle: Math.PI - 1.55,
          maxAngle: Math.PI + 0.35,
        },
        {
          x: 230,
          y: 445,
          sourceX: 230,
          sourceY: 0,
          radius: 32,
          angle: -0.45,
          targetAngle: -0.45,
          minAngle: -1.45,
          maxAngle: 0.35,
        },
        {
          x: 730,
          y: 445,
          sourceX: 760,
          sourceY: 0,
          radius: 32,
          angle: -Math.PI + 0.45,
          targetAngle: -Math.PI + 0.45,
          minAngle: -Math.PI - 0.35,
          maxAngle: -Math.PI + 1.45,
        },
      ];
    } else if (level >= 2) {
      this.reflectors = [
        {
          x: 245,
          y: 165,
          sourceX: 245,
          sourceY: 0,
          radius: 34,
          angle: 0.4,
          targetAngle: 0.4,
          minAngle: -0.35,
          maxAngle: 1.55,
        },
        {
          x: 715,
          y: 165,
          sourceX: 760,
          sourceY: 0,
          radius: 34,
          angle: Math.PI - 0.4,
          targetAngle: Math.PI - 0.4,
          minAngle: Math.PI - 1.55,
          maxAngle: Math.PI + 0.35,
        },
        {
          x: 480,
          y: 470,
          sourceX: 480,
          sourceY: 0,
          radius: 36,
          angle: -Math.PI / 2,
          targetAngle: -Math.PI / 2,
          minAngle: -Math.PI * 0.9,
          maxAngle: -Math.PI * 0.1,
        },
      ];
    } else {
      this.reflectors = [
        {
          x: 245,
          y: 165,
          sourceX: 245,
          sourceY: 0,
          radius: 34,
          angle: 0.55,
          targetAngle: 0.55,
          minAngle: -0.25,
          maxAngle: 1.45,
        },
        {
          x: 715,
          y: 165,
          sourceX: 760,
          sourceY: 0,
          radius: 34,
          angle: Math.PI - 0.55,
          targetAngle: Math.PI - 0.55,
          minAngle: Math.PI - 1.45,
          maxAngle: Math.PI + 0.25,
        },
      ];
    }

    this.selectedIndex = 0;
    this.draggingIndex = -1;
  }

  _clampAngle(r, angle) {
    return Math.max(r.minAngle, Math.min(r.maxAngle, angle));
  }

  onPointerDown(x, y) {
    for (let i = 0; i < this.reflectors.length; i++) {
      const r = this.reflectors[i];
      if (Math.hypot(x - r.x, y - r.y) <= r.radius + 12) {
        this.selectedIndex = i;
        this.draggingIndex = i;
        this._aimAt(r, x, y);
        return true;
      }
    }
    return false;
  }

  onPointerMove(x, y) {
    if (this.draggingIndex === -1) return;
    const r = this.reflectors[this.draggingIndex];
    this._aimAt(r, x, y);
  }

  onPointerUp() {
    this.draggingIndex = -1;
  }

  _aimAt(r, x, y) {
    const raw = Math.atan2(y - r.y, x - r.x);
    r.targetAngle = this._clampAngle(r, raw);
  }

  cycleSelection() {
    this.selectedIndex = (this.selectedIndex + 1) % this.reflectors.length;
  }

  rotateSelected(deltaAngle) {
    const r = this.reflectors[this.selectedIndex];
    if (!r) return;
    r.targetAngle = this._clampAngle(r, r.targetAngle + deltaAngle);
  }

  update(dt, input) {
    if (input.isKeyPressed('Tab')) {
      this.cycleSelection();
    }

    const rotSpeed = 1.8; // rad/s
    if (input.isKeyDown('ArrowLeft') || input.isKeyDown('KeyA')) {
      this.rotateSelected(-rotSpeed * dt);
    }
    if (input.isKeyDown('ArrowRight') || input.isKeyDown('KeyD')) {
      this.rotateSelected(rotSpeed * dt);
    }

    // Smooth rotation animation
    const lerpFactor = Math.min(1, dt * 14);
    for (const r of this.reflectors) {
      r.angle += (r.targetAngle - r.angle) * lerpFactor;
    }
  }

  /**
   * Returns active reflected sunlight rays from each parabolic reflector.
   */
  getBeams() {
    return this.reflectors.map((r) => ({
      x: r.x,
      y: r.y,
      dx: Math.cos(r.angle),
      dy: Math.sin(r.angle),
      length: 520,
    }));
  }

  render(ctx, surgeActive = false) {
    // Incoming sunlight beams from cavern ceiling openings + reflected beams
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const r of this.reflectors) {
      // Incoming beam
      const inGrad = ctx.createLinearGradient(r.sourceX, r.sourceY, r.x, r.y);
      inGrad.addColorStop(0, 'rgba(255, 251, 235, 0.55)');
      inGrad.addColorStop(1, 'rgba(254, 240, 138, 0.75)');
      ctx.strokeStyle = inGrad;
      ctx.lineWidth = surgeActive ? 8 : 5;
      ctx.beginPath();
      ctx.moveTo(r.sourceX, r.sourceY);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();

      // Reflected beam
      const bx = r.x + Math.cos(r.angle) * 520;
      const by = r.y + Math.sin(r.angle) * 520;
      const grad = ctx.createLinearGradient(r.x, r.y, bx, by);
      grad.addColorStop(0, surgeActive ? 'rgba(186, 230, 253, 0.95)' : 'rgba(254, 240, 138, 0.75)');
      grad.addColorStop(0.6, surgeActive ? 'rgba(253, 224, 71, 0.65)' : 'rgba(251, 191, 36, 0.35)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = surgeActive ? 10 : 4;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.restore();

    for (let i = 0; i < this.reflectors.length; i++) {
      const r = this.reflectors[i];
      const isSelected = i === this.selectedIndex;

      ctx.save();
      ctx.translate(r.x, r.y);

      // Angle restriction arc when selected
      if (isSelected) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r.radius + 10, r.minAngle, r.maxAngle);
        ctx.stroke();

        // Aim guide ray
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.3)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(r.angle) * 75, Math.sin(r.angle) * 75);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Parabolic dish
      ctx.rotate(r.angle);

      ctx.strokeStyle = isSelected ? '#fef08a' : '#f59e0b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.quadraticCurveTo(r.radius * 0.45, 0, -r.radius * 0.45, -r.radius * 0.85);
      ctx.moveTo(r.radius * 0.15, 0);
      ctx.quadraticCurveTo(r.radius * 0.45, 0, -r.radius * 0.45, r.radius * 0.85);
      ctx.stroke();

      // Focal point crystal
      ctx.fillStyle = isSelected ? '#ffffff' : '#fde047';
      ctx.beginPath();
      ctx.arc(r.radius * 0.45, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
}
