import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) => {
        set({ user, token, isAuthenticated: true });
        // Set authorization header for all future requests
        if (typeof window !== "undefined") {
          localStorage.setItem("token", token);
        }
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
      },
      setUser: (user) => set({ user }),
    }),
    {
      name: "auth-storage",
    }
  )
);

// Function to get auth headers
export function getAuthHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (!token) return {};
  return {
    Authorization: `Bearer ${token}`,
  };
}

// Update the API request to include auth headers
export async function authenticatedFetch(url: string, options?: RequestInit) {
  const authHeaders = getAuthHeaders();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options?.headers,
      ...authHeaders,
    },
  });
  
  if (response.status === 401) {
    // Token expired or invalid, logout
    useAuth.getState().logout();
    window.location.href = "/login";
  }
  
  return response;
}