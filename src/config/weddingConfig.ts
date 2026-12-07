import { WEDDING_IMAGES, WeddingGalleryImage } from './weddingImages';

export type GalleryPhoto = WeddingGalleryImage;

export interface CustomRsvpQuestion {
  id: string;
  label: string;
  placeholder: string;
  type: 'text' | 'select';
  options?: string[];
}

export interface GuestInviteEntry {
  id: string;
  name: string;
  salutation?: string;
  groupNote?: string;
  maxGuests?: number;
  createdAt: string;
}

export interface WeddingConfigData {
  introPhrase: string;
  shortDate: string;
  fullDateDisplay: string;
  dateNumeric: string;
  targetIsoDate: string;

  couple: {
    groom: {
      fullName: string;
      shortName: string;
      roleLabel: string;
      title: string;
    };
    bride: {
      fullName: string;
      shortName: string;
      roleLabel: string;
      title: string;
    };
    heroPhotoUrl: string;
    heroPhotoAlt: string;
  };

  families: {
    announcementTitle: string;
    announcementSubtitle: string;
    groomSide: {
      heading: string;
      honorific: string;
      father: string;
      mother: string;
      address: string;
    };
    brideSide: {
      heading: string;
      honorific: string;
      father: string;
      mother: string;
      address: string;
    };
  };

  schedule: {
    ceremony: {
      title: string;
      time: string;
      date: string;
    };
    reception: {
      title: string;
      date: string;
      mainTime: string;
      welcomeTime: string;
      banquetTime: string;
      detailsLine: string;
      lunarDateText: string;
    };
  };

  venue: {
    heading: string;
    name: string;
    address: string;
    googleMapsUrl: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };

  gallery: GalleryPhoto[];

  rsvpSettings: {
    displayMode: 'inline' | 'popup';
    countMode: 'self' | 'limited';
    defaultLimit: number;
    customQuestions: CustomRsvpQuestion[];
  };

  thankYouMessage: string;

  music: {
    title: string;
    audioUrl: string;
  };

  guestbookWebhookUrl: string;
}

export const DEFAULT_GUESTBOOK_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxwNDYOXZ6LHhfoNRS995rpoa6AJpy8zDYuqa552k-UqspLmTRMvjZe3WeHXMitsqos/exec';

const LEGACY_BROKEN_WEBHOOK_IDS = [
  'AKfycbxGoh4Yrv9OswAms9FLFn6f-gEwiBX1Z-ZUQi5-z8Oe09iSyUkXM8F1fd3fyFbcTpkH',
];

export function isLegacyBrokenWebhookUrl(url?: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  return LEGACY_BROKEN_WEBHOOK_IDS.some((id) => trimmed.includes(id));
}

export function resolveGuestbookWebhookUrl(customUrl?: string): string {
  const fromEditor = (customUrl || '').trim();
  if (fromEditor && !isLegacyBrokenWebhookUrl(fromEditor)) {
    return fromEditor;
  }
  const fromEnv = (import.meta.env.VITE_GUESTBOOK_WEBHOOK_URL || '').trim();
  if (fromEnv && !isLegacyBrokenWebhookUrl(fromEnv)) {
    return fromEnv;
  }
  return DEFAULT_GUESTBOOK_WEBHOOK_URL;
}

