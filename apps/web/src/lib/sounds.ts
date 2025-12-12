// Sound effects using Web Audio API
type AmbientType = 'atc' | 'aircraft' | 'airport' | 'route' | 'summary' | 'lofi';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private lofiNodes: { oscillators: OscillatorNode[]; gains: GainNode[]; interval?: number } | null = null;
  private ambientNodes: { sources: AudioBufferSourceNode[]; gains: GainNode[]; oscillators: OscillatorNode[]; intervals: number[] } | null = null;
  private currentAmbient: AmbientType | null = null;
  private backgroundMusicAudio: HTMLAudioElement | null = null;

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

  // 80s synth music generator - Back to the Future style
  startLofiMusic() {
    if (this.lofiNodes) return; // Already playing

    try {
      const ctx = this.getContext();
      const oscillators: OscillatorNode[] = [];
      const gains: GainNode[] = [];

      // 80s style chord progression (E minor, C major, G major, D major - classic 80s)
      const chords = [
        [164.81, 196.00, 246.94, 329.63], // Em
        [130.81, 164.81, 196.00, 261.63], // C
        [196.00, 246.94, 293.66, 392.00], // G
        [146.83, 185.00, 220.00, 293.66], // D
      ];

      // Arpeggiated synth pattern (iconic 80s sound)
      const arpPattern = [0, 2, 1, 3, 2, 0, 3, 1];
      let chordIndex = 0;
      let arpIndex = 0;
      let beatCount = 0;

      // Master gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.15, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gains.push(masterGain);

      // 80s-style chorus/delay simulation with slight detune
      const createSynthVoice = (freq: number, startTime: number, duration: number, isLead: boolean = false) => {
        // Main oscillator - sawtooth for that classic synth sound
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 1.005, startTime); // Slight detune for chorus effect
        
        // Filter for warmth
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isLead ? 2000 : 1200, startTime);
        filter.Q.setValueAtTime(2, startTime);
        
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(isLead ? 0.12 : 0.08, startTime + 0.02);
        gain.gain.linearRampToValueAtTime(isLead ? 0.08 : 0.05, startTime + duration * 0.6);
        gain.gain.linearRampToValueAtTime(0, startTime + duration);
        
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        
        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + duration);
        osc2.stop(startTime + duration);
        
        oscillators.push(osc1, osc2);
        gains.push(gain);
      };

      // Synth bass - pulsing 80s bass
      const createBass = (freq: number, startTime: number) => {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        const bassFilter = ctx.createBiquadFilter();
        
        bassOsc.type = 'square';
        bassOsc.frequency.setValueAtTime(freq / 2, startTime);
        
        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(400, startTime);
        
        bassGain.gain.setValueAtTime(0, startTime);
        bassGain.gain.linearRampToValueAtTime(0.15, startTime + 0.01);
        bassGain.gain.linearRampToValueAtTime(0.1, startTime + 0.2);
        bassGain.gain.linearRampToValueAtTime(0, startTime + 0.4);
        
        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(masterGain);
        
        bassOsc.start(startTime);
        bassOsc.stop(startTime + 0.5);
        
        oscillators.push(bassOsc);
        gains.push(bassGain);
      };

      // Pad - sustained synth chords
      const playPad = (startTime: number) => {
        const chord = chords[chordIndex];
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq * 2, startTime); // Octave up for brightness
          
          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.03, startTime + 0.5);
          gain.gain.setValueAtTime(0.03, startTime + 3);
          gain.gain.linearRampToValueAtTime(0, startTime + 4);
          
          osc.connect(gain);
          gain.connect(masterGain);
          
          osc.start(startTime);
          osc.stop(startTime + 4.5);
          
          oscillators.push(osc);
          gains.push(gain);
        });
      };

      const playBeat = () => {
        const now = ctx.currentTime;
        const chord = chords[chordIndex];
        
        // Every 8 beats, change chord and play pad
        if (beatCount % 8 === 0) {
          playPad(now);
        }
        
        // Arpeggiated synth notes
        const noteIndex = arpPattern[arpIndex];
        const freq = chord[noteIndex];
        createSynthVoice(freq * 2, now, 0.15, true); // Lead arp
        
        // Bass on beats 1 and 5
        if (beatCount % 4 === 0) {
          createBass(chord[0], now);
        }
        
        arpIndex = (arpIndex + 1) % arpPattern.length;
        beatCount++;
        
        // Change chord every 8 beats
        if (beatCount % 8 === 0) {
          chordIndex = (chordIndex + 1) % chords.length;
        }
      };

      // Start immediately
      playBeat();

      // 80s tempo - around 120 BPM (500ms per beat, but we'll do 8th notes at 250ms)
      const interval = window.setInterval(playBeat, 250);

      this.lofiNodes = { oscillators, gains, interval };
    } catch (e) {
      console.log('80s synth music not available');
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

  // Start background music from MP3 file
  startBackgroundMusic() {
    this.stopLofiMusic(); // Stop the loading music first
    
    if (this.backgroundMusicAudio) return; // Already playing
    
    try {
      this.backgroundMusicAudio = new Audio('/audio/Neon_Horizon.mp3');
      this.backgroundMusicAudio.loop = true;
      this.backgroundMusicAudio.volume = 0.3;
      this.backgroundMusicAudio.play().catch(e => {
        console.log('Background music autoplay blocked:', e);
      });
    } catch (e) {
      console.log('Background music not available');
    }
  }

  stopBackgroundMusic() {
    if (this.backgroundMusicAudio) {
      this.backgroundMusicAudio.pause();
      this.backgroundMusicAudio = null;
    }
  }
}

export const soundManager = new SoundManager();
