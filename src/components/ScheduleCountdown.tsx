import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import {
  buildMonthGrid,
  getVietnameseWeekday,
  parseDdMmYyyy,
} from '../utils/lunarCalendar';
import { BotanicalWatermarkLeft } from './FloralOrnaments';
import { Reveal } from './Reveal';

interface ScheduleCountdownProps {
  config: WeddingConfigData;
  onOpenRsvpAction: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTimeRemaining(targetIso: string): TimeRemaining {
  const targetMs = new Date(targetIso).getTime();
  const diff = targetMs - Date.now();

  if (!Number.isFinite(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

function buildGoogleCalendarUrl(config: WeddingConfigData): string {
  const title = encodeURIComponent(
    `Lễ Thành Hôn ${config.couple.groom.shortName} & ${config.couple.bride.shortName}`
  );
  const details = encodeURIComponent(
    `Trân trọng kính mời đến dự tiệc cưới của ${config.couple.groom.fullName} & ${config.couple.bride.fullName}.\n${config.schedule.reception.detailsLine}\nGoogle Maps: ${config.venue.googleMapsUrl}`
  );
  const location = encodeURIComponent(
    `${config.venue.name}, ${config.venue.address}`
  );
  const dates = '20270101T100000Z/20270101T143000Z';
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
}

function downloadIcsFile(config: WeddingConfigData) {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//QuangThinhNhuQuynh//WeddingInvitation//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:quangthinh-nhuquynh-20270101@wedding',
    'DTSTAMP:20261127T000000Z',
    'DTSTART:20270101T100000Z',
    'DTEND:20270101T143000Z',
    `SUMMARY:Lễ Thành Hôn ${config.couple.groom.shortName} & ${config.couple.bride.shortName}`,
    `LOCATION:${config.venue.name}\\, ${config.venue.address}`,
    `DESCRIPTION:${config.schedule.reception.detailsLine} - ${config.venue.googleMapsUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Le-Thanh-Hon-01012027.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function ScheduleCountdown({
  config,
  onOpenRsvpAction,
}: ScheduleCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>(() =>
    getTimeRemaining(config.targetIsoDate)
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Gentle botanical parallax along the left margin
  const botanicalY = useTransform(scrollYProgress, [0, 1], [-22, 26]);
  const botanicalRotate = useTransform(scrollYProgress, [0, 1], [-1.2, 1.2]);

  useEffect(() => {
    setTimeLeft(getTimeRemaining(config.targetIsoDate));
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeRemaining(config.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.targetIsoDate]);

  const { reception } = config.schedule;
  const parsedDate = useMemo(
    () => parseDdMmYyyy(reception.date),
    [reception.date]
  );
  const weekdayLabel = useMemo(
    () => getVietnameseWeekday(parsedDate.day, parsedDate.month, parsedDate.year),
    [parsedDate]
  );
  const monthGrid = useMemo(
    () => buildMonthGrid(parsedDate.month, parsedDate.year),
    [parsedDate]
  );

  return (
    <section
      ref={sectionRef}
      id="lich-trinh"
      className="relative overflow-hidden px-4 py-8 sm:px-8 sm:py-12"
    >
      {/* Soft Botanical Watermark on Left Side with Subtle Scroll Parallax */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReduced
            ? undefined
            : { y: botanicalY, rotate: botanicalRotate }
        }
        className="pointer-events-none absolute top-20 -left-10 h-[360px] w-[220px] sm:-left-6 sm:h-[430px] sm:w-[260px]"
      >
        <BotanicalWatermarkLeft className="h-full w-full" />
      </motion.div>

      <Reveal yOffset={22}>
        {/* Framed Reception Card */}
        <div className="relative z-10 mx-auto max-w-[540px] rounded-xl border border-[#5C0A14]/70 bg-[#FAF6F0]/55 px-5 py-9 sm:px-10 sm:py-12 text-center shadow-[0_10px_32px_rgba(92,10,20,0.04)]">
          <Reveal delay={0.04} yOffset={16}>
            <h2 className="font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
              {reception.title}
            </h2>

            <p className="mt-4 font-serif text-sm sm:text-base uppercase tracking-[0.14em] text-[#5C0A14]/90">
              TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
            </p>
          </Reveal>

          <Reveal delay={0.1} yOffset={18}>
            <p className="mt-4 font-serif text-3xl sm:text-[2.2rem] font-normal tracking-wide text-[#5C0A14]/80 tabular-nums">
              {reception.mainTime}
            </p>

            {/* Weekday | Day | Month Lockup */}
            <div className="mt-4 flex items-center justify-center gap-4 sm:gap-5 text-[#5C0A14] tabular-nums">
              <span className="font-serif text-xs sm:text-sm uppercase tracking-[0.18em] text-[#5C0A14]/90">
                {weekdayLabel}
              </span>
              <span className="h-7 w-px bg-[#5C0A14]/55" />
              <span className="font-serif text-3xl sm:text-4xl font-normal leading-none">
                {String(parsedDate.day).padStart(2, '0')}
              </span>
              <span className="h-7 w-px bg-[#5C0A14]/55" />
              <span className="font-serif text-xs sm:text-sm uppercase tracking-[0.18em] text-[#5C0A14]/90">
                THÁNG {String(parsedDate.month).padStart(2, '0')}
              </span>
            </div>

            <p className="mt-3 font-serif text-xl sm:text-2xl font-normal tracking-wider text-[#5C0A14] tabular-nums">
              {parsedDate.year}
            </p>

            {reception.lunarDateText && (
              <p className="mt-3 font-serif text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#5C0A14]/70">
                {reception.lunarDateText}
              </p>
            )}

            {/* Welcome & Banquet Times */}
            <div className="mt-6 space-y-1 text-[#5C0A14]">
              <p className="font-serif text-[11px] uppercase tracking-[0.2em] text-[#7C3A42]">
                ĐÓN KHÁCH · KHAI TIỆC
              </p>
              <p className="font-serif text-base sm:text-lg tracking-wide text-[#5C0A14] tabular-nums">
                {reception.welcomeTime} &nbsp;|&nbsp; {reception.banquetTime}
              </p>
            </div>

            {/* Inline Live Countdown */}
            <div className="mt-6 space-y-1">
              <p className="font-serif text-sm text-[#7C3A42]">Cùng đếm ngược</p>
              <p className="font-serif text-base sm:text-lg font-medium text-[#5C0A14] tabular-nums">
                {timeLeft.isPast
                  ? 'Ngày trọng đại đã điểm'
                  : `${timeLeft.days} ngày ${timeLeft.hours} giờ ${timeLeft.minutes} phút ${timeLeft.seconds} giây`}
              </p>
            </div>
          </Reveal>

          {/* Solid Deep Burgundy Monthly Calendar Box */}
          <Reveal delay={0.16} yOffset={20}>
            <div className="mx-auto mt-7 max-w-[360px] rounded-lg bg-[#5C0A14] px-5 py-6 text-[#FAF6F0] shadow-[0_14px_32px_rgba(64,6,13,0.18)]">
              <h3 className="font-serif text-xl sm:text-2xl italic font-normal tracking-wide text-[#FAF6F0]">
                Tháng {parsedDate.month} / {parsedDate.year}
              </h3>

              {/* Weekday Headers */}
              <div className="mt-4 grid grid-cols-7 gap-1 border-b border-[#FAF6F0]/45 pb-2.5 text-center">
                {WEEKDAY_HEADERS.map((wd) => (
                  <div
                    key={wd}
                    className="font-serif text-[11px] font-medium uppercase tracking-wider text-[#FAF6F0]/90"
                  >
                    {wd}
                  </div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                {monthGrid.map((dayNum, idx) => {
                  if (dayNum === null) {
                    return <div key={`empty-${idx}`} className="h-8" />;
                  }
                  const isWeddingDay = dayNum === parsedDate.day;
                  return (
                    <div
                      key={`day-${dayNum}`}
                      className="flex h-8 items-center justify-center"
                    >
                      {isWeddingDay ? (
                        <span
                          title="Ngày Cưới Quang Thịnh & Như Quỳnh"
                          className="relative flex h-8 w-8 items-center justify-center"
                        >
                          {/* Subtle Soft Expanding Halo Ring */}
                          {!prefersReduced && (
                            <motion.span
                              aria-hidden="true"
                              animate={{
                                scale: [0.85, 1.45],
                                opacity: [0.42, 0],
                              }}
                              transition={{
                                duration: 2.6,
                                repeat: Infinity,
                                ease: 'easeOut',
                              }}
                              className="absolute inset-0 rounded-full border border-[#FAF6F0]/70"
                            />
                          )}
                          {/* Delicate Heartbeat Pulse on Wedding Day */}
                          <motion.span
                            animate={
                              prefersReduced
                                ? undefined
                                : {
                                    scale: [1, 1.12, 1.03, 1.14, 1],
                                  }
                            }
                            transition={{
                              duration: 2.6,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            className="relative flex h-7 w-7 items-center justify-center"
                          >
                            <Heart className="h-7 w-7 fill-[#FAF6F0] text-[#FAF6F0]" />
                            <span className="absolute inset-0 flex items-center justify-center pb-0.5 text-[11px] font-bold text-[#5C0A14] tabular-nums">
                              {dayNum}
                            </span>
                          </motion.span>
                        </span>
                      ) : (
                        <span className="font-serif text-xs sm:text-[13px] text-[#FAF6F0]/90 tabular-nums">
                          {dayNum}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Add to Calendar Links + RSVP Pill CTA */}
          <Reveal delay={0.22} yOffset={16}>
            <div className="mt-7 flex flex-col items-center gap-5">
              <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-serif">
                <a
                  href={buildGoogleCalendarUrl(config)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b border-[#5C0A14]/65 pb-0.5 text-[#5C0A14] transition-colors hover:border-[#5C0A14] hover:text-[#6B0F1A]"
                >
                  Thêm vào lịch
                </a>
                <span className="text-[#5C0A14]/35" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => downloadIcsFile(config)}
                  className="cursor-pointer border-b border-[#5C0A14]/45 pb-0.5 text-[#7C3A42] transition-colors hover:border-[#5C0A14] hover:text-[#5C0A14]"
                >
                  Lưu tệp (.ics)
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenRsvpAction}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#5C0A14] px-8 py-3 font-serif text-xs sm:text-sm font-medium uppercase tracking-[0.16em] text-[#FAF6F0] shadow-[0_8px_22px_rgba(64,6,13,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#6B0F1A] active:scale-[0.98] whitespace-nowrap"
              >
                XÁC NHẬN THAM DỰ
              </button>
            </div>
          </Reveal>
        </div>
      </Reveal>
    </section>
  );
}
