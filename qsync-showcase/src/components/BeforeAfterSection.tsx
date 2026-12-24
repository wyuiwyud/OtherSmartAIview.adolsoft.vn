import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { MailNote } from './MailNote';

const BEFORE_POINTS = [
  'Mã QR giấy dễ rách, mờ mực, dính nước và bong mép sau vài tuần.',
  'Rủi ro bị kẻ xấu dán đè mã QR giả mạo (quishing) lên bàn.',
  'Khách vẫn phải hỏi mật khẩu Wi-Fi rồi mới quét mã mở menu.',
  'Khi rớt mạng hoặc kẹt máy in, nhân viên dễ ghi tay sót hoặc trùng đơn.',
];

const AFTER_POINTS = [
  'Điểm chạm neo vào hạ tầng Wi-Fi nội bộ, không phụ thuộc miếng dán bàn.',
  'Không hứa “tự bật 100%”: máy nào đứng im có sẵn Web nội bộ nhân viên bấm hộ.',
  'Mạng hoặc máy in trục trặc vẫn có luồng tin nhắn Zalo Bot đẩy bếp của MAIL.',
  'Đơn hàng mang Idempotency Key giúp khóa trùng đơn & rõ trạng thái thanh toán QR.',
];

export function BeforeAfterSection() {
  const [split, setSplit] = useState(50);
  const [mobileSide, setMobileSide] = useState<'after' | 'before'>('after');

  return (
    <section id="compare" className="border-b border-slate-800/80 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-teal-300">
            So sánh Trước / Sau
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            QR dán bàn truyền thống vs Q-SYNC &amp; <MailNote />
          </h2>
          <p className="mt-3 text-base text-slate-300">
            <span className="sm:hidden">Chạm nút để đối chiếu trực tiếp trải nghiệm trước và sau.</span>
            <span className="hidden sm:inline">Kéo thanh đối chiếu (hoặc dùng phím mũi tên trái/phải) để xem sự khác biệt về trải nghiệm khách và đường lui vận hành.</span>
          </p>
        </div>

        {/* Mobile crisp card toggle (no text overlap or clipping on narrow phones) */}
        <div className="mt-8 sm:hidden">
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            <button
              type="button"
              onClick={() => setMobileSide('before')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mobileSide === 'before'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                  : 'text-slate-400 border border-transparent'
              }`}
            >
              Trước · QR dán bàn
            </button>
            <button
              type="button"
              onClick={() => setMobileSide('after')}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold transition ${
                mobileSide === 'after'
                  ? 'bg-teal-500/20 text-teal-200 border border-teal-400/40'
                  : 'text-slate-400 border border-transparent'
              }`}
            >
              Sau · Q-SYNC + MAIL
            </button>
          </div>

          {mobileSide === 'before' ? (
            <div className="mt-4 rounded-2xl border border-rose-500/30 bg-gradient-to-br from-[#1F1720] to-slate-950 p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                TRƯỚC · QR dán bàn truyền thống
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-50">
                Dễ hỏng, dễ bị dán đè &amp; dễ kẹt khi cao điểm
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                {BEFORE_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-teal-500/30 bg-gradient-to-br from-[#0A2229] to-slate-950 p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                SAU · Q-SYNC + MAIL
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-50">
                Điểm chạm Wi-Fi ổn định, có đường lui 2 tầng
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-200">
                {AFTER_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Desktop/Tablet interactive Before/After Drag Panel */}
        <div className="relative mt-10 hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 select-none sm:block">
          <div className="relative min-h-[380px] sm:min-h-[340px]">
            {/* AFTER LAYER (Background full width) */}
            <div className="flex h-full min-h-[380px] sm:min-h-[340px] w-full flex-col justify-between bg-gradient-to-br from-[#0A2229] via-slate-950 to-[#0B1120] p-6 sm:p-10">
              <div className="ml-auto max-w-md text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/40 bg-teal-500/15 px-3 py-1 text-xs font-semibold text-teal-200">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  SAU · Q-SYNC + MAIL
                </span>
                <h3 className="mt-4 text-xl font-bold text-slate-50 sm:text-2xl">
                  Điểm chạm Wi-Fi ổn định, có đường lui 2 tầng
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                  {AFTER_POINTS.map((p) => (
                    <li key={p} className="flex items-start justify-end gap-2.5">
                      <span>{p}</span>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* BEFORE LAYER (Clipped by slider %) */}
            <div
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              className="pointer-events-none absolute inset-0 flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1F1720] via-slate-950 to-[#141118] p-6 sm:p-10"
            >
              <div className="max-w-md">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  TRƯỚC · QR dán bàn truyền thống
                </span>
                <h3 className="mt-4 text-xl font-bold text-slate-50 sm:text-2xl">
                  Dễ hỏng, dễ bị dán đè &amp; dễ kẹt khi cao điểm
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                  {BEFORE_POINTS.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Divider line + handle */}
            <div
              style={{ left: `${split}%` }}
              className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-teal-300 shadow-[0_0_20px_rgba(45,212,191,0.65)]"
            >
              <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-teal-200 bg-slate-950 text-teal-200 shadow-lg">
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>

            {/* Accessible full-area range control */}
            <input
              type="range"
              min={10}
              max={90}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Thanh kéo so sánh trước và sau giữa QR dán bàn và Q-SYNC"
              className="ba-range absolute inset-0 h-full w-full opacity-100"
            />
          </div>
        </div>

        {/* Accessible quick buttons for tablet/keyboard */}
        <div className="mt-4 hidden flex-wrap items-center justify-between gap-3 text-xs text-slate-400 sm:flex">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSplit(85)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 hover:border-rose-400/50 hover:text-rose-200"
            >
              Xem rõ Trước (QR dán)
            </button>
            <button
              type="button"
              onClick={() => setSplit(50)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 hover:border-slate-600 hover:text-slate-100"
            >
              50 / 50
            </button>
            <button
              type="button"
              onClick={() => setSplit(15)}
              className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 hover:border-teal-400/50 hover:text-teal-200"
            >
              Xem rõ Sau (Q-SYNC + MAIL)
            </button>
          </div>
          <span className="font-mono">Vị trí thanh kéo: {split}%</span>
        </div>
      </div>
    </section>
  );
}

