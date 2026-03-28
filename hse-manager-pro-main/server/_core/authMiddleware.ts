import { Request, Response, NextFunction } from "express";
import { getUserByOpenId } from "../db";

export async function loadUser(req: Request, res: Response, next: NextFunction) {
  try {
    const openId = req.headers["x-user-id"] as string;
    if (!openId) {
      return next();
    }

    const user = await getUserByOpenId(openId);
    if (user) {
      req.user = {
        id: user.id,
        openId: user.openId,
        name: user.name || undefined,
        email: user.email || undefined,
        role: (user.role as any) || "employee",
        department: user.department || undefined,
        supervisorId: user.supervisorId || undefined,
      };
    }

    next();
  } catch (error) {
    console.error("[Auth] Failed to load user:", error);
    next();
  }
}
