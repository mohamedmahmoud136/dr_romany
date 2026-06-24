import React, { createContext, useContext, useState, ReactNode } from "react";

export type Role = "student" | "faculty" | "employee" | "admin" | "visitor";

export interface User {
  id: string;
  name: string;
  role: Role;
  details?: string;
}

export const mockUsers: Record<Role, User> = {
  student: { id: "20210045", name: "Ahmed Hassan", role: "student", details: "Student ID: 20210045" },
  faculty: { id: "F102", name: "Dr. Sara Ibrahim", role: "faculty", details: "Department: Chemistry" },
  employee: { id: "E304", name: "Mohamed Ali", role: "employee", details: "Department: Administration" },
  admin: { id: "A001", name: "Dr. Khaled Omar", role: "admin", details: "Title: Dean" },
  visitor: { id: "V999", name: "Guest User", role: "visitor", details: "Guest" }
};

interface AuthContextType {
  user: User | null;
  login: (role: Role) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (role: Role) => setUser(mockUsers[role]);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
