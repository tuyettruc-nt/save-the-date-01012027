import { ReactNode, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  InterlockingHeartsLineArt,
  LineArtHeartCluster,
  LoveThreadRibbon,
  SingleLineArtHeart,
} from './FloralOrnaments';

interface FloatingLoveMotifProps {
  children: ReactNode;
  className?: string;
  swayAngle?: number;
  floatY?: number;
  duration?: number;
  delay?: number;
  parallaxDistance?: number;
  origin?: 'bottom left' | 'bottom right' | 'top left' | 'top right' | 'center';
}

/**
 * Reusable GPU-composited wrapper providing slow floating drift, gentle tilt sway,
 * and subtle scroll-linked parallax for background love motifs.
 */
export function FloatingLoveMotif({
  children,
  className = '',
  swayAngle = 2.4,
  floatY = 8,
  duration = 8.5,
  delay = 0,
  parallaxDistance = 24,
  origin = 'center',
}: FloatingLoveMotifProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.6,
  });

  const y = useTransform(
    smoothProgress,
    [0, 1],
    [-parallaxDistance, parallaxDistance]
  );

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`}>
      <motion.div
        style={prefersReduced ? undefined : { y }}
        className="h-full w-full will-change-transform"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  y: [0, -floatY, 0],
                  rotate: [-swayAngle, swayAngle, -swayAngle],
                }
          }
          transition={{
            duration,
            delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: origin }}
          className="h-full w-full"
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

interface FloatingParticle {
  id: string;
  top: string;
  left: string;
  size: number;
  driftY: number;
  driftX: number;
  duration: number;
  delay: number;
  kind: 'heart' | 'sparkle' | 'dot';
  tone: 'burgundy' | 'gold' | 'taupe';
  opacity: number;
  rotateBase?: number;
}

const LOVE_AMBIENT_PARTICLES: FloatingParticle[] = [
  // Sparse floating line-art hearts along left & right paper edges
  { id: 'h1', top: '4%', left: '8%', size: 18, driftY: -26, driftX: 6, duration: 10.2, delay: 0.2, kind: 'heart', tone: 'burgundy', opacity: 0.19, rotateBase: -12 },
  { id: 'h2', top: '11%', left: '87%', size: 14, driftY: -22, driftX: -7, duration: 11.4, delay: 1.5, kind: 'heart', tone: 'gold', opacity: 0.2, rotateBase: 14 },
  { id: 'h3', top: '19%', left: '6%', size: 13, driftY: -24, driftX: 5, duration: 12.1, delay: 0.8, kind: 'heart', tone: 'taupe', opacity: 0.18, rotateBase: 9 },
  { id: 'h4', top: '28%', left: '89%', size: 20, driftY: -28, driftX: -8, duration: 10.8, delay: 2.3, kind: 'heart', tone: 'burgundy', opacity: 0.17, rotateBase: -10 },
  { id: 'h5', top: '38%', left: '7%', size: 16, driftY: -24, driftX: 7, duration: 11.8, delay: 1.1, kind: 'heart', tone: 'gold', opacity: 0.2, rotateBase: 11 },
  { id: 'h6', top: '47%', left: '88%', size: 13, driftY: -22, driftX: -6, duration: 12.6, delay: 2.9, kind: 'heart', tone: 'taupe', opacity: 0.17, rotateBase: -15 },
  { id: 'h7', top: '57%', left: '4%', size: 17, driftY: -26, driftX: 6, duration: 11.2, delay: 0.5, kind: 'heart', tone: 'burgundy', opacity: 0.16, rotateBase: -8 },
  { id: 'h8', top: '66%', left: '92%', size: 15, driftY: -24, driftX: -5, duration: 12.4, delay: 1.9, kind: 'heart', tone: 'gold', opacity: 0.18, rotateBase: 12 },
  { id: 'h9', top: '76%', left: '3%', size: 14, driftY: -22, driftX: 5, duration: 10.6, delay: 3.2, kind: 'heart', tone: 'gold', opacity: 0.17, rotateBase: 10 },
  { id: 'h10', top: '85%', left: '93%', size: 16, driftY: -26, driftX: -5, duration: 11.9, delay: 0.9, kind: 'heart', tone: 'burgundy', opacity: 0.15, rotateBase: -13 },
  { id: 'h11', top: '94%', left: '4.5%', size: 13, driftY: -20, driftX: 4, duration: 11.1, delay: 2.1, kind: 'heart', tone: 'taupe', opacity: 0.16, rotateBase: 8 },

  // Tiny soft sparkling light dots & four-point stars
  { id: 's1', top: '8%', left: '15%', size: 8, driftY: -12, driftX: 3, duration: 7.8, delay: 0.4, kind: 'sparkle', tone: 'gold', opacity: 0.22 },
  { id: 's2', top: '16%', left: '82%', size: 3.5, driftY: -16, driftX: -4, duration: 9.2, delay: 1.7, kind: 'dot', tone: 'gold', opacity: 0.28 },
  { id: 's3', top: '34%', left: '13%', size: 3, driftY: -14, driftX: 4, duration: 8.6, delay: 2.6, kind: 'dot', tone: 'burgundy', opacity: 0.2 },
  { id: 's4', top: '44%', left: '84%', size: 8, driftY: -12, driftX: -3, duration: 8.2, delay: 0.9, kind: 'sparkle', tone: 'gold', opacity: 0.21 },
  { id: 's5', top: '62%', left: '5%', size: 3.5, driftY: -15, driftX: 4, duration: 9.5, delay: 1.4, kind: 'dot', tone: 'gold', opacity: 0.22 },
  { id: 's6', top: '72%', left: '91%', size: 8, driftY: -12, driftX: -3, duration: 8.4, delay: 2.8, kind: 'sparkle', tone: 'burgundy', opacity: 0.16 },
  { id: 's7', top: '89%', left: '90%', size: 3.5, driftY: -14, driftX: -3, duration: 9.1, delay: 0.6, kind: 'dot', tone: 'gold', opacity: 0.22 },
];

/**
 * Paper-wide fine cotton grain + sparse gently floating line-art hearts & soft sparkles
 * strictly kept along outer paper margins behind content (z-0, pointer-events-none).
 */
export function PaperAmbientLayer() {
  const prefersReduced = useReducedMotion();

  return (
    <>
      {/* Fine-art tactile cotton paper grain overlay */}
      <div
        aria-hidden="true"
        className="wedding-paper-grain pointer-events-none absolute inset-0 z-0 opacity-65"
      />

      {/* Sparse romantic floating line-art hearts & tiny sparkles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {LOVE_AMBIENT_PARTICLES.map((item) => (
          <motion.span
            key={item.id}
            style={{
              top: item.top,
              left: item.left,
              opacity: item.opacity,
              rotate: item.rotateBase ?? 0,
            }}
            animate={
              prefersReduced
                ? undefined
                : {
                    y: [0, item.driftY, 0],
                    x: [0, item.driftX, 0],
                    rotate:
                      item.kind === 'heart'
                        ? [
                            (item.rotateBase ?? 0) - 4,
                            (item.rotateBase ?? 0) + 4,
                            (item.rotateBase ?? 0) - 4,
                          ]
                        : undefined,
                    scale: item.kind === 'sparkle' ? [0.92, 1.12, 0.92] : undefined,
                    opacity: [
                      item.opacity * 0.72,
                      item.opacity,
                      item.opacity * 0.72,
                    ],
                  }
            }
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute will-change-transform"
          >
            {item.kind === 'heart' && (
              <div style={{ width: `${item.size}px`, height: `${item.size}px` }}>
                <SingleLineArtHeart tone={item.tone} className="h-full w-full" />
              </div>
            )}

            {item.kind === 'sparkle' && (
              <svg
                width={item.size}
                height={item.size}
                viewBox="0 0 14 14"
                fill="none"
              >
                <path
                  d="M7 1 L8.2 5.8 L13 7 L8.2 8.2 L7 13 L5.8 8.2 L1 7 L5.8 5.8 Z"
                  stroke={item.tone === 'burgundy' ? '#5C0A14' : '#B48E52'}
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
              </svg>
            )}

            {item.kind === 'dot' && (
              <span
                style={{
                  width: `${item.size}px`,
                  height: `${item.size}px`,
                  backgroundColor:
                    item.tone === 'burgundy' ? '#6B0F1A' : '#C59E5C',
                }}
                className="block rounded-full"
              />
            )}
          </motion.span>
        ))}
      </div>
    </>
  );
}

/**
 * Outer beige viewport love motifs visible on wider screens (desktop/tablet),
 * framing the invitation sheet with soft floating hearts & love-thread curves.
 */
export function OuterBackdropLineArt() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
    >
      <FloatingLoveMotif
        swayAngle={2}
        floatY={10}
        duration={9.8}
        parallaxDistance={20}
        className="absolute top-[12%] -left-2 h-[270px] w-[135px] opacity-[0.16]"
      >
        <LoveThreadRibbon tone="gold" className="h-full w-full" />
      </FloatingLoveMotif>

      <FloatingLoveMotif
        swayAngle={2.2}
        floatY={9}
        duration={10.5}
        delay={1.2}
        parallaxDistance={22}
        className="absolute top-[40%] -right-2 h-[230px] w-[140px] opacity-[0.16]"
      >
        <InterlockingHeartsLineArt tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

      <FloatingLoveMotif
        swayAngle={1.8}
        floatY={8}
        duration={9.4}
        delay={0.7}
        parallaxDistance={16}
        className="absolute bottom-[10%] left-1 h-[210px] w-[130px] opacity-[0.15]"
      >
        <LineArtHeartCluster tone="taupe" className="h-full w-full" />
      </FloatingLoveMotif>
    </div>
  );
}
