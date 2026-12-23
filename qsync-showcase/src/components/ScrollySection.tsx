import { useEffect, useRef, useState } from 'react';
import { Clock, Layers, ShieldAlert, Wifi, Network, CheckCircle2 } from 'lucide-react';
import type { RendererInfo } from '../types';
import { MailNote } from './MailNote';

interface ScrollySectionProps {
  enable3D: boolean;
  reducedMotion: boolean;
  rendererInfo: RendererInfo;
}

const LAYERS = [
  {
    id: 'layer-1',
    badge: 'Lớp 01 · Điểm chạm',
    title: 'Điểm chạm Wi-Fi nội bộ — chống rách, bẩn và dán đè QR',
    description:
      'Thay vì dán mã QR giấy dễ bong tróc hoặc bị kẻ xấu dán đè mã giả mạo (quishing), Q-SYNC neo điểm chạm vào hạ tầng Wi-Fi của quán. Khách kết nối mạng nội bộ để mở thẳng thực đơn.',
    fallbackNote:
      'Đường lui: Với máy không tự bật cửa sổ Captive Portal, bàn có mã dự phòng an toàn và nhân viên mở Web nội bộ bấm hộ ngay.',
    metrics: ['Giảm thao tác hỏi mật khẩu', 'Không cần tải ứng dụng', 'Chủ động tách mạng khách VLAN'],
    icon: Wifi,
  },
  {
    id: 'layer-2',
    badge: 'Lớp 02 · Hiển thị',
    title: 'Menu Board đổi theo khung giờ & hết món real-time',
    description:
      'Bảng thực đơn số tự chuyển danh mục Sáng / Trưa / Tối theo nhịp vận hành thật. Khi bếp đánh dấu tạm hết món, thực đơn khách và màn hình trình chiếu cùng cập nhật đồng thời.',
    fallbackNote:
      'Chuẩn hiện trường: Phúc khảo sát ánh sáng, góc màn hình và vị trí lắp đặt trước khi chạy pilot; hiệu ứng giữ nhẹ 20–30% diện tích để dễ đọc.',
    metrics: ['Tự động đổi ca Sáng / Trưa / Tối', 'Đánh dấu hết món đồng bộ', 'Hạn chế in lại menu giấy'],
    icon: Clock,
  },
  {
    id: 'layer-3',
    badge: 'Lớp 03 · Đơn & Thanh toán',
    title: 'Luồng đơn song song & thanh toán QR trả trước / trả sau',
    description:
      'Đơn hàng đi thẳng từ bàn tới KDS (màn hình bếp), thu ngân và điện thoại nhân viên. Hỗ trợ cả trả trước (hiện QR trên web trước khi vào bếp) lẫn trả sau (báo nhân viên mang QR tới bàn).',
    fallbackNote:
      'Đường lui MAIL (mạng lưới dự phòng, không phải email): Mất mạng hoặc kẹt máy in thì đẩy tin nhắn mẫu vào nhóm Zalo Bot và khóa trùng đơn bằng Idempotency Key.',
    metrics: ['QR trả trước & trả sau linh hoạt', 'Chống trùng đơn bằng key duy nhất', 'Sẵn 2 tầng dự phòng'],
    icon: Network,
  },
] as const;

