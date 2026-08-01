import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Key } from "lucide-react";
import { auth, db } from "../../lib/firebase";
import { updatePassword } from "firebase/auth";
import { doc, updateDoc } from "firebase/firestore";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";

export function ForcePasswordChange() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    
    if (!auth.currentUser || !user) {
      toast.error("You must be logged in to change your password.");
      return;
    }

    setIsLoading(true);
    try {
      await updatePassword(auth.currentUser, password);
      
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, {
        requiresPasswordChange: false,
        updatedAt: new Date().toISOString()
      });
      
      toast.success("Password updated successfully");
      navigate("/");
    } catch (error: any) {
      console.error("Error updating password:", error);
      // Sometimes updating password requires a recent login
      if (error.code === 'auth/requires-recent-login') {
        toast.error("Security requirement: Please sign out, sign in again, and try immediately.");
      } else {
        toast.error(error.message || "Failed to update password");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-1">
        Change Password Required
      </h2>
      <p className="text-sm text-gray-500 mb-8">
        For your security, please change your temporary password before continuing.
      </p>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="password">
            New Password
          </label>
          <div className="relative">
            <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="pl-10"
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
          <div className="relative">
            <Key className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              className="pl-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
        </div>

        <Button type="submit" className="w-full h-11" disabled={isLoading}>
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Change Password & Continue"
          )}
        </Button>
      </form>
    </div>
  );
}
