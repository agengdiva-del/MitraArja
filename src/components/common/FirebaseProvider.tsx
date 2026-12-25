import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider, isFallbackMode, testConnection } from '../../lib/firebase';
import { loadUserProfile, saveUserProfile } from '../../lib/firestoreService';
import { UserProfile, UserRole } from '../../types';

interface FirebaseContextValue {
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  isMockMode: boolean;
  authError: string | null;
  signInWithGoogle: (preferredRole?: UserRole) => Promise<UserProfile | null>;
  signOutFirebase: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  authReady: false,
  firebaseUser: null,
  profile: null,
  isMockMode: true,
  authError: null,
  signInWithGoogle: async () => null,
  signOutFirebase: async () => {},
  clearAuthError: () => {},
});

export const useFirebaseAuth = () => useContext(FirebaseContext);

export const FirebaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isMockMode, setIsMockMode] = useState<boolean>(isFallbackMode);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (isFallbackMode || !auth) {
      setIsMockMode(true);
      setAuthReady(true);
      return;
    }

    testConnection().then((ok) => {
      if (!ok) setIsMockMode(true);
    });

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        const existing = await loadUserProfile(fbUser.uid);
        if (existing) {
          setProfile(existing);
        } else {
          const freshProfile: UserProfile = {
            id: fbUser.uid,
            name: fbUser.displayName || 'Warga Arjawinangun',
            email: fbUser.email || '',
            phone: fbUser.phoneNumber || '',
            avatar:
              fbUser.photoURL ||
              'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
            role: 'customer',
            status: 'active',
            points: 0,
            referralCode: `AWD-${fbUser.uid.slice(0, 6).toUpperCase()}`,
            address: '',
            district: 'Jungjang, Arjawinangun',
            createdAt: new Date().toISOString().split('T')[0],
            credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
          };
          await saveUserProfile(freshProfile);
          setProfile(freshProfile);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  const signInWithGoogle = useCallback(async (preferredRole: UserRole = 'customer'): Promise<UserProfile | null> => {
    setAuthError(null);
    if (isFallbackMode || !auth) {
      setAuthError('Mode lokal aktif: kunci Firebase belum terhubung di perangkat ini.');
      return null;
    }
    const safeRole: UserRole = preferredRole === 'admin' ? 'customer' : preferredRole;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const existing = await loadUserProfile(fbUser.uid);
      if (existing) {
        setProfile(existing);
        return existing;
      }
      const newProfile: UserProfile = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Warga Arjawinangun',
        email: fbUser.email || '',
        phone: fbUser.phoneNumber || '',
        avatar:
          fbUser.photoURL ||
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        role: safeRole,
        status: 'active',
        points: 0,
        referralCode: `AWD-${fbUser.uid.slice(0, 6).toUpperCase()}`,
        address: '',
        district: 'Jungjang, Arjawinangun',
        createdAt: new Date().toISOString().split('T')[0],
        credibilityScore: { plus: 100, minus: 0, totalScore: 100 },
      };
      await saveUserProfile(newProfile);
      setProfile(newProfile);
      return newProfile;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('Domain belum diotorisasi di Firebase Console. Anda tetap bisa masuk sebagai tamu atau akun lokal.');
      } else {
        setAuthError('Login Google belum berhasil. Silakan coba lagi atau gunakan mode lokal.');
      }
      return null;
    }
  }, []);

  const signOutFirebase = useCallback(async () => {
    setAuthError(null);
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        // ignore sign out error
      }
    }
    setProfile(null);
    setFirebaseUser(null);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isMockMode,
        authError,
        signInWithGoogle,
        signOutFirebase,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};
