import { useMemo, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import { getVietnameseWeekday, parseDdMmYyyy } from '../utils/lunarCalendar';
import { Reveal } from './Reveal';

interface FamilySectionProps {
  config: WeddingConfigData;
}

export function FamilySection({ config }: FamilySectionProps) {
  const { announcementTitle, announcementSubtitle, groomSide, brideSide } =
    config.families;
  const { ceremony, reception } = config.schedule;

  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Gentle vertical float on the red arch container as user scrolls
  const archParallaxY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  const parsedDate = useMemo(
    () => parseDdMmYyyy(ceremony.date || reception.date),
    [ceremony.date, reception.date]
  );
  const weekdayLabel = useMemo(
    () => getVietnameseWeekday(parsedDate.day, parsedDate.month, parsedDate.year),
    [parsedDate]
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="family-announcement"
      className="px-4 py-6 sm:px-8 sm:py-10"
    >
      <motion.div style={prefersReduced ? undefined : { y: archParallaxY }}>
        <Reveal yOffset={22}>
          {/* Tall Arched Deep Burgundy Card */}
          <div className="mx-auto max-w-[540px] rounded-t-[270px] rounded-b-xl bg-[#5C0A14] px-6 pt-14 pb-12 sm:px-10 sm:pt-18 sm:pb-14 text-center text-[#FAF6F0] shadow-[0_22px_50px_rgba(64,6,13,0.18)]">
            <Reveal delay={0.04} yOffset={16}>
              <h2
                id="family-announcement"
                className="font-serif text-lg sm:text-2xl font-semibold uppercase tracking-[0.14em] text-[#FAF6F0]"
              >
                THÔNG TIN LỄ CƯỚI
              </h2>
            </Reveal>

            {/* Two-Column Family Parents */}
            <Reveal delay={0.1} yOffset={18}>
              <div className="mt-7 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 sm:gap-0">
                {/* Nhà Trai */}
                <div className="sm:border-r sm:border-[#FAF6F0]/28 sm:pr-5">
                  <p className="text-xs font-medium tracking-wide text-[#FAF6F0]/80">
                    {groomSide.honorific}
                  </p>
                  <div className="mt-1.5 space-y-0.5 font-serif text-base sm:text-[1.1rem] font-semibold text-[#FAF6F0]">
                    <p>{groomSide.father}</p>
                    <p>{groomSide.mother}</p>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#FAF6F0]/80">
                    {groomSide.address}
                  </p>
                </div>

                {/* Mobile horizontal divider */}
                <div className="mx-auto h-px w-16 bg-[#FAF6F0]/25 sm:hidden" />

                {/* Nhà Gái */}
                <div className="sm:pl-5">
                  <p className="text-xs font-medium tracking-wide text-[#FAF6F0]/80">
                    {brideSide.honorific}
                  </p>
                  <div className="mt-1.5 space-y-0.5 font-serif text-base sm:text-[1.1rem] font-semibold text-[#FAF6F0]">
                    <p>{brideSide.father}</p>
                    <p>{brideSide.mother}</p>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#FAF6F0]/80">
                    {brideSide.address}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Announcement Heading & Full Couple Names */}
            <Reveal delay={0.16} yOffset={18}>
              <div className="mt-9 space-y-1">
                <p className="font-serif text-sm sm:text-base uppercase tracking-[0.16em] text-[#FAF6F0]/90">
                  {announcementTitle}
                </p>
                <p className="font-serif text-base sm:text-lg uppercase tracking-[0.12em] text-[#FAF6F0]">
                  {announcementSubtitle}
                </p>
              </div>

              <div className="mt-8 space-y-2.5">
                <div>
                  <h3 className="font-serif text-3xl sm:text-[2.4rem] font-normal leading-tight text-[#FAF6F0]">
                    {config.couple.groom.fullName}
                  </h3>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#FAF6F0]/85">
                    {config.couple.groom.title}
                  </p>
                </div>

                <p className="font-serif text-xl font-semibold text-[#FAF6F0]">
                  &amp;
                </p>

                <div>
                  <h3 className="font-serif text-3xl sm:text-[2.4rem] font-normal leading-tight text-[#FAF6F0]">
                    {config.couple.bride.fullName}
                  </h3>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#FAF6F0]/85">
                    {config.couple.bride.title}
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Ceremony Time & Date at Bottom of Arch */}
            <Reveal delay={0.22} yOffset={16}>
              <div className="mt-10 space-y-3">
                <div className="space-y-1 font-serif text-sm sm:text-base uppercase tracking-[0.14em] text-[#FAF6F0]/90">
                  <p>{ceremony.title}</p>
                  <p className="pt-1 text-xs sm:text-sm text-[#FAF6F0]/85">
                    VÀO LÚC
                  </p>
                </div>

                <p className="font-serif text-3xl sm:text-[2.1rem] font-normal tracking-wide text-[#FAF6F0] tabular-nums">
                  {ceremony.time}
                </p>

                <div className="flex items-center justify-center gap-4 sm:gap-5 pt-1 text-[#FAF6F0] tabular-nums">
                  <span className="font-serif text-xs sm:text-sm uppercase tracking-[0.18em] text-[#FAF6F0]/90">
                    {weekdayLabel}
                  </span>
                  <span className="h-7 w-px bg-[#FAF6F0]/45" />
                  <span className="font-serif text-3xl sm:text-4xl font-normal leading-none">
                    {String(parsedDate.day).padStart(2, '0')}
                  </span>
                  <span className="h-7 w-px bg-[#FAF6F0]/45" />
                  <span className="font-serif text-xs sm:text-sm uppercase tracking-[0.18em] text-[#FAF6F0]/90">
                    THÁNG {String(parsedDate.month).padStart(2, '0')}
                  </span>
                </div>

                <p className="font-serif text-xl sm:text-2xl font-normal tracking-wider text-[#FAF6F0] tabular-nums">
                  {parsedDate.year}
                </p>

                {reception.lunarDateText && (
                  <p className="pt-1 font-serif text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#FAF6F0]/85">
                    {reception.lunarDateText}
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </Reveal>
      </motion.div>
    </section>
  );
}
