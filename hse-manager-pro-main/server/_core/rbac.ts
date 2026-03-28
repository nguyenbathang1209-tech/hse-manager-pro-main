import { eq, inArray } from "drizzle-orm";
import type { MySql2Database } from "drizzle-orm/mysql2";
import { actions, incidents, users } from "../../drizzle/schema";
import type { User } from "../../drizzle/schema";
import type * as schema from "../../drizzle/schema";

export type DbClient = MySql2Database<typeof schema>;

/** null = không lọc (manager xem tất cả) */
export async function getVisibleUserIdsForFilter(
  db: DbClient,
  user: User
): Promise<number[] | null> {
  if (user.role === "manager") return null;
  if (user.role === "employee") return [user.id];
  const sub = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.supervisorId, user.id));
  return Array.from(new Set([user.id, ...sub.map((s) => s.id)]));
}

export async function canAccessIncident(
  db: DbClient,
  user: User,
  reportedBy: number
): Promise<boolean> {
  const vis = await getVisibleUserIdsForFilter(db, user);
  if (vis === null) return true;
  return vis.includes(reportedBy);
}

export async function canUpdateAction(
  db: DbClient,
  user: User,
  action: { assignedTo: number; assignedBy: number }
): Promise<boolean> {
  if (user.role === "manager") return true;
  if (user.role === "employee") return action.assignedTo === user.id;
  const vis = await getVisibleUserIdsForFilter(db, user);
  if (!vis) return false;
  return vis.includes(action.assignedTo) || action.assignedBy === user.id;
}

export function actionListCondition(user: User, teamIds: number[] | null) {
  if (user.role === "manager" || teamIds === null) return undefined;
  return inArray(actions.assignedTo, teamIds);
}

export function incidentListCondition(user: User, teamIds: number[] | null) {
  if (user.role === "manager" || teamIds === null) return undefined;
  return inArray(incidents.reportedBy, teamIds);
}
