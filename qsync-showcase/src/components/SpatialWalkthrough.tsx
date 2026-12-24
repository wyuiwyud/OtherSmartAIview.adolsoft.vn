import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  Copy,
  KeyRound,
  QrCode,
  RefreshCw,
  Wifi,
} from 'lucide-react';
import type { LabelProjection } from '../three/spatialVenueScene';
import { MailNote } from './MailNote';

interface StageBeat {
  id: string;
  range: [number, number];
  rangeLabel: string;
  shortLabel: string;
  title: string;
  summary: string;
  detail: string;
}

const BEATS: StageBeat[] = [
  {
    id: 'b1',
    range: [0, 0.18],
    rangeLabel: '0–18%',
    shortLabel: 'Chạm bàn',
    title: 'Bàn tay chạm điện thoại, kích hoạt phiên',
    summary: 'Khách chọn Wi-Fi nội bộ tại bàn thay vì tìm mã QR giấy dễ rách hoặc bị dán đè.',
    detail: 'Ghi nhận phiên/IP nội bộ (mock) + opt-in trước khi mở menu.',
  },
  {
    id: 'b2',
    range: [0.18, 0.36],
    rangeLabel: '18–36%',
    shortLabel: 'Sóng Wi-Fi',
    title: 'Sóng Wi-Fi nối từ điện thoại tới AP Wi-Fi',
    summary: 'Tín hiệu đi thẳng qua điểm phát Wi-Fi nội bộ (VLAN khách) để mở thực đơn tốc độ cao.',
    detail: 'Không hứa tự bật 100% mọi thiết bị — luôn sẵn nút đường lui.',
  },
  {
    id: 'b3',
    range: [0.36, 0.55],
    rangeLabel: '36–55%',
    shortLabel: 'GW & MAIL',
    title: 'Qua Switch/Gateway và nhánh dự phòng MAIL',
    summary: 'Xung dữ liệu tách song song qua nhánh MAIL để dự phòng khi rớt mạng hoặc kẹt in.',
    detail: 'Chống trùng đơn bằng Idempotency Key (mock cục bộ).',
  },
  {
    id: 'b4',
    range: [0.55, 0.78],
    rangeLabel: '55–78%',
    shortLabel: 'Bếp & in',
    title: 'Tách luồng tới KDS bếp & máy in nhiệt',
    summary: 'Phiếu đơn hiện trên KDS kèm cờ ưu tiên khách quen (opt-in) và gợi ý phân bổ món rút gọn.',
    detail: 'Đồng thời đẩy giấy in nhiệt hoặc mẫu Zalo Bot dự phòng.',
  },
  {
    id: 'b5',
    range: [0.78, 1.01],
    rangeLabel: '78–100%',
    shortLabel: 'Quầy QR',
    title: 'Về quầy, hoàn tất bill & QR thanh toán',
    summary: 'Khách linh hoạt chọn QR trả trước khớp đơn ngay hoặc QR trả sau gộp cuối bữa.',
    detail: 'VietQR mô phỏng cục bộ — sẵn sàng đăng ký khảo sát Pilot.',
  },
];

