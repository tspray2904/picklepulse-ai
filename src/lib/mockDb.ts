import { Court, Booking, Product, AnalyticsSummary, ShopOrder, ShopOrderItem } from "@/types";

// In-memory persistent state during server execution
let courts: Court[] = [
  {
    id: "court-1",
    name: "Court 1 (Championship Indoor)",
    courtType: "INDOOR",
    surface: "CushionX Pro",
    hasLighting: true,
    hourlyRate: 45.0,
    status: "ACTIVE",
  },
  {
    id: "court-2",
    name: "Court 2 (Indoor Pro)",
    courtType: "INDOOR",
    surface: "Acrylic Pro",
    hasLighting: true,
    hourlyRate: 45.0,
    status: "ACTIVE",
  },
  {
    id: "court-3",
    name: "Court 3 (Indoor Standard)",
    courtType: "INDOOR",
    surface: "CushionX Standard",
    hasLighting: true,
    hourlyRate: 40.0,
    status: "ACTIVE",
  },
  {
    id: "court-4",
    name: "Court 4 (Outdoor Lighted)",
    courtType: "OUTDOOR",
    surface: "Asphalt Coated",
    hasLighting: true,
    hourlyRate: 35.0,
    status: "ACTIVE",
  },
  {
    id: "court-5",
    name: "Court 5 (Outdoor Lighted)",
    courtType: "OUTDOOR",
    surface: "Asphalt Coated",
    hasLighting: true,
    hourlyRate: 35.0,
    status: "ACTIVE",
  },
  {
    id: "court-6",
    name: "Court 6 (Outdoor Practice)",
    courtType: "OUTDOOR",
    surface: "Concrete Smooth",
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
    courtName: "Court 1 (Championship Indoor)",
    playerName: "Sophia Rodriguez",
    playerEmail: "sophia@example.com",
    date: "2026-11-04",
    timeSlot: "17:00",
    durationHours: 1.5,
    status: "CHECKED_IN",
    rental: "Joola Perseus Demo",
    totalPrice: 77.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-2",
    checkinCode: "PK-9812",
    courtId: "court-2",
    courtName: "Court 2 (Indoor Pro)",
    playerName: "David Miller",
    playerEmail: "david.m@example.com",
    date: "2026-11-04",
    timeSlot: "18:00",
    durationHours: 1.5,
    status: "CONFIRMED",
    rental: "None",
    totalPrice: 67.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-3",
    checkinCode: "PK-3310",
    courtId: "court-4",
    courtName: "Court 4 (Outdoor Lighted)",
    playerName: "Elena Rostova",
    playerEmail: "elena@example.com",
    date: "2026-11-04",
    timeSlot: "18:30",
    durationHours: 1.5,
    status: "PENDING",
    rental: "Ball Machine Rental",
    totalPrice: 85.0,
    createdAt: new Date().toISOString(),
  },
  {
    id: "b-4",
    checkinCode: "PK-7741",
    courtId: "court-3",
    courtName: "Court 3 (Indoor Standard)",
    playerName: "Marcus Vance",
    playerEmail: "marcus@example.com",
    date: "2026-11-04",
    timeSlot: "19:00",
    durationHours: 1.0,
    status: "CONFIRMED",
    rental: "Selkirk Power Air Demo",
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
    name: "Franklin X-40 Pickleballs (3-Pack)",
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
    name: "Tourna Mega Tac Overgrip (30-Pack)",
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
    customerName: "Sophia Rodriguez",
    customerEmail: "sophia@example.com",
    items: [
      {
        productId: "p-3",
        sku: "BAL-FRA-X40-03",
        productName: "Franklin X-40 Pickleballs (3-Pack)",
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
      rental: payload.includePaddleRental ? "Pro Demo Paddle" : "None",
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
        return { success: false, error: `Product not found (${line.productId}).` };
      }
      if (product.stockQuantity < line.quantity) {
        return {
          success: false,
          error: `Not enough stock for "${product.name}": only ${product.stockQuantity} available.`,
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
        { date: "Oct 29", courtRevenue: 1850, shopRevenue: 820, total: 2670 },
        { date: "Oct 30", courtRevenue: 1950, shopRevenue: 1100, total: 3050 },
        { date: "Oct 31", courtRevenue: 2200, shopRevenue: 950, total: 3150 },
        { date: "Nov 01", courtRevenue: 2450, shopRevenue: 1400, total: 3850 },
        { date: "Nov 02", courtRevenue: 2600, shopRevenue: 1650, total: 4250 },
        { date: "Nov 03", courtRevenue: 2100, shopRevenue: 1200, total: 3300 },
        { date: "Nov 04", courtRevenue: 2100, shopRevenue: 1320, total: 3420 },
      ],
      courtOccupancy: [
        { courtName: "Court 1 (Indoor)", occupancyRate: 94, bookedHours: 11.5, totalHours: 12 },
        { courtName: "Court 2 (Indoor)", occupancyRate: 91, bookedHours: 11.0, totalHours: 12 },
        { courtName: "Court 3 (Indoor)", occupancyRate: 83, bookedHours: 10.0, totalHours: 12 },
        { courtName: "Court 4 (Outdoor)", occupancyRate: 75, bookedHours: 9.0, totalHours: 12 },
        { courtName: "Court 5 (Outdoor)", occupancyRate: 68, bookedHours: 8.2, totalHours: 12 },
        { courtName: "Court 6 (Practice)", occupancyRate: 50, bookedHours: 6.0, totalHours: 12 },
      ],
      categorySales: [
        { category: "Paddles", salesAmount: 4850, unitCount: 24 },
        { category: "Pickleballs", salesAmount: 1240, unitCount: 110 },
        { category: "Apparel & Shoes", salesAmount: 1820, unitCount: 32 },
        { category: "Grips & Accessories", salesAmount: 760, unitCount: 45 },
        { category: "Beverages", salesAmount: 490, unitCount: 120 },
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
