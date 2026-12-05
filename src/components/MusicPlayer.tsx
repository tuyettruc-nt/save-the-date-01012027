import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Music } from 'lucide-react';
import { WeddingConfigData } from '../config/weddingConfig';

interface MusicPlayerProps {
  config: WeddingConfigData;
  externalStartSignal: number;
}

// Gentle romantic wedding piano arpeggio frequencies (Fmaj7 -> G6 -> Em7 -> Am9)
const MELODY_SEQUENCE = [
  349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
  392.0, 493.88, 587.33, 659.25, 587.33, 493.88,
  329.63, 392.0, 493.88, 587.33, 493.88, 392.0,
  220.0, 329.63, 440.0, 493.88, 523.25, 440.0,
];

export function MusicPlayer({ config, externalStartSignal }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopSynth = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      void ctxRef.current.suspend();
    }
  };

  const playNote = (ctx: AudioContext, freq: number) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(freq * 0.5, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + 1.4);
    subOsc.stop(now + 1.4);
  };

  const startSynth = async () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }

    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
    }

    playNote(
      ctxRef.current,
      MELODY_SEQUENCE[stepRef.current % MELODY_SEQUENCE.length]
    );
    stepRef.current += 1;

    intervalRef.current = window.setInterval(() => {
      if (!ctxRef.current) return;
      playNote(
        ctxRef.current,
        MELODY_SEQUENCE[stepRef.current % MELODY_SEQUENCE.length]
      );
      stepRef.current += 1;
    }, 520);
  };

  const startPlayback = async () => {
    const configuredUrl = config.music.audioUrl.trim();
    if (configuredUrl) {
      try {
        if (!audioRef.current || audioRef.current.src !== configuredUrl) {
          if (audioRef.current) audioRef.current.pause();
          audioRef.current = new Audio(configuredUrl);
          audioRef.current.loop = true;
          audioRef.current.volume = 0.45;
        }
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to Web Audio piano loop
      }
    }

    await startSynth();
    setIsPlaying(true);
  };

  const pausePlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopSynth();
    setIsPlaying(false);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      pausePlayback();
    } else {
      void startPlayback();
    }
  };

  useEffect(() => {
    if (externalStartSignal > 0 && !isPlaying) {
      void startPlayback();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalStartSignal]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
      if (ctxRef.current) {
        void ctxRef.current.close();
      }
    };
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <div className="flex items-center gap-3 rounded-full border border-[#5C0A14]/25 bg-[#FAF6F0]/95 py-2 pr-4 pl-2.5 shadow-[0_12px_32px_rgba(92,10,20,0.16)] backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#5C0A14] text-[#FAF6F0] transition-transform duration-200 hover:scale-105 hover:bg-[#6B0F1A]"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px] fill-current" />
          )}
        </button>

        <div className="min-w-0 max-w-[160px] sm:max-w-[200px]">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#7C3A42]">
            <Music className="h-3 w-3 shrink-0" />
            <span>{isPlaying ? 'Đang phát' : 'Nhạc nền'}</span>
          </div>
          <p className="truncate text-xs font-semibold text-[#5C0A14]">
            {config.music.title}
          </p>
        </div>

        {isPlaying && (
          <div className="flex h-4 items-end gap-0.5 pl-1" aria-hidden="true">
            <span className="w-0.5 animate-pulse bg-[#5C0A14] h-2" />
            <span className="w-0.5 animate-pulse bg-[#5C0A14] h-4" />
            <span className="w-0.5 animate-pulse bg-[#5C0A14] h-2.5" />
          </div>
        )}
      </div>
    </div>
  );
}
