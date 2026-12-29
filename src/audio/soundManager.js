/**
 * Procedural Web Audio synthesizer for fantasy background music and game SFX:
 * - Fantasy ambient pad/arpeggio music
 * - Gear rotation clicks
 * - Reflector rotation ticks
 * - Sunlight beam & crystal shimmer
 * - Solar receiver activation chime
 * - Resin droplet impact plop
 * - Victory fanfare
 * - Mute toggle (M)
 */
export class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.4;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return true;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.4,
        this.ctx.currentTime,
        0.04
      );
    }
    return this.muted;
  }

  startMusic() {
    if (this.musicTimer || !this._ensureContext()) return;
    // Fantasy D-Dorian / pentatonic ambient notes
    const scale = [293.66, 329.63, 349.23, 440.0, 523.25, 587.33];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = scale[this.musicStep % scale.length];
      this.musicStep = (this.musicStep + 1 + (this.musicStep % 3 === 0 ? 1 : 0)) % scale.length;
      this._playTone(freq, 1.4, 'sine', 0.08);
    }, 900);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playTone(freq, duration, type = 'sine', volume = 0.2, slideTo = null) {
    if (this.muted || !this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playGear() {
    this._playTone(150, 0.09, 'triangle', 0.22, 90);
  }

  playReflector() {
    this._playTone(420, 0.06, 'sine', 0.09, 520);
  }

  playResinDrip() {
    this._playTone(320, 0.12, 'sine', 0.12, 180);
  }

  playReceiverActivated() {
    this._playTone(587.33, 0.35, 'sine', 0.22);
    setTimeout(() => this._playTone(880.0, 0.45, 'triangle', 0.18), 90);
  }

  playCrystalSparkle() {
    this._playTone(1174.66, 0.22, 'sine', 0.08);
  }

  playVictory() {
    const chord = [293.66, 440.0, 587.33, 739.99, 880.0];
    chord.forEach((freq, idx) => {
      setTimeout(() => this._playTone(freq, 0.7, 'triangle', 0.2), idx * 90);
    });
  }
}
