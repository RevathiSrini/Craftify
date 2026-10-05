import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    fullName: string,
    phone: string,
    role: UserRole,
    bio?: string,
    profilePic?: string
  ) => Promise<void>;
  loginWithGoogle: (roleForNewUser?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileDetails: (details: Partial<UserProfile>) => Promise<void>;
  deleteUserAccount: (passwordForReauth?: string) => Promise<void>;
  addToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (title: string, message: string, type: 'success' | 'error' | 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (fUser) => {
      setFirebaseUser(fUser);
      if (fUser) {
        try {
          const userDocRef = doc(db, 'users', fUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            setUser(userDocSnap.data() as UserProfile);
          } else {
            // User registered with Google but didn't have a profile yet
            const fallbackProfile: UserProfile = {
              uid: fUser.uid,
              email: fUser.email || '',
              fullName: fUser.displayName || 'Artisan Enthusiast',
              phone: fUser.phoneNumber || '',
              role: 'buyer', // Default to buyer
              profilePic: fUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
              status: 'approved',
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, fallbackProfile);
            setUser(fallbackProfile);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      addToast("Welcome back!", "Successfully signed in to Craftify.", "success");
    } catch (error: any) {
      addToast("Authentication failed", error.message || "Invalid credentials.", "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (
    email: string,
    password: string,
    fullName: string,
    phone: string,
    role: UserRole,
    bio: string = '',
    profilePic: string = ''
  ) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      
      const newProfile: UserProfile = {
        uid,
        email,
        fullName,
        phone,
        role,
        bio,
        profilePic: profilePic || `https://images.unsplash.com/photo-${role === 'seller' ? '1507003211169-0a1dd7228f2d' : '1535713875002-d1d0cf377fde'}?auto=format&fit=crop&w=150&q=80`,
        status: role === 'seller' ? 'pending' : 'approved', // Sellers must be approved by admin
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', uid), newProfile);
      setUser(newProfile);
      addToast(
        "Account created!",
        role === 'seller' 
          ? "Your seller account is pending administrator approval." 
          : "Successfully registered on Craftify.",
        "success"
      );
    } catch (error: any) {
      addToast("Registration failed", error.message || "Could not register account.", "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async (roleForNewUser: UserRole = 'buyer') => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const fUser = result.user;
      
      const userDocRef = doc(db, 'users', fUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      if (!userDocSnap.exists()) {
        const newProfile: UserProfile = {
          uid: fUser.uid,
          email: fUser.email || '',
          fullName: fUser.displayName || 'Artisan Enthusiast',
          phone: fUser.phoneNumber || '',
          role: roleForNewUser,
          profilePic: fUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          status: roleForNewUser === 'seller' ? 'pending' : 'approved',
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, newProfile);
        setUser(newProfile);
        addToast("Welcome!", "Signed in successfully with Google.", "success");
      } else {
        const existing = userDocSnap.data() as UserProfile;
        setUser(existing);
        addToast("Welcome back!", `Signed in as ${existing.fullName}.`, "success");
      }
    } catch (error: any) {
      addToast("Google sign in failed", error.message || "Google authentication canceled.", "error");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      addToast("Logged out", "You have been logged out of Craftify.", "info");
    } catch (error: any) {
      addToast("Logout failed", error.message || "Failed to log out.", "error");
    } finally {
      setLoading(false);
    }
  };

  const updateProfileDetails = async (details: Partial<UserProfile>) => {
    if (!firebaseUser) return;
    try {
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      await updateDoc(userDocRef, details);
      setUser((prev) => prev ? { ...prev, ...details } : null);
      addToast("Profile updated", "Your profile details were updated successfully.", "success");
    } catch (error: any) {
      addToast("Update failed", error.message || "Failed to update profile details.", "error");
      throw error;
    }
  };

  const deleteUserAccount = async (passwordForReauth?: string) => {
    const fUser = auth.currentUser;
    if (!fUser) return;
    try {
      if (passwordForReauth && fUser.email) {
        const credential = EmailAuthProvider.credential(fUser.email, passwordForReauth);
        await reauthenticateWithCredential(fUser, credential);
      }
      
      const uid = fUser.uid;
      await deleteDoc(doc(db, 'users', uid));
      await deleteUser(fUser);
      setUser(null);
      setFirebaseUser(null);
      addToast("Account deleted", "Your Craftify account has been permanently closed.", "info");
    } catch (error: any) {
      addToast("Deletion failed", error.message || "Reauthentication required for account deletion.", "error");
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        user,
        loading,
        login,
        signup,
        loginWithGoogle,
        logout,
        updateProfileDetails,
        deleteUserAccount,
        addToast,
        toasts,
        removeToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
