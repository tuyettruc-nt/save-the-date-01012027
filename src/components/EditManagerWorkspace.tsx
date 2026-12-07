import {
  ChangeEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Music,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  DEFAULT_GUESTBOOK_WEBHOOK_URL,
  DEFAULT_WEDDING_CONFIG,
  resolveGuestbookWebhookUrl,
  WeddingConfigData,
} from '../config/weddingConfig';
import {
  formatWishDisplayTime,
  GuestbookWish,
  WebhookSendResult,
  weddingStorage,
} from '../services/weddingStorage';
import { formatVietnameseLunarLine, parseDdMmYyyy } from '../utils/lunarCalendar';

type ManagerTab = 'info' | 'guests' | 'music' | 'guestbook';

interface EditManagerWorkspaceProps {
  publishedConfig: WeddingConfigData;
  onPublishConfig: (nextConfig: WeddingConfigData) => void;
  onResetDefaultConfig: () => WeddingConfigData;
  onPreviewGuestInvitation: (
    guestName: string,
    limit?: number,
    salutation?: string
  ) => void;
  onExitToPublished: () => void;
}

const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['STT', 'Tên người gửi', 'Lời chúc', 'Thời gian gửi', 'Khách mời / Link']);
    }
    var data = (e && e.postData && e.postData.contents)
      ? JSON.parse(e.postData.contents)
      : (e && e.parameter ? e.parameter : {});
    var nextIndex = sheet.getLastRow();
    sheet.appendRow([
      nextIndex,
      data.authorName || '',
      data.message || '',
      data.createdAtFormatted || data.createdAt || new Date().toLocaleString('vi-VN'),
      data.guestInviteName || data.sourceUrl || ''
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', row: sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

function formatFullDateTime(wish: GuestbookWish): string {
  return formatWishDisplayTime(wish);
}

function parseBulkGuestNames(rawText: string): {
  names: string[];
  duplicateCount: number;
} {
  const tokens = rawText.split(/[\r\n,;]+/);
  const seen = new Set<string>();
  const names: string[] = [];
  let duplicateCount = 0;

  for (const token of tokens) {
    const cleaned = token
      .replace(/^["'\s]+|["'\s]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) {
      duplicateCount += 1;
      continue;
    }
    seen.add(key);
    names.push(cleaned);
  }

  return { names, duplicateCount };
}

function splitCsvRow(line: string, delimiter: ',' | ';'): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function extractNamesFromImportedFile(
  rawFileText: string,
  fileName: string
): string {
  const cleanText = rawFileText.replace(/^\uFEFF/, '').trim();
  if (!cleanText) return '';

  const isCsv = fileName.toLowerCase().endsWith('.csv');
  if (!isCsv) {
    return cleanText;
  }

  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return '';

  const delimiter: ',' | ';' =
    (lines[0].match(/;/g)?.length || 0) > (lines[0].match(/,/g)?.length || 0)
      ? ';'
      : ',';
  const parsedRows = lines.map((line) => splitCsvRow(line, delimiter));
  const firstRow = parsedRows[0] || [];
  const headerKeywords = [
    'stt',
    'ten',
    'tên',
    'name',
    'khach moi',
    'khách mời',
    'ten khach moi',
    'tên khách mời',
    'guest',
    'link',
  ];
  const hasHeader = firstRow.some((cell) =>
    headerKeywords.includes(cell.toLowerCase().replace(/^["']|["']$/g, '').trim())
  );
  const startsWithIndexCol = parsedRows
    .slice(hasHeader ? 1 : 0)
    .some((row) => row.length >= 2 && /^\d+$/.test(row[0].trim()));

  if (hasHeader || startsWithIndexCol) {
    const dataRows = hasHeader ? parsedRows.slice(1) : parsedRows;
    const extracted = dataRows
      .map((row) => {
        if (row.length >= 2 && /^\d+$/.test(row[0].trim())) {
          return row[1].trim();
        }
        return (row[0] || '').trim();
      })
      .filter(Boolean);
    return extracted.join('\n');
  }

  return cleanText;
}

export function EditManagerWorkspace({
  publishedConfig,
  onPublishConfig,
  onResetDefaultConfig,
  onPreviewGuestInvitation,
  onExitToPublished,
}: EditManagerWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ManagerTab>('info');
  const [draft, setDraft] = useState<WeddingConfigData>(() =>
    JSON.parse(JSON.stringify(publishedConfig)) as WeddingConfigData
  );
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Custom RSVP question add state
  const [newQuestionLabel, setNewQuestionLabel] = useState('');
  const [newQuestionPlaceholder, setNewQuestionPlaceholder] = useState('');

  // Bulk guest invite link generator state (transient, no long-term storage)
  const [bulkGuestText, setBulkGuestText] = useState('');
  const [copiedGuestKey, setCopiedGuestKey] = useState<string | null>(null);
  const [copiedAllLinks, setCopiedAllLinks] = useState(false);

  // Music preview state
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [musicError, setMusicError] = useState('');

  // Guestbook wishes & Google Apps Script Webhook state
  const [wishes, setWishes] = useState<GuestbookWish[]>(() =>
    weddingStorage.getWishes()
  );
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedWebhookUrl, setCopiedWebhookUrl] = useState(false);
  const [webhookTesting, setWebhookTesting] = useState(false);
  const [testWishAuthor, setTestWishAuthor] = useState('Khách Mời Test (Admin)');
  const [testWishMessage, setTestWishMessage] = useState(
    'Lời chúc thử nghiệm kết nối Sổ lưu bút sang Google Sheets cho Như Quỳnh & Quang Thịnh.'
  );
  const [webhookTestResult, setWebhookTestResult] =
    useState<WebhookSendResult | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? '' : curr));
    }, 2800);
  };

  // Stop music preview on unmount or when leaving music tab
  useEffect(() => {
    if (activeTab !== 'music' && previewAudioRef.current) {
      previewAudioRef.current.pause();
      setIsPreviewPlaying(false);
    }
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (activeTab !== 'guestbook') return;
    let isCancelled = false;
    const url = resolveGuestbookWebhookUrl(draft.guestbookWebhookUrl);
    void weddingStorage.fetchWishesFromWebhook(url).then((res) => {
      if (!isCancelled && res.ok) {
        setWishes(res.wishes);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, [activeTab, draft.guestbookWebhookUrl]);

  const handleSaveAndPublish = (stayInEditor = false, customMsg?: string) => {
    onPublishConfig(draft);
    showToast(customMsg || 'Đã lưu & xuất bản thành công');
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
    showToast('Đã khôi phục cấu hình mặc định');
  };

  // Bulk Guest Invite Link Generator Actions (lightweight, no persistent storage)
  const parsedBulkGuests = useMemo(
    () => parseBulkGuestNames(bulkGuestText),
    [bulkGuestText]
  );

  const generatedGuestLinks = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    return parsedBulkGuests.names.map((name, idx) => ({
      key: `${idx}-${name.toLowerCase()}`,
      name,
      url: origin
        ? `${origin}/?to=${encodeURIComponent(name)}`
        : `/?to=${encodeURIComponent(name)}`,
    }));
  }, [parsedBulkGuests.names]);

  const copyPlainText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  const handleCopySingleLink = async (key: string, url: string) => {
    await copyPlainText(url);
    setCopiedGuestKey(key);
    window.setTimeout(() => {
      setCopiedGuestKey((curr) => (curr === key ? null : curr));
    }, 2000);
  };

  const handleCopyAllLinks = async () => {
    if (generatedGuestLinks.length === 0) return;
    const text = generatedGuestLinks
      .map((item) => `${item.name}: ${item.url}`)
      .join('\n');
    await copyPlainText(text);
    setCopiedAllLinks(true);
    showToast(`Đã sao chép ${generatedGuestLinks.length} link mời`);
    window.setTimeout(() => setCopiedAllLinks(false), 2000);
  };

  const handleImportGuestFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const extracted = extractNamesFromImportedFile(
          reader.result,
          file.name
        );
        if (!extracted) {
          showToast('File không có dữ liệu tên khách mời');
          return;
        }
        setBulkGuestText((prev) =>
          prev.trim() ? `${prev.trim()}\n${extracted}` : extracted
        );
        const count = parseBulkGuestNames(extracted).names.length;
        showToast(`Đã nhập ${count} tên từ ${file.name}`);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const downloadTextFile = (
    content: string,
    filename: string,
    mimeType: string
  ) => {
    const blob = new Blob([content], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  const handleExportBulkCsv = () => {
    if (generatedGuestLinks.length === 0) return;
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = 'STT,Tên khách mời,Link mời';
    const rows = generatedGuestLinks.map(
      (item, idx) =>
        `${idx + 1},${escapeCsv(item.name)},${escapeCsv(item.url)}`
    );
    downloadTextFile(
      `\uFEFF${[header, ...rows].join('\n')}`,
      'link-moi-nhu-quynh-quang-thinh.csv',
      'text/csv;charset=utf-8'
    );
    showToast('Đã xuất file CSV link khách mời');
  };

  const handleExportBulkTxt = () => {
    if (generatedGuestLinks.length === 0) return;
    const content = generatedGuestLinks
      .map((item) => `${item.name}: ${item.url}`)
      .join('\n');
    downloadTextFile(
      content,
      'link-moi-nhu-quynh-quang-thinh.txt',
      'text/plain;charset=utf-8'
    );
    showToast('Đã xuất file TXT link khách mời');
  };

  // Music Actions
  const handleToggleMusicPreview = async () => {
    setMusicError('');
    const url = draft.music.audioUrl.trim();
    if (!url) {
      setMusicError('Vui lòng nhập URL nhạc nền hoặc tải lên file nhạc trước khi nghe thử.');
      return;
    }

    if (isPreviewPlaying && previewAudioRef.current) {
      previewAudioRef.current.pause();
      setIsPreviewPlaying(false);
      return;
    }

    try {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      const audio = new Audio(url);
      audio.volume = 0.6;
      audio.onended = () => setIsPreviewPlaying(false);
      audio.onerror = () => {
        setIsPreviewPlaying(false);
        setMusicError(
          'Không thể phát file nhạc từ đường dẫn này. Hãy kiểm tra lại URL (.mp3/.m4a/.wav) hoặc quyền truy cập.'
        );
      };
      previewAudioRef.current = audio;
      await audio.play();
      setIsPreviewPlaying(true);
    } catch {
      setIsPreviewPlaying(false);
      setMusicError(
        'Trình duyệt không phát được liên kết âm thanh này. Hãy thử URL trực tiếp đến file .mp3.'
      );
    }
  };

  const handleMusicFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setMusicError('');

    if (file.size > 4.2 * 1024 * 1024) {
      setMusicError(
        'File nhạc lớn hơn 4MB có thể vượt giới hạn lưu trữ trình duyệt. Khuyên dùng URL nhạc trực tiếp nếu lưu không thành công.'
      );
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
        const updatedDraft: WeddingConfigData = {
          ...draft,
          music: {
            title: draft.music.title.trim() || cleanTitle,
            audioUrl: reader.result,
          },
        };
        setDraft(updatedDraft);
        onPublishConfig(updatedDraft);
        showToast('Đã tải & cập nhật nhạc nền');
      }
    };
    reader.readAsDataURL(file);
  };

  // Guestbook Actions
  const handleDeleteWish = (id: string) => {
    const updated = weddingStorage.deleteWish(id);
    setWishes(updated);
    showToast('Đã xóa lời chúc');
  };

  const handleExportWishesExcel = () => {
    if (wishes.length === 0) {
      showToast('Chưa có lời chúc nào để xuất Excel');
      return;
    }

    const rows = wishes.map((wish, idx) => ({
      STT: idx + 1,
      'Tên người gửi': wish.authorName,
      'Lời chúc': wish.message,
      'Thời gian gửi': formatFullDateTime(wish),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 26 },
      { wch: 56 },
      { wch: 22 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sổ Lưu Bút');
    XLSX.writeFile(workbook, 'so-luu-but-nhu-quynh-quang-thinh.xlsx');
    showToast('Đã tải xuống file Excel (.xlsx)');
  };

  const handleTestWebhook = async () => {
    const url = resolveGuestbookWebhookUrl(draft.guestbookWebhookUrl);
    setWebhookTesting(true);
    setWebhookTestResult(null);
    const nextConfig = { ...draft, guestbookWebhookUrl: url };
    setDraft(nextConfig);
    weddingStorage.saveWebhookUrl(url);
    onPublishConfig(nextConfig);
    const result = await weddingStorage.submitGuestbookWishToSheet(
      {
        authorName: testWishAuthor.trim() || 'Kiểm tra kết nối (Test)',
        message:
          testWishMessage.trim() ||
          'Tin nhắn thử nghiệm từ trang quản lý thiệp cưới Như Quỳnh & Quang Thịnh.',
        createdAt: new Date().toISOString(),
        guestInviteName: 'Test từ /edit',
        sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
      },
      url,
      true
    );
    setWebhookTesting(false);
    setWebhookTestResult(result);
    if (result.ok) {
      window.setTimeout(() => {
        void weddingStorage.fetchWishesFromWebhook(url).then((res) => {
          if (res.ok) {
            setWishes(res.wishes);
          }
        });
      }, 600);
    }
  };

  const handleCopyAppsScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = APPS_SCRIPT_SNIPPET;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedScript(true);
    window.setTimeout(() => setCopiedScript(false), 2000);
  };

  const effectiveWebhookUrl = resolveGuestbookWebhookUrl(
    draft.guestbookWebhookUrl
  );
  const envWebhookUrl = (import.meta.env.VITE_GUESTBOOK_WEBHOOK_URL || '').trim();
  const webhookSourceLabel = (() => {
    if (
      effectiveWebhookUrl !== DEFAULT_GUESTBOOK_WEBHOOK_URL &&
      effectiveWebhookUrl !== envWebhookUrl
    ) {
      return 'URL tùy chỉnh trong /edit';
    }
    if (envWebhookUrl && effectiveWebhookUrl === envWebhookUrl) {
      return 'Biến môi trường VITE_GUESTBOOK_WEBHOOK_URL';
    }
    return 'URL mặc định gắn sẵn trong code';
  })();

  const handleCopyWebhookUrl = async () => {
    try {
      await navigator.clipboard.writeText(effectiveWebhookUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = effectiveWebhookUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedWebhookUrl(true);
    window.setTimeout(() => setCopiedWebhookUrl(false), 2000);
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
                Quản lý thông tin, link mời cá nhân hóa, nhạc nền &amp; sổ lưu bút
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {statusMessage && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#5C0A14]/20 bg-[#FFFDF9] px-3 py-1 text-xs font-medium text-[#5C0A14]"
              >
                <Check className="h-3.5 w-3.5 text-[#5C0A14]" />
                <span>{statusMessage}</span>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/25 bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>
                {confirmReset ? 'Bấm lại để xác nhận' : 'Khôi phục mặc định'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveAndPublish(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/35 bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14] hover:bg-[#FAF6F0]"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Lưu Thay Đổi</span>
            </button>

            <button
              type="button"
              onClick={() => handleSaveAndPublish(false)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#5C0A14] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Lưu &amp; Xem Thiệp</span>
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
              { id: 'guests', label: 'Khách Mời & Link Mời', icon: Users },
              { id: 'music', label: 'Nhạc Nền', icon: Music },
              {
                id: 'guestbook',
                label: `Sổ Lưu Bút & Excel (${wishes.length})`,
                icon: BookOpen,
              },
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
              </div>
            </section>

            {/* Schedule & Venue */}
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Thời Gian, Địa Điểm &amp; Lời Cảm Ơn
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
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Lời nhắn trong khung Gửi Trao Thành Ý (cuối thiệp)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.thankYouMessage}
                    onChange={(e) =>
                      setDraft({ ...draft, thankYouMessage: e.target.value })
                    }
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

        {/* TAB 2: TẠO LINK KHÁCH MỜI HÀNG LOẠT */}
        {activeTab === 'guests' && (
          <div className="space-y-6">
            <section className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                    Tạo Link Khách Mời Hàng Loạt
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#7C3A42]">
                    Dán danh sách tên khách mời (mỗi dòng 1 tên, hoặc ngăn cách bằng dấu phẩy / chấm phẩy) hoặc nhập từ file{' '}
                    <code className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[#5C0A14]">
                      .txt
                    </code>{' '}
                    /{' '}
                    <code className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[#5C0A14]">
                      .csv
                    </code>
                    . Hệ thống tự lọc trùng, bỏ dòng trống và tạo nhanh link{' '}
                    <code className="rounded bg-[#F5EFE6] px-1.5 py-0.5 text-[#5C0A14]">
                      /?to=...
                    </code>{' '}
                    gọn nhẹ, không lưu trữ lâu dài.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-[#5C0A14]/15 bg-[#F5EFE6] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="bulk-guest-names" className={labelClass}>
                    Danh sách tên khách mời
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Import file .TXT / .CSV</span>
                      <input
                        type="file"
                        accept=".txt,.csv,text/plain,text/csv"
                        onChange={handleImportGuestFile}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setBulkGuestText(
                          'Anh Minh\nGia Đình Chị Lan\nNhóm Bạn Đại Học'
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#5C0A14]/20 bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#7C3A42] transition-colors hover:border-[#5C0A14] hover:text-[#5C0A14]"
                    >
                      <span>Điền mẫu nhanh</span>
                    </button>

                    {bulkGuestText.trim() && (
                      <button
                        type="button"
                        onClick={() => setBulkGuestText('')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#5C0A14]/20 bg-transparent px-3 py-1.5 text-xs font-medium text-[#7C3A42] transition-colors hover:border-[#5C0A14] hover:text-[#5C0A14]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa trắng</span>
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  id="bulk-guest-names"
                  rows={6}
                  value={bulkGuestText}
                  onChange={(e) => setBulkGuestText(e.target.value)}
                  placeholder={
                    'Ví dụ:\nAnh Minh\nGia Đình Chị Lan\nBạn Thảo, Anh Quân; Nhóm Bạn Đại Học'
                  }
                  className={`${inputClass} mt-0 resize-y leading-relaxed`}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-[#7C3A42]">
                    Đã nhận diện{' '}
                    <strong className="font-semibold text-[#5C0A14]">
                      {generatedGuestLinks.length}
                    </strong>{' '}
                    tên hợp lệ
                    {parsedBulkGuests.duplicateCount > 0 && (
                      <span>
                        {' '}
                        (đã tự động lọc bỏ {parsedBulkGuests.duplicateCount} tên trùng)
                      </span>
                    )}
                    .
                  </p>

                  {generatedGuestLinks.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyAllLinks()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#5C0A14] px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
                      >
                        {copiedAllLinks ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Đã sao chép tất cả</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy tất cả link</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleExportBulkCsv}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Xuất CSV</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportBulkTxt}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>Xuất TXT</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Generated Bulk Links Table */}
              <div className="mt-6">
                {generatedGuestLinks.length === 0 ? (
                  <p className="rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] py-8 text-center text-sm text-[#7C3A42]">
                    Dán danh sách tên hoặc nhập file .txt / .csv ở trên để tạo link mời hàng loạt ngay lập tức.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-[#5C0A14]/18 bg-[#FFFDF9]">
                    <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#5C0A14]/15 bg-[#F5EFE6] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C0A14]">
                          <th className="w-14 px-4 py-3 text-center">STT</th>
                          <th className="w-52 px-4 py-3">Tên khách mời</th>
                          <th className="px-4 py-3">Link mời (?to=...)</th>
                          <th className="w-44 px-4 py-3 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#5C0A14]/10">
                        {generatedGuestLinks.map((item, idx) => {
                          const isCopied = copiedGuestKey === item.key;
                          return (
                            <tr
                              key={item.key}
                              className="transition-colors hover:bg-[#FAF6F0]/60"
                            >
                              <td className="px-4 py-3 text-center text-xs font-medium text-[#7C3A42] tabular-nums">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3 font-serif text-base font-semibold text-[#5C0A14]">
                                {item.name}
                              </td>
                              <td className="px-4 py-3">
                                <p
                                  title={item.url}
                                  className="max-w-[320px] truncate rounded border border-[#5C0A14]/12 bg-[#F5EFE6]/80 px-2.5 py-1.5 font-mono text-[11px] text-[#5C0A14]/85 select-all"
                                >
                                  {item.url}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleCopySingleLink(item.key, item.url)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#5C0A14]/30 bg-[#FAF6F0] px-2.5 py-1.5 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
                                  >
                                    {isCopied ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Đã chép</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      onPublishConfig(draft);
                                      onPreviewGuestInvitation(item.name);
                                    }}
                                    title="Mở xem thử thiệp mời"
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#5C0A14] px-2.5 py-1.5 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    <span>Mở thử</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: NHẠC NỀN */}
        {activeTab === 'music' && (
          <div className="space-y-6">
            <section className={cardClass}>
              <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Cài Đặt Nhạc Nền Thiệp Cưới
              </h2>
              <p className="mt-1 text-xs text-[#7C3A42]">
                Dán đường dẫn file nhạc (.mp3, .m4a, .wav) hoặc tải file nhạc từ thiết bị lên. Bạn có thể nghe thử trực tiếp và lưu để cập nhật ngay cho nút phát nhạc trên thiệp.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Tên bài hát hiển thị</label>
                  <input
                    type="text"
                    value={draft.music.title}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        music: { ...draft.music, title: e.target.value },
                      })
                    }
                    placeholder="Ví dụ: Chỉ Cần Có Nhau"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    URL file nhạc nền (.mp3 / .m4a / đường dẫn nội bộ)
                  </label>
                  <input
                    type="text"
                    value={draft.music.audioUrl}
                    onChange={(e) => {
                      setMusicError('');
                      setDraft({
                        ...draft,
                        music: { ...draft.music, audioUrl: e.target.value },
                      });
                    }}
                    placeholder="https://.../wedding-song.mp3"
                    className={inputClass}
                  />
                </div>
              </div>

              {musicError && (
                <p
                  role="alert"
                  className="mt-3 rounded-md border border-[#6B0F1A]/30 bg-[#FFFDF9] px-3.5 py-2 text-xs text-[#6B0F1A]"
                >
                  {musicError}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleToggleMusicPreview()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#5C0A14]/35 bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14] hover:bg-[#F5EFE6]"
                >
                  {isPreviewPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" />
                      <span>Dừng nghe thử</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Nghe thử trực tiếp</span>
                    </>
                  )}
                </button>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#5C0A14]/30 bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Chọn file nhạc từ máy</span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleMusicFileUpload}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    if (previewAudioRef.current) {
                      previewAudioRef.current.pause();
                      setIsPreviewPlaying(false);
                    }
                    setMusicError('');
                    const nextDraft = {
                      ...draft,
                      music: { ...DEFAULT_WEDDING_CONFIG.music },
                    };
                    setDraft(nextDraft);
                    onPublishConfig(nextDraft);
                    showToast('Đã khôi phục bài hát mặc định');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/20 bg-transparent px-3.5 py-2 text-xs font-medium text-[#7C3A42] hover:border-[#5C0A14]/45 hover:text-[#5C0A14]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Khôi phục mặc định</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSaveAndPublish(
                      true,
                      'Đã lưu & cập nhật nhạc nền cho thiệp'
                    )
                  }
                  className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#5C0A14] px-5 py-2 text-xs font-semibold text-[#FAF6F0] hover:bg-[#6B0F1A]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Lưu Nhạc Nền</span>
                </button>
              </div>

              <div className="mt-5 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] p-4 text-xs text-[#7C3A42]">
                <p>
                  <strong className="font-semibold text-[#5C0A14]">
                    Bài hát đang áp dụng:
                  </strong>{' '}
                  {draft.music.title || 'Chưa đặt tên'}
                </p>
                <p className="mt-1 truncate">
                  <strong className="font-semibold text-[#5C0A14]">Nguồn phát:</strong>{' '}
                  {draft.music.audioUrl
                    ? draft.music.audioUrl.startsWith('data:')
                      ? 'File âm thanh đã tải lên từ thiết bị'
                      : draft.music.audioUrl
                    : 'Giai điệu piano mặc định'}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: SỔ LƯU BÚT, EXCEL & GOOGLE SHEETS WEBHOOK */}
        {activeTab === 'guestbook' && (
          <div className="space-y-6">
            {/* Wishes Table & Excel Export */}
            <section className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                    Danh Sách Lời Chúc Sổ Lưu Bút ({wishes.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-[#7C3A42]">
                    Xem toàn bộ lời chúc đã gửi, xóa tin nhắn không phù hợp hoặc xuất ra file Excel (.xlsx) chuẩn tiếng Việt.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const url = resolveGuestbookWebhookUrl(
                        draft.guestbookWebhookUrl
                      );
                      void weddingStorage
                        .fetchWishesFromWebhook(url)
                        .then((res) => {
                          setWishes(res.wishes);
                          showToast(
                            res.ok
                              ? 'Đã đồng bộ danh sách lời chúc từ Google Sheets'
                              : 'Đã làm mới danh sách lời chúc từ bộ nhớ cục bộ'
                          );
                        });
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/28 bg-[#FFFDF9] px-3.5 py-2 text-xs font-medium text-[#5C0A14] hover:border-[#5C0A14]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Làm mới</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportWishesExcel}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#5C0A14] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Xuất file Excel (.xlsx)</span>
                  </button>
                </div>
              </div>

              {wishes.length === 0 ? (
                <div className="mt-6 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] p-8 text-center">
                  <p className="text-sm text-[#7C3A42]">
                    Hiện chưa có lời chúc nào trong Sổ Lưu Bút.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setWishes(weddingStorage.resetSeedWishes());
                      showToast('Đã khôi phục lời chúc mẫu');
                    }}
                    className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14]/30 px-3.5 py-1.5 text-xs font-medium text-[#5C0A14] hover:bg-[#F5EFE6]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Khôi phục lời chúc mẫu</span>
                  </button>
                </div>
              ) : (
                <div className="mt-5 overflow-x-auto rounded-lg border border-[#5C0A14]/18 bg-[#FFFDF9]">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#5C0A14]/15 bg-[#F5EFE6] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5C0A14]">
                        <th className="w-14 px-4 py-3 text-center">STT</th>
                        <th className="w-48 px-4 py-3">Tên người gửi</th>
                        <th className="px-4 py-3">Lời chúc</th>
                        <th className="w-44 px-4 py-3">Thời gian gửi</th>
                        <th className="w-20 px-4 py-3 text-center">Xóa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#5C0A14]/10">
                      {wishes.map((wish, idx) => (
                        <tr
                          key={wish.id}
                          className="transition-colors hover:bg-[#FAF6F0]/60"
                        >
                          <td className="px-4 py-3 text-center text-xs font-medium text-[#7C3A42] tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-3 font-serif text-base font-semibold text-[#5C0A14]">
                            {wish.authorName}
                          </td>
                          <td className="px-4 py-3 text-xs sm:text-sm leading-relaxed text-[#3F0A11]">
                            {wish.message}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#7C3A42] tabular-nums">
                            {formatFullDateTime(wish)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteWish(wish.id)}
                              aria-label={`Xoá lời chúc của ${wish.authorName}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#5C0A14]/20 text-[#7C3A42] transition-colors hover:bg-[#5C0A14] hover:text-[#FAF6F0]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Google Apps Script Webhook Config */}
            <section className={cardClass}>
              <h3 className="font-serif text-2xl font-semibold text-[#5C0A14]">
                Đồng Bộ Sổ Lưu Bút Sang Google Sheets (Google Apps Script)
              </h3>
              <p className="mt-1 text-xs text-[#7C3A42]">
                Khi điền Webhook URL bên dưới và lưu lại, mọi lời chúc mới khách gửi từ bất kỳ thiết bị nào sẽ tự động được ghi trực tiếp thành một dòng mới trong Google Sheet của bạn.
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label className={labelClass}>
                    Google Apps Script Webhook URL
                  </label>
                  <input
                    type="url"
                    value={draft.guestbookWebhookUrl}
                    onChange={(e) => {
                      setWebhookTestResult(null);
                      setDraft({
                        ...draft,
                        guestbookWebhookUrl: e.target.value,
                      });
                    }}
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const resolvedUrl = resolveGuestbookWebhookUrl(
                        draft.guestbookWebhookUrl
                      );
                      const nextDraft = {
                        ...draft,
                        guestbookWebhookUrl: resolvedUrl,
                      };
                      setDraft(nextDraft);
                      weddingStorage.saveWebhookUrl(resolvedUrl);
                      onPublishConfig(nextDraft);
                      showToast('Đã lưu Google Apps Script Webhook URL');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#5C0A14] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] hover:bg-[#6B0F1A]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Lưu Webhook</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 rounded-md border border-[#5C0A14]/18 bg-[#FFFDF9] p-3.5 text-[11px] leading-relaxed text-[#7C3A42] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-semibold text-[#5C0A14]">
                      URL Webhook đang sử dụng thực tế:
                    </strong>
                    <span className="rounded-full border border-[#5C0A14]/20 bg-[#FAF6F0] px-2.5 py-0.5 text-[10px] font-semibold text-[#5C0A14]">
                      {webhookSourceLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyWebhookUrl()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#5C0A14]/25 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#5C0A14] transition-colors hover:border-[#5C0A14]"
                  >
                    {copiedWebhookUrl ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Đã sao chép URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy URL Webhook</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="rounded border border-[#5C0A14]/12 bg-[#F5EFE6]/70 px-2.5 py-1.5 font-mono text-[11px] text-[#3F0A11] break-all select-all">
                  {effectiveWebhookUrl}
                </p>
                <p>
                  <strong className="font-semibold text-[#5C0A14]">Thứ tự ưu tiên:</strong>{' '}
                  (1) URL lưu trong <code>/edit</code> &rarr; (2) Biến môi trường <code>VITE_GUESTBOOK_WEBHOOK_URL</code> &rarr; (3) URL Google Apps Script mặc định gắn sẵn.
                </p>
              </div>

              {/* Dedicated Google Sheets Test Sandbox */}
              <div className="mt-5 rounded-lg border border-[#5C0A14]/18 bg-[#F5EFE6]/70 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
                    Chế Độ Kiểm Tra Kết Nối Thực Tế
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleTestWebhook()}
                    disabled={webhookTesting}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#5C0A14] bg-[#5C0A14] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#6B0F1A] disabled:opacity-55"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {webhookTesting
                        ? 'Đang gửi kiểm tra...'
                        : 'Gửi test lời chúc sang Google Sheets'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Tên người gửi mẫu</label>
                    <input
                      type="text"
                      value={testWishAuthor}
                      onChange={(e) => setTestWishAuthor(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Lời chúc mẫu</label>
                    <input
                      type="text"
                      value={testWishMessage}
                      onChange={(e) => setTestWishMessage(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                {webhookTestResult && (
                  <div
                    role="status"
                    className={`rounded-md border px-3.5 py-3 text-xs leading-relaxed ${
                      webhookTestResult.ok
                        ? 'border-emerald-700/30 bg-emerald-50/80 text-emerald-950'
                        : 'border-[#8B1A2B]/35 bg-[#FFF4F4] text-[#5C0A14]'
                    }`}
                  >
                    <p className="font-semibold">
                      {webhookTestResult.ok
                        ? 'Đã gửi test lời chúc sang Google Sheets thành công'
                        : `Gửi thất bại${
                            webhookTestResult.statusCode
                              ? ` (HTTP ${webhookTestResult.statusCode})`
                              : ''
                          }`}
                    </p>
                    <p className="mt-1">
                      {webhookTestResult.ok
                        ? 'Yêu cầu POST (mode: no-cors, tương thích redirect 302 của Google Apps Script) đã hoàn tất không gặp lỗi mạng. Hãy kiểm tra dòng dữ liệu mới trong Google Sheet của bạn.'
                        : webhookTestResult.errorMessage}
                    </p>
                    {webhookTestResult.responseText && (
                      <p className="mt-1.5 rounded bg-black/5 px-2 py-1 font-mono text-[11px] break-all">
                        Chi tiết: {webhookTestResult.responseText}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Concise 4-step guide */}
              <div className="mt-6 rounded-lg border border-[#5C0A14]/15 bg-[#FFFDF9] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C0A14]">
                    Hướng Dẫn Tạo Apps Script Trong 4 Bước
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleCopyAppsScript()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#5C0A14]/25 bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#5C0A14] hover:border-[#5C0A14]"
                  >
                    {copiedScript ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Đã sao chép mã</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Sao chép code mẫu</span>
                      </>
                    )}
                  </button>
                </div>

                <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#5C0A14]/88">
                  <li>
                    Mở Google Sheets tạo bảng tính mới, vào menu{' '}
                    <strong>Tiện ích mở rộng (Extensions) &rarr; Apps Script</strong>.
                  </li>
                  <li>
                    Xóa mã mặc định và dán đoạn mã mẫu bên dưới vào, sau đó nhấn{' '}
                    <strong>Lưu (Ctrl + S)</strong>.
                  </li>
                  <li>
                    Nhấn <strong>Triển khai (Deploy) &rarr; Tùy chọn triển khai mới (New deployment)</strong>, chọn loại{' '}
                    <strong>Ứng dụng web (Web app)</strong>, đặt quyền truy cập{' '}
                    <em>Người có quyền truy cập (Who has access)</em> là{' '}
                    <strong>Bất kỳ ai (Anyone)</strong> rồi nhấn Triển khai.
                  </li>
                  <li>
                    Sao chép đường dẫn <strong>Web app URL</strong> (dạng{' '}
                    <code>https://script.google.com/macros/s/.../exec</code>), dán vào ô phía trên và bấm{' '}
                    <strong>Lưu Webhook</strong>.
                  </li>
                </ol>

                <pre className="overflow-x-auto rounded-md border border-[#5C0A14]/15 bg-[#F5EFE6] p-3 text-[11px] leading-relaxed text-[#3F0A11]">
                  <code>{APPS_SCRIPT_SNIPPET}</code>
                </pre>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
