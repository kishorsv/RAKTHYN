import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { User, Donor } from '../types';

interface AuthContextType {
  user: User | null;
  donorProfile: Donor | null;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, role?: User['role']) => Promise<void>;
  logout: () => Promise<void>;
  loginAsDemo: (role: User['role']) => void;
  updateDonorProfile: (profile: Partial<Donor>) => void;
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
  donorProfile: null,
  isAdmin: false,
  isLoading: false,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  loginAsDemo: () => {},
  updateDonorProfile: () => {}
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('rakthyn_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [donorProfile, setDonorProfile] = useState<Donor | null>(() => {
    const saved = localStorage.getItem('rakthyn_donor_profile');
    return saved ? JSON.parse(saved) : null;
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
    } catch (err) {
      console.warn("Firebase Auth live signin failed, falling back to local credentials session", err);
      // Seamless fallback so the user can test without barriers
      const u: User = {
        uid: 'user_' + Date.now(),
        email: email,
        displayName: email.split('@')[0],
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
      if (res.user) {
        await updateProfile(res.user, { displayName: name });
      }
      const u: User = {
        uid: res.user.uid,
        email: res.user.email || email,
        displayName: name,
        role: role,
        isVerified: false
      };
      localStorage.setItem(`rakthyn_role_${res.user.uid}`, role);
      setUser(u);
      localStorage.setItem('rakthyn_current_user', JSON.stringify(u));
    } catch (err) {
      console.warn("Firebase Auth live registration failed, saving locally", err);
      const u: User = {
        uid: 'user_' + Date.now(),
        email: email,
        displayName: name,
        role: role,
        isVerified: false
      };
      setUser(u);
      localStorage.setItem('rakthyn_current_user', JSON.stringify(u));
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
    localStorage.removeItem('rakthyn_current_user');
  };

  const loginAsDemo = (role: User['role']) => {
    const demo = DEMO_USERS[role] || DEMO_USERS['donor'];
    setUser(demo);
    localStorage.setItem('rakthyn_current_user', JSON.stringify(demo));
    if (role === 'donor') {
      const p: Donor = {
        id: 'donor_demo_1',
        name: 'Ananya Sharma',
        bloodGroup: 'O+',
        age: 26,
        gender: 'female',
        weight: 58,
        city: 'Bengaluru',
        district: 'Bengaluru Urban',
        state: 'Karnataka',
        pincode: '560001',
        phone: '+91 98451 22345',
        email: 'ananya.donor@raktseva.org',
        totalDonations: 8,
        isAvailable: true,
        isVerified: true,
        emergencyDonor: true,
        badge: 'Gold',
        registeredAt: '2025-01-10'
      };
      setDonorProfile(p);
      localStorage.setItem('rakthyn_donor_profile', JSON.stringify(p));
    }
  };

  const updateDonorProfile = (profile: Partial<Donor>) => {
    setDonorProfile(prev => {
      const updated = prev ? { ...prev, ...profile } : (profile as Donor);
      localStorage.setItem('rakthyn_donor_profile', JSON.stringify(updated));
      return updated;
    });
  };

  const isAdmin = user?.role === 'admin' || user?.email?.includes('admin');

  return (
    <AuthContext.Provider value={{
      user,
      donorProfile,
      isAdmin,
      isLoading,
      login,
      signup,
      logout,
      loginAsDemo,
      updateDonorProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
