import { Court, Booking, Product, AnalyticsSummary, ShopOrder, ShopOrderItem } from "@/types";

// In-memory persistent state during server execution
let courts: Court[] = [
  {
    id: "court-1",
    name: "Sân 1 (Trong nhà - Thi đấu)",
    courtType: "INDOOR",
    surface: "CushionX Pro",
    hasLighting: true,
    hourlyRate: 45.0,
    status: "ACTIVE",
  },
  {
    id: "court-2",
    name: "Sân 2 (Trong nhà - Cao cấp)",
    courtType: "INDOOR",
    surface: "Acrylic Pro",
    hasLighting: true,
    hourlyRate: 45.0,
    status: "ACTIVE",
  },
  {
    id: "court-3",
    name: "Sân 3 (Trong nhà - Tiêu chuẩn)",
    courtType: "INDOOR",
    surface: "CushionX Tiêu chuẩn",
    hasLighting: true,
    hourlyRate: 40.0,
    status: "ACTIVE",
  },
  {
    id: "court-4",
    name: "Sân 4 (Ngoài trời - Có đèn)",
    courtType: "OUTDOOR",
    surface: "Asphalt Phủ keo",
    hasLighting: true,
    hourlyRate: 35.0,
    status: "ACTIVE",
  },
  {
    id: "court-5",
    name: "Sân 5 (Ngoài trời - Có đèn)",
    courtType: "OUTDOOR",
    surface: "Asphalt Phủ keo",
    hasLighting: true,
    hourlyRate: 35.0,
    status: "ACTIVE",
  },
  {
    id: "court-6",
    name: "Sân 6 (Ngoài trời - Tập luyện)",
    courtType: "OUTDOOR",
    surface: "Bê tông mịn",
    hasLighting: false,
    hourlyRate: 25.0,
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
    playerEmail: "lananh@example.com",
    date: "2026-11-04",
    timeSlot: "17:00",
    durationHours: 1.5,
    status: "CHECKED_IN",
    rental: "Thuê vợt Joola Perseus",
    totalPrice: 77.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-2",
    checkinCode: "PK-9812",
    courtId: "court-2",
    courtName: "Sân 2 (Trong nhà - Cao cấp)",
    playerName: "Trần Đức Minh",
    playerEmail: "ducminh@example.com",
    date: "2026-11-04",
    timeSlot: "18:00",
    durationHours: 1.5,
    status: "CONFIRMED",
    rental: "Không",
    totalPrice: 67.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-3",
    checkinCode: "PK-3310",
    courtId: "court-4",
    courtName: "Sân 4 (Ngoài trời - Có đèn)",
    playerName: "Lê Hải Yến",
    playerEmail: "haiyen@example.com",
    date: "2026-11-04",
    timeSlot: "18:30",
    durationHours: 1.5,
    status: "PENDING",
    rental: "Thuê máy bắn bóng",
    totalPrice: 85.0,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-4",
    checkinCode: "PK-7741",
    courtId: "court-3",
    courtName: "Sân 3 (Trong nhà - Tiêu chuẩn)",
    playerName: "Phạm Hoàng Nam",
    playerEmail: "hoangnam@example.com",
    date: "2026-11-04",
    timeSlot: "19:00",
    durationHours: 1.0,
    status: "CONFIRMED",
    rental: "Thuê vợt Selkirk Power Air",
    totalPrice: 55.0,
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
    costPrice: 155.0,
    retailPrice: 249.99,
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
    costPrice: 140.0,
    retailPrice: 229.99,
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
    costPrice: 5.5,
    retailPrice: 12.99,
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
    costPrice: 135.0,
    retailPrice: 219.99,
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
    costPrice: 18.0,
    retailPrice: 34.99,
    stockQuantity: 15,
    lowStockThreshold: 5,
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
    customerEmail: "lananh@example.com",
    items: [
      {
        productId: "p-3",
        sku: "BAL-FRA-X40-03",
        productName: "Bóng Pickleball Franklin X-40 (Hộp 3 quả)",
        unitPrice: 12.99,
        quantity: 2,
        lineTotal: 25.98,
      },
    ],
    totalAmount: 25.98,
    status: "PAID",
    createdAt: new Date().toISOString(),
  },
];

