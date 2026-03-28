import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { incidentsRouter } from "./routers/incidents";
import { risksRouter } from "./routers/risks";
import { aiRouter } from "./routers/ai";
import { actionsRouter } from "./routers/actions";
import { notificationsRouter } from "./routers/notifications";
import { documentsRouter } from "./routers/documents";
import { reportsRouter } from "./routers/reports";
import { regulationsRouter } from "./routers/regulations";
import { budgetsRouter } from "./routers/budgets";
import { inspectionsRouter } from "./routers/inspections";
import { trainingsRouter } from "./routers/trainings";
import { hsePlansRouter } from "./routers/hseplans";
import { dailyLogsRouter } from "./routers/dailyLogs";
import { attachmentsRouter } from "./routers/attachments";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  incidents: incidentsRouter,
  risks: risksRouter,
  actions: actionsRouter,
  notifications: notificationsRouter,
  documents: documentsRouter,
  reports: reportsRouter,
  regulations: regulationsRouter,
  budgets: budgetsRouter,
  inspections: inspectionsRouter,
  trainings: trainingsRouter,
  hseplans: hsePlansRouter,
  ai: aiRouter,
  dailyLogs: dailyLogsRouter,
  attachments: attachmentsRouter,
});

export type AppRouter = typeof appRouter;
