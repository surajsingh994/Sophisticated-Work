import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { db } from "../lib/firebase";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { toast } from "sonner";

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  density: "comfortable" | "compact" | "spacious";
  sidebarBehavior: "default" | "collapsed" | "hover";
  language: string;
  timeZone: string;
  dateFormat: string;
  timeFormat: string;
  region: string;
  pinnedProjects: string[];
  layout?: {
    myTasks?: {
      sectionOrder?: string[];
    };
    [key: string]: any;
  };
}

const defaultPreferences: UserPreferences = {
  theme: "system",
  density: "comfortable",
  sidebarBehavior: "default",
  language: "en-US",
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  dateFormat: "MM/DD/YYYY",
  timeFormat: "12-hour",
  region: "US",
  pinnedProjects: [],
};

interface PreferenceContextType {
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  isLoading: boolean;
}

const PreferenceContext = createContext<PreferenceContextType | undefined>(undefined);

export function PreferenceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setPreferences(defaultPreferences);
      setIsLoading(false);
      return;
    }

    const docRef = doc(db, "userPreferences", user.id);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setPreferences({ ...defaultPreferences, ...docSnap.data() });
      } else {
        // Fallback to older AuthContext preferences if not set in new doc yet
        const fallbackPreferences: UserPreferences = {
          theme: user.themePreference || "system",
          density: user.layoutDensity || "comfortable",
          sidebarBehavior: user.sidebarBehavior || "default",
          language: user.language || "en-US",
          timeZone: user.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
          dateFormat: user.dateFormat || "MM/DD/YYYY",
          timeFormat: user.timeFormat || "12-hour",
          region: user.region || "US",
          pinnedProjects: (user as any).pinnedProjects || [],
        };
        setPreferences(fallbackPreferences);
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Failed to subscribe to preferences:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Apply Preferences to DOM
  useEffect(() => {
    if (isLoading) return;

    const root = document.documentElement;

    // Transition smoothly
    root.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Theme
    root.classList.remove("light", "dark");
    if (preferences.theme === "dark") {
      root.classList.add("dark");
    } else if (preferences.theme === "light") {
      root.classList.add("light");
    } else {
      // System
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        root.classList.add("dark");
      } else {
        root.classList.add("light");
      }
    }

    // Listen for system theme changes if set to system
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      if (preferences.theme === "system") {
        root.classList.remove("light", "dark");
        root.classList.add(e.matches ? "dark" : "light");
      }
    };
    if (preferences.theme === "system") {
      mediaQuery.addEventListener("change", handleChange);
    }

    // Density - we use html font-size to scale all rem values globally!
    root.classList.remove("density-compact", "density-comfortable", "density-spacious");
    root.classList.add(`density-${preferences.density}`);

    if (preferences.density === "compact") {
      root.style.fontSize = "14px";
    } else if (preferences.density === "spacious") {
      root.style.fontSize = "18px";
    } else {
      root.style.fontSize = "16px";
    }

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
      // clean up transition
      setTimeout(() => {
        root.style.transition = '';
      }, 300);
    };
  }, [preferences, isLoading]);

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    if (!user) return;
    
    // Optimistic update
    const newPrefs = { ...preferences, ...updates };
    setPreferences(newPrefs);
    
    try {
      await setDoc(doc(db, "userPreferences", user.id), newPrefs, { merge: true });
      toast.success("Preference Saved", { duration: 1000 });
    } catch (e: any) {
      if (!e.message?.includes("offline")) {
        console.error("Failed to save preferences", e);
        toast.error("Unable to save preferences. Retry.");
        // Revert on failure (we would need to keep track of previous state, but we rely on snapshot to sync it back)
      }
    }
  };

  const value = React.useMemo(() => ({ preferences, updatePreferences, isLoading }), [preferences, isLoading]);

  return (
    <PreferenceContext.Provider value={value}>
      {children}
    </PreferenceContext.Provider>
  );
}

export const usePreferences = () => {
  const context = useContext(PreferenceContext);
  if (!context) throw new Error("usePreferences must be used within PreferenceProvider");
  return context;
};
