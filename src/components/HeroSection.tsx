import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import {
  BotanicalWatermarkLeft,
  EditorialDividerOrnament,
  GoldWaxSeal,
} from './FloralOrnaments';
import { LUXURY_EASE } from './Reveal';

interface HeroSectionProps {
  config: WeddingConfigData;
  guestName: string;
  hasCustomGuest: boolean;
  isActive?: boolean;
}

export function HeroSection({
  config,
  guestName,
  hasCustomGuest,
  isActive = true,
}: HeroSectionProps) {
  const [leftImgError, setLeftImgError] = useState(false);
  const [rightImgError, setRightImgError] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle GPU-only scroll parallax layers
  const botanicalParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const envelopeParallaxY = useTransform(scrollYProgress, [0, 1], [0, -16]);
  const leftPolaroidParallaxY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const rightPolaroidParallaxY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const namesParallaxY = useTransform(scrollYProgress, [0, 1], [0, 12]);

  const leftPhotoUrl =
    config.gallery[2]?.url || config.couple.heroPhotoUrl;
  const rightPhotoUrl = config.couple.heroPhotoUrl;

  const showEntrance = isActive || prefersReduced;

  return (
    <section
      ref={sectionRef}
      id="cap-doi"
      className="relative overflow-hidden px-4 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12 text-center"
    >
      {/* Subtle Botanical Watermark on Left Paper Edge with Gentle Scroll Parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: botanicalParallaxY }}
        className="pointer-events-none absolute -top-4 -left-10 h-[360px] w-[220px] sm:-left-6 sm:h-[430px] sm:w-[260px]"
      >
        <BotanicalWatermarkLeft className="h-full w-full" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[540px]">
        {/* Top Editorial Heading */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={showEntrance ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.72, delay: 0.05, ease: LUXURY_EASE }}
        >
          <p className="font-serif text-sm sm:text-base font-medium uppercase tracking-[0.28em] text-[#5C0A14]">
            SAVE THE DATE
          </p>

          <EditorialDividerOrnament className="mt-3" />

          {hasCustomGuest && (
            <p className="mt-4 text-xs sm:text-sm tracking-wide text-[#7C3A42]">
              Trân trọng kính mời{' '}
              <span className="font-semibold text-[#5C0A14]">{guestName}</span>
            </p>
          )}
        </motion.div>

        {/* Open Burgundy Envelope with Two Tilted Polaroid Photos & Wax Seal */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 22 }}
          animate={showEntrance ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
          transition={{ duration: 0.8, delay: 0.16, ease: LUXURY_EASE }}
          style={prefersReduced ? undefined : { y: envelopeParallaxY }}
          className="relative mx-auto mt-10 sm:mt-12 w-[290px] sm:w-[340px] pt-24 sm:pt-28 pb-2"
        >
          {/* Envelope Back Flap Peak (behind photos) */}
          <div aria-hidden="true" className="relative mx-auto w-full">
            <svg
              viewBox="0 0 340 92"
              fill="none"
              className="mx-auto block w-full -mb-[1px]"
            >
              <path
                d="M2 92 L156 10 C165 4, 175 4, 184 10 L338 92 Z"
                fill="#4B070F"
              />
            </svg>
          </div>

          {/* Envelope Body Container */}
          <div className="relative h-[185px] sm:h-[215px] w-full rounded-b-[4px] bg-[#5C0A14] shadow-[0_22px_48px_rgba(64,6,13,0.22)]">
            {/* Two Overlapping Polaroid Portraits emerging from the pocket */}
            <div className="absolute inset-x-0 -top-[105px] sm:-top-[122px] z-10 flex items-start justify-center">
              {/* Left Polaroid: entrance emerge + gentle float + scroll parallax */}
              <motion.div
                style={prefersReduced ? undefined : { y: leftPolaroidParallaxY }}
                className="relative z-20 -mr-7 sm:-mr-8 mt-7 sm:mt-8"
              >
                <motion.div
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, y: 24, rotate: -14 }
                  }
                  animate={
                    showEntrance
                      ? { opacity: 1, y: 0, rotate: -10 }
                      : { opacity: 0, y: 24, rotate: -14 }
                  }
                  transition={{ duration: 0.9, delay: 0.28, ease: LUXURY_EASE }}
                  whileHover={
                    prefersReduced ? undefined : { y: -6, rotate: -8 }
                  }
                  className="w-[148px] sm:w-[174px] bg-[#FFFDF9] p-[5px] sm:p-[6px] shadow-[0_14px_30px_rgba(32,4,7,0.24)]"
                >
                  <motion.div
                    animate={
                      prefersReduced || !showEntrance
                        ? undefined
                        : { y: [0, -3.5, 0] }
                    }
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="aspect-[3/4] w-full overflow-hidden bg-[#EDE4D5]"
                  >
                    {!leftImgError ? (
                      <img
                        src={leftPhotoUrl}
                        alt={config.couple.bride.fullName}
                        referrerPolicy="no-referrer"
                        onError={() => setLeftImgError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-xl italic text-[#5C0A14]">
                        {config.couple.bride.shortName}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Right Polaroid: staggered depth parallax + subtle sway */}
              <motion.div
                style={prefersReduced ? undefined : { y: rightPolaroidParallaxY }}
                className="relative z-10"
              >
                <motion.div
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, y: 28, rotate: 11 }
                  }
                  animate={
                    showEntrance
                      ? { opacity: 1, y: 0, rotate: 7 }
                      : { opacity: 0, y: 28, rotate: 11 }
                  }
                  transition={{ duration: 0.95, delay: 0.38, ease: LUXURY_EASE }}
                  whileHover={
                    prefersReduced ? undefined : { y: -6, rotate: 9 }
                  }
                  className="w-[150px] sm:w-[176px] bg-[#FFFDF9] p-[5px] sm:p-[6px] shadow-[0_14px_30px_rgba(32,4,7,0.22)]"
                >
                  <motion.div
                    animate={
                      prefersReduced || !showEntrance
                        ? undefined
                        : { y: [0, 3.5, 0] }
                    }
                    transition={{
                      duration: 6.2,
                      delay: 0.6,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="aspect-[3/4] w-full overflow-hidden bg-[#EDE4D5]"
                  >
                    {!rightImgError ? (
                      <img
                        src={rightPhotoUrl}
                        alt={config.couple.heroPhotoAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setRightImgError(true)}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-xl italic text-[#5C0A14]">
                        {config.couple.groom.shortName}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>

            {/* Front Envelope V-Pocket Overlay (clips bottom of polaroids cleanly) */}
            <svg
              viewBox="0 0 340 215"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none relative z-30 block h-full w-full rounded-b-[4px]"
            >
              <polygon points="0,0 170,118 0,215" fill="#630E18" />
              <polygon points="340,0 170,118 340,215" fill="#5A0B14" />
              <path
                d="M0 215 L154 102 C164 95, 176 95, 186 102 L340 215 Z"
                fill="#6E131E"
              />
              <path
                d="M0 0 L170 118 L340 0"
                stroke="#FAF6F0"
                strokeOpacity="0.16"
                strokeWidth="1"
                fill="none"
              />
              <path
                d="M0 215 L154 102 C164 95, 176 95, 186 102 L340 215"
                stroke="#FAF6F0"
                strokeOpacity="0.2"
                strokeWidth="1"
                fill="none"
              />
            </svg>

            {/* Embossed Champagne Gold Wax Seal at Center Flap */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
              animate={
                showEntrance
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.85 }
              }
              transition={{ duration: 0.65, delay: 0.48, ease: LUXURY_EASE }}
              className="pointer-events-none absolute left-1/2 top-[38%] z-40 h-12 w-12 sm:h-14 sm:w-14 -translate-x-1/2 -translate-y-1/2"
            >
              <GoldWaxSeal className="h-full w-full drop-shadow-[0_6px_12px_rgba(32,4,7,0.38)]" />
            </motion.div>
          </div>
        </motion.div>

        {/* Stacked Italic Serif Couple Names with Subtle Overlapping "&" */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={showEntrance ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.78, delay: 0.36, ease: LUXURY_EASE }}
          style={prefersReduced ? undefined : { y: namesParallaxY }}
          className="relative mt-9 sm:mt-11 py-2"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[5.5rem] sm:text-[6.8rem] italic leading-none text-[#5C0A14]/12 select-none"
          >
            &amp;
          </span>
          <h1 className="relative z-10 font-serif text-[2.45rem] sm:text-[3.35rem] font-normal italic leading-[1.32] text-[#5C0A14]">
            <span className="block">{config.couple.groom.shortName}</span>
            <span className="block mt-1">{config.couple.bride.shortName}</span>
          </h1>
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={showEntrance ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7, delay: 0.45, ease: LUXURY_EASE }}
        >
          <EditorialDividerOrnament className="mt-6" />
        </motion.div>
      </div>
    </section>
  );
}
