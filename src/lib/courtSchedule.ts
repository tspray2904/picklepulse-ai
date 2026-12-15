import { Booking } from "@/types";

export interface TimeSlotOption {
  value: string; // "HH:MM" 24h format
  label: string; // "6:00 AM"
  minutes: number;
}

export function formatSlotLabel(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minStr = minute === 0 ? "00" : String(minute).padStart(2, "0");
  return `${hour12}:${minStr} ${period}`;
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
