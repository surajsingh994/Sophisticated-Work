import { useAuth } from "../../contexts/AuthContext";
import { formatAppDate } from "../../lib/dateUtils";
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useOrganization } from "../../contexts/OrganizationContext";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { Button } from "../../components/ui/button";
import { Settings, Trash2, Edit, ArrowLeft, Mail, Phone, MapPin, Briefcase, Calendar, Clock, CheckCircle2, ListTodo, FolderKanban, Activity, FileText, LineChart } from "lucide-react";
import { MemberModal } from "../../components/members/MemberModal";
import { cn } from "../../lib/utils";

type ProfileTab =
  | "overview"
  | "projects"
  | "tasks"
  | "activity"
  | "files"
  | "performance";

export function EmployeeProfile() {
  const { user } = useAuth();

  const { employeeId } = useParams();
  const navigate = useNavigate();
  const {
    getEmployee,
    getDepartment,
    getEmployeeTeams,
    getEmployee: getManager,
    deleteEmployee
  } = useOrganization();
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [isEditOpen, setIsEditOpen] = useState(false);

  const employee = employeeId ? getEmployee(employeeId) : undefined;

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to remove this member?")) {
      if (employee) {
        await deleteEmployee(employee.id);
        navigate("/teams");
      }
    }
  };

  if (!employee) {
    return (
      <div className="p-8 text-center text-gray-500 flex flex-col items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50 mb-2">
          Employee Not Found
        </h2>
        <Button variant="outline" onClick={() => navigate("/teams")}>
          Back to Directory
        </Button>
      </div>
    );
  }

  const department = employee.departmentId
    ? getDepartment(employee.departmentId)
    : undefined;
  const teams = getEmployeeTeams(employee.userId);
  const manager = employee.managerId
    ? getManager(employee.managerId)
    : undefined;

  const getAvailabilityColor = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-emerald-500";
      case "BUSY":
        return "bg-orange-500";
      case "IN_MEETING":
        return "bg-orange-500";
      case "FOCUS_MODE":
        return "bg-purple-500";
      case "ON_LEAVE":
      case "SICK_LEAVE":
      case "VACATION":
        return "bg-gray-400";
      default:
        return "bg-gray-300";
    }
  };

  const getAvailabilityText = (status: string) => {
    return status.replace("_", " ");
  };

  const tabs: { id: ProfileTab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: null },
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "tasks", label: "Tasks", icon: ListTodo },
    { id: "activity", label: "Activity", icon: Activity },
    { id: "files", label: "Files", icon: FileText },
    { id: "performance", label: "Performance", icon: LineChart },
  ];

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-800 overflow-y-auto">
      {/* Header Banner */}
      <div className="h-48 bg-gradient-to-r from-primary-600 to-primary-800 relative">
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-4 left-4 text-white hover:bg-white dark:bg-gray-900/20"
          onClick={() => navigate("/teams")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Directory
        </Button>
      </div>

      {/* Profile Content */}
      <div className="max-w-5xl mx-auto w-full px-6 -mt-16 pb-12 relative z-10">
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col md:flex-row gap-6 mb-6">
          <div className="relative shrink-0">
            <Avatar className="w-32 h-32 border-4 border-white shadow-md bg-white dark:bg-gray-900">
              <AvatarImage src={employee.avatarUrl || undefined} alt={employee.name} />
              <AvatarFallback className="bg-primary-50 text-primary-700 text-3xl font-semibold">
                {employee.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div
              className={cn(
                "absolute bottom-2 right-2 w-6 h-6 rounded-full border-4 border-white",
                getAvailabilityColor(employee.availability),
              )}
            />
          </div>

          <div className="flex-1 mt-2 md:mt-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                  {employee.name}
                </h1>
                <p className="text-primary-600 font-medium">
                  {employee.jobTitle}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Mail className="w-4 h-4 mr-2" /> Message
                </Button>
                <Button variant="outline" size="sm" onClick={() => setIsEditOpen(true)}>
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 dark:text-gray-400">
              {department && (
                <div className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-gray-400" />
                  {department.name}
                </div>
              )}
              {employee.location && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {employee.location}
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400" />
                {employee.timeZone.replace("_", " ")}
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "w-2 h-2 rounded-full",
                    getAvailabilityColor(employee.availability),
                  )}
                />
                <span className="capitalize">
                  {getAvailabilityText(employee.availability).toLowerCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-gray-200 dark:border-gray-700 mb-6 px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2",
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:border-gray-600",
              )}
            >
              {tab.icon && <tab.icon className="w-4 h-4" />}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
            <div className="md:col-span-2 space-y-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
                  About
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {employee.bio || "No biography provided."}
                </p>

                {employee.skills && employee.skills.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                      Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {employee.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
                  Workload
                </h3>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-100 flex flex-col items-center justify-center text-center">
                    <FolderKanban className="w-6 h-6 text-primary-500 mb-2" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-gray-50">4</span>
                    <span className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
                      Active Projects
                    </span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-100 flex flex-col items-center justify-center text-center">
                    <ListTodo className="w-6 h-6 text-orange-500 mb-2" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-gray-50">12</span>
                    <span className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
                      Assigned Tasks
                    </span>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-100 flex flex-col items-center justify-center text-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-2" />
                    <span className="text-2xl font-bold text-gray-900 dark:text-gray-50">48</span>
                    <span className="text-xs text-gray-500 uppercase font-semibold tracking-wide">
                      Completed
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Current Capacity
                    </span>
                    <span className="text-sm font-bold text-orange-600">
                      85%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full"
                      style={{ width: "85%" }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2 text-right">
                    Approaching full capacity
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
                  Teams
                </h3>
                {teams.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    Not assigned to any teams.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {teams.map((team) => (
                      <div
                        key={team.id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800"
                      >
                        <div className="w-10 h-10 rounded bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
                          {team.name.substring(0, 1)}
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-50">
                            {team.name}
                          </h4>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
                  Contact Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-gray-500">Email</p>
                      <a
                        href={`mailto:${employee.email}`}
                        className="text-sm text-primary-600 hover:underline"
                      >
                        {employee.email}
                      </a>
                    </div>
                  </div>
                  {employee.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs font-medium text-gray-500">
                          Phone
                        </p>
                        <a
                          href={`tel:${employee.phone}`}
                          className="text-sm text-gray-900 dark:text-gray-50"
                        >
                          {employee.phone}
                        </a>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        Join Date
                      </p>
                      <p className="text-sm text-gray-900 dark:text-gray-50">
                        {formatAppDate(employee.joinDate, user)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-50 mb-4">
                  Reporting
                </h3>
                {manager ? (
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      Reports to
                    </p>
                    <div
                      onClick={() => navigate(`/teams/employee/${manager.id}`)}
                      className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 dark:bg-gray-800 cursor-pointer -mx-2"
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={manager.avatarUrl || undefined} />
                        <AvatarFallback>
                          {manager.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50">
                          {manager.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {manager.jobTitle}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Top of hierarchy</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab !== "overview" && (
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
            <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              {activeTab === "projects" && (
                <FolderKanban className="w-8 h-8 text-gray-400" />
              )}
              {activeTab === "tasks" && (
                <ListTodo className="w-8 h-8 text-gray-400" />
              )}
              {activeTab === "activity" && (
                <Activity className="w-8 h-8 text-gray-400" />
              )}
              {activeTab === "files" && (
                <FileText className="w-8 h-8 text-gray-400" />
              )}
              {activeTab === "performance" && (
                <LineChart className="w-8 h-8 text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-50 capitalize mb-2">
              {activeTab}
            </h3>
            <p className="text-sm text-gray-500 max-w-sm">
              This module is currently in development and will be available in a
              future update.
            </p>
          </div>
        )}
      </div>

      <MemberModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        memberToEdit={employee as any}
      />
    </div>
  );
}
