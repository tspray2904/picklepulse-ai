"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import {
  Search,
  CalendarCheck,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  PlusCircle,
  FileSpreadsheet,
  ReceiptText,
} from "lucide-react";

export function CommandPalette() {
  const { isCommandPaletteOpen, setCommandPaletteOpen, setActiveTab, toggleAICopilot } =
    useApp();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isCommandPaletteOpen) {
      setQuery("");
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const items = [
    {
      type: "Điều hướng",
      title: "Đi tới Lịch sân & Đặt lịch",
      icon: CalendarCheck,
      action: () => {
        setActiveTab("courts");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Điều hướng",
      title: "Mua dụng cụ tại Cửa hàng Pro Shop",
      icon: ShoppingBag,
      action: () => {
        setActiveTab("shop");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Điều hướng",
      title: "Đi tới Kho hàng Pro Shop",
      icon: ShoppingBag,
      action: () => {
        setActiveTab("inventory");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Điều hướng",
      title: "Xem Phân tích Doanh thu & Công suất sân",
      icon: ReceiptText,
      action: () => {
        setActiveTab("financials");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Thao tác",
      title: "Hỏi Trợ lý AI về doanh thu và lấp đầy sân hôm nay",
      icon: Sparkles,
      action: () => {
        setCommandPaletteOpen(false);
        toggleAICopilot();
      },
    },
    {
      type: "Tìm nhanh",
      title: "Sân 1 (Trong nhà - Thi đấu) - CushionX Pro",
      icon: CalendarCheck,
      action: () => {
        setActiveTab("courts");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Tìm nhanh",
      title: "Joola Perseus 3S 16mm - Phiên bản Ben Johns",
      icon: ShoppingBag,
      action: () => {
        setActiveTab("inventory");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Tìm nhanh",
      title: "Selkirk Vanguard Power Air Invikta",
      icon: ShoppingBag,
      action: () => {
        setActiveTab("inventory");
        setCommandPaletteOpen(false);
      },
    },
    {
      type: "Thao tác",
      title: "Xuất báo cáo tồn kho Pro Shop (CSV)",
      icon: FileSpreadsheet,
      action: () => {
        setActiveTab("inventory");
        setCommandPaletteOpen(false);
      },
    },
  ];

  const filtered = items.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn hệ thống"
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-zinc-800 px-4 py-3 bg-zinc-950/60">
          <Search className="h-5 w-5 text-emerald-400" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập lệnh, tên sân, mẫu vợt hoặc thao tác cần tìm..."
            className="flex-1 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
          />
          <kbd className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] font-mono text-zinc-400">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-zinc-800/40">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              Không tìm thấy kết quả phù hợp cho &quot;{query}&quot;.
            </div>
          ) : (
            filtered.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  onClick={item.action}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-medium">{item.title}</div>
                      <div className="text-[10px] text-zinc-500">{item.type}</div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-600 opacity-0 group-hover:opacity-100 group-hover:text-emerald-400 transition-all" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between border-t border-zinc-800/80 px-4 py-2 bg-zinc-950/80 text-[11px] text-zinc-500">
          <span>Di chuyển bằng phím mũi tên</span>
          <span>Nhấn Enter để chọn</span>
        </div>
      </div>
    </div>
  );
}
