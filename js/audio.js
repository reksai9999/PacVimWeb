// Audio manager - Web Audio API retro sound effects

class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.enabled = true;
        this.volume = 0.4;
    }

    init() {
        if (this.ctx) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.ctx.destination);
        } catch (e) {
            this.enabled = false;
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
    }

    play(name) {
        if (!this.ctx || !this.enabled) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const t = this.ctx.currentTime;
        switch (name) {
            case 'move':     this._move(t); break;
            case 'collect':  this._collect(t); break;
            case 'death':    this._death(t); break;
            case 'levelUp':  this._levelUp(t); break;
            case 'wallBump': this._wallBump(t); break;
            case 'menuSelect': this._menuSelect(t); break;
            case 'menuMove': this._menuMove(t); break;
            case 'extraLife': this._extraLife(t); break;
        }
    }

    _osc(type, freq, startT, duration, vol = 0.1) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startT);
        gain.gain.setValueAtTime(vol, startT);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + duration);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(startT);
        osc.stop(startT + duration);
    }

    _move(t) {
        this._osc('square', 280, t, 0.06, 0.06);
    }

    _collect(t) {
        const notes = [523, 659, 784];
        notes.forEach((freq, i) => {
            this._osc('square', freq, t + i * 0.07, 0.12, 0.1);
        });
    }

    _death(t) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(80, t + 0.5);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.6);
    }

    _levelUp(t) {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            this._osc('square', freq, t + i * 0.1, 0.2, 0.1);
        });
    }

    _wallBump(t) {
        this._osc('triangle', 80, t, 0.1, 0.1);
    }

    _menuSelect(t) {
        this._osc('square', 440, t, 0.08, 0.08);
        this._osc('square', 660, t + 0.08, 0.1, 0.08);
    }

    _menuMove(t) {
        this._osc('square', 330, t, 0.04, 0.05);
    }

    _extraLife(t) {
        const notes = [784, 988, 1175, 1319, 1568];
        notes.forEach((freq, i) => {
            this._osc('square', freq, t + i * 0.08, 0.15, 0.08);
        });
    }
}

const audio = new AudioManager();
