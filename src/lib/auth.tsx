import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { authApi, type ApiUser } from "./api";

const isBrowser = typeof window !== 'undefined';

const getStoredToken = () => {
  if (!isBrowser) return null;
  return localStorage.getItem('access_token');
};

const setStoredToken = (token: string) => {
  if (isBrowser) {
    localStorage.setItem('access_token', token);
  }
};

const removeStoredToken = () => {
  if (isBrowser) {
    localStorage.removeItem('access_token');
  }
};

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
    token: null, // Read from storage only in effect
    isLoading: true,
  });

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setState({ user: null, token: null, isLoading: false });
      return;
    }
    
    // Optimistically set token
    setState(s => ({ ...s, token }));

    authApi
      .me()
      .then(({ user }) => {
        setState({ user, token, isLoading: false });
      })
      .catch(() => {
        removeStoredToken();
        setState({ user: null, token: null, isLoading: false });
      });
  }, []);

  const login = async (email: string, password: string): Promise<ApiUser> => {
    const { access_token, user } = await authApi.login(email, password);
    setStoredToken(access_token);
    setState({ user, token: access_token, isLoading: false });
    return user;
  };

  const logout = () => {
    removeStoredToken();
    setState({ user: null, token: null, isLoading: false });
  };

  const setAuth = (user: ApiUser, token: string) => {
    setStoredToken(token);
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
