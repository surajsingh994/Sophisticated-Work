import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, Key } from "lucide-react";
import { auth } from "../../lib/firebase";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, setPersistence, browserLocalPersistence, browserSessionPersistence, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { logSecurityEvent } from "../../lib/securityLogger";
import { toast } from "sonner";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [userName, setUserName] = useState("");
  const [isDevLoading, setIsDevLoading] = useState(false);
  const navigate = useNavigate();

  const isDevAuth = import.meta.env.DEV && import.meta.env.VITE_DEVELOPMENT_AUTH === 'true';

  const handleDevLogin = async () => {
    setIsDevLoading(true);
    const devEmail = "admin@sophisticatedwork.local";
    const devPassword = "Admin@123456";

    try {
      await setPersistence(auth, browserLocalPersistence);
      try {
        await signInWithEmailAndPassword(auth, devEmail, devPassword);
      } catch (err: any) {
        if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
          // Create the dev user
          const userCred = await createUserWithEmailAndPassword(auth, devEmail, devPassword);
          const userDocRef = doc(db, "users", userCred.user.uid);
          await setDoc(userDocRef, {
            name: "Developer Admin",
            email: devEmail,
            role: "Workspace Owner",
            status: "Active",
            verified: true,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language || "en-US",
            themePreference: "system",
          });
        } else {
          throw err;
        }
      }
      
      const userId = auth.currentUser!.uid;

      // Ensure the user doc exists (in case it wasn't created properly)
      const userDocRef = doc(db, "users", userId);
      let userDocSnap = await getDoc(userDocRef);
      if (!userDocSnap.exists()) {
         await setDoc(userDocRef, {
            name: "Developer Admin",
            email: devEmail,
            role: "Workspace Owner",
            status: "Active",
            verified: true,
            timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language || "en-US",
            themePreference: "system",
          });
          userDocSnap = await getDoc(userDocRef);
      }


      setUserName(userDocSnap.data()?.name || "Developer Admin");
      setIsSuccess(true);
      if (userDocSnap.exists() && userDocSnap.data().requiresPasswordChange) {
        setTimeout(() => navigate("/force-password-change"), 2000);
      } else {
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (error: any) {
      logSecurityEvent("LOGIN_FAILURE", "user", email, email, "FAILURE", error.message || "Login failed", "unknown", email);
      console.error(error);
      if (error.code === 'auth/operation-not-allowed') {
        toast.error("Email/Password auth is disabled. Please enable it in the Firebase Console (Authentication > Sign-in method) to use Development Mode.");
      } else {
        toast.error("Failed to login as dev admin: " + error.message);
      }
      setIsDevLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      
      const userDocRef = doc(db, "users", userCred.user.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      if (userDocSnap.exists() && userDocSnap.data().name) {
        setUserName(userDocSnap.data().name);
      } else {
        setUserName(userCred.user.email?.split('@')?.[0] || "there");
      }
      
      setIsSuccess(true);
      if (userDocSnap.exists() && userDocSnap.data().requiresPasswordChange) {
        setTimeout(() => navigate("/force-password-change"), 2000);
      } else {
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Failed to log in";
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMessage = "Invalid email or password";
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = "Too many failed login attempts. Please try again later.";
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = "Email/Password sign-in is not enabled in the Firebase Console.";
      }
      toast.error(errorMessage);
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      
      const userDocRef = doc(db, "users", userCred.user.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      if (userDocSnap.exists() && userDocSnap.data().name) {
        setUserName(userDocSnap.data().name);
      } else {
        setUserName(userCred.user.displayName || userCred.user.email?.split('@')?.[0] || "there");
      }
      
      setIsSuccess(true);
      if (userDocSnap.exists() && userDocSnap.data().requiresPasswordChange) {
        setTimeout(() => navigate("/force-password-change"), 2000);
      } else {
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code !== 'auth/popup-closed-by-user') {
        toast.error("Failed to log in with Google");
      }
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center space-y-6 min-h-[400px] animate-in fade-in duration-700">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 mb-2">
          <svg className="w-8 h-8 animate-pop" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 text-center">
          Welcome back, <br/><span className="text-primary-600">{userName}</span>
        </h2>
        <div className="flex items-center space-x-3 text-gray-500">
          <div className="w-4 h-4 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm font-medium">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-2">
          Welcome back.
        </h2>
        <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
          Ready to build something extraordinary?
        </h3>
        <p className="text-sm text-gray-500">
          Sign in to access your workspace and continue where you left off.
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
              htmlFor="password"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary-500 hover:text-primary-600 transition-colors duration-200"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex items-center">
          <input
            id="remember-me"
            name="remember-me"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-primary-600 focus:ring-primary-600 transition-colors duration-200 cursor-pointer"
          />
          <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 dark:text-gray-50 cursor-pointer">
            Remember me
          </label>
        </div>

        <Button type="submit" className="w-full h-11 text-base font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md" disabled={isLoading}>
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Loading your workspace...</span>
            </div>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="mt-8">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200 dark:border-gray-700" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-gray-50 dark:bg-gray-800 px-3 text-gray-500 font-medium tracking-wide">
              Or continue with
            </span>
          </div>
        </div>

        <div className="mt-6">
          <Button
            variant="outline"
            className="w-full bg-white dark:bg-gray-900 h-11 text-base font-medium transition-all duration-300 hover:bg-gray-50 dark:bg-gray-800 hover:shadow-sm"
            type="button"
            onClick={handleGoogleLogin}
          >
            Google
          </Button>
        </div>
        
        {isDevAuth && (
          <div className="mt-4">
            <Button
              variant="secondary"
              className="w-full h-11 bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-200"
              type="button"
              onClick={handleDevLogin}
              disabled={isDevLoading}
            >
              {isDevLoading ? (
                <div className="w-5 h-5 border-2 border-amber-900/30 border-t-amber-900 rounded-full animate-spin" />
              ) : (
                "Login as Development Admin"
              )}
            </Button>
          </div>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-gray-500">
        Don't have an account?{" "}
        <Link
          to="/signup"
          className="font-semibold text-primary-500 hover:text-primary-600"
        >
          Sign up for free
        </Link>
      </p>
    </div>
  );
}
