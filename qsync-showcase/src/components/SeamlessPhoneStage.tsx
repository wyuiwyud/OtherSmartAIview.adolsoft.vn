import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  MessageSquareText,
  Monitor,
  QrCode,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { MailNote } from './MailNote';

interface ActMeta {
  id: string;
  range: [number, number];
  rangeLabel: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  honestNote: string;
}

const ACTS: ActMeta[] = [
  {
    id: 'act-1',
    range: [0, 0.15],
    rangeLabel: '0–15%',
    shortLabel: 'Pull-to-Wi-Fi',
    eyebrow: 'Cảnh 01 · Pull-to-Wi-Fi',
    title: 'Kéo nhẹ thanh thông báo, chạm bật Wi-Fi tại bàn',
    description:
      'Không cần hỏi mật khẩu hay tìm mã QR dán bàn dễ bong tróc. Điểm chạm khởi đầu từ thao tác quen thuộc nhất trên điện thoại.',
    honestNote: 'Điểm vào chính là mạng Wi-Fi nội bộ; khách luôn có thể từ chối hoặc gọi nhân viên hỗ trợ.',
  },
  {
    id: 'act-2',
    range: [0.15, 0.3],
    rangeLabel: '15–30%',
    shortLabel: 'Khách quen',
    eyebrow: 'Cảnh 02 · Unlock & Returning Guest Alert',
    title: 'Ghi nhận phiên/IP nội bộ, báo “Khách quen / Đơn ưu tiên”',
    description:
      'Khi thiết bị kết nối thành công và khách chọn opt-in, hệ thống ghi nhận phiên nội bộ tại bàn và gửi thông báo nhẹ sang phía phục vụ.',
    honestNote:
      'Minh bạch kỹ thuật: không hứa nhận diện khách quen 100% mọi máy — chỉ hoạt động trên cơ chế ghi nhận phiên/IP nội bộ + opt-in + lối thoát dự phòng.',
  },
  {
    id: 'act-3',
    range: [0.3, 0.5],
    rangeLabel: '30–50%',
    shortLabel: 'E-Menu',
    eyebrow: 'Cảnh 03 · Detailed E-Menu',
    title: 'Thực đơn chi tiết mở ra gọn gàng, combo & hết món real-time',
    description:
      'Món chính, gợi ý combo tiết chế và trạng thái tạm hết hàng cập nhật theo bếp. Giao diện chữ rõ, độ tương phản cao, thao tác một tay dễ dàng.',
    honestNote: 'Nếu trình duyệt không tự bật portal, ngay trên màn hình luôn có nút đường lui mở menu thủ công.',
  },
  {
    id: 'act-4',
    range: [0.5, 0.7],
    rangeLabel: '50–70%',
    shortLabel: 'Multi-Point',
    eyebrow: 'Cảnh 04 · Multi-Point Dispatch',
    title: 'Đơn chạy song song sang Bếp (KDS), Thu ngân và Màn hình chờ',
    description:
      'Chốt đơn 1 lần là đồng bộ tức thì tới đúng điểm nhận. Mỗi phiếu gắn Idempotency Key riêng để tránh lặp đơn khi khách bấm nhầm hoặc mạng chập chờn.',
    honestNote: 'Thời gian chờ trên màn hình chờ tự cập nhật theo số phiếu thực tế trong bếp.',
  },
  {
    id: 'act-5',
    range: [0.7, 0.88],
    rangeLabel: '70–88%',
    shortLabel: 'AI & MAIL',
    eyebrow: 'Cảnh 05 · AI Engine & Phân bổ thực đơn',
    title: 'AI phân bổ thực đơn theo công suất bếp, nối liền lưới dự phòng MAIL',
    description:
      'AI Engine tự động đẩy món ra nhanh khi bếp quá tải, hạ tạm món lâu, gợi ý upsell đúng ngữ cảnh và gắn cờ ưu tiên cho khách quen đã opt-in — đồng thời nối trực tiếp sang MAIL (web nhân viên bấm hộ, mẫu Zalo bot đẩy máy in, chống trùng đơn).',
    honestNote: 'Mọi mô phỏng AI alert, Zalo bot và máy in nhiệt trong showcase đang chạy cục bộ (mock).',
  },
  {
    id: 'act-6',
    range: [0.88, 1.01],
    rangeLabel: '88–100%',
    shortLabel: 'Bill & QR',
    eyebrow: 'Cảnh 06 · Bill & Payment',
    title: 'Hóa đơn hoàn tất, linh hoạt QR trả trước hoặc QR trả sau',
    description:
      'Hoàn tất trải nghiệm với bill minh bạch, khách tự chọn quét QR trả trước để khớp đơn ngay hoặc trả sau để nhân viên hỗ trợ gộp bàn cuối bữa.',
    honestNote: 'VietQR hiển thị dưới dạng SVG mô phỏng cục bộ, không gọi cổng thanh toán thật.',
  },
];

