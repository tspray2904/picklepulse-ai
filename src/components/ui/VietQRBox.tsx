"use client";

import React from "react";
import { formatCurrency } from "@/lib/utils";
import { QrCode } from "lucide-react";

interface VietQRBoxProps {
  amount: number;
  transferNote: string;
  compact?: boolean;
}

/**
 * Khung mã VietQR mô phỏng phục vụ thanh toán chuyển khoản nhanh (chuẩn sân bãi VN).
 */
export function VietQRBox({ amount, transferNote, compact = false }: VietQRBoxProps) {
  return (
    <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3 flex items-center gap-3">
      {/* Mã QR SVG sắc nét */}
      <div className="shrink-0 rounded-lg bg-white p-1.5 shadow-sm">
        <svg
          width={compact ? 64 : 76}
          height={compact ? 64 : 76}
          viewBox="0 0 29 29"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Mã chuyển khoản VietQR"
        >
          <rect width="29" height="29" fill="#ffffff" />
          {/* 3 góc định vị QR */}
          <path
            d="M1 1h7v7H1zM2 2v5h5V2zM3 3h3v3H3z M21 1h7v7h-7zM22 2v5h5V2zM23 3h3v3h-3z M1 21h7v7H1zM2 22v5h5v-5zM3 23h3v3H3z"
            fill="#09090b"
          />
          {/* Ma trận dữ liệu mô phỏng */}
          <path
            d="M10 2h2v2h-2zM14 2h3v1h-3zM18 3h1v3h-1zM10 5h4v2h-4zM15 6h2v2h-2zM10 9h2v2h-2zM14 9h2v3h-2zM18 9h2v2h-2zM22 10h4v2h-4zM2 10h3v2H2zM6 10h2v3H6zM1 14h2v2H1zM5 14h4v2H5zM11 13h2v3h-2zM15 14h3v2h-3zM20 13h2v4h-2zM24 14h3v2h-3zM2 17h3v2H2zM7 17h2v2H7zM10 18h3v2h-3zM15 18h2v3h-2zM19 18h3v2h-3zM24 18h4v2h-4zM10 22h2v2h-2zM13 21h3v2h-3zM18 22h2v2h-2zM22 21h2v3h-2zM25 22h3v3h-3zM11 25h3v3h-3zM16 25h2v2h-2zM20 26h4v2h-4zM25 26h3v2h-3z"
            fill="#09090b"
          />
        </svg>
      </div>

      <div className="min-w-0 flex-1 space-y-1 text-[11px]">
        <div className="flex items-center gap-1.5 font-bold text-cyan-300">
          <QrCode className="h-3.5 w-3.5 shrink-0" />
          <span>Quét mã VietQR (MB Bank)</span>
        </div>
        <div className="text-zinc-300 leading-snug break-words">
          STK: <strong className="font-mono text-white">090512345688</strong> • CLB PicklePulse
        </div>
        <div className="text-zinc-300">
          Số tiền: <strong className="text-emerald-400">{formatCurrency(amount)}</strong>
        </div>
        <div className="text-zinc-400 leading-snug break-all">
          Nội dung: <span className="font-mono text-cyan-200">{transferNote}</span>
        </div>
      </div>
    </div>
  );
}
