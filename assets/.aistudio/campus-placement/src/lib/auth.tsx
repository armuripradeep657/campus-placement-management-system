import React, { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "admin" | "student" | null;

export interface AuthUser {
  role: UserRole;
  studentId?: string;
  name?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loginCoordinator: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginStudent: (studentId: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedRole = localStorage.getItem("cpms_role") as UserRole;
    const savedId = localStorage.getItem("cpms_student_id");
    const savedName = localStorage.getItem("cpms_student_name");

    if (savedRole) {
      if (savedRole === "admin") {
        setUser({ role: "admin" });
      } else if (savedRole === "student" && savedId && savedName) {
        setUser({ role: "student", studentId: savedId, name: savedName });
      }
    }
    setIsLoading(false);
  }, []);

  const loginCoordinator = async (username: string, password: string) => {
    if (username.trim() === "192472118" && password.trim() === "2118") {
      localStorage.setItem("cpms_role", "admin");
      localStorage.removeItem("cpms_student_id");
      localStorage.removeItem("cpms_student_name");
      setUser({ role: "admin" });
      return { success: true };
    }
    return { success: false, error: "Invalid Placement Coordinator credentials" };
  };

  const loginStudent = async (studentId: string, fullName: string) => {
    try {
      const trimmedId = studentId.trim();
      const trimmedName = fullName.trim();
      if (!trimmedId || !trimmedName) {
        return { success: false, error: "All student fields are required" };
      }

      const res = await fetch(`/api/students/${encodeURIComponent(trimmedId)}`);
      if (!res.ok) {
        return { success: false, error: `Student ID ${trimmedId} is not registered in the system` };
      }

      const dbStudent = await res.json();
      
      if (dbStudent.name.toLowerCase() === trimmedName.toLowerCase()) {
        localStorage.setItem("cpms_role", "student");
        localStorage.setItem("cpms_student_id", dbStudent.id);
        localStorage.setItem("cpms_student_name", dbStudent.name);
        
        setUser({
          role: "student",
          studentId: dbStudent.id,
          name: dbStudent.name
        });
        return { success: true };
      } else {
        return { success: false, error: "Verification failed. Student ID and Full Name do not match" };
      }
    } catch (err) {
      console.error("Student verification error:", err);
      return { success: false, error: "Network connection or database error" };
    }
  };

  const logout = () => {
    localStorage.removeItem("cpms_role");
    localStorage.removeItem("cpms_student_id");
    localStorage.removeItem("cpms_student_name");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loginCoordinator, loginStudent, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
