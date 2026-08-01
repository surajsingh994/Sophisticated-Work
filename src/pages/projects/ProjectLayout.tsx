import React, { useState, useEffect } from "react";
import {
  useParams,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
  useLocation, Outlet,
} from "react-router-dom";
import { useProjects } from "../../contexts/ProjectContext";
import { usePreferences } from "../../contexts/PreferenceContext";
import { useTasks } from "../../contexts/TaskContext";
import { useAuth } from "../../contexts/AuthContext";
import { useMembers } from "../../contexts/MemberContext";
import { Button } from "../../components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "../../components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "../../components/ui/dropdown-menu";
import { Star,
  MoreHorizontal,
  Layout,
  CheckSquare,
  Calendar,
  Activity,
  Files,
  FileText,
  Settings,
  ChevronDown, Pin, ChevronUp,
  Sparkles,
  Zap,
  Target,
  History,
  Table,
  KanbanSquare,
  UserCircle,
  Users, Video, Bot, Copy, Archive, Download, Printer, Trash2, Bell, ListTodo, AlertCircle, Clock, MessageSquare } from "lucide-react";
import { ProjectDeleteModal } from "../../components/projects/ProjectDeleteModal";
import { ProjectArchiveModal } from "../../components/projects/ProjectArchiveModal";
import { ShareProjectModal } from "../../components/projects/ShareProjectModal";


import { AIProjectActions } from "../../components/projects/AIProjectActions";

