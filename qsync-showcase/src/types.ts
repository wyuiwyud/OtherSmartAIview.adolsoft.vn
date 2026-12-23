export type VenueType = 'cafe' | 'restaurant';

export type Daypart = 'morning' | 'lunch' | 'evening';

export type PaymentMode = 'prepaid' | 'postpaid';

export type OrderChannel = 'qsync_wifi' | 'staff_web' | 'zalo_bot';

export type OrderStatus = 'pending' | 'preparing' | 'ready';

export interface MenuItem {
  id: string;
  venue: VenueType;
  dayparts: Daypart[];
  name: string;
  shortDesc: string;
  price: number;
  category: string;
  prepMinutes: number;
  featured?: boolean;
  comboTag?: string;
  comboId?: string;
  comboPrice?: number;
}

export interface CartEntry {
  itemId: string;
  quantity: number;
  note?: string;
}

export interface OrderRecord {
  id: string;
  idempotencyKey: string;
  tableCode: string;
  venue: VenueType;
  items: Array<{
    itemId: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  paymentMode: PaymentMode;
  channel: OrderChannel;
  status: OrderStatus;
  createdAt: string;
  paidMock: boolean;
  duplicateBlockedCount: number;
}

export interface SandboxEvent {
  id: string;
  time: string;
  channel: 'WIFI' | 'KDS' | 'STAFF' | 'ZALO' | 'IDEMPOTENCY' | 'BOARD' | 'SYSTEM';
  message: string;
  tone: 'neutral' | 'teal' | 'amber' | 'sky';
}

export interface RendererInfo {
  mode: 'webgpu-detected-webgl2' | 'webgl2' | 'webgl1' | 'fallback-2d';
  label: string;
  detail: string;
}