// Database CRUD Services
export const db = {
  // Courts
  getCourts: () => [...courts],
  getCourtById: (id: string) => courts.find((c) => c.id === id),

  // Bookings
  getBookings: () => [...bookings],
  createBooking: (payload: {
    courtId: string;
    playerName: string;
    playerEmail: string;
    bookingDate: string;
    timeSlot: string;
    durationHours: number;
    includePaddleRental: boolean;
  }) => {
    const court = courts.find((c) => c.id === payload.courtId) || courts[0];
    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      checkinCode: `PK-${Math.floor(1000 + Math.random() * 9000)}`,
      courtId: court.id,
      courtName: court.name,
      playerName: payload.playerName,
      playerEmail: payload.playerEmail,
      date: payload.bookingDate,
      timeSlot: payload.timeSlot,
      durationHours: payload.durationHours,
      status: "CONFIRMED",
      rental: payload.includePaddleRental ? "Vợt dùng thử Pro" : "Không",
      totalPrice: payload.durationHours * court.hourlyRate + (payload.includePaddleRental ? 10 : 0),
      createdAt: new Date().toISOString(),
    };
    bookings.unshift(newBooking);
    return newBooking;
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
    customerEmail: string;
    items: { productId: string; quantity: number }[];
  }): { success: true; order: ShopOrder } | { success: false; error: string } => {
    // 1. Validate availability for every requested item before mutating stock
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
        lineTotal: Number((product.retailPrice * line.quantity).toFixed(2)),
      });
    }

    // 2. Deduct stock
    for (const line of payload.items) {
      const product = products.find((p) => p.id === line.productId)!;
      product.stockQuantity -= line.quantity;
    }

    const totalAmount = Number(
      resolvedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
    );

    const newOrder: ShopOrder = {
      id: `ord-${Date.now()}`,
      receiptNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      items: resolvedItems,
      totalAmount,
      status: "PAID",
      createdAt: new Date().toISOString(),
    };

    shopOrders.unshift(newOrder);
    return { success: true, order: newOrder };
  },

  // Analytics Aggregation
  getAnalytics: (): AnalyticsSummary => {
    return {
      kpis: {
        totalRevenueToday: 3420.0,
        revenueChangePct: 14.8,
        averageOccupancyPct: 86.5,
        occupancyChangePct: 6.2,
        activePlayersCount: 148,
        activePlayersChangePct: 11.0,
        openIssuesCount: 2,
      },
      revenueHistory: [
        { date: "29/10", courtRevenue: 1850, shopRevenue: 820, total: 2670 },
        { date: "30/10", courtRevenue: 1950, shopRevenue: 1100, total: 3050 },
        { date: "31/10", courtRevenue: 2200, shopRevenue: 950, total: 3150 },
        { date: "01/11", courtRevenue: 2450, shopRevenue: 1400, total: 3850 },
        { date: "02/11", courtRevenue: 2600, shopRevenue: 1650, total: 4250 },
        { date: "03/11", courtRevenue: 2100, shopRevenue: 1200, total: 3300 },
        { date: "04/11", courtRevenue: 2100, shopRevenue: 1320, total: 3420 },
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
        { category: "Vợt Pickleball", salesAmount: 4850, unitCount: 24 },
        { category: "Bóng thi đấu", salesAmount: 1240, unitCount: 110 },
        { category: "Trang phục & Giày", salesAmount: 1820, unitCount: 32 },
        { category: "Phụ kiện & Quấn cán", salesAmount: 760, unitCount: 45 },
        { category: "Đồ uống", salesAmount: 490, unitCount: 120 },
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
