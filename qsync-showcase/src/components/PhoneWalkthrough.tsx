import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CreditCard,
  KeyRound,
  MessageSquareText,
  QrCode,
  ShieldCheck,
  Smartphone,
  Utensils,
  Wifi,
  WifiOff,
} from 'lucide-react';

interface WalkthroughStep {
  number: string;
  label: string;
  title: string;
  description: string;
  note: string;
}

const STEPS: WalkthroughStep[] = [
  {
    number: '01',
    label: 'Điểm chạm Wi-Fi',
    title: 'Kết nối Wi-Fi tự mở thực đơn',
    description:
      'Khách chọn sóng Wi-Fi nội bộ của quán, trang chào Captive Portal bật thẳng E-Menu ngay tại bàn — không hỏi mật khẩu, không tải app, không phụ thuộc mã QR giấy dễ rách hoặc bị dán đè.',
    note: 'Không hứa tự bật 100% mọi thiết bị: nếu máy khách đứng im, màn hình bước 05 luôn có đường lui.',
  },
  {
    number: '02',
    label: 'Chọn món real-time',
    title: 'Chọn món, ghép combo & báo hết món tức thì',
    description:
      'Giao diện gọn cho thao tác một tay, chỉ giữ 1 gợi ý combo hợp ngữ cảnh. Khi bếp đánh dấu tạm hết món, thực đơn trên máy khách tự khóa ngay để tránh gọi hụt.',
    note: 'Dữ liệu đồng bộ trực tiếp với Menu Board ca Sáng / Trưa / Tối.',
  },
  {
    number: '03',
    label: 'Bếp & Thu ngân',
    title: 'Đơn đổ song song sang bếp (KDS) và thu ngân',
    description:
      'Ngay khi khách chốt, phiếu đơn đồng bộ lên màn hình bếp, máy thu ngân và điện thoại nhân viên. Mỗi lượt đặt mang một Idempotency Key duy nhất để chặn gửi trùng.',
    note: 'Không phải chờ nhân viên chép tay vào giờ cao điểm.',
  },
  {
    number: '04',
    label: 'Thanh toán linh hoạt',
    title: 'QR khớp tiền trả trước hoặc báo thu trả sau',
    description:
      'Quán cafe có thể bật VietQR trả trước ngay trên web trước khi đơn xuống bếp; nhà hàng gọi nhiều lượt có thể chọn trả sau để nhân viên nhận thông báo và mang QR tới bàn.',
    note: 'Tích hợp QR trong showcase đang chạy mô phỏng cục bộ (mock).',
  },
  {
    number: '05',
    label: 'Đường lui MAIL',
    title: '3 tầng dự phòng khi thiết bị hoặc mạng trục trặc',
    description:
      'Lưới dự phòng MAIL giữ cho quầy bếp không bị đứt nhịp với 3 lối thoát rõ ràng: mã QR dự phòng tại bàn, web nội bộ cho nhân viên bấm hộ, và mẫu tin nhắn Zalo Bot đẩy in nội bộ.',
    note: 'Mọi kênh đều đi qua cùng một cơ chế kiểm soát trùng đơn.',
  },
];

