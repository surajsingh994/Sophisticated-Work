import React, { useState, useEffect } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { useAuth } from "../contexts/AuthContext";
import { usePreferences } from "../contexts/PreferenceContext";
import { useExecutionDelight } from "../contexts/ExecutionDelightContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { useAdmin } from "../contexts/AdminContext";
import { WorkspaceMembers } from "../components/WorkspaceMembers";
import { WorkspaceArchiveModal } from "../components/workspaces/WorkspaceArchiveModal";
import { WorkspaceDeleteModal } from "../components/workspaces/WorkspaceDeleteModal";
import { WorkspaceRestoreModal } from "../components/workspaces/WorkspaceRestoreModal";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { toast } from "sonner";
import { Sparkles, Cpu } from "lucide-react";
import { TimezoneSelect } from "../components/ui/timezone-select";
import { SidebarSettings } from "./settings/SidebarSettings";
import type { AIPreferences, ShortcutPreferences, AccessibilityPreferences } from "../types";

interface NotificationPreferences {
  taskAssignments: { push: boolean; email: boolean };
  mentions: { push: boolean; email: boolean };
  projectUpdates: { push: boolean; email: boolean };
  fileUploads: { push: boolean; email: boolean };
  quietHours: { enabled: boolean; start: string; end: string };
}

const defaultPreferences: NotificationPreferences = {
  taskAssignments: { push: true, email: true },
  mentions: { push: true, email: true },
  projectUpdates: { push: true, email: false },
  fileUploads: { push: false, email: false },
  quietHours: { enabled: false, start: "22:00", end: "08:00" },
};

