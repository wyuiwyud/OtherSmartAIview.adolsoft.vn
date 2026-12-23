import type { Daypart, MenuItem, OrderRecord, VenueType } from '../types';

export const DAYPART_META: Record<
  Daypart,
  { label: string; timeRange: string; headline: string; accent: string; baseWaitMin: number }
> = {
  morning: {
    label: 'Sáng',
    timeRange: '06:00 – 11:00',
    headline: 'Nhịp sáng gọn nhẹ — ưu tiên món ra nhanh',
    accent: 'text-amber-300',
    baseWaitMin: 4,
  },
  lunch: {
    label: 'Trưa',
    timeRange: '11:00 – 14:00',
    headline: 'Cao điểm ăn trưa — đẩy combo tiết kiệm thời gian',
    accent: 'text-teal-300',
    baseWaitMin: 8,
  },
  evening: {
    label: 'Tối',
    timeRange: '17:00 – 22:00',
    headline: 'Khung giờ tối — tập trung món nhóm & đồ uống signature',
    accent: 'text-sky-300',
    baseWaitMin: 11,
  },
};

export const VENUE_META: Record<
  VenueType,
  { label: string; tablePrefix: string; defaultTable: string; subtitle: string }
> = {
  cafe: {
    label: 'Cafe',
    tablePrefix: 'CF',
    defaultTable: 'Bàn 04',
    subtitle: 'Gọi nhanh tại bàn, ưu tiên combo đồ uống + bánh sáng',
  },
  restaurant: {
    label: 'Nhà hàng',
    tablePrefix: 'NH',
    defaultTable: 'Bàn 12',
    subtitle: 'Gọi nhiều lượt theo bàn, chốt gộp hóa đơn cuối bữa',
  },
};

