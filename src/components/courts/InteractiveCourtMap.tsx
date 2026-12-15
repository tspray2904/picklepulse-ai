"use client";

import React, { useMemo, useState } from "react";
import { Booking, Court, Role } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  ALL_FACILITY_SLOTS_30M,
  ALL_FACILITY_SLOTS_60M,
  findOverlappingBooking,
  TimeSlotOption,
} from "@/lib/courtSchedule";
import { MapPin, Calendar, CheckCircle2 } from "lucide-react";

export const FACILITY_TIME_SLOTS = ALL_FACILITY_SLOTS_30M;

type DayPeriod = "ALL" | "MORNING" | "AFTERNOON" | "EVENING";

interface InteractiveCourtMapProps {
  courts: Court[];
  bookings: Booking[];
  viewerRole?: Role;
  onSelectSlotToBook: (courtId: string, date: string, timeSlot: string) => void;
}

export function InteractiveCourtMap({
  courts,
  bookings,
  viewerRole = "ADMIN",
  onSelectSlotToBook,
}: InteractiveCourtMapProps) {
  const [selectedDate, setSelectedDate] = useState<string>("2026-11-04");
  const [intervalMinutes, setIntervalMinutes] = useState<30 | 60>(30);
  const [dayPeriod, setDayPeriod] = useState<DayPeriod>("ALL");

  const activeBookingsForDate = useMemo(
    () => bookings.filter((b) => b.status !== "CANCELLED" && b.date === selectedDate),
    [bookings, selectedDate]
  );

  // Full continuous operating schedule (6:00 AM -> 10:00 PM), optionally narrowed by period filter
  const visibleSlots: TimeSlotOption[] = useMemo(() => {
    const base = intervalMinutes === 30 ? ALL_FACILITY_SLOTS_30M : ALL_FACILITY_SLOTS_60M;
    return base.filter((slot) => {
      if (dayPeriod === "MORNING") return slot.minutes >= 6 * 60 && slot.minutes < 12 * 60;
      if (dayPeriod === "AFTERNOON") return slot.minutes >= 12 * 60 && slot.minutes < 17 * 60;
      if (dayPeriod === "EVENING") return slot.minutes >= 17 * 60 && slot.minutes <= 22 * 60;
      return true;
    });
  }, [intervalMinutes, dayPeriod]);

  const slotWindowHours = intervalMinutes / 60;

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-4">
      {/* Header & Controls Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">
              Live Court Availability Schedule
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              6:00 AM – 10:00 PM ({visibleSlots.length} slots)
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Click any open slot across all 6 courts to reserve immediately. Multi-hour bookings block overlapping slots automatically.
          </p>
        </div>

        {/* Controls: Date Picker & Interval Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-xs text-white focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setIntervalMinutes(30)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                intervalMinutes === 30
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              30 min
            </button>
            <button
              type="button"
              onClick={() => setIntervalMinutes(60)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                intervalMinutes === 60
                  ? "bg-emerald-500 text-zinc-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Hourly
            </button>
          </div>
        </div>
      </div>

      {/* Period Filter & Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "ALL", label: "All Day (6 AM – 10 PM)" },
              { id: "MORNING", label: "Morning (6 AM – 12 PM)" },
              { id: "AFTERNOON", label: "Afternoon (12 PM – 5 PM)" },
              { id: "EVENING", label: "Evening (5 PM – 10 PM)" },
            ] as { id: DayPeriod; label: string }[]
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDayPeriod(p.id)}
              className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                dayPeriod === p.id
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-zinc-400">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 inline-block" />
            Open (Click to book)
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400 inline-block" />
            Booked / In Play
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 inline-block" />
            Pending
          </span>
        </div>
      </div>

      {/* CONTINUOUS FULL-DAY COURT × SLOT MATRIX */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-300">
              <th className="p-3 font-semibold sticky left-0 z-20 bg-zinc-900 border-r border-zinc-800 min-w-[175px]">
                Court / Surface
              </th>
              {visibleSlots.map((slot) => (
                <th
                  key={slot.value}
                  className="px-2 py-2.5 text-center font-mono text-[11px] whitespace-nowrap min-w-[92px] border-r border-zinc-800/40"
                >
                  {slot.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {courts.map((court) => {
              const rowCells: React.ReactNode[] = [];
              let i = 0;
              while (i < visibleSlots.length) {
                const slot = visibleSlots[i];
                const booking = findOverlappingBooking(
                  activeBookingsForDate,
                  court.id,
                  selectedDate,
                  slot.value,
                  slotWindowHours
                );

                if (booking) {
                  let span = 1;
                  while (
                    i + span < visibleSlots.length &&
                    findOverlappingBooking(
                      [booking],
                      court.id,
                      selectedDate,
                      visibleSlots[i + span].value,
                      slotWindowHours
                    )
                  ) {
                    span++;
                  }

                  rowCells.push(
                    <td key={slot.value} colSpan={span} className="p-1.5">
                      <div
                        title={
                          viewerRole === "CUSTOMER"
                            ? `Reserved (${booking.durationHours}h)`
                            : `${booking.playerName} • ${booking.timeSlot} (${booking.durationHours}h) • ${booking.checkinCode}`
                        }
                        className={`w-full py-2 px-2.5 rounded-lg border text-[11px] font-medium flex items-center justify-between gap-1.5 truncate ${
                          booking.status === "PENDING"
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                            : "border-rose-500/40 bg-rose-500/15 text-rose-200"
                        }`}
                      >
                        <span className="truncate font-semibold">
                          {viewerRole === "CUSTOMER" ? "Reserved" : booking.playerName}
                        </span>
                        <span className="text-[10px] font-mono opacity-80 shrink-0">
                          {booking.durationHours}h
                        </span>
                      </div>
                    </td>
                  );
                  i += span;
                } else if (court.status !== "ACTIVE") {
                  rowCells.push(
                    <td key={slot.value} className="p-1.5 text-center">
                      <span className="text-zinc-600 text-[10px]">Closed</span>
                    </td>
                  );
                  i++;
                } else {
                  rowCells.push(
                    <td key={slot.value} className="p-1.5 text-center border-r border-zinc-800/30">
                      <button
                        type="button"
                        onClick={() =>
                          onSelectSlotToBook(court.id, selectedDate, slot.value)
                        }
                        className="w-full py-2 px-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/25 hover:border-emerald-400 text-emerald-300 font-semibold transition-all flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Book</span>
                      </button>
                    </td>
                  );
                  i++;
                }
              }

              return (
                <tr key={court.id} className="hover:bg-zinc-900/40">
                  <td className="p-3 sticky left-0 z-10 bg-zinc-950 border-r border-zinc-800">
                    <div className="font-bold text-white">{court.name.split(" (")[0]}</div>
                    <div className="text-[10px] text-zinc-400">
                      {court.courtType} • {formatCurrency(court.hourlyRate)}/hr
                    </div>
                  </td>
                  {rowCells}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
