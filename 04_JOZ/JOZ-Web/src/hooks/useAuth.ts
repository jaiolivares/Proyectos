import { useEffect, useState } from "react";
import { AUTH_STORAGE_KEY, LoginRequest, User } from "../models/auths/user";
import { AuthService, IAuthService } from "../services/auths/auth.service";

function loadStoredUser(): User | null {
  if (typeof window === "undefined") {
    return null;
  }

  const rawUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!rawUser) {
    return null;
  }

  try {
    const stored = JSON.parse(rawUser) as Partial<User> & { token?: unknown };
    if (
      typeof stored.Id !== "number" ||
      typeof stored.NombreUsuario !== "string" ||
      typeof stored.Nombre !== "string" ||
      typeof stored.Email !== "string"
    ) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    const { token: _token, ...user } = stored;
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    return user as User;
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

function persistUser(user: User | null) {
  if (typeof window === "undefined") {
    return;
  }

  if (user) {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function useAuth(authService: IAuthService = new AuthService()) {
  const [user, setUser] = useState<User | null>(() => loadStoredUser());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(() => Boolean(user));

  useEffect(() => {
    if (!user) {
      setInitializing(false);
      return;
    }

    let active = true;

    authService
      .validateSession()
      .then((isValid) => {
        if (active && !isValid) {
          setUser(null);
          persistUser(null);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          persistUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (payload: LoginRequest) => {
    setLoading(true);
    setError(null);
    try {
      const u = await authService.login(payload);
      setUser(u);
      persistUser(u);
      return u;
    } catch (err: any) {
      setError(err?.response?.data?.Mensaje || err?.response?.data?.message || err.message || "Login error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setError(null);
      persistUser(null);
    }
  };

  return { user, initializing, loading, error, login, logout };
}
