import React from "react";
import { Project } from "../../types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import {
  Users,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  Pin,
  Activity,
} from "lucide-react";

interface ProjectOverviewProps {
  project: Project;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-gray-400" />
                Project Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none text-gray-600">
                <p>
                  {project.description || "No detailed description available."}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Status
                  </p>
                  <Badge variant="outline" className="bg-gray-50">
                    {project.status.replace("_", " ")}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Health
                  </p>
                  <Badge variant="outline" className="bg-gray-50">
                    {project.health.replace("_", " ")}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Department
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {project.department || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">
                    Visibility
                  </p>
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {project.visibility.toLowerCase()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Placeholders removed */}
        </div>

        {/* Right Column - Meta */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-gray-400" />
                Team Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-bold">
                      O
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Project Owner
                      </p>
                      <p className="text-xs text-gray-500">Owner Role</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    Owner
                  </Badge>
                </div>

                {/* Simulated Members */}
                {project.memberIds.length > 1 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                        T
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          Team Member
                        </p>
                        <p className="text-xs text-gray-500">Member Role</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      Member
                    </Badge>
                  </div>
                )}

                <button className="w-full mt-4 py-2 text-sm font-medium text-primary-600 bg-primary-50 rounded-md hover:bg-primary-100 transition-colors">
                  Manage Team
                </button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <CheckCircle2 className="w-4 h-4 text-primary-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Created</p>
                    <p className="text-sm text-gray-500">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <Calendar className="w-4 h-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Start Date
                    </p>
                    <p className="text-sm text-gray-500">
                      {project.startDate
                        ? new Date(project.startDate).toLocaleDateString()
                        : "Not set"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100">
                    <Clock className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Target Date
                    </p>
                    <p className="text-sm text-gray-500">
                      {project.targetDate
                        ? new Date(project.targetDate).toLocaleDateString()
                        : "Not set"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
