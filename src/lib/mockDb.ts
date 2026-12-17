import {
  Court,
  Booking,
  Product,
  AnalyticsSummary,
  ShopOrder,
  ShopOrderItem,
  PaymentMethod,
} from "@/types";
import { calculateBookingPrice, generateRecurringDates } from "@/lib/courtSchedule";

// In-memory persistent state during server execution (VNĐ market-realistic pricing)
let courts: Court[] = [
  {
    id: "court-1",
    name: "Sân 1 (Trong nhà - Thi đấu)",
    courtType: "INDOOR",
    surface: "CushionX Pro",
    hasLighting: true,
    hourlyRate: 200000,
    status: "ACTIVE",
  },
  {
    id: "court-2",
    name: "Sân 2 (Trong nhà - Cao cấp)",
    courtType: "INDOOR",
    surface: "Acrylic Pro",
    hasLighting: true,
    hourlyRate: 200000,
    status: "ACTIVE",
  },
  {
    id: "court-3",
    name: "Sân 3 (Trong nhà - Tiêu chuẩn)",
    courtType: "INDOOR",
    surface: "CushionX Tiêu chuẩn",
    hasLighting: true,
    hourlyRate: 180000,
    status: "ACTIVE",
  },
  {
    id: "court-4",
    name: "Sân 4 (Ngoài trời - Có đèn)",
    courtType: "OUTDOOR",
    surface: "Asphalt Phủ keo",
    hasLighting: true,
    hourlyRate: 150000,
    status: "ACTIVE",
  },
  {
    id: "court-5",
    name: "Sân 5 (Ngoài trời - Có đèn)",
    courtType: "OUTDOOR",
    surface: "Asphalt Phủ keo",
    hasLighting: true,
    hourlyRate: 150000,
    status: "ACTIVE",
  },
  {
    id: "court-6",
    name: "Sân 6 (Ngoài trời - Tập luyện)",
    courtType: "OUTDOOR",
    surface: "Bê tông mịn",
    hasLighting: false,
    hourlyRate: 100000,
    status: "ACTIVE",
  },
];

let bookings: Booking[] = [
  {
    id: "b-1",
    checkinCode: "PK-4921",
    courtId: "court-1",
    courtName: "Sân 1 (Trong nhà - Thi đấu)",
    playerName: "Nguyễn Lan Anh",
    playerPhone: "0905123456",
    playerEmail: "lananh@example.com",
    date: "2026-11-04",
    timeSlot: "17:00",
    durationHours: 1.5,
    status: "CHECKED_IN",
    rental: "Thuê vợt Joola Perseus",
    totalPrice: 430000, // 1.5h * 200k * 1.3 + 40k thuê vợt
    paymentMethod: "VIETQR",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-2",
    checkinCode: "PK-9812",
    courtId: "court-2",
    courtName: "Sân 2 (Trong nhà - Cao cấp)",
    playerName: "Trần Đức Minh",
    playerPhone: "0913456789",
    date: "2026-11-04",
    timeSlot: "18:00",
    durationHours: 1.5,
    status: "CONFIRMED",
    rental: "Không",
    totalPrice: 390000, // 1.5h * 200k * 1.3
    paymentMethod: "VIETQR",
    recurringSeriesId: "rec-01",
    recurringLabel: "Cố định hàng tuần (Buổi 1/4)",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-3",
    checkinCode: "PK-3310",
    courtId: "court-4",
    courtName: "Sân 4 (Ngoài trời - Có đèn)",
    playerName: "Lê Hải Yến",
    playerPhone: "0988776655",
    date: "2026-11-04",
    timeSlot: "18:30",
    durationHours: 1.5,
    status: "PENDING",
    rental: "Thuê vợt dùng thử Pro",
    totalPrice: 332500, // 1.5h * 150k * 1.3 + 40k
    paymentMethod: "CASH",
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-4",
    checkinCode: "PK-7741",
    courtId: "court-3",
    courtName: "Sân 3 (Trong nhà - Tiêu chuẩn)",
    playerName: "Phạm Hoàng Nam",
    playerPhone: "0935246810",
    date: "2026-11-04",
    timeSlot: "19:00",
    durationHours: 1.0,
    status: "CONFIRMED",
    rental: "Thuê vợt Selkirk Power Air",
    totalPrice: 274000, // 1h * 180k * 1.3 + 40k
    paymentMethod: "VIETQR",
    createdAt: new Date().toISOString(),
  },
];

