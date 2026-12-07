import {
  DEFAULT_WEDDING_CONFIG,
  GuestInviteEntry,
  isLegacyBrokenWebhookUrl,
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
  createdAtFormatted?: string;
  guestInviteName?: string;
  stt?: number;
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
  PENDING_WISHES: 'qt_nq_wedding_pending_wishes_v2',
  WEBHOOK_URL: 'qt_nq_wedding_webhook_url_v2',
};

function getWishSignature(authorName: string, message: string): string {
  const normAuthor = authorName.trim().toLowerCase().replace(/\s+/g, ' ');
  const normMsg = message.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${normAuthor}::${normMsg}`;
}

export function formatWishDisplayTime(
  wish: Pick<GuestbookWish, 'createdAt' | 'createdAtFormatted'>
): string {
  const formatted = (wish.createdAtFormatted || '').trim();
  const raw = (wish.createdAt || '').trim();

  if (formatted && Number.isNaN(Date.parse(formatted))) {
    return formatted;
  }

  const candidate = formatted || raw;
  if (!candidate) return '';

  const parsedMs = Date.parse(candidate);
  if (Number.isNaN(parsedMs)) {
    return candidate;
  }

  try {
    const d = new Date(parsedMs);
    const time = d.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const date = d.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    return `${time} ${date}`;
  } catch {
    return candidate;
  }
}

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
  getSavedWebhookUrl(): string {
    try {
      const raw = (localStorage.getItem(STORAGE_KEYS.WEBHOOK_URL) || '').trim();
      if (!raw || isLegacyBrokenWebhookUrl(raw)) {
        if (raw) {
          localStorage.removeItem(STORAGE_KEYS.WEBHOOK_URL);
        }
        return '';
      }
      return raw;
    } catch {
      return '';
    }
  },

  saveWebhookUrl(url: string): void {
    try {
      const trimmed = (url || '').trim();
      if (trimmed && !isLegacyBrokenWebhookUrl(trimmed)) {
        localStorage.setItem(STORAGE_KEYS.WEBHOOK_URL, trimmed);
      } else {
        localStorage.removeItem(STORAGE_KEYS.WEBHOOK_URL);
      }
    } catch {
      // Ignore storage errors
    }
  },

  getActiveWebhookUrl(overrideUrl?: string): string {
    const saved = this.getSavedWebhookUrl();
    if (saved) return saved;
    const fromArg = (overrideUrl || '').trim();
    if (fromArg && !isLegacyBrokenWebhookUrl(fromArg)) return fromArg;
    return resolveGuestbookWebhookUrl();
  },

  getPublishedConfig(): WeddingConfigData {
    try {
      const savedWebhook = this.getSavedWebhookUrl();
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLISHED_CONFIG);
      if (!raw) {
        const base = cloneDefaultConfig();
        if (savedWebhook) {
          base.guestbookWebhookUrl = resolveGuestbookWebhookUrl(savedWebhook);
        }
        return base;
      }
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
          savedWebhook ||
            (typeof parsed.guestbookWebhookUrl === 'string'
              ? parsed.guestbookWebhookUrl
              : undefined)
        ),
      };
    } catch {
      return cloneDefaultConfig();
    }
  },

  savePublishedConfig(config: WeddingConfigData): void {
    this.saveWebhookUrl(config.guestbookWebhookUrl);
    try {
      localStorage.setItem(STORAGE_KEYS.PUBLISHED_CONFIG, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  },

  resetPublishedConfig(): WeddingConfigData {
    try {
      localStorage.removeItem(STORAGE_KEYS.PUBLISHED_CONFIG);
      localStorage.removeItem(STORAGE_KEYS.WEBHOOK_URL);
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

  saveWishes(wishes: GuestbookWish[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.WISHES, JSON.stringify(wishes));
    } catch {
      // Ignore storage quota errors
    }
  },

  getPendingWishes(): GuestbookWish[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PENDING_WISHES);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as GuestbookWish[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  savePendingWishes(wishes: GuestbookWish[]): void {
    try {
      if (wishes.length === 0) {
        localStorage.removeItem(STORAGE_KEYS.PENDING_WISHES);
      } else {
        localStorage.setItem(
          STORAGE_KEYS.PENDING_WISHES,
          JSON.stringify(wishes)
        );
      }
    } catch {
      // Ignore
    }
  },

  addWish(
    authorName: string,
    message: string,
    guestInviteName?: string
  ): GuestbookWish[] {
    const existing = this.getWishes();
    const nowIso = new Date().toISOString();
    const newWish: GuestbookWish = {
      id: `wish-${Date.now()}`,
      authorName: authorName.trim(),
      message: message.trim(),
      createdAt: nowIso,
      createdAtFormatted: formatWishDisplayTime({ createdAt: nowIso }),
      guestInviteName: guestInviteName?.trim() || undefined,
    };
    const updated = [newWish, ...existing];
    this.saveWishes(updated);
    const pending = this.getPendingWishes();
    this.savePendingWishes([newWish, ...pending.slice(0, 19)]);
    return updated;
  },

  markPendingWishSynced(authorName: string, message: string): void {
    const targetSig = getWishSignature(authorName, message);
    const remaining = this.getPendingWishes().filter(
      (item) => getWishSignature(item.authorName, item.message) !== targetSig
    );
    this.savePendingWishes(remaining);
  },

  deleteWish(id: string): GuestbookWish[] {
    const existing = this.getWishes();
    const updated = existing.filter((item) => item.id !== id);
    this.saveWishes(updated);
    const remainingPending = this.getPendingWishes().filter(
      (item) => item.id !== id
    );
    this.savePendingWishes(remainingPending);
    return updated;
  },

  resetSeedWishes(): GuestbookWish[] {
    this.saveWishes(SEED_WISHES);
    this.savePendingWishes([]);
    return SEED_WISHES;
  },

  async fetchWishesFromWebhook(
    webhookUrl?: string,
    preserveLocalIdForWish?: GuestbookWish | null
  ): Promise<{ ok: boolean; wishes: GuestbookWish[] }> {
    const fallback = this.getWishes();
    const candidate = (webhookUrl || this.getActiveWebhookUrl()).trim();
    const targetUrl =
      !candidate || isLegacyBrokenWebhookUrl(candidate)
        ? this.getActiveWebhookUrl()
        : candidate;
    if (!targetUrl) {
      return { ok: false, wishes: fallback };
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        return { ok: false, wishes: fallback };
      }
      if (
        (parsedUrl.hostname.includes('docs.google.com') &&
          parsedUrl.pathname.includes('/spreadsheets/')) ||
        (parsedUrl.hostname.includes('script.google.com') &&
          parsedUrl.pathname.endsWith('/dev'))
      ) {
        return { ok: false, wishes: fallback };
      }
      // Cache-buster query param without adding custom HTTP headers (keeps GET as CORS simple request)
      parsedUrl.searchParams.set('_ts', String(Date.now()));
    } catch {
      return { ok: false, wishes: fallback };
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(parsedUrl.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (!response.ok) {
        return { ok: false, wishes: fallback };
      }

      const data = (await response.json()) as {
        status?: string;
        wishes?: Array<{
          id?: string | number;
          stt?: string | number;
          authorName?: string;
          message?: string;
          createdAt?: string;
          createdAtFormatted?: string;
          guestInviteName?: string;
        }>;
      };

      if (!data || data.status !== 'ok' || !Array.isArray(data.wishes)) {
        return { ok: false, wishes: fallback };
      }

      const mapped: GuestbookWish[] = data.wishes
        .map((item, idx) => {
          const authorName = String(item?.authorName ?? '').trim();
          const message = String(item?.message ?? '').trim();
          const sttNum =
            item?.stt !== undefined && item?.stt !== ''
              ? Number(item.stt)
              : NaN;
          const stt = Number.isFinite(sttNum) ? sttNum : undefined;
          const createdAtFormatted = String(
            item?.createdAtFormatted ?? ''
          ).trim();
          const createdAt =
            String(item?.createdAt ?? '').trim() || createdAtFormatted;
          const rawId =
            item?.id !== undefined && String(item.id).trim() !== ''
              ? String(item.id).trim()
              : `${stt ?? idx}`;
          return {
            id: `sheet-${rawId}-${idx}`,
            authorName,
            message,
            createdAt,
            createdAtFormatted: createdAtFormatted || undefined,
            guestInviteName: String(item?.guestInviteName ?? '').trim() || undefined,
            stt,
          };
        })
        .filter((item) => item.authorName.length > 0 && item.message.length > 0);

      // Show newest wishes at top (highest stt first when stt is provided, otherwise reverse Sheet append order)
      const hasStt = mapped.some((w) => typeof w.stt === 'number');
      const orderedSheetWishes = hasStt
        ? [...mapped].sort((a, b) => (b.stt ?? 0) - (a.stt ?? 0))
        : [...mapped].reverse();

      const sheetSignatures = new Set(
        orderedSheetWishes.map((w) => getWishSignature(w.authorName, w.message))
      );

      // Keep optimistic wish ID stable in React list if already synced to avoid UI flicker
      const finalSheetWishes = preserveLocalIdForWish
        ? (() => {
            const targetSig = getWishSignature(
              preserveLocalIdForWish.authorName,
              preserveLocalIdForWish.message
            );
            let replaced = false;
            return orderedSheetWishes.map((w) => {
              if (
                !replaced &&
                getWishSignature(w.authorName, w.message) === targetSig
              ) {
                replaced = true;
                return { ...w, id: preserveLocalIdForWish.id };
              }
              return w;
            });
          })()
        : orderedSheetWishes;

      // Retain any still-pending local wishes not yet present on Google Sheets, and clear confirmed ones
      const pending = this.getPendingWishes();
      const unsyncedPending: GuestbookWish[] = [];
      const seenPendingSigs = new Set<string>();

      for (const item of pending) {
        const sig = getWishSignature(item.authorName, item.message);
        if (!sheetSignatures.has(sig) && !seenPendingSigs.has(sig)) {
          seenPendingSigs.add(sig);
          unsyncedPending.push(item);
        }
      }
      this.savePendingWishes(unsyncedPending);

      const merged =
        finalSheetWishes.length > 0 || unsyncedPending.length > 0
          ? [...unsyncedPending, ...finalSheetWishes]
          : fallback;

      if (finalSheetWishes.length > 0 || unsyncedPending.length > 0) {
        this.saveWishes(merged);
      }

      return { ok: true, wishes: merged };
    } catch {
      window.clearTimeout(timeoutId);
      return { ok: false, wishes: fallback };
    }
  },

  async sendWishToWebhook(
    webhookUrl: string,
    payload: WebhookPayload
  ): Promise<WebhookSendResult> {
    const testedAt = new Date().toISOString();
    const rawTrimmed = webhookUrl.trim();
    const trimmed =
      !rawTrimmed || isLegacyBrokenWebhookUrl(rawTrimmed)
        ? resolveGuestbookWebhookUrl()
        : rawTrimmed;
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
      // Google Apps Script Web Apps respond with a 302 redirect to script.googleusercontent.com.
      // Using mode: 'no-cors' + text/plain;charset=utf-8 avoids both OPTIONS preflight and browser CORS blocks on 302 redirect.
      await fetch(parsedUrl.toString(), {
        method: 'POST',
        mode: 'no-cors',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: requestBody,
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      return {
        ok: true,
        responseText:
          'Đã gửi yêu cầu POST (no-cors) thành công tới Google Apps Script Web App.',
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
          'Lỗi kết nối mạng khi gửi dữ liệu. Vui lòng kiểm tra kết nối Internet hoặc đường dẫn Webhook.',
        testedAt,
      };
    }
  },

  async submitGuestbookWishToSheet(
    payload: WebhookPayload,
    overrideWebhookUrl?: string,
    preferOverride = false
  ): Promise<WebhookSendResult> {
    const resolvedUrl = preferOverride
      ? resolveGuestbookWebhookUrl(overrideWebhookUrl)
      : this.getActiveWebhookUrl(overrideWebhookUrl);

    return this.sendWishToWebhook(resolvedUrl, {
      authorName: payload.authorName.trim(),
      message: payload.message.trim(),
      createdAt: payload.createdAt || new Date().toISOString(),
      guestInviteName:
        payload.guestInviteName?.trim() || 'Khách từ trang thiệp chính',
      sourceUrl:
        payload.sourceUrl ||
        (typeof window !== 'undefined' ? window.location.href : ''),
    });
  },
};
