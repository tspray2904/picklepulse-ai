"use client";

import React, { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Search,
  Filter,
} from "lucide-react";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKey?: keyof T;
  title?: string;
  exportFileName?: string;
  filterOptions?: {
    key: keyof T;
    label: string;
    options: string[];
    optionLabels?: Record<string, string>;
  };
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchPlaceholder = "Tìm kiếm bản ghi...",
  searchKey,
  title,
  exportFileName = "pickleball-data-export.csv",
  filterOptions,
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

  // Filter & Search Logic
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = searchKey
        ? String(item[searchKey] || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        : Object.values(item).some((val) =>
            String(val).toLowerCase().includes(searchTerm.toLowerCase())
          );

      const matchesFilter =
        !filterOptions ||
        selectedFilter === "ALL" ||
        String(item[filterOptions.key]) === selectedFilter;

      return matchesSearch && matchesFilter;
    });
  }, [data, searchTerm, searchKey, filterOptions, selectedFilter]);

  // Sort Logic
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortOrder === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [filteredData, sortKey, sortOrder]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortOrder === "asc") setSortOrder("desc");
      else {
        setSortKey(null);
        setSortOrder("asc");
      }
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    if (sortedData.length === 0) return;
    const headers = columns.map((col) => `"${col.header}"`).join(",");
    const rows = sortedData.map((row) =>
      columns
        .map((col) => {
          const val = row[col.key as keyof T];
          return `"${String(val ?? "").replace(/"/g, '""')}"`;
        })
        .join(",")
    );

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", exportFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleToggleSelectAll = () => {
    if (selectedRows.size === paginatedData.length) {
      setSelectedRows(new Set());
    } else {
      const newSelected = new Set<number>();
      paginatedData.forEach((_, index) => newSelected.add(index));
      setSelectedRows(newSelected);
    }
  };

  const handleToggleRow = (index: number) => {
    const updated = new Set(selectedRows);
    if (updated.has(index)) updated.delete(index);
    else updated.add(index);
    setSelectedRows(updated);
  };

  return (
    <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 shadow-xl backdrop-blur-sm">
      {/* Table Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {title && (
          <h3 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
            <span>{title}</span>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-semibold text-zinc-400">
              {filteredData.length} bản ghi
            </span>
          </h3>
        )}

        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          {/* Search Box */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={searchPlaceholder}
              className="h-8 w-52 rounded-xl border border-zinc-800 bg-zinc-900/80 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Filter Dropdown */}
          {filterOptions && (
            <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/80 px-2 py-1 text-xs text-zinc-300">
              <Filter className="h-3 w-3 text-zinc-500" />
              <select
                value={selectedFilter}
                onChange={(e) => {
                  setSelectedFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Tất cả {filterOptions.label.toLowerCase()}</option>
                {filterOptions.options.map((opt) => (
                  <option key={opt} value={opt} className="bg-zinc-900">
                    {filterOptions.optionLabels?.[opt] || opt}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex h-8 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-semibold text-zinc-300 hover:border-emerald-500/50 hover:text-emerald-400 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800/80">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-zinc-800 bg-zinc-900/90 text-zinc-400 font-semibold uppercase tracking-wider">
            <tr>
              <th className="w-10 px-3 py-3 text-center">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả hàng"
                  checked={
                    paginatedData.length > 0 &&
                    selectedRows.size === paginatedData.length
                  }
                  onChange={handleToggleSelectAll}
                  className="rounded border-zinc-700 bg-zinc-800 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </th>
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  onClick={() => col.sortable && handleSort(String(col.key))}
                  className={`px-4 py-3 ${
                    col.sortable ? "cursor-pointer select-none hover:text-zinc-200" : ""
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="text-zinc-500">
                        {sortKey === col.key ? (
                          sortOrder === "asc" ? (
                            <ArrowUp className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-emerald-400" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60 bg-zinc-950/40">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="py-8 text-center text-zinc-500 text-xs"
                >
                  Không có dữ liệu phù hợp.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => {
                const isSelected = selectedRows.has(idx);
                return (
                  <tr
                    key={idx}
                    className={`transition-colors hover:bg-zinc-900/50 ${
                      isSelected ? "bg-emerald-500/10" : ""
                    }`}
                  >
                    <td className="px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Chọn hàng ${idx + 1}`}
                        checked={isSelected}
                        onChange={() => handleToggleRow(idx)}
                        className="rounded border-zinc-700 bg-zinc-800 text-emerald-500 focus:ring-0 cursor-pointer"
                      />
                    </td>
                    {columns.map((col) => (
                      <td key={String(col.key)} className="px-4 py-3 text-zinc-300">
                        {col.render ? col.render(row) : String(row[col.key as keyof T] ?? "-")}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <span>Số dòng / trang:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs text-white focus:outline-none"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
          <span className="text-zinc-500">
            Hiển thị {sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} –{" "}
            {Math.min(currentPage * pageSize, sortedData.length)} /{" "}
            {sortedData.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span>
            Trang {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            aria-label="Trang trước"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-900 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            aria-label="Trang sau"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-zinc-900 transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