let products: Product[] = [
  {
    id: "p-1",
    sku: "PAD-JLA-PER-01",
    name: "Joola Perseus 3S 16mm",
    brand: "Joola",
    category: "PADDLE",
    costPrice: 3600000,
    retailPrice: 5500000,
    stockQuantity: 4,
    lowStockThreshold: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-2",
    sku: "PAD-SLK-AIR-02",
    name: "Selkirk Vanguard Power Air Invikta",
    brand: "Selkirk",
    category: "PADDLE",
    costPrice: 3300000,
    retailPrice: 4900000,
    stockQuantity: 8,
    lowStockThreshold: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-3",
    sku: "BAL-FRA-X40-03",
    name: "Bóng Pickleball Franklin X-40 (Hộp 3 quả)",
    brand: "Franklin",
    category: "BALLS",
    costPrice: 110000,
    retailPrice: 220000,
    stockQuantity: 3,
    lowStockThreshold: 10,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-4",
    sku: "PAD-CRB-1XP-04",
    name: "CRBN 1X Power Series 14mm",
    brand: "CRBN",
    category: "PADDLE",
    costPrice: 3100000,
    retailPrice: 4600000,
    stockQuantity: 11,
    lowStockThreshold: 4,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-5",
    sku: "ACC-TOU-GRP-05",
    name: "Quấn cán vợt Tourna Mega Tac (Hộp 30 cái)",
    brand: "Tourna",
    category: "ACCESSORY",
    costPrice: 350000,
    retailPrice: 680000,
    stockQuantity: 15,
    lowStockThreshold: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-6",
    sku: "BEV-REV-500-06",
    name: "Nước bù khoáng Revive Chanh Muối (500ml)",
    brand: "Suntory",
    category: "BEVERAGE_SNACK",
    costPrice: 8000,
    retailPrice: 15000,
    stockQuantity: 48,
    lowStockThreshold: 12,
    createdAt: new Date().toISOString(),
  },
  {
    id: "p-7",
    sku: "BEV-AQU-500-07",
    name: "Nước suối Aquafina (500ml)",
    brand: "Aquafina",
    category: "BEVERAGE_SNACK",
    costPrice: 5000,
    retailPrice: 10000,
    stockQuantity: 60,
    lowStockThreshold: 15,
    createdAt: new Date().toISOString(),
  },
];

export interface MockAuditLog {
  id: string;
  userId: string;
  action: string;
  entityId: string;
  changes: Record<string, any>;
  timestamp: string;
}

let auditLogs: MockAuditLog[] = [];
let shopOrders: ShopOrder[] = [
  {
    id: "ord-1",
    receiptNumber: "ORD-4820",
    customerName: "Nguyễn Lan Anh",
    customerPhone: "0905123456",
    items: [
      {
        productId: "p-3",
        sku: "BAL-FRA-X40-03",
        productName: "Bóng Pickleball Franklin X-40 (Hộp 3 quả)",
        unitPrice: 220000,
        quantity: 2,
        lineTotal: 440000,
      },
    ],
    totalAmount: 440000,
    paymentMethod: "VIETQR",
    status: "PAID",
    createdAt: new Date().toISOString(),
  },
];

