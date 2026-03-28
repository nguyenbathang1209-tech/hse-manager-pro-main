export const APP_ROLES = ["employee", "supervisor", "manager"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export function isAppRole(r: string): r is AppRole {
  return (APP_ROLES as readonly string[]).includes(r);
}
