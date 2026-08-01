import React, { useState, useEffect } from "react";
import { Outlet, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Grid, Layers, CheckSquare, Sparkles, Users, Zap, FileText, AlertCircle } from "lucide-react";
import { Logo } from "../components/brand/Logo";

const MESSAGES = [
  { title: "Build systems.", subtitle: "Not stress." },
  { title: "Small progress.", subtitle: "Every single day." },
  { title: "Great teams execute.", subtitle: "Great leaders focus." },
  { title: "Momentum beats", subtitle: "motivation." },
  { title: "Finish what", subtitle: "matters." },
];

export function AuthLayout() {
  const location = useLocation();
  const { isAuthenticated, isLoading, error, retryAuth } = useAuth();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800 p-4 text-center font-sans">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-4">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50 mb-2">Connection Issue</h2>
        <p className="text-gray-500 mb-6 max-w-md">
          {error.message || "We're having trouble connecting to the server. Please check your internet connection."}
        </p>
        <button onClick={retryAuth} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
          Try Again
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-medium text-gray-500 font-sans">Loading your workspace...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    if (location.pathname === "/force-password-change") {
      // allow
    } else {
      return <Navigate to="/" replace />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 flex font-sans text-gray-900 dark:text-gray-50 selection:bg-primary-100 selection:text-primary-900">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 z-10 bg-gray-50 dark:bg-gray-800">
        <div className="mx-auto w-full max-w-sm lg:w-96">
          <div className="flex flex-col items-center mb-10">
            <Logo className="h-24 md:h-28 w-auto object-contain mb-2" forceLight />
          </div>

          <Outlet />
        </div>
      </div>

      {/* Decorative Right Side */}
      <div className="hidden lg:block relative w-0 flex-1 bg-gray-900 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-primary-900/40 opacity-80" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay" />
        
        {/* Glowing Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse duration-[8000ms]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse duration-[10000ms] delay-1000" />

        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 z-10">
          
          {/* Rotating Message */}
          <div className="h-32 flex items-center justify-center text-center mb-16 relative w-full">
            {MESSAGES.map((msg, idx) => (
              <div 
                key={idx}
                className={`absolute transition-all duration-1000 ease-in-out ${
                  idx === currentMessageIndex 
                    ? 'opacity-100 translate-y-0 scale-100' 
                    : 'opacity-0 translate-y-8 scale-95 pointer-events-none'
                }`}
              >
                <h2 className="text-4xl lg:text-5xl font-bold tracking-tight text-white mb-2 leading-tight">
                  {msg.title}
                </h2>
                <h3 className="text-3xl lg:text-4xl font-medium tracking-tight text-gray-400">
                  {msg.subtitle}
                </h3>
              </div>
            ))}
          </div>

          {/* Premium Glass Info Panel */}
          <div className="w-full max-w-lg bg-white dark:bg-gray-900/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-400">
                  <Layers size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">Projects</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <CheckSquare size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">Tasks</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                  <Sparkles size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">AI Workspace</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Users size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">Teams</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400">
                  <Zap size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">Automation</span>
              </div>
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-white dark:bg-gray-900/5 border border-white/5 hover:bg-white dark:bg-gray-900/10 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-rose-500/20 flex items-center justify-center text-rose-400">
                  <FileText size={20} />
                </div>
                <span className="text-gray-200 font-medium tracking-wide text-sm">Files</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
