
import React from "react";
import { 
  Users, 
  MousePointer2, 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Target, 
  Zap, 
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Filter,
  Download
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from "recharts";
import { motion } from "motion/react";

const USER_ACTIVITY_DATA = [
  { day: "Mon", active: 2400, new: 400 },
  { day: "Tue", active: 1398, new: 300 },
  { day: "Wed", active: 9800, new: 2000 },
  { day: "Thu", active: 3908, new: 278 },
  { day: "Fri", active: 4800, new: 189 },
  { day: "Sat", active: 3800, new: 239 },
  { day: "Sun", active: 4300, new: 349 },
];

const FEATURE_USAGE_DATA = [
  { name: "Projects", value: 400 },
  { name: "Tasks", value: 300 },
  { name: "AI Chat", value: 300 },
  { name: "Automation", value: 200 },
  { name: "Integrations", value: 278 },
  { name: "Files", value: 189 },
];

const COLORS = ["#0ea5e9", "#6366f1", "#a855f7", "#ec4899", "#f43f5e", "#f59e0b"];

export function ProductAnalytics() {
  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">Product Analytics</h1>
          <p className="text-gray-500 mt-1">Deep insights into user behavior, feature adoption, and platform growth.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-10 px-4 rounded-xl border-gray-200 dark:border-gray-700 font-bold text-sm">
            <Filter className="w-4 h-4 mr-2" /> Last 30 Days
          </Button>
          <Button className="bg-gray-900 hover:bg-gray-800 text-white font-bold h-10 px-6 rounded-xl shadow-lg shadow-gray-900/10">
            <Download className="w-4 h-4 mr-2" /> Export Report
          </Button>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Daily Active Users", value: "1,284", change: "+12.5%", isPositive: true, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Feature Adoption", value: "68%", change: "+4.2%", isPositive: true, icon: MousePointer2, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Task Velocity", value: "42.5", change: "-2.1%", isPositive: false, icon: Target, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "AI Interactions", value: "8.4k", change: "+24%", isPositive: true, icon: Sparkles, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="border-gray-100 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-xl ${kpi.bg} ${kpi.color}`}>
                    <kpi.icon className="w-5 h-5" />
                  </div>
                  <div className={`flex items-center gap-1 text-xs font-bold ${kpi.isPositive ? "text-emerald-600" : "text-amber-600"}`}>
                    {kpi.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {kpi.change}
                  </div>
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{kpi.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 border-gray-100 shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>User Growth & Activity</CardTitle>
                <CardDescription>Daily active users vs new registrations.</CardDescription>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-xs text-gray-500 font-medium">Active Users</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-200" />
                  <span className="text-xs text-gray-500 font-medium">New Signups</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={USER_ACTIVITY_DATA}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #f1f5f9', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="active" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" />
                <Area type="monotone" dataKey="new" stroke="#bfdbfe" strokeWidth={2} fillOpacity={0.1} fill="#bfdbfe" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Feature Usage */}
        <Card className="border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle>Feature Distribution</CardTitle>
            <CardDescription>Most utilized platform modules.</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={FEATURE_USAGE_DATA} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} width={100} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #f1f5f9', borderRadius: '12px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {FEATURE_USAGE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle>User Retention</CardTitle>
            <CardDescription>Cohort analysis over the last 12 weeks.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { week: "Week 1", retention: 100 },
                { week: "Week 2", retention: 84 },
                { week: "Week 4", retention: 62 },
                { week: "Week 8", retention: 48 },
                { week: "Week 12", retention: 42 },
              ].map((row) => (
                <div key={row.week} className="flex items-center gap-4">
                  <span className="text-xs font-bold text-gray-500 w-16 uppercase tracking-widest">{row.week}</span>
                  <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${row.retention}%` }}
                      className="h-full bg-primary-500"
                    />
                  </div>
                  <span className="text-xs font-bold text-gray-900 dark:text-gray-50 w-12 text-right">{row.retention}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle>Engagement Insights</CardTitle>
            <CardDescription>Key findings from user interaction data.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex gap-4">
              <TrendingUp className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
              <div>
                <p className="text-sm font-bold text-emerald-900">High Conversion Rate</p>
                <p className="text-xs text-emerald-700 leading-relaxed">Users who enable AI within the first hour of onboarding are 3x more likely to remain active after 30 days.</p>
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex gap-4">
              <Zap className="w-5 h-5 text-blue-600 shrink-0 mt-1" />
              <div>
                <p className="text-sm font-bold text-blue-900">Automation Opportunity</p>
                <p className="text-xs text-blue-700 leading-relaxed">Top 10% of workspaces perform 80% of repetitive task updates manually. Recommend automation templates.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
