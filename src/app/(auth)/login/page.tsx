"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_USERS } from "@/lib/auth";
import { Role } from "@/types";
import { ShieldCheck, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

const ROLE_NAME_VIET: Record<Role, string> = {
  ADMIN: "Chủ CLB",
  MANAGER: "Quản lý",
  STAFF: "Lễ tân",
  CUSTOMER: "Khách hàng",
};

export default function LoginPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role>("ADMIN");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (roleToUse: Role) => {
    setLoading(true);
    try {
      await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: roleToUse }),
      });
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-xl">
        {/* Brand */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-lime-400 text-2xl shadow-lg shadow-emerald-500/20">
            🎾
          </div>
          <h1 className="text-xl font-black text-white">PicklePulse AI</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Hệ thống Quản lý Sân Pickleball & Cửa hàng Pro Shop
          </p>
        </div>

        {/* 1-Click RBAC Demo Profiles */}
        <div className="mb-6 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block mb-2">
            Chọn nhanh hồ sơ vai trò (RBAC)
          </span>

          {(["ADMIN", "MANAGER", "STAFF", "CUSTOMER"] as Role[]).map((role) => {
            const user = DEMO_USERS[role];
            const isSelected = selectedRole === role;
            return (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? "border-emerald-500/60 bg-emerald-500/10 text-white"
                    : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{user.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase ${
                        role === "ADMIN"
                          ? "bg-purple-500/20 text-purple-400"
                          : role === "MANAGER"
                          ? "bg-blue-500/20 text-blue-400"
                          : role === "STAFF"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {ROLE_NAME_VIET[role]}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-500">{user.email}</div>
                </div>

                {isSelected && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Sign In Button */}
        <button
          onClick={() => handleLogin(selectedRole)}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          {loading ? (
            <span>Đang xác thực...</span>
          ) : (
            <>
              <span>Đăng nhập với vai trò {ROLE_NAME_VIET[selectedRole]}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="mt-4 text-center text-[11px] text-zinc-500">
          Bảo vệ bằng Next.js Edge Middleware và kiểm soát truy cập theo vai trò (RBAC).
        </p>
      </div>
    </div>
  );
}
