import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  X,
  Wand2,
} from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import {
  AttendanceStatus,
  GuestbookWish,
  RsvpSubmission,
  weddingStorage,
} from '../services/weddingStorage';
import { BotanicalWatermarkLeft, GoldPaperclip } from './FloralOrnaments';
import { LUXURY_EASE, Reveal } from './Reveal';

interface RsvpAndGuestbookProps {
  config: WeddingConfigData;
  initialGuestName: string;
  initialGuestLimit: number | null;
  popupOpen: boolean;
  onSetPopupOpen: (open: boolean) => void;
}

const ATTENDANCE_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'attending', label: 'Sẽ tham dự' },
  { value: 'declined', label: 'Tiếc quá không tham dự' },
  { value: 'unsure', label: 'Chưa chắc chắn' },
];

const SAMPLE_WISH_TEMPLATES = [
  'Chúc hai bạn trăm năm hạnh phúc, mãi luôn yêu thương và đồng hành cùng nhau trên mọi chặng đường.',
  'Chúc mừng ngày trọng đại! Mong tổ ấm nhỏ luôn ngập tràn tiếng cười, bình an và thật nhiều kỷ niệm đẹp.',
  'Thật hân hạnh được chung vui cùng gia đình trong ngày đặc biệt này. Chúc đôi uyên ương mãi hạnh phúc viên mãn!',
  'Chúc cô dâu chú rể sớm có tin vui, gia đình luôn hòa thuận, ấm êm và trọn vẹn yêu thương.',
];

function formatWishTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    const time = d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const date = d.toLocaleDateString('vi-VN', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    return `${time} ${date}`;
  } catch {
    return '';
  }
}

