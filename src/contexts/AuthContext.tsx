import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, DonorProfile, NotificationItem } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  donorProfile: DonorProfile | null;
  isAdmin: boolean;
  loading: boolean;
  unreadCount: number;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshDonorProfile: () => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const BOOTSTRAP_ADMIN_EMAIL = 'kishukishorsv123@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [donorProfile, setDonorProfile] = useState<DonorProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const fetchProfile = async (firebaseUser: User) => {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);

      const isBootstrapAdmin = firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setProfile(data);
        setIsAdmin(data.role === 'admin' || isBootstrapAdmin);
      } else {
        // Initial user registration in Firestore
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
          photoURL: firebaseUser.photoURL || '',
          role: isBootstrapAdmin ? 'admin' : 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
        setIsAdmin(isBootstrapAdmin);

        // If bootstrap admin, also create document in admins/{uid}
        if (isBootstrapAdmin) {
          try {
            await setDoc(doc(db, 'admins', firebaseUser.uid), {
              id: firebaseUser.uid,
              email: firebaseUser.email,
              addedAt: new Date().toISOString(),
            });
          } catch (e) {
            console.warn('Admin record write check:', e);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchDonorProfile = async (uid: string) => {
    try {
      const donorRef = doc(db, 'donors', uid);
      const snap = await getDoc(donorRef);
      if (snap.exists()) {
        setDonorProfile({ id: snap.id, ...snap.data() } as DonorProfile);
      } else {
        setDonorProfile(null);
      }
    } catch (error) {
      console.warn('Error fetching donor profile:', error);
      setDonorProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchProfile(currentUser);
        await fetchDonorProfile(currentUser.uid);
      } else {
        setProfile(null);
        setDonorProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Listen for unread notifications in real-time
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }

    const notifQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      notifQuery,
      (snapshot) => {
        let count = 0;
        snapshot.forEach((d) => {
          const data = d.data();
          if (!data.isRead) count += 1;
        });
        setUnreadCount(count);
      },
      (err) => {
        console.warn('Notification listener error:', err.message);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const loginWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await fetchProfile(res.user);
        await fetchDonorProfile(res.user.uid);
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      if (res.user) {
        await fetchProfile(res.user);
        await fetchDonorProfile(res.user.uid);
      }
    } catch (error) {
      console.error('Email Login Error:', error);
      throw error;
    }
  };

  const registerWithEmail = async (email: string, pass: string, name: string) => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      if (res.user) {
        const userRef = doc(db, 'users', res.user.uid);
        const isBootstrapAdmin = email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
        const newProfile: UserProfile = {
          uid: res.user.uid,
          email: res.user.email || email,
          displayName: name || email.split('@')[0],
          role: isBootstrapAdmin ? 'admin' : 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
        setIsAdmin(isBootstrapAdmin);
      }
    } catch (error) {
      console.error('Email Registration Error:', error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setDonorProfile(null);
    setIsAdmin(false);
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user);
  };

  const refreshDonorProfile = async () => {
    if (user) await fetchDonorProfile(user.uid);
  };

  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        donorProfile,
        isAdmin,
        loading,
        unreadCount,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        refreshProfile,
        refreshDonorProfile,
        sendVerificationEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
