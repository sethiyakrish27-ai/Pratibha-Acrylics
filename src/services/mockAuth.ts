import { UserProfile, UserRole } from '../types';

const USERS_KEY = 'pratibha_acrylic_users';
const CURRENT_USER_KEY = 'pratibha_acrylic_current_user';

export const mockAuth = {
  getUsers: (): UserProfile[] => {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  signup: (userData: Omit<UserProfile, 'uid'>): UserProfile => {
    const users = mockAuth.getUsers();
    const newUser: UserProfile = {
      ...userData,
      uid: Math.random().toString(36).substr(2, 9),
    };
    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return newUser;
  },

  login: (identifier: string, password?: string): UserProfile | null => {
    const users = mockAuth.getUsers();
    const user = users.find(u => u.email === identifier || u.mobileNumber === identifier);
    if (user && (!password || user.password === password)) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): UserProfile | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  }
};
