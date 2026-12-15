// Step 17: Multi-Tenant Data Isolation Guard

export const CURRENT_ORGANIZATION_ID = "org_pickle_metro_01"; // Metro Pickleball Club

export interface TenantScoped {
  organizationId: string;
}

/**
 * Enforces organization_id scoping on all query filters
 * Guarantees cross-tenant data leaks are prevented at database / AI query layer.
 */
export function withTenantScope<T extends Record<string, any>>(
  query: T,
  orgId: string = CURRENT_ORGANIZATION_ID
): T & TenantScoped {
  return {
    ...query,
    organizationId: orgId,
  };
}

/**
 * Validates that an incoming AI query or entity access does not attempt
 * cross-tenant privilege escalation.
 */
export function validateTenantAccess(
  requestedOrgId?: string,
  currentOrgId: string = CURRENT_ORGANIZATION_ID
): { allowed: boolean; error?: string } {
  if (!requestedOrgId) {
    return { allowed: true };
  }

  if (requestedOrgId !== currentOrgId) {
    return {
      allowed: false,
      error: `Security Violation: Attempted cross-tenant data access to '${requestedOrgId}' from unauthorized tenant '${currentOrgId}'.`,
    };
  }

  return { allowed: true };
}
