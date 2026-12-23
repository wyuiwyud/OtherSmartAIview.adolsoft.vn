import { useMemo, useState } from 'react';
import {
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  MessageSquareWarning,
  Minus,
  Monitor,
  Plus,
  QrCode,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tv,
  UtensilsCrossed,
  WifiOff,
  Coffee,
} from 'lucide-react';
import {
  DAYPART_META,
  INITIAL_ORDERS,
  MENU_ITEMS,
  VENUE_META,
  formatVND,
  generateIdempotencyKey,
} from '../data/mockData';
import type {
  CartEntry,
  Daypart,
  OrderChannel,
  OrderRecord,
  OrderStatus,
  PaymentMode,
  SandboxEvent,
  VenueType,
} from '../types';
import { MailNote } from './MailNote';

type ActiveTab = 'guest' | 'merchant' | 'board';

function nowHHMM(): string {
  const d = new Date();
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function makeEvent(
  channel: SandboxEvent['channel'],
  message: string,
  tone: SandboxEvent['tone'] = 'neutral'
): SandboxEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: nowHHMM(),
    channel,
    message,
    tone,
  };
}

/** Deterministic local SVG placeholder simulating VietQR (no external API call) */
function MockVietQRSvg({ code }: { code: string }) {
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cells = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const active = isCorner
        ? r === 0 || r === 2 || r === 6 || r === 8 || c === 0 || c === 2 || c === 6 || c === 8 || (r === 1 && c === 1) || (r === 1 && c === 7) || (r === 7 && c === 1)
        : (seed + r * 13 + c * 7) % 2 === 0;
      if (active) {
        cells.push(
          <rect key={`${r}-${c}`} x={c * 10 + 5} y={r * 10 + 5} width={8} height={8} rx={1.5} fill="#0F172A" />
        );
      }
    }
  }
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-28 w-28 rounded-lg bg-white p-1.5 shadow-inner"
      role="img"
      aria-label={`Mã VietQR mô phỏng cho đơn ${code}`}
    >
      {cells}
    </svg>
  );
}

