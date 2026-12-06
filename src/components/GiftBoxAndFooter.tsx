import { useState } from 'react';
import { Heart, Mail } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import {
  EditorialDividerOrnament,
  LineArtHeartCluster,
  LoveCornerFlourish,
  LoveThreadRibbon,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { LUXURY_EASE, Reveal } from './Reveal';

interface GiftBoxAndFooterProps {
  config: WeddingConfigData;
  onReopenEnvelope: () => void;
}

interface FloatingHeartBurst {
  id: number;
  xOffset: number;
  rotate: number;
  scale: number;
}

const LEGACY_THANK_YOU_DEFAULT =
  'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!';

export function GiftBoxAndFooter({
  config,
  onReopenEnvelope,
}: GiftBoxAndFooterProps) {
  const prefersReduced = useReducedMotion();
  const [heartCount, setHeartCount] = useState(0);
  const [hasSentHeart, setHasSentHeart] = useState(false);
  const [burstHearts, setBurstHearts] = useState<FloatingHeartBurst[]>([]);

  const brideName = config.couple.bride.shortName;
  const groomName = config.couple.groom.shortName;

  const customThankYou = config.thankYouMessage?.trim();
  const closingMessage =
    customThankYou && customThankYou !== LEGACY_THANK_YOU_DEFAULT
      ? customThankYou
      : `Trân trọng cảm ơn quý khách đã dành thời gian quý báu đến chung vui và gửi những lời chúc phúc chân thành đến ${brideName} & ${groomName}. Sự hiện diện của quý khách chính là món quà vô giá trong ngày hạnh phúc của hai gia đình.`;

  const handleSendHeartBlessing = () => {
    setHeartCount((prev) => prev + 1);
    setHasSentHeart(true);

    if (prefersReduced) return;

    const batchBase = Date.now() + Math.random();
    const newHearts: FloatingHeartBurst[] = [-22, -7, 8, 22].map((xOffset, idx) => ({
      id: batchBase + idx,
      xOffset,
      rotate: (idx % 2 === 0 ? -1 : 1) * (8 + idx * 4),
      scale: 0.85 + (idx % 3) * 0.14,
    }));

    setBurstHearts((prev) => [...prev.slice(-12), ...newHearts]);
    window.setTimeout(() => {
      const ids = new Set(newHearts.map((item) => item.id));
      setBurstHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 1150);
  };

  return (
    <>
      {/* GỬI TRAO THÀNH Ý: Khung lời cảm ơn & kết thiệp trang nhã sau Sổ Lưu Bút */}
      <section
        id="gui-trao-thanh-y"
        className="relative overflow-x-clip px-4 pt-6 pb-6 sm:px-8 sm:pt-10 sm:pb-8"
      >
        {/* Right-Margin Flowing Love-Thread spaced well clear of the card edge */}
        <FloatingLoveMotif
          swayAngle={2}
          floatY={8}
          duration={9.2}
          delay={0.5}
          parallaxDistance={20}
          className="absolute top-12 -right-10 z-0 hidden h-[200px] w-[96px] -scale-x-100 opacity-[0.13] sm:block sm:-right-7 sm:h-[225px] sm:w-[104px] md:-right-3"
        >
          <LoveThreadRibbon tone="gold" className="h-full w-full" />
        </FloatingLoveMotif>

        <div className="relative z-10 mx-auto max-w-[540px]">
          <Reveal yOffset={18}>
            <EditorialDividerOrnament className="mb-8" />

            <article className="relative rounded-2xl border border-[#5C0A14]/24 bg-[#FFFDF9]/95 p-2 shadow-[0_14px_38px_rgba(92,10,20,0.06)]">
              <div className="relative rounded-xl border border-[#5C0A14]/14 px-5 py-8 text-center sm:px-9 sm:py-10">
                {/* Delicate Corner Flourishes inside Closing Frame */}
                <LoveCornerFlourish
                  tone="gold"
                  className="pointer-events-none absolute top-2 left-2 h-10 w-10 opacity-[0.2]"
                />
                <LoveCornerFlourish
                  tone="gold"
                  className="pointer-events-none absolute top-2 right-2 h-10 w-10 -scale-x-100 opacity-[0.2]"
                />

                {/* Title with refined hairline dividers */}
                <div className="flex items-center justify-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#5C0A14]/45"
                  />
                  <Heart className="h-3 w-3 fill-[#5C0A14]/20 text-[#5C0A14]/75 shrink-0" />
                  <span
                    aria-hidden="true"
                    className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#5C0A14]/45"
                  />
                </div>

                <h2 className="mt-3 font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                  Gửi Trao Thành Ý
                </h2>

                <div className="mx-auto mt-3 flex items-center justify-center gap-2">
                  <span className="h-px w-14 bg-[#5C0A14]/24" />
                  <span className="h-1 w-1 rounded-full bg-[#5C0A14]/50" />
                  <span className="h-px w-14 bg-[#5C0A14]/24" />
                </div>

                {/* High-Contrast Warm Thank-You Message */}
                <p className="mx-auto mt-5 max-w-[430px] font-serif text-[15.5px] sm:text-[17px] font-medium leading-[1.82] text-[#3F0A11]">
                  {closingMessage}
                </p>

                {/* Single Light Interactive Action: Thả tim chúc phúc */}
                <div className="mt-6 flex items-center justify-center">
                  <div className="relative inline-flex">
                    <button
                      type="button"
                      onClick={handleSendHeartBlessing}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5C0A14]/35 bg-[#FAF6F0] px-5 py-2.5 text-xs font-semibold tracking-[0.04em] text-[#5C0A14] shadow-[0_4px_12px_rgba(92,10,20,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5C0A14]/65 hover:bg-[#F3ECE0] active:scale-[0.97]"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          hasSentHeart
                            ? 'scale-110 fill-[#6B0F1A] text-[#6B0F1A]'
                            : 'text-[#6B0F1A]'
                        }`}
                      />
                      <span>
                        {hasSentHeart
                          ? `Đã thả tim chúc phúc (${heartCount})`
                          : 'Thả tim chúc phúc'}
                      </span>
                    </button>

                    {/* Gentle Floating Hearts on Click */}
                    <AnimatePresence>
                      {burstHearts.map((heart) => (
                        <motion.span
                          key={heart.id}
                          aria-hidden="true"
                          initial={{
                            opacity: 0.95,
                            y: 0,
                            x: heart.xOffset * 0.4,
                            scale: 0.6,
                            rotate: 0,
                          }}
                          animate={{
                            opacity: 0,
                            y: -58,
                            x: heart.xOffset,
                            scale: heart.scale,
                            rotate: heart.rotate,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: 1.05,
                            ease: LUXURY_EASE,
                          }}
                          className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2"
                        >
                          <Heart className="h-3.5 w-3.5 fill-[#6B0F1A]/85 text-[#6B0F1A]" />
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Stylized Couple Signature & Wedding Date */}
                <div className="mt-7 border-t border-[#5C0A14]/15 pt-5">
                  <p className="font-serif text-[26px] sm:text-[30px] italic font-medium leading-tight tracking-[0.02em] text-[#5C0A14]">
                    {brideName} &amp; {groomName}
                  </p>
                  <p className="mt-1.5 font-sans text-xs font-semibold uppercase tracking-[0.28em] text-[#5C0A14]/80 tabular-nums">
                    {config.shortDate}
                  </p>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* CHÂN TRANG TỐI GIẢN GỌN NHẸ */}
      <footer className="relative overflow-x-clip px-4 pt-2 pb-10 sm:px-8 sm:pb-12 text-center">
        <FloatingLoveMotif
          swayAngle={2}
          floatY={8}
          duration={9.3}
          delay={0.4}
          parallaxDistance={16}
          className="absolute bottom-2 -left-10 z-0 hidden h-[165px] w-[90px] opacity-[0.13] sm:block sm:-left-7 sm:h-[185px] sm:w-[98px] md:-left-3"
        >
          <LineArtHeartCluster tone="taupe" className="h-full w-full" />
        </FloatingLoveMotif>

        <LoveCornerFlourish
          tone="gold"
          className="pointer-events-none absolute bottom-3 left-3 z-0 h-12 w-12 -scale-y-100 opacity-[0.16] sm:bottom-4 sm:left-4 sm:h-14 sm:w-14"
        />
        <LoveCornerFlourish
          tone="gold"
          className="pointer-events-none absolute right-3 bottom-3 z-0 h-12 w-12 -scale-x-100 -scale-y-100 opacity-[0.16] sm:right-4 sm:bottom-4 sm:h-14 sm:w-14"
        />

        <Reveal>
          <div className="relative z-10 mx-auto inline-flex max-w-[540px] flex-wrap items-center justify-center gap-3 rounded-full border border-[#5C0A14]/16 bg-[#FAF6F0]/85 px-4 py-1.5 shadow-[0_4px_14px_rgba(92,10,20,0.04)]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#5C0A14]/28 bg-[#FFFDF9] font-serif text-[10px] font-semibold tracking-[0.12em] text-[#5C0A14]">
              Q&amp;T
            </span>

            <span aria-hidden="true" className="h-3.5 w-px bg-[#5C0A14]/20" />

            <button
              type="button"
              onClick={onReopenEnvelope}
              className="inline-flex cursor-pointer items-center gap-1.5 py-0.5 text-[11px] font-medium text-[#5C0A14]/85 transition-colors duration-200 hover:text-[#5C0A14]"
            >
              <Mail className="h-3 w-3 text-[#6B0F1A]" />
              <span>Xem Lại Phong Bì Thiệp Mời</span>
            </button>
          </div>
        </Reveal>
      </footer>
    </>
  );
}
