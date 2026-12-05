import { useEffect, useState } from 'react';
import {
  GuestInviteEntry,
  parseGuestQueryFromUrl,
  WeddingConfigData,
} from './config/weddingConfig';
import { weddingStorage } from './services/weddingStorage';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { HeroSection } from './components/HeroSection';
import { FamilySection } from './components/FamilySection';
import { ScheduleCountdown } from './components/ScheduleCountdown';
import { VenueMapSection } from './components/VenueMapSection';
import { PhotoGallery } from './components/PhotoGallery';
import { RsvpAndGuestbook } from './components/RsvpAndGuestbook';
import { GiftBoxAndFooter } from './components/GiftBoxAndFooter';
import { MusicPlayer } from './components/MusicPlayer';
import { EditManagerWorkspace } from './components/EditManagerWorkspace';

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
  const [activeGuestLimit, setActiveGuestLimit] = useState<number | null>(
    initialQuery.guestLimit
  );

  // Published view interaction states
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [musicStartSignal, setMusicStartSignal] = useState(0);
  const [rsvpPopupOpen, setRsvpPopupOpen] = useState(false);

  // Sync URL navigation (/edit, #/edit, ?view=edit, and ?guest=...) on browser back/forward
  useEffect(() => {
    const syncFromLocation = () => {
      const parsed = parseGuestQueryFromUrl();
      setViewMode(parsed.initialMode);
      setActiveGuestName(parsed.guestName);
      setActiveGuestLimit(parsed.guestLimit);
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  const navigateToPublishedRoot = (guestName?: string, limit?: number) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.origin);
      url.pathname = '/';
      url.hash = '';
      if (guestName && guestName.trim()) {
        url.searchParams.set('guest', guestName.trim());
      }
      if (limit && limit > 0) {
        url.searchParams.set('limit', String(limit));
      }
      window.history.pushState({}, '', url.toString());
    }
    setActiveGuestName(guestName ? guestName.trim() : '');
    setActiveGuestLimit(limit ?? null);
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

  const handlePreviewGuestInvitation = (guestName: string, limit?: number) => {
    setEnvelopeOpen(false);
    navigateToPublishedRoot(guestName, limit);
  };

  const handleOpenRsvpAction = () => {
    if (publishedConfig.rsvpSettings.displayMode === 'inline') {
      const inlineTarget = document.getElementById('xac-nhan-inline');
      if (inlineTarget) {
        inlineTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }
    setRsvpPopupOpen(true);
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
    <div className="min-h-screen bg-[#FAF6F0] text-[#5C0A14]">
      {/* 1. Envelope Intro Overlay */}
      <EnvelopeIntro
        config={publishedConfig}
        guestName={activeGuestName}
        hasCustomGuest={activeGuestName.trim().length > 0}
        isOpen={envelopeOpen}
        onOpen={handleOpenEnvelope}
      />

      {/* Main Published Wedding Invitation (Centered Editorial Beige Paper Column) */}
      <div
        className={
          envelopeOpen
            ? 'opacity-100 transition-opacity duration-500'
            : 'opacity-0'
        }
      >
        <main className="wedding-paper-surface mx-auto min-h-screen max-w-[780px] shadow-[0_0_60px_rgba(92,10,20,0.06)]">
          <HeroSection
            config={publishedConfig}
            guestName={activeGuestName}
            hasCustomGuest={activeGuestName.trim().length > 0}
            isActive={envelopeOpen}
          />

          <FamilySection config={publishedConfig} />

          <PhotoGallery photos={publishedConfig.gallery} />

          <ScheduleCountdown
            config={publishedConfig}
            onOpenRsvpAction={handleOpenRsvpAction}
          />

          <VenueMapSection config={publishedConfig} />

          <RsvpAndGuestbook
            config={publishedConfig}
            initialGuestName={activeGuestName}
            initialGuestLimit={activeGuestLimit}
            popupOpen={rsvpPopupOpen}
            onSetPopupOpen={setRsvpPopupOpen}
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
        config={publishedConfig}
        externalStartSignal={musicStartSignal}
      />
    </div>
  );
}
