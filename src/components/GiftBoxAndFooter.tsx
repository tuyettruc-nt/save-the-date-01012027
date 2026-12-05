import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Gift, ChevronDown, ChevronUp, Copy, Check, Mail } from 'lucide-react';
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

export function GiftBoxAndFooter({
  config,
  onReopenEnvelope,
}: GiftBoxAndFooterProps) {
  const [giftExpanded, setGiftExpanded] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const handleCopyAccount = async (id: string, value: string) => {
    const cleanNumber = value.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(cleanNumber);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = cleanNumber;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <>
      {/* HỘP QUÀ MỪNG CƯỚI (Giữ nguyên toàn bộ thông tin như hiện tại, đồng bộ tông Be chủ đạo & Đỏ Đậm phụ) */}
      <section
        id="qua-mung"
        className="relative overflow-x-clip px-4 py-10 sm:px-8 sm:py-14"
      >
        {/* Staggered Right-Margin Flowing Love-Thread beside Gift Cards */}
        <FloatingLoveMotif
          swayAngle={2}
          floatY={8}
          duration={9.2}
          delay={0.5}
          parallaxDistance={20}
          className="absolute top-12 -right-4 z-0 h-[240px] w-[125px] -scale-x-100 opacity-[0.17] sm:right-0 sm:h-[275px] sm:w-[140px]"
        >
          <LoveThreadRibbon tone="gold" className="h-full w-full" />
        </FloatingLoveMotif>

        <div className="relative z-10 mx-auto max-w-[540px]">
          <Reveal yOffset={18}>
            <EditorialDividerOrnament className="mb-10" />

            <div className="text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#7C3A42]">
                Gửi Trao Thành Ý
              </p>
              <h2 className="mt-2 font-serif text-xl sm:text-2xl font-semibold uppercase tracking-[0.12em] text-[#5C0A14]">
                Hộp Quà Mừng Cưới
              </h2>
              <p className="mx-auto mt-3 max-w-md text-xs sm:text-sm leading-relaxed text-[#5C0A14]/80">
                Nếu quý khách ở xa không thể trực tiếp chung vui, sự quan tâm và lời chúc phúc của quý khách vẫn luôn là món quà trân quý nhất đối với hai gia đình.
              </p>

              <button
                type="button"
                onClick={() => setGiftExpanded((prev) => !prev)}
                aria-expanded={giftExpanded}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5C0A14]/35 bg-[#FAF6F0] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C0A14] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5C0A14] hover:bg-[#FFFDF9] active:scale-[0.98]"
              >
                <Gift className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>{giftExpanded ? 'Thu Gọn Hộp Quà Mừng' : 'Mở Hộp Quà Mừng'}</span>
                {giftExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </Reveal>

          <AnimatePresence initial={false}>
            {giftExpanded && (
              <motion.div
                key="gift-content"
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: prefersReduced ? 0.01 : 0.42, ease: LUXURY_EASE }}
                className="mt-8 space-y-5"
              >
                <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2">
                  {config.giftAccounts.map((acc, idx) => (
                    <Reveal key={acc.id} delay={idx * 0.08} yOffset={18}>
                      <article className="flex h-full flex-col items-center justify-between rounded-xl border border-[#5C0A14]/22 bg-[#FAF6F0] p-5 text-center shadow-[0_10px_28px_rgba(92,10,20,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5C0A14]/40">
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#7C3A42]">
                            {acc.sideLabel}
                          </p>
                          <h3 className="mt-1 font-serif text-lg font-semibold text-[#5C0A14]">
                            {acc.ownerName}
                          </h3>
                        </div>

                        {/* Clean Ivory QR Container */}
                        <div className="mt-4 rounded-xl border border-[#5C0A14]/15 bg-[#FFFDF9] p-3 shadow-sm transition-transform duration-200 hover:scale-[1.02]">
                          {acc.customQrImageUrl ? (
                            <img
                              src={acc.customQrImageUrl}
                              alt={`Mã QR ${acc.sideLabel}`}
                              referrerPolicy="no-referrer"
                              className="h-[136px] w-[136px] object-contain"
                            />
                          ) : (
                            <QRCodeSVG
                              value={
                                acc.qrPayload ||
                                `BANK:${acc.bankName}|ACC:${acc.accountNumber}|NAME:${acc.ownerName}`
                              }
                              size={136}
                              bgColor="#FFFDF9"
                              fgColor="#5C0A14"
                              level="M"
                            />
                          )}
                        </div>

                        <div className="mt-4 w-full space-y-1 text-xs sm:text-sm">
                          <p className="font-semibold text-[#6B0F1A]">{acc.bankName}</p>
                          <p className="font-sans text-base font-semibold tracking-wider text-[#5C0A14] tabular-nums">
                            {acc.accountNumber}
                          </p>
                          <p className="text-[11px] text-[#7C3A42]">{acc.branch}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyAccount(acc.id, acc.accountNumber)}
                          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#5C0A14] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A] active:scale-[0.98]"
                        >
                          {copiedId === acc.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã Sao Chép STK</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Sao Chép STK</span>
                            </>
                          )}
                        </button>
                      </article>
                    </Reveal>
                  ))}
                </div>

                {/* Extra Configurable Gift Methods */}
                {config.extraGiftMethods.length > 0 && (
                  <Reveal delay={0.12} yOffset={16}>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {config.extraGiftMethods.map((method) => (
                        <div
                          key={method.id}
                          className="flex flex-col justify-between rounded-xl border border-[#5C0A14]/18 bg-[#FAF6F0] p-4"
                        >
                          <div>
                            <h4 className="font-serif text-base font-semibold text-[#5C0A14]">
                              {method.title}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#7C3A42]">{method.detail}</p>
                          </div>
                          <p className="mt-2 text-xs font-semibold tracking-wider text-[#5C0A14] tabular-nums">
                            {method.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Reveal>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* LỜI CẢM ƠN & FOOTER */}
      <footer className="relative overflow-x-clip px-4 pt-6 pb-16 sm:px-8 text-center">
        <FloatingLoveMotif
          swayAngle={2}
          floatY={8}
          duration={9.3}
          delay={0.4}
          parallaxDistance={18}
          className="absolute bottom-2 -left-3 z-0 h-[185px] w-[118px] opacity-[0.17] sm:left-0 sm:h-[210px] sm:w-[132px]"
        >
          <LineArtHeartCluster tone="taupe" className="h-full w-full" />
        </FloatingLoveMotif>

        <LoveCornerFlourish
          tone="gold"
          className="pointer-events-none absolute bottom-4 left-4 z-0 h-16 w-16 -scale-y-100 opacity-[0.2] sm:bottom-6 sm:left-6 sm:h-20 sm:w-20"
        />
        <LoveCornerFlourish
          tone="gold"
          className="pointer-events-none absolute right-4 bottom-4 z-0 h-16 w-16 -scale-x-100 -scale-y-100 opacity-[0.2] sm:right-6 sm:bottom-6 sm:h-20 sm:w-20"
        />

        <Reveal>
          <div className="relative z-10 mx-auto max-w-[540px] border-t border-[#5C0A14]/18 pt-10">
            <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#5C0A14]/30 bg-[#FAF6F0] font-serif text-xs font-semibold tracking-[0.14em] text-[#5C0A14]">
              T&amp;Q
            </div>

            <p className="font-serif text-xl sm:text-2xl italic leading-relaxed text-[#5C0A14]">
              &ldquo;{config.thankYouMessage}&rdquo;
            </p>

            <p className="mt-4 text-xs uppercase tracking-[0.22em] text-[#7C3A42] tabular-nums">
              {config.couple.groom.shortName} &amp; {config.couple.bride.shortName} ·{' '}
              {config.shortDate}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center">
              <button
                type="button"
                onClick={onReopenEnvelope}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5C0A14]/30 bg-[#FAF6F0] px-5 py-2 text-xs font-medium text-[#5C0A14] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5C0A14] hover:bg-[#FFFDF9]"
              >
                <Mail className="h-3.5 w-3.5 text-[#6B0F1A]" />
                <span>Xem Lại Phong Bì Thiệp Mời</span>
              </button>
            </div>
          </div>
        </Reveal>
      </footer>
    </>
  );
}
