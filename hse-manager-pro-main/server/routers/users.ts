import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq, inArray } from "drizzle-orm";
import { getVisibleUserIdsForFilter } from "../_core/rbac";

export const usersRouter = router({
  listAssignable: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    const vis = await getVisibleUserIdsForFilter(db, ctx.user);
    if (vis === null) {
      return db
        .select({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
        })
        .from(users);
    }
    if (vis.length === 0) return [];
    return db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(inArray(users.id, vis));
  }),
});