export function ProjectLayout() {
  const { projectId } = useParams<{ projectId: string }>();
  const { getProject, duplicateProject, updateProject } = useProjects();
  const { preferences, updatePreferences } = usePreferences();
  const { getProjectTasks } = useTasks();
  const { user } = useAuth();
  const { getMember } = useMembers();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const project = getProject(projectId || "");
  const isPinned = project ? preferences.pinnedProjects.includes(project.id) : false;
  const toggleFavorite = () => {
    if (!project) return;
    const newPinned = isPinned ? preferences.pinnedProjects.filter(id => id !== project.id) : [...preferences.pinnedProjects, project.id];
    updatePreferences({ pinnedProjects: newPinned });
  };
  const projectTasks = getProjectTasks(project?.id || "");
  const completedTasksCount = projectTasks.filter(t => t.status === "COMPLETED").length;
  const totalTasksCount = projectTasks.filter(t => t.status !== "DELETED").length;
  const isProjectComplete = totalTasksCount > 0 && completedTasksCount === totalTasksCount;
  const isGenuinelyIncomplete = totalTasksCount > 0 && completedTasksCount < totalTasksCount;
  
  const [showCompletionMoment, setShowCompletionMoment] = useState(false);
  const [prevIsComplete, setPrevIsComplete] = useState(isProjectComplete);

  useEffect(() => {
    if (isProjectComplete && !prevIsComplete && project && !project.completionCelebrationShown) {
      setShowCompletionMoment(true);
      setTimeout(() => setShowCompletionMoment(false), 2500);
      updateProject(project.id, { completionCelebrationShown: true });
    } else if (isGenuinelyIncomplete && project && project.completionCelebrationShown) {
      updateProject(project.id, { completionCelebrationShown: false });
    }
    setPrevIsComplete(isProjectComplete);
  }, [isProjectComplete, isGenuinelyIncomplete, prevIsComplete, project?.completionCelebrationShown, project?.id, updateProject]);
  
  
  const isOwner = user?.id === project?.ownerId;
  const owner = getMember ? getMember(project?.ownerId || "") : undefined;
  const overdueTasksCount = projectTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "COMPLETED" && t.status !== "DELETED").length;
  const blockedTasksCount = projectTasks.filter(t => t.status === "BLOCKED").length;


  
  const [isHeaderPinned, setIsHeaderPinned] = useState(
    preferences?.layout?.projectHeaderPinned || false
  );
  
  // We don't use isScrolled anymore

  
  const togglePin = () => {
    const newVal = !isHeaderPinned;
    setIsHeaderPinned(newVal);
    if (updatePreferences) {
      updatePreferences({ layout: { ...preferences?.layout, projectHeaderPinned: newVal } });
    }
  };

  if (!project) {
    return (

      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">
            Project not found
          </h2>
          <p className="text-gray-500 mb-6">
            The project you're looking for doesn't exist or you don't have
            access.
          </p>
          <Button onClick={() => navigate("/projects")}>
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    { label: "Overview", path: `/projects/${project.id}`, icon: Layout, exact: true },
    { label: "List", path: `/projects/${project.id}/list`, icon: CheckSquare, disabled: false },
    { label: "Board", path: `/projects/${project.id}/board`, icon: KanbanSquare, disabled: false },
    { label: "Calendar", path: `/projects/${project.id}/calendar`, icon: Calendar, disabled: false },
    { label: "Timeline", path: `/projects/${project.id}/timeline`, icon: Activity, disabled: false },
    { label: "Notes", path: `/projects/${project.id}/notes`, icon: FileText, disabled: false },
    { label: "Meetings", path: `/projects/${project.id}/meetings`, icon: Video, disabled: false },
    { label: "Files", path: `/projects/${project.id}/files`, icon: Files, disabled: false },
  ];

  return (
    <>
      <AnimatePresence>
        {showCompletionMoment && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
          >
            <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: [0.8, 1.1, 1] }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-2xl flex flex-col items-center max-w-sm w-full mx-4 border border-primary-100 dark:border-primary-900/50"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-100 to-primary-50 dark:from-primary-900/40 dark:to-primary-800/20 opacity-50" />
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mb-2 z-10 shadow-inner">
                 <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 z-10">Project Complete</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 z-10">All tasks have been finished. Excellent work.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
    <div className="flex flex-col bg-white dark:bg-gray-900 min-h-full">
      
      {/* 1. Static Main Header (Normal Document Flow) */}
      <div className="flex-none bg-white dark:bg-gray-900 pb-0">
        <div 
          className="h-[3px] w-full" 
          style={{ background: 'linear-gradient(to right, #067400, #0A9A00)' }} 
        />

        <div className="px-4 md:px-8 pt-5 pb-4 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border border-gray-100 dark:border-gray-800 text-4xl shadow-sm"
              style={{ backgroundColor: project.brandColor ? `${project.brandColor}15` : "#f3f4f6" }}
            >
              {project.emoji || "📁"}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3">
                <h1 className="font-bold text-gray-900 dark:text-gray-50 tracking-tight cursor-default text-2xl">
                  {project.name}
                </h1>
                
                <Badge variant="outline" className="font-mono text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                  {project.shortCode || "PRJ"}
                </Badge>
                
                {project.status === "ACTIVE" ? (
                  <Badge className="bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-full px-2.5 font-medium shadow-none">Active</Badge>
                ) : project.status === "PLANNING" ? (
                  <Badge className="bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded-full px-2.5 font-medium shadow-none">Planning</Badge>
                ) : project.status === "COMPLETED" ? (
                  <Badge className="bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 rounded-full px-2.5 font-medium shadow-none">Completed</Badge>
                ) : project.status === "ARCHIVED" ? (
                  <Badge className="bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200 rounded-full px-2.5 font-medium shadow-none">Archived</Badge>
                ) : (
                  <Badge className="bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 rounded-full px-2.5 font-medium shadow-none">{project.status}</Badge>
                )}
              </div>

              {project.description && (
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-2xl mt-1 line-clamp-2">
                  {project.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <AIProjectActions project={project} />
            <Button
              variant="outline"
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none"
              onClick={() => toggleFavorite()}
              size="icon"
            >
              <Star className="w-4 h-4" fill={isPinned ? "currentColor" : "none"} color={isPinned ? "#f59e0b" : "currentColor"} />
            </Button>
            <Button 
              variant="outline" 
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700 bg-transparent shadow-sm"
              onClick={() => setIsShareModalOpen(true)}
            >
              Share
            </Button>
            <Button 
              variant="outline" 
              size="icon"
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none"
            >
              <Bell className="w-4 h-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-gray-100 dark:hover:bg-gray-800 border-transparent hover:border-gray-200 dark:hover:border-gray-700 bg-transparent shadow-none">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate(`/projects/${project.id}/settings`)}>
                  <Settings className="w-4 h-4 mr-2" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsDeleteModalOpen(true)} className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* 2. Sticky Tabs Bar - Single Navigation Container */}
      <div className="flex-none sticky top-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 h-14 px-4 md:px-8 flex items-center">
        <div 
          className="flex items-center gap-3 shrink-0 cursor-pointer overflow-hidden mr-6" 
          onClick={() => {
             const mainEl = document.querySelector('main');
             if (mainEl) {
               mainEl.scrollTo({ top: 0, behavior: 'smooth' });
             }
          }}
        >
          <div 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
            style={{ backgroundColor: project.brandColor ? `${project.brandColor}15` : "#f3f4f6" }}
          >
            {project.emoji || "📁"}
          </div>
          <span className="font-bold text-gray-900 dark:text-gray-50 text-base truncate">
            {project.name}
          </span>
        </div>

        <nav className="flex items-center overflow-x-auto no-scrollbar w-full h-full">
          {tabs.map((tab) => (
            <NavLink
              key={tab.label}
              to={tab.path}
              end={tab.exact}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 h-full text-sm font-medium whitespace-nowrap border-b-2 transition-colors focus:outline-none ${
                  isActive
                    ? "border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-900/10"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`
              }
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </NavLink>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 px-3 h-full text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors focus:outline-none cursor-pointer">
                More
                <ChevronDown className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate(`/projects/${project.id}/activity`)}>
                <History className="w-4 h-4 mr-2" /> Activity
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/projects/${project.id}/discussions`)}>
                <Sparkles className="w-4 h-4 mr-2" /> Discussions
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      {/* 3. Project Content */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-800 relative flex flex-col">
        <Outlet />
      </div>

      <ProjectDeleteModal 
        project={project}
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
      />
      
      <ShareProjectModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        project={project} 
      />

      <ProjectArchiveModal 
        project={project}
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
      />
    </div>
    </>
  );
}
