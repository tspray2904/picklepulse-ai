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
import { isPeakSlot } from "@/lib/courtSchedule";
import {
  Wallet,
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

const STATUS_VIET: Record<string, string> = {
  CONFIRMED: "Đã xác nhận",
  CHECKED_IN: "Đã vào sân",
  PENDING: "Chờ xác nhận",
  CANCELLED: "Đã hủy",
};

const CATEGORY_VIET: Record<string, string> = {
  PADDLE: "Vợt Pickleball",
  BALLS: "Bóng thi đấu",
  APPAREL: "Trang phục",
  FOOTWEAR: "Giày chuyên dụng",
  ACCESSORY: "Phụ kiện & Quấn cán",
  BEVERAGE_SNACK: "Đồ uống & Ăn nhẹ",
};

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
          b.playerName.toLowerCase().includes("thảo vy") ||
          b.playerName.toLowerCase().includes("lan anh")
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
        alert(res.error || "Không thể tạo lịch đặt sân");
        return;
      }

      const createdList: Booking[] = Array.isArray(res.createdBookings)
        ? res.createdBookings
        : res.data
        ? [res.data]
        : [];
      if (createdList.length > 0) {
        setCustomerBookingIds((prev) => [...createdList.map((b) => b.id), ...prev]);
      }

      const noticeMsg =
        (res.count || createdList.length) > 1
          ? `Đặt lịch cố định ${res.count || createdList.length} tuần thành công! Mã đầu: ${res.data.checkinCode}`
          : `Đặt sân thành công! Mã nhận sân: ${res.data.checkinCode}`;
      setFeedbackNotice(noticeMsg);
      setTimeout(() => setFeedbackNotice(null), 4000);
      mutateBookings();
      mutateAnalytics();
    } catch {
      alert("Lỗi kết nối mạng khi đặt sân");
    }
  };

  const handleCheckInBooking = async (id: string) => {
    const response = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "CHECKED_IN" }),
    });
    if (response.ok) {
      setFeedbackNotice("Đã xác nhận người chơi vào sân!");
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
        alert(res.error || "Không thể lưu sản phẩm");
        return;
      }

      setFeedbackNotice(`Đã thêm sản phẩm "${res.data.name}" vào cửa hàng!`);
      setTimeout(() => setFeedbackNotice(null), 4000);
      mutateProducts();
    } catch {
      alert("Lỗi kết nối mạng khi thêm sản phẩm");
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (activeRole === "STAFF" || activeRole === "CUSTOMER") {
      alert("Chỉ Quản lý và Chủ CLB mới có quyền hủy lịch đặt sân.");
      return;
    }
    if (!confirm("Bạn có chắc muốn hủy lịch đặt sân này không?")) return;

    await fetch(`/api/bookings?id=${id}`, { method: "DELETE" });
    mutateBookings();
    mutateAnalytics();
  };

  const handleDeleteProduct = async (id: string) => {
    if (activeRole !== "ADMIN" && activeRole !== "MANAGER") {
      alert("Chỉ Quản lý và Chủ CLB mới có quyền xóa sản phẩm khỏi kho.");
      return;
    }
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này khỏi cửa hàng không?")) return;

    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    mutateProducts();
  };

  // Bookings Columns tailored by Role
  const bookingColumns: Column<Booking>[] = useMemo(() => {
    const base: Column<Booking>[] = [
      {
        key: "checkinCode",
        header: "Mã đặt",
        sortable: true,
        render: (row) => (
          <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            {row.checkinCode}
          </span>
        ),
      },
      {
        key: "playerName",
        header: "Người chơi",
        sortable: true,
        render: (row) => (
          <div>
            <span className="font-semibold text-white block">{row.playerName}</span>
            {activeRole !== "CUSTOMER" && (
              <span className="text-[10px] text-zinc-400 block">{row.playerPhone}</span>
            )}
            {row.recurringLabel && (
              <span className="text-[10px] text-emerald-400 block">{row.recurringLabel}</span>
            )}
          </div>
        ),
      },
      { key: "courtName", header: "Sân", sortable: true },
      {
        key: "dateTime",
        header: "Khung giờ",
        sortable: true,
        render: (row) => (
          <div className="flex flex-col gap-0.5 text-zinc-300">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>
                {row.date}, {row.timeSlot} ({row.durationHours} giờ)
              </span>
            </div>
            {isPeakSlot(row.timeSlot) && (
              <span className="text-[10px] font-medium text-amber-400 pl-5">
                Giờ vàng (+30%)
              </span>
            )}
          </div>
        ),
      },
      {
        key: "status",
        header: "Trạng thái",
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
              {STATUS_VIET[row.status] || row.status}
            </span>
          );
        },
      },
      {
        key: "totalPrice",
        header: "Tổng tiền",
        sortable: true,
        render: (row) => (
          <div>
            <span className="font-bold text-zinc-100 block">{formatCurrency(row.totalPrice)}</span>
            {row.paymentMethod && (
              <span className="text-[10px] text-zinc-500">
                {row.paymentMethod === "VIETQR" ? "VietQR" : "Tiền mặt"}
              </span>
            )}
          </div>
        ),
      },
    ];

    if (activeRole !== "CUSTOMER") {
      base.push({
        key: "actions",
        header: "Thao tác",
        render: (row) => (
          <div className="flex items-center gap-1.5">
            {row.status !== "CHECKED_IN" && row.status !== "CANCELLED" && (
              <button
                onClick={() => handleCheckInBooking(row.id)}
                title="Xác nhận khách vào sân"
                className="flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/20"
              >
                <UserCheck className="h-3 w-3" />
                <span>Vào sân</span>
              </button>
            )}
            {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
              <button
                onClick={() => handleDeleteBooking(row.id)}
                title="Hủy lịch đặt sân"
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
        header: "Mã SKU",
        sortable: true,
        render: (row) => (
          <span className="font-mono text-[11px] text-zinc-400">{row.sku}</span>
        ),
      },
      {
        key: "name",
        header: "Tên sản phẩm",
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
        header: "Danh mục",
        sortable: true,
        render: (row) => (
          <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
            {CATEGORY_VIET[row.category] || row.category}
          </span>
        ),
      },
      {
        key: "retailPrice",
        header: "Giá bán lẻ",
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
          header: "Giá vốn nhập",
          sortable: true,
          render: (row) => (
            <span className="text-zinc-400">{formatCurrency(row.costPrice)}</span>
          ),
        },
        {
          key: "marginPct",
          header: "Biên lợi nhuận",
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
      header: "Tồn kho",
      sortable: true,
      render: (row) => {
        const isLow = row.stockQuantity <= row.lowStockThreshold;
        return (
          <div className="flex items-center gap-1.5">
            <span className={`font-bold ${isLow ? "text-amber-400" : "text-emerald-400"}`}>
              {row.stockQuantity} SP
            </span>
            {isLow && (
              <span className="flex items-center gap-0.5 rounded bg-amber-500/20 px-1 py-0.2 text-[9px] font-bold text-amber-300 border border-amber-500/30">
                <AlertTriangle className="h-2.5 w-2.5" />
                Sắp hết
              </span>
            )}
          </div>
        );
      },
    });

    if (activeRole === "ADMIN" || activeRole === "MANAGER") {
      cols.push({
        key: "actions",
        header: "Thao tác",
        render: (row) => (
          <button
            onClick={() => handleDeleteProduct(row.id)}
            title="Xóa sản phẩm"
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
      title: "Bảng điều khiển Chủ câu lạc bộ",
      subtitle: "Toàn quyền theo dõi doanh thu, tỷ lệ lấp đầy sân, biên lợi nhuận kho và phân tích AI.",
    },
    MANAGER: {
      title: "Bảng điều hành Vận hành CLB",
      subtitle: "Quản lý lịch đặt sân hằng ngày, điều phối nhận sân và tồn kho cửa hàng.",
    },
    STAFF: {
      title: "Quầy Lễ tân & Trực ca vận hành",
      subtitle: "Xác nhận khách vào sân, bán hàng tại quầy và theo dõi tồn kho.",
    },
    CUSTOMER: {
      title: "Chào mừng đến với CLB PicklePulse",
      subtitle: "Chọn khung giờ trống để đặt sân ngay hoặc mua sắm vợt & phụ kiện tại cửa hàng.",
    },
  }[activeRole];

  return (
    <div className="flex h-screen w-full bg-zinc-950 overflow-hidden">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-y-auto p-6 pb-24 space-y-6">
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
                <span>{activeRole === "CUSTOMER" ? "Đặt sân ngay" : "Tạo lịch đặt mới"}</span>
              </button>

              {activeRole === "CUSTOMER" && (
                <button
                  onClick={() => setActiveTab("shop")}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors"
                >
                  <ShoppingCart className="h-4 w-4 text-emerald-400" />
                  <span>Mua dụng cụ</span>
                </button>
              )}

              {(activeRole === "ADMIN" || activeRole === "MANAGER") && (
                <button
                  onClick={() => setProductModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-zinc-700 hover:text-white transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 text-emerald-400" />
                  <span>Thêm sản phẩm</span>
                </button>
              )}
            </div>
          </div>

          {/* KPI Cards — Strictly tailored per Role (CUSTOMER sees NONE, STAFF sees NO revenue) */}
          {activeRole === "ADMIN" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Doanh thu hôm nay"
                value={formatCurrency(analytics?.kpis.totalRevenueToday || 85500000)}
                change={analytics?.kpis.revenueChangePct || 14.8}
                changePeriod="so với hôm qua"
                icon={Wallet}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                badge="Chỉ Chủ CLB"
              />
              <MetricCard
                title="Tỷ lệ lấp đầy sân"
                value={`${analytics?.kpis.averageOccupancyPct || 86.5}%`}
                change={analytics?.kpis.occupancyChangePct || 6.2}
                changePeriod="giờ cao điểm"
                icon={CalendarCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                badge="6 / 6 Hoạt động"
              />
              <MetricCard
                title="Lượt người chơi hôm nay"
                value={analytics?.kpis.activePlayersCount || 148}
                change={analytics?.kpis.activePlayersChangePct || 11.0}
                changePeriod="so với tuần trước"
                icon={Users}
                iconColor="text-purple-400 bg-purple-500/10 border-purple-500/20"
              />
              <MetricCard
                title="Cảnh báo sắp hết hàng"
                value={lowStockCount}
                change={-10}
                changePeriod="cần nhập bổ sung"
                icon={AlertTriangle}
                iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
              />
            </div>
          )}

          {activeRole === "MANAGER" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                title="Tỷ lệ lấp đầy sân"
                value={`${analytics?.kpis.averageOccupancyPct || 86.5}%`}
                change={analytics?.kpis.occupancyChangePct || 6.2}
                changePeriod="giờ cao điểm"
                icon={CalendarCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                badge="6 sân"
              />
              <MetricCard
                title="Khách chờ vào sân"
                value={pendingCheckInCount}
                change={4.0}
                changePeriod="hôm nay"
                icon={UserCheck}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
              />
              <MetricCard
                title="Cảnh báo sắp hết hàng"
                value={lowStockCount}
                change={0}
                changePeriod="kho Pro Shop"
                icon={AlertTriangle}
                iconColor="text-amber-400 bg-amber-500/10 border-amber-500/20"
              />
            </div>
          )}

          {activeRole === "STAFF" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                title="Số sân hoạt động"
                value={`${courts.length} sân`}
                change={0}
                changePeriod="đều sẵn sàng"
                icon={CalendarCheck}
                iconColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
              />
              <MetricCard
                title="Khách chờ nhận sân"
                value={pendingCheckInCount}
                change={0}
                changePeriod="tại quầy lễ tân"
                icon={UserCheck}
                iconColor="text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
              />
              <MetricCard
                title="Sản phẩm sắp hết"
                value={lowStockCount}
                change={0}
                changePeriod="báo cho quản lý"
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
                        ? "Trợ lý AI Hỗ trợ Khách hàng"
                        : "Trợ lý AI Điều hành CLB"}
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    {activeRole === "CUSTOMER"
                      ? "Hỏi đáp về lịch sân trống, quy định hoàn tiền khi trời mưa hoặc tư vấn chọn vợt."
                      : "Truy vấn lịch đặt sân, kiểm tra hàng sắp hết, tra cứu quy định CLB hoặc lập lệnh có xác nhận."}
                  </p>
                </div>
                <button
                  onClick={toggleAICopilot}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Mở khung chat AI (⌘J)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-emerald-400">Nội quy & Thời tiết</div>
                  <p className="text-xs text-zinc-300">
                    “Chính sách hoàn tiền khi trời mưa ở sân ngoài trời như thế nào?”
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-cyan-400">Dụng cụ & Thuê vợt</div>
                  <p className="text-xs text-zinc-300">
                    “Phí 40.000đ thuê vợt dùng thử được khấu trừ khi mua vợt mới ra sao?”
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-1">
                  <div className="text-xs font-bold text-amber-400">
                    {activeRole === "CUSTOMER" ? "Thông tin sân" : "Kho hàng & Lịch đặt"}
                  </div>
                  <p className="text-xs text-zinc-300">
                    {activeRole === "CUSTOMER"
                      ? "“Những sân trong nhà nào có mặt sân CushionX giảm chấn?”"
                      : "“Hiện tại những mặt hàng Pro Shop nào đang sắp hết tồn kho?”"}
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
                      ? "Phân tích Doanh thu & Hiệu suất CLB"
                      : "Xu hướng Công suất sử dụng sân"}
                  </h2>
                  <button
                    onClick={() => mutateAnalytics()}
                    className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-emerald-400 transition-colors"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Làm mới</span>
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
                setFeedbackNotice("Thanh toán đơn hàng thành công! Đã cập nhật tồn kho cửa hàng.");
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
                    ? "Lịch đặt sân của tôi"
                    : "Danh sách Đặt sân & Nhận sân"}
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
                    <span>Tóm tắt Lịch sân (AI)</span>
                  </button>
                )}
              </div>

              <DataTable<Booking>
                title={
                  activeRole === "CUSTOMER"
                    ? "Các lượt đặt sân của bạn"
                    : "Danh sách lượt đặt sân"
                }
                data={activeRole === "CUSTOMER" ? myCustomerBookings : bookings}
                columns={bookingColumns}
                searchPlaceholder={
                  activeRole === "CUSTOMER"
                    ? "Tìm mã nhận sân hoặc tên sân..."
                    : "Tìm người chơi, sân hoặc mã..."
                }
                searchKey="courtName"
                exportFileName="lich-dat-san-pickleball.csv"
                filterOptions={{
                  key: "status",
                  label: "Trạng thái",
                  options: ["CONFIRMED", "CHECKED_IN", "PENDING", "CANCELLED"],
                  optionLabels: STATUS_VIET,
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
                      ? "Kho hàng & Biên lợi nhuận nhập"
                      : activeRole === "MANAGER"
                      ? "Kho hàng Dụng cụ"
                      : "Kiểm tra tồn kho tại quầy (Chỉ xem)"}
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
                      <span>Tóm tắt Kho hàng (AI)</span>
                    </button>
                  )}
                </div>

                <DataTable<Product>
                  title="Danh mục Kho Dụng cụ"
                  data={products}
                  columns={productColumns}
                  searchPlaceholder="Tìm vợt, bóng hoặc mã SKU..."
                  searchKey="name"
                  exportFileName="ton-kho-pro-shop.csv"
                  filterOptions={{
                    key: "category",
                    label: "Danh mục",
                    options: ["PADDLE", "BALLS", "APPAREL", "ACCESSORY", "BEVERAGE_SNACK"],
                    optionLabels: CATEGORY_VIET,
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
          description="Báo cáo phân tích tự động từ trạng thái dữ liệu hiện tại."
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
                <span>Điểm nổi bật</span>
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
                  <span>Cảnh báo cần lưu ý</span>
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
                <span>Đề xuất hành động tiếp theo</span>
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
                Đóng
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
