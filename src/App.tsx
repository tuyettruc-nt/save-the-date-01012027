import { useEffect, useRef, useState } from 'react';
import {
  GuestInviteEntry,
  parseGuestQueryFromUrl,
  WeddingConfigData,
} from './config/weddingConfig';
import { WEDDING_IMAGES } from './config/weddingImages';
import { weddingStorage } from './services/weddingStorage';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { HeroSection } from './components/HeroSection';
import { FamilySection } from './components/FamilySection';
import { ScheduleCountdown } from './components/ScheduleCountdown';
import { VenueMapSection } from './components/VenueMapSection';
import { PhotoGallery } from './components/PhotoGallery';
import { RsvpAndGuestbook } from './components/RsvpAndGuestbook';
import { GiftBoxAndFooter } from './components/GiftBoxAndFooter';
import { MusicPlayer, MusicPlayerHandle } from './components/MusicPlayer';
import { EditManagerWorkspace } from './components/EditManagerWorkspace';
import {
  OuterBackdropLineArt,
  PaperAmbientLayer,
} from './components/PaperAmbientLayer';

export default function App() {
  const initialQuery = parseGuestQueryFromUrl();

  const [viewMode, setViewMode] = useState<'published' | 'edit'>(
    initialQuery.initialMode
  );
  const [publishedConfig, setPublishedConfig] = useState<WeddingConfigData>(() =>
    weddingStorage.getPublishedConfig()
  );
  const [guestList, setGuestList] = useState<GuestInviteEntry[]>(() =>
    weddingStorage.getGuestList()
  );

  // Active guest personalization state
  const [activeGuestName, setActiveGuestName] = useState(initialQuery.guestName);
  const [activeGuestSalutation, setActiveGuestSalutation] = useState(
    initialQuery.guestSalutation
  );

  // Published view interaction states
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [musicStartSignal, setMusicStartSignal] = useState(0);
  const musicPlayerRef = useRef<MusicPlayerHandle | null>(null);

  // Sync URL navigation (/edit, #/edit, ?view=edit, and ?guest=...) on browser back/forward
  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseGuestQueryFromUrl();
      setViewMode(parsed.initialMode);
      setActiveGuestName(parsed.guestName);
      setActiveGuestSalutation(parsed.guestSalutation);
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Sync published configuration and guest list across browser tabs (e.g. /edit -> /)
  useEffect(() => {
    const syncFromStorage = () => {
      setPublishedConfig(weddingStorage.getPublishedConfig());
      setGuestList(weddingStorage.getGuestList());
    };

    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  const navigateToPublishedRoot = (
    guestName?: string,
    limit?: number,
    salutation?: string
  ) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.origin);
      url.pathname = '/';
      url.hash = '';
      if (guestName && guestName.trim()) {
        url.searchParams.set('guest', guestName.trim());
      }
      if (salutation && salutation.trim()) {
        url.searchParams.set('salutation', salutation.trim());
      }
      if (limit && limit > 0) {
        url.searchParams.set('limit', String(limit));
      }
      window.history.pushState({}, '', url.toString());
    }
    setActiveGuestName(guestName ? guestName.trim() : '');
    setActiveGuestSalutation(salutation ? salutation.trim() : '');
    setViewMode('published');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEnvelope = () => {
    setEnvelopeOpen(true);
    setMusicStartSignal((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishConfig = (nextConfig: WeddingConfigData) => {
    setPublishedConfig(nextConfig);
    weddingStorage.savePublishedConfig(nextConfig);
  };

  const handleResetDefaultConfig = () => {
    const defaults = weddingStorage.resetPublishedConfig();
    setPublishedConfig(defaults);
    return defaults;
  };

  const handleUpdateGuestList = (nextGuests: GuestInviteEntry[]) => {
    setGuestList(nextGuests);
    weddingStorage.saveGuestList(nextGuests);
  };

  const handlePreviewGuestInvitation = (
    guestName: string,
    limit?: number,
    salutation?: string
  ) => {
    setEnvelopeOpen(false);
    navigateToPublishedRoot(guestName, limit, salutation);
  };

  if (viewMode === 'edit') {
    return (
      <EditManagerWorkspace
        publishedConfig={publishedConfig}
        guestList={guestList}
        onPublishConfig={handlePublishConfig}
        onResetDefaultConfig={handleResetDefaultConfig}
        onUpdateGuestList={handleUpdateGuestList}
        onPreviewGuestInvitation={handlePreviewGuestInvitation}
        onExitToPublished={() => navigateToPublishedRoot()}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#FAF6F0] text-[#5C0A14]">
      {/* Subtle Desktop Outer-Margin Botanical Line-Art */}
      <OuterBackdropLineArt />

      {/* 1. Envelope Intro Overlay */}
      <EnvelopeIntro
        config={publishedConfig}
        guestName={activeGuestName}
        guestSalutation={activeGuestSalutation}
        hasCustomGuest={activeGuestName.trim().length > 0}
        isOpen={envelopeOpen}
        onOpenStart={() => musicPlayerRef.current?.playImmediate()}
        onOpen={handleOpenEnvelope}
      />

      {/* Main Published Wedding Invitation (Centered Editorial Beige Paper Column) */}
      <div
        className={
          envelopeOpen
            ? 'relative z-10 opacity-100 transition-opacity duration-500'
            : 'relative z-10 opacity-0'
        }
      >
        <main className="wedding-paper-surface relative mx-auto min-h-screen max-w-[780px] overflow-x-clip">
          {/* Fine-art cotton paper grain & sparse drifting golden dust/petals */}
          <PaperAmbientLayer />

          <HeroSection
            config={publishedConfig}
            guestName={activeGuestName}
            guestSalutation={activeGuestSalutation}
            hasCustomGuest={activeGuestName.trim().length > 0}
            isActive={envelopeOpen}
          />

          <FamilySection config={publishedConfig} />

          <PhotoGallery photos={WEDDING_IMAGES.gallery} />

          <ScheduleCountdown config={publishedConfig} />

          <VenueMapSection config={publishedConfig} />

          <RsvpAndGuestbook
            initialGuestName={activeGuestName}
            webhookUrl={publishedConfig.guestbookWebhookUrl}
          />

          <GiftBoxAndFooter
            config={publishedConfig}
            onReopenEnvelope={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setEnvelopeOpen(false);
            }}
          />
        </main>
      </div>

      {/* Floating Background Music Player */}
      <MusicPlayer
        ref={musicPlayerRef}
        config={publishedConfig}
        externalStartSignal={musicStartSignal}
      />
    </div>
  );
}
