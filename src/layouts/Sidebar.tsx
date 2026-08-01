import { Video } from "lucide-react";
import React, { useMemo } from "react";
import { NavLink } from "react-router-dom";
import { StickyNote, Book } from "lucide-react";
import { useProjects } from "../contexts/ProjectContext";
import { useCollaboration } from "../contexts/CollaborationContext";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { useAdmin } from "../contexts/AdminContext";
import { useAuth } from "../contexts/AuthContext";
import { usePreferences } from "../contexts/PreferenceContext";
import { useSidebar } from "../contexts/SidebarContext";
import { Logo } from "../components/brand/Logo";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  Users,
  FileBox,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Bot,
  Zap,
  Inbox,
  Puzzle,
  Shield,
  Hash,
  GripVertical
} from "lucide-react";
import { cn } from "../lib/utils";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const ALL_ITEMS = {
  "Dashboard": { icon: LayoutDashboard, path: "/" },
  "Inbox": { icon: Inbox, path: "/inbox", badge: true },
  "My Tasks": { icon: CheckSquare, path: "/tasks" },
  "Projects": { icon: FolderKanban, path: "/projects" },
  "Teams": { icon: Users, path: "/teams" },
  "Files": { icon: FileBox, path: "/files" },
  "Knowledge Hub": { icon: Book, path: "/tasks?tab=notes" },
  "Meetings": { icon: Video, path: "/meetings" },
  "AI Workspace": { icon: Bot, path: "/ai" },
  "Automations": { icon: Zap, path: "/automations" },
  "Integrations": { icon: Puzzle, path: "/integrations" },
};

