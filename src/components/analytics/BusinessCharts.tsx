"use client";

import React from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { RevenueDataPoint, CourtOccupancyDataPoint, CategorySalesDataPoint } from "@/types";
import { formatCurrency, formatCompactVND } from "@/lib/utils";

interface BusinessChartsProps {
  revenueHistory: RevenueDataPoint[];
  courtOccupancy: CourtOccupancyDataPoint[];
  categorySales: CategorySalesDataPoint[];
  showRevenueChart?: boolean;
}

const DONUT_COLORS = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ec4899"];

export function BusinessCharts({
  revenueHistory,
  courtOccupancy,
  categorySales,
  showRevenueChart = true,
}: BusinessChartsProps) {
  return (
    <div className="space-y-6">
      {/* 1. Revenue Time-Series Chart (Admin Financial Only) */}
      {showRevenueChart && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5 shadow-xl backdrop-blur-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              <span>Xu hướng doanh thu: Đặt sân & Cửa hàng Pro Shop</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                7 ngày gần nhất
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              So sánh doanh thu hằng ngày giữa đặt sân theo giờ và bán lẻ dụng cụ tại Pro Shop.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span>Đặt sân</span>
            </div>
            <div className="flex items-center gap-1.5 text-cyan-400">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
              <span>Cửa hàng Pro Shop</span>
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="courtGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="shopGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val) => formatCompactVND(Number(val))}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#09090b",
                  borderColor: "#27272a",
                  borderRadius: "12px",
                  fontSize: "12px",
                  color: "#fff",
                }}
                formatter={(val) => [formatCurrency(Number(val) || 0)]}
              />
              <Area
                type="monotone"
                dataKey="courtRevenue"
                name="Đặt sân"
                stroke="#10b981"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#courtGrad)"
              />
              <Area
                type="monotone"
                dataKey="shopRevenue"
                name="Cửa hàng Pro Shop"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#shopGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        </div>
      )}

      {/* 2. Grid with Court Occupancy Bar & Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Court Occupancy Bar Chart */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5 shadow-xl backdrop-blur-sm">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white tracking-tight">
              Tỷ lệ lấp đầy từng sân (%)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Mục tiêu vận hành: đạt trên 80% công suất trong các khung giờ cao điểm.
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courtOccupancy} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis
                  dataKey="courtName"
                  stroke="#71717a"
                  fontSize={10}
                  tickLine={false}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09090b",
                    borderColor: "#27272a",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                  formatter={(val: any, name: any, item: any) => [
                    `${val}% (${item.payload.bookedHours}/${item.payload.totalHours} giờ)`,
                    "Công suất",
                  ]}
                />
                <Bar dataKey="occupancyRate" radius={[6, 6, 0, 0]}>
                  {courtOccupancy.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.occupancyRate >= 80 ? "#10b981" : "#f59e0b"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pro Shop Category Donut Chart */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5 shadow-xl backdrop-blur-sm">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white tracking-tight">
              Cơ cấu doanh số Pro Shop
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Phân bổ tổng doanh thu bán hàng theo từng nhóm sản phẩm trong tháng.
            </p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySales}
                  dataKey="salesAmount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {categorySales.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09090b",
                    borderColor: "#27272a",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                  formatter={(val) => [formatCurrency(Number(val) || 0), "Doanh số"]}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  wrapperStyle={{ fontSize: "11px", color: "#a1a1aa" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
