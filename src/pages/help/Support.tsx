import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";

import React, { useState } from "react";
import { 
  MessageSquare, 
  LifeBuoy, 
  Mail, 
  History, 
  Sparkles, 
  Plus, 
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  Send,
  Paperclip
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import { motion, AnimatePresence } from "motion/react";

export function Support() {
  const { user } = useAuth();

  const { supportTickets } = useProductGrowth();
  const [view, setView] = useState<"overview" | "ticket" | "chat">("overview");

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 font-sans">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">Support Center</h1>
          <p className="text-gray-500 mt-1">Get help from our team or interact with our AI assistant.</p>
        </div>
        <Button onClick={() => setView("ticket")} className="bg-primary-600 hover:bg-primary-700 text-white font-bold h-11 px-8 rounded-xl shadow-lg shadow-primary-500/20">
          <Plus className="w-4 h-4 mr-2" /> New Support Ticket
        </Button>
      </header>

      {view === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card 
                onClick={() => setView("chat")}
                className="border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group bg-gradient-to-br from-white to-gray-50/50"
              >
                <CardContent className="p-8">
                  <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-2">Gemini AI Assistant</h3>
                  <p className="text-sm text-gray-500 mb-6">Instant answers to your questions, troubleshooting, and workspace optimization.</p>
                  <div className="flex items-center text-amber-600 text-sm font-bold gap-2">
                    Start AI Chat <ArrowRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group bg-gradient-to-br from-white to-gray-50/50">
                <CardContent className="p-8">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-2">Live Support</h3>
                  <p className="text-sm text-gray-500 mb-6">Chat with our human support experts. Available 24/7 for Enterprise customers.</p>
                  <div className="flex items-center text-blue-600 text-sm font-bold gap-2">
                    Open Live Chat <ArrowRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Support Tickets */}
            <Card className="border-gray-100 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Your Support History</CardTitle>
                  <CardDescription>Track the status of your open and resolved tickets.</CardDescription>
                </div>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="Search tickets..." className="pl-10 h-9 rounded-xl border-gray-100" />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-50">
                  {supportTickets.length === 0 ? (
                    <div className="p-12 text-center">
                      <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <History className="w-8 h-8 text-gray-300" />
                      </div>
                      <p className="text-gray-500 font-medium">No support tickets found.</p>
                    </div>
                  ) : (
                    supportTickets.map((ticket) => (
                      <div key={ticket.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:bg-gray-800/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={`p-2.5 rounded-xl ${
                            ticket.status === "OPEN" ? "bg-amber-50 text-amber-600" :
                            ticket.status === "PENDING" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                          }`}>
                            {ticket.status === "RESOLVED" ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-gray-900 dark:text-gray-50 truncate">{ticket.subject}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-xs text-gray-400 font-medium">#{ticket.id.slice(0, 8)}</span>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-400">Last update {formatAppDate(ticket.updatedAt, user)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                            ticket.status === "OPEN" ? "bg-amber-100 text-amber-700" :
                            ticket.status === "PENDING" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                          }`}>
                            {ticket.status.replace("_", " ")}
                          </span>
                          <ArrowRight className="w-4 h-4 text-gray-300" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact Methods */}
          <div className="space-y-6">
            <Card className="border-gray-100 shadow-sm overflow-hidden">
              <div className="h-24 bg-gray-900 flex items-center px-6">
                <h3 className="text-white font-bold text-lg">Direct Contact</h3>
              </div>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-50">Email Support</p>
                    <p className="text-xs text-gray-500 mb-2">Typically responds in 4h</p>
                    <a href="mailto:support@sophisticated.work" className="text-sm text-primary-600 font-bold">support@sophisticated.work</a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                    <LifeBuoy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-50">Developer API Support</p>
                    <p className="text-xs text-gray-500 mb-2">Technical & implementation help</p>
                    <a href="#" className="text-sm text-primary-600 font-bold">Visit API Docs</a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-primary-100 bg-primary-50/30 shadow-sm border">
              <CardContent className="p-6">
                <h4 className="font-bold text-primary-900 mb-2">Priority Support</h4>
                <p className="text-xs text-primary-700 leading-relaxed mb-4">
                  Your enterprise plan includes a dedicated account manager and 30-minute response time for critical issues.
                </p>
                <Button className="w-full bg-primary-600 hover:bg-primary-700 font-bold shadow-sm">
                  Contact Account Manager
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {view === "ticket" && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="max-w-2xl mx-auto border-gray-100 shadow-sm">
            <CardHeader>
              <CardTitle>Create Support Ticket</CardTitle>
              <CardDescription>Provide as much detail as possible so our team can help you faster.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Subject</label>
                <Input placeholder="Brief summary of the issue" className="h-11 rounded-xl bg-gray-50 dark:bg-gray-800/50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Category</label>
                <select className="w-full h-11 px-4 border border-gray-100 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option>Technical Issue</option>
                  <option>Billing & Subscription</option>
                  <option>Feature Request</option>
                  <option>Bug Report</option>
                  <option>Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Description</label>
                <textarea 
                  placeholder="Tell us what happened..." 
                  className="w-full min-h-[150px] rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none p-4 text-sm"
                />
              </div>
              <div className="p-6 border-2 border-dashed border-gray-100 rounded-2xl flex flex-col items-center justify-center gap-2 bg-gray-50 dark:bg-gray-800/30">
                <Paperclip className="w-6 h-6 text-gray-400" />
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Attach Screenshots (Max 5MB)</p>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="ghost" onClick={() => setView("overview")} className="font-bold">Cancel</Button>
                <Button className="bg-primary-600 hover:bg-primary-700 font-bold px-8 rounded-xl">Submit Ticket</Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {view === "chat" && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="max-w-3xl mx-auto h-[600px] border-gray-100 shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white dark:bg-gray-900 rounded-2xl flex items-center justify-center shadow-sm border border-amber-100">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-gray-50">Gemini Assistant</h3>
                  <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Active & Ready</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setView("overview")}>
                <X className="w-5 h-5 text-gray-400" />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50 dark:bg-gray-800/30">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </div>
                <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 rounded-2xl rounded-tl-none shadow-sm max-w-[80%]">
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    Hello! I'm your Gemini-powered assistant. How can I help you today? I can assist with platform navigation, task management, or workspace optimization.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white dark:bg-gray-900 border-t border-gray-100">
              <div className="relative">
                <Input 
                  placeholder="Ask me anything..." 
                  className="h-14 pl-6 pr-16 rounded-2xl border-gray-100 bg-gray-50 dark:bg-gray-800 focus-visible:ring-amber-500"
                />
                <Button size="icon" className="absolute right-2 top-2 h-10 w-10 bg-amber-500 hover:bg-amber-600 rounded-xl">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

function X({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}