export function Settings() {
  const { user, updateProfile, deleteAccount, logout, logoutAllDevices } = useAuth();
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const { hasPermission } = useAdmin();
  const { preferences, updatePreferences, isLoading: prefsLoading } = usePreferences();
  const { soundEnabled, setSoundEnabled } = useExecutionDelight();
  const [profileData, setProfileData] = useState({
    name: "",
    firstName: "",
    lastName: "",
    displayName: "",
    jobTitle: "",
    department: "",
    bio: "",
    phone: "",
    timeZone: "",
    language: "",
    dateFormat: "",
    timeFormat: "",
    region: "",
    profileColor: "",
    profileVisibility: "workspace" as "public" | "workspace" | "private",
    themePreference: "system" as "light" | "dark" | "system",
    layoutDensity: "comfortable" as "comfortable" | "compact" | "spacious",
    sidebarBehavior: "default" as "default" | "collapsed" | "hover",
  });
  
  const [uploadState, setUploadState] = useState<{status: "idle" | "uploading" | "processing", progress: number}>({ status: "idle", progress: 0 });
  
  const [workspaceData, setWorkspaceData] = useState({
    name: currentWorkspace?.name || "",
    slug: currentWorkspace?.slug || "",
    logoUrl: currentWorkspace?.logoUrl || "",
    industry: currentWorkspace?.industry || "",
    brandColor: currentWorkspace?.brandColor || "#4F46E5",
    businessInformation: currentWorkspace?.businessInformation || "",
  });
  
  useEffect(() => {
    if (currentWorkspace) {
      setWorkspaceData({
        name: currentWorkspace.name || "",
        slug: currentWorkspace.slug || "",
        logoUrl: currentWorkspace.logoUrl || "",
        industry: currentWorkspace.industry || "",
        brandColor: currentWorkspace.brandColor || "#4F46E5",
        businessInformation: currentWorkspace.businessInformation || "",
      });
    }
  }, [currentWorkspace]);

  const handleWorkspaceSave = async () => {
    if (currentWorkspace) {
      try {
        setIsSaving(true);
        await updateWorkspace(currentWorkspace.id, workspaceData);
        toast.success("Workspace settings updated");
      } catch (err) {
        console.error(err);
        toast.error("Failed to update workspace settings");
      } finally {
        setIsSaving(false);
      }
    }
  };
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }
    setIsDeleting(true);
    try {
      await deleteAccount();
      toast.success("Account deleted successfully");
      // logout will be handled by the context observer, but we can call it explicitly
      await logout();
    } catch (error: any) {
      console.error(error);
      if (error.code === "auth/requires-recent-login") {
        toast.error("Please log in again to delete your account.");
      } else {
        toast.error("Failed to delete account");
      }
      setIsDeleting(false);
    }
  };
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>(defaultPreferences);

  const [aiPrefs, setAiPrefs] = useState<AIPreferences>({
    enabled: true,
    autoSummarize: true,
    proactiveSuggestions: true,
    smartReply: true,
    projectHealthAI: true
  });

  const [shortcutPrefs, setShortcutPrefs] = useState<ShortcutPreferences>({
    quickSearch: true,
    createTask: true,
    createProject: true,
    openInbox: true,
    focusMode: true,
    navigation: true
  });

  const [accPrefs, setAccPrefs] = useState<AccessibilityPreferences>({
    reducedMotion: false,
    highContrast: false,
    largeText: false,
    keyboardNavigation: true,
    focusIndicators: true
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        displayName: user.displayName || user.name || "",
        jobTitle: user.jobTitle || "",
        department: user.department || "",
        bio: user.bio || "",
        phone: user.phone || "",
        timeZone: user.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: user.language || navigator.language || "en-US",
        dateFormat: user.dateFormat || "MM/DD/YYYY",
        timeFormat: user.timeFormat || "12-hour",
        region: user.region || "US",
        profileColor: user.profileColor || "#4F46E5",
        profileVisibility: user.profileVisibility || "workspace",
        themePreference: user.themePreference || "system",
        layoutDensity: user.layoutDensity || "comfortable",
        sidebarBehavior: user.sidebarBehavior || "default",
      });
      
      
      // Load user preferences
      const loadPreferences = async () => {
        try {
          const docRef = doc(db, "userSettings", user.id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            if (data.notificationPreferences) {
              setNotifPrefs({ ...defaultPreferences, ...data.notificationPreferences });
            }
            if (data.aiPreferences) {
              setAiPrefs(prev => ({ ...prev, ...data.aiPreferences }));
            }
            if (data.shortcutPreferences) {
              setShortcutPrefs(prev => ({ ...prev, ...data.shortcutPreferences }));
            }
            if (data.accessibilityPreferences) {
              setAccPrefs(prev => ({ ...prev, ...data.accessibilityPreferences }));
            }
          }
        } catch (e) {
          console.warn("Preferences couldn't be loaded (offline?)");
        }
      };

      loadPreferences();
    }
  }, [user]);

  const handleProfileSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        ...profileData,
        name: profileData.name || profileData.displayName || "User"
      });
      toast.success("Profile updated successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    console.log("[Avatar System] File selected:", file.name, file.type, file.size);

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Unsupported file format. Please upload JPG, PNG, WEBP, or GIF.");
      return;
    }

    try {
      setUploadState({ status: "uploading", progress: 0 });
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 150;
          const MAX_HEIGHT = 150;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
          
          try {
             await updateProfile({ 
               avatarUrl: dataUrl, 
               photoURL: dataUrl,
               avatarUpdatedAt: new Date().toISOString()
             } as any);
             
             try {
               const { collection, query, where, getDocs, updateDoc } = await import("firebase/firestore");
               const { db } = await import("../lib/firebase");
               const q = query(collection(db, "employees"), where("userId", "==", user.id));
               const snap = await getDocs(q);
               const updatePromises = snap.docs.map(docSnap => 
                 updateDoc(docSnap.ref, { avatarUrl: dataUrl, photoURL: dataUrl })
               );
               await Promise.all(updatePromises);
             } catch(e) {
               console.warn("[Avatar System] Failed to update employees collection", e);
             }
             toast.success("Avatar Updated Successfully");
          } catch(e) {
             console.error("[Avatar System] Failed to update avatar", e);
             toast.error("Failed to update avatar.");
          } finally {
             setUploadState({ status: "idle", progress: 0 });
             if (e.target) e.target.value = '';
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);

    } catch (error) {
      console.error("[Avatar System] Pipeline failed:", error);
      setUploadState({ status: "idle", progress: 0 });
      if (e.target) e.target.value = '';
    }
  };

  const handleAvatarRemove = async () => {
    if (!user) return;
    try {
      setUploadState({ status: "processing", progress: 100 });
      await updateProfile({ 
        avatarUrl: null, 
        photoURL: null,
        avatarUpdatedAt: new Date().toISOString()
      } as any);
      
      try {
        const { collection, query, where, getDocs, updateDoc } = await import("firebase/firestore");
        const { db } = await import("../lib/firebase");
        const q = query(collection(db, "employees"), where("userId", "==", user.id));
        const snap = await getDocs(q);
        const updatePromises = snap.docs.map(docSnap => 
          updateDoc(docSnap.ref, { avatarUrl: null, photoURL: null })
        );
        await Promise.all(updatePromises);
      } catch(e) {
        console.warn("[Avatar System] Failed to clear employee avatars", e);
      }
      
      toast.success("Avatar removed");
    } catch (error) {
      console.error("[Avatar System] Failed to remove avatar", error);
      toast.error("Failed to remove avatar");
    } finally {
      setUploadState({ status: "idle", progress: 0 });
    }
  };

  const handleNotifPrefChange = async (category: keyof NotificationPreferences, field: string, value: boolean | string) => {
    const updatedPrefs = { ...notifPrefs };
    if (category === 'quietHours') {
      updatedPrefs.quietHours = { ...updatedPrefs.quietHours, [field]: value };
    } else {
      (updatedPrefs as any)[category][field] = value;
    }
    setNotifPrefs(updatedPrefs);
    await saveSettingsToDb({ notificationPreferences: updatedPrefs });
  };

  const handleAiPrefChange = async (field: keyof AIPreferences, value: boolean) => {
    const updated = { ...aiPrefs, [field]: value };
    setAiPrefs(updated);
    await saveSettingsToDb({ aiPreferences: updated });
  };

  const handleShortcutPrefChange = async (field: keyof ShortcutPreferences, value: boolean) => {
    const updated = { ...shortcutPrefs, [field]: value };
    setShortcutPrefs(updated);
    await saveSettingsToDb({ shortcutPreferences: updated });
  };

  const handleAccPrefChange = async (field: keyof AccessibilityPreferences, value: boolean) => {
    const updated = { ...accPrefs, [field]: value };
    setAccPrefs(updated);
    await saveSettingsToDb({ accessibilityPreferences: updated });
  };

  const saveSettingsToDb = async (updates: any) => {
    if (!user) return;
    try {
      await setDoc(doc(db, "userSettings", user.id), updates, { merge: true });
      toast.success("Preferences updated", { id: "settings-save" });
    } catch (e) {
      console.error("Error saving preferences", e);
      toast.error("Failed to save preferences", { id: "settings-save" });
    }
  };


  if (prefsLoading) return (
    <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-800 py-20">
      <div className="animate-pulse flex flex-col items-center space-y-4">
        <div className="w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" />
        <p className="text-sm text-gray-500">Loading settings...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-1">
          Preferences
        </h1>
        <p className="text-gray-500 text-sm">
          Manage your personal account settings and app preferences.
        </p>
      </header>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-6 bg-transparent border-b border-gray-200 dark:border-gray-700 rounded-none w-full justify-start h-auto p-0 space-x-6 flex-wrap">
          <TabsTrigger
            value="profile"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Profile
          </TabsTrigger>
          {hasPermission("workspaces", "edit") && <TabsTrigger
            value="workspace"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Workspace Details
          </TabsTrigger>}
          <TabsTrigger
            value="members"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Members
          </TabsTrigger>
          <TabsTrigger
            value="sidebar"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Sidebar Customization
          </TabsTrigger>
          <TabsTrigger
            value="appearance"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Appearance & Density
          </TabsTrigger>
          <TabsTrigger
            value="regional"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Language & Region
          </TabsTrigger>
          <TabsTrigger
            value="accessibility"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Accessibility
          </TabsTrigger>
          <TabsTrigger
            value="shortcuts"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Keyboard Shortcuts
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Notifications
          </TabsTrigger>
          <TabsTrigger
            value="ai"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            AI Preferences
          </TabsTrigger>
          <TabsTrigger
            value="about"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            About
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
              <CardDescription>
                This information will be displayed publicly so be careful what
                you share.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20 shadow-sm border border-gray-100">
                  <AvatarImage src={user?.avatarUrl || undefined} />
                  <AvatarFallback className="text-xl bg-primary-50 text-primary-700">
                    {user?.name?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <div className="relative">
                      <Button
                        variant="outline"
                        size="sm"
                        className="shadow-sm h-8 transition-all"
                        disabled={uploadState.status !== "idle"}
                      >
                        {uploadState.status === "uploading" ? `Uploading ${uploadState.progress}%` : uploadState.status === "processing" ? "Processing..." : "Change Avatar"}
                      </Button>
                      <input
                        type="file"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleAvatarUpload}
                        disabled={uploadState.status !== "idle"}
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleAvatarRemove}
                      disabled={uploadState.status !== "idle" || (!user?.avatarUrl && !user?.photoURL)}
                      className="h-8 text-danger hover:text-danger hover:bg-red-50"
                    >
                      Remove
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    JPG, GIF, PNG or WEBP. 5MB max.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">First Name</label>
                  <Input 
                    value={profileData.firstName} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Last Name</label>
                  <Input 
                    value={profileData.lastName} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                  <Input 
                    value={profileData.name} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Display Name</label>
                  <Input 
                    value={profileData.displayName} 
                    onChange={(e) => setProfileData(prev => ({ ...prev, displayName: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Job Title</label>
                  <Input
                    value={profileData.jobTitle}
                    onChange={(e) => setProfileData(prev => ({ ...prev, jobTitle: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
                  <Input
                    value={profileData.department}
                    onChange={(e) => setProfileData(prev => ({ ...prev, department: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
                  <textarea
                    value={profileData.bio}
                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full min-h-[100px] p-3 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="Tell us a little bit about yourself"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone Number</label>
                  <Input
                    value={profileData.phone}
                    onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Time Zone</label>
                  <Input
                    value={preferences.timeZone}
                    onChange={(e) => setProfileData(prev => ({ ...prev, timeZone: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Language</label>
                  <Input
                    value={preferences.language}
                    onChange={(e) => setProfileData(prev => ({ ...prev, language: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Date Format</label>
                  <Input
                    value={preferences.dateFormat}
                    onChange={(e) => setProfileData(prev => ({ ...prev, dateFormat: e.target.value }))}
                    className="bg-gray-50 dark:bg-gray-800/50"
                    placeholder="e.g. MM/DD/YYYY"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={profileData.profileColor}
                      onChange={(e) => setProfileData(prev => ({ ...prev, profileColor: e.target.value }))}
                      className="h-9 w-9 p-1 rounded-md border border-gray-200 dark:border-gray-700 cursor-pointer"
                    />
                    <Input
                      value={profileData.profileColor}
                      onChange={(e) => setProfileData(prev => ({ ...prev, profileColor: e.target.value }))}
                      className="bg-gray-50 dark:bg-gray-800/50 flex-1 uppercase"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Profile Visibility</label>
                  <select
                    value={profileData.profileVisibility}
                    onChange={(e) => setProfileData(prev => ({ ...prev, profileVisibility: e.target.value as any }))}
                    className="w-full h-10 px-3 py-2 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="public">Public (Everyone)</option>
                    <option value="workspace">Workspace (Members Only)</option>
                    <option value="private">Private (Only Me)</option>
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email Address
                  </label>
                  <Input
                    defaultValue={user?.email}
                    disabled
                    className="bg-gray-50 dark:bg-gray-800"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    To change your email, please contact support.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button className="shadow-sm" disabled={isSaving} onClick={handleProfileSave}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Ensure your account is using a long, random password to stay secure.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Current Password
                  </label>
                  <Input 
                    type="password"
                    placeholder="Enter current password"
                    className="bg-gray-50 dark:bg-gray-800/50" 
                    id="current-password"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    New Password
                  </label>
                  <Input 
                    type="password"
                    placeholder="Enter new password"
                    className="bg-gray-50 dark:bg-gray-800/50" 
                    id="new-password"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Confirm New Password
                  </label>
                  <Input 
                    type="password"
                    placeholder="Confirm new password"
                    className="bg-gray-50 dark:bg-gray-800/50" 
                    id="confirm-new-password"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-4">
                <Button className="shadow-sm" onClick={() => {
                  const currentPassword = (document.getElementById('current-password') as HTMLInputElement).value;
                  const newPassword = (document.getElementById('new-password') as HTMLInputElement).value;
                  const confirmPassword = (document.getElementById('confirm-new-password') as HTMLInputElement).value;
                  
                  if (!currentPassword || !newPassword || !confirmPassword) {
                    import('sonner').then(({ toast }) => toast.error('Please fill in all password fields'));
                    return;
                  }
                  
                  if (newPassword !== confirmPassword) {
                    import('sonner').then(({ toast }) => toast.error('New passwords do not match'));
                    return;
                  }
                  
                  if (newPassword.length < 6) {
                    import('sonner').then(({ toast }) => toast.error('Password must be at least 6 characters long'));
                    return;
                  }

                  import('../lib/firebase').then(({ auth }) => {
                    if (auth.currentUser && auth.currentUser.email) {
                      import('firebase/auth').then(({ EmailAuthProvider, reauthenticateWithCredential, updatePassword }) => {
                        const credential = EmailAuthProvider.credential(auth.currentUser!.email!, currentPassword);
                        reauthenticateWithCredential(auth.currentUser!, credential).then(() => {
                           updatePassword(auth.currentUser!, newPassword).then(() => {
                             import('sonner').then(({ toast }) => toast.success('Password updated successfully'));
                             (document.getElementById('current-password') as HTMLInputElement).value = '';
                             (document.getElementById('new-password') as HTMLInputElement).value = '';
                             (document.getElementById('confirm-new-password') as HTMLInputElement).value = '';
                           }).catch((error) => {
                             console.error(error);
                             import('sonner').then(({ toast }) => toast.error('Failed to update password'));
                           });
                        }).catch((error) => {
                           console.error(error);
                           if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
                             import('sonner').then(({ toast }) => toast.error('Incorrect current password'));
                           } else {
                             import('sonner').then(({ toast }) => toast.error('Authentication failed'));
                           }
                        });
                      });
                    }
                  });
                }}>Update Password</Button>
              </div>
            </CardContent>
          </Card>
                    <Card className="shadow-sm border-gray-100 mt-6">
            <CardHeader>
              <CardTitle>Reset Preferences</CardTitle>
              <CardDescription>
                Restore your personal settings or workspace defaults to their original state.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-col sm:flex-row gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50">Reset All Personal Settings</h4>
                  <p className="text-xs text-gray-500 mt-1">This will revert your theme, density, region, shortcuts, AI preferences, and notifications to default values.</p>
                </div>
                <Button variant="outline" className="w-full sm:w-auto"
                  onClick={async () => {
                    if (confirm("Are you sure you want to reset all personal settings?")) {
                      await updatePreferences({
                        theme: "system",
                        density: "comfortable",
                        sidebarBehavior: "default",
                        language: "en-US",
                        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                        dateFormat: "MM/DD/YYYY",
                        timeFormat: "12-hour",
                        region: "US"
                      });
                      const updates = {
                        notificationPreferences: defaultPreferences,
                        aiPreferences: { enabled: true, autoSummarize: true, proactiveSuggestions: true, smartReply: true, projectHealthAI: true },
                        shortcutPreferences: { quickSearch: true, createTask: true, createProject: true, openInbox: true, focusMode: true, navigation: true },
                        accessibilityPreferences: { reducedMotion: false, highContrast: false, largeText: false, keyboardNavigation: true, focusIndicators: true }
                      };
                      
                      setNotifPrefs(updates.notificationPreferences);
                      setAiPrefs(updates.aiPreferences);
                      setShortcutPrefs(updates.shortcutPreferences);
                      setAccPrefs(updates.accessibilityPreferences);
                      
                      await saveSettingsToDb(updates);
                      toast.success("All personal settings reset");
                      setTimeout(() => window.location.reload(), 1000);
                    }
                  }}
                >
                  Reset Personal Settings
                </Button>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50">Reset Workspace Defaults</h4>
                  <p className="text-xs text-gray-500 mt-1">Only available to Workspace Owners. Resets branding, industry, and information.</p>
                </div>
                <Button variant="outline" className="w-full sm:w-auto"
                  onClick={async () => {
                    if (confirm("Are you sure you want to reset workspace defaults?")) {
                      await updateWorkspace(currentWorkspace.id, {
                        brandColor: "#4F46E5",
                        industry: "",
                        businessInformation: ""
                      });
                      toast.success("Workspace defaults reset");
                    }
                  }}
                >
                  Reset Workspace
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-red-100 mt-6">
            <CardHeader className="bg-red-50/50">
              <CardTitle className="text-red-700">Danger Zone</CardTitle>
              <CardDescription className="text-red-600/70">
                Permanently delete your account and all associated data.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  This action cannot be undone. All of your personal data, preferences, and workspaces where you are the sole owner will be permanently deleted.
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Type DELETE to confirm
                  </label>
                  <Input 
                    placeholder="DELETE"
                    value={deleteConfirmation}
                    onChange={(e) => setDeleteConfirmation(e.target.value)}
                    className="max-w-xs border-red-200 focus-visible:ring-red-500"
                  />
                </div>
                <div className="pt-2 flex gap-4">
                  <Button 
                    variant="danger"
                    onClick={handleDeleteAccount}
                    disabled={isDeleting || deleteConfirmation !== "DELETE"}
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </Button>

                  <Button
                    variant="outline"
                    className="border-gray-200 dark:border-gray-700"
                    onClick={async () => {
                      toast.info("Logging out of all devices...");
                      await logoutAllDevices();
                    }}
                  >
                    Logout All Devices
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {(user?.isSystemAdmin || currentWorkspace?.ownerId === user?.id) && (
        <TabsContent value="workspace" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Workspace Settings</CardTitle>
              <CardDescription>
                Manage details and branding for {currentWorkspace?.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Workspace Logo URL
                    </label>
                    <Input 
                      value={workspaceData.logoUrl || ''} 
                      onChange={(e) => setWorkspaceData({ ...workspaceData, logoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Workspace Name
                    </label>
                    <Input 
                      value={workspaceData.name} 
                      onChange={(e) => setWorkspaceData({ ...workspaceData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Workspace URL (Slug)
                    </label>
                    <Input 
                      value={workspaceData.slug} 
                      onChange={(e) => setWorkspaceData({ ...workspaceData, slug: e.target.value })}
                      placeholder="e.g. acme-corp"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Industry
                    </label>
                    <Input 
                      value={workspaceData.industry} 
                      onChange={(e) => setWorkspaceData({ ...workspaceData, industry: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Brand Color
                    </label>
                    <div className="flex gap-2">
                      <Input 
                        type="color"
                        className="w-12 h-10 p-1 cursor-pointer"
                        value={workspaceData.brandColor} 
                        onChange={(e) => setWorkspaceData({ ...workspaceData, brandColor: e.target.value })}
                      />
                      <Input 
                        className="flex-1 uppercase font-mono"
                        value={workspaceData.brandColor} 
                        onChange={(e) => setWorkspaceData({ ...workspaceData, brandColor: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Business Information
                    </label>
                    <textarea 
                      className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
                      placeholder="Company address, tax ID, and other details"
                      value={workspaceData.businessInformation} 
                      onChange={(e) => setWorkspaceData({ ...workspaceData, businessInformation: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-4 border-b border-gray-100 pb-6">
                <Button onClick={handleWorkspaceSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Workspace"}
                </Button>
              </div>

              <div className="pt-4 space-y-4">
                {hasPermission("workspaces", "delete") && (<>
<h3 className="text-sm font-medium text-red-600">Danger Zone</h3>
                {currentWorkspace?.status === "ARCHIVED" ? (
                  <div className="flex flex-col sm:flex-row gap-4 border border-amber-200 rounded-lg p-4 bg-amber-50/50">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-amber-900">Restore Workspace</h4>
                      <p className="text-xs text-amber-700/80 mt-1">This workspace is currently archived. Restoring it will make it fully active again.</p>
                    </div>
                    <Button variant="default" className="bg-amber-600 hover:bg-amber-700 text-white w-full sm:w-auto"
                      onClick={() => setIsRestoreModalOpen(true)}
                    >
                      Restore
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-4 border border-red-100 rounded-lg p-4 bg-red-50/30">
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50">Archive Workspace</h4>
                      <p className="text-xs text-gray-500 mt-1">Archiving will hide this workspace and freeze its contents.</p>
                    </div>
                    <Button variant="outline" className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 w-full sm:w-auto"
                      onClick={() => setIsArchiveModalOpen(true)}
                    >
                      Archive
                    </Button>
                  </div>
                )}
                
                <div className="flex flex-col sm:flex-row gap-4 border border-red-200 rounded-lg p-4 bg-red-50/50">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-red-900">Delete Workspace</h4>
                    <p className="text-xs text-red-700/80 mt-1">Permanently delete this workspace and all of its contents. This action is irreversible.</p>
                  </div>
                  <Button variant="danger" className="w-full sm:w-auto"
                    onClick={() => setIsDeleteModalOpen(true)}
                  >
                    Delete
                  </Button>
                </div>
</>)}
              </div>
            </CardContent>
          </Card>
          
          <WorkspaceArchiveModal 
            isOpen={isArchiveModalOpen} 
            onClose={() => setIsArchiveModalOpen(false)} 
          />
          <WorkspaceDeleteModal 
            isOpen={isDeleteModalOpen} 
            onClose={() => setIsDeleteModalOpen(false)} 
          />
          <WorkspaceRestoreModal
            isOpen={isRestoreModalOpen}
            onClose={() => setIsRestoreModalOpen(false)}
          />
        </TabsContent>
        )}

        <TabsContent value="members" className="space-y-6">
          <WorkspaceMembers />
        </TabsContent>

                <TabsContent value="appearance" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Appearance & Density</CardTitle>
              <CardDescription>
                Customize how Sophisticated looks on your device.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Theme
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {["Light", "Dark", "System"].map((theme) => {
                    const themeValue = theme.toLowerCase();
                    const isSelected = preferences.theme === themeValue;
                    return (
                      <button
                        key={theme}
                        onClick={async () => {
                          updatePreferences({ theme: themeValue as any });
                        }}
                        className={`p-4 rounded-xl border text-sm font-bold transition-all ${isSelected ? "border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500 shadow-sm" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600"}`}
                      >
                        {theme}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Layout Density
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: "comfortable", label: "Comfortable", desc: "Balanced spacing" },
                    { id: "compact", label: "Compact", desc: "Data heavy" },
                    { id: "spacious", label: "Spacious", desc: "Relaxed layout" },
                  ].map((density) => {
                    const isSelected = preferences.density === density.id;
                    return (
                      <button
                        key={density.label}
                        onClick={async () => {
                          updatePreferences({ density: density.id as any });
                        }}
                        className={`p-4 text-left rounded-xl border transition-all ${isSelected ? "border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500 shadow-sm" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:border-gray-600"}`}
                      >
                        <div className="text-sm font-bold">{density.label}</div>
                        <div
                          className={`text-[11px] mt-1 ${isSelected ? "text-primary-600" : "text-gray-500"}`}
                        >
                          {density.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-gray-50">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Sidebar Behavior
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: "default", label: "Default", desc: "Auto-expand" },
                    { id: "collapsed", label: "Collapsed", desc: "Icons only" },
                    { id: "hover", label: "Hover", desc: "Expand on hover" },
                  ].map((behavior) => {
                    const isSelected = preferences.sidebarBehavior === behavior.id;
                    return (
                      <button
                        key={behavior.label}
                        onClick={async () => {
                          updatePreferences({ sidebarBehavior: behavior.id as any });
                        }}
                        className={`p-4 text-left rounded-xl border transition-all ${isSelected ? "border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500 shadow-sm" : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:border-gray-600"}`}
                      >
                        <div className="text-sm font-bold">{behavior.label}</div>
                        <div className="text-[11px] text-gray-500 mt-1">{behavior.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

                <TabsContent value="regional" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Language & Region</CardTitle>
              <CardDescription>
                Set your local time, date formats, and language.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Display Language
                  </label>
                  <select 
                    value={profileData.language}
                    onChange={async (e) => {
                      const val = e.target.value;
                      updatePreferences({ language: val });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="en-US">English (US)</option>
                    <option value="en-UK">English (UK)</option>
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">Hindi</option>
                    <option value="es-ES">Spanish</option>
                    <option value="fr-FR">French</option>
                    <option value="de-DE">German</option>
                    <option value="ja-JP">Japanese</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Region
                  </label>
                  <select 
                    value={preferences.region}
                    onChange={async (e) => {
                      const val = e.target.value;
                      updatePreferences({ region: val });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="US">United States</option>
                    <option value="UK">United Kingdom</option>
                    <option value="EU">European Union</option>
                    <option value="IN">India</option>
                    <option value="AE">United Arab Emirates</option>
                    <option value="SG">Singapore</option>
                    <option value="JP">Japan</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Timezone
                  </label>
                  <TimezoneSelect 
                    value={profileData.timeZone}
                    onChange={(val) => updatePreferences({ timeZone: val })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Date Format
                  </label>
                  <select 
                    value={profileData.dateFormat}
                    onChange={async (e) => {
                      const val = e.target.value;
                      updatePreferences({ dateFormat: val });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Time Format
                  </label>
                  <select 
                    value={preferences.timeFormat}
                    onChange={async (e) => {
                      const val = e.target.value;
                      updatePreferences({ timeFormat: val });
                    }}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="12-hour">12 Hour</option>
                    <option value="24-hour">24 Hour</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

                <TabsContent value="accessibility" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Accessibility Options</CardTitle>
              <CardDescription>Customize the interface to match your accessibility needs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3">
                {[
                  { id: "reducedMotion", title: "Reduced Motion", desc: "Minimize UI animations and transitions." },
                  { id: "highContrast", title: "High Contrast", desc: "Increase color contrast across the application." },
                  { id: "largeText", title: "Large Text", desc: "Increase the base font size for better readability." },
                  { id: "keyboardNavigation", title: "Keyboard Navigation", desc: "Enhance focus indicators and keyboard shortcuts." },
                  { id: "focusIndicators", title: "Strong Focus Indicators", desc: "Show highly visible outlines on focused elements." }
                ].map((feature) => (
                  <div key={feature.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                    <div className="flex-1">
                      <div className="text-sm font-bold text-gray-900 dark:text-gray-50">{feature.title}</div>
                      <div className="text-xs text-gray-500 mt-1">{feature.desc}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={(accPrefs as any)[feature.id]} onChange={(e) => handleAccPrefChange(feature.id as any, e.target.checked)} />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

                <TabsContent value="shortcuts" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Keyboard Shortcuts</CardTitle>
              <CardDescription>Enable or disable keyboard shortcuts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3">
                {[
                  { id: "quickSearch", title: "Quick Search", desc: "Press Cmd/Ctrl + K to open quick search." },
                  { id: "createTask", title: "Create Task", desc: "Press C to quickly create a new task." },
                  { id: "createProject", title: "Create Project", desc: "Press P to create a new project." },
                  { id: "openInbox", title: "Open Inbox", desc: "Press I to open your inbox." },
                  { id: "focusMode", title: "Execution Mode", desc: "Press F to toggle Execution Mode." },
                  { id: "navigation", title: "Navigation", desc: "Use J/K to navigate through lists." }
                ].map((feature) => (
                  <div key={feature.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                    <div className="flex-1">
                      <div className="text-sm font-bold text-gray-900 dark:text-gray-50">{feature.title}</div>
                      <div className="text-xs text-gray-500 mt-1">{feature.desc}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={(shortcutPrefs as any)[feature.id]} onChange={(e) => handleShortcutPrefChange(feature.id as any, e.target.checked)} />
                      <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose what we notify you about.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-50">
                    Quiet Hours
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Pause all notifications during these hours.
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {notifPrefs.quietHours.enabled && (
                    <div className="flex items-center gap-2">
                      <Input 
                        type="time" 
                        className="h-8 w-24 text-xs" 
                        value={notifPrefs.quietHours.start} 
                        onChange={(e) => handleNotifPrefChange('quietHours', 'start', e.target.value)} 
                      />
                      <span className="text-xs text-gray-400">to</span>
                      <Input 
                        type="time" 
                        className="h-8 w-24 text-xs" 
                        value={notifPrefs.quietHours.end} 
                        onChange={(e) => handleNotifPrefChange('quietHours', 'end', e.target.value)} 
                      />
                    </div>
                  )}
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={notifPrefs.quietHours.enabled}
                      onChange={(e) => handleNotifPrefChange('quietHours', 'enabled', e.target.checked)}
                      disabled={isSaving}
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>
              </div>

              {[
                { id: 'taskAssignments', label: 'Task Assignments', desc: 'When someone assigns a task to you.' },
                { id: 'mentions', label: '@Mentions', desc: 'When someone mentions you in a comment.' },
                { id: 'projectUpdates', label: 'Project Updates', desc: 'When a project you are in is updated or created.' },
                { id: 'fileUploads', label: 'File Uploads', desc: 'When new files are uploaded to your workspace.' }
              ].map((category) => (
                <div key={category.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-50">
                      {category.label}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {category.desc}
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded text-primary-600 focus:ring-primary-500 w-4 h-4" 
                        checked={(notifPrefs as any)[category.id].push}
                        onChange={(e) => handleNotifPrefChange(category.id as keyof NotificationPreferences, 'push', e.target.checked)}
                        disabled={isSaving}
                      />
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Push</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded text-primary-600 focus:ring-primary-500 w-4 h-4" 
                        checked={(notifPrefs as any)[category.id].email}
                        onChange={(e) => handleNotifPrefChange(category.id as keyof NotificationPreferences, 'email', e.target.checked)}
                        disabled={isSaving}
                      />
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">Email</span>
                    </label>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>AI Preferences</CardTitle>
              <CardDescription>
                Configure how the Gemini AI assistant interacts with your workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border border-amber-100 bg-amber-50/30 rounded-xl">
                <div>
                  <div className="text-sm font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Enable AI Assistant
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Allow AI to assist with task summaries, content generation, and smart replies.
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={aiPrefs.enabled} onChange={(e) => handleAiPrefChange('enabled', e.target.checked)} />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                </label>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Smart Features</h3>
                <div className="grid gap-3">
                  {[
                    { id: "autoSummarize", title: "Auto-Summarize Tasks", desc: "AI will automatically generate a brief summary for long task descriptions." },
                    { id: "proactiveSuggestions", title: "Proactive Suggestions", desc: "Get smart recommendations for task due dates, assignees, and labels." },
                    { id: "smartReply", title: "Smart Reply", desc: "Quickly respond to comments with AI-generated context-aware replies." },
                    { id: "projectHealthAI", title: "Project Health AI", desc: "Advanced analysis of project risks and timeline bottlenecks." }
                  ].map((feature) => (
                    <div key={feature.title} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 dark:bg-gray-800 transition-colors">
                      <div className="flex-1">
                        <div className="text-sm font-bold text-gray-900 dark:text-gray-50">{feature.title}</div>
                        <div className="text-xs text-gray-500 mt-1">{feature.desc}</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={(aiPrefs as any)[feature.id]} onChange={(e) => handleAiPrefChange(feature.id as any, e.target.checked)} disabled={!aiPrefs.enabled} />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-900 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600 peer-disabled:opacity-50"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center justify-center p-12 text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">Sophisticated Work</h2>
                <p className="text-sm font-medium text-gray-500 mb-6">Built for Modern Marketers.</p>
                <div className="text-xs text-gray-400 space-y-1">
                  <p>Current Version: 1.0.0</p>
                  <p>Copyright © {new Date().getFullYear()} Sophisticated Work. All rights reserved.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
