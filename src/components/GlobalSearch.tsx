import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./ui/command";
import {
  Settings,
  User,
  Building,
  LayoutDashboard,
  Search,
  Bot,
  MessageSquare,
  Plus,
  Sparkles,
  Clock,
  Star,
  Folder as FolderIcon,
  CheckSquare,
  FileText,
  Users,
} from "lucide-react";
import { useWorkspace } from "../contexts/WorkspaceContext";
import { useSidebar } from "../contexts/SidebarContext";
import { usePreferences } from "../contexts/PreferenceContext";
import { useProjects } from "../contexts/ProjectContext";
import { useTasks } from "../contexts/TaskContext";
import { useFile } from "../contexts/FileContext";
import { useOrganization } from "../contexts/OrganizationContext";

import { CreateTaskModal } from "./tasks/CreateTaskModal";
import { CreateProjectModal } from "./projects/CreateProjectModal";
import { AISearchResultsModal } from "./AISearchResultsModal";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [aiSearchQuery, setAiSearchQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const navigate = useNavigate();
  const { workspaces, setCurrentWorkspace } = useWorkspace();

  const { projects } = useProjects();
  const { preferences: userPrefs } = usePreferences();
  const { tasks } = useTasks();
  const { files } = useFile();
  const { teams, employees } = useOrganization();

  const filteredProjects = useMemo(() => {
    if (!inputValue) return [];
    const query = inputValue.toLowerCase();
    return projects.filter(p => p.name.toLowerCase().includes(query) || p.description?.toLowerCase().includes(query));
  }, [projects, inputValue]);

  const filteredTasks = useMemo(() => {
    if (!inputValue) return [];
    const query = inputValue.toLowerCase();
    return tasks.filter(t => t.title.toLowerCase().includes(query) || t.description?.toLowerCase().includes(query));
  }, [tasks, inputValue]);

  const filteredFiles = useMemo(() => {
    if (!inputValue) return [];
    const query = inputValue.toLowerCase();
    return files.filter(f => f.name.toLowerCase().includes(query) && !f.inTrash);
  }, [files, inputValue]);

  const filteredTeams = useMemo(() => {
    if (!inputValue) return [];
    const query = inputValue.toLowerCase();
    return teams.filter(t => t.name.toLowerCase().includes(query) && t.status !== "DELETED");
  }, [teams, inputValue]);

  const filteredUsers = useMemo(() => {
    if (!inputValue) return [];
    const query = inputValue.toLowerCase();
    return employees.filter(e => e.name.toLowerCase().includes(query) || e.email.toLowerCase().includes(query) || e.jobTitle?.toLowerCase().includes(query));
  }, [employees, inputValue]);

  const hasSearchResults = 
    filteredProjects.length > 0 || 
    filteredTasks.length > 0 || 
    filteredFiles.length > 0 || 
    filteredTeams.length > 0 || 
    filteredUsers.length > 0;

  const favoriteProjects = projects.filter(p => userPrefs.pinnedProjects.includes(p.id) && p.status !== "ARCHIVED" && p.status !== "DELETED");

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if user is typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement).isContentEditable
      ) {
        return;
      }

      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      } else if (e.key === "n" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsTaskModalOpen(true);
      } else if (e.key === "p" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setIsProjectModalOpen(true);
      } else if (e.key === "t" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        navigate("/tasks");
      } else if (e.key === "d" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        navigate("/");
      } else if (e.key === "/") {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [navigate]);

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("sophisticated_recent_searches");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveRecentSearch = (query: string) => {
    if (!query.trim()) return;
    const newSearches = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
    setRecentSearches(newSearches);
    localStorage.setItem("sophisticated_recent_searches", JSON.stringify(newSearches));
  };

  const runCommand = (command: () => void, saveQuery?: boolean) => {
    if (saveQuery && inputValue.trim()) {
      saveRecentSearch(inputValue.trim());
    }
    setOpen(false);
    command();
    setInputValue("");
  };

  const clearSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("sophisticated_recent_searches");
  };

  const isNaturalLanguage =
    inputValue.split(" ").length > 2 ||
    inputValue.toLowerCase().startsWith("create") ||
    inputValue.toLowerCase().startsWith("summarize");

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full md:w-64 px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-500 hover:bg-gray-100 dark:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <Search className="w-4 h-4" />
        <span className="flex-1 text-left">Ask AI or search...</span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-white dark:bg-gray-900 px-1.5 font-mono text-[10px] font-medium text-gray-500">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Ask AI, type a command, or search..."
          value={inputValue}
          onValueChange={setInputValue}
        />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          {inputValue.length > 0 && isNaturalLanguage && (
            <CommandGroup heading="AI Actions">
              <CommandItem
                onSelect={() => runCommand(() => setAiSearchQuery(inputValue))}
              >
                <Sparkles className="mr-2 h-4 w-4 text-primary-500" />
                <span>Ask AI: "{inputValue}"</span>
              </CommandItem>
              {inputValue.toLowerCase().includes("project") && (
                <CommandItem
                  onSelect={() => runCommand(() => navigate("/projects"))}
                >
                  <Plus className="mr-2 h-4 w-4 text-emerald-500" />
                  <span>Create a new project</span>
                </CommandItem>
              )}
            </CommandGroup>
          )}

          {!isNaturalLanguage && inputValue.length > 0 && hasSearchResults && (
            <>
              {filteredProjects.length > 0 && (
                <CommandGroup heading="Projects">
                  {filteredProjects.slice(0, 5).map(project => (
                    <CommandItem key={project.id} onSelect={() => runCommand(() => navigate(`/projects/${project.id}`), true)}>
                      <FolderIcon className="mr-2 h-4 w-4 text-blue-500" />
                      <span>{project.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {filteredTasks.length > 0 && (
                <CommandGroup heading="Tasks">
                  {filteredTasks.slice(0, 5).map(task => (
                    <CommandItem key={task.id} onSelect={() => runCommand(() => navigate(`/tasks/${task.id}`), true)}>
                      <CheckSquare className="mr-2 h-4 w-4 text-emerald-500" />
                      <span>{task.title}</span>
                      {task.projectId && (
                        <span className="ml-2 text-xs text-gray-400">
                          in {projects.find(p => p.id === task.projectId)?.name || "Project"}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {filteredFiles.length > 0 && (
                <CommandGroup heading="Files">
                  {filteredFiles.slice(0, 5).map(file => (
                    <CommandItem key={file.id} onSelect={() => runCommand(() => navigate(`/files/${file.id}`), true)}>
                      <FileText className="mr-2 h-4 w-4 text-amber-500" />
                      <span>{file.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {filteredTeams.length > 0 && (
                <CommandGroup heading="Teams">
                  {filteredTeams.slice(0, 5).map(team => (
                    <CommandItem key={team.id} onSelect={() => runCommand(() => navigate(`/teams/${team.id}`), true)}>
                      <Users className="mr-2 h-4 w-4 text-purple-500" />
                      <span>{team.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {filteredUsers.length > 0 && (
                <CommandGroup heading="Members">
                  {filteredUsers.slice(0, 5).map(user => (
                    <CommandItem key={user.id} onSelect={() => runCommand(() => navigate(`/teams/employee/${user.id}`), true)}>
                      <User className="mr-2 h-4 w-4 text-gray-500" />
                      <span>{user.name}</span>
                      {user.jobTitle && (
                        <span className="ml-2 text-xs text-gray-400">{user.jobTitle}</span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </>
          )}

          {!isNaturalLanguage && inputValue.length === 0 && (
            <>
              {recentSearches.length > 0 && (
                <>
                  <CommandGroup heading="Recent Searches">
                    {recentSearches.map((search, i) => (
                      <CommandItem
                        key={i}
                        onSelect={() => runCommand(() => setInputValue(search))}
                      >
                        <Clock className="mr-2 h-4 w-4 text-gray-400" />
                        <span>{search}</span>
                      </CommandItem>
                    ))}
                    <CommandItem onSelect={() => clearSearches()}>
                      <span className="text-xs text-gray-400">Clear Search History</span>
                    </CommandItem>
                  </CommandGroup>
                  <CommandSeparator />
                </>
              )}
              
              <CommandGroup heading="Quick Actions">
                <CommandItem onSelect={() => runCommand(() => setIsProjectModalOpen(true))}>
                  <Plus className="mr-2 h-4 w-4 text-emerald-500" />
                  <span>Create Project</span>
                </CommandItem>
                <CommandItem onSelect={() => runCommand(() => setIsTaskModalOpen(true))}>
                  <Plus className="mr-2 h-4 w-4 text-blue-500" />
                  <span>Create Task</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />

              <CommandGroup heading="Favorites">
                {favoriteProjects.length > 0 ? (
                  favoriteProjects.map(project => (
                    <CommandItem
                      key={project.id}
                      onSelect={() => runCommand(() => navigate(`/projects/${project.id}`))}
                    >
                      <Star className="mr-2 h-4 w-4 text-amber-400" />
                      <span>{project.name}</span>
                    </CommandItem>
                  ))
                ) : (
                  <CommandItem disabled>
                    <span className="text-gray-400">No favorite projects yet</span>
                  </CommandItem>
                )}
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          {!isNaturalLanguage && inputValue.length === 0 && (
            <>
              <CommandGroup heading="Suggestions">
                <CommandItem onSelect={() => runCommand(() => navigate("/"))}>
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  <span>Go to Dashboard</span>
                </CommandItem>
                <CommandItem
                  onSelect={() => runCommand(() => navigate("/ai/home"))}
                >
                  <Bot className="mr-2 h-4 w-4 text-primary-500" />
                  <span>AI Workspace</span>
                </CommandItem>
                <CommandItem
                  onSelect={() => runCommand(() => navigate("/settings"))}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Open Settings</span>
                  <CommandShortcut>⌘S</CommandShortcut>
                </CommandItem>
                <CommandItem
                  onSelect={() =>
                    runCommand(() => navigate("/settings/profile"))
                  }
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>View Profile</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Switch Workspace">
                {workspaces.map((ws) => (
                  <CommandItem
                    key={ws.id}
                    onSelect={() =>
                      runCommand(() => {
                        setCurrentWorkspace(ws);
                        navigate("/");
                      })
                    }
                  >
                    <Building className="mr-2 h-4 w-4" />
                    <span>{ws.name}</span>
                    {ws.plan === "ENTERPRISE" && (
                      <span className="ml-2 text-[10px] bg-primary-50 text-primary-700 px-1.5 py-0.5 rounded font-bold">
                        ENT
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}
        </CommandList>
      </CommandDialog>

      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />

      <CreateProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
      />

      <AISearchResultsModal
        isOpen={!!aiSearchQuery}
        onClose={() => setAiSearchQuery("")}
        query={aiSearchQuery}
      />
    </>
  );
}