export function DemoSandbox() {
  // Shared single client state across all 3 tabs
  const [activeTab, setActiveTab] = useState<ActiveTab>('guest');
  const [venue, setVenue] = useState<VenueType>('cafe');
  const [daypart, setDaypart] = useState<Daypart>('lunch');
  const [soldOutIds, setSoldOutIds] = useState<string[]>(['cf-matcha']);
  const [cart, setCart] = useState<CartEntry[]>([{ itemId: 'cf-muoi', quantity: 1 }]);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('prepaid');
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [events, setEvents] = useState<SandboxEvent[]>([
    makeEvent('SYSTEM', 'Khởi tạo dữ liệu mẫu cục bộ (MOCK MODE — không gọi API thật).', 'neutral'),
    makeEvent('WIFI', 'Điểm chạm Wi-Fi sẵn sàng; 3 tab đang dùng chung 1 state.', 'teal'),
  ]);

  // Fallback simulation UI states in Tab 2
  const [showStaffWebFallback, setShowStaffWebFallback] = useState(false);
  const [showZaloFallback, setShowZaloFallback] = useState(false);
  const [staffTableInput, setStaffTableInput] = useState('Bàn 05');
  const [staffQuickItemId, setStaffQuickItemId] = useState('cf-coldbrew');
  const [copiedZalo, setCopiedZalo] = useState(false);

  // Guest order confirmation feedback
  const [lastCreatedKey, setLastCreatedKey] = useState<string | null>(null);

  const venueItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.venue === venue),
    [venue]
  );

  const boardItems = useMemo(
    () => venueItems.filter((item) => item.dayparts.includes(daypart)),
    [venueItems, daypart]
  );

  const cartDetails = useMemo(
    () =>
      cart
        .map((entry) => {
          const item = MENU_ITEMS.find((m) => m.id === entry.itemId);
          return item ? { ...entry, item } : null;
        })
        .filter((x): x is { itemId: string; quantity: number; note?: string; item: (typeof MENU_ITEMS)[number] } => Boolean(x)),
    [cart]
  );

  const cartTotal = useMemo(
    () => cartDetails.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cartDetails]
  );

  const cartCount = useMemo(
    () => cartDetails.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartDetails]
  );

  const activeKdsCount = useMemo(
    () => orders.filter((o) => o.status !== 'ready').length,
    [orders]
  );

  const estimatedWaitMin = useMemo(() => {
    return DAYPART_META[daypart].baseWaitMin + activeKdsCount * 2;
  }, [daypart, activeKdsCount]);

  // Suggested combo based on first item in cart (max 1 crisp suggestion)
  const suggestedCombo = useMemo(() => {
    for (const entry of cartDetails) {
      if (entry.item.comboId && !soldOutIds.includes(entry.item.comboId)) {
        const comboItem = MENU_ITEMS.find((m) => m.id === entry.item.comboId);
        if (comboItem && !cart.some((c) => c.itemId === comboItem.id)) {
          return {
            parentName: entry.item.name,
            label: entry.item.comboTag ?? `Thêm ${comboItem.name}`,
            comboItem,
          };
        }
      }
    }
    return null;
  }, [cartDetails, cart, soldOutIds]);

  const addLog = (channel: SandboxEvent['channel'], message: string, tone: SandboxEvent['tone'] = 'neutral') => {
    setEvents((prev) => [makeEvent(channel, message, tone), ...prev].slice(0, 10));
  };

  const handleVenueChange = (next: VenueType) => {
    setVenue(next);
    setCart([]);
    setLastCreatedKey(null);
    const defaultQuick = MENU_ITEMS.find((m) => m.venue === next);
    if (defaultQuick) setStaffQuickItemId(defaultQuick.id);
    addLog('WIFI', `Chuyển quán mẫu sang ${VENUE_META[next].label} (${VENUE_META[next].defaultTable}).`, 'sky');
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === itemId);
      if (!existing && delta > 0) return [...prev, { itemId, quantity: delta }];
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) return prev.filter((c) => c.itemId !== itemId);
      return prev.map((c) => (c.itemId === itemId ? { ...c, quantity: nextQty } : c));
    });
  };

  const toggleSoldOut = (itemId: string) => {
    const item = MENU_ITEMS.find((m) => m.id === itemId);
    setSoldOutIds((prev) => {
      const isNowSoldOut = !prev.includes(itemId);
      addLog(
        'BOARD',
        `${isNowSoldOut ? 'Đánh dấu tạm hết' : 'Mở bán lại'}: ${item?.name ?? itemId} (đồng bộ sang Tab Khách).`,
        isNowSoldOut ? 'amber' : 'teal'
      );
      if (isNowSoldOut) {
        setCart((c) => c.filter((entry) => entry.itemId !== itemId));
      }
      return isNowSoldOut ? [...prev, itemId] : prev.filter((id) => id !== itemId);
    });
  };

  const createOrder = (
    itemsPayload: OrderRecord['items'],
    tableCode: string,
    channel: OrderChannel,
    mode: PaymentMode,
    targetVenue: VenueType
  ) => {
    const total = itemsPayload.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const idempotencyKey = generateIdempotencyKey(VENUE_META[targetVenue].tablePrefix);
    const newOrder: OrderRecord = {
      id: `ORD-${100 + orders.length + 1}`,
      idempotencyKey,
      tableCode,
      venue: targetVenue,
      items: itemsPayload,
      total,
      paymentMode: mode,
      channel,
      status: 'pending',
      createdAt: nowHHMM(),
      paidMock: mode === 'prepaid',
      duplicateBlockedCount: 0,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLastCreatedKey(idempotencyKey);

    const channelLabel =
      channel === 'qsync_wifi'
        ? 'Wi-Fi 1 chạm'
        : channel === 'staff_web'
          ? 'Web NV bấm hộ (MAIL dự phòng)'
          : 'Zalo Bot (MAIL dự phòng)';

    addLog(
      channel === 'qsync_wifi' ? 'KDS' : channel === 'staff_web' ? 'STAFF' : 'ZALO',
      `Đơn mới ${newOrder.id} (${tableCode}) · ${formatVND(total)} · Kênh: ${channelLabel} · Key: ${idempotencyKey}.`,
      channel === 'qsync_wifi' ? 'teal' : 'amber'
    );
  };

  const handleGuestSubmitOrder = () => {
    if (cartDetails.length === 0) return;
    const payload = cartDetails.map((e) => ({
      itemId: e.item.id,
      name: e.item.name,
      price: e.item.price,
      quantity: e.quantity,
    }));
    createOrder(payload, VENUE_META[venue].defaultTable, 'qsync_wifi', paymentMode, venue);
    setCart([]);
  };

  const handleStaffFallbackOrder = () => {
    const item = MENU_ITEMS.find((m) => m.id === staffQuickItemId) ?? venueItems[0];
    if (!item) return;
    createOrder(
      [{ itemId: item.id, name: item.name, price: item.price, quantity: 1 }],
      staffTableInput.trim() || 'Bàn dự phòng',
      'staff_web',
      'postpaid',
      item.venue
    );
    setShowStaffWebFallback(false);
  };

  const handleSimulateDuplicate = () => {
    const latest = orders[0];
    if (!latest) return;
    setOrders((prev) =>
      prev.map((o, i) =>
        i === 0 ? { ...o, duplicateBlockedCount: o.duplicateBlockedCount + 1 } : o
      )
    );
    addLog(
      'IDEMPOTENCY',
      `Chặn gửi trùng đơn ${latest.id} — key ${latest.idempotencyKey} đã tồn tại trên MAIL.`,
      'sky'
    );
  };

  const handleAdvanceStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
    const label = nextStatus === 'preparing' ? 'Đang chế biến' : 'Hoàn tất / sẵn sàng';
    addLog('KDS', `Cập nhật ${orderId} → ${label}.`, 'teal');
  };

  const handleMarkPaid = (orderId: string) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, paidMock: true } : o)));
    addLog('STAFF', `Xác nhận thu tiền VietQR (MOCK) cho ${orderId}.`, 'teal');
  };

  const handleReset = () => {
    setVenue('cafe');
    setDaypart('lunch');
    setSoldOutIds(['cf-matcha']);
    setCart([{ itemId: 'cf-muoi', quantity: 1 }]);
    setPaymentMode('prepaid');
    setOrders(INITIAL_ORDERS);
    setShowStaffWebFallback(false);
    setShowZaloFallback(false);
    setLastCreatedKey(null);
    setEvents([
      makeEvent('SYSTEM', 'Đã reset kịch bản demo về trạng thái mặc định.', 'neutral'),
    ]);
  };

  const zaloMessageTemplate = useMemo(() => {
    const ref = orders[0];
    const itemsText = ref
      ? ref.items.map((i) => `- ${i.quantity}x ${i.name}`).join('\n')
      : '- 1x Cà phê muối Signature';
    return `[QSYNC-MAIL] ${ref?.tableCode ?? 'Bàn 04'} | ${ref?.paymentMode === 'prepaid' ? 'ĐÃ CK (MOCK)' : 'TRẢ SAU'}\nKEY: ${ref?.idempotencyKey ?? 'QS-CF04-DEMO'}\n${itemsText}\nTổng: ${formatVND(ref?.total ?? 42000)}\n#IN_BEP`;
  }, [orders]);

  const handleCopyZalo = async () => {
    try {
      await navigator.clipboard.writeText(zaloMessageTemplate);
    } catch {
      // Clipboard API may be blocked in insecure contexts
    }
    setCopiedZalo(true);
    addLog('ZALO', 'Mô phỏng đẩy tin nhắn mẫu vào nhóm Zalo Bot → máy in bếp (MOCK).', 'amber');
    setTimeout(() => setCopiedZalo(false), 2000);
  };

  return (
    <section id="demo" className="border-b border-slate-800/80 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-teal-300">
              Interactive Demo Sandbox · Shared State
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Thử nghiệm trực tiếp 3 góc nhìn đồng bộ
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Đặt món ở Tab 1 → đơn nhảy ngay sang Tab 2 (<MailNote compact />). Đánh dấu hết món ở Tab 3 → Tab 1 khóa món tức thì.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-200">
              MOCK LOCAL · Không gọi API thật
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-teal-400/50 hover:text-teal-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset kịch bản
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Ba góc nhìn demo Q-SYNC"
          className="mt-10 grid grid-cols-1 gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-1.5 sm:grid-cols-3"
        >
          {[
            {
              id: 'guest' as const,
              title: '1. Khách (E-Menu)',
              sub: `${cartCount} món trong giỏ`,
              icon: Smartphone,
            },
            {
              id: 'merchant' as const,
              title: '2. Quán / MAIL (dự phòng)',
              sub: `${orders.length} đơn · ${activeKdsCount} đang xử lý`,
              icon: Monitor,
            },
            {
              id: 'board' as const,
              title: '3. Menu Board',
              sub: `${DAYPART_META[daypart].label} · Chờ ~${estimatedWaitMin} phút`,
              icon: Tv,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                  selected
                    ? 'bg-teal-500/15 text-slate-50 border border-teal-400/40 shadow-sm'
                    : 'text-slate-400 border border-transparent hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-teal-300' : 'text-slate-500'}`} aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold">{tab.title}</div>
                  <div className="text-xs text-slate-400">{tab.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tab Panel */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-[#0D1526] p-5 sm:p-7">
          {/* TAB 1: GUEST E-MENU */}
          {activeTab === 'guest' && (
            <div role="tabpanel" className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                {/* Venue switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
                  <div>
                    <h3 className="text-lg font-bold text-slate-50">
                      {VENUE_META[venue].label} · {VENUE_META[venue].defaultTable}
                    </h3>
                    <p className="text-xs text-slate-400">{VENUE_META[venue].subtitle}</p>
                  </div>
                  <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950 p-1">
                    {(['cafe', 'restaurant'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handleVenueChange(v)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          venue === v
                            ? 'bg-teal-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {v === 'cafe' ? <Coffee className="h-3.5 w-3.5" aria-hidden="true" /> : <UtensilsCrossed className="h-3.5 w-3.5" aria-hidden="true" />}
                        {VENUE_META[v].label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Thumb-friendly item grid */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {venueItems.map((item) => {
                    const isSoldOut = soldOutIds.includes(item.id);
                    const qty = cart.find((c) => c.itemId === item.id)?.quantity ?? 0;
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition ${
                          isSoldOut
                            ? 'border-slate-800/70 bg-slate-950/40 opacity-60'
                            : 'border-slate-800 bg-slate-900/75 hover:border-teal-400/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-teal-300">
                              {item.category} · ~{item.prepMinutes}p
                            </span>
                            {isSoldOut && (
                              <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                                Tạm hết
                              </span>
                            )}
                          </div>
                          <h4 className="mt-1.5 text-base font-semibold text-slate-100">{item.name}</h4>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.shortDesc}</p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-3 pt-2">
                          <span className="font-mono text-sm font-semibold text-slate-100">
                            {formatVND(item.price)}
                          </span>

                          {isSoldOut ? (
                            <span className="text-xs text-slate-500">Đã ẩn ở bếp</span>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              className="inline-flex h-10 min-w-[88px] items-center justify-center gap-1 rounded-xl bg-slate-800 px-3 text-xs font-semibold text-teal-300 transition hover:bg-teal-500 hover:text-slate-950"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Thêm
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-xl border border-teal-400/40 bg-teal-500/10 p-1">
                              <button
                                type="button"
                                aria-label={`Giảm số lượng ${item.name}`}
                                onClick={() => updateCartQty(item.id, -1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-slate-100 hover:bg-slate-800"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-[20px] text-center font-mono text-xs font-bold text-teal-200">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Tăng số lượng ${item.name}`}
                                onClick={() => updateCartQty(item.id, 1)}
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500 text-slate-950 hover:bg-teal-400"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Single contextual combo upsell */}
                {suggestedCombo && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-cyan-200">
                        Gợi ý ghép combo cho {suggestedCombo.parentName}
                      </p>
                      <p className="text-xs text-slate-300">{suggestedCombo.label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateCartQty(suggestedCombo.comboItem.id, 1)}
                      className="rounded-lg bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
                    >
                      + Ghép ngay
                    </button>
                  </div>
                )}
              </div>

              {/* Cart & Payment Column */}
              <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-950/80 p-5 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h4 className="inline-flex items-center gap-2 text-sm font-bold text-slate-100">
                    <ShoppingBag className="h-4 w-4 text-teal-300" aria-hidden="true" />
                    Đơn tại {VENUE_META[venue].defaultTable}
                  </h4>
                  <span className="font-mono text-xs text-slate-400">{cartCount} món</span>
                </div>

                <div className="mt-4 flex-1 space-y-2.5 border-y border-slate-800/80 py-4">
                  {cartDetails.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      Chưa có món nào. Chọn món bên trái để gửi thử xuống bếp.
                    </p>
                  ) : (
                    cartDetails.map((e) => (
                      <div key={e.itemId} className="flex items-center justify-between text-xs">
                        <span className="text-slate-200">
                          <span className="font-mono text-teal-300">{e.quantity}x</span> {e.item.name}
                        </span>
                        <span className="font-mono text-slate-300">
                          {formatVND(e.item.price * e.quantity)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Payment Mode Toggle */}
                <div className="mt-4">
                  <p className="text-xs font-medium text-slate-400">Hình thức thanh toán</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode('prepaid')}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                        paymentMode === 'prepaid'
                          ? 'border-teal-400/60 bg-teal-500/15 text-teal-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      QR Trả trước
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode('postpaid')}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                        paymentMode === 'postpaid'
                          ? 'border-teal-400/60 bg-teal-500/15 text-teal-200'
                          : 'border-slate-800 bg-slate-900 text-slate-400'
                      }`}
                    >
                      QR Trả sau
                    </button>
                  </div>
                </div>

                {paymentMode === 'prepaid' && cartTotal > 0 && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3">
                    <MockVietQRSvg code={`${venue}-${cartTotal}`} />
                    <div className="text-xs text-slate-300">
                      <p className="font-semibold text-slate-100">VietQR mô phỏng</p>
                      <p className="mt-1 text-slate-400">
                        Hiển thị ngay trên web trước khi đơn xuống bếp (MOCK).
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-300">Tổng cộng</span>
                  <span className="font-mono text-teal-300">{formatVND(cartTotal)}</span>
                </div>

                <button
                  type="button"
                  disabled={cartDetails.length === 0}
                  onClick={handleGuestSubmitOrder}
                  className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-500 text-sm font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  Gửi đơn sang Quán / MAIL
                </button>

                {lastCreatedKey && (
                  <div className="mt-3 rounded-lg border border-teal-500/30 bg-teal-500/10 p-2.5 text-xs text-teal-200">
                    <p className="font-semibold">Đã gửi đơn (Key: <span className="font-mono">{lastCreatedKey}</span>)</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('merchant')}
                      className="mt-1 underline hover:text-white"
                    >
                      Mở Tab 2 để xem KDS &amp; thu ngân →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MERCHANT / MAIL */}
          {activeTab === 'merchant' && (
            <div role="tabpanel" className="space-y-6">
              {/* Clarification banner + fallback triggers */}
              <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="text-sm text-slate-300">
                  <MailNote /> — lớp điều phối &amp; đường lui báo đơn song song xuống bếp, thu ngân và nhân viên.
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStaffWebFallback((v) => !v);
                      setShowZaloFallback(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    Máy khách không tự bật menu
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowZaloFallback((v) => !v);
                      setShowStaffWebFallback(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/20"
                  >
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Mạng / Máy in trục trặc
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateDuplicate}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/50"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                    Thử gửi trùng đơn
                  </button>
                </div>
              </div>

              {/* Fallback Panel 1: Staff Web */}
              {showStaffWebFallback && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-amber-200">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Đường lui 1: Web nội bộ nhân viên bấm đơn hộ
                  </h4>
                  <p className="mt-1 text-xs text-slate-300">
                    Dùng khi điện thoại khách không tự bật Captive Portal. Đơn vẫn đẩy thẳng vào KDS kèm Idempotency Key.
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={staffTableInput}
                      onChange={(e) => setStaffTableInput(e.target.value)}
                      placeholder="Số bàn"
                      aria-label="Số bàn nhân viên bấm hộ"
                      className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 sm:w-36"
                    />
                    <select
                      value={staffQuickItemId}
                      onChange={(e) => setStaffQuickItemId(e.target.value)}
                      aria-label="Chọn món bấm hộ"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100"
                    >
                      {MENU_ITEMS.filter((m) => !soldOutIds.includes(m.id)).map((m) => (
                        <option key={m.id} value={m.id}>
                          [{VENUE_META[m.venue].label}] {m.name} — {formatVND(m.price)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handleStaffFallbackOrder}
                      className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Chốt đơn hộ ngay
                    </button>
                  </div>
                </div>
              )}

              {/* Fallback Panel 2: Zalo Bot Template */}
              {showZaloFallback && (
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="flex items-center gap-2 text-sm font-bold text-sky-200">
                        <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                        Đường lui 2: Mẫu tin nhắn Zalo Bot đẩy máy in (MOCK)
                      </h4>
                      <p className="mt-1 text-xs text-slate-300">
                        Khi Wi-Fi nội bộ hoặc máy in nhiệt gặp sự cố, nhân viên gửi theo mẫu vào nhóm Zalo vận hành.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyZalo}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300"
                    >
                      {copiedZalo ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      {copiedZalo ? 'Đã sao chép & mô phỏng gửi' : 'Sao chép & gửi thử'}
                    </button>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-sky-200">
                    {zaloMessageTemplate}
                  </pre>
                </div>
              )}

              {/* Dual Live Panes: KDS & Staff/Cashier */}
              <div className="grid gap-6 lg:grid-cols-12">
                {/* KDS */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                      <Monitor className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      Màn hình Bếp / Bar (KDS)
                    </h3>
                    <span className="font-mono text-xs text-teal-300">{orders.length} phiếu</span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-slate-800 bg-slate-900/80 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-100">
                              {order.id} · {order.tableCode}
                            </span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                              {order.channel === 'qsync_wifi'
                                ? 'Wi-Fi 1 chạm'
                                : order.channel === 'staff_web'
                                  ? 'Web NV hộ'
                                  : 'Zalo Bot'}
                            </span>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              order.status === 'ready'
                                ? 'bg-teal-500/20 text-teal-300'
                                : order.status === 'preparing'
                                  ? 'bg-sky-500/20 text-sky-300'
                                  : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {order.status === 'ready'
                              ? 'Hoàn tất'
                              : order.status === 'preparing'
                                ? 'Đang làm'
                                : 'Chờ xác nhận'}
                          </span>
                        </div>

                        <ul className="mt-2.5 space-y-1 text-xs text-slate-300">
                          {order.items.map((item) => (
                            <li key={`${order.id}-${item.itemId}`}>
                              <span className="font-mono text-teal-300">{item.quantity}x</span> {item.name}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                          <span className="font-mono text-[10px] text-slate-400">
                            Idempotency: <span className="text-slate-200">{order.idempotencyKey}</span>
                            {order.duplicateBlockedCount > 0 && (
                              <span className="ml-2 rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-300">
                                Đã chặn {order.duplicateBlockedCount} trùng
                              </span>
                            )}
                          </span>

                          <div className="flex gap-2">
                            {order.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceStatus(order.id, 'preparing')}
                                className="rounded-lg bg-sky-500/20 px-2.5 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/30"
                              >
                                Nhận làm
                              </button>
                            )}
                            {order.status !== 'ready' && (
                              <button
                                type="button"
                                onClick={() => handleAdvanceStatus(order.id, 'ready')}
                                className="rounded-lg bg-teal-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-teal-400"
                              >
                                Báo xong
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Staff / Cashier Phone Pane + Event Log */}
                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-slate-100">
                        <BellRing className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        Điện thoại Nhân viên / Thu ngân
                      </h3>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {orders.slice(0, 3).map((order) => (
                        <div
                          key={`cash-${order.id}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-100">
                              {order.tableCode} · {formatVND(order.total)}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {order.paymentMode === 'prepaid' ? 'Trả trước' : 'Trả sau'} · {order.createdAt}
                            </p>
                          </div>
                          {order.paidMock ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-300">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Đã thu
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(order.id)}
                              className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                            >
                              Xác nhận QR
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live event feed */}
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Nhật ký mô phỏng MAIL (cục bộ)
                    </h4>
                    <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1 text-xs">
                      {events.map((ev) => (
                        <li key={ev.id} className="border-b border-slate-900 pb-2 text-slate-300 last:border-0">
                          <span className="font-mono text-[10px] text-slate-500">{ev.time}</span>{' '}
                          <span
                            className={`font-mono text-[10px] font-semibold ${
                              ev.tone === 'teal'
                                ? 'text-teal-300'
                                : ev.tone === 'amber'
                                  ? 'text-amber-300'
                                  : ev.tone === 'sky'
                                    ? 'text-sky-300'
                                    : 'text-slate-400'
                            }`}
                          >
                            [{ev.channel}]
                          </span>{' '}
                          {ev.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIGITAL MENU BOARD */}
          {activeTab === 'board' && (
            <div role="tabpanel" className="space-y-6">
              {/* Daypart Controls */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex flex-wrap gap-2">
                  {(['morning', 'lunch', 'evening'] as const).map((dp) => (
                    <button
                      key={dp}
                      type="button"
                      onClick={() => {
                        setDaypart(dp);
                        addLog('BOARD', `Chuyển Menu Board sang ca ${DAYPART_META[dp].label} (${DAYPART_META[dp].timeRange}).`, 'sky');
                      }}
                      className={`rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                        daypart === dp
                          ? 'border-teal-400/50 bg-teal-500/20 text-teal-200'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {DAYPART_META[dp].label} ({DAYPART_META[dp].timeRange})
                    </button>
                  ))}
                </div>
                <span className="text-xs text-slate-400">
                  Motion giới hạn 20–30% diện tích (chỉ cụm trạng thái góc phải)
                </span>
              </div>

              {/* Menu Board Canvas (Clean Editorial Display) */}
              <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-[#0B1324] via-slate-950 to-[#0B1120] p-6 sm:p-8">
                <div className="grid gap-8 lg:grid-cols-12">
                  {/* Static high-legibility list (~75% area) */}
                  <div className="lg:col-span-8">
                    <p className={`font-mono text-xs uppercase tracking-[0.18em] ${DAYPART_META[daypart].accent}`}>
                      Menu ca {DAYPART_META[daypart].label} · {DAYPART_META[daypart].timeRange}
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-slate-50 sm:text-3xl">
                      {DAYPART_META[daypart].headline}
                    </h3>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      {boardItems.map((item) => {
                        const isSoldOut = soldOutIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                              isSoldOut
                                ? 'border-slate-800 bg-slate-950/60 opacity-55'
                                : 'border-slate-800 bg-slate-900/80'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-100">{item.name}</p>
                              <p className="mt-0.5 font-mono text-xs text-teal-300">{formatVND(item.price)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleSoldOut(item.id)}
                              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                isSoldOut
                                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-400/50 hover:text-amber-200'
                              }`}
                            >
                              {isSoldOut ? 'Hết món' : 'Còn hàng'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Motion-accented corner (~25% area) */}
                  <div className="flex flex-col justify-between rounded-2xl border border-teal-500/30 bg-teal-500/10 p-6 lg:col-span-4">
                    <div>
                      <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/40 bg-slate-950/60 px-3 py-1 text-[11px] font-semibold text-teal-200">
                        <span className="h-2 w-2 rounded-full bg-teal-400 animate-board-pulse" aria-hidden="true" />
                        Cập nhật trực tiếp
                      </span>
                      <p className="mt-6 text-xs uppercase tracking-wider text-slate-300">
                        Thời gian chờ dự kiến
                      </p>
                      <p className="mt-1 flex items-baseline gap-2 font-mono text-5xl font-bold text-slate-50">
                        {estimatedWaitMin}
                        <span className="text-lg font-medium text-teal-300">phút</span>
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                        Dựa trên {activeKdsCount} đơn đang xử lý ở Tab 2
                      </p>
                    </div>

                    <div className="mt-6 border-t border-teal-400/20 pt-4 text-xs leading-relaxed text-slate-200">
                      Bấm <strong>&ldquo;Còn hàng / Hết món&rdquo;</strong> bên cạnh để kiểm tra đồng bộ tức thì sang Tab 1 (Khách).
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

