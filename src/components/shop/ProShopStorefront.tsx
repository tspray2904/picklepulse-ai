"use client";

import React, { useMemo, useState } from "react";
import useSWR from "swr";
import { Product, ShopOrder, PaymentMethod } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { VietQRBox } from "@/components/ui/VietQRBox";
import {
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Search,
  Receipt,
  Package,
  QrCode,
  Banknote,
} from "lucide-react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface ProShopStorefrontProps {
  products: Product[];
  viewerRole?: string;
  onOrderCompleted: () => void;
}

const CATEGORY_VIET: Record<string, string> = {
  ALL: "Tất cả sản phẩm",
  PADDLE: "Vợt Pickleball",
  BALLS: "Bóng thi đấu",
  APPAREL: "Trang phục",
  FOOTWEAR: "Giày chuyên dụng",
  ACCESSORY: "Phụ kiện & Quấn cán",
  BEVERAGE_SNACK: "Đồ uống & Ăn nhẹ",
};

export function ProShopStorefront({
  products,
  viewerRole = "CUSTOMER",
  onOrderCompleted,
}: ProShopStorefrontProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState(
    viewerRole === "CUSTOMER" ? "Nguyễn Thảo Vy" : "Khách vãng lai"
  );
  const [customerPhone, setCustomerPhone] = useState("0905123456");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("VIETQR");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [recentReceipt, setRecentReceipt] = useState<ShopOrder | null>(null);

  const { data: ordersRes, mutate: mutateOrders } = useSWR<{
    success: boolean;
    data: ShopOrder[];
  }>("/api/orders", fetcher);

  const orders = ordersRes?.data || [];

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["ALL", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = categoryFilter === "ALL" || p.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, categoryFilter, searchQuery]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([productId, quantity]) => {
        const product = products.find((p) => p.id === productId);
        if (!product || quantity <= 0) return null;
        return { product, quantity };
      })
      .filter((x): x is { product: Product; quantity: number } => x !== null);
  }, [cart, products]);

  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.product.retailPrice * item.quantity,
        0
      ),
    [cartItems]
  );

  const addToCart = (product: Product) => {
    setCheckoutError(null);
    setRecentReceipt(null);
    setCart((prev) => {
      const currentQty = prev[product.id] || 0;
      if (currentQty >= product.stockQuantity) return prev;
      return { ...prev, [product.id]: currentQty + 1 };
    });
  };

  const updateCartQty = (productId: string, delta: number, maxStock: number) => {
    setCart((prev) => {
      const next = (prev[productId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: Math.min(next, maxStock) };
    });
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          paymentMethod,
          items: cartItems.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCheckoutError(
          typeof json.error === "string"
            ? json.error
            : "Vui lòng kiểm tra lại họ tên, số điện thoại (10 số) và số lượng."
        );
        return;
      }

      setRecentReceipt(json.data);
      setCart({});
      mutateOrders();
      onOrderCompleted();
    } catch {
      setCheckoutError("Lỗi kết nối mạng khi hoàn tất thanh toán.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Product Catalog Storefront */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-emerald-400" />
                  <span>Cửa hàng Dụng cụ & Đồ uống</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Chọn mua vợt, bóng thi đấu, phụ kiện và nước giải khát tại sân. Tồn kho tự động cập nhật sau khi thanh toán.
                </p>
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm sản phẩm hoặc thương hiệu..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 pl-8 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    categoryFilter === cat
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {CATEGORY_VIET[cat] || cat}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredProducts.map((product) => {
                const inCartQty = cart[product.id] || 0;
                const remainingToAdd = product.stockQuantity - inCartQty;
                const isOutOfStock = product.stockQuantity <= 0;

                return (
                  <div
                    key={product.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 flex flex-col justify-between space-y-3 hover:border-zinc-700 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                          {product.brand} • {CATEGORY_VIET[product.category] || product.category}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isOutOfStock
                              ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                              : product.stockQuantity <= product.lowStockThreshold
                              ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          {isOutOfStock ? "Hết hàng" : `Còn ${product.stockQuantity} SP`}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-white leading-snug">
                        {product.name}
                      </h3>
                      <div className="text-[11px] font-mono text-zinc-500">
                        Mã SKU: {product.sku}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                      <div className="text-lg font-black text-emerald-400">
                        {formatCurrency(product.retailPrice)}
                      </div>

                      <button
                        type="button"
                        disabled={isOutOfStock || remainingToAdd <= 0}
                        onClick={() => addToCart(product)}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {isOutOfStock
                            ? "Hết hàng"
                            : inCartQty > 0
                            ? `Thêm nữa (${inCartQty})`
                            : "Thêm vào giỏ"}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-zinc-500">
                  Không tìm thấy sản phẩm phù hợp.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Shopping Cart & Checkout */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-emerald-400" />
                <span>Giỏ hàng của bạn</span>
              </h3>
              <span className="text-xs font-mono text-zinc-400">
                {cartItems.reduce((sum, i) => sum + i.quantity, 0)} sản phẩm
              </span>
            </div>

            {cartItems.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Package className="h-8 w-8 text-zinc-700 mx-auto" />
                <p className="text-xs text-zinc-400">
                  Giỏ hàng đang trống. Nhấn <strong>Thêm vào giỏ</strong> ở bất kỳ sản phẩm nào để bắt đầu đặt mua.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {cartItems.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {product.name}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-400">
                        {formatCurrency(product.retailPrice)} / cái
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(product.id, -1, product.stockQuantity)
                        }
                        className="h-6 w-6 rounded-lg border border-zinc-700 bg-zinc-800 flex items-center justify-center text-zinc-200 hover:bg-zinc-700"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-mono font-bold text-white">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        disabled={quantity >= product.stockQuantity}
                        onClick={() =>
                          updateCartQty(product.id, 1, product.stockQuantity)
                        }
                        className="h-6 w-6 rounded-lg border border-zinc-700 bg-zinc-800 flex items-center justify-center text-zinc-200 hover:bg-zinc-700 disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(product.id, -quantity, product.stockQuantity)
                        }
                        className="h-6 w-6 rounded-lg text-rose-400 hover:bg-rose-500/15 flex items-center justify-center ml-1"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Checkout Form */}
            <form onSubmit={handleCheckout} className="space-y-3 pt-2 border-t border-zinc-800">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Họ tên khách hàng
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                  Số điện thoại nhận hóa đơn
                </label>
                <input
                  type="tel"
                  required
                  pattern="^0\d{9}$"
                  placeholder="0905123456"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Payment Method */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("VIETQR")}
                  className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11px] font-semibold transition-colors ${
                    paymentMethod === "VIETQR"
                      ? "border-cyan-400 bg-cyan-500/15 text-cyan-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>VietQR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("CASH")}
                  className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11px] font-semibold transition-colors ${
                    paymentMethod === "CASH"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-zinc-800 bg-zinc-900 text-zinc-400"
                  }`}
                >
                  <Banknote className="h-3.5 w-3.5" />
                  <span>Tiền mặt</span>
                </button>
              </div>

              {paymentMethod === "VIETQR" && cartSubtotal > 0 && (
                <VietQRBox
                  compact
                  amount={cartSubtotal}
                  transferNote={`MUAHANG ${customerPhone}`}
                />
              )}

              {checkoutError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-[11px] text-rose-300">
                  {checkoutError}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-zinc-400">Tổng thanh toán</span>
                <span className="text-lg font-black text-emerald-400">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>

              <button
                type="submit"
                disabled={cartItems.length === 0 || isCheckingOut}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isCheckingOut ? "Đang xử lý..." : "Hoàn tất thanh toán"}</span>
              </button>
            </form>

            {/* Instant Receipt Confirmation */}
            {recentReceipt && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <Receipt className="h-4 w-4" /> Đã thanh toán!
                  </span>
                  <span className="font-mono">{recentReceipt.receiptNumber}</span>
                </div>
                <div className="text-[11px] text-zinc-200">
                  Cảm ơn {recentReceipt.customerName} ({recentReceipt.customerPhone})! Vui lòng nhận hàng tại quầy câu lạc bộ.
                </div>
                <div className="text-[11px] font-mono text-emerald-400">
                  {recentReceipt.paymentMethod === "VIETQR" ? "Chuyển khoản VietQR" : "Tiền mặt"} •{" "}
                  {formatCurrency(recentReceipt.totalAmount)}
                </div>
              </div>
            )}
          </div>

          {/* Recent Shop Orders (Hidden from CUSTOMER so they don't see other customers' receipts) */}
          {viewerRole !== "CUSTOMER" && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                Đơn hàng gần đây tại quầy
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-lg border border-zinc-800/80 bg-zinc-900/60 p-2.5 text-xs flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-white truncate">
                        {ord.customerName}{" "}
                        <span className="font-mono text-[10px] text-emerald-400">
                          ({ord.receiptNumber})
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {ord.items.map((i) => `${i.quantity}x ${i.productName}`).join(", ")}
                      </div>
                    </div>
                    <div className="font-mono font-bold text-emerald-400 shrink-0">
                      {formatCurrency(ord.totalAmount)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
