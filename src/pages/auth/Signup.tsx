import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, User, Key, Building } from "lucide-react";
import { auth, db } from "../../lib/firebase";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { doc, setDoc, collection, addDoc } from "firebase/firestore";
import { toast } from "sonner";

export function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    
    setIsLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Create user profile in Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name: `${firstName} ${lastName}`.trim(),
        email: email,
        jobTitle: "",
        department: "",
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language || "en-US",
        region: (navigator as any).region || navigator.language.split('-')[1] || "US",
        dateFormat: "MM/DD/YYYY",
        timeFormat: "12-hour",
        themePreference: "system",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        emailVerified: false,
        status: "ACTIVE",
        onboardingCompleted: false
      });

      // Create a default workspace for the user
      await addDoc(collection(db, "workspaces"), {
        name: "My Workspace",
        ownerId: userCredential.user.uid,
        members: [userCredential.user.uid],
        plan: "FREE",
        role: "OWNER", // Note: Usually workspace roles are in a separate collection like workspace_members, but we put it here or handle it in WorkspaceContext for simplicity
        createdAt: new Date().toISOString()
      });

      // Send email verification
      await sendEmailVerification(userCredential.user, {
        url: `${window.location.origin}/login`,
      });

      toast.success("Account created! Please check your email to verify your account.");
      navigate("/");
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Failed to create account";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "Email is already registered";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Password is too weak";
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = "Email/Password sign-up is not enabled in the Firebase Console.";
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-2">
          Create your workspace
        </h2>
        <p className="text-sm text-gray-500">
          Start your free 14-day trial. No credit card required.
        </p>
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="firstName">
              First Name
            </label>
            <div className="relative group">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
              <Input
                id="firstName"
                placeholder="Jane"
                className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="lastName">
              Last Name
            </label>
            <div className="relative group">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
              <Input
                id="lastName"
                placeholder="Doe"
                className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">
            Work Email
          </label>
          <div className="relative group">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
            <Input
              id="email"
              type="email"
              placeholder="jane@company.com"
              className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="password">
            Password
          </label>
          <div className="relative group">
            <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <div className="relative group">
            <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400 transition-colors duration-200 group-focus-within:text-primary-500" />
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              className="pl-10 transition-all duration-300 hover:border-gray-400 focus:border-primary-500 focus:ring-primary-500 focus:ring-opacity-50"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
        </div>

        <Button type="submit" className="w-full h-11 mt-4 text-base font-medium transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md" disabled={isLoading}>
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Creating your workspace...</span>
            </div>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary-500 hover:text-primary-600 transition-colors duration-200"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
