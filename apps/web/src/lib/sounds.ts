// Sound effects using Web Audio API
type AmbientType = 'atc' | 'aircraft' | 'airport' | 'route' | 'summary' | 'lofi';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private lofiNodes: { oscillators: OscillatorNode[]; gains: GainNode[]; interval?: number } | null = null;
  private ambientNodes: { sources: AudioBufferSourceNode[]; gains: GainNode[]; oscillators: OscillatorNode[]; intervals: number[] } | null = null;
  private currentAmbient: AmbientType | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    return this.audioContext;
  }

  // Stop any ambient sound
  stopAmbient() {
    if (this.ambientNodes) {
      this.ambientNodes.intervals.forEach(i => clearInterval(i));
      this.ambientNodes.gains.forEach(g => {
        try {
          g.gain.linearRampToValueAtTime(0, this.audioContext!.currentTime + 0.3);
        } catch (e) {}
      });
      this.ambientNodes.oscillators.forEach(o => {
        try { o.stop(this.audioContext!.currentTime + 0.5); } catch (e) {}
      });
      this.ambientNodes = null;
    }
    this.currentAmbient = null;
  }

  // Start ambient sound based on slide type
  startAmbient(type: AmbientType) {
    if (this.currentAmbient === type) return;
    this.stopAmbient();
    this.currentAmbient = type;

    switch (type) {
      case 'atc':
        this.startATCAmbient();
        break;
      case 'aircraft':
        this.startAircraftAmbient();
        break;
      case 'airport':
        this.startAirportAmbient();
        break;
      case 'route':
        this.startRouteAmbient();
        break;
      case 'summary':
        this.startSummaryAmbient();
        break;
      case 'lofi':
        this.startLofiMusic();
        break;
    }
  }

  // ATC Radio chatter ambient
  private startATCAmbient() {
    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];
      const intervals: number[] = [];

      // Master gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.04, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Radio static noise
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseData.length; i++) {
        noiseData[i] = (Math.random() * 2 - 1) * 0.3;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.02, ctx.currentTime);
      
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1500, ctx.currentTime);
      bandpass.Q.setValueAtTime(2, ctx.currentTime);

      noiseSource.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSource.start();
      gains.push(noiseGain);

      // Simulated radio beeps
      const playRadioBeep = () => {
        if (Math.random() > 0.4) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800 + Math.random() * 400, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        oscillators.push(osc);
      };

      const interval = window.setInterval(playRadioBeep, 2000);
      intervals.push(interval);

      this.ambientNodes = { sources: [noiseSource], gains, oscillators, intervals };
    } catch (e) {
      console.log('ATC ambient not available');
    }
  }

  // Aircraft/cockpit ambient
  private startAircraftAmbient() {
    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];
      const intervals: number[] = [];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.03, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Engine drone
      const engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(80, ctx.currentTime);
      
      const engineGain = ctx.createGain();
      engineGain.gain.setValueAtTime(0.08, ctx.currentTime);
      
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(200, ctx.currentTime);

      engineOsc.connect(lowpass);
      lowpass.connect(engineGain);
      engineGain.connect(masterGain);
      engineOsc.start();
      oscillators.push(engineOsc);
      gains.push(engineGain);

      // Wind noise
      const windBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const windData = windBuffer.getChannelData(0);
      for (let i = 0; i < windData.length; i++) {
        windData[i] = (Math.random() * 2 - 1) * 0.2;
      }

      const windSource = ctx.createBufferSource();
      windSource.buffer = windBuffer;
      windSource.loop = true;

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.05, ctx.currentTime);
      
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(2000, ctx.currentTime);

      windSource.connect(highpass);
      highpass.connect(windGain);
      windGain.connect(masterGain);
      windSource.start();
      gains.push(windGain);

      this.ambientNodes = { sources: [windSource], gains, oscillators, intervals };
    } catch (e) {
      console.log('Aircraft ambient not available');
    }
  }

  // Airport terminal ambient
  private startAirportAmbient() {
    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];
      const intervals: number[] = [];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.04, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Crowd murmur (filtered noise)
      const crowdBuffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const crowdData = crowdBuffer.getChannelData(0);
      for (let i = 0; i < crowdData.length; i++) {
        crowdData[i] = (Math.random() * 2 - 1) * 0.15;
      }

      const crowdSource = ctx.createBufferSource();
      crowdSource.buffer = crowdBuffer;
      crowdSource.loop = true;

      const crowdGain = ctx.createGain();
      crowdGain.gain.setValueAtTime(0.06, ctx.currentTime);
      
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(400, ctx.currentTime);
      bandpass.Q.setValueAtTime(0.5, ctx.currentTime);

      crowdSource.connect(bandpass);
      bandpass.connect(crowdGain);
      crowdGain.connect(masterGain);
      crowdSource.start();
      gains.push(crowdGain);

      // PA announcement chime
      const playChime = () => {
        if (Math.random() > 0.3) return;
        const freqs = [880, 698, 587];
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);
          gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
          gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + i * 0.15 + 0.05);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.15 + 0.4);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(ctx.currentTime + i * 0.15);
          osc.stop(ctx.currentTime + i * 0.15 + 0.5);
          oscillators.push(osc);
        });
      };

      const interval = window.setInterval(playChime, 8000);
      intervals.push(interval);

      this.ambientNodes = { sources: [crowdSource], gains, oscillators, intervals };
    } catch (e) {
      console.log('Airport ambient not available');
    }
  }

  // Route/journey ambient (relaxing wind)
  private startRouteAmbient() {
    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];
      const intervals: number[] = [];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.03, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Smooth pad drone
      const chord = [220, 277, 330, 440];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start();
        oscillators.push(osc);
        gains.push(gain);
      });

      this.ambientNodes = { sources: [], gains, oscillators, intervals };
    } catch (e) {
      console.log('Route ambient not available');
    }
  }

  // Summary celebration ambient
  private startSummaryAmbient() {
    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];
      const intervals: number[] = [];

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.05, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // Triumphant chord progression
      const chords = [
        [262, 330, 392, 523], // C major
        [294, 370, 440, 587], // D major
        [330, 415, 494, 659], // E major
        [349, 440, 523, 698], // F major
      ];

      let chordIndex = 0;
      const playChord = () => {
        const chord = chords[chordIndex];
        chordIndex = (chordIndex + 1) % chords.length;

        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.3);
          gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 2.5);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3.5);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start();
          osc.stop(ctx.currentTime + 4);
          oscillators.push(osc);
          gains.push(gain);
        });
      };

      playChord();
      const interval = window.setInterval(playChord, 4000);
      intervals.push(interval);

      this.ambientNodes = { sources: [], gains, oscillators, intervals };
    } catch (e) {
      console.log('Summary ambient not available');
    }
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

      // Master gain - louder for stats screen
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.18, ctx.currentTime);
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

  // Epic intro sound - cinematic rising tone with impact
  playEpicIntro() {
    try {
      const ctx = this.getContext();

      // Master gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.15, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Low rumble
      const rumbleOsc = ctx.createOscillator();
      rumbleOsc.type = 'sawtooth';
      rumbleOsc.frequency.setValueAtTime(40, ctx.currentTime);
      rumbleOsc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 3);
      
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0, ctx.currentTime);
      rumbleGain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 1);
      rumbleGain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 3);
      rumbleGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 4);
      
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(150, ctx.currentTime);
      
      rumbleOsc.connect(lowpass);
      lowpass.connect(rumbleGain);
      rumbleGain.connect(masterGain);
      rumbleOsc.start(ctx.currentTime);
      rumbleOsc.stop(ctx.currentTime + 4);

      // Rising sweep
      const sweepOsc = ctx.createOscillator();
      sweepOsc.type = 'sine';
      sweepOsc.frequency.setValueAtTime(200, ctx.currentTime);
      sweepOsc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 4);
      
      const sweepGain = ctx.createGain();
      sweepGain.gain.setValueAtTime(0, ctx.currentTime);
      sweepGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
      sweepGain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 3.5);
      sweepGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 4.5);
      
      sweepOsc.connect(sweepGain);
      sweepGain.connect(masterGain);
      sweepOsc.start(ctx.currentTime);
      sweepOsc.stop(ctx.currentTime + 5);

      // Impact chord at 4 seconds
      setTimeout(() => {
        const impactFreqs = [130.81, 164.81, 196.00, 261.63, 329.63]; // C chord
        impactFreqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i < 2 ? 'sawtooth' : 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 1);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 3);
        });
      }, 4000);

      // Shimmering high notes
      const shimmerFreqs = [1046.50, 1318.51, 1567.98]; // High C, E, G
      shimmerFreqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + 2 + i * 0.3);
        gain.gain.setValueAtTime(0, ctx.currentTime + 2 + i * 0.3);
        gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 2 + i * 0.3 + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2 + i * 0.3 + 2);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2 + i * 0.3 + 3);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(ctx.currentTime + 2 + i * 0.3);
        osc.stop(ctx.currentTime + 2 + i * 0.3 + 3);
      });

    } catch (e) {
      console.log('Epic intro sound not available');
    }
  }
}

export const soundManager = new SoundManager();
