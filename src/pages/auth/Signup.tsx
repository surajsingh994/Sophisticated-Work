import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Mail, User, Building } from "lucide-react";

export function Signup() {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">
        Create your workspace
      </h2>
      <p className="text-sm text-gray-500 mb-8">
        Start your free 14-day trial. No credit card required.
      </p>

      <form className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="name">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="name"
              placeholder="Jane Doe"
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700" htmlFor="email">
            Work Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="email"
              type="email"
              placeholder="jane@company.com"
              className="pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            className="text-sm font-medium text-gray-700"
            htmlFor="company"
          >
            Company Name
          </label>
          <div className="relative">
            <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              id="company"
              placeholder="Acme Inc."
              className="pl-10"
              required
            />
          </div>
        </div>

        <Button type="button" className="w-full h-11 mt-2">
          Continue
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-primary-500 hover:text-primary-600"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
