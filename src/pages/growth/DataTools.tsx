
import React, { useState } from "react";
import { 
  Download, 
  Upload, 
  FileJson, 
  FileSpreadsheet, 
  FileText, 
  History, 
  Database,
  CloudDownload,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Search,
  Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { motion, AnimatePresence } from "motion/react";

export function DataTools() {
  const [activeTab, setActiveTab] = useState("exports");

  const exportTypes = [
    { id: "projects", title: "Projects", icon: FileSpreadsheet, formats: ["CSV", "Excel", "JSON", "PDF"] },
    { id: "tasks", title: "Tasks", icon: CheckCircle2, formats: ["CSV", "Excel", "JSON"] },
    { id: "teams", title: "Teams & Members", icon: ShieldCheck, formats: ["CSV", "JSON"] },
    { id: "files", title: "File Metadata", icon: FileJson, formats: ["JSON", "CSV"] },
    { id: "activity", title: "Activity Logs", icon: History, formats: ["CSV", "JSON", "PDF"] },
    { id: "full", title: "Full Workspace Data", icon: Database, formats: ["JSON (Bundle)"], highlight: true },
  ];

  const importSources = [
    { id: "csv", title: "CSV / Excel", icon: FileSpreadsheet, desc: "Import tasks from any spreadsheet." },
    { id: "asana", title: "Asana", icon: CloudDownload, desc: "Connect your Asana account and sync projects." },
    { id: "clickup", title: "ClickUp", icon: CloudDownload, desc: "Migrate lists and folders from ClickUp." },
    { id: "monday", title: "Monday.com", icon: CloudDownload, desc: "Import boards and items from Monday." },
    { id: "trello", title: "Trello", icon: CloudDownload, desc: "Import boards and cards from Trello." },
    { id: "json", title: "Generic JSON", icon: FileJson, desc: "Import from our standard schema." },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">Data Management</h1>
        <p className="text-gray-500 mt-1">Export your data for backup or import from other platforms.</p>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-8 bg-gray-100 dark:bg-gray-800/50 p-1 rounded-2xl w-fit">
          <TabsTrigger value="exports" className="rounded-xl px-8 h-10 data-[state=active]:bg-white dark:bg-gray-900 data-[state=active]:shadow-sm font-bold text-sm">
            <Download className="w-4 h-4 mr-2" /> Export Center
          </TabsTrigger>
          <TabsTrigger value="imports" className="rounded-xl px-8 h-10 data-[state=active]:bg-white dark:bg-gray-900 data-[state=active]:shadow-sm font-bold text-sm">
            <Upload className="w-4 h-4 mr-2" /> Import Wizard
          </TabsTrigger>
        </TabsList>

        <TabsContent value="exports" className="space-y-8 animate-in slide-in-from-left-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exportTypes.map((type) => (
              <Card key={type.id} className={`border-gray-100 shadow-sm hover:shadow-md transition-all ${type.highlight ? "border-primary-200 bg-primary-50/20" : ""}`}>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-xl ${type.highlight ? "bg-primary-100 text-primary-600" : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}>
                      <type.icon className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-lg">{type.title}</CardTitle>
                  </div>
                  <CardDescription>Configure and download your {type.title.toLowerCase()} data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    {type.formats.map((format) => (
                      <Button key={format} variant="outline" size="sm" className="h-9 font-bold text-[11px] uppercase tracking-widest border-gray-200 dark:border-gray-700">
                        {format}
                      </Button>
                    ))}
                  </div>
                  {type.highlight && (
                    <p className="text-[10px] text-primary-600 font-bold uppercase tracking-widest text-center mt-2">
                      Recommended for migrations
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle>Export History</CardTitle>
              <CardDescription>A log of all data exports generated by your workspace.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      <th className="pb-4 px-4 font-bold">Data Type</th>
                      <th className="pb-4 px-4 font-bold">Format</th>
                      <th className="pb-4 px-4 font-bold">Date</th>
                      <th className="pb-4 px-4 font-bold">Status</th>
                      <th className="pb-4 px-4 font-bold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {[
                      { type: "Full Workspace", format: "JSON (Bundle)", date: "2024-03-15", status: "Ready" },
                      { type: "Projects", format: "CSV", date: "2024-03-10", status: "Expired" },
                      { type: "Tasks", format: "Excel", date: "2024-03-01", status: "Ready" },
                    ].map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50 dark:bg-gray-800/50 transition-colors">
                        <td className="py-4 px-4 font-medium text-gray-900 dark:text-gray-50">{row.type}</td>
                        <td className="py-4 px-4 text-gray-500 font-mono text-xs">{row.format}</td>
                        <td className="py-4 px-4 text-gray-500">{row.date}</td>
                        <td className="py-4 px-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                            row.status === "Ready" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 dark:bg-gray-800 text-gray-500"
                          }`}>
                            {row.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Button size="sm" variant="ghost" disabled={row.status === "Expired"} className="h-8 text-primary-600 font-bold">
                            {row.status === "Ready" ? "Download" : "Expired"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="imports" className="space-y-8 animate-in slide-in-from-right-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {importSources.map((source) => (
              <Card key={source.id} className="border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-2xl bg-gray-50 dark:bg-gray-800 group-hover:bg-primary-50 text-gray-400 group-hover:text-primary-600 transition-colors">
                      <source.icon className="w-6 h-6" />
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-1">{source.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{source.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-gray-100 shadow-sm bg-gray-50 dark:bg-gray-800/50">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-white dark:bg-gray-900 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-center mx-auto mb-6">
                <Upload className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">Drop files to import</h2>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto">Upload your CSV, Excel, or JSON files here to start the field mapping process.</p>
              <div className="flex items-center justify-center gap-3">
                <Button className="h-11 px-8 rounded-xl bg-gray-900 hover:bg-gray-800 font-bold">
                  Select Files
                </Button>
                <Button variant="outline" className="h-11 px-8 rounded-xl border-gray-200 dark:border-gray-700 font-bold">
                  View Sample Files
                </Button>
              </div>
              <div className="mt-8 flex items-center justify-center gap-8">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" /> Secure Encryption
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                  <AlertCircle className="w-4 h-4 text-blue-500" /> Validation Engine
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
