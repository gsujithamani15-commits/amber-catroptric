/**
 * Tracks creative achievement badges, bonus points, and unlockable rewards.
 */
export class AchievementManager {
  constructor() {
    this.badges = [
      { id: 'first_light', name: 'First Light', bonus: 100, unlocked: false },
      { id: 'gear_master', name: 'Gear Master', bonus: 150, unlocked: false },
      { id: 'hidden_seeker', name: 'Hidden Path Seeker', bonus: 200, unlocked: false },
      { id: 'amber_champion', name: 'Amber Champion', bonus: 500, unlocked: false },
    ];
    this.toastText = '';
    this.toastTimer = 0;
  }

  unlock(id) {
    const badge = this.badges.find((b) => b.id === id);
    if (!badge || badge.unlocked) return 0;
    badge.unlocked = true;
    this.toastText = `BADGE UNLOCKED: ${badge.name} (+${badge.bonus} pts)`;
    this.toastTimer = 3.0;
    return badge.bonus;
  }

  getUnlockedCount() {
    return this.badges.filter((b) => b.unlocked).length;
  }

  update(dt) {
    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = '';
    }
  }

  renderToast(ctx, width) {
    if (!this.toastText) return;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 10, 2, 0.9)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(width / 2 - 210, 86, 420, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.toastText, width / 2, 108);
    ctx.restore();
  }
}
