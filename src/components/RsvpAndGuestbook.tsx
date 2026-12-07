import { FormEvent, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Wand2 } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  formatWishDisplayTime,
  GuestbookWish,
  weddingStorage,
} from '../services/weddingStorage';
import { parseGuestQueryFromUrl } from '../config/weddingConfig';
import {
  GoldPaperclip,
  InterlockingHeartsLineArt,
  LineArtHeartCluster,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { LUXURY_EASE, Reveal } from './Reveal';

interface RsvpAndGuestbookProps {
  initialGuestName: string;
  webhookUrl?: string;
}

const SAMPLE_WISH_TEMPLATES = [
  'Chúc hai bạn trăm năm hạnh phúc, mãi luôn yêu thương và đồng hành cùng nhau trên mọi chặng đường.',
  'Chúc mừng ngày trọng đại! Mong tổ ấm nhỏ luôn ngập tràn tiếng cười, bình an và thật nhiều kỷ niệm đẹp.',
  'Thật hân hạnh được chung vui cùng gia đình trong ngày đặc biệt này. Chúc đôi uyên ương mãi hạnh phúc viên mãn!',
  'Chúc cô dâu chú rể sớm có tin vui, gia đình luôn hòa thuận, ấm êm và trọn vẹn yêu thương.',
];

function formatWishTime(wish: GuestbookWish): string {
  return formatWishDisplayTime(wish);
}

export function RsvpAndGuestbook({
  initialGuestName,
  webhookUrl,
}: RsvpAndGuestbookProps) {
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    weddingStorage.getWishes()
  );
  const [newlyAddedWishId, setNewlyAddedWishId] = useState<string | null>(null);
  const [wishAuthor, setWishAuthor] = useState(initialGuestName);
  const [wishText, setWishText] = useState('');
  const [templateIndex, setTemplateIndex] = useState(0);
  const [isSubmittingWish, setIsSubmittingWish] = useState(false);
  const [wishSentNotice, setWishSentNotice] = useState<{
    tone: 'success' | 'warning' | 'local';
    text: string;
  } | null>(null);
  const [wishError, setWishError] = useState('');

  const sectionRef = useRef<HTMLElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const rightHeartsY = useTransform(scrollYProgress, [0, 1], [-18, 22]);
  const envelopeParallaxY = useTransform(scrollYProgress, [0, 1], [8, -10]);

  useEffect(() => {
    if (initialGuestName) {
      setWishAuthor(initialGuestName);
    }
  }, [initialGuestName]);

  useEffect(() => {
    const syncWishesFromLocal = () => setWishes(weddingStorage.getWishes());
    window.addEventListener('storage', syncWishesFromLocal);
    return () => {
      window.removeEventListener('storage', syncWishesFromLocal);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  // Load public guestbook wishes from Google Sheets on mount / Webhook URL change
  useEffect(() => {
    let isCancelled = false;
    const activeUrl = weddingStorage.getActiveWebhookUrl(webhookUrl);
    if (!activeUrl) return;

    void weddingStorage.fetchWishesFromWebhook(activeUrl).then((res) => {
      if (!isCancelled && res.ok) {
        setWishes(res.wishes);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [webhookUrl]);

  const handleFillSampleWish = () => {
    setWishText(
      SAMPLE_WISH_TEMPLATES[templateIndex % SAMPLE_WISH_TEMPLATES.length]
    );
    setTemplateIndex((prev) => prev + 1);
    setWishError('');
  };

  const handleWishSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingWish) return;

    const cleanAuthor = wishAuthor.trim();
    const cleanMessage = wishText.trim();
    if (!cleanAuthor || !cleanMessage) {
      setWishError('Vui lòng điền tên và lời chúc gửi đến cặp đôi.');
      return;
    }

    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }

    setWishError('');
    setWishSentNotice(null);
    setIsSubmittingWish(true);

    const currentUrl =
      typeof window !== 'undefined' ? window.location.href : '';
    const urlGuest = parseGuestQueryFromUrl().guestName.trim();
    const resolvedGuestName = urlGuest || initialGuestName.trim();
    const inviteName = resolvedGuestName
      ? currentUrl
        ? `${resolvedGuestName} (${currentUrl})`
        : resolvedGuestName
      : currentUrl
        ? `Khách từ trang thiệp chính (${currentUrl})`
        : 'Khách từ trang thiệp chính';

    const updated = weddingStorage.addWish(
      cleanAuthor,
      cleanMessage,
      inviteName
    );
    setWishes(updated);
    const savedWish = updated[0];
    if (savedWish) {
      setNewlyAddedWishId(savedWish.id);
    }

    const activeWebhookUrl = weddingStorage.getActiveWebhookUrl(webhookUrl);

    try {
      if (activeWebhookUrl) {
        const result = await weddingStorage.submitGuestbookWishToSheet(
          {
            authorName: savedWish?.authorName || cleanAuthor,
            message: savedWish?.message || cleanMessage,
            createdAt: savedWish?.createdAt || new Date().toISOString(),
            guestInviteName: inviteName,
            sourceUrl: currentUrl,
          },
          activeWebhookUrl
        );

        if (result.ok) {
          setWishText('');
          setWishSentNotice({
            tone: 'success',
            text: 'Cảm ơn bạn đã gửi lời chúc phúc!',
          });

          // Brief wait for Google Sheets to commit the appended row, then sync without duplicating
          window.setTimeout(() => {
            void weddingStorage
              .fetchWishesFromWebhook(activeWebhookUrl, savedWish || null)
              .then((syncRes) => {
                if (syncRes.ok) {
                  setWishes(syncRes.wishes);
                }
              });
          }, 500);
        } else {
          setWishSentNotice({
            tone: 'warning',
            text: `Lời chúc đã hiển thị trên trang nhưng chưa gửi được lên Google Sheets: ${
              result.errorMessage || 'Lỗi kết nối.'
            }`,
          });
        }
      } else {
        setWishText('');
        setWishSentNotice({
          tone: 'local',
          text: 'Đã lưu lời chúc trên thiết bị này (chưa cấu hình Webhook Google Sheets).',
        });
      }
    } finally {
      setIsSubmittingWish(false);
    }

    noticeTimerRef.current = window.setTimeout(() => {
      setWishSentNotice(null);
      noticeTimerRef.current = null;
    }, 6500);
  };

  return (
    <section
      ref={sectionRef}
      id="loi-chuc"
      className="relative overflow-hidden px-4 py-12 sm:px-8 sm:py-16"
    >
      {/* Floating Interlocking Hearts behind Guestbook (kept well clear of card edges) */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: rightHeartsY }}
        className="pointer-events-none absolute top-4 -right-10 z-0 hidden h-[195px] w-[100px] opacity-[0.13] sm:block sm:-right-7 sm:h-[220px] sm:w-[108px] md:-right-3"
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { y: [0, -8, 0], rotate: [-2, 2, -2] }
          }
          transition={{ duration: 9.4, repeat: Infinity, ease: 'easeInOut' }}
          className="h-full w-full"
        >
          <InterlockingHeartsLineArt tone="gold" className="h-full w-full" />
        </motion.div>
      </motion.div>

      {/* Staggered Left-Margin Line-Art Heart Cluster beside Wishes Feed */}
      <FloatingLoveMotif
        swayAngle={2}
        floatY={8}
        duration={8.8}
        delay={0.8}
        parallaxDistance={20}
        className="absolute bottom-8 -left-10 z-0 hidden h-[175px] w-[94px] opacity-[0.13] sm:block sm:-left-7 sm:h-[200px] sm:w-[102px] md:-left-3"
      >
        <LineArtHeartCluster tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

      <div className="relative z-10 mx-auto max-w-[540px] space-y-12">
        {/* SỔ LƯU BÚT: Tilted Envelope + Paper Card with Gold Paperclip */}
        <Reveal yOffset={22}>
          <div className="relative mx-auto mt-4 mb-10 max-w-[460px] pt-8 pb-6">
            {/* Tilted Open Burgundy Envelope Backdrop with Gentle Parallax */}
            <motion.div
              aria-hidden="true"
              style={prefersReduced ? undefined : { y: envelopeParallaxY }}
              className="pointer-events-none absolute inset-x-3 top-2 bottom-0 -rotate-[4deg]"
            >
              <svg
                viewBox="0 0 420 72"
                preserveAspectRatio="none"
                className="block h-14 w-full -mb-[1px]"
              >
                <polygon points="0,72 210,0 420,72" fill="#630E18" />
              </svg>
              <div className="h-[calc(100%-3.5rem)] w-full rounded-b-[4px] bg-[#5C0A14] shadow-[0_18px_42px_rgba(45,4,9,0.22)]" />
            </motion.div>

            {/* Upright Cream Card Clipped with Metallic Gold Paperclip */}
            <div className="relative z-10 mx-4 sm:mx-6 rounded-sm border border-[#5C0A14]/12 bg-[#FAF6F0] px-5 pt-7 pb-6 sm:px-7 sm:pt-8 sm:pb-7 shadow-[0_12px_36px_rgba(45,4,9,0.16)]">
              <GoldPaperclip className="pointer-events-none absolute -top-5 right-6 sm:right-8 h-12 w-7 drop-shadow-[0_3px_6px_rgba(0,0,0,0.18)]" />

              <h2 className="text-center font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
                SỔ LƯU BÚT
              </h2>

              <form onSubmit={handleWishSubmit} className="mt-5 space-y-3.5">
                <input
                  id="wish-author"
                  type="text"
                  value={wishAuthor}
                  onChange={(e) => setWishAuthor(e.target.value)}
                  placeholder="Nhập tên*"
                  aria-label="Nhập tên của bạn"
                  className="w-full rounded-lg border border-[#5C0A14]/35 bg-transparent px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/45 transition-colors focus:border-[#5C0A14] focus:outline-none"
                />

                <textarea
                  id="wish-message"
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Nhập lời chúc*"
                  aria-label="Nhập lời chúc của bạn"
                  className="w-full resize-y rounded-lg border border-[#5C0A14]/35 bg-transparent px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/45 transition-colors focus:border-[#5C0A14] focus:outline-none"
                />

                {wishError && (
                  <p role="alert" className="text-xs font-medium text-[#6B0F1A]">
                    {wishError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleFillSampleWish}
                    title="Gợi ý lời chúc mẫu"
                    aria-label="Gợi ý lời chúc mẫu"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#5C0A14]/20 bg-[#EFE7DB] text-[#5C0A14] transition-all hover:border-[#5C0A14]/50 hover:bg-[#E7DAC7] active:scale-95"
                  >
                    <Wand2 className="h-4 w-4" />
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmittingWish}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#5C0A14] px-6 py-2.5 font-serif text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] shadow-[0_6px_16px_rgba(64,6,13,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6B0F1A] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-65 whitespace-nowrap"
                  >
                    {isSubmittingWish && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>
                      {isSubmittingWish ? 'ĐANG GỬI...' : 'GỬI LỜI CHÚC'}
                    </span>
                  </button>
                </div>

                {wishSentNotice && (
                  <motion.p
                    role="status"
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-start gap-1.5 rounded-md border px-3 py-2 text-xs leading-relaxed ${
                      wishSentNotice.tone === 'warning'
                        ? 'border-[#8B1A2B]/35 bg-[#FFF4F4] text-[#6B0F1A]'
                        : 'border-[#5C0A14]/20 bg-[#FFFDF9] text-[#5C0A14]'
                    }`}
                  >
                    {wishSentNotice.tone === 'warning' ? (
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{wishSentNotice.text}</span>
                  </motion.p>
                )}
              </form>
            </div>
          </div>

          {/* Wishes Feed: Smooth Card Entrance & New-Wish Insertion */}
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {wishes.map((wish, idx) => {
                const isNew = wish.id === newlyAddedWishId;
                return (
                  <motion.article
                    key={wish.id}
                    layout={!prefersReduced}
                    initial={
                      prefersReduced
                        ? false
                        : isNew
                          ? { opacity: 0, y: -16, scale: 0.97 }
                          : { opacity: 0, y: 18 }
                    }
                    whileInView={
                      prefersReduced || isNew ? undefined : { opacity: 1, y: 0 }
                    }
                    animate={
                      prefersReduced || isNew
                        ? { opacity: 1, y: 0, scale: 1 }
                        : undefined
                    }
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: prefersReduced ? 0.01 : isNew ? 0.52 : 0.62,
                      delay: isNew ? 0 : Math.min(idx * 0.05, 0.2),
                      ease: LUXURY_EASE,
                    }}
                    className={`rounded-lg border px-5 py-4 transition-colors ${
                      isNew
                        ? 'border-[#5C0A14]/45 bg-[#FFFDF9] shadow-[0_8px_22px_rgba(92,10,20,0.08)]'
                        : 'border-[#5C0A14]/22 bg-[#FAF6F0]/80 hover:border-[#5C0A14]/40'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-base font-semibold text-[#5C0A14]">
                        {wish.authorName}
                      </h3>
                      <time className="text-[11px] font-serif text-[#5C0A14]/60 tabular-nums shrink-0">
                        {formatWishTime(wish)}
                      </time>
                    </div>
                    <p className="mt-1.5 font-serif text-sm leading-relaxed text-[#5C0A14]/85">
                      {wish.message}
                    </p>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
