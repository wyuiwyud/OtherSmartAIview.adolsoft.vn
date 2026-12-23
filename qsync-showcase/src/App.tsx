import { useEffect, useState } from 'react';
import { Eye, EyeOff, Wifi } from 'lucide-react';
import { HeroSection } from './components/HeroSection';
import { ScrollySection } from './components/ScrollySection';
import { DemoSandbox } from './components/DemoSandbox';
import { BeforeAfterSection } from './components/BeforeAfterSection';
import { PilotFormSection } from './components/PilotFormSection';
import { MailNote } from './components/MailNote';
import { probePreferredRenderer } from './three/renderer';
import type { RendererInfo } from './types';

export function App() {
  const [enable3D, setEnable3D] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [rendererInfo, setRendererInfo] = useState<RendererInfo>({
    mode: 'webgl2',
    label: 'WebGL 2',
    detail: 'Đang kiểm tra khả năng WebGPU / WebGL 2...',
  });

  useEffect(() => {
    // Respect OS prefers-reduced-motion
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    // Probe WebGPU first, then WebGL 2 / 1 / 2D fallback
    let active = true;
    probePreferredRenderer().then((info) => {
      if (!active) return;
      setRendererInfo(info);
      if (info.mode === 'fallback-2d') {
        setEnable3D(false);
      }
    });

    return () => {
      active = false;
      mq.removeEventListener('change', handler);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      {/* Skip to content link for keyboard accessibility */}
      <a
        href="#demo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950"
      >
        Chuyển tới khu vực Demo Sandbox
      </a>

      {/* Minimal Editorial Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-800/80 bg-[#0B1120]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#hero" className="flex items-center gap-2.5 text-sm font-bold tracking-tight text-slate-50">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-teal-400/40 bg-teal-500/15 text-teal-300">
              <Wifi className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Q-SYNC</span>
            <span className="hidden text-xs font-normal text-slate-400 sm:inline">
              · Order 1 chạm
            </span>
          </a>

          <nav aria-label="Điều hướng chính" className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <a href="#architecture" className="transition hover:text-teal-300">
              Kiến trúc 3 lớp
            </a>
            <a href="#demo" className="transition hover:text-teal-300">
              Demo 3 Tab
            </a>
            <a href="#compare" className="transition hover:text-teal-300">
              Trước / Sau
            </a>
            <a href="#pilot" className="transition hover:text-teal-300">
              Khảo sát Pilot
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEnable3D((v) => !v)}
              aria-pressed={!enable3D}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-400/60 hover:text-teal-200"
            >
              {enable3D && rendererInfo.mode !== 'fallback-2d' ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Tắt 3D</span>
                  <span className="sm:hidden">2D</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  <span className="hidden sm:inline">Bật 3D</span>
                  <span className="sm:hidden">3D</span>
                </>
              )}
            </button>
            <a
              href="#pilot"
              className="rounded-lg bg-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-teal-400"
            >
              Pilot
            </a>
          </div>
        </div>
      </header>

      <main>
        <HeroSection
          enable3D={enable3D}
          onToggle3D={() => setEnable3D((v) => !v)}
          reducedMotion={reducedMotion}
          rendererInfo={rendererInfo}
        />
        <ScrollySection
          enable3D={enable3D}
          reducedMotion={reducedMotion}
          rendererInfo={rendererInfo}
        />
        <DemoSandbox />
        <BeforeAfterSection />
        <PilotFormSection />
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/80 py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="space-y-1">
            <p className="font-medium text-slate-200">
              Q-SYNC — Order 1 chạm · AdolSoft Showcase
            </p>
            <p>
              Thuật ngữ <MailNote compact /> = Mesh-networked Auxiliary Information Layer, dùng để dự phòng &amp; báo đơn song song.
            </p>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            Native Scroll · Mock Data · DPR ≤ 2 · {reducedMotion ? 'Reduced Motion ON' : 'Standard Motion'}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

