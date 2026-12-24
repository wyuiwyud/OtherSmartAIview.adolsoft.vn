import { useEffect, useState } from 'react';
import { ArrowDown, Sparkles, Wifi } from 'lucide-react';
import { SpatialWalkthrough } from './components/SpatialWalkthrough';
import { PilotFormSection } from './components/PilotFormSection';
import { MailNote } from './components/MailNote';
import { probePreferredRenderer } from './three/renderer';
import type { RendererInfo } from './types';

export function App() {
  const [enableEffects, setEnableEffects] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [rendererInfo, setRendererInfo] = useState<RendererInfo>({
    mode: 'webgl2',
    label: 'WebGL 2',
    detail: 'Đang kiểm tra WebGPU / WebGL 2...',
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);

    let active = true;
    probePreferredRenderer().then((info) => {
      if (!active) return;
      setRendererInfo(info);
      if (info.mode === 'fallback-2d') {
        setEnableEffects(false);
      }
    });

    return () => {
      active = false;
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const scrollToPilot = () => {
    document.getElementById('pilot')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141413]">
      <a
        href="#spatial"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#0F6A62] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Chuyển tới không gian 3D tương tác
      </a>

      {/* Minimal Editorial Light Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[#E0DCD2]/90 bg-[#F6F4EF]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#intro" className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-[#141413]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141413] text-[#F6F4EF]">
              <Wifi className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Q-SYNC</span>
            <span className="hidden text-xs font-normal text-[#5C5A55] sm:inline">
              · Order 1 chạm
            </span>
          </a>

          <nav aria-label="Điều hướng" className="hidden items-center gap-7 text-xs font-medium text-[#5C5A55] md:flex">
            <a href="#spatial" className="transition hover:text-[#141413]">
              Không gian 3D
            </a>
            <a href="#pilot" className="transition hover:text-[#141413]">
              Khảo sát Pilot
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEnableEffects((v) => !v)}
              aria-pressed={!enableEffects}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D3C8] bg-white px-3 py-1.5 text-[11px] font-medium text-[#141413] transition hover:border-[#0F6A62] hover:text-[#0F6A62]"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {enableEffects && rendererInfo.mode !== 'fallback-2d' ? 'Tắt hiệu ứng' : 'Bật hiệu ứng'}
            </button>
            <a
              href="#pilot"
              className="rounded-full bg-[#0F6A62] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0B534C]"
            >
              Pilot
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Minimal Editorial Light Intro Hero */}
        <section id="intro" className="border-b border-[#E0DCD2] pt-28 pb-16 sm:pt-36 sm:pb-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-3xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F6A62]">
                Interactive Product Showcase · AdolSoft
              </p>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-[#141413] leading-[1.06] sm:text-6xl">
                Chạm Wi-Fi là mở thực đơn.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#42403C] sm:text-xl">
                <strong className="font-semibold text-[#141413]">Q-SYNC — Order 1 chạm</strong> dẫn khách vào thực đơn qua điểm chạm Wi-Fi nội bộ, đi cùng <MailNote firstMention /> để quầy bếp luôn giữ được đơn khi thiết bị hoặc mạng gặp sự cố.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href="#spatial"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#141413] px-7 py-3 text-sm font-semibold text-[#F6F4EF] transition hover:bg-[#0F6A62]"
                >
                  Vào không gian 3D
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#pilot"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#D8D3C8] bg-white px-7 py-3 text-sm font-semibold text-[#141413] transition hover:border-[#0F6A62] hover:text-[#0F6A62]"
                >
                  Đăng ký khảo sát Pilot
                </a>
              </div>

              <div className="mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-[#E0DCD2] pt-6 font-mono text-[11px] text-[#5C5A55]">
                <span>Native Scrolling (không scrolljacking)</span>
                <span>{enableEffects && rendererInfo.mode !== 'fallback-2d' ? rendererInfo.label : 'Chế độ 2D nhẹ'}</span>
                <span>MOCK: IP/VIP alert · Zalo Bot · VietQR</span>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Scene 3D Spatial Walkthrough (0–100% Native Scroll) */}
        <SpatialWalkthrough
          enable3D={enableEffects}
          reducedMotion={reducedMotion}
          onJumpToPilot={scrollToPilot}
        />

        {/* Minimal 3-Field Pilot Form */}
        <PilotFormSection />
      </main>

      <footer className="border-t border-[#E0DCD2] bg-[#ECE8DF]/55 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 text-xs text-[#5C5A55] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-medium text-[#141413]">
            Q-SYNC — Order 1 chạm · AdolSoft Showcase
          </p>
          <p>
            <MailNote /> = Mesh-networked Auxiliary Information Layer · {reducedMotion ? 'Reduced Motion ON' : 'Standard Motion'}
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
