/**
 * ============================================================================
 * CẤU HÌNH HÌNH ẢNH TẬP TRUNG CHO THIỆP CƯỚI NHƯ QUỲNH & QUANG THỊNH
 * ============================================================================
 * Toàn bộ đường dẫn ảnh của website được tập trung tại file này để bạn dễ dàng
 * tự thay đổi, thêm mới hoặc xóa bớt hình ảnh chỉ tại một nơi duy nhất.
 *
 * HƯỚNG DẪN CÁCH ĐỔI LINK ẢNH:
 * 1. Ảnh nội bộ trong dự án: đặt file ảnh vào thư mục `src/assets/images/`
 *    hoặc `public/assets/`, sau đó điền đường dẫn dạng:
 *    '/src/assets/images/ten_file_anh.jpg'
 * 2. Ảnh online (Google Drive public, Cloudinary, Imgur, v.v.): dán trực tiếp
 *    đường dẫn bắt đầu bằng 'https://...' vào trường `url`.
 * 3. Trong mảng `gallery`, bạn có thể sao chép thêm một khối `{ id, url, caption, subtitle, aspect }`
 *    để thêm ảnh mới, hoặc xóa bớt khối không dùng tới.
 */

export interface WeddingGalleryImage {
  id: string;
  url: string;
  caption: string;
  subtitle?: string;
  aspect?: 'portrait' | 'landscape';
  /** Tùy chọn căn điểm lấy nét CSS object-position, ví dụ '50% 20%' cho ảnh chân dung cận */
  focalPoint?: string;
}

