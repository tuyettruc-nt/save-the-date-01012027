import {
  DEFAULT_WEDDING_CONFIG,
  GuestInviteEntry,
  resolveGuestbookWebhookUrl,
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

export interface WebhookPayload {
  authorName: string;
  message: string;
  createdAt: string;
  guestInviteName?: string;
  sourceUrl?: string;
}

export interface WebhookSendResult {
  ok: boolean;
  statusCode?: number;
  responseText?: string;
  errorMessage?: string;
  testedAt: string;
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
          heroPhotoUrl: base.couple.heroPhotoUrl,
          heroPhotoAlt: base.couple.heroPhotoAlt,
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
        gallery: base.gallery,
        rsvpSettings: {
          ...base.rsvpSettings,
          ...(parsed.rsvpSettings || {}),
        },
        music: (() => {
          const savedUrl = parsed.music?.audioUrl?.trim() || '';
          const legacyDefaultUrl = '/assets/aistudio/Chi__Ca__n_Co__Nhau_e2d08747.mp3';
          if (!savedUrl || savedUrl === legacyDefaultUrl) {
            return { ...base.music };
          }
          return {
            ...base.music,
            ...(parsed.music || {}),
            title: parsed.music?.title || base.music.title,
            audioUrl: savedUrl,
          };
        })(),
        guestbookWebhookUrl: resolveGuestbookWebhookUrl(
          typeof parsed.guestbookWebhookUrl === 'string'
            ? parsed.guestbookWebhookUrl
            : undefined
        ),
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
    payload: WebhookPayload
  ): Promise<WebhookSendResult> {
    const testedAt = new Date().toISOString();
    const trimmed = webhookUrl.trim();
    if (!trimmed) {
      return {
        ok: false,
        errorMessage: 'Chưa có Webhook URL.',
        testedAt,
      };
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(trimmed);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return {
          ok: false,
          errorMessage: 'URL phải bắt đầu bằng https:// hoặc http://.',
          testedAt,
        };
      }
    } catch {
      return {
        ok: false,
        errorMessage: 'Định dạng URL Webhook không hợp lệ.',
        testedAt,
      };
    }

    if (
      parsedUrl.hostname.includes('docs.google.com') &&
      parsedUrl.pathname.includes('/spreadsheets/')
    ) {
      return {
        ok: false,
        errorMessage:
          'Đây là link Google Sheets, không phải Google Apps Script Web App URL (dạng https://script.google.com/macros/s/.../exec).',
        testedAt,
      };
    }

    if (
      parsedUrl.hostname.includes('script.google.com') &&
      parsedUrl.pathname.endsWith('/dev')
    ) {
      return {
        ok: false,
        errorMessage:
          'Link kết thúc bằng /dev chỉ chạy cho chủ sở hữu khi đã đăng nhập. Hãy dùng URL Deploy Web App kết thúc bằng /exec.',
        testedAt,
      };
    }

    const d = new Date(payload.createdAt);
    const createdAtFormatted = `${d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })} ${d.toLocaleDateString('vi-VN')}`;

    const requestBody = JSON.stringify({
      authorName: payload.authorName,
      message: payload.message,
      createdAt: payload.createdAt,
      createdAtFormatted,
      guestInviteName: payload.guestInviteName || '',
      sourceUrl: payload.sourceUrl || '',
    });

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      // Use text/plain;charset=utf-8 (CORS-safelisted, avoids OPTIONS preflight) with mode: 'cors' + redirect: 'follow'
      // so Google Apps Script Web App returns real HTTP status & JSON response instead of opaque no-cors masking errors.
      const response = await fetch(parsedUrl.toString(), {
        method: 'POST',
        mode: 'cors',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: requestBody,
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      const rawText = await response.text();

      if (!response.ok) {
        const errorDetail =
          response.status === 404
            ? 'Google Apps Script trả về HTTP 404 (Không tìm thấy URL triển khai Web App này hoặc đã bị xóa/thu hồi). Hãy mở Apps Script -> Deploy -> Manage deployments, sao chép lại URL /exec đang hoạt động và cập nhật trong /edit.'
            : `Máy chủ trả về mã lỗi HTTP ${response.status}. Kiểm tra lại quyền truy cập Web App (Anyone) và hàm doPost(e).`;
        return {
          ok: false,
          statusCode: response.status,
          responseText: rawText.slice(0, 240),
          errorMessage: errorDetail,
          testedAt,
        };
      }

      const trimmedBody = rawText.trim();
      if (
        trimmedBody.startsWith('<!DOCTYPE') ||
        trimmedBody.startsWith('<html') ||
        trimmedBody.includes('accounts.google.com')
      ) {
        return {
          ok: false,
          statusCode: response.status,
          errorMessage:
            'Google Apps Script đang yêu cầu đăng nhập Google (trả về trang HTML). Hãy triển khai lại Web App với "Who has access: Anyone (Bất kỳ ai)".',
          testedAt,
        };
      }

      try {
        const json = JSON.parse(trimmedBody) as {
          status?: string;
          message?: string;
          error?: string;
        };
        if (json.status === 'error' || json.error) {
          return {
            ok: false,
            statusCode: response.status,
            responseText: trimmedBody,
            errorMessage: `Lỗi trong code Apps Script: ${json.message || json.error}`,
            testedAt,
          };
        }
      } catch {
        // Non-JSON plain-text 200 OK response from custom Apps Script is still valid if not HTML error
      }

      return {
        ok: true,
        statusCode: response.status,
        responseText: trimmedBody || '{"status":"ok"}',
        testedAt,
      };
    } catch (err) {
      window.clearTimeout(timeoutId);
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          ok: false,
          errorMessage:
            'Quá thời gian chờ (12 giây) khi kết nối tới Google Apps Script.',
          testedAt,
        };
      }
      return {
        ok: false,
        errorMessage:
          'Không thể kết nối hoặc bị trình duyệt chặn CORS. Hãy kiểm tra: (1) URL kết thúc bằng /exec, (2) Quyền triển khai là "Anyone / Bất kỳ ai", (3) Đã cấp quyền truy cập Google Sheet cho Apps Script.',
        testedAt,
      };
    }
  },
};
