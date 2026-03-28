import { useRBACContext } from '../contexts/RBACContext';

export function useUserRole() {
  const { role } = useRBACContext();
  return role;
}

export function setUserRole(role: any) {
  // This function is deprecated - use RBACContext instead
  localStorage.setItem('userRole', role);
}
