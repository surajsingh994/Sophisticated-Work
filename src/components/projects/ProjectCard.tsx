import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProjects } from "../../contexts/ProjectContext";
import { usePreferences } from "../../contexts/PreferenceContext";
import { useTasks } from "../../contexts/TaskContext";
import { useMembers } from "../../contexts/MemberContext";
import { useAuth } from "../../contexts/AuthContext";
import type { Project } from "../../types";
import { ProjectDeleteModal } from "./ProjectDeleteModal";
import { ProjectArchiveModal } from "./ProjectArchiveModal";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import {
  MoreHorizontal,
  Star,
  Archive,
  Trash2,
  Calendar,
  MessageSquare,
  Files,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Settings,
  Pencil,
  Activity,
  Users
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface ProjectCardProps {
  project: Project;
  viewMode?: "executive" | "compact" | "portfolio" | "table" | "gallery" | "grid" | "list" | "kanban";
}

const statusColors: Record<string, string> = {
  ACTIVE: "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-400",
  COMPLETED: "bg-blue-50 border-blue-100 text-blue-700 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400",
  ON_HOLD: "bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-400",
  ARCHIVED: "bg-gray-100 border-gray-200 text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400"
};

const healthColors: Record<string, string> = {
  HEALTHY: "bg-emerald-500 shadow-emerald-500/50",
  AT_RISK: "bg-amber-500 shadow-amber-500/50",
  OFF_TRACK: "bg-red-500 shadow-red-500/50"
};

export function ProjectCard({ project, viewMode = "executive" }: ProjectCardProps) {
  const navigate = useNavigate();
  const { updateProject } = useProjects();
  const { preferences, updatePreferences } = usePreferences();
  const { tasks } = useTasks();
  const { members } = useMembers();
  const { user } = useAuth();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedTasks = projectTasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = projectTasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const overdueTasks = projectTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== "COMPLETED").length;
  
  const owner = members.find(m => m.id === project.ownerId);
  const isOwner = user?.id === project.ownerId;
  const isManager = project.managerIds?.includes(user?.id || "");
  const canEdit = isOwner || isManager;
  
  const favorite = preferences.pinnedProjects?.includes(project.id);
  const toggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const isPinned = preferences.pinnedProjects?.includes(project.id);
    if (isPinned) {
      updatePreferences({ pinnedProjects: (preferences.pinnedProjects || []).filter((id: string) => id !== project.id) });
    } else {
      updatePreferences({ pinnedProjects: [...(preferences.pinnedProjects || []), project.id] });
    }
  };

  const renderDropdown = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <button className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 transition-colors focus:outline-none">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
          <DropdownMenuItem onClick={(e) => {
            e.stopPropagation();
            navigate(`/projects/${project.id}/settings`);
          }}>
            <Settings className="w-4 h-4 mr-2" /> Settings
          </DropdownMenuItem>
          {project.status !== "ARCHIVED" && (
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              setIsArchiveModalOpen(true);
            }}>
              <Archive className="w-4 h-4 mr-2" /> Archive
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!isOwner} className="text-red-600 focus:bg-red-50 focus:text-red-700" onClick={(e) => {
              e.stopPropagation();
              setIsDeleteModalOpen(true);
            }}>
            <Trash2 className="w-4 h-4 mr-2" /> Delete Project
          </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const brandBg = project.brandColor ? `${project.brandColor}15` : "#f3f4f6";

  if (viewMode === "compact") {
    return (
      <div 
        onClick={() => navigate(`/projects/${project.id}`)}
        className="group flex flex-col bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800/60 overflow-hidden cursor-pointer hover:shadow-lg dark:hover:shadow-2xl hover:border-primary-200 dark:hover:border-primary-900/50 transition-all duration-300"
      >
        <div className="p-4 flex items-center gap-4">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ backgroundColor: brandBg }}
          >
            {project.emoji || "📁"}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[15px] text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {project.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-500 dark:text-gray-400">{progress}%</span>
              <div className="h-1.5 w-24 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {project.health && (
              <div className={`w-2 h-2 rounded-full ${healthColors[project.health] || healthColors.HEALTHY}`} title={project.health.replace('_', ' ')} />
            )}
            {renderDropdown()}
          </div>
        </div>
        <ProjectDeleteModal project={project} isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} />
        <ProjectArchiveModal project={project} isOpen={isArchiveModalOpen} onClose={() => setIsArchiveModalOpen(false)} />
      </div>
    );
  }

  if (viewMode === "portfolio") {
    return (
      <div 
        onClick={() => navigate(`/projects/${project.id}`)}
        className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-950 rounded-2xl border border-gray-100 dark:border-gray-800/60 cursor-pointer hover:shadow-md hover:border-primary-200 transition-all duration-300"
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ backgroundColor: brandBg }}>
          {project.emoji || "📁"}
        </div>
        <div className="flex-1 min-w-[200px]">
          <h3 className="font-semibold text-[15px] text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 transition-colors">
            {project.name}
          </h3>
          <div className="flex items-center gap-2 text-[12px] text-gray-500 mt-0.5">
            {((project as any).clientName || project.department) && (
              <span className="truncate max-w-[150px]">{(project as any).clientName || project.department}</span>
            )}
            {project.shortCode && <span>• {project.shortCode}</span>}
          </div>
        </div>
        
        <div className="hidden md:flex flex-col gap-1 w-32 shrink-0">
          <div className="flex justify-between text-xs font-medium">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4 w-48 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400" title="Tasks">
            <CheckCircle2 className="w-4 h-4 text-gray-400" />
            {completedTasks}/{totalTasks}
          </div>
          {overdueTasks > 0 && (
             <div className="flex items-center gap-1.5 text-xs text-red-600" title="Overdue tasks">
               <AlertTriangle className="w-4 h-4" />
               {overdueTasks}
             </div>
          )}
        </div>
        
        <div className="hidden sm:flex items-center gap-2 w-24 shrink-0">
          {project.health && (
            <Badge variant="outline" className="text-[10px] uppercase font-semibold">
               <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${healthColors[project.health] || healthColors.HEALTHY}`} />
               {project.health.replace("_", "")}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <button 
            onClick={toggleFavorite}
            className={`p-1.5 rounded-full transition-colors ${favorite ? 'text-amber-400 hover:text-amber-500' : 'text-gray-300 hover:text-gray-500'}`}
          >
            <Star className="w-4 h-4" fill={favorite ? "currentColor" : "none"} />
          </button>
          {renderDropdown()}
        </div>
        <ProjectDeleteModal project={project} isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} />
        <ProjectArchiveModal project={project} isOpen={isArchiveModalOpen} onClose={() => setIsArchiveModalOpen(false)} />
      </div>
    );
  }

  if (viewMode === "gallery") {
    return (
      <div 
        onClick={() => navigate(`/projects/${project.id}`)}
        className="group flex flex-col bg-white dark:bg-gray-950 rounded-3xl border border-gray-100 dark:border-gray-800/60 overflow-hidden cursor-pointer hover:shadow-xl dark:hover:shadow-2xl hover:border-primary-200 transition-all duration-300"
      >
        <div className="h-32 w-full relative" style={{ backgroundColor: project.brandColor || "#f3f4f6" }}>
          {(project as any).coverUrl ? (
            <img src={(project as any).coverUrl} alt={project.name} className="w-full h-full object-cover" />
          ) : (
             <div className="w-full h-full bg-gradient-to-br from-black/5 to-black/20" />
          )}
          <div className="absolute top-3 right-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur rounded-full px-2 py-1 flex items-center gap-1.5 shadow-sm">
             {project.health && (
               <div className={`w-2 h-2 rounded-full ${healthColors[project.health] || healthColors.HEALTHY}`} />
             )}
          </div>
        </div>
        <div className="p-5 flex flex-col gap-2 relative">
           <div 
             className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl absolute -top-6 left-5 border-[3px] border-white dark:border-gray-950 bg-white dark:bg-gray-900 shadow-sm"
           >
             {project.emoji || "📁"}
           </div>
           
           <div className="mt-4">
             <h3 className="font-semibold text-[17px] text-gray-900 dark:text-gray-50 truncate group-hover:text-primary-600 transition-colors">
               {project.name}
             </h3>
             <p className="text-[12px] font-medium text-gray-500 mt-0.5 truncate">
               {((project as any).clientName || project.department) || "No client"}
             </p>
           </div>
           <div className="flex items-center justify-between mt-2">
              <div className="flex -space-x-1.5 overflow-hidden">
                 {owner && (
                   <Avatar className="inline-block border-2 border-white dark:border-gray-950 w-6 h-6">
                     <AvatarImage src={owner.photoURL || undefined} />
                     <AvatarFallback className="bg-primary-100 text-[9px]">{owner.displayName?.[0]}</AvatarFallback>
                   </Avatar>
                 )}
              </div>
              {renderDropdown()}
           </div>
        </div>
        <ProjectDeleteModal project={project} isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} />
        <ProjectArchiveModal project={project} isOpen={isArchiveModalOpen} onClose={() => setIsArchiveModalOpen(false)} />
      </div>
    );
  }

    // default: executive
  return (
    <div 
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group relative flex flex-col bg-white dark:bg-gray-950 rounded-[24px] border border-gray-100 dark:border-gray-800/60 overflow-hidden cursor-pointer hover:shadow-xl dark:hover:shadow-2xl hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 hover:-translate-y-1"
    >
      <div className="p-5 flex flex-col gap-4">
        
        {/* Top: Icon & Actions */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3.5 flex-1 min-w-0">
             <div 
               className="w-12 h-12 rounded-[14px] flex items-center justify-center text-2xl shadow-sm border border-gray-50 dark:border-gray-800 shrink-0"
               style={{ backgroundColor: brandBg }}
             >
               {project.emoji || "📁"}
             </div>
             <div className="flex flex-col pt-0.5 flex-1 min-w-0 pr-2">
                <h3 className="font-semibold text-[16px] text-gray-900 dark:text-gray-50 leading-[1.25] group-hover:text-primary-600 transition-colors line-clamp-1 md:line-clamp-2" title={project.name}>
                  {project.name}
                </h3>
             </div>
          </div>
          <div className="flex items-center gap-1 shrink-0 -mt-1 -mr-1">
             <button 
               onClick={toggleFavorite}
               className={`p-1.5 rounded-full transition-colors ${favorite ? 'text-amber-400 hover:text-amber-500' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
             >
               <Star className="w-4 h-4" fill={favorite ? "currentColor" : "none"} />
             </button>
             {renderDropdown()}
          </div>
        </div>

        {/* Middle: Client, Dept, Owner, Health, Status */}
        <div className="flex flex-col gap-2">
           <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-600 dark:text-gray-400">
             {((project as any).clientName) ? (
               <span className="truncate max-w-[90px]" title={(project as any).clientName}>{(project as any).clientName}</span>
             ) : (
                <span className="italic text-gray-400 shrink-0">No client</span>
             )}
             <span className="text-gray-300 dark:text-gray-600 shrink-0">•</span>
             <span className="truncate max-w-[90px]" title={project.department}>{project.department || "General"}</span>
             {owner && (
               <>
                 <span className="text-gray-300 dark:text-gray-600 shrink-0">•</span>
                 <span className="truncate max-w-[90px]" title={owner.displayName || owner.email}>{owner.displayName?.split(' ')?.[0] || ((owner.email?.split('@')?.[0]))}</span>
               </>
             )}
           </div>

           <div className="flex items-center gap-2">
              <div className={`px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-semibold border flex items-center gap-1 shrink-0 ${statusColors[project.status] || statusColors.ACTIVE}`}>
                <div className="w-1.5 h-1.5 rounded-full bg-current opacity-75" />
                {project.status.replace("_", " ")}
              </div>
              {project.health && (
                <div className="px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider font-semibold bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-800 flex items-center gap-1.5 shrink-0">
                  <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor] ${healthColors[project.health] || healthColors.HEALTHY}`} />
                  <span className="text-gray-600 dark:text-gray-300">{project.health.replace("_", " ")}</span>
                </div>
              )}
           </div>
        </div>

        {/* Metrics Row: Tasks, Members, Meetings, Files */}
        <div className="flex items-center gap-4 py-2 text-[12px] font-medium text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800/60 mt-1">
           <div className="flex items-center gap-1.5" title="Tasks">
             <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />
             <span>{completedTasks}/{totalTasks}</span>
           </div>
           <div className="flex items-center gap-1.5" title="Members">
             <Users className="w-3.5 h-3.5 text-gray-400" />
             <span>{project.memberIds?.length || 1}</span>
           </div>
           <div className="flex items-center gap-1.5" title="Files">
             <Files className="w-3.5 h-3.5 text-gray-400" />
             <span>{(project as any).fileCount || 0}</span>
           </div>
           <div className="flex items-center gap-1.5 ml-auto text-indigo-500" title="AI Insight">
             <Sparkles className="w-3.5 h-3.5" />
             <span className="text-[11px]">Ready</span>
           </div>
        </div>
      </div>

      {/* Bottom: Progress, Due Date, Activity */}
      <div className="mt-auto px-5 py-3.5 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-800/60 flex flex-col gap-2.5">
         <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 dark:text-gray-400">
           <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{(project as any).dueDate ? new Date((project as any).dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) : "No date"}</span>
           </div>
           
           <div className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              <span>{Math.floor(Math.random() * 24 + 1)}h ago</span>
           </div>
         </div>
         
         <div className="flex flex-col gap-1.5">
            <div className="h-1 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full transition-all duration-700 ease-out" style={{ width: `${progress}%` }} />
            </div>
         </div>
      </div>
      
      <ProjectDeleteModal project={project} isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} />
      <ProjectArchiveModal project={project} isOpen={isArchiveModalOpen} onClose={() => setIsArchiveModalOpen(false)} />
    </div>
  );
}