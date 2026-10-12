import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { User, Donor, UserProfile, DonorProfile } from '../types';

export interface AuthContextType {
  user: User | null;
  profile: (Donor | DonorProfile | User | UserProfile | null);
  donorProfile: Donor | null;
  isAdmin: boolean;
  isLoading: boolean;
  unreadCount: number;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, role?: any) => Promise<void>;
  logout: () => Promise<void>;
  loginAsDemo: (role: any) => void;
  updateDonorProfile: (profile: Partial<Donor>) => void;
  refreshDonorProfile?: () => Promise<void>;
  sendVerificationEmail?: () => Promise<void>;
}

const DEMO_USERS: Record<string, User> = {
  donor: {
    uid: 'demo_donor_1',
    email: 'ananya.donor@raktseva.org',
    displayName: 'Ananya Sharma',
    phoneNumber: '+91 98451 22345',
    role: 'donor',
    isVerified: true
  },
  admin: {
    uid: 'demo_admin_1',
    email: 'admin.director@raktseva.org',
    displayName: 'Dr. Vikramaditya (Admin)',
    phoneNumber: '+91 98800 11223',
    role: 'admin',
    isVerified: true
  },
  patient: {
    uid: 'demo_patient_1',
    email: 'prakash.gowda@gmail.com',
    displayName: 'Prakash Gowda',
    phoneNumber: '+91 98450 11223',
    role: 'patient',
    isVerified: true
  },
  doctor: {
    uid: 'demo_doc_1',
    email: 'dr.guleria@raktseva.org',
    displayName: 'Dr. Randeep Guleria',
    phoneNumber: '+91-11-26588500',
    role: 'doctor',
    isVerified: true
  }
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  donorProfile: null,
  isAdmin: false,
  isLoading: false,
  unreadCount: 0,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  loginAsDemo: () => {},
  updateDonorProfile: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('rakthyn_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [donorProfile, setDonorProfile] = useState<Donor | null>(() => {
    try {
      const saved = localStorage.getItem('rakthyn_donor_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const u: User = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'RaktSeva Member',
          role: (localStorage.getItem(`rakthyn_role_${firebaseUser.uid}`) as User['role']) || 'donor',
          isVerified: true
        };
        setUser(u);
        localStorage.setItem('rakthyn_current_user', JSON.stringify(u));
      } else {
        const saved = localStorage.getItem('rakthyn_current_user');
        if (!saved) {
          setUser(null);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      const u: User = {
        uid: res.user.uid,
        email: res.user.email || email,
        displayName: res.user.displayName || 'Member',
        role: email.includes('admin') ? 'admin' : 'donor',
        isVerified: true
      };
      setUser(u);
      localStorage.setItem('rakthyn_current_user', JSON.stringify(u));
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, pass: string, name: string, role: User['role'] = 'donor') => {
    setIsLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName: name });
      const u: User = {
        uid: res.user.uid,
        email: res.user.email || email,
        displayName: name,
        role: role || 'donor',
        isVerified: false
      };
      setUser(u);
      localStorage.setItem('rakthyn_current_user', JSON.stringify(u));
      localStorage.setItem(`rakthyn_role_${res.user.uid}`, role || 'donor');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setUser(null);
    setDonorProfile(null);
    localStorage.removeItem('rakthyn_current_user');
    localStorage.removeItem('rakthyn_donor_profile');
  };

  const loginAsDemo = (role: User['role']) => {
    const demo = DEMO_USERS[role || 'donor'];
    if (demo) {
      setUser(demo);
      localStorage.setItem('rakthyn_current_user', JSON.stringify(demo));
    }
  };

  const updateDonorProfile = (profileUpdate: Partial<Donor>) => {
    setDonorProfile((prev) => {
      const updated = prev ? { ...prev, ...profileUpdate } : (profileUpdate as Donor);
      localStorage.setItem('rakthyn_donor_profile', JSON.stringify(updated));
      return updated;
    });
  };

  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: (donorProfile as any) || (user as any),
        donorProfile,
        isAdmin,
        isLoading,
        unreadCount: 0,
        login,
        signup,
        logout,
        loginAsDemo,
        updateDonorProfile,
        refreshDonorProfile: async () => {},
        sendVerificationEmail: async () => {}
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
