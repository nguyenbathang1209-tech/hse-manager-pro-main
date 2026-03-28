import type { AppRole } from "@shared/rbac";

export function navPathsForRole(role: AppRole | undefined | null): Set<string> | null {
  if (!role) return null;
  if (role === "manager") return null;
  if (role === "supervisor") {
    return new Set(["/", "/incidents", "/actions", "/trainings", "/inspections"]);
  }
  return new Set(["/", "/incidents", "/actions", "/trainings"]);
}

export function canShowPath(path: string, role: AppRole | undefined | null): boolean {
  if (role == null) return true;
  const allowed = navPathsForRole(role);
  if (allowed === null) return true;
  return allowed.has(path);
}
