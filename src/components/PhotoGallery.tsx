import { useEffect, useState } from 'react';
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

export function PhotoGallery({ photos = WEDDING_IMAGES.gallery }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (activeIndex >= photos.length && photos.length > 0) {
      setActiveIndex(photos.length - 1);
    }
  }, [photos.length, activeIndex]);

  useEffect(() => {
    if (lightboxIndex === null) return;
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

  const renderFallback = (photo: GalleryPhoto) => (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF6F0] to-[#EDE4D5] p-6 text-center">
      <span className="font-serif text-3xl italic text-[#5C0A14]">T &amp; Q</span>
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
        {/* Smooth 3D Curved Coverflow Carousel */}
        <div
          className="relative mx-auto mt-7 flex h-[340px] sm:h-[420px] w-full max-w-[700px] items-center justify-center overflow-hidden"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX;
            const diff = endX - touchStartX;
            if (diff < -40) handleNext();
            if (diff > 40) handlePrev();
            setTouchStartX(null);
          }}
        >
          {photos.map((photo, index) => {
            let delta = index - activeIndex;
            if (delta > photos.length / 2) delta -= photos.length;
            if (delta < -photos.length / 2) delta += photos.length;

            const absDelta = Math.abs(delta);
            const isCenter = delta === 0;
            const translateX = delta * 175;
            const translateZ = -absDelta * 135;
            const rotateY = delta * -28;
            const scale = isCenter ? 1 : Math.max(0.72, 1 - absDelta * 0.14);
            const opacity =
              absDelta > 2 ? 0 : Math.max(0.32, 1 - absDelta * 0.3);

            return (
              <motion.div
                key={photo.id}
                onClick={() => {
                  if (isCenter) {
                    setLightboxIndex(index);
                  } else {
                    setActiveIndex(index);
                  }
                }}
                initial={false}
                animate={{
                  x: translateX,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                whileHover={
                  prefersReduced
                    ? undefined
                    : isCenter
                      ? { scale: 1.02 }
                      : { opacity: Math.min(1, opacity + 0.15) }
                }
                transition={{
                  duration: prefersReduced ? 0.01 : 0.65,
                  ease: LUXURY_EASE,
                }}
                style={{
                  zIndex: 20 - absDelta,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute w-[225px] sm:w-[275px] cursor-pointer overflow-hidden rounded-xl bg-[#EDE4D5] shadow-[0_18px_44px_rgba(64,6,13,0.18)]"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  {!failedIds[photo.id] ? (
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [photo.id]: true }))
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

        {/* Sleek Indicator Dots */}
        <div className="mt-5 flex items-center justify-center gap-2">
          {photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Chọn ảnh ${idx + 1}`}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-7 bg-[#5C0A14]'
                  : 'w-2 bg-[#5C0A14]/28 hover:bg-[#5C0A14]/55'
              }`}
            />
          ))}
        </div>
        </Reveal>
      </div>

      {/* Fullscreen Lightbox with Smooth Crossfade */}
      <AnimatePresence>
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.25 }}
            onClick={() => setLightboxIndex(null)}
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
