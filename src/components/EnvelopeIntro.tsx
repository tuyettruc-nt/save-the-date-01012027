import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import { parseDdMmYyyy } from '../utils/lunarCalendar';
import { OrchidPearlEnvelope } from './FloralOrnaments';
import { LUXURY_EASE } from './Reveal';

interface EnvelopeIntroProps {
  config: WeddingConfigData;
  guestName: string;
  guestSalutation?: string;
  hasCustomGuest: boolean;
  isOpen: boolean;
  onOpenStart?: () => void;
  onOpen: () => void;
}

interface FloatingHeartItem {
  id: number;
  leftPercent: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  opacity: number;
  color: string;
}

export function EnvelopeIntro({
  config,
  guestName,
  guestSalutation,
  hasCustomGuest,
  isOpen,
  onOpenStart,
  onOpen,
}: EnvelopeIntroProps) {
  const [isOpening, setIsOpening] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!isOpen) {
      setIsOpening(false);
    }
  }, [isOpen]);

  const displayGuest = hasCustomGuest ? guestName.trim() : 'Quý khách';
  const displaySalutation =
    hasCustomGuest && guestSalutation?.trim()
      ? guestSalutation.trim().toUpperCase()
      : 'TRÂN TRỌNG KÍNH MỜI';

  const dottedDateText = useMemo(() => {
    if (config.shortDate) return config.shortDate;
    const parsed = parseDdMmYyyy(config.schedule.reception.date || config.dateNumeric);
    return `${String(parsed.day).padStart(2, '0')}.${String(parsed.month).padStart(2, '0')}.${parsed.year}`;
  }, [config.shortDate, config.schedule.reception.date, config.dateNumeric]);

  // Adaptive sizing so long guest names never wrap awkwardly above the underline
  const guestSizeClass = useMemo(() => {
    const len = displayGuest.length;
    if (len > 28) return 'text-xl sm:text-2xl';
    if (len > 18) return 'text-2xl sm:text-[1.7rem]';
    return 'text-[1.65rem] sm:text-[1.95rem]';
  }, [displayGuest]);

  const floatingHearts: FloatingHeartItem[] = useMemo(
    () => [
      { id: 1, leftPercent: 8, size: 12, duration: 12, delay: 0, driftX: 14, opacity: 0.45, color: '#9E333E' },
      { id: 2, leftPercent: 18, size: 10, duration: 14, delay: 1.8, driftX: -12, opacity: 0.5, color: '#C59A5B' },
      { id: 3, leftPercent: 26, size: 14, duration: 15, delay: 3.6, driftX: 16, opacity: 0.38, color: '#8F2934' },
      { id: 4, leftPercent: 36, size: 9, duration: 11, delay: 1.2, driftX: -10, opacity: 0.42, color: '#D2AE72' },
      { id: 5, leftPercent: 52, size: 11, duration: 13.5, delay: 4.1, driftX: 12, opacity: 0.35, color: '#9E333E' },
      { id: 6, leftPercent: 66, size: 13, duration: 14.5, delay: 0.7, driftX: -14, opacity: 0.44, color: '#C59A5B' },
      { id: 7, leftPercent: 76, size: 11, duration: 12.5, delay: 4.8, driftX: 10, opacity: 0.4, color: '#8F2934' },
      { id: 8, leftPercent: 86, size: 13, duration: 15.5, delay: 2.3, driftX: -15, opacity: 0.42, color: '#9E333E' },
      { id: 9, leftPercent: 93, size: 10, duration: 13, delay: 5.2, driftX: 8, opacity: 0.48, color: '#D2AE72' },
      { id: 10, leftPercent: 12, size: 10, duration: 16, delay: 6.4, driftX: 10, opacity: 0.4, color: '#C59A5B' },
    ],
    []
  );

  const handleTriggerOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    // Start audio playback immediately in the exact user tap/click gesture before card transition finishes
    onOpenStart?.();
    window.setTimeout(
      () => {
        onOpen();
      },
      prefersReduced ? 120 : 620
    );
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: prefersReduced ? 1 : 1.02,
            transition: { duration: 0.45, ease: LUXURY_EASE },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#561118] px-4 py-6 sm:py-10 overflow-y-auto"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 42%, #681720 0%, #561118 58%, #3E090F 100%)',
          }}
        >
          {/* Floating Tiny Hearts on Deep Wine Backdrop */}
          {!prefersReduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
            >
              {floatingHearts.map((heart) => (
                <motion.div
                  key={heart.id}
                  initial={{ y: '108vh', x: 0, opacity: 0 }}
                  animate={{
                    y: '-12vh',
                    x: [0, heart.driftX, -heart.driftX * 0.5, 0],
                    opacity: [0, heart.opacity, heart.opacity, 0],
                  }}
                  transition={{
                    duration: heart.duration,
                    delay: heart.delay,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{
                    position: 'absolute',
                    left: `${heart.leftPercent}%`,
                    color: heart.color,
                  }}
                >
                  <svg
                    width={heart.size}
                    height={heart.size}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 20.5C12 20.5 4 14.9 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.4C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 14.9 12 20.5 12 20.5Z" />
                  </svg>
                </motion.div>
              ))}
            </div>
          )}

          {/* Warm Cream Card matching the Orchid + Pearl Envelope Format while keeping existing tones */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{
              opacity: isOpening ? 0 : 1,
              y: isOpening ? -20 : 0,
              scale: isOpening ? 1.03 : 1,
            }}
            transition={{ duration: 0.62, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-[460px] sm:max-w-[500px] my-auto"
          >
            <div
              onClick={handleTriggerOpen}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTriggerOpen();
                }
              }}
              aria-label={`Mở thiệp cưới ${config.couple.bride.shortName} và ${config.couple.groom.shortName}`}
              className="group relative flex w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#FAF5ED] px-6 py-8 sm:px-10 sm:py-10 text-center shadow-[0_30px_70px_rgba(24,3,6,0.48)] transition-shadow duration-300 hover:shadow-[0_34px_80px_rgba(24,3,6,0.58)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FAF5ED]"
            >
              {/* Top Section: "TRÂN TRỌNG KÍNH MỜI:" + Italic Underlined Guest Name */}
              <div className="flex w-full max-w-[340px] flex-col items-center">
                <p className="font-serif text-[11px] sm:text-xs font-medium uppercase tracking-[0.22em] text-[#5C0A14]/85">
                  {displaySalutation}:
                </p>

                <div className="mt-2.5 w-full border-b border-[#5C0A14]/40 pb-1.5">
                  <p
                    className={`font-serif italic font-normal leading-snug text-[#5C0A14] break-words ${guestSizeClass}`}
                  >
                    {displayGuest}
                  </p>
                </div>
              </div>

              {/* Centerpiece: Sealed Warm Beige Envelope with Ivory Orchids, Draped Pearl Chains & Gold Wax Seal */}
              <motion.div
                animate={
                  prefersReduced
                    ? undefined
                    : { y: [0, -4, 0] }
                }
                transition={{
                  duration: 5.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="relative my-3 sm:my-4 w-full max-w-[340px] sm:max-w-[370px] transition-transform duration-300 group-hover:scale-[1.02]"
              >
                <OrchidPearlEnvelope className="mx-auto h-auto w-full" />
              </motion.div>

              {/* Bottom Section: Couple Names, Tracked Date (01.01.2027) & Open CTA */}
              <div className="flex flex-col items-center">
                <h1 className="font-serif text-xl sm:text-2xl font-medium tracking-wide text-[#5C0A14]">
                  {config.couple.bride.shortName} &amp; {config.couple.groom.shortName}
                </h1>

                <p className="mt-1.5 font-serif text-lg sm:text-2xl font-normal tracking-[0.22em] text-[#5C0A14]/80 tabular-nums">
                  {dottedDateText}
                </p>

                <div className="mt-5">
                  <span className="inline-flex items-center justify-center rounded-full border border-[#FAF5ED]/80 bg-gradient-to-b from-[#6B121D] to-[#490810] px-9 py-2.5 text-sm font-semibold tracking-wide text-[#FAF5ED] shadow-[0_8px_22px_rgba(78,11,19,0.28)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_28px_rgba(78,11,19,0.38)] whitespace-nowrap">
                    Mở thiệp
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
