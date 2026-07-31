// Sound Effects & Audio Synthesizer via Web Audio API & SpeechSynthesis

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private isMusicPlaying = false;
  private musicOscillators: OscillatorNode[] = [];
  public isAudioMuted = false;
  public isMusicMuted = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playClick() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }

  playCorrect() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.25);
    });
  }

  playWrong() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(130, ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }

  playHeartLost() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [300, 200, 150];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.2);
    });
  }

  playChestOpen() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51]; // A major arpeggio
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.06);
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.06 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.06);
      osc.stop(ctx.currentTime + i * 0.06 + 0.4);
    });
  }

  playLevelComplete() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.48, 0.7];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + times[i]);
      gain.gain.setValueAtTime(0.25, ctx.currentTime + times[i]);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + times[i] + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + times[i]);
      osc.stop(ctx.currentTime + times[i] + 0.35);
    });
  }

  playGameOver() {
    if (this.isAudioMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const notes = [440, 415.3, 392, 349.23]; // A, G#, G, F sad drop
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.2);
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.2 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.2);
      osc.stop(ctx.currentTime + i * 0.2 + 0.35);
    });
  }

  toggleMusic(): boolean {
    this.isMusicMuted = !this.isMusicMuted;
    if (this.isMusicMuted) {
      this.stopBackgroundMusic();
    } else {
      this.startBackgroundMusic();
    }
    return !this.isMusicMuted;
  }

  startBackgroundMusic() {
    if (this.isMusicMuted || this.isMusicPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.isMusicPlaying = true;

    this.musicGain = ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.04, ctx.currentTime);

    // Warm ambient chords
    const chordFreqs = [261.63, 329.63, 392.0]; // C, E, G
    this.musicOscillators = chordFreqs.map((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.connect(this.musicGain!);
      osc.start();
      return osc;
    });

    this.musicGain.connect(ctx.destination);
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false;
    this.musicOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {}
    });
    this.musicOscillators = [];
  }

  speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 0.85; // Natural lower pitch for male chef voice

    const getMaleVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return null;

      const enVoices = voices.filter((v) => v.lang.startsWith('en'));
      // Search for known male voices across browsers (Chrome, Safari, Edge, Firefox)
      const maleVoice =
        enVoices.find((v) => {
          const name = v.name.toLowerCase();
          return (
            (name.includes('male') ||
              name.includes('david') ||
              name.includes('daniel') ||
              name.includes('george') ||
              name.includes('james') ||
              name.includes('alex') ||
              name.includes('guy') ||
              name.includes('steven') ||
              name.includes('thomas') ||
              name.includes('google us english') ||
              name.includes('natural')) &&
            !name.includes('female') &&
            !name.includes('zira') &&
            !name.includes('susan') &&
            !name.includes('samantha') &&
            !name.includes('victoria')
          );
        }) ||
        enVoices.find((v) => v.lang === 'en-US') ||
        enVoices[0];

      return maleVoice || null;
    };

    const voice = getMaleVoice();
    if (voice) {
      utterance.voice = voice;
    }

    // In case voices haven't loaded yet on some browsers
    if (window.speechSynthesis.onvoiceschanged !== undefined && !voice) {
      window.speechSynthesis.onvoiceschanged = () => {
        const v = getMaleVoice();
        if (v) utterance.voice = v;
      };
    }

    window.speechSynthesis.speak(utterance);
  }
}

export const soundEngine = new SoundEngine();
