import { useState } from "react";
import { AdminAuthContext } from "./AdminAuthContextValue";

// Mock admin (later replaced by backend JWT)
const mockAdmin = {
  id: "admin_001",
  name: "Amanuel Amare",
  email: "admin@amanblog.dev",
  role: "admin",
};

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem("admin_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [loading] = useState(false);

  // LOGIN
  const loginAdmin = () => {
    const loggedAdmin = mockAdmin;

    setAdmin(loggedAdmin);
    localStorage.setItem("admin_user", JSON.stringify(loggedAdmin));
  };

  // LOGOUT
  const logoutAdmin = () => {
    setAdmin(null);
    localStorage.removeItem("admin_user");
  };

  // CHECK ADMIN ROLE
  const isAdmin = admin?.role === "admin";

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loginAdmin,
        logoutAdmin,
        isAdmin,
        loading,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};