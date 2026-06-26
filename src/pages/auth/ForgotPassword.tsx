import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

export function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
        <div className="mx-auto w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-6 h-6 text-success" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">
          Check your email
        </h2>
        <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
          We've sent a password reset link to your email address. Please check
          your inbox.
        </p>
        <Link to="/login">
          <Button variant="outline" className="w-full h-11 bg-white">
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
        className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-1" /> Back
      </Link>

      <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">
        Reset your password
      </h2>
      <p className="text-sm text-gray-500 mb-8">
        Enter your email and we'll send you a link to reset your password.
      </p>

      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="email">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              className="pl-10"
              required
            />
          </div>
        </div>

        <Button type="submit" className="w-full h-11">
          Send reset link
        </Button>
      </form>
    </div>
  );
}
