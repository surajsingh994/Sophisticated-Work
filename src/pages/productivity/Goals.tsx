import React from "react";
import { useProductivity } from "../../contexts/ProductivityContext";
import { Target, TrendingUp, CheckCircle2, Clock, Plus } from "lucide-react";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";

interface Props {
  searchQuery: string;
}

export function Goals({ searchQuery }: Props) {
  const { goals } = useProductivity();

  const filteredGoals = goals.filter((g) =>
    g.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">My Goals</h2>
          <p className="text-sm text-gray-500 mt-1">
            Track your daily, weekly, and monthly objectives.
          </p>
        </div>
        <Button className="bg-primary-600 hover:bg-primary-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> New Goal
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Daily Goals */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" /> Daily
          </h3>
          <div className="space-y-3">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 hover:border-primary-300 transition-colors cursor-pointer group">
              <div className="flex items-start justify-between mb-2">
                <p className="font-medium text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                  Clear Inbox
                </p>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
                  Done
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">0 emails pending</p>
              <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: "100%" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Goals */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <Target className="w-4 h-4 text-gray-400" /> Weekly
          </h3>
          <div className="space-y-3">
            {filteredGoals
              .filter((g) => g.timeframe === "WEEKLY")
              .map((goal) => (
                <div
                  key={goal.id}
                  className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 hover:border-primary-300 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                      {goal.title}
                    </p>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                      {Math.round((goal.progress / goal.target) * 100)}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">
                    {goal.progress} / {goal.target} {goal.unit}
                  </p>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{
                        width: `${(goal.progress / goal.target) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Monthly Goals */}
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-50 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gray-400" /> Monthly
          </h3>
          <div className="space-y-3">
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-4 hover:border-primary-300 transition-colors cursor-pointer group">
              <div className="flex items-start justify-between mb-2">
                <p className="font-medium text-gray-900 dark:text-gray-50 group-hover:text-primary-600 transition-colors">
                  Close 5 Enterprise Deals
                </p>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-50 text-purple-600">
                  40%
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">2 / 5 deals</p>
              <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 rounded-full"
                  style={{ width: "40%" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
