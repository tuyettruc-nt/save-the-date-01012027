import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WeddingConfigData } from '../config/weddingConfig';

interface TopNavProps {
  config: WeddingConfigData;
  onOpenRsvpAction: () => void;
}

const NAV_ITEMS = [
  { href: '#cap-doi', label: 'Cặp Đôi' },
  { href: '#lich-trinh', label: 'Lịch Trình' },
  { href: '#dia-diem', label: 'Địa Điểm' },
  { href: '#thu-vien', label: 'Thư Viện' },
  { href: '#loi-chuc', label: 'Lời Chúc' },
];

export function TopNav({ config, onOpenRsvpAction }: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#5C0A14]/15 bg-[#F5EFE6]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#cap-doi"
          className="font-serif text-lg sm:text-xl font-semibold tracking-wide text-[#5C0A14] whitespace-nowrap shrink-0"
        >
          {config.couple.groom.shortName} &amp; {config.couple.bride.shortName}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-xs font-medium uppercase tracking-[0.16em] text-[#5C0A14]/80"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-1 border-b border-transparent transition-colors duration-200 hover:border-[#5C0A14] hover:text-[#5C0A14] whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRsvpAction}
            className="cursor-pointer rounded-md bg-[#5C0A14] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] transition-colors duration-200 hover:bg-[#6B0F1A] whitespace-nowrap shrink-0"
          >
            Xác Nhận
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#5C0A14]/25 text-[#5C0A14] transition-colors hover:border-[#5C0A14] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-[#5C0A14]/15 bg-[#FAF6F0] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-xs font-medium uppercase tracking-[0.18em] text-[#5C0A14]/85 transition-colors hover:bg-[#F3ECE0] hover:text-[#5C0A14]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
