// Sound effects using Web Audio API
class SoundManager {
  private audioContext: AudioContext | null = null;
  private lofiNodes: { oscillators: OscillatorNode[]; gains: GainNode[]; interval?: number } | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  // Lo-fi music generator - ambient chords with gentle rhythm
  startLofiMusic() {
    if (this.lofiNodes) return; // Already playing

    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];

      // Lo-fi chord progression (Cmaj7, Am7, Fmaj7, G7)
      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 349.23], // G7
      ];

      let chordIndex = 0;

      // Master gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.08, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Low-pass filter for warmth
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);
      filter.Q.setValueAtTime(1, ctx.currentTime);
      filter.connect(masterGain);

      const playChord = () => {
        const chord = chords[chordIndex];
        chordIndex = (chordIndex + 1) % chords.length;

        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.3);
          gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 2);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3.5);
          
          osc.connect(gain);
          gain.connect(filter);
          
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 4);
          
          oscillators.push(osc);
          gains.push(gain);
        });

        // Add subtle bass note
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(chord[0] / 2, ctx.currentTime);
        bassGain.gain.setValueAtTime(0, ctx.currentTime);
        bassGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.2);
        bassGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
        bassGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3.5);
        bassOsc.connect(bassGain);
        bassGain.connect(filter);
        bassOsc.start(ctx.currentTime);
        bassOsc.stop(ctx.currentTime + 4);
        oscillators.push(bassOsc);
        gains.push(bassGain);
      };

      // Play first chord immediately
      playChord();

      // Continue playing chords every 4 seconds
      const interval = window.setInterval(playChord, 4000);

      this.lofiNodes = { oscillators, gains, interval };
    } catch (e) {
      console.log('Lo-fi music not available');
    }
  }

  stopLofiMusic() {
    if (this.lofiNodes) {
      if (this.lofiNodes.interval) {
        clearInterval(this.lofiNodes.interval);
      }
      this.lofiNodes.gains.forEach(g => {
        try {
          g.gain.linearRampToValueAtTime(0, this.audioContext!.currentTime + 0.5);
        } catch (e) {}
      });
      this.lofiNodes = null;
    }
  }

  // Whoosh sound for slide transitions
  playWhoosh() {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);

      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.15);
    } catch (e) {
      console.log('Sound not available');
    }
  }

  // Success chime for loading complete
  playSuccess() {
    try {
      const ctx = this.getContext();
      const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5

      frequencies.forEach((freq, i) => {
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);

        gainNode.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
        gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + i * 0.1 + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.3);

        oscillator.start(ctx.currentTime + i * 0.1);
        oscillator.stop(ctx.currentTime + i * 0.1 + 0.3);
      });
    } catch (e) {
      console.log('Sound not available');
    }
  }

  // Click sound for navigation
  playClick() {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, ctx.currentTime);

      gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.05);
    } catch (e) {
      console.log('Sound not available');
    }
  }
}

export const soundManager = new SoundManager();