function Fallback2DDiagram({ activeBeat }: { activeBeat: number }) {
  const nodes = [
    { id: 'table', label: 'Bàn khách', x: 75, y: 195, beat: 0 },
    { id: 'ap', label: 'AP Wi-Fi', x: 185, y: 95, beat: 1 },
    { id: 'gw', label: 'Switch/GW', x: 315, y: 120, beat: 2 },
    { id: 'mail', label: 'Nhánh MAIL', x: 315, y: 230, beat: 2 },
    { id: 'kds', label: 'KDS bếp', x: 465, y: 95, beat: 3 },
    { id: 'printer', label: 'Máy in', x: 465, y: 225, beat: 3 },
    { id: 'cashier', label: 'Quầy QR', x: 600, y: 165, beat: 4 },
  ];

  const links = [
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 6],
  ];

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-10">
      <svg
        viewBox="0 0 680 310"
        className="w-full max-w-4xl rounded-3xl border border-[#E0DCD2] bg-[#FBFAF7] p-4 shadow-sm"
        role="img"
        aria-label="Sơ đồ 2D thay thế không gian 3D Q-SYNC và MAIL"
      >
        {links.map(([a, b], i) => {
          const from = nodes[a];
          const to = nodes[b];
          const isBackup = b === 3 || b === 5;
          const active = activeBeat >= to.beat;
          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isBackup ? '#C46A2B' : '#0F6A62'}
              strokeWidth={active ? 3 : 1.5}
              strokeDasharray={isBackup ? '6 5' : undefined}
              opacity={active ? 0.9 : 0.25}
            />
          );
        })}

        {nodes.map((n) => {
          const active = activeBeat === n.beat;
          const passed = activeBeat > n.beat;
          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <circle
                r={active ? 26 : 20}
                fill={active ? '#0F6A62' : passed ? '#E6F0EE' : '#FFFFFF'}
                stroke={active ? '#0F6A62' : '#D8D3C8'}
                strokeWidth="2"
              />
              <text
                y={40}
                textAnchor="middle"
                className="fill-[#141413] text-[12px] font-semibold"
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface SpatialWalkthroughProps {
  enable3D: boolean;
  reducedMotion: boolean;
  onJumpToPilot: () => void;
}

export function SpatialWalkthrough({
  enable3D,
  reducedMotion,
  onJumpToPilot,
}: SpatialWalkthroughProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<{
    setProgress: (p: number) => void;
    setReducedMotion: (r: boolean) => void;
    dispose: () => void;
  } | null>(null);

  const [progress, setProgress] = useState(0);
  const [labels, setLabels] = useState<LabelProjection[]>([]);
  const [sceneError, setSceneError] = useState(false);
  const [duplicateBlocked, setDuplicateBlocked] = useState(0);
  const [payMode, setPayMode] = useState<'prepaid' | 'postpaid'>('prepaid');
  const [copiedZalo, setCopiedZalo] = useState(false);

  const use3D = enable3D && !sceneError;

  const activeBeatIndex = useMemo(() => {
    const idx = BEATS.findIndex((b) => progress >= b.range[0] && progress < b.range[1]);
    return idx === -1 ? BEATS.length - 1 : idx;
  }, [progress]);

  const beat = BEATS[activeBeatIndex];

  // Native passive scroll tracking (0–100%), zero scrolljacking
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
      const clamped = Math.max(0, Math.min(1, -rect.top / scrollable));
      setProgress(clamped);
      ctrlRef.current?.setProgress(clamped);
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

  // Lazy-mount 3D miniature F&B venue scene
  useEffect(() => {
    if (!use3D || !canvasMountRef.current) return;
    let cancelled = false;
    const target = canvasMountRef.current;

    import('../three/spatialVenueScene').then(({ mountSpatialVenueScene }) => {
      if (cancelled || !target) return;
      const ctrl = mountSpatialVenueScene(
        target,
        (nextLabels) => setLabels(nextLabels),
        () => setSceneError(true)
      );
      ctrl.setReducedMotion(reducedMotion);
      ctrl.setProgress(progress);
      ctrlRef.current = ctrl;
    });

    return () => {
      cancelled = true;
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
      setLabels([]);
    };
  }, [use3D]);

  useEffect(() => {
    ctrlRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const jumpToBeat = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    const mid = (BEATS[idx].range[0] + Math.min(BEATS[idx].range[1], 1)) / 2;
    window.scrollTo({
      top: el.offsetTop + scrollable * mid,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleCopyZalo = async () => {
    const sample = `[QSYNC-MAIL] Bàn 04 | KEY: QS-B04-7A2K\n- 1x Cà phê muối\n- 1x Croissant\nTổng: 70.000đ #IN_BEP`;
    try {
      await navigator.clipboard.writeText(sample);
    } catch {
      // ignore if clipboard blocked
    }
    setCopiedZalo(true);
    setTimeout(() => setCopiedZalo(false), 1800);
  };

  return (
    <section
      ref={sectionRef}
      id="spatial"
      aria-label="Không gian 3D quán ăn Q-SYNC và MAIL"
      className="relative border-b border-[#E0DCD2] bg-[#F6F4EF]"
      style={{ minHeight: '420vh' }}
    >
      <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden pt-16">
        {/* Top subtle progress navigation */}
        <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-3 sm:px-8">
          <div className="no-scrollbar flex items-center gap-4 overflow-x-auto">
            {BEATS.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => jumpToBeat(idx)}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-1 text-xs font-medium transition ${
                  idx === activeBeatIndex
                    ? 'border-[#0F6A62] text-[#141413]'
                    : 'border-transparent text-[#78756E] hover:text-[#141413]'
                }`}
              >
                <span className="font-mono text-[10px] mr-1">{b.rangeLabel}</span>
                <span className="hidden sm:inline">{b.shortLabel}</span>
              </button>
            ))}
          </div>
          <span className="shrink-0 font-mono text-xs text-[#5C5A55]">
            {Math.round(progress * 100)}%
          </span>
        </div>

        {/* Full-Scene 3D Viewport / 2D Fallback */}
        <div className="relative flex-1 w-full">
          {use3D ? (
            <>
              <div ref={canvasMountRef} className="h-full w-full" />
              {/* Projected HTML device labels (max 2 words each, NO text baked in 3D) */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {labels.map(
                  (lbl) =>
                    lbl.visible && (
                      <div
                        key={lbl.id}
                        style={{
                          transform: `translate(${lbl.x}px, ${lbl.y}px) translate(-50%, -100%)`,
                        }}
                        className={`absolute rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-tight transition-colors ${
                          lbl.active
                            ? 'bg-[#0F6A62] text-white shadow-sm'
                            : 'border border-[#D8D3C8] bg-[#F6F4EF]/90 text-[#141413]'
                        }`}
                      >
                        {lbl.label}
                      </div>
                    )
                )}
              </div>
            </>
          ) : (
            <Fallback2DDiagram activeBeat={activeBeatIndex} />
          )}

          {/* Crisp Floating Editorial Card (bottom overlay, minimal footprint) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 px-4 sm:bottom-8 sm:px-8">
            <div className="pointer-events-auto mx-auto flex max-w-6xl flex-col gap-4 rounded-2xl border border-[#E0DCD2] bg-[#FBFAF7]/92 p-5 backdrop-blur-md shadow-[0_18px_50px_-28px_rgba(20,20,19,0.28)] sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#0F6A62]">
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  {beat.rangeLabel} · {beat.shortLabel}
                </p>
                <h2 className="mt-1.5 text-xl font-bold tracking-tight text-[#141413] sm:text-2xl">
                  {beat.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#42403C] sm:text-sm">
                  {beat.summary}
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C5A55]">
                  {beat.detail}
                </p>
              </div>

              {/* Contextual lightweight mock actions per act */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {activeBeatIndex === 2 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setDuplicateBlocked((c) => c + 1)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8D3C8] bg-white px-3.5 text-xs font-semibold text-[#141413] hover:border-[#0F6A62]"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-[#0F6A62]" aria-hidden="true" />
                      Chặn trùng {duplicateBlocked > 0 ? `(${duplicateBlocked})` : ''}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyZalo}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8D3C8] bg-white px-3.5 text-xs font-semibold text-[#0F6A62] hover:border-[#0F6A62]"
                    >
                      {copiedZalo ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedZalo ? 'Đã chép Zalo' : 'Mẫu Zalo'}
                    </button>
                  </>
                )}

                {activeBeatIndex === 4 && (
                  <div className="inline-flex rounded-full border border-[#D8D3C8] bg-white p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setPayMode('prepaid')}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold transition ${
                        payMode === 'prepaid' ? 'bg-[#0F6A62] text-white' : 'text-[#5C5A55]'
                      }`}
                    >
                      <QrCode className="h-3 w-3" aria-hidden="true" />
                      Trả trước
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMode('postpaid')}
                      className={`rounded-full px-3 py-1.5 font-semibold transition ${
                        payMode === 'postpaid' ? 'bg-[#141413] text-[#F6F4EF]' : 'text-[#5C5A55]'
                      }`}
                    >
                      Trả sau
                    </button>
                  </div>
                )}

                {activeBeatIndex < BEATS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => jumpToBeat(activeBeatIndex + 1)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#141413] px-4 text-xs font-semibold text-[#F6F4EF] transition hover:bg-[#0F6A62]"
                  >
                    Tiếp theo
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onJumpToPilot}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0F6A62] px-4 text-xs font-semibold text-white transition hover:bg-[#0B534C]"
                  >
                    Đăng ký Pilot
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}

                {activeBeatIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => jumpToBeat(0)}
                    aria-label="Quay lại đầu cảnh 3D"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8D3C8] bg-white text-[#5C5A55] hover:text-[#141413]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {activeBeatIndex === 2 && (
              <p className="mx-auto mt-2 max-w-6xl px-1 text-[11px] text-[#5C5A55]">
                Nhánh <MailNote /> chạy song song với Switch/Gateway để giữ đơn khi sự cố (mô phỏng cục bộ).
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