export const WEDDING_IMAGES = {
  /**
   * 1. HAI TẤM ẢNH TRONG PHONG BÌ MỞ ĐẦU (HeroSection)
   * Hiển thị ngay sau khi khách bấm "Mở thiệp" ở đầu trang.
   */
  envelopePolaroids: {
    // Tấm ảnh nghiêng bên trái trong phong bì đỏ
    left: {
      url: '/assets/aistudio/2B6A6953aa_4d952cb7.jpg',
      alt: 'Ảnh cưới Như Quỳnh và Quang Thịnh trao lời hẹn ước bên biển hoàng hôn',
    },
    // Tấm ảnh nghiêng bên phải (ảnh chính) trong phong bì đỏ
    right: {
      url: '/assets/aistudio/2B6A7030a_f91d30bc.jpg',
      alt: 'Ảnh cưới Như Quỳnh và Quang Thịnh bên bờ biển lúc hoàng hôn',
    },
  },

  /**
   * 2. ALBUM ẢNH CƯỚI (PhotoGallery)
   * Hiển thị trong trình duyệt ảnh 3D và chế độ xem toàn màn hình (Lightbox).
   * Mỗi phần tử tương ứng 1 bức ảnh trong album — dễ dàng thêm, bớt hoặc đổi thứ tự.
   * Album đã được tối ưu hiệu năng cho danh sách trên 10+ ảnh độ phân giải cao.
   */
  gallery: [
    {
      id: 'photo-1',
      url: '/assets/aistudio/2B6A7030a_f91d30bc.jpg',
      caption: 'Khoảnh khắc hoàng hôn bên biển',
      subtitle: 'Phan Rí Cửa · Golden Hour',
      aspect: 'portrait',
      focalPoint: '50% 58%',
    },
    {
      id: 'photo-2',
      url: '/assets/aistudio/2B6A6629_5c52ec4c.jpg',
      caption: 'Lời hẹn ước dưới ngọn hải đăng',
      subtitle: 'Coastal Lighthouse · Veil Moment',
      aspect: 'portrait',
      focalPoint: '50% 58%',
    },
    {
      id: 'photo-3',
      url: '/assets/aistudio/2B6A6522_8061fc7a.jpg',
      caption: 'Tay trong tay giữa rừng thông xanh',
      subtitle: 'Pine Forest · Sunlit Walk',
      aspect: 'portrait',
      focalPoint: '50% 52%',
    },
    {
      id: 'photo-4',
      url: '/assets/aistudio/2B6A6535_c2336e39.jpg',
      caption: 'Ánh nhìn trao trọn yêu thương',
      subtitle: 'Sunlit Portrait · Forever Together',
      aspect: 'portrait',
      focalPoint: '50% 18%',
    },
    {
      id: 'photo-5',
      url: '/assets/aistudio/2B6A6358a_e27b548f.jpg',
      caption: 'Nắng sớm dịu dàng dưới tán thông',
      subtitle: 'Pine Grove · Hand in Hand',
      aspect: 'portrait',
      focalPoint: '50% 62%',
    },
    {
      id: 'photo-6',
      url: '/assets/aistudio/2B6A7714a_08a6e06e.jpg',
      caption: 'Nàng thơ bên sóng biển hoàng hôn',
      subtitle: 'Bridal Portrait · Golden Sunset',
      aspect: 'portrait',
      focalPoint: '50% 45%',
    },
    {
      id: 'photo-7',
      url: '/assets/aistudio/2B6A7574a_f85498ec.jpg',
      caption: 'Hướng về cùng một chân trời',
      subtitle: 'Seaside Vows · Evening Light',
      aspect: 'portrait',
      focalPoint: '50% 50%',
    },
    {
      id: 'photo-8',
      url: '/assets/aistudio/2B6A6973_e80856bb.jpg',
      caption: 'Tựa vai bình yên trước biển chiều',
      subtitle: 'Seaside Embrace · Golden Hour',
      aspect: 'portrait',
      focalPoint: '50% 45%',
    },
    {
      id: 'photo-9',
      url: '/assets/aistudio/2B6A7120a_5571c93a.jpg',
      caption: 'Vòng tay ấm áp lúc hoàng hôn',
      subtitle: 'Ocean Breeze · Forever Yours',
      aspect: 'portrait',
      focalPoint: '50% 52%',
    },
    {
      id: 'photo-10',
      url: '/assets/aistudio/2B6A7264a_c5ba4949.jpg',
      caption: 'Khoảnh khắc dịu dàng bên sóng biếc',
      subtitle: 'Bridal Veil · Seaside Roses',
      aspect: 'portrait',
      focalPoint: '50% 56%',
    },
    {
      id: 'photo-11',
      url: '/assets/aistudio/2B6A6139_f1a2e27b.jpg',
      caption: 'Nét thanh lịch ngày chung đôi',
      subtitle: 'Studio White · Warm Embrace',
      aspect: 'portrait',
      focalPoint: '50% 35%',
    },
    {
      id: 'photo-12',
      url: '/assets/aistudio/2B6A7172_dc43998d.jpg',
      caption: 'Cái ôm dịu êm bên sóng biển chiều',
      subtitle: 'Coastal Horizon · Golden Hour',
      aspect: 'landscape',
      focalPoint: '50% 62%',
    },
    {
      id: 'photo-13',
      url: '/assets/aistudio/2B6A6604__1__57582122.jpg',
      caption: 'Khăn voan bay nhẹ dưới nắng hải đăng',
      subtitle: 'Coastal Lighthouse · Veil Whisper',
      aspect: 'portrait',
      focalPoint: '50% 42%',
    },
    {
      id: 'photo-14',
      url: '/assets/aistudio/2B6A7685_d59c82a3.jpg',
      caption: 'Cái ôm dịu dàng bên ghềnh đá hoàng hôn',
      subtitle: 'Seaside Rocks · Sunset Bouquet',
      aspect: 'portrait',
      focalPoint: '50% 52%',
    },
    {
      id: 'photo-15',
      url: '/assets/aistudio/2B6A7336_c8b85c90.jpg',
      caption: 'Lời hẹn ước giữa sắc hoa và biển chiều',
      subtitle: 'Ocean Panorama · Floral Vows',
      aspect: 'landscape',
      focalPoint: '50% 62%',
    },
    {
      id: 'photo-16',
      url: '/assets/aistudio/2B6A6440_40e2ee64.jpg',
      caption: 'Dưới tán phi lao nắng xuyên làn voan',
      subtitle: 'Sunlit Pines · Under The Veil',
      aspect: 'portrait',
      focalPoint: '50% 72%',
    },
  ] as WeddingGalleryImage[],

  /**
   * 3. CÁC HÌNH ẢNH BỔ SUNG / CHIA SẺ MẠNG XÃ HỘI
   * Lưu sẵn đường dẫn để tiện tái sử dụng hoặc thêm nhanh vào album.
   */
  others: {
    // Ảnh xem trước khi chia sẻ link thiệp (Open Graph)
    ogShare: '/assets/aistudio/2B6A7030a_f91d30bc.jpg',
  },
};