export function RsvpAndGuestbook({
  config,
  initialGuestName,
  initialGuestLimit,
  popupOpen,
  onSetPopupOpen,
}: RsvpAndGuestbookProps) {
  const { displayMode, countMode, defaultLimit, customQuestions } =
    config.rsvpSettings;

  const effectiveLimit =
    initialGuestLimit ?? (countMode === 'limited' ? defaultLimit : null);

  const [savedRsvp, setSavedRsvp] = useState<RsvpSubmission | null>(() =>
    weddingStorage.getRsvp()
  );
  const [guestName, setGuestName] = useState(
    () => initialGuestName || weddingStorage.getRsvp()?.guestName || ''
  );
  const [status, setStatus] = useState<AttendanceStatus>(
    () => weddingStorage.getRsvp()?.status || 'attending'
  );
  const [guestCount, setGuestCount] = useState<number>(
    () => weddingStorage.getRsvp()?.guestCount || 1
  );
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>(
    () => weddingStorage.getRsvp()?.customAnswers || {}
  );
  const [rsvpError, setRsvpError] = useState('');

  // Guestbook state
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    weddingStorage.getWishes()
  );
  const [newlyAddedWishId, setNewlyAddedWishId] = useState<string | null>(null);
  const [wishAuthor, setWishAuthor] = useState(initialGuestName);
  const [wishText, setWishText] = useState('');
  const [templateIndex, setTemplateIndex] = useState(0);
  const [wishSentNotice, setWishSentNotice] = useState(false);
  const [wishError, setWishError] = useState('');

  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const botanicalY = useTransform(scrollYProgress, [0, 1], [-18, 24]);
  const envelopeParallaxY = useTransform(scrollYProgress, [0, 1], [8, -10]);

  useEffect(() => {
    if (initialGuestName) {
      setGuestName(initialGuestName);
      setWishAuthor(initialGuestName);
    }
  }, [initialGuestName]);

  useEffect(() => {
    if (effectiveLimit && guestCount > effectiveLimit) {
      setGuestCount(effectiveLimit);
    }
  }, [effectiveLimit, guestCount]);

  useEffect(() => {
    if (!popupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetPopupOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popupOpen, onSetPopupOpen]);

  const maxAllowedGuests = effectiveLimit ?? 10;

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setRsvpError('Vui lòng nhập tên khách mời để gia đình tiện đón tiếp.');
      return;
    }
    setRsvpError('');
    const record = weddingStorage.saveRsvp({
      guestName: guestName.trim(),
      status,
      guestCount:
        status === 'declined' ? 0 : Math.min(guestCount, maxAllowedGuests),
      customAnswers,
    });
    setSavedRsvp(record);
  };

  const handleFillSampleWish = () => {
    setWishText(SAMPLE_WISH_TEMPLATES[templateIndex % SAMPLE_WISH_TEMPLATES.length]);
    setTemplateIndex((prev) => prev + 1);
    setWishError('');
  };

  const handleWishSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!wishAuthor.trim() || !wishText.trim()) {
      setWishError('Vui lòng điền tên và lời chúc gửi đến cặp đôi.');
      return;
    }
    setWishError('');
    const updated = weddingStorage.addWish(wishAuthor, wishText);
    setWishes(updated);
    if (updated[0]) {
      setNewlyAddedWishId(updated[0].id);
    }
    setWishText('');
    setWishSentNotice(true);
    window.setTimeout(() => setWishSentNotice(false), 3000);
  };

  const renderRsvpFormBody = () => {
    if (savedRsvp) {
      const statusLabel =
        ATTENDANCE_OPTIONS.find((opt) => opt.value === savedRsvp.status)?.label ||
        'Đã xác nhận';

      return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#5C0A14]/20 bg-[#F5EFE6] p-6 sm:p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#5C0A14]" />
          <h3 className="mt-4 font-serif text-2xl font-semibold text-[#5C0A14]">
            Cảm ơn {savedRsvp.guestName} đã phản hồi
          </h3>
          <p className="mt-2 text-sm text-[#5C0A14]/85">
            Trạng thái: <strong className="text-[#5C0A14]">{statusLabel}</strong>
            {savedRsvp.status !== 'declined' && (
              <>
                {' · '}
                Số lượng:{' '}
                <strong className="text-[#5C0A14] tabular-nums">
                  {savedRsvp.guestCount} khách
                </strong>
              </>
            )}
          </p>

          <button
            type="button"
            onClick={() => setSavedRsvp(null)}
            className="mt-6 cursor-pointer rounded-full border border-[#5C0A14]/35 bg-[#FFFDF9] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#5C0A14] transition-colors hover:bg-[#5C0A14] hover:text-[#FAF6F0]"
          >
            Chỉnh Sửa Xác Nhận
          </button>
        </div>
      );
    }

    return (
      <form
        onSubmit={handleRsvpSubmit}
        className="flex flex-col justify-between gap-5 text-left"
      >
        <div className="space-y-4">
          {/* Guest Name */}
          <div>
            <label
              htmlFor="rsvp-guest-name"
              className="block text-xs font-medium uppercase tracking-[0.16em] text-[#7C3A42]"
            >
              Tên Khách Mời
            </label>
            <input
              id="rsvp-guest-name"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Ví dụ: Anh Minh / Gia đình Chị Lan"
              className="mt-2 w-full rounded-lg border border-[#5C0A14]/25 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/40 focus:border-[#5C0A14] focus:outline-none"
            />
          </div>

          {/* Attendance Status */}
          <div>
            <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#7C3A42]">
              Trạng Thái Tham Dự
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {ATTENDANCE_OPTIONS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#5C0A14] bg-[#5C0A14] text-[#FAF6F0] font-semibold'
                        : 'border-[#5C0A14]/22 bg-[#FFFDF9] text-[#5C0A14] hover:border-[#5C0A14]/60'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Guest Count */}
          {status !== 'declined' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="rsvp-guest-count"
                  className="text-xs font-medium uppercase tracking-[0.16em] text-[#7C3A42]"
                >
                  Số Người Tham Dự
                </label>
                {effectiveLimit && (
                  <span className="text-[11px] text-[#7C3A42]">
                    Tối đa {effectiveLimit} khách theo thiệp mời
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: maxAllowedGuests }, (_, idx) => idx + 1)
                    .slice(0, 6)
                    .map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGuestCount(num)}
                        className={`h-9 w-9 cursor-pointer rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                          guestCount === num
                            ? 'border-[#5C0A14] bg-[#5C0A14] text-[#FAF6F0]'
                            : 'border-[#5C0A14]/25 bg-[#FFFDF9] text-[#5C0A14] hover:border-[#5C0A14]/60'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                </div>

                {!effectiveLimit && (
                  <input
                    id="rsvp-guest-count"
                    type="number"
                    min={1}
                    max={20}
                    value={guestCount}
                    onChange={(e) => {
                      const val = Number.parseInt(e.target.value, 10);
                      setGuestCount(Number.isFinite(val) && val > 0 ? val : 1);
                    }}
                    aria-label="Nhập số lượng khách"
                    className="w-20 rounded-lg border border-[#5C0A14]/25 bg-[#FFFDF9] px-3 py-2 text-center text-xs text-[#5C0A14] tabular-nums focus:border-[#5C0A14] focus:outline-none"
                  />
                )}
              </div>
            </div>
          )}

          {/* Custom Questions */}
          {customQuestions.length > 0 && (
            <div className="space-y-3.5 pt-1">
              {customQuestions.map((q) => (
                <div key={q.id}>
                  <label
                    htmlFor={q.id}
                    className="block text-xs font-medium uppercase tracking-[0.14em] text-[#7C3A42]"
                  >
                    {q.label}
                  </label>
                  {q.type === 'select' && q.options ? (
                    <select
                      id={q.id}
                      value={customAnswers[q.id] || ''}
                      onChange={(e) =>
                        setCustomAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      className="mt-2 w-full rounded-lg border border-[#5C0A14]/25 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#5C0A14] focus:border-[#5C0A14] focus:outline-none"
                    >
                      <option value="">{q.placeholder}</option>
                      {q.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={q.id}
                      type="text"
                      value={customAnswers[q.id] || ''}
                      onChange={(e) =>
                        setCustomAnswers((prev) => ({
                          ...prev,
                          [q.id]: e.target.value,
                        }))
                      }
                      placeholder={q.placeholder}
                      className="mt-2 w-full rounded-lg border border-[#5C0A14]/25 bg-[#FFFDF9] px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/40 focus:border-[#5C0A14] focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {rsvpError && (
            <p role="alert" className="text-xs font-medium text-[#6B0F1A]">
              {rsvpError}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="mt-2 w-full cursor-pointer rounded-full bg-[#5C0A14] px-6 py-3 font-serif text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF6F0] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6B0F1A] active:scale-[0.98]"
        >
          Gửi Xác Nhận Tham Dự
        </button>
      </form>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="loi-chuc"
      className="relative overflow-hidden px-4 py-12 sm:px-8 sm:py-16"
    >
      {/* Subtle Botanical Watermark behind Guestbook Envelope with Gentle Parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: botanicalY }}
        className="pointer-events-none absolute top-0 right-0 h-[340px] w-[200px] -scale-x-100 opacity-75"
      >
        <BotanicalWatermarkLeft className="h-full w-full" />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-[540px] space-y-12">
        {/* Optional Inline RSVP Card if inline mode is selected in /edit */}
        {displayMode === 'inline' && (
          <Reveal yOffset={20}>
            <div
              id="xac-nhan-inline"
              className="rounded-xl border border-[#5C0A14]/25 bg-[#FAF6F0] p-6 sm:p-8 shadow-[0_12px_32px_rgba(92,10,20,0.06)]"
            >
              <div className="text-center">
                <h2 className="font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
                  XÁC NHẬN THAM DỰ
                </h2>
                <div className="my-4 h-px w-20 mx-auto bg-[#5C0A14]/20" />
              </div>
              {renderRsvpFormBody()}
            </div>
          </Reveal>
        )}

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
            <div className="relative z-10 mx-4 sm:mx-6 rounded-sm bg-[#FAF6F0] px-5 pt-7 pb-6 sm:px-7 sm:pt-8 sm:pb-7 shadow-[0_12px_36px_rgba(45,4,9,0.16)] border border-[#5C0A14]/12">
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
                  className="w-full rounded-lg border border-[#5C0A14]/35 bg-transparent px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/45 focus:border-[#5C0A14] focus:outline-none transition-colors"
                />

                <textarea
                  id="wish-message"
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Nhập lời chúc*"
                  aria-label="Nhập lời chúc của bạn"
                  className="w-full resize-y rounded-lg border border-[#5C0A14]/35 bg-transparent px-4 py-2.5 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/45 focus:border-[#5C0A14] focus:outline-none transition-colors"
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
                    className="cursor-pointer rounded-full bg-[#5C0A14] px-6 py-2.5 font-serif text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] shadow-[0_6px_16px_rgba(64,6,13,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6B0F1A] active:scale-[0.98] whitespace-nowrap"
                  >
                    GỬI LỜI CHÚC
                  </button>
                </div>

                {wishSentNotice && (
                  <motion.p
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-end gap-1.5 text-xs text-[#6B0F1A]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Đã gửi lời chúc của bạn</span>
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
                        {formatWishTime(wish.createdAt)}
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

      {/* RSVP Popup Modal */}
      <AnimatePresence>
        {popupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.22 }}
            onClick={() => onSetPopupOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C050A]/75 p-4 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.3, ease: LUXURY_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-8 w-full max-w-xl rounded-xl border border-[#5C0A14]/25 bg-[#FAF6F0] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#5C0A14]/15 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#7C3A42]">
                    Xác Nhận Tham Dự
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#5C0A14]">
                    {config.couple.groom.shortName} &amp; {config.couple.bride.shortName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSetPopupOpen(false)}
                  aria-label="Đóng biểu mẫu RSVP"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#5C0A14]/25 text-[#5C0A14] transition-colors hover:bg-[#5C0A14] hover:text-[#FAF6F0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5">{renderRsvpFormBody()}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
