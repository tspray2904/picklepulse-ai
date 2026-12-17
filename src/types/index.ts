import * as z from "zod";

export type Role = "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";

export interface UserSession {
  id: string;
  email: string;
  name: string;
  role: Role;
  membershipTier: "NONE" | "SILVER" | "GOLD" | "VIP";
  creditsBalance: number;
}

export interface Court {
  id: string;
  name: string;
  courtType: "INDOOR" | "OUTDOOR";
  surface: string;
  hasLighting: boolean;
  hourlyRate: number;
  status: "ACTIVE" | "MAINTENANCE" | "RESERVED_EVENT";
}

export type PaymentMethod = "CASH" | "VIETQR";

export interface Booking {
  id: string;
  checkinCode: string;
  courtId: string;
  courtName: string;
  playerName: string;
  playerPhone: string;
  playerEmail?: string;
  date: string;
  timeSlot: string;
  durationHours: number;
  status: "CONFIRMED" | "CHECKED_IN" | "CANCELLED" | "PENDING";
  rental: string;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  recurringSeriesId?: string;
  recurringLabel?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: "PADDLE" | "BALLS" | "APPAREL" | "FOOTWEAR" | "ACCESSORY" | "BEVERAGE_SNACK";
  costPrice: number;
  retailPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  createdAt: string;
}

export interface RevenueDataPoint {
  date: string;
  courtRevenue: number;
  shopRevenue: number;
  total: number;
}

export interface CourtOccupancyDataPoint {
  courtName: string;
  occupancyRate: number;
  bookedHours: number;
  totalHours: number;
}

export interface CategorySalesDataPoint {
  category: string;
  salesAmount: number;
  unitCount: number;
}

export interface AnalyticsSummary {
  kpis: {
    totalRevenueToday: number;
    revenueChangePct: number;
    averageOccupancyPct: number;
    occupancyChangePct: number;
    activePlayersCount: number;
    activePlayersChangePct: number;
    openIssuesCount: number;
  };
  revenueHistory: RevenueDataPoint[];
  courtOccupancy: CourtOccupancyDataPoint[];
  categorySales: CategorySalesDataPoint[];
}

export interface ShopOrderItem {
  productId: string;
  sku: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ShopOrder {
  id: string;
  receiptNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: ShopOrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: "PAID" | "PICKED_UP";
  createdAt: string;
}

// Zod Validation Schemas
export const createBookingSchema = z.object({
  courtId: z.string().min(1, "Vui lòng chọn sân"),
  playerName: z.string().min(2, "Vui lòng nhập họ tên người chơi"),
  playerPhone: z
    .string()
    .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0"),
  playerEmail: z
    .string()
    .email("Địa chỉ email không hợp lệ")
    .optional()
    .or(z.literal("")),
  bookingDate: z.string().min(1, "Vui lòng chọn ngày đặt"),
  timeSlot: z.string().min(1, "Vui lòng chọn khung giờ"),
  durationHours: z.number().min(1).max(3),
  includePaddleRental: z.boolean(),
  paymentMethod: z.enum(["CASH", "VIETQR"]).default("VIETQR"),
  repeatWeeks: z.number().int().min(1).max(12).default(1),
});

export const createProductSchema = z.object({
  name: z.string().min(2),
  sku: z.string().min(3),
  brand: z.string().min(2),
  category: z.enum([
    "PADDLE",
    "BALLS",
    "APPAREL",
    "FOOTWEAR",
    "ACCESSORY",
    "BEVERAGE_SNACK",
  ]),
  costPrice: z.number().positive(),
  retailPrice: z.number().positive(),
  stockQuantity: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(1),
});

export const createOrderSchema = z.object({
  customerName: z.string().min(2, "Vui lòng nhập tên khách hàng"),
  customerPhone: z
    .string()
    .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0"),
  customerEmail: z
    .string()
    .email("Địa chỉ email không hợp lệ")
    .optional()
    .or(z.literal("")),
  paymentMethod: z.enum(["CASH", "VIETQR"]).default("VIETQR"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Giỏ hàng không được để trống"),
});
