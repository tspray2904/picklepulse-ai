"use client";

import React from "react";
import { useApp, type Role } from "@/context/AppContext";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  CalendarCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
} from "lucide-react";

interface NavItem {
  id: string;
  label: Record<Role, string>;
  icon: React.ElementType;
  allowedRoles: Role[];
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, activeRole, activeTab, setActiveTab } = useApp();

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: {
        ADMIN: "Tổng quan chủ sân",
        MANAGER: "Vận hành CLB",
        STAFF: "Tổng quan ca trực",
        CUSTOMER: "Tổng quan",
      },
      icon: LayoutDashboard,
      allowedRoles: ["ADMIN", "MANAGER"],
    },
    {
      id: "courts",
      label: {
        ADMIN: "Lịch sân",
        MANAGER: "Lịch sân",
        STAFF: "Lịch sân & Nhận sân",
        CUSTOMER: "Đặt sân",
      },
      icon: CalendarCheck,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
    {
      id: "shop",
      label: {
        ADMIN: "Cửa hàng dụng cụ",
        MANAGER: "Cửa hàng dụng cụ",
        STAFF: "Bán hàng tại quầy",
        CUSTOMER: "Cửa hàng dụng cụ",
      },
      icon: ShoppingCart,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
    {
      id: "inventory",
      label: {
        ADMIN: "Kho & Biên lợi nhuận",
        MANAGER: "Kho dụng cụ",
        STAFF: "Kiểm tra tồn kho",
        CUSTOMER: "Kho hàng",
      },
      icon: ShoppingBag,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF"],
    },
    {
      id: "financials",
      label: {
        ADMIN: "Phân tích tài chính",
        MANAGER: "Tài chính",
        STAFF: "Tài chính",
        CUSTOMER: "Tài chính",
      },
      icon: ReceiptText,
      allowedRoles: ["ADMIN"],
    },
    {
      id: "copilot",
      label: {
        ADMIN: "Trợ lý AI",
        MANAGER: "Trợ lý AI",
        STAFF: "Trợ lý AI",
        CUSTOMER: "Trợ lý AI",
      },
      icon: Sparkles,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
  ];

  const ROLE_LABELS: Record<Role, string> = {
    ADMIN: "Chủ câu lạc bộ",
    MANAGER: "Quản lý vận hành",
    STAFF: "Nhân viên lễ tân",
    CUSTOMER: "Khách hàng",
  };

  const filteredItems = navItems.filter((item) =>
    item.allowedRoles.includes(activeRole)
  );

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-zinc-800 bg-zinc-950 transition-all duration-200 z-30 select-none",
        sidebarCollapsed ? "w-20" : "w-60"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center px-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-zinc-950 font-black">
            🎾
          </div>
          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold tracking-tight text-white text-base truncate">
                PicklePulse<span className="text-emerald-400">.ai</span>
              </span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                Quản lý sân & Dụng cụ
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const text = item.label[activeRole];

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={sidebarCollapsed ? text : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-emerald-400" : "text-zinc-400"
                )}
              />
              {!sidebarCollapsed && <span className="flex-1 text-left truncate">{text}</span>}
            </button>
          );
        })}
      </nav>

      {/* Role Footer & Collapse Toggle */}
      <div className="border-t border-zinc-800/80 p-3 space-y-2">
        {!sidebarCollapsed && (
          <div className="rounded-lg bg-zinc-900/70 px-3 py-2 border border-zinc-800 text-xs text-zinc-400">
            Vai trò: <strong className="text-white">{ROLE_LABELS[activeRole]}</strong>
          </div>
        )}

        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          className="flex w-full items-center justify-center gap-2 rounded-xl p-2 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Thu gọn</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