export const DEFAULT_WEDDING_CONFIG: WeddingConfigData = {
  introPhrase: 'Save The Date',
  shortDate: '01.01.2027',
  fullDateDisplay: 'Thứ Sáu, ngày 01 tháng 01 năm 2027',
  dateNumeric: '01/01/2027',
  targetIsoDate: '2027-01-01T17:00:00+07:00',

  couple: {
    groom: {
      fullName: 'Nguyễn Hoàng Quang Thịnh',
      shortName: 'Quang Thịnh',
      roleLabel: 'Chú rể',
      title: 'Út Nam',
    },
    bride: {
      fullName: 'Ngô Thị Như Quỳnh',
      shortName: 'Như Quỳnh',
      roleLabel: 'Cô dâu',
      title: 'Út Nữ',
    },
    heroPhotoUrl: WEDDING_IMAGES.envelopePolaroids.right.url,
    heroPhotoAlt: WEDDING_IMAGES.envelopePolaroids.right.alt,
  },

  families: {
    announcementTitle: 'TRÂN TRỌNG BÁO TIN',
    announcementSubtitle: 'LỄ THÀNH HÔN CỦA CON CHÚNG TÔI',
    groomSide: {
      heading: 'Nhà trai',
      honorific: 'Ông Bà',
      father: 'Nguyễn Thông',
      mother: 'Bùi Thị Dã',
      address: 'Phú Thuỷ - X. Phan Rí Cửa\nTỉnh Lâm Đồng',
    },
    brideSide: {
      heading: 'Nhà gái',
      honorific: 'Ông Bà',
      father: 'Ngô Thành Tài',
      mother: 'Nguyễn Thị Bé Tư',
      address: 'Thôn Hà Thuỷ 2 - X. Phan Rí Cửa\nTỉnh Lâm Đồng',
    },
  },

  schedule: {
    ceremony: {
      title: 'HÔN LỄ ĐƯỢC CỬ HÀNH TẠI TƯ GIA',
      time: '09:00',
      date: '01/01/2027',
    },
    reception: {
      title: 'THÔNG TIN TIỆC CƯỚI',
      date: '01/01/2027',
      mainTime: '17:00',
      welcomeTime: '17:00',
      banquetTime: '18:00',
      detailsLine: 'Đón khách: 17:00 | Khai tiệc: 18:00',
      lunarDateText: '(TỨC NGÀY 24 THÁNG 11 NĂM BÍNH NGỌ)',
    },
  },

  venue: {
    heading:
      'ĐẾN DỰ BUỔI TIỆC CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI TẠI NHÀ HÀNG TÂN HẢI HƯNG',
    name: 'Nhà Hàng Tân Hải Hưng',
    address: '285 Quang Trung, Phan Rí Cửa, Lâm Đồng, Vietnam',
    googleMapsUrl: 'https://maps.app.goo.gl/n78HXqEfFgWaUfLaA',
    coordinates: {
      lat: 11.17645,
      lng: 108.55675,
    },
  },

  gallery: WEDDING_IMAGES.gallery,

  rsvpSettings: {
    displayMode: 'popup',
    countMode: 'self',
    defaultLimit: 2,
    customQuestions: [
      {
        id: 'q-diet',
        label: 'Yêu cầu thực đơn đặc biệt (ăn chay / dị ứng)',
        placeholder: 'Ví dụ: Ăn chay trường, không dùng hải sản...',
        type: 'text',
      },
      {
        id: 'q-transport',
        label: 'Phương tiện di chuyển dự kiến',
        placeholder: 'Chọn hoặc để trống',
        type: 'select',
        options: ['Tự túc phương tiện', 'Đi cùng người thân', 'Cần hỗ trợ hướng dẫn đường'],
      },
    ],
  },

  thankYouMessage:
    'Trân trọng cảm ơn quý khách đã dành thời gian quý báu đến chung vui và gửi những lời chúc phúc chân thành đến Như Quỳnh & Quang Thịnh. Sự hiện diện của quý khách chính là món quà vô giá trong ngày hạnh phúc của hai gia đình.',

  music: {
    title: 'Beautiful in White',
    audioUrl: '/assets/aistudio/Beautiful_In_White_6d445a9b.mp3',
  },

  // URL Google Apps Script Web App mặc định nếu chưa cấu hình trong /edit hoặc biến môi trường
  guestbookWebhookUrl: resolveGuestbookWebhookUrl(),
};

export function isEditRouteActive(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = (
    window.location.pathname.replace(/\/+$/, '') || '/'
  ).toLowerCase();
  const hash = (window.location.hash || '').toLowerCase();
  const params = new URLSearchParams(window.location.search);

  return (
    normalizedPath === '/edit' ||
    hash === '#/edit' ||
    hash.startsWith('#/edit?') ||
    params.get('view') === 'edit' ||
    params.get('mode') === 'edit'
  );
}

export function parseGuestQueryFromUrl(): {
  guestName: string;
  guestSalutation: string;
  hasCustomGuest: boolean;
  guestLimit: number | null;
  initialMode: 'published' | 'edit';
} {
  if (typeof window === 'undefined') {
    return {
      guestName: '',
      guestSalutation: '',
      hasCustomGuest: false,
      guestLimit: null,
      initialMode: 'published',
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('to') || params.get('guest') || '';
  const cleanedGuest = rawGuest.replace(/\+/g, ' ').trim();
  const rawSalutation = params.get('salutation') || params.get('prefix') || '';
  const cleanedSalutation = rawSalutation.replace(/\+/g, ' ').trim();
  const rawLimit = params.get('limit');
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : NaN;

  return {
    guestName: cleanedGuest,
    guestSalutation: cleanedSalutation,
    hasCustomGuest: cleanedGuest.length > 0,
    guestLimit:
      Number.isFinite(parsedLimit) && parsedLimit > 0 && parsedLimit <= 10
        ? parsedLimit
        : null,
    initialMode: isEditRouteActive() ? 'edit' : 'published',
  };
}
