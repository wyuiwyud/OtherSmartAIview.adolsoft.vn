import { useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MapPin, Phone, Store, AlertCircle, Users } from 'lucide-react';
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
      next.brandName = 'Vui lòng nhập tên thương hiệu hoặc quán.';
    }
    const digits = phone.replace(/[^\d]/g, '');
    if (!digits || digits.length < 9 || digits.length > 11) {
      next.phone = 'Vui lòng nhập số điện thoại hợp lệ (9–11 số).';
    }
    if (!location.trim()) {
      next.location = 'Vui lòng nhập địa chỉ hoặc khu vực khảo sát.';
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
        setErrorMessage('Mô phỏng lỗi gửi mạng (MOCK). Dữ liệu vẫn được giữ trên form để thử lại.');
        return;
      }
      setStatus('success');
    }, 650);
  };

  return (
    <section id="pilot" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left: Pilot pitch & early-stage team */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-teal-300">
              Khảo sát Pilot thực địa
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Thí điểm gọn tại 1 điểm bán trước khi nhân chuỗi
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Đội ngũ triển khai Q-SYNC cùng <MailNote compact /> kiểm tra thực tế ánh sáng, góc đặt màn hình và vùng phủ sóng Wi-Fi để đề xuất phương án phù hợp nhất cho quán.
            </p>

            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                <Users className="h-4 w-4 text-teal-300" aria-hidden="true" />
                Đội ngũ giai đoạn đầu phụ trách Pilot
              </h3>
              <ul className="mt-4 space-y-3.5 text-sm">
                {PILOT_TEAM.map((member) => (
                  <li key={member.name} className="border-b border-slate-800/80 pb-3 last:border-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-semibold text-slate-100">{member.name}</span>
                      <span className="font-mono text-[11px] text-teal-300">{member.role}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{member.scope}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: 3-field minimal Pilot Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-[#0D1526] p-6 sm:p-8 shadow-2xl shadow-teal-950/15">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-50">Đăng ký khảo sát Pilot</h3>
                <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-200">
                  MOCK MODE · Lưu cục bộ
                </span>
              </div>

              {status === 'success' ? (
                <div className="rounded-xl border border-teal-400/40 bg-teal-500/10 p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-300" aria-hidden="true" />
                    <div>
                      <h4 className="text-base font-bold text-teal-100">
                        Đã ghi nhận đăng ký khảo sát (mô phỏng)
                      </h4>
                      <p className="mt-2 text-sm text-slate-200">
                        Thương hiệu: <strong>{brandName}</strong> · SĐT: <strong>{phone}</strong> · Địa điểm: <strong>{location}</strong>.
                      </p>
                      <p className="mt-2 text-xs text-slate-300">
                        Lưu ý: Form đang chạy ở chế độ <strong>mock</strong> nên chưa gửi dữ liệu ra máy chủ thật.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setStatus('idle');
                          setBrandName('');
                          setPhone('');
                          setLocation('');
                        }}
                        className="mt-4 rounded-lg border border-teal-400/40 bg-slate-950 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-slate-900"
                      >
                        Tạo đăng ký thử mới
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Field 1 */}
                  <div>
                    <label htmlFor="pilot-brand" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-200">
                      <Store className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Tên thương hiệu / Quán <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="pilot-brand"
                      type="text"
                      required
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Ví dụ: Cafe Sáng Mới — Quận 1"
                      aria-invalid={Boolean(fieldErrors.brandName)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-teal-400 focus:outline-none"
                    />
                    {fieldErrors.brandName && (
                      <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.brandName}</p>
                    )}
                  </div>

                  {/* Field 2 */}
                  <div>
                    <label htmlFor="pilot-phone" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-200">
                      <Phone className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Số điện thoại liên hệ <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="pilot-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ví dụ: 0901 234 567"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-teal-400 focus:outline-none"
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.phone}</p>
                    )}
                  </div>

                  {/* Field 3 */}
                  <div>
                    <label htmlFor="pilot-location" className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-200">
                      <MapPin className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Địa điểm khảo sát <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="pilot-location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Ví dụ: 120 Nguyễn Đình Chiểu, Q.3, TP.HCM"
                      aria-invalid={Boolean(fieldErrors.location)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-teal-400 focus:outline-none"
                    />
                    {fieldErrors.location && (
                      <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.location}</p>
                    )}
                  </div>

                  {status === 'error' && errorMessage && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400">
                      <input
                        type="checkbox"
                        checked={simulateError}
                        onChange={(e) => setSimulateError(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-950 accent-teal-500"
                      />
                      Mô phỏng trạng thái lỗi gửi form
                    </label>
                    <span className="text-[11px] text-slate-500">Chỉ 3 trường bắt buộc</span>
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-500 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-60"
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

                  <p className="text-center text-xs text-slate-400">
                    Chế độ hiện tại là <strong>mock cục bộ</strong> — khi triển khai thật sẽ nối tới API/CRM theo cấu hình AdolSoft.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

