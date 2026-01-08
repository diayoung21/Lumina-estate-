import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  name: string;
  email: string;
  role?: 'user' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, name: string, password: string) => Promise<void>;
  checkEmailExists: (email: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Check local storage for existing session
    const stored = localStorage.getItem('lumina_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse user data");
        localStorage.removeItem('lumina_user');
      }
    }
  }, []);

  const getStoredUsers = () => {
    try {
      const stored = localStorage.getItem('lumina_users_db');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  };

  const login = async (email: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
        setTimeout(() => {
            // UPDATED ADMIN LOGIN CHECK
            if (email === 'dia@lumina.com' && password === 'Roy2alty1') {
              const adminUser: User = { name: 'System Administrator', email, role: 'admin' };
              setUser(adminUser);
              localStorage.setItem('lumina_user', JSON.stringify(adminUser));
              setIsModalOpen(false);
              resolve();
              return;
            }

            const users = getStoredUsers();
            // Simple mock auth check
            const foundUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
            
            if (foundUser) {
                const userData: User = { name: foundUser.name, email: foundUser.email, role: 'user' };
                setUser(userData);
                localStorage.setItem('lumina_user', JSON.stringify(userData));
                setIsModalOpen(false);
                resolve();
            } else {
                reject(new Error("Invalid email or password. Please sign up if you don't have an account."));
            }
        }, 1000); // Simulate delay
    });
  };

  const checkEmailExists = async (email: string) => {
    return new Promise<boolean>((resolve) => {
        setTimeout(() => {
            const users = getStoredUsers();
            const exists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
            resolve(exists);
        }, 500);
    });
  };

  const register = async (email: string, name: string, password: string) => {
    return new Promise<void>((resolve, reject) => {
        setTimeout(() => {
            const users = getStoredUsers();
            if (users.find((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
                reject(new Error("An account with this email already exists."));
                return;
            }
            
            const newUser = { email, name, password, joinedAt: new Date().toISOString() }; 
            users.push(newUser);
            localStorage.setItem('lumina_users_db', JSON.stringify(users));
            
            // Auto login after register
            const userData: User = { name, email, role: 'user' };
            setUser(userData);
            localStorage.setItem('lumina_user', JSON.stringify(userData));
            setIsModalOpen(false);
            resolve();
        }, 1000);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('lumina_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isModalOpen,
      openModal: () => setIsModalOpen(true),
      closeModal: () => setIsModalOpen(false),
      login,
      register,
      checkEmailExists,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};