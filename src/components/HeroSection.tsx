import { PointerEvent, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import { WEDDING_IMAGES } from '../config/weddingImages';
import {
  EditorialDividerOrnament,
  GoldWaxSeal,
  LineArtHeartCluster,
  LoveCornerFlourish,
  LoveThreadRibbon,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { LUXURY_EASE } from './Reveal';

interface HeroSectionProps {
  config: WeddingConfigData;
  guestName: string;
  guestSalutation?: string;
  hasCustomGuest: boolean;
  isActive?: boolean;
}

export function HeroSection({
  config,
  guestName,
  guestSalutation,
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

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    mass: 0.55,
  });

  // Gentle pointer parallax on the open envelope stage
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 150, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 150, damping: 24 });

  // Multi-layer GPU scroll parallax & responsive polaroid spread
  const threadParallaxY = useTransform(smoothScroll, [0, 1], [0, 42]);
  const envelopeParallaxY = useTransform(smoothScroll, [0, 1], [0, -14]);
  const flapScrollY = useTransform(smoothScroll, [0, 1], [0, -6]);
  const leftPolaroidParallaxY = useTransform(smoothScroll, [0, 1], [0, -38]);
  const rightPolaroidParallaxY = useTransform(smoothScroll, [0, 1], [0, -52]);
  const leftScrollRotate = useTransform(smoothScroll, [0, 1], [0, -4.5]);
  const rightScrollRotate = useTransform(smoothScroll, [0, 1], [0, 4]);
  const sealScrollY = useTransform(smoothScroll, [0, 1], [0, -8]);
  const namesParallaxY = useTransform(smoothScroll, [0, 1], [0, 14]);

  // Pointer micro-parallax offsets for depth
  const leftPointerX = useTransform(smoothPointerX, [-1, 1], [-5, 5]);
  const leftPointerY = useTransform(smoothPointerY, [-1, 1], [-4, 4]);
  const rightPointerX = useTransform(smoothPointerX, [-1, 1], [6, -6]);
  const rightPointerY = useTransform(smoothPointerY, [-1, 1], [-6, 6]);

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(Math.max(-1, Math.min(1, normX)));
    pointerY.set(Math.max(-1, Math.min(1, normY)));
  };

  const handleStagePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const leftPhotoUrl = WEDDING_IMAGES.envelopePolaroids.left.url;
  const leftPhotoAlt = WEDDING_IMAGES.envelopePolaroids.left.alt;
  const rightPhotoUrl = WEDDING_IMAGES.envelopePolaroids.right.url;
  const rightPhotoAlt = WEDDING_IMAGES.envelopePolaroids.right.alt;

  const showEntrance = isActive || prefersReduced;

  return (
    <section
      ref={sectionRef}
      id="cap-doi"
      className="relative overflow-hidden px-4 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12 text-center"
    >
      {/* Subtle Top Corner Hairline Flourishes with Petite Hearts */}
      <LoveCornerFlourish
        tone="gold"
        className="pointer-events-none absolute top-4 left-4 h-16 w-16 opacity-[0.2] sm:top-6 sm:left-6 sm:h-20 sm:w-20"
      />
      <LoveCornerFlourish
        tone="gold"
        className="pointer-events-none absolute top-4 right-4 h-16 w-16 -scale-x-100 opacity-[0.2] sm:top-6 sm:right-6 sm:h-20 sm:w-20"
      />

      {/* Flowing Connecting Love-Thread Curve along Left Edge */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: threadParallaxY }}
        className="pointer-events-none absolute top-8 -left-4 z-0 h-[280px] w-[140px] opacity-[0.18] sm:left-0 sm:h-[320px] sm:w-[160px]"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { y: [0, -7, 0], rotate: [-1.8, 1.8, -1.8] }
          }
          transition={{ duration: 9.2, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full"
        >
          <LoveThreadRibbon tone="gold" className="h-full w-full" />
        </motion.div>
      </motion.div>

      {/* Floating Line-Art Heart Cluster on Right Margin */}
      <FloatingLoveMotif
        swayAngle={2.4}
        floatY={9}
        duration={8.8}
        delay={0.7}
        parallaxDistance={22}
        className="absolute right-0 bottom-8 z-0 h-[195px] w-[125px] opacity-[0.19] sm:right-2 sm:h-[225px] sm:w-[140px]"
      >
        <LineArtHeartCluster tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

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
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#5C0A14]/22 bg-[#FFFDF9]/88 px-4 py-1.5 shadow-[0_4px_14px_rgba(92,10,20,0.05)]">
              <span className="text-xs sm:text-sm text-[#7C3A42]">
                {guestSalutation?.trim() || 'Trân trọng kính mời'}
              </span>
              <span className="font-serif text-sm sm:text-base font-semibold italic text-[#5C0A14]">
                {guestName}
              </span>
            </div>
          )}
        </motion.div>

        {/* Open Burgundy Envelope with Two Dynamic Polaroid Photos & Wax Seal */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
          animate={
            showEntrance
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0, y: 26, scale: 0.96 }
          }
          transition={{ duration: 0.85, delay: 0.14, ease: LUXURY_EASE }}
          style={prefersReduced ? undefined : { y: envelopeParallaxY }}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative mx-auto mt-10 sm:mt-12 w-[290px] sm:w-[340px] pt-24 sm:pt-28 pb-2"
        >
          {/* Envelope Back Flap Peak (hinges open cleanly on entrance + slight scroll lift) */}
          <motion.div
            aria-hidden="true"
            initial={
              prefersReduced ? false : { scaleY: 0.72, y: 14, opacity: 0.65 }
            }
            animate={
              showEntrance
                ? { scaleY: 1, y: 0, opacity: 1 }
                : { scaleY: 0.72, y: 14, opacity: 0.65 }
            }
            transition={{ duration: 0.85, delay: 0.18, ease: LUXURY_EASE }}
            style={prefersReduced ? undefined : { y: flapScrollY }}
            className="relative mx-auto w-full origin-bottom"
          >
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
          </motion.div>

          {/* Envelope Body Container */}
          <div className="relative h-[185px] sm:h-[215px] w-full rounded-b-[4px] bg-[#5C0A14] shadow-[0_22px_48px_rgba(64,6,13,0.22)]">
            {/* Two Overlapping Polaroid Portraits emerging smoothly from the pocket */}
            <div className="absolute inset-x-0 -top-[108px] sm:-top-[126px] z-10 flex items-start justify-center">
              {/* Left Polaroid: scroll lift + gentle fan-out + pointer response */}
              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : {
                        y: leftPolaroidParallaxY,
                        x: leftPointerX,
                        rotate: leftScrollRotate,
                      }
                }
                className="relative z-20 -mr-7 sm:-mr-8 mt-7 sm:mt-8 will-change-transform"
              >
                <motion.div
                  style={prefersReduced ? undefined : { y: leftPointerY }}
                >
                  <motion.div
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, y: 46, scale: 0.9, rotate: -3 }
                    }
                    animate={
                      showEntrance
                        ? { opacity: 1, y: 0, scale: 1, rotate: -10.5 }
                        : { opacity: 0, y: 46, scale: 0.9, rotate: -3 }
                    }
                    transition={{
                      duration: 0.95,
                      delay: 0.28,
                      ease: LUXURY_EASE,
                    }}
                    whileHover={
                      prefersReduced
                        ? undefined
                        : { y: -9, scale: 1.03, rotate: -13 }
                    }
                    whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                    className="w-[148px] sm:w-[174px] cursor-pointer bg-[#FFFDF9] p-[5px] sm:p-[6px] shadow-[0_14px_30px_rgba(32,4,7,0.24)] transition-shadow duration-300 hover:shadow-[0_22px_40px_rgba(32,4,7,0.3)]"
                  >
                    <motion.div
                      animate={
                        prefersReduced || !showEntrance
                          ? undefined
                          : { y: [0, -4, 0] }
                      }
                      transition={{
                        duration: 5.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="aspect-[3/4] w-full overflow-hidden bg-[#EDE4D5]"
                    >
                      {!leftImgError ? (
                        <img
                          src={leftPhotoUrl}
                          alt={leftPhotoAlt}
                          referrerPolicy="no-referrer"
                          onError={() => setLeftImgError(true)}
                          className="h-full w-full object-cover object-[50%_58%]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-serif text-xl italic text-[#5C0A14]">
                          {config.couple.bride.shortName}
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Right Polaroid: staggered emerge + fan-out + deeper parallax */}
              <motion.div
                style={
                  prefersReduced
                    ? undefined
                    : {
                        y: rightPolaroidParallaxY,
                        x: rightPointerX,
                        rotate: rightScrollRotate,
                      }
                }
                className="relative z-10 will-change-transform"
              >
                <motion.div
                  style={prefersReduced ? undefined : { y: rightPointerY }}
                >
                  <motion.div
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, y: 52, scale: 0.9, rotate: 2 }
                    }
                    animate={
                      showEntrance
                        ? { opacity: 1, y: 0, scale: 1, rotate: 7.5 }
                        : { opacity: 0, y: 52, scale: 0.9, rotate: 2 }
                    }
                    transition={{
                      duration: 1.0,
                      delay: 0.38,
                      ease: LUXURY_EASE,
                    }}
                    whileHover={
                      prefersReduced
                        ? undefined
                        : { y: -9, scale: 1.03, rotate: 10.5 }
                    }
                    whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                    className="w-[150px] sm:w-[176px] cursor-pointer bg-[#FFFDF9] p-[5px] sm:p-[6px] shadow-[0_14px_30px_rgba(32,4,7,0.22)] transition-shadow duration-300 hover:shadow-[0_22px_40px_rgba(32,4,7,0.28)]"
                  >
                    <motion.div
                      animate={
                        prefersReduced || !showEntrance
                          ? undefined
                          : { y: [0, 4, 0] }
                      }
                      transition={{
                        duration: 6.1,
                        delay: 0.55,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="aspect-[3/4] w-full overflow-hidden bg-[#EDE4D5]"
                    >
                      {!rightImgError ? (
                        <img
                          src={rightPhotoUrl}
                          alt={rightPhotoAlt}
                          referrerPolicy="no-referrer"
                          onError={() => setRightImgError(true)}
                          className="h-full w-full object-cover object-[50%_65%]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-serif text-xl italic text-[#5C0A14]">
                          {config.couple.groom.shortName}
                        </div>
                      )}
                    </motion.div>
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
              initial={
                prefersReduced
                  ? false
                  : { opacity: 0, scale: 0.78, rotate: -10 }
              }
              animate={
                showEntrance
                  ? { opacity: 1, scale: 1, rotate: 0 }
                  : { opacity: 0, scale: 0.78, rotate: -10 }
              }
              transition={{ duration: 0.7, delay: 0.46, ease: LUXURY_EASE }}
              style={prefersReduced ? undefined : { y: sealScrollY }}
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
            <span className="block">{config.couple.bride.shortName}</span>
            <span className="block mt-1">{config.couple.groom.shortName}</span>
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
