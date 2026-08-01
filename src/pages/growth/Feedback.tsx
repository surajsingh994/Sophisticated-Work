import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";

import React, { useState } from "react";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import {
  MessageSquare,
  Plus,
  Search,
  Filter,
  ThumbsUp,
  MessageCircle,
  Bug,
  Lightbulb,
  Zap,
  MoreVertical,
  ChevronUp,
  Clock
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { EnterpriseModal } from "../../components/ui/enterprise-modal";
import { Label } from "../../components/ui/label";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "../../components/ui/badge";

export function Feedback() {
  const { user } = useAuth();

  const { feedback, voteOnFeedback, submitFeedback } = useProductGrowth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFeedback = feedback
    .filter((f) => filter === "ALL" || f.type === filter)
    .filter((f) => f.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const getTypeStyles = (type: string) => {
    switch (type) {
      case "BUG": return { bg: "bg-red-50", text: "text-red-700", icon: <Bug className="w-3.5 h-3.5" /> };
      case "FEATURE_REQUEST": return { bg: "bg-blue-50", text: "text-blue-700", icon: <Lightbulb className="w-3.5 h-3.5" /> };
      case "IMPROVEMENT": return { bg: "bg-purple-50", text: "text-purple-700", icon: <Zap className="w-3.5 h-3.5" /> };
      default: return { bg: "bg-gray-50 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", icon: <MessageSquare className="w-3.5 h-3.5" /> };
    }
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case "OPEN": return "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400";
      case "UNDER_REVIEW": return "bg-amber-100 text-amber-700";
      case "PLANNED": return "bg-blue-100 text-blue-700";
      case "IN_PROGRESS": return "bg-purple-100 text-purple-700";
      case "COMPLETED": return "bg-green-100 text-green-700";
      default: return "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800/50 pb-20 pt-12">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight mb-2">Feedback & Feature Requests</h1>
            <p className="text-gray-500">
              Help us improve Sophisticated Work. Vote on ideas or submit your own.
            </p>
          </div>
          <Button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary-600 hover:bg-primary-700 flex items-center gap-2 shadow-lg shadow-primary-500/20"
          >
            <Plus className="w-4 h-4" /> New Request
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search feedback..."
              className="w-full h-11 pl-10 pr-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {["ALL", "FEATURE_REQUEST", "BUG", "IMPROVEMENT"].map((t) => (
              <Button
                key={t}
                variant={filter === t ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(t)}
                className={`rounded-full px-4 h-11 text-xs font-bold ${
                  filter === t ? "bg-gray-900 hover:bg-gray-800" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400"
                }`}
              >
                {t === "ALL" ? "All Feedback" : t.replace("_", " ")}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {filteredFeedback.map((item) => {
            const styles = getTypeStyles(item.type);
            return (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 flex items-start gap-6 hover:shadow-md hover:border-primary-100 transition-all group"
              >
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <Button
                    variant="outline"
                    onClick={() => voteOnFeedback(item.id)}
                    className={`flex flex-col h-auto py-2 px-3 gap-1 border-gray-100 hover:border-primary-300 hover:bg-primary-50 transition-all group/vote ${
                      item.voterIds.includes("current-user-id") ? "bg-primary-50 border-primary-300 text-primary-600 shadow-sm" : "bg-gray-50 dark:bg-gray-800/50"
                    }`}
                  >
                    <ChevronUp className={`w-5 h-5 transition-transform group-hover/vote:-translate-y-0.5 ${item.voterIds.includes("current-user-id") ? "text-primary-600" : "text-gray-400"}`} />
                    <span className="text-xs font-extrabold">{item.votes}</span>
                  </Button>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className={`${styles.bg} ${styles.text} border-none font-bold text-[10px] uppercase tracking-wider py-0.5 flex items-center gap-1`}>
                      {styles.icon}
                      {item.type.replace("_", " ")}
                    </Badge>
                    <Badge className={`${getStatusStyles(item.status)} border-none font-bold text-[10px] uppercase tracking-wider py-0.5`}>
                      {item.status.replace("_", " ")}
                    </Badge>
                    <span className="text-[10px] font-bold text-gray-400 ml-auto flex items-center gap-1.5 uppercase">
                      <Clock className="w-3 h-3" />
                      {formatAppDate(item.createdAt, user)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 mb-2 group-hover:text-primary-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-4">
                    {item.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5 hover:text-gray-600 dark:text-gray-400 cursor-pointer transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      0 Comments
                    </span>
                    <span className="flex items-center gap-1.5">
                      By {item.userName}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredFeedback.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">No feedback found</h3>
            <p className="text-gray-500">Try adjusting your filters or search query.</p>
          </div>
        )}
      </div>

      {/* Simplified New Request Modal */}
            <EnterpriseModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title="Submit Feedback"
        contentClassName="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={() => setIsModalOpen(false)}>Submit</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Type</Label>
            <select className="w-full border border-gray-300 dark:border-gray-700 rounded-md p-2 bg-white dark:bg-gray-900">
              <option>Bug Report</option>
              <option>Feature Request</option>
              <option>General Comment</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Details</Label>
            <textarea 
              rows={4} 
              className="w-full border border-gray-300 dark:border-gray-700 rounded-md p-2 bg-white dark:bg-gray-900"
              placeholder="Please describe..."
            />
          </div>
        </div>
      </EnterpriseModal>
    </div>
  );
}
