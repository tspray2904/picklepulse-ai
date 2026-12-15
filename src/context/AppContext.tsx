"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Role = "ADMIN" | "MANAGER" | "STAFF" | "CUSTOMER";

interface AppContextType {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isAICopilotOpen: boolean;
  setAICopilotOpen: (open: boolean) => void;
  toggleAICopilot: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeRole, setActiveRole] = useState<Role>("ADMIN");
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isAICopilotOpen, setAICopilotOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const handleSetActiveRole = (role: Role) => {
    setActiveRole(role);
    // Automatically land on a valid, role-appropriate view when switching roles
    if (role === "CUSTOMER" || role === "STAFF") {
      setActiveTab("courts");
    } else {
      setActiveTab("dashboard");
    }
  };

  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);
  const toggleAICopilot = () => setAICopilotOpen((prev) => !prev);

  // Global hotkey listeners: Cmd+K / Ctrl+K for search, Cmd+J for AI Copilot
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setAICopilotOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        activeRole,
        setActiveRole: handleSetActiveRole,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
        isAICopilotOpen,
        setAICopilotOpen,
        toggleAICopilot,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
