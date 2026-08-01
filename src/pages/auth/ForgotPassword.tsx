import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { auth } from "../../lib/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { toast } from "sonner";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, email, {
        url: `${window.location.origin}/login`,
      });
      setSubmitted(true);
    } catch (error: any) {
      console.error(error);
      let errorMessage = "Failed to send reset email";
      if (error.code === 'auth/user-not-found') {
        // For security reasons, you might not want to indicate if a user doesn't exist,
        // but since this is a typical auth implementation, we'll just show generic error or proceed.
        // Actually, Firebase's new default behavior prevents email enumeration, so it might not throw user-not-found.
        errorMessage = "If an account exists, an email will be sent.";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Invalid email address";
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
        <div className="mx-auto w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-6 h-6 text-success" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-2">
          Check your email
        </h2>
        <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
          We've sent a password reset link to your email address. Please check
          your inbox.
        </p>
        <Link to="/login">
          <Button variant="outline" className="w-full h-11 bg-white dark:bg-gray-900">
            Return to sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link
        to="/login"
        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-gray-50 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </Link>

      <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-1">
        Reset your password
      </h2>
      <p className="text-sm text-gray-500 mb-8">
        Enter your email and we'll send you a link to reset your password.
      </p>

      <form
        className="space-y-5"
        onSubmit={handleSubmit}
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              className="pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <Button type="submit" className="w-full h-11" disabled={isLoading}>
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>
    </div>
  );
}
