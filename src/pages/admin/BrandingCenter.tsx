
import React, { useState } from "react";
import { 
  Palette, 
  Image as ImageIcon, 
  Type, 
  Mail, 
  Globe, 
  CheckCircle2, 
  Upload,
  Layout,
  Smartphone
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useWorkspace } from "../../contexts/WorkspaceContext";
import { toast } from "sonner";

export function BrandingCenter() {
  const { currentWorkspace, updateWorkspace } = useWorkspace();
  const [isSaving, setIsSaving] = useState(false);
  const [branding, setBranding] = useState({
    workspaceName: currentWorkspace?.name || "",
    brandColor: currentWorkspace?.brandColor || "#067400",
    logoUrl: "https://sm-agency.in/logo/Sophisticated_Work_Logo_White_bg.webp",
    iconUrl: "",
    emailSenderName: "Sophisticated Work",
    loginHeading: "Welcome back to your workspace",
  });

  const handleSave = async () => {
    if (!currentWorkspace) return;
    setIsSaving(true);
    try {
      await updateWorkspace(currentWorkspace.id, branding);
      toast.success("Branding settings updated successfully");
    } catch (error) {
      toast.error("Failed to update branding settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">Workspace Branding</h1>
        <p className="text-gray-500 mt-1">Customize the visual identity of your organization across the platform.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* General Branding */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle>General Identity</CardTitle>
              <CardDescription>Primary logo and workspace naming.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Workspace Name</label>
                <Input 
                  value={branding.workspaceName}
                  onChange={(e) => setBranding({ ...branding, workspaceName: e.target.value })}
                  placeholder="Acme Corp"
                  className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Workspace Logo</label>
                  <div className="p-4 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-primary-300 transition-colors cursor-pointer bg-gray-50 dark:bg-gray-800/30">
                    <img src={branding.logoUrl || undefined} alt="Logo" className="h-10 object-contain mb-2" />
                    <Button variant="outline" size="sm" className="h-8 text-xs font-bold border-gray-200 dark:border-gray-700">
                      <Upload className="w-3 h-3 mr-2" /> Change Logo
                    </Button>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Workspace Icon</label>
                  <div className="p-4 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-primary-300 transition-colors cursor-pointer bg-gray-50 dark:bg-gray-800/30">
                    <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-primary-600 font-bold">
                      {branding.workspaceName.substring(0, 2).toUpperCase()}
                    </div>
                    <Button variant="outline" size="sm" className="h-8 text-xs font-bold border-gray-200 dark:border-gray-700">
                      <Upload className="w-3 h-3 mr-2" /> Change Icon
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 block mb-4">Brand Color</label>
                <div className="flex items-center gap-4">
                  <div 
                    className="w-14 h-14 rounded-2xl shadow-sm border-2 border-white ring-1 ring-gray-200"
                    style={{ backgroundColor: branding.brandColor }}
                  />
                  <div className="flex-1">
                    <Input 
                      value={branding.brandColor}
                      onChange={(e) => setBranding({ ...branding, brandColor: e.target.value })}
                      placeholder="#000000"
                      className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/50 font-mono"
                    />
                  </div>
                  <div className="flex gap-2">
                    {["#067400", "#3b82f6", "#6366f1", "#a855f7", "#ec4899", "#ef4444"].map((c) => (
                      <button 
                        key={c}
                        onClick={() => setBranding({ ...branding, brandColor: c })}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${branding.brandColor === c ? "border-gray-900 scale-110" : "border-transparent"}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Email & Login Branding */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle>Login & Communications</CardTitle>
              <CardDescription>Customize the experience for members outside the main app.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Login Page Heading</label>
                <Input 
                  value={branding.loginHeading}
                  onChange={(e) => setBranding({ ...branding, loginHeading: e.target.value })}
                  placeholder="Welcome back"
                  className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Email Sender Name</label>
                <Input 
                  value={branding.emailSenderName}
                  onChange={(e) => setBranding({ ...branding, emailSenderName: e.target.value })}
                  placeholder="Acme Notifications"
                  className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/50"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="font-bold text-gray-500">Reset to Defaults</Button>
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold h-11 px-8 rounded-xl shadow-lg shadow-primary-500/20"
            >
              {isSaving ? "Saving..." : "Save Branding Changes"}
            </Button>
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-6">
          <Card className="border-gray-100 shadow-sm sticky top-24 overflow-hidden">
            <CardHeader className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100">
              <CardTitle className="text-sm flex items-center gap-2">
                <Layout className="w-4 h-4 text-gray-400" /> Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {/* Sidebar Preview */}
              <div className="p-6 space-y-8 bg-white dark:bg-gray-900">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Sidebar Interface</p>
                  <div className="w-full h-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center px-4 gap-3">
                    <img src={branding.logoUrl || undefined} alt="Preview" className="h-6 object-contain" />
                  </div>
                </div>

                {/* Email Preview */}
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Email Notifications</p>
                  <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                    <div className="h-1 w-full" style={{ backgroundColor: branding.brandColor }} />
                    <div className="p-4 bg-white dark:bg-gray-900">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg border border-gray-100 flex items-center justify-center text-[10px] font-bold">
                          Logo
                        </div>
                        <span className="text-xs font-bold text-gray-900 dark:text-gray-50">{branding.workspaceName}</span>
                      </div>
                      <div className="h-2 w-3/4 bg-gray-100 dark:bg-gray-800 rounded-full mb-2" />
                      <div className="h-2 w-1/2 bg-gray-100 dark:bg-gray-800 rounded-full mb-4" />
                      <div className="h-8 w-full rounded-lg" style={{ backgroundColor: branding.brandColor }} />
                    </div>
                  </div>
                </div>

                {/* Mobile Preview */}
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Mobile Presence</p>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-900 shadow-sm border border-gray-100 flex items-center justify-center font-bold text-sm" style={{ color: branding.brandColor }}>
                      {branding.workspaceName.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900 dark:text-gray-50">{branding.workspaceName}</p>
                      <p className="text-[10px] text-gray-500">Workspace Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
