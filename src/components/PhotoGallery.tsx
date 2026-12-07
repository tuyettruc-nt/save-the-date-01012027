import { PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { GalleryPhoto } from '../config/weddingConfig';
import { WEDDING_IMAGES } from '../config/weddingImages';
import {
  EditorialDividerOrnament,
  LineArtHeartCluster,
  LoveThreadRibbon,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { LUXURY_EASE, Reveal } from './Reveal';

interface PhotoGalleryProps {
  photos?: GalleryPhoto[];
}

function getCircularDelta(index: number, activeIndex: number, total: number): number {
  let delta = index - activeIndex;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

function getCoverflowTransform(delta: number) {
  const absDelta = Math.abs(delta);
  const isCenter = delta === 0;
  return {
    x: delta * 175,
    z: -absDelta * 135,
    rotateY: delta * -28,
    scale: isCenter ? 1 : Math.max(0.72, 1 - absDelta * 0.14),
    opacity: absDelta > 2 ? 0 : Math.max(0.32, 1 - absDelta * 0.3),
  };
}

export function PhotoGallery({ photos = WEDDING_IMAGES.gallery }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const dragStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (activeIndex >= photos.length && photos.length > 0) {
      setActiveIndex(photos.length - 1);
    }
  }, [photos.length, activeIndex]);

  // Preload adjacent photos (±2) so swiping across 10+ high-res photos feels instant
  useEffect(() => {
    if (photos.length <= 1) return;
    const offsets = [-2, -1, 0, 1, 2];
    const preloaders: HTMLImageElement[] = [];
    for (const offset of offsets) {
      const idx = (activeIndex + offset + photos.length) % photos.length;
      const item = photos[idx];
      if (item?.url) {
        const img = new Image();
        img.src = item.url;
        preloaders.push(img);
      }
    }
    return () => {
      preloaders.length = 0;
    };
  }, [activeIndex, photos]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    setActiveIndex(lightboxIndex);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos.length]);

  const handlePrev = () => {
    if (photos.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (photos.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % photos.length);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragStartXRef.current = e.clientX;
    didSwipeRef.current = false;
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const diff = e.clientX - dragStartXRef.current;
    if (Math.abs(diff) > 36) {
      didSwipeRef.current = true;
      dragStartXRef.current = null;
      if (diff < 0) handleNext();
      else handlePrev();
    }
  };

  const handlePointerUpOrCancel = () => {
    dragStartXRef.current = null;
  };

  // Windowed slides: only mount slides within ±3 of activeIndex to keep 3D GPU compositing fast for 10+ photos
  const visibleSlides = useMemo(() => {
    const total = photos.length;
    if (total === 0) return [];
    const windowRadius = Math.min(3, Math.floor((total - 1) / 2));
    const result: { photo: GalleryPhoto; index: number; delta: number }[] = [];

    for (let i = 0; i < total; i += 1) {
      const delta = getCircularDelta(i, activeIndex, total);
      if (total <= 7 || Math.abs(delta) <= windowRadius) {
        result.push({ photo: photos[i], index: i, delta });
      }
    }
    return result;
  }, [photos, activeIndex]);

  // Compact sliding indicator window when album grows beyond 9 photos
  const indicatorIndices = useMemo(() => {
    const total = photos.length;
    if (total <= 9) {
      return photos.map((_, i) => i);
    }
    const maxDots = 7;
    const half = Math.floor(maxDots / 2);
    const indices: number[] = [];
    for (let offset = -half; offset <= half; offset += 1) {
      indices.push((activeIndex + offset + total) % total);
    }
    return indices;
  }, [photos, activeIndex]);

  const renderFallback = (photo: GalleryPhoto) => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F0] to-[#EDE4D5] p-6 text-center">
      <span className="font-serif text-3xl italic text-[#5C0A14]">Q &amp; T</span>
      <p className="mt-2 font-serif text-base text-[#5C0A14]">{photo.caption}</p>
    </div>
  );

  if (photos.length === 0) return null;

  return (
    <section
      id="thu-vien"
      className="relative overflow-x-clip px-2 py-12 sm:px-6 sm:py-16"
    >
      {/* Floating Line-Art Hearts & Love-Thread Accents flanking Album */}
      <FloatingLoveMotif
        swayAngle={2.2}
        floatY={8}
        duration={9}
        delay={0.4}
        parallaxDistance={18}
        className="absolute top-6 -left-3 z-0 h-[195px] w-[125px] opacity-[0.17] sm:left-1 sm:h-[220px] sm:w-[140px]"
      >
        <LineArtHeartCluster tone="taupe" className="h-full w-full" />
      </FloatingLoveMotif>

      <FloatingLoveMotif
        swayAngle={1.9}
        floatY={9}
        duration={9.6}
        delay={1.1}
        parallaxDistance={22}
        className="absolute bottom-4 -right-4 z-0 h-[240px] w-[120px] -scale-x-100 opacity-[0.17] sm:right-1 sm:h-[275px] sm:w-[138px]"
      >
        <LoveThreadRibbon tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

      <div className="relative z-10">
        <Reveal yOffset={18}>
          <h2 className="text-center font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
            ALBUM ẢNH
          </h2>
          <EditorialDividerOrnament className="mt-3" />
        </Reveal>

        <Reveal delay={0.1} yOffset={22}>
          {/* Smooth 3D Curved Coverflow Carousel (virtualized window for 10+ photos) */}
          <div
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Album ảnh cưới"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') handleNext();
              if (e.key === 'ArrowLeft') handlePrev();
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            className="relative mx-auto mt-7 flex h-[340px] sm:h-[420px] w-full max-w-[700px] touch-pan-y select-none items-center justify-center overflow-hidden focus:outline-none"
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          >
            <AnimatePresence initial={false}>
              {visibleSlides.map(({ photo, index, delta }) => {
                const absDelta = Math.abs(delta);
                const isCenter = delta === 0;
                const { x, z, rotateY, scale, opacity } = getCoverflowTransform(delta);

                return (
                  <motion.div
                    key={photo.id}
                    onClick={() => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (isCenter) {
                        setLightboxIndex(index);
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    initial={{ x, z, rotateY, scale, opacity: 0 }}
                    animate={{ x, z, rotateY, scale, opacity }}
                    exit={{ x, z, rotateY, scale, opacity: 0 }}
                    whileHover={
                      prefersReduced
                        ? undefined
                        : isCenter
                          ? { scale: 1.02 }
                          : { opacity: Math.min(1, opacity + 0.15) }
                    }
                    transition={{
                      duration: prefersReduced ? 0.01 : 0.62,
                      ease: LUXURY_EASE,
                    }}
                    style={{
                      zIndex: 20 - absDelta,
                      transformStyle: 'preserve-3d',
                      pointerEvents: absDelta > 2 ? 'none' : 'auto',
                    }}
                    className="absolute w-[225px] sm:w-[275px] cursor-pointer overflow-hidden rounded-xl bg-[#EDE4D5] shadow-[0_18px_44px_rgba(64,6,13,0.18)] will-change-transform"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden">
                      {!failedIds[photo.id] ? (
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          loading={absDelta <= 1 ? 'eager' : 'lazy'}
                          decoding="async"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
                          }
                          style={
                            photo.focalPoint
                              ? { objectPosition: photo.focalPoint }
                              : undefined
                          }
                          className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                        />
                      ) : (
                        renderFallback(photo)
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Translucent Side Navigation Arrows */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Ảnh trước"
              className="absolute left-3 sm:left-8 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#FAF6F0]/80 text-[#5C0A14] shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#5C0A14] hover:text-[#FAF6F0] active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 sm:right-8 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#FAF6F0]/80 text-[#5C0A14] shadow-sm backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#5C0A14] hover:text-[#FAF6F0] active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Sleek Indicator Dots & Compact Counter (scales cleanly for 10+ photos) */}
          <div className="mt-5 flex items-center justify-center gap-3">
            <div className="flex items-center justify-center gap-1.5">
              {indicatorIndices.map((idx, pos) => {
                const photo = photos[idx];
                const isActive = idx === activeIndex;
                const isEdgeDot =
                  photos.length > 9 &&
                  (pos === 0 || pos === indicatorIndices.length - 1);

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Chọn ảnh ${idx + 1}`}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-[#5C0A14]'
                        : isEdgeDot
                          ? 'w-1.5 bg-[#5C0A14]/20 hover:bg-[#5C0A14]/45'
                          : 'w-2 bg-[#5C0A14]/28 hover:bg-[#5C0A14]/55'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-medium tracking-[0.14em] text-[#7C3A42] tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(photos.length).padStart(2, '0')}
            </span>
          </div>
        </Reveal>
      </div>

      {/* Fullscreen Lightbox with Smooth Crossfade & Mobile Swipe */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.25 }}
            onClick={() => setLightboxIndex(null)}
            onTouchStart={(e) => {
              dragStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (dragStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? dragStartXRef.current;
              const diff = endX - dragStartXRef.current;
              dragStartXRef.current = null;
              if (diff < -42) {
                setLightboxIndex((lightboxIndex + 1) % photos.length);
              } else if (diff > 42) {
                setLightboxIndex(
                  (lightboxIndex - 1 + photos.length) % photos.length
                );
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C050A]/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Đóng xem ảnh"
              className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF6F0]/40 bg-[#5C0A14] text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex(
                  (lightboxIndex - 1 + photos.length) % photos.length
                );
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 sm:left-6 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF6F0]/40 bg-[#5C0A14]/90 text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[86vh] max-w-4xl overflow-hidden rounded-xl border border-[#5C0A14]/25 bg-[#FAF6F0] p-3 shadow-2xl"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={photos[lightboxIndex].id}
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: LUXURY_EASE }}
                >
                  {!failedIds[photos[lightboxIndex].id] ? (
                    <img
                      src={photos[lightboxIndex].url}
                      alt={photos[lightboxIndex].caption}
                      referrerPolicy="no-referrer"
                      className="max-h-[72vh] w-auto max-w-full rounded-lg object-contain mx-auto"
                    />
                  ) : (
                    <div className="h-[60vh] w-[70vw] max-w-lg">
                      {renderFallback(photos[lightboxIndex])}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="mt-3 flex items-center justify-between gap-4 px-2">
                <div>
                  <p className="font-serif text-xl font-semibold text-[#5C0A14]">
                    {photos[lightboxIndex].caption}
                  </p>
                  {photos[lightboxIndex].subtitle && (
                    <p className="text-xs text-[#7C3A42]">
                      {photos[lightboxIndex].subtitle}
                    </p>
                  )}
                </div>
                <span className="text-xs text-[#5C0A14]/75 tabular-nums">
                  {lightboxIndex + 1} / {photos.length}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((lightboxIndex + 1) % photos.length);
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 sm:right-6 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#FAF6F0]/40 bg-[#5C0A14]/90 text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
