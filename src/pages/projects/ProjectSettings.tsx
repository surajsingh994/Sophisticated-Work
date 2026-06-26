import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Project, ProjectStatus, ProjectHealth } from "../../types";
import { useProjects } from "../../contexts/ProjectContext";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "../../components/ui/card";
import { Settings, Trash2, Archive, AlertTriangle } from "lucide-react";

interface ProjectSettingsProps {
  project: Project;
}

export function ProjectSettings({ project }: ProjectSettingsProps) {
  const { updateProject, deleteProject } = useProjects();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: project.name,
    description: project.description || "",
    department: project.department || "",
    status: project.status,
    health: project.health,
  });

  const handleSave = () => {
    updateProject(project.id, formData);
  };

  const handleDelete = () => {
    if (
      window.confirm(
        "Are you sure you want to delete this project? This action cannot be undone.",
      )
    ) {
      deleteProject(project.id);
      navigate("/projects");
    }
  };

  const handleArchive = () => {
    if (window.confirm("Are you sure you want to archive this project?")) {
      updateProject(project.id, { status: "ARCHIVED" });
      navigate("/projects");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-gray-400" />
        <h2 className="text-xl font-bold text-gray-900">Project Settings</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Information</CardTitle>
          <CardDescription>
            Update your project's basic details and status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              className="flex min-h-[100px] w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as ProjectStatus,
                  })
                }
              >
                <option value="PLANNING">Planning</option>
                <option value="ACTIVE">Active</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="health">Health</Label>
              <select
                id="health"
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                value={formData.health}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    health: e.target.value as ProjectHealth,
                  })
                }
              >
                <option value="EXCELLENT">Excellent</option>
                <option value="GOOD">Good</option>
                <option value="NEEDS_ATTENTION">Needs Attention</option>
                <option value="AT_RISK">At Risk</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t border-gray-100 bg-gray-50/50 flex justify-end">
          <Button onClick={handleSave}>Save Changes</Button>
        </CardFooter>
      </Card>

      <Card className="border-red-200">
        <CardHeader className="bg-red-50 rounded-t-xl border-b border-red-100">
          <CardTitle className="text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Danger Zone
          </CardTitle>
          <CardDescription className="text-red-600/80">
            Irreversible and destructive actions.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-medium text-gray-900">Archive Project</h4>
              <p className="text-sm text-gray-500 mt-1">
                Mark this project as archived. It will be hidden from default
                views but can be restored later.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleArchive}
              className="shrink-0 gap-2 border-gray-200 hover:bg-gray-50 text-gray-700"
            >
              <Archive className="w-4 h-4" />
              Archive Project
            </Button>
          </div>

          <div className="border-t border-gray-100" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="font-medium text-gray-900">Delete Project</h4>
              <p className="text-sm text-gray-500 mt-1">
                Permanently remove this project and all its data. This action
                cannot be undone.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleDelete}
              className="shrink-0 gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete Project
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