export function Sidebar({ collapsed, setCollapsed }: SidebarProps) {
  const { preferences: userPrefs, updatePreferences: updateUserPrefs } = usePreferences();
  const [isHovered, setIsHovered] = React.useState(false);
  
  const isEffectivelyCollapsed = collapsed && !(userPrefs.sidebarBehavior === "hover" && isHovered);
  const { currentWorkspace } = useWorkspace();
  const { currentUserRole } = useAdmin();
  const { user } = useAuth();
  const isAdmin = user?.isSystemAdmin || currentUserRole?.id === "owner" || currentUserRole?.id === "admin";
  const { projects } = useProjects();
  const { unreadCount } = useCollaboration();
  const { 
    preferences, 
    reorderSection, 
    reorderItem, 
     
    toggleSectionCollapse,
    updatePreferences 
  } = useSidebar();

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, type } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (type === "section") {
      reorderSection(source.index, destination.index);
    } else if (type === "item") {
      reorderItem(source.droppableId, source.index, destination.index);
    } else if (type === "pinned-project") {
      const newOrder = Array.from(orderedPinnedProjects);
      const [removed] = newOrder.splice(source.index, 1);
      newOrder.splice(destination.index, 0, removed);
      updateUserPrefs({ pinnedProjects: newOrder.map(p => p.id) });
    }
  };

  // Sync pinned projects array if new favorites are added
  
  
  // Create an ordered list of pinned projects combining saved order and new favorites
  const orderedPinnedProjects = useMemo(() => {
    const savedIds = userPrefs.pinnedProjects;
    const pinnedProjectsList = savedIds.map(id => projects.find(p => p.id === id)).filter(Boolean);
    const ordered = savedIds.map(id => pinnedProjectsList.find(p => p.id === id)).filter(Boolean) as typeof projects;
    // Add any new favorites not in saved list
    const newFavs = pinnedProjectsList.filter(p => !savedIds.includes(p.id));
    return [...ordered, ...newFavs];
  }, [projects, userPrefs.pinnedProjects]);

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-screen transition-all duration-300 relative group",
        isEffectivelyCollapsed ? "w-16" : "w-64",
      )}
    >
      <div
        className={cn(
          "px-4 pt-8 pb-7 border-b border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center shrink-0 min-h-[120px]",
        )}
      >
        <Logo
          className={cn(isEffectivelyCollapsed ? "h-12 w-12" : "h-[72px] w-auto object-contain")}
          forceLight={!isEffectivelyCollapsed}
          iconOnly={isEffectivelyCollapsed}
        />
      </div>

      <button
        onClick={() => setCollapsed(!isEffectivelyCollapsed)}
        className="absolute -right-3 top-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-full p-1 text-gray-500 hover:text-gray-900 dark:text-gray-50 hover:bg-gray-50 dark:bg-gray-800 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none z-50"
      >
        {isEffectivelyCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="sections" type="section">
          {(provided) => (
            <div
              className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 custom-scrollbar"
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {preferences.sectionOrder.map((sectionTitle, index) => {
                const isCollapsed = preferences.collapsedSections.includes(sectionTitle);
                
                return (
                  <Draggable key={sectionTitle} draggableId={sectionTitle} index={index} isDragDisabled={isEffectivelyCollapsed}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...(provided.draggableProps as any)}
                        className={cn(
                          "px-3",
                          snapshot.isDragging && "opacity-70 bg-gray-50 dark:bg-gray-800 rounded-lg shadow-sm"
                        )}
                      >
                        {!isEffectivelyCollapsed && (
                          <div 
                            className="group/section flex items-center mb-1 px-3 py-1 cursor-pointer hover:bg-gray-100 dark:bg-gray-800/50 rounded-md transition-colors"
                            onClick={() => toggleSectionCollapse(sectionTitle)}
                          >
                            <div 
                              {...provided.dragHandleProps} 
                              className="mr-1 opacity-0 group-hover/section:opacity-100 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 dark:text-gray-400"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <GripVertical className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex-1">
                              {sectionTitle}
                            </div>
                            <ChevronDown className={cn(
                              "w-3.5 h-3.5 text-gray-400 transition-transform duration-200",
                              isCollapsed ? "-rotate-90" : ""
                            )} />
                          </div>
                        )}
                        
                        {!isCollapsed && (
                          <Droppable droppableId={sectionTitle} type={sectionTitle === "PINNED" ? "pinned-project" : sectionTitle === "PROJECTS" ? "project" : "item"}>
                            {(provided) => (
                              <nav
                                className="space-y-0.5"
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                              >
                                {sectionTitle === "PINNED" || sectionTitle === "PROJECTS" ? (
                                  (sectionTitle === "PINNED" ? orderedPinnedProjects : projects).map((project, pIndex) => (
                                    <Draggable key={project.id} draggableId={project.id} index={pIndex} isDragDisabled={isEffectivelyCollapsed || sectionTitle === "PROJECTS"}>
                                      {(provided, snapshot) => (
                                        <div
                                          ref={provided.innerRef}
                                          {...(provided.draggableProps as any)}
                                          style={provided.draggableProps.style as any}
                                        >
                                          <NavLink
                                            to={`/projects/${project.id}`}
                                            className={({ isActive }) =>
                                              cn(
                                                "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 outline-none relative overflow-hidden group/item",
                                                isActive
                                                  ? "bg-primary-50 text-primary-700 shadow-sm font-semibold"
                                                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800/80 hover:text-gray-900 dark:text-gray-50",
                                                isEffectivelyCollapsed && "justify-center px-0",
                                                snapshot.isDragging && "shadow-md bg-white dark:bg-gray-900 border border-gray-100 ring-1 ring-primary-500/20"
                                              )
                                            }
                                            title={isEffectivelyCollapsed ? project.name : undefined}
                                          >
                                            {({ isActive }) => (
                                              <>
                                                {isActive && (
                                                  <div className="absolute left-0 top-1 bottom-1 w-1 rounded-r-md bg-primary-600 shadow-sm" />
                                                )}
                                                {!isEffectivelyCollapsed && (
                                                  <div 
                                                    {...provided.dragHandleProps}
                                                    className="opacity-0 group-hover/item:opacity-100 -ml-2 mr-0 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing"
                                                  >
                                                    <GripVertical className="w-3.5 h-3.5" />
                                                  </div>
                                                )}
                                                <div
                                                  className={cn(
                                                    "w-4 h-4 shrink-0 flex items-center justify-center text-xs font-bold rounded transition-transform duration-200",
                                                    isActive ? "scale-110" : "group-hover/item:scale-110",
                                                    isEffectivelyCollapsed ? "mx-auto" : "",
                                                  )}
                                                  style={{ color: project.brandColor || "#067400" }}
                                                >
                                                  {project.emoji ? project.emoji : <Hash className="w-4 h-4" />}
                                                </div>
                                                {!isEffectivelyCollapsed && <span className="truncate">{project.name}</span>}
                                              </>
                                            )}
                                          </NavLink>
                                        </div>
                                      )}
                                    </Draggable>
                                  ))
                                ) : (
                                  (preferences.itemOrders[sectionTitle] || []).map((itemLabel, iIndex) => {
                                    if (preferences.hiddenModules.includes(itemLabel)) return null;
                                    const itemDef = ALL_ITEMS[itemLabel as keyof typeof ALL_ITEMS];
                                    if (!itemDef) return null;
                                    const Icon = itemDef.icon;
                                    
                                    return (
                                      <Draggable key={itemLabel} draggableId={itemLabel} index={iIndex} isDragDisabled={isEffectivelyCollapsed}>
                                        {(provided, snapshot) => (
                                          <div
                                            ref={provided.innerRef}
                                            {...(provided.draggableProps as any)}
                                            style={provided.draggableProps.style as any}
                                          >
                                            <NavLink
                                              to={itemDef.path}
                                              className={({ isActive }) =>
                                                cn(
                                                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 outline-none relative overflow-hidden group/item",
                                                  isActive
                                                    ? "bg-primary-50 text-primary-700 shadow-sm font-semibold"
                                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800/80 hover:text-gray-900 dark:text-gray-50",
                                                  isEffectivelyCollapsed && "justify-center px-0",
                                                  snapshot.isDragging && "shadow-md bg-white dark:bg-gray-900 border border-gray-100 ring-1 ring-primary-500/20"
                                                )
                                              }
                                              title={isEffectivelyCollapsed ? itemLabel : undefined}
                                            >
                                              {({ isActive }) => (
                                                <>
                                                  {isActive && (
                                                    <div className="absolute left-0 top-1 bottom-1 w-1 rounded-r-md bg-primary-600 shadow-sm" />
                                                  )}
                                                  {!isEffectivelyCollapsed && (
                                                    <div 
                                                      {...provided.dragHandleProps}
                                                      className="opacity-0 group-hover/item:opacity-100 -ml-2 mr-0 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing"
                                                    >
                                                      <GripVertical className="w-3.5 h-3.5" />
                                                    </div>
                                                  )}
                                                  <Icon className={cn(
                                                    "w-4 h-4 shrink-0 transition-transform duration-200",
                                                    isActive ? "scale-110 text-primary-600" : "group-hover/item:scale-110",
                                                    isEffectivelyCollapsed ? "mx-auto" : ""
                                                  )} />
                                                  {!isEffectivelyCollapsed && <span className="truncate flex-1">{itemLabel}</span>}
                                                  
                                                  {!isEffectivelyCollapsed && (itemDef as any).badge && unreadCount > 0 && (
                                                    <div className="w-5 h-5 rounded bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold">
                                                      {unreadCount > 99 ? '99+' : unreadCount}
                                                    </div>
                                                  )}
                                                  {isEffectivelyCollapsed && (itemDef as any).badge && unreadCount > 0 && (
                                                    <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-500 border border-white" />
                                                  )}
                                                </>
                                              )}
                                            </NavLink>
                                          </div>
                                        )}
                                      </Draggable>
                                    );
                                  })
                                )}
                                {provided.placeholder}
                              </nav>
                            )}
                          </Droppable>
                        )}
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <div className="p-3 border-t border-gray-200 dark:border-gray-700 shrink-0">
        {isAdmin && (
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 relative overflow-hidden mb-1 group",
              isActive || window.location.pathname.startsWith("/admin")
                ? "bg-primary-50 text-primary-700 shadow-sm font-semibold"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800/80 hover:text-gray-900 dark:text-gray-50",
              isEffectivelyCollapsed && "justify-center px-0",
            )
          }
          title={isEffectivelyCollapsed ? "Admin Center" : undefined}
        >
          {({ isActive }) => {
            const isMatch = isActive || window.location.pathname.startsWith("/admin");
            return (
              <>
                {isMatch && (
                  <div className="absolute left-0 top-1 bottom-1 w-1 rounded-r-md bg-primary-600 shadow-sm" />
                )}
                <Shield className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200",
                  isMatch ? "scale-110 text-primary-600" : "group-hover:scale-110",
                  isEffectivelyCollapsed ? "mx-auto" : ""
                )} />
                {!isEffectivelyCollapsed && <span>Admin Center</span>}
              </>
            );
          }}
        </NavLink>
        )}
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 relative overflow-hidden group",
              isActive
                ? "bg-primary-50 text-primary-700 shadow-sm font-semibold"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:bg-gray-800/80 hover:text-gray-900 dark:text-gray-50",
              isEffectivelyCollapsed && "justify-center px-0",
            )
          }
          title={isEffectivelyCollapsed ? "Settings" : undefined}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <div className="absolute left-0 top-1 bottom-1 w-1 rounded-r-md bg-primary-600 shadow-sm" />
              )}
              <Settings className={cn(
                "w-4 h-4 shrink-0 transition-transform duration-200",
                isActive ? "scale-110 text-primary-600" : "group-hover:scale-110",
                isEffectivelyCollapsed ? "mx-auto" : ""
              )} />
              {!isEffectivelyCollapsed && <span>Settings</span>}
            </>
          )}
        </NavLink>
        
        {!isEffectivelyCollapsed && (
          <div className="mt-4 px-3 pb-2 flex flex-col gap-1">
            <p className="text-[11px] text-gray-400 font-medium tracking-wide">
              Built for Modern Marketers.
            </p>
            <p className="text-[10px] text-gray-400/70">
              Version 1.0.0
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
