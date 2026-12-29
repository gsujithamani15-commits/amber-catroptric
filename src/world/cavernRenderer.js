/**
 * Procedural renderer for the Fossilized Amber Cavern:
 * - Deep cavern atmosphere & glowing amber walls
 * - Sunlight openings & volumetric god-rays
 * - Embedded ancient fossils (ammonites, ferns, bones)
 * - Golden ancient ruin structures
 * - Faceted glowing crystal clusters
 */
export class CavernRenderer {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  renderBackground(ctx, time) {
    const { width, height } = this;

    // Deep warm cavern gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#1a0d04');
    bgGrad.addColorStop(0.45, '#2b1406');
    bgGrad.addColorStop(1, '#120802');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Distant glowing amber core mist
    const mistGrad = ctx.createRadialGradient(
      width * 0.52,
      height * 0.45,
      40,
      width * 0.52,
      height * 0.45,
      width * 0.6
    );
    const mistPulse = 0.22 + 0.04 * Math.sin(time * 0.7);
    mistGrad.addColorStop(0, `rgba(245, 158, 11, ${mistPulse})`);
    mistGrad.addColorStop(0.5, 'rgba(180, 83, 9, 0.12)');
    mistGrad.addColorStop(1, 'rgba(18, 8, 2, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 0, width, height);
  }

  renderSunlightOpenings(ctx, time) {
    const shafts = [
      { x1: 210, x2: 280, bx1: 90, bx2: 370, intensity: 0.16 },
      { x1: 470, x2: 560, bx1: 350, bx2: 690, intensity: 0.22 },
      { x1: 730, x2: 790, bx1: 630, bx2: 880, intensity: 0.14 },
    ];

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < shafts.length; i++) {
      const s = shafts[i];
      const shimmer = 0.85 + 0.15 * Math.sin(time * 0.9 + i * 1.7);
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, `rgba(255, 243, 196, ${s.intensity * 1.4 * shimmer})`);
      grad.addColorStop(0.55, `rgba(251, 191, 36, ${s.intensity * 0.7 * shimmer})`);
      grad.addColorStop(1, 'rgba(245, 158, 11, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(s.x1, 0);
      ctx.lineTo(s.x2, 0);
      ctx.lineTo(s.bx2, this.height);
      ctx.lineTo(s.bx1, this.height);
      ctx.closePath();
      ctx.fill();

      // Bright ceiling opening rim
      const rimGrad = ctx.createRadialGradient(
        (s.x1 + s.x2) / 2,
        0,
        4,
        (s.x1 + s.x2) / 2,
        0,
        65
      );
      rimGrad.addColorStop(0, `rgba(255, 251, 235, ${0.75 * shimmer})`);
      rimGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = rimGrad;
      ctx.fillRect(s.x1 - 50, 0, s.x2 - s.x1 + 100, 70);
    }

    ctx.restore();
  }

