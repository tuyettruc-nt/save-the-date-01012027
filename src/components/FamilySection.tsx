import { useMemo, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { WeddingConfigData } from '../config/weddingConfig';
import { getVietnameseWeekday, parseDdMmYyyy } from '../utils/lunarCalendar';
import {
  InterlockingHeartsLineArt,
  LoveThreadRibbon,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { LUXURY_EASE, Reveal } from './Reveal';

interface FamilySectionProps {
  config: WeddingConfigData;
}

function formatFamilyAddressLines(address: string): string[] {
  const trimmed = address.trim();
  if (!trimmed) return [];

  // Respect explicit line breaks first
  if (trimmed.includes('\n')) {
    return trimmed
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  // Fallback for cached single-line addresses ending with "- Tỉnh ..." or ", Tỉnh ..."
  const match = trimmed.match(/^(.*?)\s*[-,]\s*(Tỉnh\s+.+)$/i);
  if (match && match[1] && match[2]) {
    return [match[1].trim(), match[2].trim()];
  }

  return [trimmed];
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

  const groomAddressLines = useMemo(
    () => formatFamilyAddressLines(groomSide.address),
    [groomSide.address]
  );
  const brideAddressLines = useMemo(
    () => formatFamilyAddressLines(brideSide.address),
    [brideSide.address]
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="family-announcement"
      className="relative overflow-x-clip px-4 py-6 sm:px-8 sm:py-10"
    >
      {/* Left Margin Interlocking Line-Art Hearts */}
      <FloatingLoveMotif
        swayAngle={2.1}
        floatY={9}
        duration={9.2}
        parallaxDistance={22}
        className="absolute top-14 -left-4 z-0 h-[230px] w-[135px] opacity-[0.19] sm:left-0 sm:h-[260px] sm:w-[155px]"
      >
        <InterlockingHeartsLineArt tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

      {/* Right Margin Flowing Love-Thread Ribbon */}
      <FloatingLoveMotif
        swayAngle={2}
        floatY={8}
        duration={8.8}
        delay={0.9}
        parallaxDistance={26}
        className="absolute bottom-14 -right-4 z-0 h-[260px] w-[130px] -scale-x-100 opacity-[0.19] sm:right-0 sm:h-[300px] sm:w-[145px]"
      >
        <LoveThreadRibbon tone="gold" className="h-full w-full" />
      </FloatingLoveMotif>

      <motion.div
        style={prefersReduced ? undefined : { y: archParallaxY }}
        className="relative z-10"
      >
        <Reveal yOffset={22}>
          {/* Tall Arched Deep Burgundy Card */}
          <div className="mx-auto max-w-[540px] overflow-hidden rounded-t-[270px] rounded-b-xl bg-[#5C0A14] px-6 pt-14 pb-12 sm:px-10 sm:pt-18 sm:pb-14 text-center text-[#FAF6F0] shadow-[0_22px_50px_rgba(64,6,13,0.18)]">
            <Reveal delay={0.04} yOffset={16}>
              <h2
                id="family-announcement"
                className="font-serif text-lg sm:text-2xl font-semibold uppercase tracking-[0.14em] text-[#FAF6F0]"
              >
                THÔNG TIN LỄ CƯỚI
              </h2>
            </Reveal>

            {/* Two-Column Family Parents: Symmetric Horizontal Slide-In (Nhà Gái first to match Như Quỳnh & Quang Thịnh) */}
            <div className="mt-7 grid grid-cols-1 items-start gap-6 sm:grid-cols-2 sm:gap-0">
              {/* Nhà Gái (slides smoothly from left toward center) */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: -34 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.78, delay: 0.08, ease: LUXURY_EASE }}
                className="sm:border-r sm:border-[#FAF6F0]/28 sm:pr-5"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#FAF6F0]/70">
                  {brideSide.heading}
                </p>
                <p className="mt-1 text-xs font-medium tracking-wide text-[#FAF6F0]/80">
                  {brideSide.honorific}
                </p>
                <div className="mt-1.5 space-y-0.5 font-serif text-base sm:text-[1.1rem] font-semibold text-[#FAF6F0]">
                  <p>{brideSide.father}</p>
                  <p>{brideSide.mother}</p>
                </div>
                <div className="mt-2 space-y-0.5 text-[11px] leading-relaxed text-[#FAF6F0]/82">
                  {brideAddressLines.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
              </motion.div>

              {/* Mobile horizontal divider */}
              <div className="mx-auto h-px w-16 bg-[#FAF6F0]/25 sm:hidden" />

              {/* Nhà Trai (slides smoothly from right toward center) */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: 34 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.78, delay: 0.14, ease: LUXURY_EASE }}
                className="sm:pl-5"
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#FAF6F0]/70">
                  {groomSide.heading}
                </p>
                <p className="mt-1 text-xs font-medium tracking-wide text-[#FAF6F0]/80">
                  {groomSide.honorific}
                </p>
                <div className="mt-1.5 space-y-0.5 font-serif text-base sm:text-[1.1rem] font-semibold text-[#FAF6F0]">
                  <p>{groomSide.father}</p>
                  <p>{groomSide.mother}</p>
                </div>
                <div className="mt-2 space-y-0.5 text-[11px] leading-relaxed text-[#FAF6F0]/82">
                  {groomAddressLines.map((line, idx) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Announcement Heading & Full Couple Names (Như Quỳnh & Quang Thịnh) */}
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
                    {config.couple.bride.fullName}
                  </h3>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#FAF6F0]/85">
                    {config.couple.bride.title}
                  </p>
                </div>

                <p className="font-serif text-xl font-semibold text-[#FAF6F0]">
                  &amp;
                </p>

                <div>
                  <h3 className="font-serif text-3xl sm:text-[2.4rem] font-normal leading-tight text-[#FAF6F0]">
                    {config.couple.groom.fullName}
                  </h3>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#FAF6F0]/85">
                    {config.couple.groom.title}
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
