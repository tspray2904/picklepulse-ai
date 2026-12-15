"use client";

import React, { useMemo, useState } from "react";
import useSWR from "swr";
import { useApp } from "@/context/AppContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { AICommandBar } from "@/components/ai/AICommandBar";
import { MetricCard } from "@/components/ui/MetricCard";
import { DataTable, Column } from "@/components/ui/DataTable";
import { CourtBookingModal, CourtBookingFormData } from "@/components/forms/CourtBookingModal";
import { ProductModal, ProductFormData } from "@/components/forms/ProductModal";
import { Modal } from "@/components/ui/Modal";
import { BusinessCharts } from "@/components/analytics/BusinessCharts";
import { InteractiveCourtMap } from "@/components/courts/InteractiveCourtMap";
import { ProShopStorefront } from "@/components/shop/ProShopStorefront";
import { Booking, Court, Product, AnalyticsSummary } from "@/types";
import { TableSummary } from "@/lib/ai/structuredOutput";
import { formatCurrency } from "@/lib/utils";
import {
  DollarSign,
  CalendarCheck,
  Users,
  PlusCircle,
  ShoppingBag,
  Sparkles,
  AlertTriangle,
  Clock,
  Trash2,
  RefreshCw,
  Zap,
  CheckCircle2,
  UserCheck,
  ShoppingCart,
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function DashboardPage() {
  const { activeTab, setActiveTab, activeRole, toggleAICopilot } = useApp();

  const [isBookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselectedSlot, setPreselectedSlot] = useState<{
    courtId: string;
    date: string;
    timeSlot: string;
  } | null>(null);
  const [isProductModalOpen, setProductModalOpen] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Track bookings created during this customer session so Customer role sees their own bookings
  const [customerBookingIds, setCustomerBookingIds] = useState<string[]>([]);

  // Table AI Summary Modal State (Admin / Manager only)
  const [activeTableSummary, setActiveTableSummary] = useState<TableSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);

  // Live API Data
  const { data: courtsRes } = useSWR<{ success: boolean; data: Court[] }>(
    "/api/courts",
    fetcher
  );
  const { data: bookingsRes, mutate: mutateBookings } = useSWR<{
    success: boolean;
    data: Booking[];
  }>("/api/bookings", fetcher);
  const { data: productsRes, mutate: mutateProducts } = useSWR<{
    success: boolean;
    data: Product[];
  }>("/api/products", fetcher);
  const { data: analyticsRes, mutate: mutateAnalytics } = useSWR<{
    success: boolean;
    data: AnalyticsSummary;
  }>("/api/analytics", fetcher);

  const courts = courtsRes?.data || [];
  const bookings = bookingsRes?.data || [];
  const products = productsRes?.data || [];
  const analytics = analyticsRes?.data;

  const myCustomerBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          customerBookingIds.includes(b.id) ||
          b.playerName.toLowerCase().includes("taylor")
      ),
    [bookings, customerBookingIds]
  );

  const handleSelectCourtSlotFromMap = (
    courtId: string,
    date: string,
    timeSlot: string
  ) => {
    setPreselectedSlot({ courtId, date, timeSlot });
    setBookingModalOpen(true);
  };

  const handleGenerateSummary = async (tableType: "BOOKINGS" | "PRODUCTS") => {
    setIsSummaryLoading(true);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tableType,
          rowCount: tableType === "BOOKINGS" ? bookings.length : products.length,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActiveTableSummary(data.data);
      }
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const handleCreateBooking = async (formData: CourtBookingFormData) => {
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const res = await response.json();
      if (!response.ok) {
        alert(res.error || "Failed to create booking");
        return;
      }

      if (res.data?.id) {
        setCustomerBookingIds((prev) => [res.data.id, ...prev]);
      }

      setFeedbackNotice(`Booking confirmed! Check-in code: ${res.data.checkinCode}`);
      setTimeout(() => setFeedbackNotice(null), 4000);
      mutateBookings();
      mutateAnalytics();
    } catch {
      alert("Network error creating booking");
    }
  };

  const handleCheckInBooking = async (id: string) => {
    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "CHECKED_IN" }),
    });
    if (response.ok) {
      setFeedbackNotice("Player checked in!");
      setTimeout(() => setFeedbackNotice(null), 3000);
      mutateBookings();
    }
  };

  const handleCreateProduct = async (formData: ProductFormData) => {
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const res = await response.json();
      if (!response.ok) {
        alert(res.error || "Failed to save product");
        return;
      }

      setFeedbackNotice(`Product "${res.data.name}" added to Pro Shop!`);
      setTimeout(() => setFeedbackNotice(null), 4000);
      mutateProducts();
    } catch {
      alert("Network error adding product");
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (activeRole === "STAFF" || activeRole === "CUSTOMER") {
      alert("Only Managers and Admins can cancel reservations.");
      return;
    }
    if (!confirm("Cancel this court booking?")) return;

    await fetch(`/api/bookings?id=${id}`, { method: "DELETE" });
    mutateBookings();
    mutateAnalytics();
  };

  const handleDeleteProduct = async (id: string) => {
    if (activeRole !== "ADMIN" && activeRole !== "MANAGER") {
      alert("Only Managers and Admins can remove items from inventory.");
      return;
    }
    if (!confirm("Remove this product from Pro Shop?")) return;

    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    mutateProducts();
  };

  // Bookings Columns tailored by Role
  const bookingColumns: Column<Booking>[] = useMemo(() => {
    const base: Column<Booking>[] = [
      {
        key: "checkinCode",
        header: "Code",
        sortable: true,
        render: (row) => (
          <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            {row.checkinCode}
          </span>
        ),
      },
      {
        key: "playerName",
        header: "Player",
        sortable: true,
        render: (row) => (
          <div>
            <span className="font-semibold text-white block">{row.playerName}</span>
            {activeRole !== "CUSTOMER" && (
              <span className="text-[10px] text-zinc-500">{row.playerEmail}</span>
            )}
          </div>
        ),
      },
      { key: "courtName", header: "Court", sortable: true },
      {
        key: "dateTime",
        header: "Schedule",
        sortable: true,
        render: (row) => (
          <div className="flex items-center gap-1.5 text-zinc-300">
            <Clock className="h-3.5 w-3.5 text-zinc-500" />
            <span>
              {row.date}, {row.timeSlot} ({row.durationHours}h)
            </span>
          </div>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        render: (row) => {
          const styles = {
            CHECKED_IN: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
            CONFIRMED: "bg-blue-500/20 text-blue-400 border-blue-500/30",
            PENDING: "bg-amber-500/20 text-amber-400 border-amber-500/30",
            CANCELLED: "bg-rose-500/20 text-rose-400 border-rose-500/30",
          };
          return (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${styles[row.status]}`}
            >
              {row.status}
            </span>
          );
        },
      },
      {
        key: "totalPrice",
        header: "Price",
        sortable: true,
        render: (row) => (
          <span className="font-bold text-zinc-100">{formatCurrency(row.totalPrice)}</span>
        ),
      },
    ];

    if (activeRole !== "CUSTOMER") {
      base.push({
        key: "actions",
        header: "Action",
        render: (row) => (
          <div className="flex items-center gap-1.5">
            {row.status !== "CHECKED_IN" && row.status !== "CANCELLED" && (
              <button
                onClick={() => handleCheckInBooking(row.id)}
                title="Check-in player"
                className="flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/20"
              >
                <UserCheck className="h-3 w-3" />
                <span>Check In</span>
              </button>
            )}
            {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
              <button
                onClick={() => handleDeleteBooking(row.id)}
                title="Cancel booking"
                className="rounded p-1 text-zinc-500 hover:text-rose-400 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ),
      });
    }

    return base;
  }, [activeRole]);

  // Inventory Columns tailored by Role:
  // - ADMIN sees Wholesale cost + Margin % + Delete
  // - MANAGER sees Retail price + Stock + Delete (no wholesale financials)
  // - STAFF sees SKU, Name, Category, Retail Price, In Stock (read-only stock check)
  const productColumns: Column<Product>[] = useMemo(() => {
    const cols: Column<Product>[] = [
      {
        key: "sku",
        header: "SKU",
        sortable: true,
        render: (row) => (
          <span className="font-mono text-[11px] text-zinc-400">{row.sku}</span>
        ),
      },
      {
        key: "name",
        header: "Item Name",
        sortable: true,
        render: (row) => (
          <div>
            <span className="font-semibold text-white block">{row.name}</span>
            <span className="text-[10px] text-zinc-500">{row.brand}</span>
          </div>
        ),
      },
      {
        key: "category",
        header: "Category",
        sortable: true,
        render: (row) => (
          <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
            {row.category}
          </span>
        ),
      },
      {
        key: "retailPrice",
        header: "Retail Price",
        sortable: true,
        render: (row) => (
          <span className="font-semibold text-white">{formatCurrency(row.retailPrice)}</span>
        ),
      },
    ];

    if (activeRole === "ADMIN") {
      cols.push(
        {
          key: "costPrice",
          header: "Wholesale Cost",
          sortable: true,
          render: (row) => (
            <span className="text-zinc-400">{formatCurrency(row.costPrice)}</span>
          ),
        },
        {
          key: "marginPct",
          header: "Margin",
          render: (row) => {
            const margin = Math.round(
              ((row.retailPrice - row.costPrice) / row.retailPrice) * 100
            );
            return (
              <span className="font-mono text-xs font-bold text-emerald-400">
                {margin}%
              </span>
            );
          },
        }
      );
    }

    cols.push({
      key: "stockQuantity",
      header: "In Stock",
      sortable: true,
      render: (row) => {
        const isLow = row.stockQuantity <= row.lowStockThreshold;
        return (
          <div className="flex items-center gap-1.5">
            <span className={`font-bold ${isLow ? "text-amber-400" : "text-emerald-400"}`}>
              {row.stockQuantity} units
            </span>
            {isLow && (
              <span className="flex items-center gap-0.5 rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-300 border border-amber-500/30">
                <AlertTriangle className="h-2.5 w-2.5" />
                Low
              </span>
            )}
          </div>
        );
      },
    });

    if (activeRole === "ADMIN" || activeRole === "MANAGER") {
      cols.push({
        key: "actions",
        header: "Action",
        render: (row) => (
          <button
            onClick={() => handleDeleteProduct(row.id)}
            title="Delete product"
            className="rounded p-1 text-zinc-500 hover:text-rose-400 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ),
      });
    }

    return cols;
  }, [activeRole]);

  const lowStockCount = products.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  ).length;
  const pendingCheckInCount = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  ).length;

  const roleHeaderInfo = {
    ADMIN: {
      title: "Owner Dashboard",
      subtitle: "Full visibility into revenue, court utilization, inventory margins, and AI insights.",
    },
    MANAGER: {
      title: "Club Operations Dashboard",
      subtitle: "Manage daily court schedules, staff check-ins, and Pro Shop inventory.",
    },
    STAFF: {
      title: "Front Desk & Shift Check-in",
      subtitle: "Check players onto courts, process Pro Shop sales, and monitor stock levels.",
    },
    CUSTOMER: {
      title: "Welcome to PicklePulse Club",
      subtitle: "Pick an open court time slot to reserve or browse paddles & gear in the Pro Shop.",
    },
  }[activeRole];

  return (
    <div className="flex h-screen w-full bg-zinc-950 overflow-hidden">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {feedbackNotice && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-300">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                <span>{feedbackNotice}</span>
              </div>
            </div>
          )}

          {/* Clean Role-Specific Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {roleHeaderInfo.title}
              </h1>
              <p className="text-xs text-zinc-400 mt-1">{roleHeaderInfo.subtitle}</p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setBookingModalOpen(true)}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{activeRole === "CUSTOMER" ? "Book a Court" : "New Booking"}</span>
              </button>

              {activeRole === "CUSTOMER" && (
                <button
                  onClick={() => setActiveTab("shop")}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors"
                >
                  <ShoppingCart className="h-4 w-4 text-emerald-400" />
                  <span>Shop Gear</span>
                </button>
              )}

              {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
                <button
                  onClick={() => setProductModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 text-emerald-400" />
                  <span>Add Product</span>
                </button>
              )}
            </div>
          </div>

          {/* KPI Cards — Strictly tailored per Role (CUSTOMER sees NONE, STAFF sees NO revenue) */}
          {activeRole === "ADMIN" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Today's Gross Revenue"
                value={formatCurrency(analytics?.kpis.totalRevenueToday || 3420.0)}
                change={analytics?.kpis.revenueChangePct || 14.8}
                changePeriod="vs yesterday"
                icon={DollarSign}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                badge="Admin Only"
              />
              <MetricCard
                title="Court Occupancy"
                value={`${analytics?.kpis.averageOccupancyPct || 86.5}%`}
                change={analytics?.kpis.occupancyChangePct || 6.2}
                changePeriod="peak hours"
                icon={CalendarCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                badge="6 / 6 Active"
              />
              <MetricCard
                title="Active Players Today"
                value={analytics?.kpis.activePlayersCount || 148}
                change={analytics?.kpis.activePlayersChangePct || 11.0}
                changePeriod="vs last week"
                icon={Users}
                iconColor="text-purple-400 bg-purple-500/10 border-purple-500/20"
              />
              <MetricCard
                title="Low Stock Alerts"
                value={lowStockCount}
                change={-10}
                changePeriod="need restock"
                icon={AlertTriangle}
                iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
              />
            </div>
          )}

          {activeRole === "MANAGER" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                title="Court Occupancy"
                value={`${analytics?.kpis.averageOccupancyPct || 86.5}%`}
                change={analytics?.kpis.occupancyChangePct || 6.2}
                changePeriod="peak hours"
                icon={CalendarCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                badge="6 Courts"
              />
              <MetricCard
                title="Awaiting Check-in"
                value={pendingCheckInCount}
                change={4.0}
                changePeriod="today"
                icon={UserCheck}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
              />
              <MetricCard
                title="Low Stock Alerts"
                value={lowStockCount}
                change={0}
                changePeriod="pro shop"
                icon={AlertTriangle}
                iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
              />
            </div>
          )}

          {activeRole === "STAFF" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                title="Active Courts"
                value={`${courts.length} Courts`}
                change={0}
                changePeriod="all operational"
                icon={CalendarCheck}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
              />
              <MetricCard
                title="Players Waiting Check-in"
                value={pendingCheckInCount}
                change={0}
                changePeriod="front desk queue"
                icon={UserCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
              />
              <MetricCard
                title="Low Stock Items"
                value={lowStockCount}
                change={0}
                changePeriod="notify manager"
                icon={AlertTriangle}
                iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
              />
            </div>
          )}

          {/* AI Copilot Tab */}
          {activeTab === "copilot" && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-emerald-400" />
                    <span>
                      {activeRole === "CUSTOMER"
                        ? "Pickleball Club AI Assistant"
                        : "Club Operations AI Copilot"}
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {activeRole === "CUSTOMER"
                      ? "Ask about open courts, outdoor rainout credit rules, or paddle recommendations."
                      : "Query live bookings, check low-stock gear, ask club policies, or draft actions with confirmation."}
                  </p>
                </div>
                <button
                  onClick={toggleAICopilot}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Open AI Chat (⌘J)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-emerald-400">Club Rules & Rainout</div>
                  <p className="text-xs text-zinc-300">
                    “What is the outdoor court rainout refund policy?”
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-cyan-400">Gear & Rentals</div>
                  <p className="text-xs text-zinc-300">
                    “How does the $10 demo paddle rental credit work?”
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-amber-400">
                    {activeRole === "CUSTOMER" ? "Court Info" : "Stock & Bookings"}
                  </div>
                  <p className="text-xs text-zinc-300">
                    {activeRole === "CUSTOMER"
                      ? "“Which indoor courts have CushionX surfaces?”"
                      : "“Which pro shop items are low in stock right now?”"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Financial Charts — ADMIN only for financials tab; ADMIN/MANAGER for dashboard */}
          {analytics &&
            ((activeRole === "ADMIN" &&
              (activeTab === "dashboard" || activeTab === "financials")) ||
              (activeRole === "MANAGER" && activeTab === "dashboard")) && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                    {activeRole === "ADMIN"
                      ? "Revenue & Club Analytics"
                      : "Court Utilization Trends"}
                  </h2>
                  <button
                    onClick={() => mutateAnalytics()}
                    className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-emerald-400 transition-colors"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Refresh</span>
                  </button>
                </div>

                <BusinessCharts
                  revenueHistory={analytics.revenueHistory}
                  courtOccupancy={analytics.courtOccupancy}
                  categorySales={analytics.categorySales}
                  showRevenueChart={activeRole === "ADMIN"}
                />
              </div>
            )}

          {/* Customer & Staff Pro Shop Storefront */}
          {activeTab === "shop" && (
            <ProShopStorefront
              products={products}
              viewerRole={activeRole}
              onOrderCompleted={() => {
                mutateProducts();
                mutateAnalytics();
                setFeedbackNotice("Order paid! Pro Shop stock updated.");
                setTimeout(() => setFeedbackNotice(null), 4000);
              }}
            />
          )}

          {/* Courts & Bookings Section */}
          {(activeTab === "courts" ||
            (activeTab === "dashboard" &&
              (activeRole === "ADMIN" || activeRole === "MANAGER"))) && (
            <div className="space-y-4">
              {activeTab === "courts" && courts.length > 0 && (
                <InteractiveCourtMap
                  courts={courts}
                  bookings={bookings}
                  viewerRole={activeRole}
                  onSelectSlotToBook={handleSelectCourtSlotFromMap}
                />
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  {activeRole === "CUSTOMER"
                    ? "My Court Bookings"
                    : "Court Reservations & Check-in"}
                </span>

                {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
                  <button
                    onClick={() => handleGenerateSummary("BOOKINGS")}
                    disabled={isSummaryLoading}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                  >
                    {isSummaryLoading ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                    <span>AI Booking Summary</span>
                  </button>
                )}
              </div>

              <DataTable<Booking>
                title={
                  activeRole === "CUSTOMER"
                    ? "Your Reserved Courts"
                    : "Court Bookings"
                }
                data={activeRole === "CUSTOMER" ? myCustomerBookings : bookings}
                columns={bookingColumns}
                searchPlaceholder={
                  activeRole === "CUSTOMER"
                    ? "Search your check-in code or court..."
                    : "Search player, court, or code..."
                }
                searchKey="courtName"
                exportFileName="pickleball-bookings.csv"
                filterOptions={{
                  key: "status",
                  label: "Status",
                  options: ["CONFIRMED", "CHECKED_IN", "PENDING", "CANCELLED"],
                }}
              />
            </div>
          )}

          {/* Pro Shop Inventory Table (ADMIN, MANAGER, STAFF only — never CUSTOMER) */}
          {(activeTab === "inventory" ||
            (activeTab === "dashboard" &&
              (activeRole === "ADMIN" || activeRole === "MANAGER"))) &&
            activeRole !== "CUSTOMER" && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    {activeRole === "ADMIN"
                      ? "Inventory & Wholesale Margin"
                      : activeRole === "MANAGER"
                      ? "Pro Shop Inventory"
                      : "Counter Stock Check (Read-Only)"}
                  </span>

                  {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
                    <button
                      onClick={() => handleGenerateSummary("PRODUCTS")}
                      disabled={isSummaryLoading}
                      className="flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-400 hover:bg-cyan-500/20 transition-colors"
                    >
                      {isSummaryLoading ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Zap className="h-3.5 w-3.5" />
                      )}
                      <span>AI Stock Summary</span>
                    </button>
                  )}
                </div>

                <DataTable<Product>
                  title="Pro Shop Inventory"
                  data={products}
                  columns={productColumns}
                  searchPlaceholder="Search paddles, balls, or SKU..."
                  searchKey="name"
                  exportFileName="pro-shop-inventory.csv"
                  filterOptions={{
                    key: "category",
                    label: "Category",
                    options: ["PADDLE", "BALLS", "APPAREL", "ACCESSORY"],
                  }}
                />
              </div>
            )}
        </main>
      </div>

      <CommandPalette />
      <AICommandBar />

      <CourtBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => {
          setBookingModalOpen(false);
          setPreselectedSlot(null);
        }}
        onSuccess={handleCreateBooking}
        courts={courts}
        initialCourtId={preselectedSlot?.courtId}
        initialDate={preselectedSlot?.date}
        initialTimeSlot={preselectedSlot?.timeSlot}
      />

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => setProductModalOpen(false)}
        onSuccess={handleCreateProduct}
      />

      {activeTableSummary && (
        <Modal
          isOpen={!!activeTableSummary}
          onClose={() => setActiveTableSummary(null)}
          title={activeTableSummary.title}
          description="AI summary generated from current database state."
        >
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {activeTableSummary.keyMetrics.map((km, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-2.5 text-center"
                >
                  <span className="text-[10px] text-zinc-400 block truncate">
                    {km.label}
                  </span>
                  <span
                    className={`text-sm font-black ${
                      km.status === "positive"
                        ? "text-emerald-400"
                        : km.status === "warning"
                        ? "text-amber-400"
                        : "text-zinc-200"
                    }`}
                  >
                    {km.value}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Key Takeaways</span>
              </h4>
              <ul className="space-y-1 text-xs text-zinc-300">
                {activeTableSummary.keyTakeaways.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {activeTableSummary.anomaliesDetected.length > 0 && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Flags</span>
                </h4>
                <ul className="space-y-1 text-xs text-amber-200/90">
                  {activeTableSummary.anomaliesDetected.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-cyan-400" />
                <span>Next Steps</span>
              </h4>
              <ul className="space-y-1 text-xs text-zinc-300">
                {activeTableSummary.recommendedActions.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-cyan-400">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-2 border-t border-zinc-800">
              <button
                onClick={() => setActiveTableSummary(null)}
                className="rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
