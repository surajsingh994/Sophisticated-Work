import React, { createContext, useContext, useState, useEffect } from "react";
import type { User } from "../types";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc, setDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { logSecurityEvent } from "../lib/securityLogger";

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isEmailVerified: boolean;
  error: Error | null;
  retryAuth: () => void;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const retryAuth = () => {
    setIsLoading(true);
    setError(null);
    setRetryCount(prev => prev + 1);
  };

  useEffect(() => {
    let unsubscribeSnapshot: () => void;
    let timeoutId: NodeJS.Timeout;

    const startAuthTimeout = () => {
      timeoutId = setTimeout(() => {
        setIsLoading(false);
        setError(new Error("Authentication timeout (auth state). Please check your network connection and try again."));
        console.error("Auth initialization timed out after 10 seconds (auth state).");
      }, 10000); // 10 second timeout
    };

    const startFirestoreTimeout = () => {
      timeoutId = setTimeout(() => {
        setIsLoading(false);
        setError(new Error("Authentication timeout (user profile). Please check your network connection and try again."));
        console.error("Auth initialization timed out after 10 seconds (user profile).");
      }, 10000); // 10 second timeout
    };

    startAuthTimeout();

    console.info(`[Startup] ${Date.now()} Authentication Started`);
    
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      clearTimeout(timeoutId);
      
      if (firebaseUser) {
        console.info(`[Startup] Authentication complete`);
        setIsEmailVerified(firebaseUser.emailVerified);
        
        // Start a new timeout for Firestore profile fetch
        startFirestoreTimeout();
        
        const userDocRef = doc(db, "users", firebaseUser.uid);
        
        if (unsubscribeSnapshot) unsubscribeSnapshot();
        
        unsubscribeSnapshot = onSnapshot(userDocRef, { includeMetadataChanges: true }, (docSnap) => {
          clearTimeout(timeoutId);
          let userData: any;
          if (docSnap.exists()) {
            userData = { id: firebaseUser.uid, ...docSnap.data() };
          } else {
            userData = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || "User",
              email: firebaseUser.email || "",
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              language: navigator.language || "en-US",
              themePreference: "system",
            };
          }

          // SUPER ADMIN OVERRIDE
          if (userData.email === "admin@sophisticatedwork.local" || userData.email === "marketing@sm-agency.in" || userData.email === "surajsingh994@gmail.com") {
            userData.role = "workspace_owner";
            userData.permissionLevel = "super_admin";
            userData.isWorkspaceOwner = true;
            userData.isSystemAdmin = true;
            
            // Sync to Firestore if missing so it reflects globally in member lists
            if (docSnap.exists() && (!docSnap.data().isSystemAdmin || docSnap.data().role !== "workspace_owner")) {
              updateDoc(userDocRef, {
                role: "workspace_owner",
                permissionLevel: "super_admin",
                isWorkspaceOwner: true,
                isSystemAdmin: true
              }).catch(err => console.error("Failed to sync super admin status", err));
            } else if (!docSnap.exists()) {
              setDoc(userDocRef, userData).catch(err => console.error("Failed to write super admin doc", err));
            }
          }

          setUser(userData as User);
          console.info(`[Startup] User loaded`);
          setIsLoading(false);
        }, (err) => {
          clearTimeout(timeoutId);
          console.error("Error fetching user profile:", err);
          setError(err);
          setIsLoading(false);
        });
      } else {
        if (unsubscribeSnapshot) unsubscribeSnapshot();
        setUser(null);
        setIsEmailVerified(false);
        setIsLoading(false);
      }
    });

    return () => {
      clearTimeout(timeoutId);
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [retryCount]);

  const logout = async () => {
    try {
      if (user) {
        await logSecurityEvent("LOGOUT", "user", user.id, user.name || user.email, "SUCCESS", "User logged out", user.id, user.name || user.email);
      }
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, "users", user.id);
      
      const firestoreUpdates = {
        ...updates,
        updatedAt: new Date().toISOString(),
        updatedBy: user.id
      };
      await setDoc(userDocRef, firestoreUpdates, { merge: true });

      if (auth.currentUser) {
        const { updateProfile: updateFirebaseAuthProfile } = await import("firebase/auth");
        const authUpdates: any = {};
        if (updates.displayName !== undefined) authUpdates.displayName = updates.displayName;
        else if (updates.name !== undefined) authUpdates.displayName = updates.name;
        
        if (updates.avatarUrl !== undefined) authUpdates.photoURL = updates.avatarUrl;
        
        if (Object.keys(authUpdates).length > 0) {
          await updateFirebaseAuthProfile(auth.currentUser, authUpdates);
        }
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      throw error;
    }
  };

  const deleteAccount = async () => {
    if (!auth.currentUser || !user) return;
    try {
      // Clean up Firestore data (e.g. user doc)
      // For a real production app, we might want a Cloud Function to clean up all user data securely
      const userDocRef = doc(db, "users", user.id);
      
      // We can only delete the auth user on the client, and maybe soft delete or trigger cloud function
      await setDoc(userDocRef, {
        status: "DELETED",
        deletedAt: new Date().toISOString()
      }, { merge: true });

      await auth.currentUser.delete();
      setUser(null);
    } catch (error) {
      console.error("Error deleting account:", error);
      throw error;
    }
  };

  // ARCHITECTURE: Logout All Devices
  // This requires Firebase Admin SDK in a Cloud Function to revoke refresh tokens.
  // Example: admin.auth().revokeRefreshTokens(uid)
  const logoutAllDevices = async () => {
    console.info("To implement logoutAllDevices, call a Cloud Function that revokes refresh tokens.");
    await logout();
  };

  const value = React.useMemo(() => ({
    user,
    isAuthenticated: !!user,
    isLoading,
    isEmailVerified,
    error,
    retryAuth,
    logout,
    logoutAllDevices,
    updateProfile,
    deleteAccount
  }), [user, isLoading, isEmailVerified, error]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error(new Error().stack); throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
