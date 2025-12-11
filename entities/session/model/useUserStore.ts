import { create } from 'zustand';

export type UserRole = 'user' | 'creator' | 'admin';

interface User {
  id: number;
  name: string;
  role: UserRole;
}

interface UserState {
  user: User | null;
  isAuth: boolean;
  login: (user: User) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isAuth: false,
  login: (user) => set({ user, isAuth: true }),
  logout: () => set({ user: null, isAuth: false }),
}));