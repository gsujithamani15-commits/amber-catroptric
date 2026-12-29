import { CavernRenderer } from '../world/cavernRenderer.js';
import { ParticleSystem } from '../world/particles.js';
import { AmberPuzzle } from '../puzzle/amberPuzzle.js';
import { ParabolicReflectorManager } from '../puzzle/reflectors.js';
import { TutorialGuide } from '../puzzle/tutorialGuide.js';
import { ResinDropletManager } from '../world/resinDroplets.js';
import { SoundManager } from '../audio/soundManager.js';
import { AchievementManager } from '../puzzle/achievements.js';

export class PlayState {
  constructor() {
    this.time = 0;
    this.levelTime = 0;
    this.moves = 0;
    this.level = 1;
    this.score = 0;
    this.levelCleared = false;
    this.cavern = null;
    this.particles = null;
    this.puzzle = null;
    this.reflectors = null;
    this.tutorial = null;
    this.resinDroplets = null;
    this.sound = new SoundManager();
    this.achievements = new AchievementManager();
    this.prevChargedCount = 0;
    this.prevImpactCount = 0;
    this.bonusAwarded = false;
    this.solarSurgeTimer = 0;
    this.solarSurgeCooldown = 0;
  }

  enter({ canvas }) {
    this.level = 1;
    this.score = 0;
    this.levelTime = 0;
    this.moves = 0;
    this.levelCleared = false;
    this.paused = false;
    this.gameOver = false;
    this.finalVictory = false;
    this.prevChargedCount = 0;
    this.prevImpactCount = 0;
    this.bonusAwarded = false;
    this.solarSurgeTimer = 0;
    this.solarSurgeCooldown = 0;
    this.cavern = new CavernRenderer(canvas.width, canvas.height);
    this.particles = new ParticleSystem(canvas.width, canvas.height, 95);
    this.puzzle = new AmberPuzzle(canvas.width / 2, canvas.height / 2 + 8);
    this.reflectors = new ParabolicReflectorManager();
    this.tutorial = new TutorialGuide();
    this.resinDroplets = new ResinDropletManager(canvas.width, canvas.height);
    this.sound.startMusic();
  }

  exit() {
    this.sound.stopMusic();
  }

  _penalize(points) {
    this.score = Math.max(0, this.score - points);
  }

