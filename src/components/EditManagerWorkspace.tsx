import { ChangeEvent, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Check,
  Copy,
  Eye,
  FileText,
  Image as ImageIcon,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  GalleryPhoto,
  GiftAccount,
  GuestInviteEntry,
  WeddingConfigData,
} from '../config/weddingConfig';
import { weddingStorage } from '../services/weddingStorage';
import { formatVietnameseLunarLine, parseDdMmYyyy } from '../utils/lunarCalendar';

type ManagerTab = 'info' | 'media' | 'gifts' | 'guests';

interface EditManagerWorkspaceProps {
  publishedConfig: WeddingConfigData;
  guestList: GuestInviteEntry[];
  onPublishConfig: (nextConfig: WeddingConfigData) => void;
  onResetDefaultConfig: () => WeddingConfigData;
  onUpdateGuestList: (nextGuests: GuestInviteEntry[]) => void;
  onPreviewGuestInvitation: (guestName: string, limit?: number) => void;
  onExitToPublished: () => void;
}

export function EditManagerWorkspace({
  publishedConfig,
  guestList,
  onPublishConfig,
  onResetDefaultConfig,
  onUpdateGuestList,
  onPreviewGuestInvitation,
  onExitToPublished,
}: EditManagerWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ManagerTab>('info');
  const [draft, setDraft] = useState<WeddingConfigData>(() =>
    JSON.parse(JSON.stringify(publishedConfig)) as WeddingConfigData
  );
  const [publishNotice, setPublishNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Media add state
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoSubtitle, setNewPhotoSubtitle] = useState('');

  // Custom RSVP question add state
  const [newQuestionLabel, setNewQuestionLabel] = useState('');
  const [newQuestionPlaceholder, setNewQuestionPlaceholder] = useState('');

  // Guest add / edit state
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestNote, setNewGuestNote] = useState('');
  const [newGuestLimit, setNewGuestLimit] = useState('');
  const [copiedGuestId, setCopiedGuestId] = useState<string | null>(null);

  const rsvpRecords = weddingStorage.getAllRsvps();

  const handleSaveAndPublish = (stayInEditor = false) => {
    onPublishConfig(draft);
    setPublishNotice(true);
    window.setTimeout(() => setPublishNotice(false), 2400);
    if (!stayInEditor) {
      onExitToPublished();
    }
  };

  const handleResetAll = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    const resetData = onResetDefaultConfig();
    setDraft(JSON.parse(JSON.stringify(resetData)) as WeddingConfigData);
    setConfirmReset(false);
  };

  // File -> Base64 helper
  const readFileAsDataUrl = (file: File, callback: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Hero Photo Upload
  const handleHeroUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataUrl(file, (dataUrl) => {
      setDraft((prev) => ({
        ...prev,
        couple: { ...prev.couple, heroPhotoUrl: dataUrl },
      }));
    });
    e.target.value = '';
  };

  // Gallery Actions
  const handleAddPhotoByUrl = () => {
    const trimmed = newPhotoUrl.trim();
    if (!trimmed) return;
    const item: GalleryPhoto = {
      id: `photo-${Date.now()}`,
      url: trimmed,
      caption: newPhotoCaption.trim() || 'Khoảnh khắc Quang Thịnh & Như Quỳnh',
      subtitle: newPhotoSubtitle.trim() || 'Album Cưới · 01.01.2027',
      aspect: 'portrait',
    };
    setDraft((prev) => ({ ...prev, gallery: [...prev.gallery, item] }));
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    setNewPhotoSubtitle('');
  };

  const handleUploadGalleryFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      readFileAsDataUrl(file, (dataUrl) => {
        setDraft((prev) => ({
          ...prev,
          gallery: [
            ...prev.gallery,
            {
              id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              url: dataUrl,
              caption: file.name.replace(/\.[^/.]+$/, '') || 'Ảnh cưới',
              subtitle: 'Ảnh tải lên',
              aspect: 'portrait',
            },
          ],
        }));
      });
    });
    e.target.value = '';
  };

  const handleMovePhoto = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draft.gallery.length) return;
    const next = [...draft.gallery];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setDraft((prev) => ({ ...prev, gallery: next }));
  };

  const handleDeletePhoto = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((item) => item.id !== id),
    }));
  };

  // QR Gift Account Actions
  const handleUpdateGiftAccount = (
    id: string,
    patch: Partial<GiftAccount>
  ) => {
    setDraft((prev) => ({
      ...prev,
      giftAccounts: prev.giftAccounts.map((acc) =>
        acc.id === id ? { ...acc, ...patch } : acc
      ),
    }));
  };

  const handleQrImageUpload = (
    accountId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataUrl(file, (dataUrl) => {
      handleUpdateGiftAccount(accountId, { customQrImageUrl: dataUrl });
    });
    e.target.value = '';
  };

  const handleAddGiftAccount = () => {
    const newAcc: GiftAccount = {
      id: `gift-${Date.now()}`,
      side: 'other',
      sideLabel: 'Tài Khoản Mừng Cưới Mới',
      ownerName: 'NGUYEN HOANG QUANG THINH',
      bankName: 'Tên Ngân Hàng',
      accountNumber: '0000 0000 0000',
      branch: 'Chi nhánh',
      note: 'Quang Thinh & Nhu Quynh 01.01.2027',
      qrPayload: 'MUNG CUOI QUANG THINH NHU QUYNH',
      customQrImageUrl: '',
    };
    setDraft((prev) => ({
      ...prev,
      giftAccounts: [...prev.giftAccounts, newAcc],
    }));
  };

  // Guest Manager Actions
  const handleAddGuest = () => {
    const name = newGuestName.trim();
    if (!name) return;
    const parsedLimit = newGuestLimit ? Number.parseInt(newGuestLimit, 10) : NaN;
    const entry: GuestInviteEntry = {
      id: `guest-${Date.now()}`,
      name,
      groupNote: newGuestNote.trim() || undefined,
      maxGuests:
        Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : undefined,
      createdAt: new Date().toISOString(),
    };
    onUpdateGuestList([entry, ...guestList]);
    setNewGuestName('');
    setNewGuestNote('');
    setNewGuestLimit('');
  };

  const handleUpdateGuestItem = (
    id: string,
    patch: Partial<GuestInviteEntry>
  ) => {
    onUpdateGuestList(
      guestList.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleDeleteGuest = (id: string) => {
    onUpdateGuestList(guestList.filter((item) => item.id !== id));
  };

  const handleCopyInviteLink = async (guest: GuestInviteEntry) => {
    const url = weddingStorage.buildGuestInviteUrl(guest.name, guest.maxGuests);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedGuestId(guest.id);
    window.setTimeout(() => setCopiedGuestId(null), 2000);
  };

  const inputClass =
    'mt-1.5 w-full rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#5C0A14] placeholder:text-[#5C0A14]/40 focus:border-[#5C0A14] focus:outline-none';
  const labelClass =
    'block text-[11px] font-semibold uppercase tracking-[0.15em] text-[#7C3A42]';
  const cardClass =
    'rounded-xl border border-[#5C0A14]/18 bg-[#FAF6F0] p-5 sm:p-7 shadow-[0_8px_24px_rgba(92,10,20,0.04)]';

  return (
    <div className="min-h-screen bg-[#F5EFE6] text-[#5C0A14]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#5C0A14]/18 bg-[#FAF6F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitToPublished}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/25 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Xem Thiệp</span>
            </button>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#5C0A14]">
                Quản Lý &amp; Chỉnh Sửa Thiệp
              </h1>
              <p className="text-xs text-[#7C3A42]">
                Chỉnh sửa nội dung, ảnh cưới, mã QR và tạo link mời cá nhân hóa
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {publishNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C0A14]">
                <Check className="h-4 w-4" />
                Đã xuất bản
              </span>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/25 bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>
                {confirmReset ? 'Bấm lại để xác nhận khôi phục' : 'Khôi phục mặc định'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveAndPublish(false)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#5C0A14] px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Xuất Bản Thông Tin</span>
            </button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav
            role="tablist"
            aria-label="Danh mục chỉnh sửa thiệp"
            className="flex gap-2 overflow-x-auto pb-3 pt-1"
          >
            {[
              { id: 'info', label: 'Thông Tin Thiệp', icon: FileText },
              { id: 'media', label: 'Hình Ảnh & Thư Viện', icon: ImageIcon },
              { id: 'gifts', label: 'Mã QR & Hộp Quà', icon: QrCode },
              { id: 'guests', label: 'Khách Mời & Link Mời', icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id as ManagerTab)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#5C0A14] text-[#FAF6F0]'
                      : 'border border-[#5C0A14]/18 bg-[#FFFDF9] text-[#5C0A14]/80 hover:border-[#5C0A14]/45 hover:text-[#5C0A14]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* TAB 1: THÔNG TIN THIỆP */}
        {activeTab === 'info' && (
          <div className="space-y-6">
            {/* Couple & Date */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Thông Tin Cặp Đôi &amp; Ngày Cưới
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Lời mở đầu</label>
                  <input
                    type="text"
                    value={draft.introPhrase}
                    onChange={(e) =>
                      setDraft({ ...draft, introPhrase: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Ngày cưới ngắn</label>
                  <input
                    type="text"
                    value={draft.shortDate}
                    onChange={(e) =>
                      setDraft({ ...draft, shortDate: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Ngày cưới đầy đủ</label>
                  <input
                    type="text"
                    value={draft.fullDateDisplay}
                    onChange={(e) =>
                      setDraft({ ...draft, fullDateDisplay: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Groom */}
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Chú Rể (Nhà Trai)
                  </p>
                  <div>
                    <label className={labelClass}>Họ và tên đầy đủ</label>
                    <input
                      type="text"
                      value={draft.couple.groom.fullName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          couple: {
                            ...draft.couple,
                            groom: {
                              ...draft.couple.groom,
                              fullName: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Tên ngắn</label>
                      <input
                        type="text"
                        value={draft.couple.groom.shortName}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            couple: {
                              ...draft.couple,
                              groom: {
                                ...draft.couple.groom,
                                shortName: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Danh xưng</label>
                      <input
                        type="text"
                        value={draft.couple.groom.title}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            couple: {
                              ...draft.couple,
                              groom: {
                                ...draft.couple.groom,
                                title: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Bride */}
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Cô Dâu (Nhà Gái)
                  </p>
                  <div>
                    <label className={labelClass}>Họ và tên đầy đủ</label>
                    <input
                      type="text"
                      value={draft.couple.bride.fullName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          couple: {
                            ...draft.couple,
                            bride: {
                              ...draft.couple.bride,
                              fullName: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Tên ngắn</label>
                      <input
                        type="text"
                        value={draft.couple.bride.shortName}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            couple: {
                              ...draft.couple,
                              bride: {
                                ...draft.couple.bride,
                                shortName: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Danh xưng</label>
                      <input
                        type="text"
                        value={draft.couple.bride.title}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            couple: {
                              ...draft.couple,
                              bride: {
                                ...draft.couple.bride,
                                title: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Families */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Thông Tin Gia Đình Hai Bên
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Dòng báo tin 1</label>
                  <input
                    type="text"
                    value={draft.families.announcementTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        families: {
                          ...draft.families,
                          announcementTitle: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Dòng báo tin 2</label>
                  <input
                    type="text"
                    value={draft.families.announcementSubtitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        families: {
                          ...draft.families,
                          announcementSubtitle: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Groom Parents */}
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Gia Đình Nhà Trai
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Ông</label>
                      <input
                        type="text"
                        value={draft.families.groomSide.father}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            families: {
                              ...draft.families,
                              groomSide: {
                                ...draft.families.groomSide,
                                father: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Bà</label>
                      <input
                        type="text"
                        value={draft.families.groomSide.mother}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            families: {
                              ...draft.families,
                              groomSide: {
                                ...draft.families.groomSide,
                                mother: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Địa chỉ nhà trai</label>
                    <input
                      type="text"
                      value={draft.families.groomSide.address}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          families: {
                            ...draft.families,
                            groomSide: {
                              ...draft.families.groomSide,
                              address: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Bride Parents */}
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Gia Đình Nhà Gái
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Ông</label>
                      <input
                        type="text"
                        value={draft.families.brideSide.father}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            families: {
                              ...draft.families,
                              brideSide: {
                                ...draft.families.brideSide,
                                father: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Bà</label>
                      <input
                        type="text"
                        value={draft.families.brideSide.mother}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            families: {
                              ...draft.families,
                              brideSide: {
                                ...draft.families.brideSide,
                                mother: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Địa chỉ nhà gái</label>
                    <input
                      type="text"
                      value={draft.families.brideSide.address}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          families: {
                            ...draft.families,
                            brideSide: {
                              ...draft.families.brideSide,
                              address: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Schedule & Venue */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Thời Gian, Địa Điểm &amp; Cấu Hình Khác
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Lễ Tại Tư Gia
                  </p>
                  <div>
                    <label className={labelClass}>Tiêu đề</label>
                    <input
                      type="text"
                      value={draft.schedule.ceremony.title}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          schedule: {
                            ...draft.schedule,
                            ceremony: {
                              ...draft.schedule.ceremony,
                              title: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Giờ làm lễ</label>
                      <input
                        type="text"
                        value={draft.schedule.ceremony.time}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            schedule: {
                              ...draft.schedule,
                              ceremony: {
                                ...draft.schedule.ceremony,
                                time: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Ngày làm lễ</label>
                      <input
                        type="text"
                        value={draft.schedule.ceremony.date}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            schedule: {
                              ...draft.schedule,
                              ceremony: {
                                ...draft.schedule.ceremony,
                                date: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C0A14]">
                    Tiệc Cưới Nhà Hàng
                  </p>
                  <div>
                    <label className={labelClass}>Tiêu đề</label>
                    <input
                      type="text"
                      value={draft.schedule.reception.title}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          schedule: {
                            ...draft.schedule,
                            reception: {
                              ...draft.schedule.reception,
                              title: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Ngày tổ chức</label>
                      <input
                        type="text"
                        value={draft.schedule.reception.date}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            schedule: {
                              ...draft.schedule,
                              reception: {
                                ...draft.schedule.reception,
                                date: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Giờ chính (24h)</label>
                      <input
                        type="text"
                        value={draft.schedule.reception.mainTime}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            schedule: {
                              ...draft.schedule,
                              reception: {
                                ...draft.schedule.reception,
                                mainTime: e.target.value,
                              },
                            },
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Giờ chi tiết</label>
                    <input
                      type="text"
                      value={draft.schedule.reception.detailsLine}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          schedule: {
                            ...draft.schedule,
                            reception: {
                              ...draft.schedule.reception,
                              detailsLine: e.target.value,
                            },
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelClass}>Dòng ngày Âm lịch</label>
                      <button
                        type="button"
                        onClick={() => {
                          const { day, month, year } = parseDdMmYyyy(
                            draft.schedule.reception.date
                          );
                          const autoLunar = formatVietnameseLunarLine(
                            day,
                            month,
                            year
                          );
                          setDraft({
                            ...draft,
                            schedule: {
                              ...draft.schedule,
                              reception: {
                                ...draft.schedule.reception,
                                lunarDateText: autoLunar,
                              },
                            },
                          });
                        }}
                        className="cursor-pointer text-[11px] font-medium text-[#5C0A14] underline underline-offset-2 hover:text-[#6B0F1A]"
                      >
                        Quy đổi từ ngày Dương lịch
                      </button>
                    </div>
                    <input
                      type="text"
                      value={draft.schedule.reception.lunarDateText}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          schedule: {
                            ...draft.schedule,
                            reception: {
                              ...draft.schedule.reception,
                              lunarDateText: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="(TỨC NGÀY 24 THÁNG 11 NĂM BÍNH NGỌ)"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Venue */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Tiêu đề lời mời địa điểm</label>
                  <input
                    type="text"
                    value={draft.venue.heading}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        venue: { ...draft.venue, heading: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tên nhà hàng / sảnh tiệc</label>
                  <input
                    type="text"
                    value={draft.venue.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        venue: { ...draft.venue, name: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Địa chỉ</label>
                  <input
                    type="text"
                    value={draft.venue.address}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        venue: { ...draft.venue, address: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Link Google Maps</label>
                  <input
                    type="url"
                    value={draft.venue.googleMapsUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        venue: { ...draft.venue, googleMapsUrl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Thank you & Music */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>Lời cảm ơn cuối thiệp</label>
                  <input
                    type="text"
                    value={draft.thankYouMessage}
                    onChange={(e) =>
                      setDraft({ ...draft, thankYouMessage: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tên bài hát nhạc nền</label>
                  <input
                    type="text"
                    value={draft.music.title}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        music: { ...draft.music, title: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    URL nhạc nền (.mp3, bỏ trống để dùng piano mặc định)
                  </label>
                  <input
                    type="url"
                    value={draft.music.audioUrl}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        music: { ...draft.music, audioUrl: e.target.value },
                      })
                    }
                    placeholder="https://.../le-duong.mp3"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {/* RSVP Config */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Cài Đặt Form RSVP
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Chế độ hiển thị RSVP</label>
                  <select
                    value={draft.rsvpSettings.displayMode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        rsvpSettings: {
                          ...draft.rsvpSettings,
                          displayMode: e.target.value as 'inline' | 'popup',
                        },
                      })
                    }
                    className={inputClass}
                  >
                    <option value="inline">Hiện trực tiếp trên trang</option>
                    <option value="popup">Nút bấm mở Popup</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Chế độ chọn số khách</label>
                  <select
                    value={draft.rsvpSettings.countMode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        rsvpSettings: {
                          ...draft.rsvpSettings,
                          countMode: e.target.value as 'self' | 'limited',
                        },
                      })
                    }
                    className={inputClass}
                  >
                    <option value="self">Khách tự chọn số lượng</option>
                    <option value="limited">Giới hạn số khách tối đa</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Số khách giới hạn mặc định</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={draft.rsvpSettings.defaultLimit}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        rsvpSettings: {
                          ...draft.rsvpSettings,
                          defaultLimit: Math.max(
                            1,
                            Number.parseInt(e.target.value, 10) || 1
                          ),
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Custom Questions */}
              <div className="mt-6">
                <label className={labelClass}>Câu hỏi thêm trong form RSVP</label>
                <div className="mt-2 space-y-2">
                  {draft.rsvpSettings.customQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#5C0A14]/15 bg-[#FFFDF9] px-3.5 py-2.5 text-sm"
                    >
                      <span className="font-medium text-[#5C0A14]">{q.label}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            rsvpSettings: {
                              ...draft.rsvpSettings,
                              customQuestions:
                                draft.rsvpSettings.customQuestions.filter(
                                  (item) => item.id !== q.id
                                ),
                            },
                          })
                        }
                        aria-label={`Xoá ${q.label}`}
                        className="cursor-pointer text-[#7C3A42] hover:text-[#5C0A14]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={newQuestionLabel}
                    onChange={(e) => setNewQuestionLabel(e.target.value)}
                    placeholder="Nội dung câu hỏi mới..."
                    className="sm:col-span-5 rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C0A14] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newQuestionPlaceholder}
                    onChange={(e) => setNewQuestionPlaceholder(e.target.value)}
                    placeholder="Gợi ý nhập liệu..."
                    className="sm:col-span-4 rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C0A14] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newQuestionLabel.trim()) return;
                      setDraft({
                        ...draft,
                        rsvpSettings: {
                          ...draft.rsvpSettings,
                          customQuestions: [
                            ...draft.rsvpSettings.customQuestions,
                            {
                              id: `q-${Date.now()}`,
                              label: newQuestionLabel.trim(),
                              placeholder:
                                newQuestionPlaceholder.trim() || 'Nhập câu trả lời...',
                              type: 'text',
                            },
                          ],
                        },
                      });
                      setNewQuestionLabel('');
                      setNewQuestionPlaceholder('');
                    }}
                    className="sm:col-span-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#5C0A14] px-3 py-2 text-xs font-semibold text-[#FAF6F0] hover:bg-[#6B0F1A]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm câu hỏi</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: HÌNH ẢNH & THƯ VIỆN */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            {/* Hero Cover Photo */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Ảnh Bìa Đầu Thiệp (Hero Photo)
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 items-start">
                <div className="md:col-span-4">
                  <div className="aspect-[3/4] w-full max-w-[240px] overflow-hidden rounded-lg border border-[#5C0A14]/22 bg-[#EDE4D5]">
                    <img
                      src={draft.couple.heroPhotoUrl}
                      alt="Xem trước ảnh bìa"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="md:col-span-8 space-y-4">
                  <div>
                    <label className={labelClass}>URL ảnh bìa</label>
                    <input
                      type="url"
                      value={draft.couple.heroPhotoUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          couple: {
                            ...draft.couple,
                            heroPhotoUrl: e.target.value,
                          },
                        })
                      }
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Tải ảnh từ thiết bị (Preview / Base64)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleHeroUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </section>

            {/* Gallery Photos */}
            <section className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                    Thư Viện Ảnh ({draft.gallery.length} ảnh)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7C3A42]">
                    Thêm, xóa hoặc sắp xếp thứ tự ảnh hiển thị trên bản thiệp xuất bản.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleSaveAndPublish(false)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#5C0A14] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Xuất Bản Thông Tin</span>
                </button>
              </div>

              {/* Add new photo */}
              <div className="mt-5 rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C0A14]">
                  Thêm ảnh mới vào thư viện
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <input
                    type="url"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="URL ảnh (https://...)"
                    className="sm:col-span-5 rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C0A14] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="Tiêu đề ảnh"
                    className="sm:col-span-3 rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C0A14] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newPhotoSubtitle}
                    onChange={(e) => setNewPhotoSubtitle(e.target.value)}
                    placeholder="Mô tả ngắn"
                    className="sm:col-span-2 rounded-md border border-[#5C0A14]/22 bg-[#FFFDF9] px-3 py-2 text-xs text-[#5C0A14] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoByUrl}
                    className="sm:col-span-2 inline-flex cursor-pointer items-center justify-center gap-1 rounded-md bg-[#5C0A14] px-3 py-2 text-xs font-semibold text-[#FAF6F0] hover:bg-[#6B0F1A]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm</span>
                  </button>
                </div>

                <div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#5C0A14] hover:border-[#5C0A14]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Hoặc chọn nhiều ảnh từ máy để thêm nhanh</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadGalleryFiles}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Photo List with Reorder & Edit */}
              <div className="mt-6 space-y-3">
                {draft.gallery.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="flex flex-col gap-4 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded border border-[#5C0A14]/18 bg-[#EDE4D5]">
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        value={photo.caption}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            gallery: draft.gallery.map((p) =>
                              p.id === photo.id
                                ? { ...p, caption: e.target.value }
                                : p
                            ),
                          })
                        }
                        placeholder="Tiêu đề ảnh"
                        className="rounded border border-[#5C0A14]/20 bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#5C0A14] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={photo.subtitle || ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            gallery: draft.gallery.map((p) =>
                              p.id === photo.id
                                ? { ...p, subtitle: e.target.value }
                                : p
                            ),
                          })
                        }
                        placeholder="Mô tả ngắn"
                        className="rounded border border-[#5C0A14]/20 bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#5C0A14] focus:outline-none"
                      />
                      <input
                        type="url"
                        value={photo.url}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            gallery: draft.gallery.map((p) =>
                              p.id === photo.id
                                ? { ...p, url: e.target.value }
                                : p
                            ),
                          })
                        }
                        placeholder="URL ảnh"
                        className="rounded border border-[#5C0A14]/20 bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#5C0A14] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMovePhoto(index, -1)}
                        aria-label="Đưa lên trước"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-[#5C0A14]/20 text-[#5C0A14] disabled:opacity-35 hover:bg-[#F5EFE6]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === draft.gallery.length - 1}
                        onClick={() => handleMovePhoto(index, 1)}
                        aria-label="Đưa xuống sau"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-[#5C0A14]/20 text-[#5C0A14] disabled:opacity-35 hover:bg-[#F5EFE6]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={draft.gallery.length <= 1}
                        onClick={() => handleDeletePhoto(photo.id)}
                        aria-label={`Xoá ${photo.caption}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-[#5C0A14]/20 text-[#6B0F1A] disabled:opacity-35 hover:bg-[#5C0A14] hover:text-[#FAF6F0]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: MÃ QR & HỘP QUÀ MỪNG */}
        {activeTab === 'gifts' && (
          <div className="space-y-6">
            <section className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                    Tài Khoản Ngân Hàng &amp; Mã QR Mừng Cưới
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7C3A42]">
                    Tải lên ảnh mã QR ngân hàng thật (VietQR) hoặc dùng mã QR tự động từ thông tin tài khoản.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddGiftAccount}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#5C0A14] hover:border-[#5C0A14]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Thêm tài khoản / QR</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                {draft.giftAccounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="rounded-xl border border-[#5C0A14]/18 bg-[#FFFDF9] p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#5C0A14]/12 pb-3">
                      <span className="font-serif text-xl font-semibold text-[#5C0A14]">
                        {acc.sideLabel}
                      </span>
                      {draft.giftAccounts.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              giftAccounts: draft.giftAccounts.filter(
                                (item) => item.id !== acc.id
                              ),
                            })
                          }
                          className="cursor-pointer text-xs text-[#7C3A42] hover:text-[#5C0A14]"
                        >
                          Xóa
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col items-center gap-3 rounded-lg border border-[#5C0A14]/12 bg-[#FAF6F0] p-4">
                      <div className="rounded-lg bg-[#FFFDF9] p-2.5 border border-[#5C0A14]/15">
                        {acc.customQrImageUrl ? (
                          <img
                            src={acc.customQrImageUrl}
                            alt={`QR ${acc.sideLabel}`}
                            className="h-32 w-32 object-contain"
                          />
                        ) : (
                          <QRCodeSVG
                            value={
                              acc.qrPayload ||
                              `BANK:${acc.bankName}|ACC:${acc.accountNumber}|NAME:${acc.ownerName}`
                            }
                            size={128}
                            bgColor="#FFFDF9"
                            fgColor="#5C0A14"
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#5C0A14]/30 bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#5C0A14] hover:border-[#5C0A14]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Tải ảnh QR</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleQrImageUpload(acc.id, e)}
                            className="sr-only"
                          />
                        </label>
                        {acc.customQrImageUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateGiftAccount(acc.id, {
                                customQrImageUrl: '',
                              })
                            }
                            className="cursor-pointer rounded border border-[#5C0A14]/20 px-3 py-1.5 text-xs text-[#7C3A42] hover:text-[#5C0A14]"
                          >
                            Dùng QR tự động
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className={labelClass}>Nhãn hiển thị</label>
                        <input
                          type="text"
                          value={acc.sideLabel}
                          onChange={(e) =>
                            handleUpdateGiftAccount(acc.id, {
                              sideLabel: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tên chủ tài khoản</label>
                        <input
                          type="text"
                          value={acc.ownerName}
                          onChange={(e) =>
                            handleUpdateGiftAccount(acc.id, {
                              ownerName: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Ngân hàng</label>
                          <input
                            type="text"
                            value={acc.bankName}
                            onChange={(e) =>
                              handleUpdateGiftAccount(acc.id, {
                                bankName: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Số tài khoản</label>
                          <input
                            type="text"
                            value={acc.accountNumber}
                            onChange={(e) =>
                              handleUpdateGiftAccount(acc.id, {
                                accountNumber: e.target.value,
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>Chi nhánh</label>
                        <input
                          type="text"
                          value={acc.branch}
                          onChange={(e) =>
                            handleUpdateGiftAccount(acc.id, {
                              branch: e.target.value,
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Hoặc dán URL ảnh QR ngân hàng
                        </label>
                        <input
                          type="url"
                          value={acc.customQrImageUrl || ''}
                          onChange={(e) =>
                            handleUpdateGiftAccount(acc.id, {
                              customQrImageUrl: e.target.value,
                            })
                          }
                          placeholder="https://img.vietqr.io/..."
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: KHÁCH MỜI & LINK CÁ NHÂN HÓA */}
        {activeTab === 'guests' && (
          <div className="space-y-6">
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Quản Lý Khách Mời &amp; Tạo Link Mời Riêng
              </h2>
              <p className="mt-1 text-xs text-[#7C3A42]">
                Mỗi khách mời sẽ có đường dẫn riêng dạng <code className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[#5C0A14]">?guest=Ten+Khach</code> để hiển thị trang trọng lời chào &ldquo;Thân mời [Tên khách]&rdquo; trên phong bì và tự động điền tên vào RSVP.
              </p>

              {/* Add Guest Form */}
              <div className="mt-5 rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label className={labelClass}>Tên khách mời</label>
                    <input
                      type="text"
                      value={newGuestName}
                      onChange={(e) => setNewGuestName(e.target.value)}
                      placeholder="Ví dụ: Anh Minh / Gia đình Chị Lan"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className={labelClass}>Nhóm / Ghi chú</label>
                    <input
                      type="text"
                      value={newGuestNote}
                      onChange={(e) => setNewGuestNote(e.target.value)}
                      placeholder="Ví dụ: Bạn đại học, Đồng nghiệp..."
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-end gap-2">
                    <div className="w-24">
                      <label className={labelClass}>Giới hạn</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={newGuestLimit}
                        onChange={(e) => setNewGuestLimit(e.target.value)}
                        placeholder="Tuỳ"
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddGuest}
                      className="flex-1 cursor-pointer rounded-md bg-[#5C0A14] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#6B0F1A] whitespace-nowrap"
                    >
                      + Thêm Khách
                    </button>
                  </div>
                </div>
              </div>

              {/* Guest RSVP Summary */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7C3A42]">
                    Tổng Khách Trong Danh Sách
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#5C0A14] tabular-nums">
                    {guestList.length}
                  </p>
                </div>
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7C3A42]">
                    Đã Xác Nhận Tham Dự
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#5C0A14] tabular-nums">
                    {rsvpRecords.filter((r) => r.status === 'attending').length}
                  </p>
                </div>
                <div className="rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7C3A42]">
                    Tổng Số Người Dự Kiến
                  </p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#5C0A14] tabular-nums">
                    {rsvpRecords
                      .filter((r) => r.status !== 'declined')
                      .reduce((sum, r) => sum + (r.guestCount || 0), 0)}
                  </p>
                </div>
              </div>

              {/* Guest Table / Cards */}
              <div className="mt-6 space-y-3">
                {guestList.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#7C3A42]">
                    Chưa có khách mời trong danh sách. Hãy thêm khách mời ở trên.
                  </p>
                ) : (
                  guestList.map((guest) => {
                    const inviteUrl = weddingStorage.buildGuestInviteUrl(
                      guest.name,
                      guest.maxGuests
                    );
                    const isCopied = copiedGuestId === guest.id;
                    const matchedRsvp = rsvpRecords.find(
                      (r) =>
                        r.guestName.trim().toLowerCase() ===
                        guest.name.trim().toLowerCase()
                    );
                    const rsvpStatusText = matchedRsvp
                      ? matchedRsvp.status === 'attending'
                        ? `Sẽ tham dự (${matchedRsvp.guestCount} khách)`
                        : matchedRsvp.status === 'declined'
                          ? 'Không tham dự'
                          : `Chưa chắc chắn (${matchedRsvp.guestCount} khách)`
                      : 'Chưa phản hồi';

                    return (
                      <div
                        key={guest.id}
                        className="flex flex-col justify-between gap-4 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] p-4 lg:flex-row lg:items-center"
                      >
                        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={guest.name}
                              onChange={(e) =>
                                handleUpdateGuestItem(guest.id, {
                                  name: e.target.value,
                                })
                              }
                              aria-label="Tên khách mời"
                              className="w-full rounded border border-[#5C0A14]/18 bg-[#FAF6F0] px-3 py-1.5 font-serif text-lg font-semibold text-[#5C0A14] focus:border-[#5C0A14] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              value={guest.groupNote || ''}
                              onChange={(e) =>
                                handleUpdateGuestItem(guest.id, {
                                  groupNote: e.target.value,
                                })
                              }
                              placeholder="Ghi chú nhóm..."
                              className="w-full rounded border border-[#5C0A14]/15 bg-[#FAF6F0] px-3 py-1.5 text-xs text-[#7C3A42] focus:border-[#5C0A14] focus:outline-none"
                            />
                          </div>

                          <div className="sm:col-span-2 text-xs font-medium text-[#5C0A14]">
                            <span
                              className={
                                matchedRsvp
                                  ? 'text-[#5C0A14] font-semibold'
                                  : 'text-[#7C3A42]/80'
                              }
                            >
                              {rsvpStatusText}
                            </span>
                          </div>

                          <div className="sm:col-span-4">
                            <p className="truncate rounded border border-[#5C0A14]/12 bg-[#F5EFE6] px-2.5 py-1.5 text-[11px] text-[#5C0A14]/80">
                              {inviteUrl}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyInviteLink(guest)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Đã sao chép</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Sao chép link</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onPublishConfig(draft);
                              onPreviewGuestInvitation(
                                guest.name,
                                guest.maxGuests
                              );
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#5C0A14] px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Xem trước thiệp</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(guest.id)}
                            aria-label={`Xoá khách ${guest.name}`}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#5C0A14]/20 text-[#7C3A42] hover:bg-[#5C0A14] hover:text-[#FAF6F0]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* RSVP Submissions Summary */}
            <section className={cardClass}>
              <h3 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Danh Sách Phản Hồi RSVP ({rsvpRecords.length})
              </h3>
              {rsvpRecords.length === 0 ? (
                <p className="mt-3 text-xs text-[#7C3A42]">
                  Chưa có phản hồi RSVP nào được lưu trên trình duyệt này.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {rsvpRecords.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] px-4 py-3 text-sm"
                    >
                      <div>
                        <span className="font-serif text-lg font-semibold text-[#5C0A14]">
                          {item.guestName}
                        </span>
                        <span className="ml-3 text-xs text-[#7C3A42]">
                          {item.status === 'attending'
                            ? `Sẽ tham dự (${item.guestCount} khách)`
                            : item.status === 'declined'
                              ? 'Không tham dự'
                              : `Chưa chắc chắn (${item.guestCount} khách)`}
                        </span>
                      </div>
                      <span className="text-xs text-[#7C3A42] tabular-nums">
                        {new Date(item.submittedAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
