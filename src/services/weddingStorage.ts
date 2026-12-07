import {
  DEFAULT_WEDDING_CONFIG,
  GuestInviteEntry,
  WeddingConfigData,
} from '../config/weddingConfig';

export type AttendanceStatus = 'attending' | 'declined' | 'unsure';

export interface RsvpSubmission {
  id: string;
  guestName: string;
  status: AttendanceStatus;
  guestCount: number;
  customAnswers: Record<string, string>;
  submittedAt: string;
}

export interface GuestbookWish {
  id: string;
  authorName: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEYS = {
  PUBLISHED_CONFIG: 'qt_nq_wedding_published_config_v2',
  GUEST_LIST: 'qt_nq_wedding_guest_list_v2',
  RSVP: 'qt_nq_wedding_rsvp_v2',
  RSVP_LIST: 'qt_nq_wedding_rsvp_list_v2',
  WISHES: 'qt_nq_wedding_wishes_v2',
};

const SEED_WISHES: GuestbookWish[] = [
  {
    id: 'wish-seed-1',
    authorName: 'Gia Đình Anh Minh',
    message:
      'Chúc Như Quỳnh và Quang Thịnh trăm năm hạnh phúc, luôn giữ trọn nụ cười dịu dàng như ngày hôm nay.',
    createdAt: '2026-11-20T09:15:00+07:00',
  },
  {
    id: 'wish-seed-2',
    authorName: 'Chị Lan & Bạn Bè Phan Rí Cửa',
    message:
      'Thật mong chờ ngày 01.01.2027 để cùng nâng ly chúc mừng hai em tại Tân Hải Hưng!',
    createdAt: '2026-11-22T19:40:00+07:00',
  },
  {
    id: 'wish-seed-3',
    authorName: 'Nhóm Bạn Đại Học',
    message:
      'Chúc mừng Út Nữ & Út Nam chính thức về chung một nhà. Mãi keo sơn, bình an và viên mãn nhé!',
    createdAt: '2026-11-25T14:10:00+07:00',
  },
];

const SEED_GUESTS: GuestInviteEntry[] = [
  {
    id: 'guest-seed-1',
    name: 'Anh Minh',
    salutation: 'Thân mời',
    groupNote: 'Bạn thân chú rể',
    maxGuests: 2,
    createdAt: '2026-11-20T08:00:00+07:00',
  },
  {
    id: 'guest-seed-2',
    name: 'Gia Đình Chị Lan',
    salutation: 'Trân trọng kính mời',
    groupNote: 'Họ hàng nhà gái',
    maxGuests: 4,
    createdAt: '2026-11-21T10:30:00+07:00',
  },
  {
    id: 'guest-seed-3',
    name: 'Nhóm Bạn Đại Học',
    salutation: 'Thân mời',
    groupNote: 'Bạn đại học',
    createdAt: '2026-11-22T15:00:00+07:00',
  },
];

function cloneDefaultConfig(): WeddingConfigData {
  return JSON.parse(JSON.stringify(DEFAULT_WEDDING_CONFIG)) as WeddingConfigData;
}

/**
 * Storage abstraction layer (localStorage).
 * Designed with clean async-compatible method boundaries so each resource
 * (published_config, guest_list, rsvps, guestbook_wishes) can be swapped
 * directly with Supabase table queries later.
 */
export const weddingStorage = {
  getPublishedConfig(): WeddingConfigData {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLISHED_CONFIG);
      if (!raw) return cloneDefaultConfig();
      const parsed = JSON.parse(raw) as Partial<WeddingConfigData>;
      const base = cloneDefaultConfig();
      return {
        ...base,
        ...parsed,
        couple: {
          ...base.couple,
          ...(parsed.couple || {}),
          groom: { ...base.couple.groom, ...(parsed.couple?.groom || {}) },
          bride: { ...base.couple.bride, ...(parsed.couple?.bride || {}) },
        },
        families: {
          ...base.families,
          ...(parsed.families || {}),
          groomSide: {
            ...base.families.groomSide,
            ...(parsed.families?.groomSide || {}),
          },
          brideSide: {
            ...base.families.brideSide,
            ...(parsed.families?.brideSide || {}),
          },
        },
        schedule: {
          ...base.schedule,
          ...(parsed.schedule || {}),
          ceremony: {
            ...base.schedule.ceremony,
            ...(parsed.schedule?.ceremony || {}),
          },
          reception: {
            ...base.schedule.reception,
            ...(parsed.schedule?.reception || {}),
          },
        },
        venue: {
          ...base.venue,
          ...(parsed.venue || {}),
          coordinates: {
            ...base.venue.coordinates,
            ...(parsed.venue?.coordinates || {}),
          },
        },
        rsvpSettings: {
          ...base.rsvpSettings,
          ...(parsed.rsvpSettings || {}),
        },
        music: {
          ...base.music,
          ...(parsed.music || {}),
          title:
            parsed.music?.audioUrl?.trim()
              ? parsed.music.title || base.music.title
              : base.music.title,
          audioUrl: parsed.music?.audioUrl?.trim() || base.music.audioUrl,
        },
        guestbookWebhookUrl:
          typeof parsed.guestbookWebhookUrl === 'string'
            ? parsed.guestbookWebhookUrl.trim()
            : base.guestbookWebhookUrl,
      };
    } catch {
      return cloneDefaultConfig();
    }
  },

  savePublishedConfig(config: WeddingConfigData): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PUBLISHED_CONFIG, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  },

  resetPublishedConfig(): WeddingConfigData {
    try {
      localStorage.removeItem(STORAGE_KEYS.PUBLISHED_CONFIG);
    } catch {
      // Ignore
    }
    return cloneDefaultConfig();
  },

  getGuestList(): GuestInviteEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GUEST_LIST);
      if (!raw) return SEED_GUESTS;
      const parsed = JSON.parse(raw) as GuestInviteEntry[];
      return Array.isArray(parsed) ? parsed : SEED_GUESTS;
    } catch {
      return SEED_GUESTS;
    }
  },

  saveGuestList(guests: GuestInviteEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GUEST_LIST, JSON.stringify(guests));
    } catch {
      // Ignore
    }
  },

  buildGuestInviteUrl(
    guestName: string,
    maxGuests?: number,
    salutation?: string
  ): string {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.origin);
    url.pathname = '/';
    url.hash = '';
    url.searchParams.set('guest', guestName.trim());
    if (salutation && salutation.trim()) {
      url.searchParams.set('salutation', salutation.trim());
    }
    if (maxGuests && maxGuests > 0) {
      url.searchParams.set('limit', String(maxGuests));
    }
    return url.toString();
  },

  getRsvp(): RsvpSubmission | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RSVP);
      return raw ? (JSON.parse(raw) as RsvpSubmission) : null;
    } catch {
      return null;
    }
  },

  getAllRsvps(): RsvpSubmission[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RSVP_LIST);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as RsvpSubmission[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveRsvp(payload: Omit<RsvpSubmission, 'id' | 'submittedAt'>): RsvpSubmission {
    const record: RsvpSubmission = {
      ...payload,
      id: `rsvp-${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEYS.RSVP, JSON.stringify(record));
      const existingList = this.getAllRsvps().filter(
        (item) =>
          item.guestName.toLowerCase() !== record.guestName.toLowerCase()
      );
      localStorage.setItem(
        STORAGE_KEYS.RSVP_LIST,
        JSON.stringify([record, ...existingList])
      );
    } catch {
      // Ignore
    }
    return record;
  },

  getWishes(): GuestbookWish[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.WISHES);
      if (raw === null) return SEED_WISHES;
      const parsed = JSON.parse(raw) as GuestbookWish[];
      return Array.isArray(parsed) ? parsed : SEED_WISHES;
    } catch {
      return SEED_WISHES;
    }
  },

  addWish(authorName: string, message: string): GuestbookWish[] {
    const existing = this.getWishes();
    const newWish: GuestbookWish = {
      id: `wish-${Date.now()}`,
      authorName: authorName.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newWish, ...existing];
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    return updated;
  },

  deleteWish(id: string): GuestbookWish[] {
    const existing = this.getWishes();
    const updated = existing.filter((item) => item.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    return updated;
  },

  resetSeedWishes(): GuestbookWish[] {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(SEED_WISHES));
    } catch {
      // Ignore
    }
    return SEED_WISHES;
  },

  async sendWishToWebhook(
    webhookUrl: string,
    payload: { authorName: string; message: string; createdAt: string }
  ): Promise<boolean> {
    const trimmed = webhookUrl.trim();
    if (!trimmed) return false;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(trimmed);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return false;
      }
    } catch {
      return false;
    }

    const d = new Date(payload.createdAt);
    const createdAtFormatted = `${d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })} ${d.toLocaleDateString('vi-VN')}`;

    try {
      // Use text/plain + no-cors so Google Apps Script Web App accepts cross-origin POST without OPTIONS preflight rejection
      await fetch(parsedUrl.toString(), {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          authorName: payload.authorName,
          message: payload.message,
          createdAt: payload.createdAt,
          createdAtFormatted,
        }),
      });
      return true;
    } catch {
      return false;
    }
  },
};