  update(dt, { input, stateManager }) {
    if (input.isKeyPressed('KeyM')) {
      this.sound.toggleMute();
    }

    if (input.isKeyPressed('Escape') || input.isKeyPressed('KeyP')) {
      if (!this.levelCleared && !this.gameOver && !this.finalVictory) {
        this.paused = !this.paused;
        return;
      }
    }

    if (this.paused || this.gameOver || this.finalVictory) {
      if (input.isKeyPressed('KeyR')) {
        this._instantRestart();
      }
      if (input.pointer.justPressed) {
        this._handleOverlayClick(input.pointer.x, input.pointer.y, stateManager);
      }
      return;
    }

    if (input.isKeyPressed('KeyQ') && this.solarSurgeCooldown <= 0 && this.solarSurgeTimer <= 0) {
      this.solarSurgeTimer = 5.0;
      this.solarSurgeCooldown = 12.0;
      this.sound.playCrystalSparkle();
    }

    if (this.solarSurgeTimer > 0) {
      this.solarSurgeTimer = Math.max(0, this.solarSurgeTimer - dt);
    } else if (this.solarSurgeCooldown > 0) {
      this.solarSurgeCooldown = Math.max(0, this.solarSurgeCooldown - dt);
    }

    this.time += dt;
    if (!this.levelCleared) {
      this.levelTime += dt;
      if (this.levelTime >= 120) {
        this.gameOver = true;
        return;
      }
    }
    this.particles.update(dt, this.time);
    this.resinDroplets.update(dt, this.puzzle, this.reflectors);
    this.achievements.update(dt);

    if (input.isKeyPressed('KeyM')) {
      this.sound.toggleMute();
    }

    if (input.isKeyPressed('KeyC')) {
      if (this.resinDroplets.hardenedRings.size > 0 || this.resinDroplets.hardenedReflectors.size > 0) {
        this.resinDroplets.clearHardened();
        this.sound.playCrystalSparkle();
      } else {
        this._penalize(15);
      }
    }

    if (input.isKeyPressed('Escape')) {
      stateManager.change('menu');
      return;
    }

    if (input.isKeyPressed('KeyR')) {
      this.puzzle.reset();
      this.levelTime = 0;
      this.moves = 0;
      this._penalize(15);
    }

    if (input.isKeyPressed('Digit1')) {
      if (this.resinDroplets.hardenedRings.has(0)) {
        this._penalize(25);
        this.resinDroplets.triggerWarning('BLOCKED (-25 pts): Ring 1 is encased in hardened resin! Press C to clear.');
      } else {
        this.puzzle.rotateRing(0, 1);
        this.moves += 1;
        this.sound.playGear();
        this.tutorial.onRingRotated();
      }
    }
    if (input.isKeyPressed('Digit2')) {
      if (this.resinDroplets.hardenedRings.has(1)) {
        this._penalize(25);
        this.resinDroplets.triggerWarning('BLOCKED (-25 pts): Ring 2 is encased in hardened resin! Press C to clear.');
      } else {
        this.puzzle.rotateRing(1, 1);
        this.moves += 1;
        this.sound.playGear();
        this.tutorial.onRingRotated();
      }
    }
    if (input.isKeyPressed('Digit3')) {
      if (this.resinDroplets.hardenedRings.has(2)) {
        this._penalize(25);
        this.resinDroplets.triggerWarning('BLOCKED (-25 pts): Ring 3 is encased in hardened resin! Press C to clear.');
      } else {
        this.puzzle.rotateRing(2, 1);
        this.moves += 1;
        this.sound.playGear();
        this.tutorial.onRingRotated();
      }
    }

    if (input.pointer.justPressed) {
      this.sound.startMusic();
      const hitReflector = this.reflectors.onPointerDown(input.pointer.x, input.pointer.y);
      if (hitReflector) {
        if (this.resinDroplets.hardenedReflectors.has(this.reflectors.selectedIndex)) {
          this.reflectors.onPointerUp();
          this._penalize(25);
          this.resinDroplets.triggerWarning('BLOCKED (-25 pts): Reflector is encased in hardened resin! Press C to clear.');
        } else {
          this.sound.playReflector();
          this.tutorial.onReflectorMoved();
        }
      } else if (this.puzzle.handleClick(input.pointer.x, input.pointer.y)) {
        this.moves += 1;
        this.sound.playGear();
        this.tutorial.onRingRotated();
      }
    }

    if (input.pointer.isDown) {
      if (!this.resinDroplets.hardenedReflectors.has(this.reflectors.draggingIndex)) {
        this.reflectors.onPointerMove(input.pointer.x, input.pointer.y);
        if (this.reflectors.draggingIndex !== -1) {
          this.tutorial.onReflectorMoved();
        }
      }
    }

    if (input.pointer.justReleased) {
      this.reflectors.onPointerUp();
    }

    if (
      input.isKeyDown('ArrowLeft') ||
      input.isKeyDown('KeyA') ||
      input.isKeyDown('ArrowRight') ||
      input.isKeyDown('KeyD')
    ) {
      if (this.resinDroplets.hardenedReflectors.has(this.reflectors.selectedIndex)) {
        this.resinDroplets.triggerWarning('BLOCKED: Reflector is encased in hardened resin! Press C to clear.');
      } else {
        this.tutorial.onReflectorMoved();
      }
    }

    if (!this.resinDroplets.hardenedReflectors.has(this.reflectors.selectedIndex)) {
      this.reflectors.update(dt, input);
    }
    this.puzzle.update(dt, this.reflectors.getBeams(), this.solarSurgeTimer > 0);

    const chargedNow = this.puzzle.receivers.filter((r) => r.activation >= 0.99).length;
    if (chargedNow > this.prevChargedCount) {
      this.sound.playReceiverActivated();
    }
    this.prevChargedCount = chargedNow;

    if (this.resinDroplets.impacts.length > this.prevImpactCount) {
      this.sound.playResinDrip();
    }
    this.prevImpactCount = this.resinDroplets.impacts.length;

    if (this.puzzle.hiddenNode && this.puzzle.hiddenNode.unlocked && !this.bonusAwarded) {
      this.bonusAwarded = true;
      this.score += 300 + this.achievements.unlock('hidden_seeker');
      this.sound.playCrystalSparkle();
      this.resinDroplets.triggerWarning('HIDDEN PATH UNLOCKED! +300 BONUS');
    }

    if (this.puzzle.solved && !this.levelCleared) {
      this.levelCleared = true;
      const timeBonus = Math.max(0, Math.round((60 - this.levelTime) * 10));
      const efficiencyBonus = Math.max(0, (12 - this.moves) * 25);
      this.score += this.level * 500 + timeBonus + efficiencyBonus;
      this.score += this.achievements.unlock('first_light');
      if (this.moves <= 6) {
        this.score += this.achievements.unlock('gear_master');
      }
      if (this.level === 3) {
        this.score += this.achievements.unlock('amber_champion');
        this.finalVictory = true;
      }
      this.sound.playVictory();
      this.tutorial.onPuzzleSolved();
    }

    if (this.levelCleared && !this.finalVictory && (input.isKeyPressed('Space') || input.isKeyPressed('Enter'))) {
      this.level += 1;
      this.levelCleared = false;
      this.levelTime = 0;
      this.moves = 0;
      this.puzzle.loadLevel(this.level);
      this.reflectors.loadLevel(this.level);
      this.resinDroplets.clearHardened();
      this.resinDroplets.spawnInterval = this.level >= 3 ? 1.4 : 2.2;
    }
  }

  _instantRestart() {
    this.paused = false;
    this.gameOver = false;
    this.finalVictory = false;
    this.levelCleared = false;
    this.bonusAwarded = false;
    this.levelTime = 0;
    this.moves = 0;
    this.puzzle.loadLevel(this.level);
    this.reflectors.loadLevel(this.level);
    this.resinDroplets.clearHardened();
  }

