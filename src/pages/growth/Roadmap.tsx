
import React, { useState } from "react";
import { useProductGrowth } from "../../contexts/ProductGrowthContext";
import {
  ChevronUp,
  Clock,
  CheckCircle2,
  Rocket,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  MessageSquarePlus,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { motion } from "motion/react";
import { Badge } from "../../components/ui/badge";

export function Roadmap() {
  const { roadmap, voteOnRoadmap } = useProductGrowth();
  const [filter, setFilter] = useState<string>("ALL");

  const filteredRoadmap = roadmap.filter(
    (item) => filter === "ALL" || item.status === filter
  );

  const columns = [
    { id: "BACKLOG", name: "Under Consideration", icon: <Clock className="w-4 h-4" /> },
    { id: "PLANNED", name: "Planned", icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: "IN_PROGRESS", name: "In Progress", icon: <Sparkles className="w-4 h-4" /> },
    { id: "RELEASED", name: "Released", icon: <Rocket className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800/30 pb-20 pt-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 tracking-tight mb-2">Product Roadmap</h1>
            <p className="text-gray-500">
              See what we're building and help shape the future of Sophisticated Work.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button className="bg-primary-600 hover:bg-primary-700 flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4" /> Submit Feature Request
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {columns.map((col) => (
            <div key={col.id} className="flex flex-col gap-4">
              <div className="flex items-center gap-2 px-2 py-1">
                <div className="p-1.5 rounded-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-500">
                  {col.icon}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-gray-50 text-sm">{col.name}</h3>
                <span className="ml-auto text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                  {roadmap.filter(item => item.status === col.id).length}
                </span>
              </div>

              <div className="space-y-4">
                {roadmap
                  .filter((item) => item.status === col.id)
                  .map((item) => (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-200 transition-all group relative"
                    >
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 dark:text-gray-50 text-sm group-hover:text-primary-600 transition-colors mb-1">
                            {item.title}
                          </h4>
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => voteOnRoadmap(item.id)}
                          className={`flex flex-col h-auto py-1.5 px-2.5 gap-0 border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:bg-primary-50 transition-all ${
                            item.voterIds.includes("current-user-id") ? "bg-primary-50 border-primary-300 text-primary-600" : ""
                          }`}
                        >
                          <ChevronUp className="w-4 h-4" />
                          <span className="text-[10px] font-bold">{item.votes}</span>
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-50">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-[10px] bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-600 dark:text-gray-400 border-none px-2">
                            {tag}
                          </Badge>
                        ))}
                        {item.quarter && (
                          <span className="ml-auto text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            {item.quarter}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
