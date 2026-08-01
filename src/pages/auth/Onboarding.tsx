import React, { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useAuth } from "../../contexts/AuthContext";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import { 
  CheckCircle2, 
  Building, 
  Users, 
  Target, 
  Rocket, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Mail, 
  Briefcase,
  Layers,
  Palette
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function Onboarding() {
  const { user, isAuthenticated, isLoading, updateProfile } = useAuth();
  const { completeOnboardingStep } = useProductGrowth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Form State
  const [formData, setFormData] = useState({
    jobTitle: "",
    department: "",
    workspaceName: "",
    teamName: "",
    projectName: "",
    inviteEmails: "",
    aiEnabled: true,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-800">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.onboardingCompleted) {
    return <Navigate to="/" replace />;
  }

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleComplete = async () => {
    if (user) {
      await updateProfile({
        jobTitle: formData.jobTitle,
        department: formData.department,
        onboardingCompleted: true,
      });
      // Optionally track completion in GrowthContext too
      await completeOnboardingStep("welcome");
      await completeOnboardingStep("setup");
      await completeOnboardingStep("project");
      await completeOnboardingStep("team");
      await completeOnboardingStep("profile");
      navigate("/");
    }
  };

  const steps = [
    { id: 1, title: "Profile", icon: <Users className="w-5 h-5" /> },
    { id: 2, title: "Workspace", icon: <Building className="w-5 h-5" /> },
    { id: 3, title: "Team", icon: <Layers className="w-5 h-5" /> },
    { id: 4, title: "Project", icon: <Target className="w-5 h-5" /> },
    { id: 5, title: "AI Setup", icon: <Sparkles className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-2xl">
        {/* Progress Bar */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            {steps.map((s) => (
              <div key={s.id} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  step >= s.id ? "bg-primary-600 text-white shadow-lg shadow-primary-500/20" : "bg-gray-200 text-gray-400"
                }`}>
                  {step > s.id ? <CheckCircle2 className="w-5 h-5" /> : s.icon}
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${
                  step >= s.id ? "text-primary-600" : "text-gray-400"
                }`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(step / steps.length) * 100}%` }}
              className="h-full bg-primary-600"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 min-h-[460px] flex flex-col">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-6">
                  <Briefcase className="w-8 h-8 text-primary-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">Welcome, {user?.name?.split(' ')?.[0]}!</h2>
                <p className="text-gray-500 mb-8">Let's start by personalizing your experience.</p>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Your Role</label>
                    <Input 
                      placeholder="e.g. Chief Product Officer" 
                      value={formData.jobTitle}
                      onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Department</label>
                    <Input 
                      placeholder="e.g. Product Growth" 
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="h-12 rounded-xl"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                  <Building className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">Workspace Setup</h2>
                <p className="text-gray-500 mb-8">Every organization needs a digital home.</p>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Workspace Name</label>
                    <Input 
                      placeholder="e.g. Sophisticated Work Inc." 
                      value={formData.workspaceName}
                      onChange={(e) => setFormData({ ...formData, workspaceName: e.target.value })}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="p-4 bg-blue-50/50 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-xl border border-blue-100 flex items-center justify-center">
                      <Palette className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-blue-900">Brand Identity</p>
                      <p className="text-xs text-blue-700">You can customize colors and logos later in settings.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-6">
                  <Users className="w-8 h-8 text-purple-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">Create Your First Team</h2>
                <p className="text-gray-500 mb-8">Collaboration is at the heart of everything we do.</p>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Team Name</label>
                    <Input 
                      placeholder="e.g. Product Development" 
                      value={formData.teamName}
                      onChange={(e) => setFormData({ ...formData, teamName: e.target.value })}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Invite Members (Optional)</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input 
                        placeholder="emails separated by commas..." 
                        value={formData.inviteEmails}
                        onChange={(e) => setFormData({ ...formData, inviteEmails: e.target.value })}
                        className="h-12 pl-12 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mb-6">
                  <Target className="w-8 h-8 text-orange-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">Launch a Project</h2>
                <p className="text-gray-500 mb-8">What's the first big goal you're working on?</p>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Project Name</label>
                    <Input 
                      placeholder="e.g. Q3 Strategic Roadmap" 
                      value={formData.projectName}
                      onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                      className="h-12 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-primary-100 bg-primary-50/30 rounded-2xl flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary-600" />
                      <span className="text-sm font-bold text-primary-900">Kanban Board</span>
                    </div>
                    <div className="p-4 border border-gray-100 rounded-2xl flex items-center gap-3 opacity-50">
                      <Target className="w-5 h-5 text-gray-400" />
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">List View</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-6">
                  <Sparkles className="w-8 h-8 text-amber-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-50 mb-2">AI-Powered Experience</h2>
                <p className="text-gray-500 mb-8">Supercharge your productivity with our advanced AI assistant.</p>
                
                <div className="space-y-6">
                  <div 
                    onClick={() => setFormData({ ...formData, aiEnabled: !formData.aiEnabled })}
                    className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex items-center gap-6 ${
                      formData.aiEnabled ? "border-amber-400 bg-amber-50" : "border-gray-100 bg-white dark:bg-gray-900"
                    }`}
                  >
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                      formData.aiEnabled ? "bg-white dark:bg-gray-900 text-amber-600 shadow-sm" : "bg-gray-50 dark:bg-gray-800 text-gray-400"
                    }`}>
                      <Sparkles className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 dark:text-gray-50 mb-1 text-lg">Enable Gemini AI Assistance</h4>
                      <p className="text-sm text-gray-500">Auto-summarization, proactive task generation, and smart writing assistance.</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      formData.aiEnabled ? "border-amber-500 bg-amber-500" : "border-gray-300 dark:border-gray-600"
                    }`}>
                      {formData.aiEnabled && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                  <p className="text-center text-xs text-gray-400">
                    Our AI is enterprise-grade and respects all security and privacy protocols.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-10 pt-8 border-t border-gray-100 flex items-center justify-between">
            {step > 1 ? (
              <Button variant="ghost" onClick={handleBack} className="text-gray-400 hover:text-gray-900 dark:text-gray-50 flex items-center gap-2 font-bold uppercase tracking-widest text-[10px]">
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={handleComplete} className="text-gray-400 hover:text-gray-900 dark:text-gray-50 font-bold uppercase tracking-widest text-[10px]">
                Skip for now
              </Button>
              {step < steps.length ? (
                <Button onClick={handleNext} className="h-12 px-8 rounded-xl bg-primary-600 hover:bg-primary-700 flex items-center gap-2 shadow-lg shadow-primary-500/20">
                  Next Step <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleComplete} className="h-12 px-8 rounded-xl bg-gray-900 hover:bg-gray-800 text-white flex items-center gap-2 shadow-xl shadow-gray-900/20">
                  Launch Platform <Rocket className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
