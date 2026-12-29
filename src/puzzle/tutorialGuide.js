/**
 * Step-by-step interactive instruction guide teaching:
 * 1. Selecting & rotating rings
 * 2. Understanding interconnected gear ratios
 * 3. Rotating reflectors & redirecting sunbeams
 * 4. Activating solar receivers
 */
export class TutorialGuide {
  constructor() {
    this.steps = [
      {
        title: '1. Select & Rotate Rings',
        text: 'Click any concentric ring (or press 1, 2, 3) to rotate its light channels.',
      },
      {
        title: '2. Gear Connections',
        text: 'Meshed rings counter-rotate automatically at their gear ratios (24 : 16 : 8 teeth).',
      },
      {
        title: '3. Rotate Reflectors & Redirect Beams',
        text: 'Drag a parabolic reflector (or press Tab + A/D / Arrows) to aim its sunbeam.',
      },
      {
        title: '4. Activate Solar Receivers',
        text: 'Concentrate sunbeams onto both solar receivers until their progress rings reach 100%.',
      },
    ];
    this.currentStep = 0;
    this.completed = false;
  }

  onRingRotated() {
    if (this.currentStep === 0) {
      this.currentStep = 1;
    } else if (this.currentStep === 1) {
      this.currentStep = 2;
    }
  }

  onReflectorMoved() {
    if (this.currentStep === 2) {
      this.currentStep = 3;
    }
  }

  onPuzzleSolved() {
    this.completed = true;
  }

  render(ctx, width, height) {
    const step = this.steps[this.currentStep];
    const boxW = 540;
    const boxH = 54;
    const x = (width - boxW) / 2;
    const y = height - boxH - 14;

    ctx.save();
    ctx.fillStyle = 'rgba(18, 8, 2, 0.84)';
    ctx.strokeStyle = this.completed ? '#fde047' : 'rgba(245, 158, 11, 0.6)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(
      this.completed ? 'Tutorial Complete — All Receivers Activated!' : step.title,
      width / 2,
      y + 21
    );

    ctx.fillStyle = '#fef3c7';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(
      this.completed
        ? 'Press R to reset the puzzle or Esc to return to the menu.'
        : step.text,
      width / 2,
      y + 41
    );
    ctx.restore();
  }
}
