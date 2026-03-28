import { router } from "../_core/trpc";
import { aiRouter } from "./ai";
import { budgetsRouter } from "./budgets";
import { actionsRouter } from "./actions";
import { sopRouter } from "./sop";

export const appRouter = router({
  ai: aiRouter,
  budgets: budgetsRouter,
  actions: actionsRouter,
  sop: sopRouter,
});

export type AppRouter = typeof appRouter;