export const MENU_ITEMS: MenuItem[] = [
  // Cafe
  {
    id: 'cf-muoi',
    venue: 'cafe',
    dayparts: ['morning', 'lunch', 'evening'],
    name: 'Cà phê muối Signature',
    shortDesc: 'Phin đậm, kem muối đánh mịn, ít ngọt',
    price: 42000,
    category: 'Signature',
    prepMinutes: 3,
    featured: true,
    comboTag: 'Thêm croissant bơ Pháp (+28.000đ)',
    comboId: 'cf-croissant',
    comboPrice: 28000,
  },
  {
    id: 'cf-coldbrew',
    venue: 'cafe',
    dayparts: ['morning', 'lunch', 'evening'],
    name: 'Cold Brew Cam Sả',
    shortDesc: 'Ủ lạnh 16 giờ, thơm cam vàng & sả tươi',
    price: 49000,
    category: 'Cold Brew',
    prepMinutes: 2,
    featured: true,
    comboTag: 'Ghép kèm bánh chuối nướng (+25.000đ)',
    comboId: 'cf-banhchuoi',
    comboPrice: 25000,
  },
  {
    id: 'cf-matcha',
    venue: 'cafe',
    dayparts: ['lunch', 'evening'],
    name: 'Matcha Latte Uji',
    shortDesc: 'Sữa tươi thanh trùng, matcha Nhật không gắt',
    price: 55000,
    category: 'Trà & Sữa',
    prepMinutes: 3,
    featured: true,
  },
  {
    id: 'cf-olong',
    venue: 'cafe',
    dayparts: ['morning', 'lunch', 'evening'],
    name: 'Trà Ô long Đào Tươi',
    shortDesc: 'Ô long nướng nhẹ, đào miếng giòn',
    price: 48000,
    category: 'Trà trái cây',
    prepMinutes: 3,
  },
  {
    id: 'cf-croissant',
    venue: 'cafe',
    dayparts: ['morning', 'lunch'],
    name: 'Croissant Bơ Pháp',
    shortDesc: 'Nướng nóng tại quầy, vỏ ngàn lớp giòn',
    price: 35000,
    category: 'Bánh tươi',
    prepMinutes: 2,
  },
  {
    id: 'cf-banhchuoi',
    venue: 'cafe',
    dayparts: ['morning', 'lunch', 'evening'],
    name: 'Bánh Chuối Nướng Ấm',
    shortDesc: 'Ít đường, rắc hạnh nhân rang bùi',
    price: 32000,
    category: 'Bánh tươi',
    prepMinutes: 2,
  },

  // Restaurant
  {
    id: 'nh-comsuon',
    venue: 'restaurant',
    dayparts: ['morning', 'lunch'],
    name: 'Cơm sườn nướng mật ong',
    shortDesc: 'Sườn dày nướng than hoa, trứng ốp la & dưa góp',
    price: 68000,
    category: 'Món chính',
    prepMinutes: 8,
    featured: true,
    comboTag: 'Thêm trà đào giải nhiệt (+22.000đ)',
    comboId: 'nh-tradao',
    comboPrice: 22000,
  },
  {
    id: 'nh-bobo',
    venue: 'restaurant',
    dayparts: ['lunch', 'evening'],
    name: 'Bò lúc lắc khoai tây',
    shortDesc: 'Bò Úc mềm áp chảo lửa lớn, tiêu xanh',
    price: 129000,
    category: 'Món nóng',
    prepMinutes: 10,
    featured: true,
    comboTag: 'Ghép set salad dầu giấm (+35.000đ)',
    comboId: 'nh-salad',
    comboPrice: 35000,
  },
  {
    id: 'nh-lauga',
    venue: 'restaurant',
    dayparts: ['evening'],
    name: 'Lẩu gà lá é (Nhóm 2–3)',
    shortDesc: 'Nước dùng ngọt thanh, nấm tươi & măng chua',
    price: 245000,
    category: 'Món nhóm',
    prepMinutes: 14,
    featured: true,
  },
  {
    id: 'nh-myy',
    venue: 'restaurant',
    dayparts: ['lunch', 'evening'],
    name: 'Mì Ý sốt kem nấm truffle',
    shortDesc: 'Nấm hương áp chảo, parmesan bào mỏng',
    price: 95000,
    category: 'Món Âu',
    prepMinutes: 9,
  },
  {
    id: 'nh-salad',
    venue: 'restaurant',
    dayparts: ['lunch', 'evening'],
    name: 'Salad rau mầm dầu giấm',
    shortDesc: 'Rau thủy canh, cà chua bi, hạt óc chó',
    price: 52000,
    category: 'Khai vị',
    prepMinutes: 4,
  },
  {
    id: 'nh-tradao',
    venue: 'restaurant',
    dayparts: ['morning', 'lunch', 'evening'],
    name: 'Trà đào cam sả (Ly lớn)',
    shortDesc: 'Pha lạnh, cân vị bữa chính',
    price: 34000,
    category: 'Đồ uống',
    prepMinutes: 2,
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-101',
    idempotencyKey: 'QS-CF02-A91F',
    tableCode: 'Bàn 02',
    venue: 'cafe',
    items: [
      { itemId: 'cf-muoi', name: 'Cà phê muối Signature', price: 42000, quantity: 2 },
      { itemId: 'cf-croissant', name: 'Croissant Bơ Pháp', price: 28000, quantity: 1 },
    ],
    total: 112000,
    paymentMode: 'postpaid',
    channel: 'qsync_wifi',
    status: 'preparing',
    createdAt: '21:24',
    paidMock: false,
    duplicateBlockedCount: 0,
  },
  {
    id: 'ORD-102',
    idempotencyKey: 'QS-NH07-C42E',
    tableCode: 'Bàn 07',
    venue: 'restaurant',
    items: [
      { itemId: 'nh-bobo', name: 'Bò lúc lắc khoai tây', price: 129000, quantity: 1 },
      { itemId: 'nh-tradao', name: 'Trà đào cam sả (Ly lớn)', price: 34000, quantity: 2 },
    ],
    total: 197000,
    paymentMode: 'prepaid',
    channel: 'staff_web',
    status: 'pending',
    createdAt: '21:29',
    paidMock: true,
    duplicateBlockedCount: 0,
  },
];

export const PILOT_TEAM = [
  {
    name: 'Founder',
    role: 'Giám đốc Sáng tạo & Chốt cuối',
    scope: 'Duyệt trải nghiệm, kịch bản pilot và tiêu chuẩn thương hiệu trước khi bàn giao.',
  },
  {
    name: 'Hoàng Duy',
    role: 'Marketing',
    scope: 'Triển khai nội dung showcase, tài liệu giới thiệu theo brief và hỗ trợ thông tin cho chủ quán.',
  },
  {
    name: 'Phúc',
    role: 'Hiện trường & thuyết trình',
    scope: 'Kiểm tra ánh sáng, góc màn hình Menu Board, vùng phủ sóng Wi-Fi và demo trực tiếp tại quán.',
  },
];

export function formatVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function generateIdempotencyKey(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-2).toUpperCase();
  return `QS-${prefix}-${timePart}${randomPart}`;
}
