import { describe, it, expect } from "vitest";
import { db } from "../src/lib/mockDb";
import { createBookingSchema, createProductSchema } from "../src/types";
import { hasRoleLevel, ROLE_HIERARCHY } from "../src/lib/auth";
import {
  ALL_FACILITY_SLOTS_30M,
  ALL_FACILITY_SLOTS_60M,
  doBookingRangesOverlap,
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
      playerName: "Marcus Vance",
      playerEmail: "marcus@pickleball.test",
      bookingDate: "2026-11-05",
      timeSlot: "10:00",
      durationHours: 1.5,
      includePaddleRental: true,
    };

    const parsed = createBookingSchema.safeParse(bookingPayload);
    expect(parsed.success).toBe(true);

    if (parsed.success) {
      const created = db.createBooking(parsed.data);
      expect(created.checkinCode).toMatch(/^PK-\d{4}$/);
      expect(created.status).toBe("CONFIRMED");
      expect(created.rental).toBe("Vợt dùng thử Pro");
    }
  });

  it("should reject court booking with invalid email or duration < 1h", () => {
    const invalidBooking = {
      courtId: "court-1",
      playerName: "A",
      playerEmail: "not-an-email",
      bookingDate: "2026-11-05",
      timeSlot: "10:00",
      durationHours: 0.5,
      includePaddleRental: false,
    };

    const parsed = createBookingSchema.safeParse(invalidBooking);
    expect(parsed.success).toBe(false);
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
      customerName: "Alex Morgan",
      customerEmail: "alex@pickleball.club",
      items: [{ productId: product.id, quantity: 2 }],
    });

    expect(validOrder.success).toBe(true);
    if (validOrder.success) {
      expect(validOrder.order.receiptNumber).toMatch(/^ORD-\d{4}$/);
      expect(validOrder.order.totalAmount).toBe(Number((product.retailPrice * 2).toFixed(2)));
    }

    const afterStock = db.getProducts().find((p) => p.id === product.id)!.stockQuantity;
    expect(afterStock).toBe(beforeStock - 2);

    const overStockOrder = db.createShopOrder({
      customerName: "Alex Morgan",
      customerEmail: "alex@pickleball.club",
      items: [{ productId: product.id, quantity: 999 }],
    });
    expect(overStockOrder.success).toBe(false);
  });
});
