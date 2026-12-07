import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Play, Pause } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';

export interface MusicPlayerHandle {
  playImmediate: () => void;
}

interface MusicPlayerProps {
  config: WeddingConfigData;
  externalStartSignal: number;
}

// Gentle romantic wedding piano arpeggio fallback if audio fails to load
const MELODY_SEQUENCE = [
  349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
  392.0, 493.88, 587.33, 659.25, 587.33, 493.88,
  329.63, 392.0, 493.88, 587.33, 493.88, 392.0,
  220.0, 329.63, 440.0, 493.88, 523.25, 440.0,
];

export const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(
  function MusicPlayer({ config, externalStartSignal }, ref) {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const loadedSrcRef = useRef<string>('');
    const ctxRef = useRef<AudioContext | null>(null);
    const intervalRef = useRef<number | null>(null);
    const stepRef = useRef(0);
    const prefersReduced = useReducedMotion();

    const configuredUrl = config.music.audioUrl.trim();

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

    // Synchronous trigger for direct user click/tap events ("Mở thiệp", Play button)
    const startPlaybackSync = () => {
      const audioEl = audioRef.current;
      if (configuredUrl && audioEl) {
        if (!audioEl.paused) {
          setIsPlaying(true);
          return;
        }
        audioEl.volume = 0.5;
        try {
          const playPromise = audioEl.play();
          setIsPlaying(true);
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {
              void startSynth()
                .then(() => setIsPlaying(true))
                .catch(() => setIsPlaying(false));
            });
          }
          return;
        } catch {
          // Fall through to gentle Web Audio piano loop
        }
      }

      void startSynth()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    };

    useImperativeHandle(ref, () => ({
      playImmediate: () => {
        startPlaybackSync();
      },
    }));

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
        startPlaybackSync();
      }
    };

    // Preload audio immediately on mount and whenever music URL changes
    useEffect(() => {
      const audioEl = audioRef.current;
      if (!audioEl) return;

      if (loadedSrcRef.current === configuredUrl) return;
      loadedSrcRef.current = configuredUrl;

      if (!configuredUrl) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        return;
      }

      audioEl.preload = 'auto';
      audioEl.volume = 0.5;
      audioEl.load();

      if (isPlaying) {
        stopSynth();
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            void startSynth();
          });
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [configuredUrl]);

    useEffect(() => {
      if (externalStartSignal > 0 && !isPlaying) {
        startPlaybackSync();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [externalStartSignal]);

    useEffect(() => {
      const audioEl = audioRef.current;
      return () => {
        if (audioEl) {
          audioEl.pause();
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
      <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
        {/* Preloaded hidden audio element ready for zero-delay playback on first tap */}
        <audio
          ref={audioRef}
          src={configuredUrl || undefined}
          preload="auto"
          loop
          playsInline
          className="hidden"
        />

        {/* Subtle animated sound waves beside the circular icon when playing */}
        {isPlaying && (
          <div
            aria-hidden="true"
            className="flex h-6 items-end gap-[3px] rounded-full border border-[#5C0A14]/15 bg-[#FAF6F0]/90 px-2 py-1.5 shadow-[0_6px_18px_rgba(92,10,20,0.12)] backdrop-blur-sm"
          >
            {[
              { heights: ['35%', '95%', '45%', '80%', '35%'], delay: 0 },
              { heights: ['85%', '40%', '100%', '50%', '85%'], delay: 0.16 },
              { heights: ['45%', '90%', '35%', '75%', '45%'], delay: 0.32 },
            ].map((bar, idx) => (
              <motion.span
                key={idx}
                animate={
                  prefersReduced
                    ? undefined
                    : { height: bar.heights }
                }
                transition={{
                  duration: 1.05,
                  repeat: Infinity,
                  delay: bar.delay,
                  ease: 'easeInOut',
                }}
                style={{ height: prefersReduced ? '65%' : undefined }}
                className="w-[2px] rounded-full bg-[#5C0A14]"
              />
            ))}
          </div>
        )}

        {/* Compact Circular Play / Pause Button */}
        <div className="relative flex items-center justify-center">
          {/* Gentle rotating ornamental ring while playing */}
          {isPlaying && !prefersReduced && (
            <motion.span
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -inset-1 rounded-full border border-dashed border-[#5C0A14]/45"
            />
          )}

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
            title={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
            className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF6F0]/55 bg-[#5C0A14] text-[#FAF6F0] shadow-[0_10px_26px_rgba(92,10,20,0.28)] ring-2 ring-[#FAF6F0]/85 transition-transform duration-200 hover:scale-105 hover:bg-[#6B0F1A] active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px] fill-current" />
            )}
          </button>
        </div>
      </div>
    );
  }
);