  renderAmberWalls(ctx, time) {
    const { width, height } = this;

    // Left glowing amber wall
    const leftGrad = ctx.createLinearGradient(0, 0, 210, 0);
    leftGrad.addColorStop(0, '#451a03');
    leftGrad.addColorStop(0.55, '#92400e');
    leftGrad.addColorStop(0.85, '#d97706');
    leftGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.fillStyle = leftGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(155, 0);
    ctx.lineTo(125, 120);
    ctx.lineTo(175, 240);
    ctx.lineTo(135, 360);
    ctx.lineTo(190, 470);
    ctx.lineTo(160, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Right glowing amber wall
    const rightGrad = ctx.createLinearGradient(width, 0, width - 220, 0);
    rightGrad.addColorStop(0, '#451a03');
    rightGrad.addColorStop(0.55, '#92400e');
    rightGrad.addColorStop(0.85, '#d97706');
    rightGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.fillStyle = rightGrad;
    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.lineTo(width - 150, 0);
    ctx.lineTo(width - 185, 140);
    ctx.lineTo(width - 135, 260);
    ctx.lineTo(width - 195, 390);
    ctx.lineTo(width - 150, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Ceiling & floor framing
    ctx.fillStyle = '#1c0b03';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(210, 0);
    ctx.lineTo(185, 36);
    ctx.lineTo(110, 52);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(280, 0);
    ctx.lineTo(470, 0);
    ctx.lineTo(430, 42);
    ctx.lineTo(335, 48);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(560, 0);
    ctx.lineTo(730, 0);
    ctx.lineTo(680, 38);
    ctx.lineTo(600, 46);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(790, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 45);
    ctx.lineTo(840, 38);
    ctx.closePath();
    ctx.fill();

    // Cavern floor
    const floorGrad = ctx.createLinearGradient(0, height - 95, 0, height);
    floorGrad.addColorStop(0, '#3b1806');
    floorGrad.addColorStop(0.5, '#240e03');
    floorGrad.addColorStop(1, '#120601');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, height - 68);
    ctx.lineTo(180, height - 82);
    ctx.lineTo(380, height - 64);
    ctx.lineTo(580, height - 78);
    ctx.lineTo(780, height - 62);
    ctx.lineTo(width, height - 74);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Subtle glowing amber veins along the walls
    const veinAlpha = 0.25 + 0.1 * Math.sin(time * 1.4);
    ctx.strokeStyle = `rgba(253, 224, 71, ${veinAlpha})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(35, 95);
    ctx.quadraticCurveTo(95, 160, 75, 250);
    ctx.quadraticCurveTo(60, 320, 120, 410);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(width - 45, 110);
    ctx.quadraticCurveTo(width - 110, 190, width - 85, 290);
    ctx.quadraticCurveTo(width - 65, 360, width - 120, 440);
    ctx.stroke();
  }

  renderFossils(ctx) {
    ctx.save();
    // Ammonite spiral embedded in left amber wall
    this._drawAmmonite(ctx, 82, 200, 26);
    this._drawAmmonite(ctx, widthOffset(this.width, 78), 325, 20);

    // Ancient fern imprint in right amber wall
    this._drawFern(ctx, this.width - 92, 165, 42);

    // Prehistoric bone/rib silhouette in lower left amber
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.72)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(52, 370);
    ctx.quadraticCurveTo(92, 382, 108, 415);
    ctx.moveTo(64, 388);
    ctx.quadraticCurveTo(96, 398, 112, 428);
    ctx.stroke();
    ctx.restore();
  }

  _drawAmmonite(ctx, cx, cy, maxR) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const turns = 2.8;
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = t * turns * Math.PI * 2;
      const r = t * maxR;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  _drawFern(ctx, x, y, length) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -length);
    for (let i = 6; i < length; i += 7) {
      const span = (1 - i / length) * 14 + 3;
      ctx.moveTo(0, -i);
      ctx.lineTo(-span, -i - 4);
      ctx.moveTo(0, -i);
      ctx.lineTo(span, -i - 4);
    }
    ctx.stroke();
    ctx.restore();
  }

  renderGoldenStructures(ctx, time) {
    const floorY = this.height - 74;

    // Ancient golden archway / temple pillars in center-right
    this._drawGoldenPillar(ctx, 415, floorY, 175, 28, time);
    this._drawGoldenPillar(ctx, 545, floorY, 175, 28, time);

    // Golden lintel / arch beam connecting the pillars
    const beamGrad = ctx.createLinearGradient(405, floorY - 195, 585, floorY - 165);
    beamGrad.addColorStop(0, '#b45309');
    beamGrad.addColorStop(0.5, '#fbbf24');
    beamGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(405, floorY - 195, 180, 22);

    // Engraved golden sun emblem on lintel
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(495, floorY - 184, 7, 0, Math.PI * 2);
    ctx.stroke();

    // Golden altar/pedestal between pillars
    ctx.fillStyle = '#d97706';
    ctx.fillRect(470, floorY - 38, 50, 38);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(464, floorY - 44, 62, 8);
  }

  _drawGoldenPillar(ctx, x, floorY, h, w, time) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.35, '#f59e0b');
    grad.addColorStop(0.65, '#fde047');
    grad.addColorStop(1, '#78350f');

    ctx.fillStyle = grad;
    ctx.fillRect(x, floorY - h, w, h);

    // Base & capital
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x - 5, floorY - 12, w + 10, 12);
    ctx.fillRect(x - 4, floorY - h, w + 8, 10);

    // Subtle glowing rune line
    const glow = 0.4 + 0.3 * Math.sin(time * 2 + x);
    ctx.strokeStyle = `rgba(254, 240, 138, ${glow})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, floorY - h + 22);
    ctx.lineTo(x + w / 2, floorY - 22);
    ctx.stroke();
  }

  renderCrystals(ctx, time) {
    const floorY = this.height - 68;
    const clusters = [
      { x: 225, y: floorY - 6, scale: 1.15 },
      { x: 315, y: floorY + 2, scale: 0.85 },
      { x: 655, y: floorY - 4, scale: 1.2 },
      { x: 740, y: floorY + 4, scale: 0.9 },
    ];

    for (let i = 0; i < clusters.length; i++) {
      const c = clusters[i];
      const pulse = 0.75 + 0.25 * Math.sin(time * 1.8 + i * 1.3);
      this._drawCrystalCluster(ctx, c.x, c.y, c.scale, pulse);
    }
  }

  _drawCrystalCluster(ctx, x, y, scale, pulse) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft crystal glow
    const glow = ctx.createRadialGradient(0, -25, 2, 0, -25, 55);
    glow.addColorStop(0, `rgba(251, 191, 36, ${0.35 * pulse})`);
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -25, 55, 0, Math.PI * 2);
    ctx.fill();

    // Individual crystal shards
    this._drawShard(ctx, -14, 0, -22, -42, -4, -36, '#d97706', '#fde047');
    this._drawShard(ctx, 10, 0, 20, -48, 28, -32, '#b45309', '#fbbf24');
    this._drawShard(ctx, -2, 0, -4, -64, 12, -52, '#f59e0b', '#fef08a');

    ctx.restore();
  }

  _drawShard(ctx, bx, by, tx, ty, rx, ry, darkColor, lightColor) {
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx + 8, by);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.lineTo(rx, ry);
    ctx.lineTo(bx + 8, by);
    ctx.closePath();
    ctx.fill();
  }
}

function widthOffset(width, offset) {
  return width - offset;
}
