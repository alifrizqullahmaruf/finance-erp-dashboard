"use client";

import { create } from "zustand";
import { userId, type UserId } from "@/types/_brand";
import type { UserRole } from "@/types/user";

interface SessionState {
  currentUserId: UserId;
  currentRole: UserRole;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  switchRole: (role: UserRole) => void;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  closeMobileSidebar: () => void;
}

// PRD §5: no real auth in MVP. Default to owner for development. State is
// in-memory only — reload returns to default. Tooltip on RoleSwitcher
// communicates this to dev users.
export const useSessionStore = create<SessionState>((set) => ({
  currentUserId: userId("user_00001"),
  currentRole: "owner",
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  switchRole: (role) => set({ currentRole: role }),
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleMobileSidebar: () =>
    set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen })),
  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
}));
