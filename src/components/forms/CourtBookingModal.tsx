"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Modal } from "@/components/ui/Modal";
import { VietQRBox } from "@/components/ui/VietQRBox";
import { Court } from "@/types";
import {
  ALL_FACILITY_SLOTS_30M,
  calculateBookingPrice,
  DEMO_PADDLE_RENTAL_FEE,
} from "@/lib/courtSchedule";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, Flame, Repeat, Banknote, QrCode } from "lucide-react";

const courtBookingSchema = z.object({
  courtId: z.string().min(1, "Vui lòng chọn sân"),
  playerName: z.string().min(2, "Họ tên người chơi phải có ít nhất 2 ký tự"),
  playerPhone: z
    .string()
    .regex(/^0\d{9}$/, "Số điện thoại phải gồm 10 chữ số (VD: 0905123456)"),
  playerEmail: z
    .string()
    .email("Địa chỉ email không hợp lệ")
    .optional()
    .or(z.literal("")),
  bookingDate: z.string().min(1, "Vui lòng chọn ngày đặt"),
  timeSlot: z.string().min(1, "Vui lòng chọn khung giờ"),
  durationHours: z.number().min(1, "Thời lượng tối thiểu là 1 giờ").max(3, "Tối đa 3 giờ"),
  includePaddleRental: z.boolean(),
  paymentMethod: z.enum(["VIETQR", "CASH"]),
  repeatWeeks: z.number().int().min(1).max(12),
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
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CourtBookingFormData>({
    resolver: zodResolver(courtBookingSchema),
    defaultValues: {
      courtId: initialCourtId || "court-1",
      playerName: "",
      playerPhone: "",
      playerEmail: "",
      bookingDate: initialDate || "2026-11-04",
      timeSlot: initialTimeSlot || "18:00",
      durationHours: 1.5,
      includePaddleRental: false,
      paymentMethod: "VIETQR",
      repeatWeeks: 1,
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        courtId: initialCourtId || "court-1",
        playerName: "",
        playerPhone: "",
        playerEmail: "",
        bookingDate: initialDate || "2026-11-04",
        timeSlot: initialTimeSlot || "18:00",
        durationHours: 1.5,
        includePaddleRental: false,
        paymentMethod: "VIETQR",
        repeatWeeks: 1,
      });
    }
  }, [isOpen, initialCourtId, initialDate, initialTimeSlot, reset]);

  const selectedCourtId = watch("courtId");
  const selectedTimeSlot = watch("timeSlot") || "18:00";
  const duration = watch("durationHours") || 1;
  const includeRental = watch("includePaddleRental");
  const paymentMethod = watch("paymentMethod");
  const repeatWeeks = watch("repeatWeeks") || 1;
  const playerPhone = watch("playerPhone");

  const matchedCourt = courts?.find((c) => c.id === selectedCourtId);
  const hourlyRate = matchedCourt ? matchedCourt.hourlyRate : 200000;
  const breakdown = calculateBookingPrice(
    hourlyRate,
    selectedTimeSlot,
    duration,
    includeRental
  );
  const grandTotal = breakdown.totalPrice * repeatWeeks;

  const onSubmit = (data: CourtBookingFormData) => {
    onSuccess(data);
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Đặt sân Pickleball"
      description="Hỗ trợ giá giờ vàng, đặt lịch cố định theo tuần và thanh toán VietQR."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1"
      >
        {/* Court Selection */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1">
            Chọn sân Pickleball
          </label>
          <select
            {...register("courtId")}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
          >
            {courts && courts.length > 0 ? (
              courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} - {c.surface} ({formatCurrency(c.hourlyRate)}/giờ)
                </option>
              ))
            ) : (
              <>
                <option value="court-1">Sân 1 (Trong nhà - Thi đấu) - 200.000đ/giờ</option>
                <option value="court-2">Sân 2 (Trong nhà - Cao cấp) - 200.000đ/giờ</option>
                <option value="court-3">Sân 3 (Trong nhà - Tiêu chuẩn) - 180.000đ/giờ</option>
                <option value="court-4">Sân 4 (Ngoài trời - Có đèn) - 150.000đ/giờ</option>
                <option value="court-5">Sân 5 (Ngoài trời - Có đèn) - 150.000đ/giờ</option>
                <option value="court-6">Sân 6 (Ngoài trời - Tập luyện) - 100.000đ/giờ</option>
              </>
            )}
          </select>
        </div>

        {/* Player Name & Phone */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Họ tên người đặt <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              {...register("playerName")}
              placeholder="VD: Nguyễn Thảo Vy"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.playerName && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.playerName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Số điện thoại <span className="text-rose-400">*</span>
            </label>
            <input
              type="tel"
              {...register("playerPhone")}
              placeholder="VD: 0905123456"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.playerPhone && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.playerPhone.message}</p>
            )}
          </div>
        </div>

        {/* Date, Time & Duration */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Ngày chơi
            </label>
            <input
              type="date"
              {...register("bookingDate")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.bookingDate && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.bookingDate.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Giờ bắt đầu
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
              Thời lượng
            </label>
            <select
              {...register("durationHours", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value={1}>1,0 giờ</option>
              <option value={1.5}>1,5 giờ</option>
              <option value={2}>2,0 giờ</option>
            </select>
          </div>
        </div>

        {/* Nhóm B: Đặt lịch cố định hàng tuần */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
              <Repeat className="h-3.5 w-3.5 text-emerald-400" />
              <span>Hình thức đặt lịch</span>
            </span>
            <select
              {...register("repeatWeeks", { valueAsNumber: true })}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value={1}>Đặt lẻ 1 buổi</option>
              <option value={2}>Cố định 2 tuần liên tiếp</option>
              <option value={4}>Cố định 4 tuần (1 tháng)</option>
              <option value={8}>Cố định 8 tuần (2 tháng)</option>
              <option value={12}>Cố định 12 tuần (3 tháng)</option>
            </select>
          </div>
          {repeatWeeks > 1 && (
            <p className="text-[11px] text-emerald-300">
              Hệ thống sẽ giữ cố định khung <strong>{selectedTimeSlot}</strong> cùng thứ hằng tuần trong{" "}
              <strong>{repeatWeeks} tuần</strong> và tự kiểm tra trùng lịch toàn bộ chuỗi.
            </p>
          )}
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
              Thuê kèm vợt dùng thử (+{formatCurrency(DEMO_PADDLE_RENTAL_FEE)})
            </label>
          </div>
          <span className="text-[11px] text-emerald-400 font-semibold">Selkirk / Joola</span>
        </div>

        {/* Phương thức thanh toán (Tiền mặt / VietQR) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-300">
            Phương thức thanh toán
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setValue("paymentMethod", "VIETQR")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                paymentMethod === "VIETQR"
                  ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>Chuyển khoản VietQR</span>
            </button>
            <button
              type="button"
              onClick={() => setValue("paymentMethod", "CASH")}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                paymentMethod === "CASH"
                  ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Banknote className="h-3.5 w-3.5" />
              <span>Tiền mặt tại quầy</span>
            </button>
          </div>

          {paymentMethod === "VIETQR" && (
            <VietQRBox
              compact
              amount={grandTotal}
              transferNote={`DATSAN ${playerPhone || "09XXXXXXXX"}`}
            />
          )}
        </div>

        {/* Chi tiết giá giờ thường + giờ vàng */}
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-2.5 text-[11px] space-y-1">
          <div className="flex justify-between text-zinc-400">
            <span>Tiền sân gốc ({duration} giờ)</span>
            <span>{formatCurrency(breakdown.baseCourtFee)}</span>
          </div>
          {breakdown.hasPeakHours && (
            <div className="flex justify-between text-amber-300">
              <span className="flex items-center gap-1">
                <Flame className="h-3 w-3" /> Phụ phí giờ vàng (17:00–21:00, +30%)
              </span>
              <span>+{formatCurrency(breakdown.peakSurcharge)}</span>
            </div>
          )}
          {includeRental && (
            <div className="flex justify-between text-zinc-300">
              <span>Thuê vợt dùng thử</span>
              <span>+{formatCurrency(breakdown.rentalFee)}</span>
            </div>
          )}
          {repeatWeeks > 1 && (
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Số buổi cố định</span>
              <span>× {repeatWeeks} tuần</span>
            </div>
          )}
        </div>

        {/* Total Cost Estimate & Submission */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
          <div>
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">
              Tổng thanh toán {repeatWeeks > 1 ? `(${repeatWeeks} buổi)` : ""}
            </span>
            <span className="text-lg font-black text-emerald-400">
              {formatCurrency(grandTotal)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Xác nhận đặt sân</span>
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
