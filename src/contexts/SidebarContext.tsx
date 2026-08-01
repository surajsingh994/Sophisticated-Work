import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { db } from "../lib/firebase";
import { doc as fdoc, getDoc as fgetDoc, setDoc as fsetDoc } from "firebase/firestore";

interface SidebarPreferences {
  sectionOrder: string[];
  collapsedSections: string[];
  hiddenModules: string[];
  
  itemOrders: Record<string, string[]>; // section title -> array of item labels
}

const defaultPreferences: SidebarPreferences = {
  sectionOrder: ["WORK", "PINNED", "PROJECTS", "COLLABORATION", "PRODUCTIVITY", "PLATFORM"],
  collapsedSections: [],
  hiddenModules: [],
  
  itemOrders: {
    WORK: ["Dashboard", "Inbox", "My Tasks", "Projects"],
    PINNED: [], // Not populated with items, it uses pinnedProjects
    COLLABORATION: ["Teams", "Files"],
    PRODUCTIVITY: ["AI Workspace", "Automations"],
    PLATFORM: ["Integrations"]
  }
};

interface SidebarContextType {
  preferences: SidebarPreferences;
  updatePreferences: (updates: Partial<SidebarPreferences>) => Promise<void>;
  toggleSectionCollapse: (section: string) => void;
  reorderSection: (startIndex: number, endIndex: number) => void;
  reorderItem: (section: string, startIndex: number, endIndex: number) => void;

  isLoading: boolean;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<SidebarPreferences>(defaultPreferences);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setPreferences(defaultPreferences);
      setIsLoading(false);
      return;
    }

    const loadPrefs = async () => {
      try {
        const docRef = fdoc(db, "userSettings", user.id);
        const docSnap = await fgetDoc(docRef);
        if (docSnap.exists() && docSnap.data().sidebarPreferences) {
          setPreferences({ ...defaultPreferences, ...docSnap.data().sidebarPreferences });
        }
      } catch (e: any) {
        if (!e.message?.includes('offline')) {
          console.error("Failed to load sidebar preferences", e);
        }
      } finally {
        setIsLoading(false);
      }
    };
    loadPrefs();
  }, [user]);

  const savePreferences = async (newPrefs: SidebarPreferences) => {
    if (!user) return;
    setPreferences(newPrefs);
    try {
      await fsetDoc(fdoc(db, "userSettings", user.id), { sidebarPreferences: newPrefs }, { merge: true });
    } catch (e: any) {
      if (!e.message?.includes('offline')) {
        console.error("Failed to save sidebar preferences", e);
      }
    }
  };

  const updatePreferences = async (updates: Partial<SidebarPreferences>) => {
    const newPrefs = { ...preferences, ...updates };
    await savePreferences(newPrefs);
  };

  const toggleSectionCollapse = (section: string) => {
    const isCollapsed = preferences.collapsedSections.includes(section);
    const newCollapsed = isCollapsed 
      ? preferences.collapsedSections.filter(s => s !== section)
      : [...preferences.collapsedSections, section];
    updatePreferences({ collapsedSections: newCollapsed });
  };

  const reorderSection = (startIndex: number, endIndex: number) => {
    const result = Array.from(preferences.sectionOrder);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    updatePreferences({ sectionOrder: result });
  };

  const reorderItem = (section: string, startIndex: number, endIndex: number) => {
    const result = Array.from(preferences.itemOrders[section] || defaultPreferences.itemOrders[section]);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    updatePreferences({ itemOrders: { ...preferences.itemOrders, [section]: result } });
  };



  const value = React.useMemo(() => ({
    preferences,
    updatePreferences,
    toggleSectionCollapse,
    reorderSection,
    reorderItem,
    isLoading
  }), [preferences, isLoading]);

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
}

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within SidebarProvider");
  return context;
};
