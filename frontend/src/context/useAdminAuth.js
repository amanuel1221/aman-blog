import { useContext } from "react";
import { AdminAuthContext } from "./AdminAuthContextValue";

export const useAdminAuth = () => useContext(AdminAuthContext);