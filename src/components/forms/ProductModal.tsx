"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Modal } from "@/components/ui/Modal";
import { PlusCircle, Sparkles, RefreshCw } from "lucide-react";

const productSchema = z
  .object({
    name: z.string().min(2, "Product name must be at least 2 characters"),
    sku: z.string().min(3, "SKU must be at least 3 characters (e.g. PAD-SLK-01)"),
    brand: z.string().min(2, "Brand is required"),
    category: z.enum([
      "PADDLE",
      "BALLS",
      "APPAREL",
      "FOOTWEAR",
      "ACCESSORY",
      "BEVERAGE_SNACK",
    ]),
    costPrice: z.number().positive("Cost price must be greater than 0"),
    retailPrice: z.number().positive("Retail price must be greater than 0"),
    stockQuantity: z.number().int().min(0, "Stock cannot be negative"),
    lowStockThreshold: z.number().int().min(1, "Threshold must be at least 1"),
  })
  .refine((data) => data.retailPrice >= data.costPrice, {
    message: "Retail price must be greater than or equal to wholesale cost",
    path: ["retailPrice"],
  });

export type ProductFormData = z.infer<typeof productSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (data: ProductFormData) => void;
  initialData?: Partial<ProductFormData>;
}

export function ProductModal({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}: ProductModalProps) {
  const [isAutocompleting, setIsAutocompleting] = useState(false);
  const [aiDescription, setAiDescription] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name || "",
      sku: initialData?.sku || "",
      brand: initialData?.brand || "Selkirk",
      category: initialData?.category || "PADDLE",
      costPrice: initialData?.costPrice || 90.0,
      retailPrice: initialData?.retailPrice || 149.99,
      stockQuantity: initialData?.stockQuantity || 12,
      lowStockThreshold: initialData?.lowStockThreshold || 5,
    },
  });

  const cost = watch("costPrice") || 0;
  const retail = watch("retailPrice") || 0;
  const currentName = watch("name");
  const currentBrand = watch("brand");
  const currentCategory = watch("category");
  const marginPercent = retail > 0 ? (((retail - cost) / retail) * 100).toFixed(1) : "0.0";

  // Step 16: AI Autocomplete Trigger
  const handleAIAutocomplete = async () => {
    setIsAutocompleting(true);
    try {
      const res = await fetch("/api/ai/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: currentName || "Air Invikta Pro",
          brand: currentBrand || "Selkirk",
          category: currentCategory || "PADDLE",
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (!currentName) setValue("name", "Selkirk Vanguard Power Air");
        setValue("sku", `PAD-${(currentBrand || "SLK").toUpperCase().slice(0, 3)}-${Math.floor(100 + Math.random() * 900)}`);
        setValue("costPrice", data.data.suggestedCostPrice);
        setValue("retailPrice", data.data.suggestedRetailPrice);
        setValue("stockQuantity", 16);
        setValue("lowStockThreshold", 4);
        setAiDescription(data.data.description);
      }
    } finally {
      setIsAutocompleting(false);
    }
  };

  const onSubmit = (data: ProductFormData) => {
    onSuccess(data);
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Pro Shop Product" : "Add New Inventory Item"}
      description="Register new paddles, pickleballs, apparel, or grip tape."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Step 16: Smart Inline AI Autocomplete Button */}
        <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span className="text-[11px] font-semibold text-emerald-300">
              Need specs & pricing? Let AI auto-populate
            </span>
          </div>
          <button
            type="button"
            onClick={handleAIAutocomplete}
            disabled={isAutocompleting}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
          >
            {isAutocompleting ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3" />
            )}
            <span>AI Autocomplete</span>
          </button>
        </div>

        {/* Name & SKU */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Product Name
            </label>
            <input
              type="text"
              {...register("name")}
              placeholder="e.g. Perseus 3S 16mm"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              SKU Code
            </label>
            <input
              type="text"
              {...register("sku")}
              placeholder="e.g. PAD-JLA-01"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.sku && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.sku.message}</p>
            )}
          </div>
        </div>

        {/* Brand & Category */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Brand / Manufacturer
            </label>
            <input
              type="text"
              {...register("brand")}
              placeholder="e.g. Joola, Selkirk, Franklin"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            {errors.brand && (
              <p className="mt-1 text-[11px] text-rose-400">{errors.brand.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Category
            </label>
            <select
              {...register("category")}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="PADDLE">Paddles</option>
              <option value="BALLS">Pickleballs</option>
              <option value="APPAREL">Apparel</option>
              <option value="FOOTWEAR">Court Footwear</option>
              <option value="ACCESSORY">Accessories & Grips</option>
              <option value="BEVERAGE_SNACK">Drinks & Snacks</option>
            </select>
          </div>
        </div>

        {/* AI-Generated Copy preview if available */}
        {aiDescription && (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block mb-1">
              AI Generated Catalog Description
            </span>
            <p className="text-[11px] text-zinc-300 leading-relaxed">{aiDescription}</p>
          </div>
        )}

        {/* Cost & Retail Price */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Wholesale Cost ($)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("costPrice", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.costPrice && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.costPrice.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Retail Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              {...register("retailPrice", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.retailPrice && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.retailPrice.message}
              </p>
            )}
          </div>
        </div>

        {/* Stock & Low Stock Threshold */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Initial Stock Units
            </label>
            <input
              type="number"
              {...register("stockQuantity", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.stockQuantity && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.stockQuantity.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Low-Stock Alert Level
            </label>
            <input
              type="number"
              {...register("lowStockThreshold", { valueAsNumber: true })}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
            {errors.lowStockThreshold && (
              <p className="mt-1 text-[11px] text-rose-400">
                {errors.lowStockThreshold.message}
              </p>
            )}
          </div>
        </div>

        {/* Margin Preview */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <span className="text-xs text-zinc-400">Calculated Gross Margin:</span>
          <span className="text-xs font-bold text-emerald-400">{marginPercent}%</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2 border-t border-zinc-800/80 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Save Product to Inventory</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
