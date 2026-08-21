import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { authApi, type ApiUser } from "./api";

interface AuthState {
  user: ApiUser | null;
  token: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<ApiUser>;
  logout: () => void;
  setAuth: (user: ApiUser, token: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem("access_token"),
    isLoading: true,
  });

  // On mount, verify stored token via /api/auth/me
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setState({ user: null, token: null, isLoading: false });
      return;
    }
    authApi
      .me()
      .then(({ user }) => {
        setState({ user, token, isLoading: false });
      })
      .catch(() => {
        localStorage.removeItem("access_token");
        setState({ user: null, token: null, isLoading: false });
      });
  }, []);

  const login = async (email: string, password: string): Promise<ApiUser> => {
    const { access_token, user } = await authApi.login(email, password);
    localStorage.setItem("access_token", access_token);
    setState({ user, token: access_token, isLoading: false });
    return user;
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setState({ user: null, token: null, isLoading: false });
  };

  const setAuth = (user: ApiUser, token: string) => {
    localStorage.setItem("access_token", token);
    setState({ user, token, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout, setAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Hook that redirects to /login if not authenticated (after loading). */
export function useRequireAuth() {
  const auth = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!auth.isLoading && !auth.user) {
      navigate({ to: "/login" });
    }
  }, [auth.isLoading, auth.user, navigate]);
  return auth;
}
