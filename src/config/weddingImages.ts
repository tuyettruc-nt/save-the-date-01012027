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
   */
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
      url: '/assets/aistudio/2B6A7030a_f91d30bc.jpg',
      caption: 'Khoảnh khắc hoàng hôn bên biển',
      subtitle: 'Phan Rí Cửa · Golden Hour',
      aspect: 'portrait',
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
  ] as WeddingGalleryImage[],

  /**
   * 3. CÁC HÌNH ẢNH BỔ SUNG / CHIA SẺ MẠNG XÃ HỘI
   * Lưu sẵn đường dẫn để tiện tái sử dụng hoặc thêm nhanh vào album.
   */
  others: {
    // Ảnh xem trước khi chia sẻ link thiệp (Open Graph)
    ogShare: '/src/assets/images/og_wedding_invitation_1795804288855.jpg',
    // Ảnh bàn tiệc trang trí sẵn có trong bộ ảnh
    receptionTable: '/src/assets/images/gallery_dinner_table_1795804288766.jpg',
  },
};
