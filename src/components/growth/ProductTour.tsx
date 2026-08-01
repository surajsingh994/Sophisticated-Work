
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight, X, Sparkles } from "lucide-react";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";

interface TourStep {
  target: string;
  title: string;
  content: string;
  position: "top" | "bottom" | "left" | "right";
}

const TOUR_STEPS: TourStep[] = [
  {
    target: "sidebar-home",
    title: "Welcome to your Dashboard",
    content: "This is your command center. Track your tasks, projects, and team activity at a glance.",
    position: "right",
  },
  {
    target: "sidebar-projects",
    title: "Manage Projects",
    content: "Organize your work into projects. Use Kanban, List, or Timeline views to stay on track.",
    position: "right",
  },
  {
    target: "ai-trigger",
    title: "AI Assistant",
    content: "Need help? Our AI can summarize tasks, draft responses, and automate your workflow.",
    position: "left",
  },
  {
    target: "global-search",
    title: "OmniSearch",
    content: "Find anything instantly. Tasks, files, members, and documentation are just a keystroke away.",
    position: "bottom",
  },
  {
    target: "user-menu",
    title: "Your Account",
    content: "Manage your profile, preferences, and workspace settings here.",
    position: "bottom",
  },
];

export function ProductTour() {
  const { onboarding, skipOnboarding } = useProductGrowth();
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only show tour if onboarding is completed but tour is not
    if (onboarding && !onboarding.isTourCompleted) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [onboarding]);

  useEffect(() => {
    if (!isVisible) return;

    const updateRect = () => {
      const el = document.querySelector(`[data-tour="${TOUR_STEPS[currentStep].target}"]`);
      if (el) {
        setTargetRect(el.getBoundingClientRect());
      }
    };

    updateRect();
    window.addEventListener("resize", updateRect);
    return () => window.removeEventListener("resize", updateRect);
  }, [currentStep, isVisible]);

  if (!isVisible || !targetRect) return null;

  const step = TOUR_STEPS[currentStep];

  const getPositionStyles = () => {
    const gap = 12;
    switch (step.position) {
      case "top":
        return { bottom: window.innerHeight - targetRect.top + gap, left: targetRect.left + targetRect.width / 2 };
      case "bottom":
        return { top: targetRect.bottom + gap, left: targetRect.left + targetRect.width / 2 };
      case "left":
        return { top: targetRect.top + targetRect.height / 2, right: window.innerWidth - targetRect.left + gap };
      case "right":
        return { top: targetRect.top + targetRect.height / 2, left: targetRect.right + gap };
    }
  };

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(s => s - 1);
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    skipOnboarding();
  };

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Backdrop with hole */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px]" 
        style={{
          clipPath: `polygon(
            0% 0%, 0% 100%, 
            ${targetRect.left}px 100%, 
            ${targetRect.left}px ${targetRect.top}px, 
            ${targetRect.right}px ${targetRect.top}px, 
            ${targetRect.right}px ${targetRect.bottom}px, 
            ${targetRect.left}px ${targetRect.bottom}px, 
            ${targetRect.left}px 100%, 
            100% 100%, 100% 0%
          )`
        }}
      />

      {/* Tooltip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        style={{
          position: "absolute",
          ...getPositionStyles(),
          transform: step.position === "top" || step.position === "bottom" ? "translateX(-50%)" : "translateY(-50%)",
        }}
        className="pointer-events-auto w-80 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 p-6"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary-50 text-primary-600">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Step {currentStep + 1} of {TOUR_STEPS.length}
            </span>
          </div>
          <button onClick={handleComplete} className="text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-2">{step.title}</h3>
        <p className="text-sm text-gray-500 leading-relaxed mb-6">{step.content}</p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
          <button 
            onClick={handleComplete}
            className="text-xs font-bold text-gray-400 hover:text-gray-600 dark:text-gray-400 uppercase tracking-widest"
          >
            Skip Tour
          </button>
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <Button variant="ghost" size="sm" onClick={handleBack} className="p-2 h-8">
                <ChevronLeft className="w-4 h-4" />
              </Button>
            )}
            <Button size="sm" onClick={handleNext} className="bg-primary-600 hover:bg-primary-700 h-8 px-4 font-bold">
              {currentStep === TOUR_STEPS.length - 1 ? "Finish" : "Next"} 
              {currentStep < TOUR_STEPS.length - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </div>

        {/* Arrow */}
        <div 
          className={`absolute w-3 h-3 bg-white dark:bg-gray-900 border-gray-100 rotate-45 ${
            step.position === "top" ? "-bottom-1.5 left-1/2 -translate-x-1/2 border-b border-r" :
            step.position === "bottom" ? "-top-1.5 left-1/2 -translate-x-1/2 border-t border-l" :
            step.position === "left" ? "-right-1.5 top-1/2 -translate-y-1/2 border-t border-r" :
            "-left-1.5 top-1/2 -translate-y-1/2 border-b border-l"
          }`}
        />
      </motion.div>
    </div>
  );
}
