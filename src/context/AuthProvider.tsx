import { jwtDecode } from "jwt-decode";
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";

export interface DecodedToken {
  id: string;
  username: string;
  rol: string;
  exp: number;
  organizationId?: string;
}

interface AuthContextType {
  user: DecodedToken | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (jwt: string) => DecodedToken;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isTokenValid(decoded: DecodedToken | null): boolean {
  return Boolean(decoded && decoded.exp && decoded.exp * 1000 > Date.now());
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(() => {
    const storedToken = sessionStorage.getItem("Token");
    if (!storedToken) return null;

    try {
      const decoded = jwtDecode<DecodedToken>(storedToken);
      if (!isTokenValid(decoded)) {
        sessionStorage.removeItem("Token");
        sessionStorage.removeItem("User");
        return null;
      }
      return storedToken;
    } catch {
      sessionStorage.removeItem("Token");
      sessionStorage.removeItem("User");
      return null;
    }
  });

  const [user, setUser] = useState<DecodedToken | null>(() => {
    const storedToken = sessionStorage.getItem("Token");
    const storedUser = sessionStorage.getItem("User");
    if (!storedToken || !storedUser) return null;

    try {
      const parsed = JSON.parse(storedUser) as DecodedToken;
      return isTokenValid(parsed) ? parsed : null;
    } catch {
      return null;
    }
  });

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);

    sessionStorage.removeItem("Token");
    sessionStorage.removeItem("User");
  }, []);

  const login = useCallback(
    (jwt: string): DecodedToken => {
      try {
        const decoded = jwtDecode<DecodedToken>(jwt);

        if (!isTokenValid(decoded)) {
          throw new Error("Token inválido o expirado");
        }

        setUser(decoded);
        setToken(jwt);

        sessionStorage.setItem("Token", jwt);
        sessionStorage.setItem("User", JSON.stringify(decoded));

        return decoded;
      } catch (error) {
        logout();
        throw error;
      }
    },
    [logout]
  );
  const isAuthenticated = Boolean(token && user);

  const contextValue = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      login,
      logout,
    }),
    [user, token, isAuthenticated, login, logout]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }

  return context;
};

export default AuthContext;
