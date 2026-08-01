
import React from "react";
import { 
  Activity, 
  TrendingUp, 
  Zap, 
  Sparkles, 
  HardDrive, 
  Users, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import { motion } from "motion/react";

export function ProductHealth() {
  const { healthMetrics, productInsights } = useProductGrowth();

  const metrics = [
    { 
      label: "Workspace Health", 
      value: "98.2%", 
      change: "+2.4%", 
      isPositive: true, 
      icon: Activity, 
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    },
    { 
      label: "Active Projects", 
      value: "12", 
      change: "+1", 
      isPositive: true, 
      icon: TrendingUp, 
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    { 
      label: "AI Efficiency", 
      value: "84%", 
      change: "+12%", 
      isPositive: true, 
      icon: Sparkles, 
      color: "text-amber-600",
      bg: "bg-amber-50"
    },
    { 
      label: "Storage Used", 
      value: "4.2 GB", 
      change: "+0.8 GB", 
      isPositive: false, 
      icon: HardDrive, 
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">Product Health & Insights</h1>
          <p className="text-gray-500 mt-1">Real-time workspace diagnostics and optimization recommendations.</p>
        </div>
        <Button className="bg-gray-900 hover:bg-gray-800 text-white font-bold h-10 px-6 rounded-xl shadow-lg shadow-gray-900/10">
          Run Full Diagnostic
        </Button>
      </header>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-xl ${metric.bg} ${metric.color}`}>
                    <metric.icon className="w-5 h-5" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${metric.isPositive ? "text-emerald-600" : "text-amber-600"}`}>
                    {metric.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {metric.change}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{metric.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{metric.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Insights Section */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Optimization Recommendations</CardTitle>
              <CardDescription>AI-driven suggestions to improve your workspace efficiency.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {productInsights.map((insight) => (
                  <div key={insight.id} className="p-6 flex items-start gap-4 hover:bg-gray-50 dark:bg-gray-800/50 transition-colors">
                    <div className={`p-2 rounded-lg shrink-0 ${
                      insight.impact === "HIGH" ? "bg-red-50 text-red-600" : 
                      insight.impact === "MEDIUM" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                    }`}>
                      {insight.type === "STORAGE" ? <HardDrive className="w-5 h-5" /> : 
                       insight.type === "AUTOMATION" ? <Zap className="w-5 h-5" /> : <Users className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-gray-900 dark:text-gray-50">{insight.title}</h4>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                          insight.impact === "HIGH" ? "bg-red-100 text-red-700" : 
                          insight.impact === "MEDIUM" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {insight.impact} IMPACT
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed mb-4">{insight.description}</p>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" className="h-8 text-xs font-bold border-gray-200 dark:border-gray-700">
                          View Details
                        </Button>
                        <Button size="sm" className="h-8 text-xs font-bold bg-primary-600 hover:bg-primary-700">
                          Apply Fix
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">System Status</CardTitle>
              <CardDescription>Real-time status of all platform subsystems.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: "Authentication Service", status: "Operational", time: "0.2ms" },
                  { name: "Global Search Engine", status: "Operational", time: "12ms" },
                  { name: "Real-time Sync", status: "Operational", time: "4ms" },
                  { name: "AI Inference Hub", status: "High Load", time: "1.4s" },
                  { name: "File Storage (S3)", status: "Operational", time: "45ms" },
                  { name: "Core Database", status: "Operational", time: "8ms" },
                ].map((system) => (
                  <div key={system.name} className="flex items-center justify-between p-4 border border-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${system.status === "Operational" ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{system.name}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${system.status === "Operational" ? "text-emerald-600" : "text-amber-600"}`}>
                        {system.status}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">{system.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Diagnostics */}
        <div className="space-y-8">
          <Card className="border-gray-100 shadow-sm bg-gray-900 text-white">
            <CardHeader>
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" /> Critical Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-800 rounded-xl border border-gray-700">
                <p className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-1">Storage Alert</p>
                <p className="text-sm text-gray-300">You've used 84% of your workspace storage. Consider archiving old projects.</p>
              </div>
              <div className="p-4 bg-gray-800 rounded-xl border border-gray-700">
                <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Security Update</p>
                <p className="text-sm text-gray-300">2 members haven't enabled 2FA. We recommend enforcing this in security settings.</p>
              </div>
              <Button className="w-full bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 hover:bg-gray-100 dark:bg-gray-800 font-bold">
                View All Alerts
              </Button>
            </CardContent>
          </Card>

          <Card className="border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Resource Usage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-gray-400">Monthly AI Tokens</span>
                  <span className="text-gray-900 dark:text-gray-50">12,402 / 50,000</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 w-[25%]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-gray-400">Automation Steps</span>
                  <span className="text-gray-900 dark:text-gray-50">4,192 / 10,000</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[42%]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest">
                  <span className="text-gray-400">File Storage</span>
                  <span className="text-gray-900 dark:text-gray-50">4.2 GB / 5 GB</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500 w-[84%]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
