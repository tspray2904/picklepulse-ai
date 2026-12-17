import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "PicklePulse AI - Hệ thống Quản lý Sân Pickleball & Cửa hàng Pro Shop",
  description: "Nền tảng đặt sân Pickleball, bán hàng Pro Shop và trợ lý AI hỗ trợ vận hành toàn diện.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className="bg-zinc-950 text-zinc-100 antialiased min-h-screen">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
