import { Role, UserSession } from "@/types";

export const DEMO_USERS: Record<Role, UserSession> = {
  ADMIN: {
    id: "usr-admin-01",
    email: "alex.admin@picklepulse.ai",
    name: "Alex Chen (Owner)",
    role: "ADMIN",
    membershipTier: "VIP",
    creditsBalance: 500.0,
  },
  MANAGER: {
    id: "usr-manager-02",
    email: "sarah.mgr@picklepulse.ai",
    name: "Sarah Lee (Operations)",
    role: "MANAGER",
    membershipTier: "GOLD",
    creditsBalance: 250.0,
  },
  STAFF: {
    id: "usr-staff-03",
    email: "jordan.staff@picklepulse.ai",
    name: "Jordan Taylor (Desk)",
    role: "STAFF",
    membershipTier: "SILVER",
    creditsBalance: 50.0,
  },
  CUSTOMER: {
    id: "usr-cust-04",
    email: "sophia.player@example.com",
    name: "Sophia Rodriguez (Player)",
    role: "CUSTOMER",
    membershipTier: "GOLD",
    creditsBalance: 120.0,
  },
};

export const ROLE_HIERARCHY: Record<Role, number> = {
  ADMIN: 4,
  MANAGER: 3,
  STAFF: 2,
  CUSTOMER: 1,
};

export function hasRoleLevel(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export function parseSessionCookie(cookieValue?: string | null): UserSession {
  if (!cookieValue) return DEMO_USERS.ADMIN;
  try {
    const parsed = JSON.parse(decodeURIComponent(cookieValue));
    if (parsed && parsed.role && DEMO_USERS[parsed.role as Role]) {
      return parsed;
    }
  } catch {
    // fallback
  }
  return DEMO_USERS.ADMIN;
}