function MockQR({ seedText }: { seedText: string }) {
  const seed = seedText.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
  const rects = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const on = corner
        ? r === 0 || r === 2 || r === 6 || r === 8 || c === 0 || c === 2 || c === 6 || c === 8 || (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1)
        : (seed + r * 11 + c * 7) % 2 === 0;
      if (on) {
        rects.push(<rect key={`${r}-${c}`} x={c * 10 + 5} y={r * 10 + 5} width={8} height={8} rx={1.5} fill="#141413" />);
      }
    }
  }
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24 rounded-lg bg-white p-1.5 border border-[#E0DCD2]" role="img" aria-label="Mã VietQR mô phỏng">
      {rects}
    </svg>
  );
}

interface SeamlessPhoneStageProps {
  enableEffects: boolean;
  reducedMotion: boolean;
  onJumpToPilot: () => void;
}

export function SeamlessPhoneStage({ enableEffects, reducedMotion, onJumpToPilot }: SeamlessPhoneStageProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const ambientMountRef = useRef<HTMLDivElement | null>(null);
  const ambientCtrlRef = useRef<{ setProgress: (p: number) => void; setReducedMotion: (r: boolean) => void; dispose: () => void } | null>(null);

  const [progress, setProgress] = useState(0);
  const [payMode, setPayMode] = useState<'prepaid' | 'postpaid'>('prepaid');
  const [showErrorFallback, setShowErrorFallback] = useState(false);
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [ambientError, setAmbientError] = useState(false);
  const [duplicateBlocked, setDuplicateBlocked] = useState(0);

  // Determine current act strictly from native scroll progress (0–1)
  const activeActIndex = useMemo(() => {
    const idx = ACTS.findIndex((a) => progress >= a.range[0] && progress < a.range[1]);
    return idx === -1 ? ACTS.length - 1 : idx;
  }, [progress]);

  const currentAct = ACTS[activeActIndex];

  // Passive native scroll listener — ZERO scrolljacking
  useEffect(() => {
    let ticking = false;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
      ambientCtrlRef.current?.setProgress(clamped);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Optional lightweight 3D ambient backdrop (lazy-loaded & disposed)
  useEffect(() => {
    if (!enableEffects || ambientError || !ambientMountRef.current) return;
    let cancelled = false;
    const el = ambientMountRef.current;

    import('../three/ambientLightScene').then(({ mountAmbientLightScene }) => {
      if (cancelled || !el) return;
      const ctrl = mountAmbientLightScene(el, () => setAmbientError(true));
      ctrl.setReducedMotion(reducedMotion);
      ctrl.setProgress(progress);
      ambientCtrlRef.current = ctrl;
    });

    return () => {
      cancelled = true;
      ambientCtrlRef.current?.dispose();
      ambientCtrlRef.current = null;
    };
  }, [enableEffects, ambientError]);

  useEffect(() => {
    ambientCtrlRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const jumpToAct = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const mid = (ACTS[idx].range[0] + Math.min(ACTS[idx].range[1], 1)) / 2;
    const targetY = el.offsetTop + scrollable * mid;
    window.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleRestart = () => {
    setShowErrorFallback(false);
    setDuplicateBlocked(0);
    jumpToAct(0);
  };

  const zaloSample = `[QSYNC-MAIL] Bàn 04 | ${payMode === 'prepaid' ? 'ĐÃ CK (MOCK)' : 'TRẢ SAU'}\nKEY: QS-B04-7A2K\n- 1x Cà phê muối Signature\n- 1x Croissant bơ Pháp (Combo)\nTổng: 70.000đ\n#IN_BEP #UU_TIEN`;

  const copyZalo = async () => {
    try {
      await navigator.clipboard.writeText(zaloSample);
    } catch {
      // ignore if clipboard unavailable
    }
    setCopiedZalo(true);
    setTimeout(() => setCopiedZalo(false), 1800);
  };

  // Sub-progress inside Act 1 (0 -> 1) for Pull-to-Wi-Fi shade animation
  const pullRatio = activeActIndex === 0 ? Math.min(1, progress / 0.14) : 1;

  return (
    <section
      ref={sectionRef}
      id="story"
      aria-label="Hành trình 6 bước Q-SYNC và MAIL"
      className="relative border-b border-[#E0DCD2] bg-[#F6F4EF]"
      style={{ minHeight: '420vh' }}
    >
      {/* Sticky full-viewport editorial stage (Native scroll drives progress) */}
      <div className="sticky top-0 flex min-h-screen w-full flex-col justify-center overflow-hidden pt-16 pb-6">
        {/* Optional subtle 3D ambient sculpture */}
        {enableEffects && !ambientError && (
          <div
            ref={ambientMountRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-65"
          />
        )}

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
          {/* Thin top scroll progress hairline */}
          <div className="mb-5 flex items-center justify-between gap-4 sm:mb-7">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {ACTS.map((act, idx) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => jumpToAct(idx)}
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-1 text-xs font-medium transition ${
                    idx === activeActIndex
                      ? 'border-[#0F6A62] text-[#141413]'
                      : 'border-transparent text-[#78756E] hover:text-[#141413]'
                  }`}
                >
                  <span className="font-mono text-[10px] mr-1">{act.rangeLabel}</span>
                  <span className="hidden sm:inline">{act.shortLabel}</span>
                </button>
              ))}
            </div>
            <span className="shrink-0 font-mono text-xs text-[#5C5A55]">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            {/* LEFT: Editorial Story Copy (Real HTML, high contrast) */}
            <div className="order-2 lg:order-1 lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#0F6A62]">
                {currentAct.eyebrow}
              </p>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#141413] leading-[1.15] sm:text-4xl lg:text-[2.6rem]">
                {currentAct.title}
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#42403C] sm:text-base">
                {currentAct.description}
              </p>

              {/* Honest technical note */}
              <p className="mt-5 border-l-2 border-[#0F6A62]/45 pl-4 text-xs leading-relaxed text-[#5C5A55] sm:text-sm">
                {currentAct.honestNote}
              </p>

              {/* Subtle action row */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                {activeActIndex < ACTS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => jumpToAct(activeActIndex + 1)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-semibold text-[#F6F4EF] transition hover:bg-[#0F6A62]"
                  >
                    Bước tiếp theo
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onJumpToPilot}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0F6A62] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0B534C]"
                  >
                    Đăng ký khảo sát Pilot
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowErrorFallback((v) => !v)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#0F6A62] underline underline-offset-4 hover:text-[#141413]"
                >
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {showErrorFallback ? 'Đóng mô phỏng đường lui' : 'Mô phỏng lỗi & đường lui'}
                </button>

                {activeActIndex > 0 && (
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5A55] hover:text-[#141413]"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    Chạy lại
                  </button>
                )}
              </div>

              {/* Inline Fallback Drawer when user triggers error simulation */}
              {showErrorFallback && (
                <div className="mt-5 rounded-2xl border border-[#D8D3C8] bg-white p-4 text-xs text-[#141413] shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#0F6A62]">
                      Đường lui dự phòng <MailNote /> (mô phỏng cục bộ)
                    </span>
                    <button
                      type="button"
                      onClick={() => setDuplicateBlocked((n) => n + 1)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#ECE8DF] px-2.5 py-1 text-[11px] font-medium hover:bg-[#E0DCD2]"
                    >
                      <KeyRound className="h-3 w-3 text-[#0F6A62]" aria-hidden="true" />
                      Thử gửi trùng {duplicateBlocked > 0 ? `(đã chặn ${duplicateBlocked})` : ''}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F6F4EF] p-3 font-mono text-[11px] text-[#141413]">
                    {zaloSample}
                  </pre>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#5C5A55]">
                    <span>Web nhân viên bấm hộ &amp; QR dự phòng luôn sẵn sàng.</span>
                    <button
                      type="button"
                      onClick={copyZalo}
                      className="inline-flex items-center gap-1 font-semibold text-[#0F6A62]"
                    >
                      {copiedZalo ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedZalo ? 'Đã chép' : 'Chép mẫu'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Single Central Phone Stage */}
            <div className="order-1 flex justify-center lg:order-2 lg:col-span-6">
              <div className="relative w-full max-w-[300px] sm:max-w-[330px]">
                {/* Phone hardware bezel — warm graphite to match Editorial Light */}
                <div className="rounded-[2.6rem] border-[7px] border-[#1F1F1D] bg-[#141413] p-2 shadow-[0_30px_80px_-24px_rgba(20,20,19,0.28)]">
                  {/* Dynamic Island / Speaker */}
                  <div className="mx-auto mb-2 h-4 w-20 rounded-full bg-[#1F1F1D]" aria-hidden="true" />

                  {/* Phone Screen Surface */}
                  <div className="relative h-[430px] overflow-hidden rounded-[2rem] bg-[#FBFAF7] text-[#141413] sm:h-[490px]">
                    {/* Status bar */}
                    <div className="flex items-center justify-between px-5 pt-3 pb-2 font-mono text-[10px] text-[#5C5A55]">
                      <span>21:42</span>
                      <span className="flex items-center gap-1.5">
                        <Wifi
                          className={`h-3 w-3 transition-colors ${
                            activeActIndex >= 1 || pullRatio > 0.65 ? 'text-[#0F6A62]' : 'text-[#A8A49B]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>5G</span>
                      </span>
                    </div>

                    {/* ACT 1 (0-15%): Pull-to-Wi-Fi */}
                    {activeActIndex === 0 && (
                      <div className="relative flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        {/* Notification Shade pulling down with scroll */}
                        <div
                          className="rounded-2xl border border-[#E0DCD2] bg-white p-4 shadow-lg transition-transform duration-300"
                          style={{
                            transform: `translateY(${reducedMotion ? 0 : Math.min(1, pullRatio * 1.15) * 6 - 10}px)`,
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium text-[#5C5A55]">Trung tâm điều khiển</span>
                            <span className="font-mono text-[10px] text-[#0F6A62]">Bước 1</span>
                          </div>
                          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F6F4EF] p-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                                  pullRatio > 0.55
                                    ? 'bg-[#0F6A62] text-white'
                                    : 'bg-[#E0DCD2] text-[#5C5A55]'
                                }`}
                              >
                                <Wifi className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div>
                                <p className="text-xs font-semibold text-[#141413]">QSYNC_GUEST_WIFI</p>
                                <p className="text-[10px] text-[#5C5A55]">
                                  {pullRatio > 0.55 ? 'Đang kết nối...' : 'Chạm để bật Wi-Fi'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Animated finger indicator */}
                        <div className="flex flex-col items-center justify-center py-6">
                          <div className="relative flex h-14 w-14 items-center justify-center">
                            <span className="absolute inset-0 rounded-full bg-[#0F6A62]/15 animate-signal-soft" />
                            <div className="h-9 w-9 rounded-full border-2 border-[#0F6A62] bg-white shadow-md animate-finger-pull" />
                          </div>
                          <p className="mt-3 text-center text-xs text-[#5C5A55]">
                            Kéo thanh thông báo xuống để bật Wi-Fi
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#ECE8DF] px-3.5 py-2.5 text-center text-[11px] text-[#42403C]">
                          Bình thường trên màn hình khóa — chưa cần cài app
                        </div>
                      </div>
                    )}

                    {/* ACT 2 (15-30%): Unlock & Returning Guest Alert */}
                    {activeActIndex === 1 && (
                      <div className="flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 rounded-2xl border border-[#0F6A62]/25 bg-[#E6F0EE] p-3.5">
                            <Bell className="h-5 w-5 shrink-0 text-[#0F6A62]" aria-hidden="true" />
                            <div>
                              <p className="text-xs font-bold text-[#0F6A62]">Khách quen / Đơn ưu tiên</p>
                              <p className="text-[11px] text-[#2F3E3B]">
                                Gửi cảnh báo nhẹ sang máy phục vụ
                              </p>
                            </div>
                          </div>

                          <div className="rounded-2xl border border-[#E0DCD2] bg-white p-4">
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#5C5A55]">
                              Phiên nội bộ ghi nhận (MOCK)
                            </p>
                            <div className="mt-2.5 space-y-2 text-xs">
                              <div className="flex justify-between">
                                <span className="text-[#5C5A55]">Vị trí bàn</span>
                                <span className="font-semibold">Bàn 04 · Khu cửa sổ</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#5C5A55]">IP nội bộ</span>
                                <span className="font-mono">10.24.0.14</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#5C5A55]">Đồng ý (opt-in)</span>
                                <span className="font-semibold text-[#0F6A62]">Khách cho phép</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="rounded-xl bg-[#F6F4EF] p-3 text-[11px] leading-relaxed text-[#5C5A55]">
                          Lưu ý trung thực: Không hứa nhận diện 100% mọi thiết bị; luôn có lối thoát gọi nhân viên trực tiếp.
                        </p>
                      </div>
                    )}

                    {/* ACT 3 (30-50%): Detailed E-Menu */}
                    {activeActIndex === 2 && (
                      <div className="flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#0F6A62]">
                              E-Menu · Bàn 04
                            </span>
                            <span className="text-[11px] text-[#5C5A55]">Ca trưa</span>
                          </div>
                          <h4 className="mt-1 text-lg font-bold text-[#141413]">Gọi món 1 chạm</h4>

                          <div className="mt-3.5 space-y-2.5">
                            <div className="flex items-center justify-between rounded-xl border border-[#E0DCD2] bg-white p-3">
                              <div>
                                <p className="text-xs font-bold text-[#141413]">Cà phê muối Signature</p>
                                <p className="font-mono text-[11px] text-[#0F6A62]">42.000đ</p>
                              </div>
                              <span className="rounded-full bg-[#0F6A62] px-2.5 py-1 text-[10px] font-semibold text-white">
                                Đã chọn
                              </span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-[#0F6A62]/30 bg-[#E6F0EE]/60 p-3">
                              <div>
                                <p className="text-xs font-bold text-[#141413]">Combo Croissant bơ Pháp</p>
                                <p className="font-mono text-[11px] text-[#0F6A62]">+28.000đ (Gợi ý)</p>
                              </div>
                              <span className="text-xs font-bold text-[#0F6A62]">+</span>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-[#E0DCD2] bg-[#F6F4EF] p-3 opacity-60">
                              <div>
                                <p className="text-xs font-medium text-[#5C5A55] line-through">Matcha Latte Uji</p>
                                <p className="text-[10px] text-[#8F3A2B]">Tạm hết món tại bếp</p>
                              </div>
                              <span className="text-[10px] text-[#5C5A55]">Khóa</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex h-11 items-center justify-between rounded-xl bg-[#141413] px-4 text-xs font-bold text-[#F6F4EF]">
                            <span>Gửi đơn xuống bếp</span>
                            <span className="font-mono">70.000đ</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowErrorFallback(true)}
                            className="w-full text-center text-[11px] font-medium text-[#5C5A55] underline underline-offset-2"
                          >
                            Trình duyệt không tự bật? Mở đường lui
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ACT 4 (50-70%): Multi-Point Dispatch */}
                    {activeActIndex === 3 && (
                      <div className="flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F6A62]">
                            Điều phối đa điểm
                          </p>
                          <h4 className="mt-1 text-lg font-bold text-[#141413]">Đơn đang chạy song song</h4>

                          <div className="mt-4 space-y-2.5">
                            {[
                              { icon: Monitor, title: 'Bếp / Bar (KDS)', state: 'Đang chế biến', meta: '1x Cà phê muối · 1x Croissant' },
                              { icon: Receipt, title: 'Thu ngân', state: 'Đã nhận phiếu', meta: 'Bàn 04 · 70.000đ' },
                              { icon: Clock, title: 'Màn hình chờ', state: '~6 phút', meta: 'Tự tính theo tải bếp' },
                            ].map((node) => {
                              const Icon = node.icon;
                              return (
                                <div key={node.title} className="flex items-start gap-3 rounded-xl border border-[#E0DCD2] bg-white p-3.5">
                                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EE] text-[#0F6A62]">
                                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold text-[#141413]">{node.title}</p>
                                      <span className="font-mono text-[10px] text-[#0F6A62]">{node.state}</span>
                                    </div>
                                    <p className="mt-0.5 truncate text-[11px] text-[#5C5A55]">{node.meta}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-[#ECE8DF] px-3.5 py-2.5 font-mono text-[10px] text-[#141413]">
                          <span>KEY: QS-B04-7A2K</span>
                          <span className="font-semibold text-[#0F6A62]">Chống trùng</span>
                        </div>
                      </div>
                    )}

                    {/* ACT 5 (70-88%): AI Engine & Phân bổ thực đơn + MAIL */}
                    {activeActIndex === 4 && (
                      <div className="flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        <div>
                          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0F6A62]">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            Cảnh 5 · AI Engine &amp; MAIL
                          </p>
                          <h4 className="mt-1 text-base font-bold text-[#141413]">
                            Phân bổ thực đơn &amp; giữ luồng dự phòng
                          </h4>

                          <div className="mt-3.5 space-y-2">
                            <div className="rounded-xl border border-[#0F6A62]/25 bg-[#E6F0EE]/70 p-3">
                              <p className="text-[11px] font-bold text-[#0F6A62]">Tối ưu công suất bếp (AI)</p>
                              <p className="mt-0.5 text-[11px] text-[#2F3E3B]">
                                Đẩy món ra nhanh (Cold Brew) · Tạm hạ món chờ &gt;12p · Gắn cờ ưu tiên khách quen opt-in.
                              </p>
                            </div>

                            <div className="rounded-xl border border-[#E0DCD2] bg-white p-3">
                              <p className="text-[11px] font-bold text-[#141413]">Lưới dự phòng <MailNote /></p>
                              <ul className="mt-1.5 space-y-1 text-[11px] text-[#5C5A55]">
                                <li className="flex items-center gap-1.5">
                                  <Smartphone className="h-3 w-3 text-[#0F6A62]" aria-hidden="true" />
                                  Web nhân viên bấm hộ tại bàn
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <MessageSquareText className="h-3 w-3 text-[#0F6A62]" aria-hidden="true" />
                                  Mẫu Zalo Bot đẩy máy in nội bộ
                                </li>
                                <li className="flex items-center gap-1.5">
                                  <ShieldCheck className="h-3 w-3 text-[#0F6A62]" aria-hidden="true" />
                                  Khóa trùng đơn bằng Idempotency Key
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-[#141413] px-3.5 py-2.5 text-[11px] text-[#F6F4EF]">
                          <span className="inline-flex items-center gap-1.5">
                            <WifiOff className="h-3.5 w-3.5 text-[#7DD3C8]" aria-hidden="true" />
                            Đứt mạng vẫn giữ được đơn
                          </span>
                          <Check className="h-3.5 w-3.5 text-[#7DD3C8]" aria-hidden="true" />
                        </div>
                      </div>
                    )}

                    {/* ACT 6 (88-100%): Bill & Payment */}
                    {activeActIndex === 5 && (
                      <div className="flex h-[calc(100%-32px)] flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#0F6A62]">
                              Bill hoàn tất
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F6A62]">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Bàn 04
                            </span>
                          </div>

                          <div className="mt-3 rounded-2xl border border-[#E0DCD2] bg-white p-3.5 text-xs">
                            <div className="flex justify-between py-1">
                              <span>1x Cà phê muối Signature</span>
                              <span className="font-mono">42.000đ</span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span>1x Croissant bơ Pháp</span>
                              <span className="font-mono">28.000đ</span>
                            </div>
                            <div className="mt-2 flex justify-between border-t border-[#ECE8DF] pt-2 font-bold">
                              <span>Tổng cộng</span>
                              <span className="font-mono text-[#0F6A62]">70.000đ</span>
                            </div>
                          </div>

                          {/* Switcher Prepaid / Postpaid */}
                          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECE8DF] p-1">
                            <button
                              type="button"
                              onClick={() => setPayMode('prepaid')}
                              className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                                payMode === 'prepaid' ? 'bg-white text-[#141413] shadow-sm' : 'text-[#5C5A55]'
                              }`}
                            >
                              QR Trả trước
                            </button>
                            <button
                              type="button"
                              onClick={() => setPayMode('postpaid')}
                              className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                                payMode === 'postpaid' ? 'bg-white text-[#141413] shadow-sm' : 'text-[#5C5A55]'
                              }`}
                            >
                              QR Trả sau
                            </button>
                          </div>

                          <div className="mt-3 flex flex-col items-center">
                            {payMode === 'prepaid' ? (
                              <>
                                <MockQR seedText="QS-B04-70000" />
                                <p className="mt-1.5 text-[10px] text-[#5C5A55]">VietQR mô phỏng (MOCK)</p>
                              </>
                            ) : (
                              <div className="flex w-full items-center gap-2.5 rounded-xl border border-[#E0DCD2] bg-white p-3 text-left text-[11px] text-[#42403C]">
                                <QrCode className="h-5 w-5 shrink-0 text-[#0F6A62]" aria-hidden="true" />
                                <span>Nhân viên nhận thông báo và mang QR thanh toán gộp cuối bữa tới bàn.</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-center font-mono text-[10px] text-[#5C5A55]">
                          Chế độ showcase cục bộ — sẵn sàng Pilot
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Home indicator */}
                  <div className="mx-auto mt-2.5 h-1 w-24 rounded-full bg-[#3A3936]" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

