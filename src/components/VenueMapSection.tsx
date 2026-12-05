import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Send, Copy, Check } from 'lucide-react';
import { WeddingConfigData } from '../config/weddingConfig';
import {
  InterlockingHeartsLineArt,
  LineArtHeartCluster,
} from './FloralOrnaments';
import { FloatingLoveMotif } from './PaperAmbientLayer';
import { Reveal } from './Reveal';

interface VenueMapSectionProps {
  config: WeddingConfigData;
}

export function VenueMapSection({ config }: VenueMapSectionProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [copied, setCopied] = useState(false);

  const { lat, lng } = config.venue.coordinates;

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 16,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markerIcon = L.divIcon({
      className: 'custom-wedding-pin',
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <div style="width:36px;height:36px;border-radius:9999px;background:#5C0A14;border:2px solid #FAF6F0;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(92,10,20,0.35);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FAF6F0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <div style="width:2px;height:8px;background:#5C0A14;"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      popupAnchor: [0, -44],
    });

    const marker = L.marker([lat, lng], { icon: markerIcon }).addTo(map);
    marker
      .bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;padding:2px 4px;line-height:1.45;">
          <div style="font-family:'Cormorant Garamond',serif;font-size:16px;font-weight:600;color:#5C0A14;">${config.venue.name}</div>
          <div style="font-size:12px;color:#7C3A42;margin-top:2px;">${config.venue.address}</div>
        </div>`
      )
      .openPopup();

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [lat, lng, config.venue.name, config.venue.address]);

  const handleCopyAddress = async () => {
    const fullText = `${config.venue.name}, ${config.venue.address}`;
    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="dia-diem"
      className="relative overflow-x-clip px-4 py-10 sm:px-8 sm:py-14 text-center"
    >
      {/* Left & Right Staggered Love Line-Art Accents */}
      <FloatingLoveMotif
        swayAngle={2}
        floatY={7}
        duration={9.1}
        delay={0.3}
        parallaxDistance={18}
        className="absolute top-6 -left-4 z-0 h-[190px] w-[122px] opacity-[0.17] sm:left-0 sm:h-[215px] sm:w-[138px]"
      >
        <LineArtHeartCluster tone="burgundy" className="h-full w-full" />
      </FloatingLoveMotif>

      <FloatingLoveMotif
        swayAngle={2.2}
        floatY={9}
        duration={8.7}
        delay={1.0}
        parallaxDistance={20}
        className="absolute bottom-2 -right-4 z-0 h-[210px] w-[126px] -scale-x-100 opacity-[0.17] sm:right-1 sm:h-[235px] sm:w-[140px]"
      >
        <InterlockingHeartsLineArt tone="gold" className="h-full w-full" />
      </FloatingLoveMotif>

      <div className="relative z-10 mx-auto max-w-[540px]">
        <Reveal yOffset={18}>
          <h2 className="font-serif text-lg sm:text-xl font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
            TIỆC CƯỚI SẼ TỔ CHỨC TẠI
          </h2>

          <p className="mt-3 font-serif text-sm sm:text-base text-[#5C0A14]/90">
            {config.venue.name}, {config.venue.address}
          </p>
        </Reveal>

        <Reveal delay={0.1} yOffset={22}>
          {/* Clean Centered Map Card matching Screenshots 6 & 7 */}
          <div className="wedding-leaflet-container mt-6 h-[320px] sm:h-[360px] w-full overflow-hidden rounded-xl border border-[#5C0A14]/18 bg-[#EDE4D5] shadow-[0_12px_32px_rgba(92,10,20,0.08)]">
            <div ref={mapContainerRef} className="h-full w-full" />
          </div>

          {/* Centered "Chỉ đường" & Copy Link matching Screenshot 7 */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm font-serif">
            <a
              href={config.venue.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-[#5C0A14] transition-colors hover:text-[#6B0F1A]"
            >
              <Send className="h-4 w-4" />
              <span>Chỉ đường</span>
            </a>

            <span className="text-[#5C0A14]/30" aria-hidden="true">
              ·
            </span>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[#7C3A42] transition-colors hover:text-[#5C0A14]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#5C0A14]" />
                  <span>Đã sao chép địa chỉ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Sao chép địa chỉ</span>
                </>
              )}
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
