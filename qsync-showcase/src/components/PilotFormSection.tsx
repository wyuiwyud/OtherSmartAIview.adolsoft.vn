import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MapPin, Phone, Store, AlertCircle } from 'lucide-react';
import { PILOT_TEAM } from '../data/mockData';
import { MailNote } from './MailNote';

type FormState = 'idle' | 'loading' | 'success' | 'error';

export function PilotFormSection() {
  const [brandName, setBrandName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [simulateError, setSimulateError] = useState(false);

  const [status, setStatus] = useState<FormState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    brandName?: string;
    phone?: string;
    location?: string;
  }>({});

  const validate = () => {
    const next: typeof fieldErrors = {};
    if (!brandName.trim()) {
      next.brandName = 'Vui lòng nhập tên quán hoặc thương hiệu.';
    }
    const digits = phone.replace(/[^\d]/g, '');
    if (!digits || digits.length < 9 || digits.length > 11) {
      next.phone = 'Vui lòng nhập số điện thoại hợp lệ (9–11 số).';
    }
    if (!location.trim()) {
      next.location = 'Vui lòng nhập địa điểm khảo sát.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!validate()) {
      setStatus('idle');
      return;
    }

    setStatus('loading');
    setTimeout(() => {
      if (simulateError) {
        setStatus('error');
        setErrorMessage('Mô phỏng lỗi gửi mạng (MOCK). Dữ liệu vẫn được giữ lại để thử gửi lại.');
        return;
      }
      setStatus('success');
    }, 550);
  };

  return (
    <section id="pilot" className="bg-[#F6F4EF] py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          {/* Left: Pitch + Early-stage team */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#0F6A62]">
              Khảo sát Pilot thực địa
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#141413] sm:text-4xl">
              Thí điểm gọn tại 1 điểm bán trước khi nhân chuỗi
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#42403C]">
              Đội ngũ triển khai Q-SYNC cùng <MailNote /> kiểm tra ánh sáng, góc đặt màn hình và vùng phủ sóng Wi-Fi để đề xuất cấu hình vừa vặn nhất.
            </p>

            <div className="mt-9 border-t border-[#E0DCD2] pt-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C5A55]">
                Đội ngũ giai đoạn đầu
              </p>
              <ul className="mt-4 space-y-4 text-sm">
                {PILOT_TEAM.map((m) => (
                  <li key={m.name}>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-semibold text-[#141413]">{m.name}</span>
                      <span className="font-mono text-[11px] text-[#0F6A62]">{m.role}</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5C5A55]">{m.scope}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Minimal 3-field Pilot Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E0DCD2] bg-white p-6 sm:p-10 shadow-[0_18px_50px_-30px_rgba(20,20,19,0.2)]">
              <div className="mb-7 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE8DF] pb-4">
                <h3 className="text-xl font-bold text-[#141413]">Đăng ký khảo sát Pilot</h3>
                <span className="font-mono text-[11px] text-[#5C5A55]">MOCK · Lưu cục bộ</span>
              </div>

              {status === 'success' ? (
                <div className="rounded-2xl bg-[#E6F0EE] p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F6A62]" aria-hidden="true" />
                    <div>
                      <h4 className="text-base font-bold text-[#141413]">
                        Đã ghi nhận đăng ký khảo sát (mô phỏng)
                      </h4>
                      <p className="mt-2 text-sm text-[#2F3E3B]">
                        Quán: <strong>{brandName}</strong> · SĐT: <strong>{phone}</strong> · Địa điểm: <strong>{location}</strong>.
                      </p>
                      <p className="mt-2 text-xs text-[#5C5A55]">
                        Chế độ hiện tại là mock — chưa gửi dữ liệu ra máy chủ thật.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatus('idle');
                          setBrandName('');
                          setPhone('');
                          setLocation('');
                        }}
                        className="mt-4 text-xs font-semibold text-[#0F6A62] underline underline-offset-4 hover:text-[#141413]"
                      >
                        Tạo đăng ký thử mới
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label htmlFor="pilot-brand" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#141413]">
                      <Store className="h-4 w-4 text-[#0F6A62]" aria-hidden="true" />
                      Tên quán <span className="text-[#9E3B2E]">*</span>
                    </label>
                    <input
                      id="pilot-brand"
                      type="text"
                      required
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Ví dụ: Cafe Sáng Mới — Quận 1"
                      aria-invalid={Boolean(fieldErrors.brandName)}
                      className="w-full rounded-xl border border-[#D8D3C8] bg-[#FBFAF7] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] transition focus:border-[#0F6A62] focus:bg-white focus:outline-none sm:text-sm"
                    />
                    {fieldErrors.brandName && (
                      <p className="mt-1.5 text-xs text-[#9E3B2E]">{fieldErrors.brandName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pilot-phone" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#141413]">
                      <Phone className="h-4 w-4 text-[#0F6A62]" aria-hidden="true" />
                      Số điện thoại <span className="text-[#9E3B2E]">*</span>
                    </label>
                    <input
                      id="pilot-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ví dụ: 0901 234 567"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className="w-full rounded-xl border border-[#D8D3C8] bg-[#FBFAF7] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] transition focus:border-[#0F6A62] focus:bg-white focus:outline-none sm:text-sm"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-xs text-[#9E3B2E]">{fieldErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pilot-location" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[#141413]">
                      <MapPin className="h-4 w-4 text-[#0F6A62]" aria-hidden="true" />
                      Địa điểm khảo sát <span className="text-[#9E3B2E]">*</span>
                    </label>
                    <input
                      id="pilot-location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Ví dụ: 120 Nguyễn Đình Chiểu, Q.3, TP.HCM"
                      aria-invalid={Boolean(fieldErrors.location)}
                      className="w-full rounded-xl border border-[#D8D3C8] bg-[#FBFAF7] px-4 py-3 text-base text-[#141413] placeholder:text-[#8E8A80] transition focus:border-[#0F6A62] focus:bg-white focus:outline-none sm:text-sm"
                    />
                    {fieldErrors.location && (
                      <p className="mt-1.5 text-xs text-[#9E3B2E]">{fieldErrors.location}</p>
                    )}
                  </div>

                  {status === 'error' && errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl bg-[#FAEDE9] p-3.5 text-xs text-[#8C2F23]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#5C5A55]">
                      <input
                        type="checkbox"
                        checked={simulateError}
                        onChange={(e) => setSimulateError(e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#0F6A62]"
                      />
                      Mô phỏng lỗi gửi form
                    </label>
                    <span className="text-[11px] text-[#78756E]">Chỉ 3 trường bắt buộc</span>
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#141413] text-sm font-semibold text-[#F6F4EF] transition hover:bg-[#0F6A62] disabled:opacity-60"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Đang gửi mô phỏng...
                      </>
                    ) : (
                      'Gửi yêu cầu khảo sát Pilot'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
