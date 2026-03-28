import React, { createContext, useState, useContext } from 'react';

export type UserRole = "manager" | "supervisor" | "employee";

interface RBACContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const RBACContext = createContext<RBACContextType | undefined>(undefined);

export function RBACProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('userRole') as UserRole) || 'employee';
    }
    return 'employee';
  });

  const updateRole = (newRole: UserRole) => {
    setRole(newRole);
    if (typeof window !== 'undefined') {
      localStorage.setItem('userRole', newRole);
    }
    window.dispatchEvent(new CustomEvent('roleChange', { detail: newRole }));
  };

  return (
    <RBACContext.Provider value={{ role, setRole: updateRole }}>
      {children}
    </RBACContext.Provider>
  );
}

export function useRBACContext() {
  const context = useContext(RBACContext);
  if (!context) {
    throw new Error('useRBACContext must be used within RBACProvider');
  }
  return context;
}
