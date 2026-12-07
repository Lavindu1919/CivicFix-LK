import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import * as SecureStore from "expo-secure-store";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing session
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await SecureStore.getItemAsync("authToken");

        if (token) {
          api.defaults.headers.common.Authorization = `Bearer ${token}`;

          const response = await api.get("/auth/me");

          setUser(response.data.user);
        }
      } catch (error) {
        await SecureStore.deleteItemAsync("authToken");
        delete api.defaults.headers.common.Authorization;
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });

    const { token, user } = response.data;

    await SecureStore.setItemAsync("authToken", token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);

    return user;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const { token, user } = response.data;

    await SecureStore.setItemAsync("authToken", token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;

    setUser(user);

    return user;
  };

  // Update user in context (after profile edit)
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Logout
  const logout = async () => {
    await SecureStore.deleteItemAsync("authToken");
    delete api.defaults.headers.common.Authorization;
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};