function PhoneScreenContent({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="flex h-full flex-col justify-between p-5">
        <div className="pt-4 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-500/15 text-teal-300">
            <Wifi className="h-8 w-8" aria-hidden="true" />
          </div>
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-teal-300">
            Wi-Fi nội bộ
          </p>
          <h4 className="mt-2 text-xl font-bold text-slate-50">
            Q-SYNC · Bàn 04
          </h4>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Đã kết nối mạng quán. Thực đơn sẵn sàng mở ngay.
          </p>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-900 p-4 text-left">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium text-slate-100">Cổng vào</span>
              <span className="font-mono text-teal-300">Captive Portal</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium text-slate-100">Tải ứng dụng</span>
              <span>Không cần</span>
            </div>
          </div>
          <div className="flex h-12 items-center justify-center rounded-xl bg-teal-400 text-sm font-bold text-slate-950">
            Mở thực đơn ngay
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="flex h-full flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-teal-300">Thực đơn · Bàn 04</p>
            <span className="font-mono text-[11px] text-slate-400">2 món</span>
          </div>
          <h4 className="mt-1 text-lg font-bold text-slate-50">Chọn món nhanh</h4>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl bg-slate-900 p-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-100">Cà phê muối</p>
                <p className="font-mono text-xs text-teal-300">42.000đ</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-400 font-mono text-xs font-bold text-slate-950">
                1
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-900 p-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-100">Croissant bơ Pháp</p>
                <p className="font-mono text-xs text-cyan-300">+28.000đ (Combo)</p>
              </div>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-400 font-mono text-xs font-bold text-slate-950">
                1
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-slate-900/50 p-3.5 opacity-55">
              <div>
                <p className="text-sm font-medium text-slate-300 line-through">Matcha Latte Uji</p>
                <p className="text-xs text-rose-300">Tạm hết hàng</p>
              </div>
              <span className="text-[11px] text-slate-400">Khóa</span>
            </div>
          </div>
        </div>

        <div className="flex h-12 items-center justify-between rounded-xl bg-teal-400 px-4 text-sm font-bold text-slate-950">
          <span>Xác nhận giỏ</span>
          <span className="font-mono">70.000đ</span>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="flex h-full flex-col justify-between p-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-teal-300">
            Đồng bộ tức thì
          </p>
          <h4 className="mt-1 text-lg font-bold text-slate-50">
            Đã đẩy sang KDS &amp; Thu ngân
          </h4>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl bg-slate-900 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                  <Utensils className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  Màn hình bếp (KDS)
                </span>
                <span className="text-teal-300">Đang làm</span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                1x Cà phê muối · 1x Croissant bơ Pháp
              </p>
            </div>

            <div className="rounded-xl bg-slate-900 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-100">
                  <Smartphone className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  Máy nhân viên
                </span>
                <span className="text-sky-300">Đã nhận</span>
              </div>
              <p className="mt-2 text-xs text-slate-300">
                Bàn 04 · Tổng 70.000đ
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-900 p-3.5 text-xs text-slate-200">
          <KeyRound className="h-4 w-4 shrink-0 text-teal-300" aria-hidden="true" />
          <span className="font-mono text-[11px]">Key: QS-CF04-9K2M</span>
          <span className="ml-auto text-teal-300">Chống trùng</span>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="flex h-full flex-col justify-between p-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-300">
            Thanh toán QR
          </p>
          <h4 className="mt-1 text-lg font-bold text-slate-50">
            Trả trước hoặc trả sau
          </h4>

          <div className="mt-4 flex flex-col items-center rounded-2xl bg-white p-5 text-slate-950">
            <QrCode className="h-24 w-24 text-slate-950" aria-hidden="true" />
            <p className="mt-2 font-mono text-base font-bold">70.000đ</p>
            <p className="text-[11px] text-slate-600">Bàn 04 · VietQR mô phỏng</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-teal-500/15 p-3 text-teal-200">
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            <p className="mt-1.5 font-semibold">Trả trước</p>
            <p className="text-[11px] text-slate-300">Khớp đơn ngay</p>
          </div>
          <div className="rounded-xl bg-slate-900 p-3 text-slate-200">
            <CheckCircle2 className="h-4 w-4 text-sky-300" aria-hidden="true" />
            <p className="mt-1.5 font-semibold">Trả sau</p>
            <p className="text-[11px] text-slate-400">Gộp cuối bữa</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-300">
          Đường lui MAIL
        </p>
        <h4 className="mt-1 text-lg font-bold text-slate-50">
          3 lối thoát khi sự cố
        </h4>

        <div className="mt-5 space-y-2.5">
          {[
            { icon: QrCode, title: 'QR dự phòng tại bàn', desc: 'Khi máy không tự bật portal' },
            { icon: ShieldCheck, title: 'Web nhân viên bấm hộ', desc: 'Chốt đơn ngay vào KDS' },
            { icon: MessageSquareText, title: 'Mẫu Zalo Bot / in nội bộ', desc: 'Khi mất mạng hoặc kẹt in' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3 rounded-xl bg-slate-900 p-3.5">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-slate-100">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-amber-500/15 px-3.5 py-3 text-xs text-amber-200">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          Vẫn giữ luồng đơn
        </span>
        <Check className="h-4 w-4" aria-hidden="true" />
      </div>
    </div>
  );
}

export function PhoneWalkthrough() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);

  // Native scrolling ONLY — IntersectionObserver drives active phone screen
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx) && idx >= 0 && idx < STEPS.length) {
              setActiveStep(idx);
            }
          }
        }
      },
      {
        rootMargin: '-35% 0px -38% 0px',
        threshold: 0.1,
      }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id="walkthrough" className="border-b border-slate-800/70 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-300">
            Luồng vận hành 5 bước
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Cuộn tới đâu, màn hình điện thoại chuyển tới đó
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Cuộn dọc tự nhiên để xem trọn vẹn hành trình từ lúc khách chạm Wi-Fi đến lúc đơn có đường lui dự phòng trên MAIL.
          </p>
        </div>

        {/* Mobile compact sticky step bar (keeps active step always visible while scrolling on phones) */}
        <div className="sticky top-16 z-20 -mx-5 mt-8 border-y border-slate-800/90 bg-[#0B1120]/95 px-5 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-teal-300">
                Bước {STEPS[activeStep].number} / 05 · {STEPS[activeStep].label}
              </p>
              <p className="truncate text-sm font-semibold text-slate-100">
                {STEPS[activeStep].title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {STEPS.map((s, idx) => (
                <button
                  key={`m-${s.number}`}
                  type="button"
                  aria-label={`Xem bước ${s.number}`}
                  onClick={() => {
                    setActiveStep(idx);
                    stepRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className={`h-2.5 rounded-full transition-all ${
                    activeStep === idx ? 'w-6 bg-teal-400' : 'w-2.5 bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: 5 editorial scroll steps (clean typography, minimal chrome) */}
          <div className="order-2 space-y-2 lg:order-1 lg:col-span-7 lg:space-y-0">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <article
                  key={step.number}
                  data-step-index={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveStep(idx)}
                  className={`cursor-pointer border-l-2 py-6 pl-5 transition-colors duration-300 sm:pl-8 lg:min-h-[270px] lg:py-12 ${
                    isActive
                      ? 'border-teal-400'
                      : 'border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? 'text-teal-300' : 'text-slate-500'
                      }`}
                    >
                      {step.number}
                    </span>
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      {step.label}
                    </span>
                  </div>

                  <h3
                    className={`mt-2.5 text-xl font-bold tracking-tight transition-colors sm:mt-3 sm:text-3xl ${
                      isActive ? 'text-slate-50' : 'text-slate-400'
                    }`}
                  >
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                    {step.description}
                  </p>

                  <p className="mt-3 text-xs text-slate-400 sm:mt-4 sm:text-sm">
                    {step.note}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Right: Single Sticky Phone Frame */}
          <div className="order-1 lg:sticky lg:top-24 lg:order-2 lg:col-span-5">
            <div className="mx-auto max-w-[300px] sm:max-w-[320px]">
              {/* Step selector dots (desktop) */}
              <div className="mb-4 hidden items-center justify-between px-1 lg:flex">
                <span className="font-mono text-xs text-slate-400">
                  Bước <strong className="text-teal-300">{STEPS[activeStep].number}</strong> / 05
                </span>
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Chọn bước minh họa trên điện thoại">
                  {STEPS.map((s, idx) => (
                    <button
                      key={s.number}
                      type="button"
                      role="tab"
                      aria-selected={activeStep === idx}
                      aria-label={`Xem bước ${s.number}: ${s.title}`}
                      onClick={() => setActiveStep(idx)}
                      className={`h-2 rounded-full transition-all ${
                        activeStep === idx
                          ? 'w-7 bg-teal-400'
                          : 'w-2 bg-slate-700 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Phone Hardware Frame */}
              <div className="rounded-[2.25rem] border-[6px] border-slate-800 bg-[#09111F] p-2 shadow-2xl shadow-teal-950/30 sm:rounded-[2.5rem]">
                {/* Notch / speaker pill */}
                <div className="mx-auto mb-2 h-1.5 w-20 rounded-full bg-slate-800" aria-hidden="true" />

                {/* Single screen area transitioning smoothly per step */}
                <div
                  key={activeStep}
                  className="h-[410px] overflow-y-auto rounded-[1.65rem] bg-[#0B1424] transition-opacity duration-300 sm:h-[440px] sm:rounded-[1.85rem]"
                >
                  <PhoneScreenContent step={activeStep} />
                </div>

                {/* Home indicator */}
                <div className="mx-auto mt-2.5 h-1 w-24 rounded-full bg-slate-700/80" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