export const db = {
  // Courts
  getCourts: () => [...courts],
  getCourtById: (id: string) => courts.find((c) => c.id === id),

  // Bookings (single or recurring weekly series)
  getBookings: () => [...bookings],
  createBooking: (payload: {
    courtId: string;
    playerName: string;
    playerPhone: string;
    playerEmail?: string;
    bookingDate: string;
    timeSlot: string;
    durationHours: number;
    includePaddleRental: boolean;
    paymentMethod?: PaymentMethod;
    repeatWeeks?: number;
  }) => {
    const createdList = db.createRecurringBookings(payload);
    return createdList[0];
  },
  createRecurringBookings: (payload: {
    courtId: string;
    playerName: string;
    playerPhone: string;
    playerEmail?: string;
    bookingDate: string;
    timeSlot: string;
    durationHours: number;
    includePaddleRental: boolean;
    paymentMethod?: PaymentMethod;
    repeatWeeks?: number;
  }): Booking[] => {
    const court = courts.find((c) => c.id === payload.courtId) || courts[0];
    const weeks = Math.max(1, Math.min(12, payload.repeatWeeks || 1));
    const dates = generateRecurringDates(payload.bookingDate, weeks);
    const pricing = calculateBookingPrice(
      court.hourlyRate,
      payload.timeSlot,
      payload.durationHours,
      payload.includePaddleRental
    );
    const seriesId = weeks > 1 ? `rec-${Date.now()}` : undefined;
    const method: PaymentMethod = payload.paymentMethod || "VIETQR";

    const createdList: Booking[] = dates.map((dateStr, idx) => ({
      id: `b-${Date.now()}-${idx}`,
      checkinCode: `PK-${Math.floor(1000 + Math.random() * 9000)}`,
      courtId: court.id,
      courtName: court.name,
      playerName: payload.playerName,
      playerPhone: payload.playerPhone,
      playerEmail: payload.playerEmail || undefined,
      date: dateStr,
      timeSlot: payload.timeSlot,
      durationHours: payload.durationHours,
      status: "CONFIRMED",
      rental: payload.includePaddleRental ? "Vợt dùng thử Pro" : "Không",
      totalPrice: pricing.totalPrice,
      paymentMethod: method,
      recurringSeriesId: seriesId,
      recurringLabel: weeks > 1 ? `Cố định hàng tuần (Buổi ${idx + 1}/${weeks})` : undefined,
      createdAt: new Date().toISOString(),
    }));

    // Prepend newest bookings
    bookings = [...createdList, ...bookings];
    return createdList;
  },
  deleteBooking: (id: string) => {
    const initialLen = bookings.length;
    bookings = bookings.filter((b) => b.id !== id);
    return bookings.length < initialLen;
  },
  updateBookingStatus: (id: string, status: Booking["status"]) => {
    const target = bookings.find((b) => b.id === id);
    if (!target) return null;
    target.status = status;
    return target;
  },

  // Products
  getProducts: () => [...products],
  createProduct: (payload: Omit<Product, "id" | "createdAt">) => {
    const newProd: Product = {
      id: `p-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString(),
    };
    products.unshift(newProd);
    return newProd;
  },
  deleteProduct: (id: string) => {
    const initialLen = products.length;
    products = products.filter((p) => p.id !== id);
    return products.length < initialLen;
  },

  // Pro Shop Customer Orders & Checkout
  getOrders: () => [...shopOrders],
  createShopOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    paymentMethod?: PaymentMethod;
    items: { productId: string; quantity: number }[];
  }): { success: true; order: ShopOrder } | { success: false; error: string } => {
    const resolvedItems: ShopOrderItem[] = [];
    for (const line of payload.items) {
      const product = products.find((p) => p.id === line.productId);
      if (!product) {
        return { success: false, error: `Không tìm thấy sản phẩm (${line.productId}).` };
      }
      if (product.stockQuantity < line.quantity) {
        return {
          success: false,
          error: `Sản phẩm "${product.name}" không đủ tồn kho: chỉ còn ${product.stockQuantity}.`,
        };
      }
      resolvedItems.push({
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        unitPrice: product.retailPrice,
        quantity: line.quantity,
        lineTotal: Math.round(product.retailPrice * line.quantity),
      });
    }

    for (const line of payload.items) {
      const product = products.find((p) => p.id === line.productId)!;
      product.stockQuantity -= line.quantity;
    }

    const totalAmount = Math.round(
      resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0)
    );

    const newOrder: ShopOrder = {
      id: `ord-${Date.now()}`,
      receiptNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail || undefined,
      items: resolvedItems,
      totalAmount,
      paymentMethod: payload.paymentMethod || "VIETQR",
      status: "PAID",
      createdAt: new Date().toISOString(),
    };

    shopOrders.unshift(newOrder);
    return { success: true, order: newOrder };
  },

  // Analytics Aggregation (VNĐ)
  getAnalytics: (): AnalyticsSummary => {
    return {
      kpis: {
        totalRevenueToday: 85500000,
        revenueChangePct: 14.8,
        averageOccupancyPct: 86.5,
        occupancyChangePct: 6.2,
        activePlayersCount: 148,
        activePlayersChangePct: 11.0,
        openIssuesCount: 2,
      },
      revenueHistory: [
        { date: "29/10", courtRevenue: 46200000, shopRevenue: 20500000, total: 66700000 },
        { date: "30/10", courtRevenue: 48750000, shopRevenue: 27500000, total: 76250000 },
        { date: "31/10", courtRevenue: 55000000, shopRevenue: 23750000, total: 78750000 },
        { date: "01/11", courtRevenue: 61250000, shopRevenue: 35000000, total: 96250000 },
        { date: "02/11", courtRevenue: 65000000, shopRevenue: 41250000, total: 106250000 },
        { date: "03/11", courtRevenue: 52500000, shopRevenue: 30000000, total: 82500000 },
        { date: "04/11", courtRevenue: 52500000, shopRevenue: 33000000, total: 85500000 },
      ],
      courtOccupancy: [
        { courtName: "Sân 1 (Trong nhà)", occupancyRate: 94, bookedHours: 11.5, totalHours: 12 },
        { courtName: "Sân 2 (Trong nhà)", occupancyRate: 91, bookedHours: 11.0, totalHours: 12 },
        { courtName: "Sân 3 (Trong nhà)", occupancyRate: 83, bookedHours: 10.0, totalHours: 12 },
        { courtName: "Sân 4 (Ngoài trời)", occupancyRate: 75, bookedHours: 9.0, totalHours: 12 },
        { courtName: "Sân 5 (Ngoài trời)", occupancyRate: 68, bookedHours: 8.2, totalHours: 12 },
        { courtName: "Sân 6 (Tập luyện)", occupancyRate: 50, bookedHours: 6.0, totalHours: 12 },
      ],
      categorySales: [
        { category: "Vợt Pickleball", salesAmount: 121250000, unitCount: 24 },
        { category: "Bóng thi đấu", salesAmount: 31000000, unitCount: 110 },
        { category: "Trang phục & Giày", salesAmount: 45500000, unitCount: 32 },
        { category: "Phụ kiện & Quấn cán", salesAmount: 19000000, unitCount: 45 },
        { category: "Đồ uống", salesAmount: 12250000, unitCount: 320 },
      ],
    };
  },

  // Audit Logs
  getAuditLogs: () => [...auditLogs],
  createAuditLog: (payload: {
    userId: string;
    action: string;
    entityId: string;
    changes: Record<string, any>;
  }) => {
    const log: MockAuditLog = {
      id: `log-${Date.now()}`,
      userId: payload.userId,
      action: payload.action,
      entityId: payload.entityId,
      changes: payload.changes,
      timestamp: new Date().toISOString(),
    };
    auditLogs.unshift(log);
    return log;
  },
};
