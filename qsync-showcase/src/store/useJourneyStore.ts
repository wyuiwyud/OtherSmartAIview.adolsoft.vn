import { useMemo, useState } from 'react';
import type { PaymentMode } from '../types';

export interface JourneyMenuItem {
  id: string;
  name: string;
  price: number;
  prepMin: number;
  tag: string;
}

export const JOURNEY_MENU: JourneyMenuItem[] = [
  { id: 'muoi', name: 'Cà phê muối', price: 42000, prepMin: 3, tag: 'Nhanh' },
  { id: 'croissant', name: 'Croissant bơ Pháp', price: 28000, prepMin: 2, tag: 'Combo' },
  { id: 'coldbrew', name: 'Cold Brew cam sả', price: 49000, prepMin: 2, tag: 'Đề xuất AI' },
  { id: 'matcha', name: 'Matcha Latte Uji', price: 55000, prepMin: 4, tag: 'Chờ vừa' },
];

export interface JourneyStore {
  quantities: Record<string, number>;
  paymentMode: PaymentMode;
  offlineSim: boolean;
  showFallbackDetails: boolean;
  optInVip: boolean;
  duplicateBlocked: number;
  setQty: (id: string, delta: number) => void;
  setPaymentMode: (mode: PaymentMode) => void;
  setOfflineSim: (v: boolean) => void;
  setShowFallbackDetails: (v: boolean) => void;
  setOptInVip: (v: boolean) => void;
  blockDuplicate: () => void;
  resetAll: () => void;
  selectedItems: Array<JourneyMenuItem & { qty: number }>;
  totalPrice: number;
  totalCount: number;
  waitMinutes: number;
  orderCode: string;
  idempotencyKey: string;
}

const DEFAULT_QUANTITIES: Record<string, number> = {
  muoi: 1,
  croissant: 1,
  coldbrew: 0,
  matcha: 0,
};

export function useJourneyStore(): JourneyStore {
  const [quantities, setQuantities] = useState<Record<string, number>>(DEFAULT_QUANTITIES);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('prepaid');
  const [offlineSim, setOfflineSim] = useState(false);
  const [showFallbackDetails, setShowFallbackDetails] = useState(false);
  const [optInVip, setOptInVip] = useState(true);
  const [duplicateBlocked, setDuplicateBlocked] = useState(0);

  const selectedItems = useMemo(
    () =>
      JOURNEY_MENU.filter((m) => (quantities[m.id] ?? 0) > 0).map((m) => ({
        ...m,
        qty: quantities[m.id] ?? 0,
      })),
    [quantities]
  );

  const totalPrice = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [selectedItems]
  );

  const totalCount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems]
  );

  const waitMinutes = useMemo(() => {
    const prep = selectedItems.reduce((sum, i) => sum + i.prepMin * i.qty, 0);
    const vipBonus = optInVip ? -1 : 0;
    const offlineBuffer = offlineSim ? 1 : 0;
    return Math.max(2, Math.min(18, 2 + prep + vipBonus + offlineBuffer));
  }, [selectedItems, optInVip, offlineSim]);

  const orderCode = 'ORD-042';
  const idempotencyKey = `QS-B04-${totalCount}${paymentMode === 'prepaid' ? 'P' : 'S'}7K`;

  const setQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(9, (prev[id] ?? 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const resetAll = () => {
    setQuantities(DEFAULT_QUANTITIES);
    setPaymentMode('prepaid');
    setOfflineSim(false);
    setShowFallbackDetails(false);
    setOptInVip(true);
    setDuplicateBlocked(0);
  };

  return {
    quantities,
    paymentMode,
    offlineSim,
    showFallbackDetails,
    optInVip,
    duplicateBlocked,
    setQty,
    setPaymentMode,
    setOfflineSim,
    setShowFallbackDetails,
    setOptInVip,
    blockDuplicate: () => setDuplicateBlocked((n) => n + 1),
    resetAll,
    selectedItems,
    totalPrice,
    totalCount,
    waitMinutes,
    orderCode,
    idempotencyKey,
  };
}

