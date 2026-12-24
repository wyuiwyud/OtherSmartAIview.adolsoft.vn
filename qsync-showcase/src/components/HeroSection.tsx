import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ShieldCheck, Smartphone, Wifi, Sparkles, EyeOff, Eye } from 'lucide-react';
import type { RendererInfo } from '../types';
import { MailNote } from './MailNote';

interface HeroSectionProps {
  enable3D: boolean;
  onToggle3D: () => void;
  reducedMotion: boolean;
  rendererInfo: RendererInfo;
}

export function HeroSection({ enable3D, onToggle3D, reducedMotion, rendererInfo }: HeroSectionProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<{
    setActivated: (v: boolean) => void;
    setReducedMotion: (v: boolean) => void;
    dispose: () => void;
  } | null>(null);

  const [phoneActive, setPhoneActive] = useState(false);
  const [fps, setFps] = useState<number | null>(null);
  const [sceneError, setSceneError] = useState(false);

  const canRender3D = enable3D && rendererInfo.mode !== 'fallback-2d' && !sceneError;

  useEffect(() => {
    if (!canRender3D || !mountRef.current) return;

    let cancelled = false;
    const targetEl = mountRef.current;

    // Lazy-load Three.js scene chunk so low-power/2D users avoid loading WebGL code
    import('../three/heroScene').then(({ mountHeroScene }) => {
      if (cancelled || !targetEl) return;
      const ctrl = mountHeroScene(
        targetEl,
        (sample) => setFps(sample),
        () => setSceneError(true)
      );
      ctrl.setReducedMotion(reducedMotion);
      ctrl.setActivated(phoneActive);
      controllerRef.current = ctrl;
    });

    return () => {
      cancelled = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
      setFps(null);
    };
  }, [canRender3D]);

  useEffect(() => {
    controllerRef.current?.setActivated(phoneActive);
  }, [phoneActive]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      className="relative editorial-grid border-b border-slate-800/80 pt-20 pb-14 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy Column (Real HTML for SEO & crispness) */}
          <div className="lg:col-span-6">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-medium tracking-wide text-teal-300">
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                Q-SYNC · AdolSoft Pilot Showcase
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                {canRender3D
                  ? `${rendererInfo.label}${fps ? ` · ${fps} FPS` : ''}`
                  : 'Chế độ 2D tiết kiệm pin'}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl leading-[1.08]">
              Chạm Wi-Fi là mở thực đơn.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-slate-300">
              <strong className="font-semibold text-slate-100">Q-SYNC — Order 1 chạm</strong> dùng điểm chạm Wi-Fi nội bộ làm cửa vào thực đơn điện tử ngay tại bàn. Đi kèm{' '}
              <MailNote firstMention /> để đơn hàng luôn có đường lui rõ ràng khi thiết bị khách không tự bật menu hoặc mạng trục trặc.
            </p>

            {/* Honest engineering note right next to primary value prop */}
            <div className="mt-6 flex items-start gap-3 border-l-2 border-teal-400/60 pl-4 text-sm text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="font-medium text-slate-100">Cam kết minh bạch:</strong> Không có hệ thống nào tự bật Captive Portal 100% trên mọi dòng điện thoại. Khi máy khách đứng im, nhân viên có sẵn Web nội bộ bấm hộ và luồng Zalo Bot dự phòng của <MailNote />.
              </p>
            </div>

            {/* 2 Primary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#demo"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 focus-visible:outline-cyan-300"
              >
                Dùng thử Demo ngay
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#pilot"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-slate-100 transition hover:border-teal-400/60 hover:text-teal-200"
              >
                Đăng ký khảo sát Pilot
              </a>
            </div>

            {/* Quick telemetry strip */}
            <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-6 text-left sm:mt-10 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-400">Đường vào chính</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-100">Wi-Fi nội bộ</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Đường lui dự phòng</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-100">Web NV + Zalo Bot</dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-xs text-slate-400">Trạng thái tích hợp</dt>
                <dd className="mt-1 font-mono text-xs font-medium text-amber-300">MOCK LOCAL</dd>
              </div>
            </dl>
          </div>

          {/* 3D Interactive Stage / 2D Poster Fallback */}
          <div className="lg:col-span-6">
            <div
              onPointerEnter={() => setPhoneActive(true)}
              onPointerLeave={() => setPhoneActive(false)}
              onClick={() => setPhoneActive((prev) => !prev)}
              role="button"
              tabIndex={0}
              aria-pressed={phoneActive}
              aria-label="Mô hình bàn Q-SYNC. Chạm hoặc nhấn Enter để kích hoạt màn hình thực đơn trên điện thoại."
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPhoneActive((prev) => !prev);
                }
              }}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0C1526] to-slate-950 shadow-2xl shadow-teal-950/20 cursor-pointer"
            >
              {canRender3D ? (
                <div ref={mountRef} className="h-full w-full" />
              ) : (
                /* Crisp 2D Editorial Poster Fallback when 3D is off or unsupported */
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <div className="relative flex h-44 w-44 items-center justify-center">
                    <span className="absolute inset-0 rounded-full border border-teal-400/25 animate-signal-ring" />
                    <span className="absolute inset-6 rounded-full border border-cyan-400/30" />
                    <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-teal-400/50 bg-slate-900 shadow-lg shadow-teal-500/20">
                      <Wifi className="h-8 w-8 text-teal-300" aria-hidden="true" />
                    </div>
                  </div>
                  <div
                    className={`mt-4 w-64 rounded-xl border p-4 text-left transition-all duration-300 ${
                      phoneActive
                        ? 'translate-y-0 border-teal-400/60 bg-slate-900 shadow-lg shadow-teal-900/30'
                        : 'translate-y-2 border-slate-800 bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-teal-300">
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        {phoneActive ? 'E-Menu đã mở' : 'Chạm để mô phỏng'}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">2D Poster</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-2.5 w-3/4 rounded bg-slate-700" />
                      <div className="h-2 w-1/2 rounded bg-slate-800" />
                    </div>
                  </div>
                </div>
              )}

              {/* Subtle HTML overlay controls (NO text baked in 3D texture) */}
              <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/80 px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur">
                  <Sparkles className="h-3 w-3 text-teal-300" aria-hidden="true" />
                  {phoneActive ? 'Đang kích hoạt thực đơn' : 'Di chuột / chạm để mở menu'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle3D();
                  }}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/85 px-3 py-1 text-[11px] font-medium text-slate-200 backdrop-blur transition hover:border-teal-400/60 hover:text-teal-200"
                >
                  {canRender3D ? (
                    <>
                      <EyeOff className="h-3 w-3" aria-hidden="true" />
                      Tắt 3D
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" aria-hidden="true" />
                      Bật 3D
                    </>
                  )}
                </button>
              </div>

              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-slate-400">
                <span className="rounded-md bg-slate-950/75 px-2.5 py-1 backdrop-blur">
                  Góc chéo 45° · Bàn gỗ nhám &amp; bộ phát Wi-Fi
                </span>
                <span className="hidden sm:inline-block rounded-md bg-slate-950/75 px-2.5 py-1 font-mono backdrop-blur">
                  DPR ≤ 2 · ~18 draw calls
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

