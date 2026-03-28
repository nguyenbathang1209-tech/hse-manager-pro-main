export type UserRole = "manager" | "supervisor" | "employee";

export const ROLE_MENU_VISIBILITY: Record<UserRole, string[]> = {
  employee: [
    "/",
    "/actions",
    "/incidents",
    "/daily-logs",
    "/training",
    "/trainings",
  ],
  supervisor: [
    "/",
    "/actions",
    "/incidents",
    "/daily-logs",
    "/training",
    "/trainings",
    "/inspections",
    "/risks",
    "/reports",
  ],
  manager: [
    "/",
    "/categories",
    "/incidents",
    "/risks",
    "/actions",
    "/daily-logs",
    "/sop",
    "/reports",
    "/documents",
    "/hseplans",
    "/compliance",
    "/legal",
    "/budget",
    "/budgets",
    "/inspections",
    "/training",
    "/trainings",
    "/audit-trail",
    "/settings",
    "/settings/ai",
  ],
};

export function canViewMenu(role: UserRole, path: string): boolean {
  const allowedPaths = ROLE_MENU_VISIBILITY[role] || [];
  return allowedPaths.includes(path);
}
