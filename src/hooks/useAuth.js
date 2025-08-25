import React, { useMemo, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useLocalStorage } from "./useLocalStorage";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useLocalStorage("user", null);
  const navigate = useNavigate();

  // login accepts the user data and an optional redirect path
  const login = async (data, redirectTo = "/") => {
    setUser(data);
    navigate(redirectTo, { replace: true });
  };

  const logout = () => {
    setUser(null);
    navigate("/authentication/sign-in", { replace: true });
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user, // now ProtectedRoute can use this
      login,
      logout,
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useAuth = () => useContext(AuthContext);