export function ScrollySection({ enable3D, reducedMotion, rendererInfo }: ScrollySectionProps) {
  const [activeLayer, setActiveLayer] = useState<0 | 1 | 2>(0);
  const [sceneError, setSceneError] = useState(false);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const ctrlRef = useRef<{
    setActiveLayer: (i: 0 | 1 | 2) => void;
    setReducedMotion: (v: boolean) => void;
    dispose: () => void;
  } | null>(null);

  const canRender3D = enable3D && rendererInfo.mode !== 'fallback-2d' && !sceneError;

  // Native scrolling ONLY — IntersectionObserver drives layer state smoothly
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-layer-index'));
            if (idx === 0 || idx === 1 || idx === 2) {
              setActiveLayer(idx);
            }
          }
        }
      },
      {
        rootMargin: '-32% 0px -38% 0px',
        threshold: 0.1,
      }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Lazy-mount Three.js Scrollytelling stage
  useEffect(() => {
    if (!canRender3D || !mountRef.current) return;
    let cancelled = false;
    const el = mountRef.current;

    import('../three/scrollyScene').then(({ mountScrollyScene }) => {
      if (cancelled || !el) return;
      const ctrl = mountScrollyScene(el, () => setSceneError(true));
      ctrl.setActiveLayer(activeLayer);
      ctrl.setReducedMotion(reducedMotion);
      ctrlRef.current = ctrl;
    });

    return () => {
      cancelled = true;
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
    };
  }, [canRender3D]);

  useEffect(() => {
    ctrlRef.current?.setActiveLayer(activeLayer);
  }, [activeLayer]);

  useEffect(() => {
    ctrlRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  const current = LAYERS[activeLayer];

  return (
    <section id="architecture" className="border-b border-slate-800/80 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-teal-300">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Kiến trúc 3 lớp · Native Scroll
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Bóc tách từng lớp từ điểm chạm Wi-Fi đến đường lui <MailNote compact />
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Cuộn tự nhiên để xem từng tầng vận hành — trang không khóa tốc độ cuộn và không ẩn thông tin quan trọng trong texture 3D.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Scrolling editorial layers */}
          <div className="space-y-6 lg:col-span-6 lg:space-y-12">
            {LAYERS.map((layer, index) => {
              const Icon = layer.icon;
              const isActive = activeLayer === index;
              return (
                <article
                  key={layer.id}
                  data-layer-index={index}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  onClick={() => setActiveLayer(index as 0 | 1 | 2)}
                  className={`cursor-pointer rounded-2xl border p-6 sm:p-8 transition ${
                    isActive
                      ? 'border-teal-400/50 bg-slate-900/95 shadow-lg shadow-teal-950/20'
                      : 'border-slate-800/90 bg-slate-900/40 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-teal-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {layer.badge}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive ? 'bg-teal-400' : 'bg-slate-700'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-slate-50 sm:text-2xl">
                    {layer.title}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
                    {layer.description}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {layer.metrics.map((m) => (
                      <li key={m} className="flex items-center gap-2 text-sm text-slate-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                        {m}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 text-xs leading-relaxed text-amber-200/90">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{layer.fallbackNote}</span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Sticky 3D / 2D Stage */}
          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
              {/* Layer quick switcher / progress bar */}
              <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3">
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveLayer(i as 0 | 1 | 2)}
                      className={`rounded-lg px-3 py-1 font-mono text-xs transition ${
                        activeLayer === i
                          ? 'bg-teal-500/20 text-teal-300 border border-teal-400/40'
                          : 'text-slate-400 border border-transparent hover:text-slate-200'
                      }`}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {canRender3D ? '3D Scroll Stage' : '2D Diagram Fallback'}
                </span>
              </div>

              <div className="relative aspect-[4/3] w-full">
                {canRender3D ? (
                  <div ref={mountRef} className="h-full w-full" />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8">
                    <div className="grid w-full max-w-sm gap-4">
                      {[
                        { label: '01 · Điểm chạm Wi-Fi nội bộ', idx: 0, color: 'border-teal-400/50 bg-teal-500/10' },
                        { label: '02 · Menu Board Sáng/Trưa/Tối', idx: 1, color: 'border-sky-400/50 bg-sky-500/10' },
                        { label: '03 · MAIL (dự phòng, không phải email)', idx: 2, color: 'border-amber-400/50 bg-amber-500/10' },
                      ].map((row) => (
                        <div
                          key={row.idx}
                          className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            activeLayer === row.idx
                              ? `${row.color} text-slate-50 scale-[1.02]`
                              : 'border-slate-800 bg-slate-900/50 text-slate-400'
                          }`}
                        >
                          {row.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-4 bottom-4 rounded-xl border border-slate-800/90 bg-slate-950/85 px-4 py-3 backdrop-blur">
                  <p className="font-mono text-[11px] text-teal-300">{current.badge}</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-100">{current.title}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

