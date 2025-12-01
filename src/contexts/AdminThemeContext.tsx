import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type AdminTheme = "light" | "dark";

interface AdminThemeContextType {
  theme: AdminTheme;
  toggleTheme: () => void;
  setTheme: (theme: AdminTheme) => void;
}

const AdminThemeContext = createContext<AdminThemeContextType | undefined>(undefined);

export function AdminThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AdminTheme>(() => {
    const saved = localStorage.getItem("admin-theme");
    return (saved as AdminTheme) || "dark";
  });

  useEffect(() => {
    localStorage.setItem("admin-theme", theme);
    
    // Apply theme to admin container
    const adminContainer = document.querySelector('[data-admin-container]');
    if (adminContainer) {
      adminContainer.classList.remove('light', 'dark');
      adminContainer.classList.add(theme);
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => prev === "light" ? "dark" : "light");
  };

  const setTheme = (newTheme: AdminTheme) => {
    setThemeState(newTheme);
  };

  return (
    <AdminThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error("useAdminTheme must be used within AdminThemeProvider");
  }
  return context;
}
