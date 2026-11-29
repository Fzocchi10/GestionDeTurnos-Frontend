
import { jwtDecode } from "jwt-decode";
import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  type ReactNode
} from "react";

interface DecodedToken {
  id: string;
  username: string;
  rol: string;
  exp: number;
}

interface AuthContextType {
  user: DecodedToken | null;
  token: string | null;
  login: (jwt: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem("Token")
  );

  const [user, setUser] = useState<DecodedToken | null>(() => {
    const storedUser = sessionStorage.getItem("User");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);

    sessionStorage.removeItem("Token");
    sessionStorage.removeItem("User");
  }, []);

  const login = useCallback((jwt: string): void => {
    try {
      const decoded = jwtDecode<DecodedToken>(jwt);

      if (!decoded.exp || decoded.exp * 1000 <= Date.now()) {
        throw new Error("Token inválido o expirado");
      }

      setUser(decoded);
      setToken(jwt);

      sessionStorage.setItem("Token", jwt);
      sessionStorage.setItem("User", JSON.stringify(decoded));

    } catch (error) {
      logout();
      throw error;
    }
  }, [logout]);

  const contextValue = useMemo(() => ({
    user,
    token,
    login,
    logout
  }), [user, token, login, logout]);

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
