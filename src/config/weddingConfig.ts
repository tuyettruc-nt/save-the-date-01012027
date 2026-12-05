export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  subtitle?: string;
  aspect?: 'portrait' | 'landscape';
}

export interface CustomRsvpQuestion {
  id: string;
  label: string;
  placeholder: string;
  type: 'text' | 'select';
  options?: string[];
}

export interface GiftAccount {
  id: string;
  side: 'groom' | 'bride' | 'other';
  sideLabel: string;
  ownerName: string;
  bankName: string;
  accountNumber: string;
  branch: string;
  note: string;
  qrPayload: string;
  customQrImageUrl?: string;
}

export interface ExtraGiftMethod {
  id: string;
  title: string;
  detail: string;
  value: string;
}

export interface GuestInviteEntry {
  id: string;
  name: string;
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

  giftAccounts: GiftAccount[];
  extraGiftMethods: ExtraGiftMethod[];
  thankYouMessage: string;

  music: {
    title: string;
    audioUrl: string;
  };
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
    heroPhotoUrl: '/src/assets/images/hero_couple_portrait_1795804286454.jpg',
    heroPhotoAlt: 'Ảnh cưới Quang Thịnh và Như Quỳnh',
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

  gallery: [
    {
      id: 'photo-1',
      url: '/src/assets/images/hero_couple_portrait_1795804286454.jpg',
      caption: 'Khoảnh khắc bình yên bên nhau',
      subtitle: 'Studio Portrait · 2026',
      aspect: 'portrait',
    },
    {
      id: 'photo-2',
      url: '/src/assets/images/gallery_coastal_walk_1795804286769.jpg',
      caption: 'Dạo bước cùng hoàng hôn biển',
      subtitle: 'Phan Rí Cửa · Golden Hour',
      aspect: 'landscape',
    },
    {
      id: 'photo-3',
      url: '/src/assets/images/gallery_aodai_courtyard_1795804288585.jpg',
      caption: 'Nét truyền thống trong ngày trọng đại',
      subtitle: 'Áo Dài · Heritage Courtyard',
      aspect: 'portrait',
    },
    {
      id: 'photo-4',
      url: '/src/assets/images/gallery_rings_stilllife_1795804287641.jpg',
      caption: 'Lời hẹn ước trăm năm',
      subtitle: 'Tín vật gắn kết · 01.01.2027',
      aspect: 'portrait',
    },
  ],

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

  giftAccounts: [
    {
      id: 'gift-groom',
      side: 'groom',
      sideLabel: 'Mừng Cưới Nhà Trai',
      ownerName: 'NGUYEN HOANG QUANG THINH',
      bankName: 'Vietcombank',
      accountNumber: '1029 8845 0101',
      branch: 'Chi nhánh Bình Thuận - Phan Rí Cửa',
      note: 'Quang Thinh & Nhu Quynh 01.01.2027',
      qrPayload:
        'BANK:VCB|ACC:102988450101|NAME:NGUYEN HOANG QUANG THINH|NOTE:MUNG CUOI 01012027',
      customQrImageUrl: '',
    },
    {
      id: 'gift-bride',
      side: 'bride',
      sideLabel: 'Mừng Cưới Nhà Gái',
      ownerName: 'NGO THI NHU QUYNH',
      bankName: 'Techcombank',
      accountNumber: '1903 7721 2027',
      branch: 'Chi nhánh Lâm Đồng',
      note: 'Chuc mung hanh phuc Quang Thinh - Nhu Quynh',
      qrPayload:
        'BANK:TCB|ACC:190377212027|NAME:NGO THI NHU QUYNH|NOTE:MUNG CUOI 01012027',
      customQrImageUrl: '',
    },
  ],

  extraGiftMethods: [
    {
      id: 'momo-couple',
      title: 'Ví MoMo / ZaloPay',
      detail: 'Chuyển khoản nhanh qua số điện thoại cô dâu & chú rể',
      value: '0909 010 127',
    },
    {
      id: 'direct-gift',
      title: 'Trao gửi trực tiếp tại tiệc',
      detail: 'Bàn đón khách tại Sảnh Chính - Nhà Hàng Tân Hải Hưng',
      value: 'Từ 17:00 ngày 01/01/2027',
    },
  ],

  thankYouMessage: 'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',

  music: {
    title: 'Chỉ Cần Có Nhau',
    audioUrl: '/assets/aistudio/Chi__Ca__n_Co__Nhau_e2d08747.mp3',
  },
};

export function isEditRouteActive(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash || '';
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
  hasCustomGuest: boolean;
  guestLimit: number | null;
  initialMode: 'published' | 'edit';
} {
  if (typeof window === 'undefined') {
    return {
      guestName: '',
      hasCustomGuest: false,
      guestLimit: null,
      initialMode: 'published',
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('guest') || params.get('to') || '';
  const cleanedGuest = rawGuest.replace(/\+/g, ' ').trim();
  const rawLimit = params.get('limit');
  const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : NaN;

  return {
    guestName: cleanedGuest,
    hasCustomGuest: cleanedGuest.length > 0,
    guestLimit:
      Number.isFinite(parsedLimit) && parsedLimit > 0 && parsedLimit <= 10
        ? parsedLimit
        : null,
    initialMode: isEditRouteActive() ? 'edit' : 'published',
  };
}
