import { Booking } from "@/types";

export interface TimeSlotOption {
  value: string; // "HH:MM" 24h format
  label: string; // "6:00 AM"
  minutes: number;
}

export function formatSlotLabel(hour24: number, minute: number): string {
  return `${String(hour24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function timeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(":");
  const h = parseInt(hStr, 10) || 0;
  const m = parseInt(mStr, 10) || 0;
  return h * 60 + m;
}

/**
 * Generates continuous operating slots from 06:00 AM to 10:00 PM (22:00).
 */
export function generateFacilityTimeSlots(stepMinutes: 30 | 60 = 30): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  const startMin = 6 * 60; // 06:00 AM
  const endMin = 22 * 60; // 10:00 PM

  for (let m = startMin; m <= endMin; m += stepMinutes) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    const value = `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    slots.push({
      value,
      label: formatSlotLabel(h, min),
      minutes: m,
    });
  }
  return slots;
}

export const ALL_FACILITY_SLOTS_30M = generateFacilityTimeSlots(30);
export const ALL_FACILITY_SLOTS_60M = generateFacilityTimeSlots(60);

/**
 * Checks whether two time intervals [startA, startA + durA*60) and [startB, startB + durB*60) overlap.
 */
export function doBookingRangesOverlap(
  timeA: string,
  durationHoursA: number,
  timeB: string,
  durationHoursB: number
): boolean {
  const startA = timeToMinutes(timeA);
  const endA = startA + Math.round(durationHoursA * 60);
  const startB = timeToMinutes(timeB);
  const endB = startB + Math.round(durationHoursB * 60);
  return startA < endB && startB < endA;
}

export const PEAK_START_MINUTES = 17 * 60; // 17:00
export const PEAK_END_MINUTES = 21 * 60;   // 21:00 (tính tới 21:00)
export const PEAK_HOUR_MULTIPLIER = 1.3;   // Phụ thu +30% giờ vàng
export const DEMO_PADDLE_RENTAL_FEE = 40000; // 40.000đ/lượt thuê vợt dùng thử

export function isPeakSlot(timeStr: string): boolean {
  const m = timeToMinutes(timeStr);
  return m >= PEAK_START_MINUTES && m < PEAK_END_MINUTES;
}

export interface BookingPriceBreakdown {
  baseCourtFee: number;
  peakSurcharge: number;
  rentalFee: number;
  totalPrice: number;
  hasPeakHours: boolean;
}

/**
 * Tính tiền đặt sân theo từng block 30 phút, tự động cộng +30% cho phần thời gian rơi vào Giờ vàng (17:00 - 21:00).
 */
export function calculateBookingPrice(
  baseHourlyRate: number,
  timeSlot: string,
  durationHours: number,
  includePaddleRental: boolean
): BookingPriceBreakdown {
  const startMin = timeToMinutes(timeSlot);
  const steps = Math.max(1, Math.round(durationHours * 2)); // mỗi bước 30 phút = 0.5h
  const halfHourRate = baseHourlyRate * 0.5;

  let baseCourtFee = 0;
  let peakSurcharge = 0;

  for (let i = 0; i < steps; i++) {
    const slotStart = startMin + i * 30;
    baseCourtFee += halfHourRate;
    if (slotStart >= PEAK_START_MINUTES && slotStart < PEAK_END_MINUTES) {
      peakSurcharge += Math.round(halfHourRate * (PEAK_HOUR_MULTIPLIER - 1));
    }
  }

  const rentalFee = includePaddleRental ? DEMO_PADDLE_RENTAL_FEE : 0;
  return {
    baseCourtFee: Math.round(baseCourtFee),
    peakSurcharge: Math.round(peakSurcharge),
    rentalFee,
    totalPrice: Math.round(baseCourtFee + peakSurcharge + rentalFee),
    hasPeakHours: peakSurcharge > 0,
  };
}

/**
 * Sinh danh sách ngày đặt cố định hàng tuần (cách nhau 7 ngày).
 */
export function generateRecurringDates(startDate: string, repeatWeeks: number = 1): string[] {
  const count = Math.max(1, Math.min(12, Math.floor(repeatWeeks)));
  const [y, m, d] = startDate.split("-").map(Number);
  if (!y || !m || !d) return [startDate];

  const dates: string[] = [];
  for (let w = 0; w < count; w++) {
    const dt = new Date(Date.UTC(y, m - 1, d + w * 7));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    dates.push(`${yy}-${mm}-${dd}`);
  }
  return dates;
}

/**
 * Finds an active (non-cancelled) booking overlapping a given court/date/slot window.
 */
export function findOverlappingBooking(
  bookings: Booking[],
  courtId: string,
  date: string,
  slotTime: string,
  slotWindowHours: number = 0.5
): Booking | undefined {
  return bookings.find(
    (b) =>
      b.status !== "CANCELLED" &&
      b.courtId === courtId &&
      b.date === date &&
      doBookingRangesOverlap(b.timeSlot, b.durationHours, slotTime, slotWindowHours)
  );
}
