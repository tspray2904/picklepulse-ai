"use client";

import React, { useState } from "react";
import { useApp, type Role } from "@/context/AppContext";
import {
  Search,
  Sparkles,
  User,
  Check,
  ChevronDown,
} from "lucide-react";

const ROLE_META: Record<Role, { displayName: string; roleTitle: string; subtitle: string; dotColor: string }> = {
  ADMIN: {
    displayName: "Trần Minh Tuấn",
    roleTitle: "Chủ câu lạc bộ",
    subtitle: "Quản trị viên",
    dotColor: "bg-purple-400",
  },
  MANAGER: {
    displayName: "Lê Thu Hà",
    roleTitle: "Quản lý vận hành",
    subtitle: "Quản lý CLB",
    dotColor: "bg-blue-400",
  },
  STAFF: {
    displayName: "Phạm Quốc Bảo",
    roleTitle: "Nhân viên lễ tân",
    subtitle: "Trực quầy lễ tân",
    dotColor: "bg-emerald-400",
  },
  CUSTOMER: {
    displayName: "Nguyễn Thảo Vy",
    roleTitle: "Khách hàng",
    subtitle: "Người chơi",
    dotColor: "bg-amber-400",
  },
};

export function Header() {
  const {
    activeRole,
    setActiveRole,
    setCommandPaletteOpen,
    toggleAICopilot,
    activeTab,
  } = useApp();

  const [isRoleMenuOpen, setRoleMenuOpen] = useState(false);

  const roles: Role[] = ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"];

  const getBreadcrumbTitle = (tab: string) => {
    switch (tab) {
      case "dashboard":
        return activeRole === "ADMIN" ? "Tổng quan chủ sân" : "Vận hành CLB";
      case "courts":
        return activeRole === "CUSTOMER"
          ? "Đặt sân"
          : activeRole === "STAFF"
          ? "Lịch sân & Nhận sân"
          : "Lịch sân";
      case "shop":
        return "Cửa hàng dụng cụ";
      case "inventory":
        return activeRole === "ADMIN" ? "Kho & Biên lợi nhuận" : "Kho dụng cụ";
      case "financials":
        return "Phân tích tài chính";
      case "copilot":
        return "Trợ lý AI";
      default:
        return "Bảng điều khiển";
    }
  };

  const currentProfile = ROLE_META[activeRole];

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-6 backdrop-blur-md">
      {/* Simple Page Title */}
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <span>PicklePulse</span>
        <span className="text-zinc-600">/</span>
        <span className="font-semibold text-zinc-100">{getBreadcrumbTitle(activeTab)}</span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden md:flex h-9 w-52 items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 text-xs text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <span>Tìm kiếm nhanh...</span>
          </div>
          <kbd className="rounded border border-zinc-700 bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-300">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={toggleAICopilot}
          className="flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          <span>Trợ lý AI</span>
        </button>

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => setRoleMenuOpen((prev) => !prev)}
            className="flex h-9 items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-2.5 text-xs text-zinc-200 hover:border-zinc-700 transition-colors"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
              <User className="h-3.5 w-3.5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-semibold leading-tight text-white">
                {currentProfile.displayName}
              </span>
              <span className="text-[10px] text-zinc-400 leading-tight">
                {currentProfile.subtitle}
              </span>
            </div>
            <ChevronDown className="h-3 w-3 text-zinc-500" />
          </button>

          {isRoleMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl z-50">
              <div className="px-2 py-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                Chuyển đổi vai trò xem
              </div>
              {roles.map((role) => {
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    onClick={() => {
                      setActiveRole(role);
                      setRoleMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} />
                      <div>
                        <div className="font-semibold text-white">{meta.roleTitle}</div>
                        <div className="text-[10px] text-zinc-400">{meta.displayName} • {meta.subtitle}</div>
                      </div>
                    </div>
                    {activeRole === role && (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
