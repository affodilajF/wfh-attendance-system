import type { User } from '@/types/auth';
import { create } from 'zustand';

export type AuthStatus = 'checking' | 'authenticated' | 'guest';

interface AuthState {
  user: User | null;
  status: AuthStatus;
  setUser: (user: User) => void;
  clear: () => void;
  setStatus: (status: AuthStatus) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: 'checking',
  setUser: (user) => set({ user, status: 'authenticated' }),
  clear: () => set({ user: null, status: 'guest' }),
  setStatus: (status) => set({ status }),
}));
