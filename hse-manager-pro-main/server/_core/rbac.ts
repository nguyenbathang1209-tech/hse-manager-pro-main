import { Request, Response, NextFunction } from "express";
import { UserRole } from "../../drizzle/schema";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        openId: string;
        name?: string;
        email?: string;
        role: UserRole;
        department?: string;
        supervisorId?: number;
      };
    }
  }
}

export function checkRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      console.log(`[RBAC] Access denied: user role '${req.user.role}' not in allowed roles:`, allowedRoles);
      return res.status(403).json({ error: "Access denied" });
    }

    next();
  };
}

export function requireRole(...roles: UserRole[]) {
  return checkRole(...roles);
}

export const PERMISSIONS = {
  incident: {
    create: ["manager", "supervisor", "employee"],
    view: ["manager", "supervisor", "employee"],
    update: ["manager", "supervisor"],
    close: ["manager"],
  },
  action: {
    create: ["manager", "supervisor"],
    view: ["manager", "supervisor", "employee"],
    update: ["manager", "supervisor", "employee"],
    close: ["manager"],
  },
  sop: {
    create: ["manager"],
    view: ["manager", "supervisor", "employee"],
    update: ["manager"],
    delete: ["manager"],
  },
  budget: {
    view: ["manager"],
    create: ["manager"],
    update: ["manager"],
    delete: ["manager"],
  },
  legal: {
    view: ["manager"],
    create: ["manager"],
    update: ["manager"],
  },
  training: {
    view: ["manager", "supervisor", "employee"],
    create: ["manager"],
    update: ["manager"],
  },
  audit: {
    view: ["manager"],
  },
  risk: {
    create: ["manager", "supervisor"],
    view: ["manager", "supervisor", "employee"],
    update: ["manager"],
  },
};

export function canPerform(role: UserRole, resource: keyof typeof PERMISSIONS, action: string): boolean {
  const resourcePerms = PERMISSIONS[resource] as Record<string, string[]>;
  return resourcePerms?.[action]?.includes(role) ?? false;
}
