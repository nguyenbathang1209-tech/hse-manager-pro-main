import { useRBACContext, UserRole } from '../contexts/RBACContext';

const PERMISSIONS = {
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

type Resource = keyof typeof PERMISSIONS;

export function usePermission() {
  const { role } = useRBACContext();

  function can(resource: Resource, action: string): boolean {
    const resourcePerms = PERMISSIONS[resource] as Record<string, string[]>;
    return resourcePerms?.[action]?.includes(role) ?? false;
  }

  return { can, role };
}
