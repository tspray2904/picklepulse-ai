"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Modal } from "@/components/ui/Modal";
import { Court } from "@/types";
import { ALL_FACILITY_SLOTS_30M } from "@/lib/courtSchedule";
import { CheckCircle2 } from "lucide-react";

const courtBookingSchema = z.object({
  courtId: z.string().min(1, "Please select a court"),
  playerName: z.string().min(2, "Player name must be at least 2 characters"),
  playerEmail: z.string().email("Invalid email address"),
  bookingDate: z.string().min(1, "Please select a date"),
  timeSlot: z.string().min(1, "Please select a time slot"),
  durationHours: z.number().min(1, "Minimum duration is 1 hour").max(3, "Maximum 3 hours"),
  includePaddleRental: z.boolean(),
});

export type CourtBookingFormData = z.infer<typeof courtBookingSchema>;

interface CourtBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: CourtBookingFormData) => void;
  courts?: Court[];
  initialCourtId?: string;
  initialDate?: string;
  initialTimeSlot?: string;
}

export function CourtBookingModal({
  isOpen,
  onClose,
  onSuccess,
  courts,
  initialCourtId,
  initialDate,
  initialTimeSlot,
}: CourtBookingModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CourtBookingFormData>({
    resolver: zodResolver(courtBookingSchema),
    defaultValues: {
      courtId: initialCourtId || "court-1",
      playerName: "",
      playerEmail: "",
      bookingDate: initialDate || "2026-11-04",
      timeSlot: initialTimeSlot || "18:00",
      durationHours: 1.5,
      includePaddleRental: false,
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        courtId: initialCourtId || "court-1",
        playerName: "",
        playerEmail: "",
        bookingDate: initialDate || "2026-11-04",
        timeSlot: initialTimeSlot || "18:00",
        durationHours: 1.5,
        includePaddleRental: false,
      });
    }
  }, [isOpen, initialCourtId, initialDate, initialTimeSlot, reset]);

  const selectedCourtId = watch("courtId");
  const duration = watch("durationHours") || 1;
  const includeRental = watch("includePaddleRental");
  const matchedCourt = courts?.find((c) => c.id === selectedCourtId);
  const hourlyRate = matchedCourt ? matchedCourt.hourlyRate : 45;
  const estimatedTotal = duration * hourlyRate + (includeRental ? 10 : 0);

  const onSubmit = (data: CourtBookingFormData) => {
    onSuccess(data);
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reserve a Pickleball Court"
      description="Book an indoor or outdoor court with instant availability check."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Court Selection */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1">
            Pickleball Court
          </label>
          <select
            {...register("courtId")}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
          >
            {courts && courts.length > 0 ? (
              courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.surface} (${c.hourlyRate}/hr)
                </option>
              ))
            ) : (
              <>
                <option value="court-1">Court 1 (Championship Indoor - CushionX)</option>
                <option value="court-2">Court 2 (Indoor Pro - Acrylic)</option>
                <option value="court-3">Court 3 (Indoor Standard - CushionX)</option>
                <option value="court-4">Court 4 (Outdoor Lighted 1)</option>
                <option value="court-5">Court 5 (Outdoor Lighted 2)</option>
                <option value="court-6">Court 6 (Outdoor Practice Court)</option>
              </>
            )}
          </select>
          {errors.courtId && (
            <p className="mt-1 text-[11px] text-rose-400">{errors.courtId.message}</p>
          )}
        </div>

        {/* Player Name & Email */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Player Full Name
            </label>
            <input
              type="text"
              {...register("playerName")}
              placeholder="e.g. Marcus Vance"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.playerName && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.playerName.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Player Email
            </label>
            <input
              type="email"
              {...register("playerEmail")}
              placeholder="e.g. marcus@example.com"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.playerEmail && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.playerEmail.message}
              </p>
            )}
          </div>
        </div>

        {/* Date, Time & Duration */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Date
            </label>
            <input
              type="date"
              {...register("bookingDate")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.bookingDate && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.bookingDate.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Start Time
            </label>
            <select
              {...register("timeSlot")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              {ALL_FACILITY_SLOTS_30M.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Duration
            </label>
            <select
              {...register("durationHours", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value={1}>1.0 Hour</option>
              <option value={1.5}>1.5 Hours</option>
              <option value={2}>2.0 Hours</option>
            </select>
          </div>
        </div>

        {/* Rental Add-on */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="paddle-rental"
              {...register("includePaddleRental")}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-emerald-500 focus:ring-0 cursor-pointer"
            />
            <label
              htmlFor="paddle-rental"
              className="text-xs font-medium text-zinc-200 cursor-pointer"
            >
              Add Pro Demo Paddle Rental (+$10)
            </label>
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold">Selkirk / Joola</span>
        </div>

        {/* Total Cost Estimate & Submission */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
          <div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
              Estimated Total
            </span>
            <span className="text-lg font-black text-emerald-400">
              ${estimatedTotal.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm Reservation</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
