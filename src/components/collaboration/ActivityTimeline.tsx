import React from "react";
import { useCollaboration } from "../../contexts/CollaborationContext";
import { useOrganization } from "../../contexts/OrganizationContext";
import type { Activity } from "../../types";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";
import {
  Activity as ActivityIcon,
  UserPlus,
  CheckCircle2,
  Circle,
  Clock,
  MessageSquare,
  Paperclip,
  AlertCircle,
  Edit2,
  Zap,
} from "lucide-react";
import { cn } from "../../lib/utils";

interface ActivityTimelineProps {
  taskId: string;
}

export function ActivityTimeline({ taskId }: ActivityTimelineProps) {
  const { getTaskActivities } = useCollaboration();
  const { employees } = useOrganization();
  const activities = getTaskActivities(taskId);

  if (activities.length === 0) {
    return (
      <div className="py-8 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
          <ActivityIcon className="w-5 h-5 text-gray-400" />
        </div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">
          Activity Tracking
        </h4>
        <p className="text-xs text-gray-500">
          Task history and updates will appear here.
        </p>
      </div>
    );
  }

  const getActivityConfig = (activity: Activity) => {
    switch (activity.type) {
      case "TASK_CREATED":
        return {
          icon: Zap,
          color: "text-primary-600 bg-primary-100",
          text: "created this task",
        };
      case "STATUS_CHANGED":
        return {
          icon: CheckCircle2,
          color: "text-emerald-600 bg-emerald-100",
          text: "changed the status",
        };
      case "PRIORITY_CHANGED":
        return {
          icon: AlertCircle,
          color: "text-orange-600 bg-orange-100",
          text: "changed priority",
        };
      case "DUE_DATE_CHANGED":
        return {
          icon: Clock,
          color: "text-blue-600 bg-blue-100",
          text: "changed due date",
        };
      case "ASSIGNEE_CHANGED":
        return {
          icon: UserPlus,
          color: "text-purple-600 bg-purple-100",
          text: "changed assignee",
        };
      case "COMMENT_ADDED":
        return {
          icon: MessageSquare,
          color: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800",
          text: "left a comment",
        };
      case "ATTACHMENT_ADDED":
        return {
          icon: Paperclip,
          color: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800",
          text: "attached a file",
          meta: activity.metadata?.filename,
        };
      case "TASK_COMPLETED":
        return {
          icon: CheckCircle2,
          color: "text-emerald-600 bg-emerald-100",
          text: "completed this task",
        };
      case "TASK_REOPENED":
        return {
          icon: Circle,
          color: "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800",
          text: "reopened this task",
        };
      default:
        return {
          icon: Edit2,
          color: "text-gray-500 bg-gray-100 dark:bg-gray-800",
          text: "updated the task",
        };
    }
  };

  return (
    <div className="relative pl-3 space-y-6 animate-in fade-in duration-300 pb-8">
      {/* Vertical line connecting timeline */}
      <div className="absolute top-4 bottom-0 left-[27px] w-px bg-gray-100 dark:bg-gray-800" />

      {activities.map((activity) => {
        const config = getActivityConfig(activity);
        const Icon = config.icon;
        
        const employee = employees.find(e => e.userId === activity.actorId);
        const name = employee?.name || `User ${activity.actorId.substring(0, 4)}`;

        return (
          <div key={activity.id} className="relative flex gap-4 items-start">
            <div className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-gray-900 ring-8 ring-white shrink-0">
              <Avatar className="w-6 h-6">
                {employee?.avatarUrl && <AvatarImage src={employee.avatarUrl || undefined} />}
                <AvatarFallback className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] font-bold">
                  {name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="flex-1 min-w-0 pt-1">
              <div className="text-sm">
                <span className="font-semibold text-gray-900 dark:text-gray-50">
                  {name}
                </span>{" "}
                <span className="text-gray-600 dark:text-gray-400">{config.text}</span>
              </div>
              <div className="text-xs text-gray-400 mt-0.5">
                {formatDistanceToNow(new Date(activity.createdAt), {
                  addSuffix: true,
                })}
              </div>

              {config.meta && (
                <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-2 rounded border border-gray-100 flex items-center gap-2">
                  <div
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center shrink-0",
                      config.color,
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="truncate">{config.meta}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
