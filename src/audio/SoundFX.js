export class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = 'triangle', gainVal = 0.08, endFreq = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  hoverTick() {
    this.playTone(760, 0.035, 'sine', 0.025, 920);
  }

  grabLock() {
    // Crisp metallic latch sound
    this.playTone(210, 0.075, 'triangle', 0.11, 440);
    this.playTone(520, 0.045, 'square', 0.035, 320);
  }

  release() {
    this.playTone(320, 0.05, 'sine', 0.04, 180);
  }

  land() {
    this.playTone(115, 0.12, 'sine', 0.12, 48);
  }

  drillComplete() {
    this.playTone(523.25, 0.14, 'triangle', 0.09);
    setTimeout(() => this.playTone(659.25, 0.14, 'triangle', 0.09), 110);
    setTimeout(() => this.playTone(783.99, 0.28, 'triangle', 0.11), 220);
  }
}
