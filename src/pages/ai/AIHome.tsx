import React from "react";
import {
  Bot,
  Sparkles,
  MessageSquare,
  ListTodo,
  FileText,
  Zap,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAI } from "../../contexts/AIContext";

export function AIHome() {
  const navigate = useNavigate();
  const { createConversation } = useAI();

  const handleStartChat = () => {
    const conv = createConversation("New Conversation");
    navigate("/ai/chat");
  };

  const suggestions = [
    {
      title: "Summarize recent tasks",
      icon: ListTodo,
      color: "text-blue-500 bg-blue-50",
    },
    {
      title: "Generate meeting notes",
      icon: FileText,
      color: "text-emerald-500 bg-emerald-50",
    },
    {
      title: "Analyze team workload",
      icon: Zap,
      color: "text-amber-500 bg-amber-50",
    },
    {
      title: "Draft project proposal",
      icon: Sparkles,
      color: "text-purple-500 bg-purple-50",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-gradient-to-br from-primary-900 to-primary-800 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white dark:bg-gray-900/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-400/20 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-3 mb-4 text-primary-200 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Sophisticated Intelligence</span>
          </div>
          <h2 className="text-3xl font-bold mb-4">
            Good morning. How can I help you accelerate your work today?
          </h2>
          <p className="text-primary-100 mb-8 text-lg">
            Your AI assistant is ready to help you plan, summarize, analyze, and
            create.
          </p>
          <div className="flex gap-4">
            <Button
              size="lg"
              className="bg-white dark:bg-gray-900 text-primary-900 hover:bg-gray-100 dark:bg-gray-800 font-medium"
              onClick={handleStartChat}
            >
              <MessageSquare className="w-5 h-5 mr-2" /> Start New Chat
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary-400 text-white hover:bg-primary-700 font-medium"
              onClick={() => navigate("/ai/templates")}
            >
              <ListTodo className="w-5 h-5 mr-2" /> Browse Templates
            </Button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-4">
          Suggested Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group"
              onClick={handleStartChat}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${s.color}`}
              >
                <s.icon className="w-5 h-5" />
              </div>
              <h4 className="font-medium text-gray-900 dark:text-gray-50 mb-1">{s.title}</h4>
              <p className="text-sm text-gray-500">Tap to start</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50">
              Recent Conversations
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-600 hover:bg-primary-50"
              onClick={() => navigate("/ai/history")}
            >
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:bg-gray-800 cursor-pointer border border-transparent hover:border-gray-100 transition-colors"
                onClick={() => navigate("/ai/chat")}
              >
                <div className="w-8 h-8 rounded bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">
                    Q3 Product Campaign Brainstorm
                  </p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50">
              Workspace Insights
            </h3>
            <span className="px-2.5 py-1 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Auto-generated
            </span>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
              <h4 className="text-sm font-semibold text-blue-900 mb-1">
                High Workload Detected
              </h4>
              <p className="text-sm text-blue-700">
                The Design Team has 24 overdue tasks. Consider reassigning to
                available members.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3 bg-white dark:bg-gray-900 border-blue-200 text-blue-700 hover:bg-blue-50"
              >
                View Workload
              </Button>
            </div>
            <div className="p-4 bg-amber-50 border border-amber-100 rounded-lg">
              <h4 className="text-sm font-semibold text-amber-900 mb-1">
                Project Risk: Q4 Launch
              </h4>
              <p className="text-sm text-amber-700">
                3 blocking tasks have been stalled for over 48 hours. Review is
                required.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3 bg-white dark:bg-gray-900 border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                Review Project
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