  _handleOverlayClick(x, y, stateManager) {
    const cx = 480;
    const hit = (bx, by, bw, bh) => x >= bx && x <= bx + bw && y >= by && y <= by + bh;

    if (this.paused) {
      if (hit(cx - 100, 220, 200, 42)) this.paused = false;
      else if (hit(cx - 100, 274, 200, 42)) this._instantRestart();
      else if (hit(cx - 100, 328, 200, 42)) stateManager.change('menu');
    } else if (this.gameOver || this.finalVictory) {
      if (hit(cx - 100, 260, 200, 42)) {
        if (this.finalVictory) this.level = 1;
        this._instantRestart();
      } else if (hit(cx - 100, 314, 200, 42)) {
        stateManager.change('menu');
      }
    }
  }

  render({ canvas }) {
    const { ctx, width } = canvas;
    this.cavern.renderBackground(ctx, this.time);
    this.cavern.renderSunlightOpenings(ctx, this.time);
    this.cavern.renderAmberWalls(ctx, this.time);
    this.cavern.renderFossils(ctx);
    this.cavern.renderGoldenStructures(ctx, this.time);
    this.cavern.renderCrystals(ctx, this.time);

    this.puzzle.render(ctx, this.time);
    this.reflectors.render(ctx, this.solarSurgeTimer > 0);
    this.resinDroplets.render(ctx, this.puzzle, this.reflectors);
    this.particles.render(ctx, this.time);

    ctx.fillStyle = 'rgba(254, 243, 199, 0.88)';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      'Intro Catoptric Puzzle: Tilt the 2 reflectors (drag or Tab + A/D) to focus sunbeams into both receivers',
      18,
      28
    );

    // Overall Solar Receivers progress, Optical Timer & Score HUD
    const total = this.puzzle.receivers.length;
    const charged = this.puzzle.receivers.filter((r) => r.activation >= 0.99).length;
    ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `Level ${this.level}  •  Score: ${this.score}  •  Badges: ${this.achievements.getUnlockedCount()}/${this.achievements.badges.length}  •  Time: ${this.levelTime.toFixed(1)}s  •  Receivers: ${charged} / ${total}  •  [M] Sound: ${this.sound.muted ? 'OFF' : 'ON'}`,
      width - 18,
      28
    );

    // Reflector angles HUD
    const angleLabels = this.reflectors.reflectors
      .map((r, idx) => {
        const deg = Math.round((r.angle * 180) / Math.PI);
        const marker = idx === this.reflectors.selectedIndex ? '*' : '';
        return `R${idx + 1}${marker}: ${deg}°`;
      })
      .join('   ');
    const surgeLabel =
      this.solarSurgeTimer > 0
        ? `[Q] SURGE: ${this.solarSurgeTimer.toFixed(1)}s`
        : this.solarSurgeCooldown > 0
        ? `[Q] Surge CD: ${Math.ceil(this.solarSurgeCooldown)}s`
        : '[Q] Solar Surge: READY';
    ctx.fillStyle = this.solarSurgeTimer > 0 ? '#38bdf8' : 'rgba(253, 224, 71, 0.85)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${angleLabels}   |   ${surgeLabel}`, width - 18, 48);

    if (this.levelCleared) {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const nextLabel =
        this.level < 3
          ? `Press Space / Enter for Level ${this.level + 1}`
          : 'All Levels Complete! Press Space to Replay';
      ctx.fillText(`LEVEL ${this.level} COMPLETE!  ${nextLabel}`, width / 2, 54);
    }

    if (this.resinDroplets.warningText) {
      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.resinDroplets.warningText, width / 2, 76);
    }

    this.achievements.renderToast(ctx, width);
    this.tutorial.render(ctx, width, canvas.height);

    if (this.paused) {
      this._renderOverlay(ctx, width, canvas.height, 'PAUSED', [
        { label: 'RESUME', y: 220, fill: '#d97706' },
        { label: 'INSTANT RESTART', y: 274, fill: '#92400e' },
        { label: 'MAIN MENU', y: 328, fill: '#451a03' },
      ]);
    } else if (this.gameOver) {
      this._renderOverlay(ctx, width, canvas.height, 'GAME OVER — TIME EXPIRED', [
        { label: 'INSTANT RESTART', y: 260, fill: '#d97706' },
        { label: 'MAIN MENU', y: 314, fill: '#451a03' },
      ]);
    } else if (this.finalVictory) {
      this._renderOverlay(ctx, width, canvas.height, `FINAL VICTORY! SCORE: ${this.score}`, [
        { label: 'PLAY AGAIN', y: 260, fill: '#d97706' },
        { label: 'MAIN MENU', y: 314, fill: '#451a03' },
      ]);
    }
  }

  _renderOverlay(ctx, width, height, title, buttons) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 5, 1, 0.78)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(title, width / 2, 170);

    for (const b of buttons) {
      const bx = width / 2 - 100;
      ctx.fillStyle = b.fill;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, b.y, 200, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText(b.label, width / 2, b.y + 26);
    }
    ctx.restore();
  }
}
