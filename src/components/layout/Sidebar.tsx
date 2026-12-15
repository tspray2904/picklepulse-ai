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
        ADMIN: "Owner Overview",
        MANAGER: "Club Operations",
        STAFF: "Shift Overview",
        CUSTOMER: "Overview",
      },
      icon: LayoutDashboard,
      allowedRoles: ["ADMIN", "MANAGER"],
    },
    {
      id: "courts",
      label: {
        ADMIN: "Courts & Slots",
        MANAGER: "Courts & Slots",
        STAFF: "Court Check-in",
        CUSTOMER: "Book a Court",
      },
      icon: CalendarCheck,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
    {
      id: "shop",
      label: {
        ADMIN: "Pro Shop",
        MANAGER: "Pro Shop",
        STAFF: "Pro Shop POS",
        CUSTOMER: "Pro Shop",
      },
      icon: ShoppingCart,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
    {
      id: "inventory",
      label: {
        ADMIN: "Inventory & Margin",
        MANAGER: "Pro Shop Inventory",
        STAFF: "Stock Check",
        CUSTOMER: "Inventory",
      },
      icon: ShoppingBag,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF"],
    },
    {
      id: "financials",
      label: {
        ADMIN: "Financial Analytics",
        MANAGER: "Financials",
        STAFF: "Financials",
        CUSTOMER: "Financials",
      },
      icon: ReceiptText,
      allowedRoles: ["ADMIN"],
    },
    {
      id: "copilot",
      label: {
        ADMIN: "AI Copilot",
        MANAGER: "AI Copilot",
        STAFF: "AI Assistant",
        CUSTOMER: "AI Assistant",
      },
      icon: Sparkles,
      allowedRoles: ["ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
    },
  ];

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
                Court & Pro Shop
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
            Active Role: <strong className="text-white">{activeRole}</strong>
          </div>
        )}

        <button
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex w-full items-center justify-center gap-2 rounded-xl p-2 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
