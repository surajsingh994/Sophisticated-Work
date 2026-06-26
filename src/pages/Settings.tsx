import React from "react";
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
import { useWorkspace } from "../contexts/WorkspaceContext";

export function Settings() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-1">
          Preferences
        </h1>
        <p className="text-gray-500 text-sm">
          Manage your personal account settings and app preferences.
        </p>
      </header>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-6 bg-transparent border-b border-gray-200 rounded-none w-full justify-start h-auto p-0 space-x-6 flex-wrap">
          <TabsTrigger
            value="profile"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary-500 data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-primary-600 px-1 py-3 text-sm"
          >
            Profile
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
                  <AvatarImage src={user?.avatarUrl} />
                  <AvatarFallback className="text-xl bg-primary-50 text-primary-700">
                    {user?.name?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="shadow-sm h-8"
                    >
                      Change Avatar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-danger hover:text-danger hover:bg-red-50"
                    >
                      Remove
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    JPG, GIF or PNG. 1MB max.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <Input defaultValue={user?.name} className="bg-gray-50/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Job Title
                  </label>
                  <Input
                    defaultValue={user?.jobTitle}
                    className="bg-gray-50/50"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <Input
                    defaultValue={user?.email}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    To change your email, please contact support.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button className="shadow-sm">Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Appearance & Density</CardTitle>
              <CardDescription>
                Customize how Sophisticated looks on your device.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Theme
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {["Light", "Dark", "System"].map((theme) => (
                    <button
                      key={theme}
                      className={`p-4 rounded-xl border text-sm font-medium transition-all ${theme === "Light" ? "border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500" : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"}`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  Layout Density
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Comfortable", desc: "More spacing" },
                    { label: "Compact", desc: "More data" },
                    { label: "Spacious", desc: "Maximum padding" },
                  ].map((density) => (
                    <button
                      key={density.label}
                      className={`p-3 text-left rounded-xl border transition-all ${density.label === "Comfortable" ? "border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500" : "border-gray-200 bg-white hover:border-gray-300"}`}
                    >
                      <div className="text-sm font-medium">{density.label}</div>
                      <div
                        className={`text-xs mt-1 ${density.label === "Comfortable" ? "text-primary-600" : "text-gray-500"}`}
                      >
                        {density.desc}
                      </div>
                    </button>
                  ))}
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
                  <label className="text-sm font-medium text-gray-700">
                    Display Language
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option>English (US)</option>
                    <option>English (UK)</option>
                    <option>Spanish</option>
                    <option>French</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Timezone
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option>America/Los_Angeles (PT)</option>
                    <option>America/New_York (ET)</option>
                    <option>UTC</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Date Format
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option>MM/DD/YYYY</option>
                    <option>DD/MM/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Time Format
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500">
                    <option>12-hour (1:00 PM)</option>
                    <option>24-hour (13:00)</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accessibility" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Accessibility</CardTitle>
              <CardDescription>
                Adjust the platform to suit your needs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    Reduce Motion
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Minimize animations and UI transitions.
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    High Contrast
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Increase contrast between backgrounds and text.
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    Screen Reader Optimization
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Enhance layout for external screen readers.
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    defaultChecked
                  />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shortcuts" className="space-y-6">
          <Card className="shadow-sm border-gray-100">
            <CardHeader>
              <CardTitle>Keyboard Shortcuts</CardTitle>
              <CardDescription>
                Work faster with global shortcuts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { action: "Command Palette", keys: ["⌘", "K"] },
                  { action: "Create New Task", keys: ["C"] },
                  { action: "Global Search", keys: ["/"] },
                  { action: "Toggle Sidebar", keys: ["⌘", "B"] },
                  { action: "Go to Inbox", keys: ["G", "I"] },
                ].map((shortcut) => (
                  <div
                    key={shortcut.action}
                    className="flex items-center justify-between p-3 bg-gray-50/50 border border-gray-100 rounded-lg"
                  >
                    <span className="text-sm font-medium text-gray-700">
                      {shortcut.action}
                    </span>
                    <div className="flex items-center gap-1">
                      {shortcut.keys.map((k) => (
                        <kbd
                          key={k}
                          className="h-6 px-2 flex items-center justify-center bg-white border border-gray-200 rounded text-xs font-mono font-medium text-gray-600 shadow-sm"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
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
                  <div className="text-sm font-medium text-gray-900">
                    Task Assignments
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    When someone assigns a task to you.
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-medium px-2 py-1 bg-primary-50 text-primary-700 rounded border border-primary-100">
                    Push
                  </span>
                  <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-600 rounded border border-gray-200">
                    Email
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    @Mentions
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    When someone mentions you in a comment.
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-medium px-2 py-1 bg-primary-50 text-primary-700 rounded border border-primary-100">
                    Push
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
