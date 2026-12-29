import {
  useEffect,
  useState,
} from "react";

import { AuthContext } from "./AuthContextValue";

import {
  loginUser,
  registerUser,
  logoutUser,
  getCurrentUser,
} from "../api/authApi";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication on mount.
  useEffect(() => {
    let isActive = true;

    const checkAuth = async () => {
      try {
        const { data } = await getCurrentUser();

        if (!isActive) return;

        if (data.success) {
          setUser(data.user);
          localStorage.setItem(
            "auth_user",
            JSON.stringify(data.user)
          );
        } else {
          setUser(null);
          localStorage.removeItem("auth_user");
        }
      } catch {
        if (!isActive) return;

        setUser(null);
        localStorage.removeItem("auth_user");
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isActive = false;
    };
  }, []);

  // Login
  const login = async (email, password) => {
    try {
      const res = await loginUser({ email, password });

      setUser(res.data.user);

      localStorage.setItem(
        "auth_user",
        JSON.stringify(res.data.user)
      );

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Invalid credentials",
      };
    }
  };

  // Signup
  const signup = async (name, email, password) => {
    try {
      const res = await registerUser({
        name,
        email,
        password,
      });

      setUser(res.data.user);

      localStorage.setItem(
        "auth_user",
        JSON.stringify(res.data.user)
      );

      return {
        success: true,
        user: res.data.user,
      };
    } catch (err) {
      return {
        success: false,
        message:
          err.response?.data?.message ||
          "Signup failed",
      };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.log("Logout error:", err);
    } finally {
      setUser(null);
      localStorage.removeItem("auth_user");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};