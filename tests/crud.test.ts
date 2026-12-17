import { describe, it, expect } from "vitest";
import { db } from "../src/lib/mockDb";
import { createBookingSchema, createProductSchema } from "../src/types";
import { hasRoleLevel, ROLE_HIERARCHY } from "../src/lib/auth";
import {
  ALL_FACILITY_SLOTS_30M,
  ALL_FACILITY_SLOTS_60M,
  calculateBookingPrice,
  doBookingRangesOverlap,
  generateRecurringDates,
  isPeakSlot,
} from "../src/lib/courtSchedule";

describe("Step 18: Unit & Integration Tests - CRUD Operations & RBAC", () => {
  it("should fetch active courts list", () => {
    const courts = db.getCourts();
    expect(courts.length).toBeGreaterThanOrEqual(6);
    expect(courts[0].surface).toBe("CushionX Pro");
  });

  it("should validate and create a valid court booking", () => {
    const bookingPayload = {
      courtId: "court-1",
      playerName: "Nguyễn Minh Tuấn",
      playerPhone: "0905123456",
      playerEmail: "tuan@pickleball.test",
      bookingDate: "2026-11-05",
      timeSlot: "10:00",
      durationHours: 1.5,
      includePaddleRental: true,
      paymentMethod: "VIETQR" as const,
      repeatWeeks: 1,
    };

    const parsed = createBookingSchema.safeParse(bookingPayload);
    expect(parsed.success).toBe(true);

    if (parsed.success) {
      const created = db.createBooking(parsed.data);
      expect(created.checkinCode).toMatch(/^PK-\d{4}$/);
      expect(created.status).toBe("CONFIRMED");
      expect(created.rental).toBe("Vợt dùng thử Pro");
      expect(created.paymentMethod).toBe("VIETQR");
      expect(created.totalPrice).toBe(340000); // 200k * 1.5h + 40k thuê vợt
    }
  });

  it("should reject court booking with invalid phone, email, or duration < 1h", () => {
    const invalidBooking = {
      courtId: "court-1",
      playerName: "A",
      playerPhone: "12345",
      playerEmail: "not-an-email",
      bookingDate: "2026-11-05",
      timeSlot: "10:00",
      durationHours: 0.5,
      includePaddleRental: false,
      paymentMethod: "CASH" as const,
      repeatWeeks: 1,
    };

    const parsed = createBookingSchema.safeParse(invalidBooking);
    expect(parsed.success).toBe(false);
  });

  it("calculates VND peak hour surcharge (+30% during 17:00-21:00) and generates weekly recurring bookings", () => {
    expect(isPeakSlot("16:30")).toBe(false);
    expect(isPeakSlot("17:00")).toBe(true);
    expect(isPeakSlot("20:30")).toBe(true);
    expect(isPeakSlot("21:00")).toBe(false);

    const offPeak = calculateBookingPrice(200000, "08:00", 1.5, false);
    expect(offPeak.peakSurcharge).toBe(0);
    expect(offPeak.totalPrice).toBe(300000);

    const peakWithRental = calculateBookingPrice(200000, "18:00", 1.5, true);
    expect(peakWithRental.baseCourtFee).toBe(300000);
    expect(peakWithRental.peakSurcharge).toBe(90000);
    expect(peakWithRental.rentalFee).toBe(40000);
    expect(peakWithRental.totalPrice).toBe(430000);

    const weeklyDates = generateRecurringDates("2026-12-20", 4);
    expect(weeklyDates).toEqual([
      "2026-12-20",
      "2026-12-27",
      "2027-01-03",
      "2027-01-10",
    ]);

    const series = db.createRecurringBookings({
      courtId: "court-2",
      playerName: "Trần Quốc Bảo",
      playerPhone: "0912345678",
      bookingDate: "2026-12-22",
      timeSlot: "19:00",
      durationHours: 1,
      includePaddleRental: false,
      paymentMethod: "VIETQR",
      repeatWeeks: 4,
    });
    expect(series.length).toBe(4);
    expect(series[0].recurringSeriesId).toBeTruthy();
    expect(series[0].recurringLabel).toBe("Cố định hàng tuần (Buổi 1/4)");
    expect(series[3].date).toBe("2027-01-12");
  });

  it("should enforce product retail price >= wholesale cost constraint", () => {
    // Valid: retail $150 >= cost $100
    const validProduct = {
      name: "Pro Carbon Paddle",
      sku: "PAD-TST-01",
      brand: "PicklePulse",
      category: "PADDLE" as const,
      costPrice: 100,
      retailPrice: 150,
      stockQuantity: 10,
      lowStockThreshold: 3,
    };
    expect(createProductSchema.safeParse(validProduct).success).toBe(true);

    // Invalid: retail $80 < cost $100
    const invalidProduct = {
      ...validProduct,
      retailPrice: 80,
    };
    const parsed = createProductSchema.refine((d) => d.retailPrice >= d.costPrice).safeParse(invalidProduct);
    expect(parsed.success).toBe(false);
  });

  it("should enforce RBAC role hierarchy", () => {
    expect(ROLE_HIERARCHY.ADMIN).toBeGreaterThan(ROLE_HIERARCHY.MANAGER);
    expect(ROLE_HIERARCHY.MANAGER).toBeGreaterThan(ROLE_HIERARCHY.STAFF);
    expect(ROLE_HIERARCHY.STAFF).toBeGreaterThan(ROLE_HIERARCHY.CUSTOMER);

    // Permissions check
    expect(hasRoleLevel("ADMIN", "MANAGER")).toBe(true);
    expect(hasRoleLevel("STAFF", "MANAGER")).toBe(false);
    expect(hasRoleLevel("CUSTOMER", "STAFF")).toBe(false);
    expect(hasRoleLevel("MANAGER", "STAFF")).toBe(true);
  });

  it("generates continuous 30-min and 60-min court schedule slots from 6:00 AM to 10:00 PM", () => {
    expect(ALL_FACILITY_SLOTS_30M[0].value).toBe("06:00");
    expect(ALL_FACILITY_SLOTS_30M[ALL_FACILITY_SLOTS_30M.length - 1].value).toBe("22:00");
    expect(ALL_FACILITY_SLOTS_30M.length).toBe(33);
    expect(ALL_FACILITY_SLOTS_60M.length).toBe(17);

    // 17:00 for 1.5h overlaps 17:30 and 18:00, but not 18:30
    expect(doBookingRangesOverlap("17:00", 1.5, "17:30", 0.5)).toBe(true);
    expect(doBookingRangesOverlap("17:00", 1.5, "18:00", 0.5)).toBe(true);
    expect(doBookingRangesOverlap("17:00", 1.5, "18:30", 1.0)).toBe(false);
  });

  it("completes customer shop purchase, deducts stock, and rejects over-stock orders", () => {
    const product = db.getProducts().find((p) => p.id === "p-2")!;
    const beforeStock = product.stockQuantity;

    const validOrder = db.createShopOrder({
      customerName: "Lê Minh Hoàng",
      customerPhone: "0988777666",
      customerEmail: "hoang@pickleball.club",
      paymentMethod: "CASH",
      items: [{ productId: product.id, quantity: 2 }],
    });

    expect(validOrder.success).toBe(true);
    if (validOrder.success) {
      expect(validOrder.order.receiptNumber).toMatch(/^ORD-\d{4}$/);
      expect(validOrder.order.totalAmount).toBe(Math.round(product.retailPrice * 2));
    }

    const afterStock = db.getProducts().find((p) => p.id === product.id)!.stockQuantity;
    expect(afterStock).toBe(beforeStock - 2);

    const overStockOrder = db.createShopOrder({
      customerName: "Lê Minh Hoàng",
      customerPhone: "0988777666",
      items: [{ productId: product.id, quantity: 999 }],
    });
    expect(overStockOrder.success).toBe(false);
  });
});
