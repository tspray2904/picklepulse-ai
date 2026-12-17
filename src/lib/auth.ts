import { Role, UserSession } from "@/types";

export const DEMO_USERS: Record<Role, UserSession> = {
  ADMIN: {
    id: "usr-admin-01",
    email: "tuan.admin@picklepulse.ai",
    name: "Trần Minh Tuấn (Chủ CLB)",
    role: "ADMIN",
    membershipTier: "VIP",
    creditsBalance: 500.0,
  },
  MANAGER: {
    id: "usr-manager-02",
    email: "ha.quanly@picklepulse.ai",
    name: "Lê Thu Hà (Quản lý)",
    role: "MANAGER",
    membershipTier: "GOLD",
    creditsBalance: 250.0,
  },
  STAFF: {
    id: "usr-staff-03",
    email: "bao.letan@picklepulse.ai",
    name: "Phạm Quốc Bảo (Lễ tân)",
    role: "STAFF",
    membershipTier: "SILVER",
    creditsBalance: 50.0,
  },
  CUSTOMER: {
    id: "usr-cust-04",
    email: "thaovy.khach@example.com",
    name: "Nguyễn Thảo Vy (Khách hàng)",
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
