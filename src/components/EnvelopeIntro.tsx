import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import { WeddingConfigData } from '../config/weddingConfig';
import { parseDdMmYyyy } from '../utils/lunarCalendar';
import { FloralClusterLeft, FloralClusterRight } from './FloralOrnaments';

interface EnvelopeIntroProps {
  config: WeddingConfigData;
  guestName: string;
  hasCustomGuest: boolean;
  isOpen: boolean;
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
  hasCustomGuest,
  isOpen,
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

  const formattedDateText = useMemo(() => {
    const parsed = parseDdMmYyyy(config.schedule.reception.date || config.dateNumeric);
    return `${parsed.day} tháng ${parsed.month}, ${parsed.year}`;
  }, [config.schedule.reception.date, config.dateNumeric]);

  // Adaptive sizing so long guest names never break card geometry
  const guestSizeClass = useMemo(() => {
    const len = displayGuest.length;
    if (len > 28) return 'text-sm sm:text-base';
    if (len > 18) return 'text-base sm:text-lg';
    return 'text-lg sm:text-xl';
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
            transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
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

          {/* Square / Near-Square Cream Card Container */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{
              opacity: isOpening ? 0 : 1,
              y: isOpening ? -20 : 0,
              scale: isOpening ? 1.03 : 1,
            }}
            transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[470px] sm:max-w-[500px] my-auto"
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
              aria-label={`Mở thiệp cưới ${config.couple.groom.shortName} và ${config.couple.bride.shortName}`}
              className="group relative flex min-h-[440px] sm:min-h-[490px] w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#FAF5ED] px-8 py-9 sm:px-14 sm:py-11 text-center shadow-[0_30px_70px_rgba(24,3,6,0.48)] transition-shadow duration-300 hover:shadow-[0_34px_80px_rgba(24,3,6,0.58)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FAF5ED]"
            >
              {/* Symmetric Floral Decorations on Left & Right Card Edges */}
              <FloralClusterLeft className="pointer-events-none absolute -top-3 -left-6 h-48 w-32 sm:-top-2 sm:-left-2 sm:h-68 sm:w-44 opacity-95" />
              <FloralClusterRight className="pointer-events-none absolute top-14 -right-6 h-48 w-32 sm:top-12 sm:-right-2 sm:h-68 sm:w-44 opacity-95" />

              {/* Centered Editorial Text Stack */}
              <div className="relative z-10 flex w-full max-w-[300px] flex-col items-center">
                {/* Small Minimalist Heart Badge at Top */}
                <div className="relative mb-5 flex h-12 w-12 items-center justify-center">
                  {!prefersReduced && (
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: [1, 1.22, 1],
                        opacity: [0.35, 0.08, 0.35],
                      }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute inset-0 rounded-full border border-[#5C0A14]/40"
                    />
                  )}
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#4E0B13] shadow-[0_6px_16px_rgba(78,11,19,0.3)] transition-transform duration-300 group-hover:scale-105">
                    <Heart className="h-4 w-4 fill-[#FAF5ED] text-[#FAF5ED]" />
                  </span>
                </div>

                {/* Couple Names in Slender Classic Serif */}
                <h1 className="font-serif text-[2rem] sm:text-[2.4rem] font-medium leading-[1.06] tracking-tight text-[#5C0A14]">
                  <span className="block whitespace-nowrap">
                    {config.couple.groom.shortName}
                  </span>
                  <span className="my-0.5 block text-base sm:text-lg font-normal text-[#6B1A24]">
                    &amp;
                  </span>
                  <span className="block whitespace-nowrap">
                    {config.couple.bride.shortName}
                  </span>
                </h1>

                {/* Slender Hairline Divider with Small Fleuron */}
                <div className="my-3.5 flex w-28 items-center justify-center gap-2.5">
                  <span className="h-px flex-1 bg-[#5C0A14]/25" />
                  <Heart className="h-2.5 w-2.5 fill-[#5C0A14]/65 text-[#5C0A14]/65" />
                  <span className="h-px flex-1 bg-[#5C0A14]/25" />
                </div>

                {/* Date */}
                <p className="font-serif text-base sm:text-[1.1rem] font-medium tracking-wide text-[#5C0A14]/90 tabular-nums">
                  {formattedDateText}
                </p>

                {/* Guest Invitation Section */}
                <div className="mt-5 flex w-full flex-col items-center gap-2">
                  <p className="font-serif text-sm sm:text-base tracking-wide text-[#6B1D26]">
                    Thân Mời
                  </p>

                  <div className="max-w-[260px] rounded-lg bg-[#EFE7DB] px-6 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
                    <p
                      className={`font-sans font-semibold leading-snug text-[#5C0A14] break-words ${guestSizeClass}`}
                    >
                      {displayGuest}
                    </p>
                  </div>

                  <p className="mt-0.5 font-sans text-xs sm:text-[13px] leading-relaxed text-[#6B1D26]/90">
                    Đến dự buổi tiệc chung vui cùng gia đình
                  </p>
                </div>

                {/* Contrast Pill CTA Button */}
                <div className="mt-6">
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
