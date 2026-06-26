import React, { useEffect, useState } from "react";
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
} from "lucide-react";
import { useWorkspace } from "../contexts/WorkspaceContext";

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const navigate = useNavigate();
  const { workspaces, setCurrentWorkspace } = useWorkspace();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
    setInputValue("");
  };

  const isNaturalLanguage =
    inputValue.split(" ").length > 2 ||
    inputValue.toLowerCase().startsWith("create") ||
    inputValue.toLowerCase().startsWith("summarize");

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full md:w-64 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
      >
        <Search className="w-4 h-4" />
        <span className="flex-1 text-left">Ask AI or search...</span>
        <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-white px-1.5 font-mono text-[10px] font-medium text-gray-500">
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
                onSelect={() => runCommand(() => navigate("/ai/chat"))}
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

          {!isNaturalLanguage && inputValue.length === 0 && (
            <>
              <CommandGroup heading="Recent Searches">
                <CommandItem
                  onSelect={() =>
                    runCommand(() => setInputValue("Product Launch"))
                  }
                >
                  <Clock className="mr-2 h-4 w-4 text-gray-400" />
                  <span>Product Launch Q4</span>
                </CommandItem>
                <CommandItem
                  onSelect={() =>
                    runCommand(() => setInputValue("Project Assets"))
                  }
                >
                  <Clock className="mr-2 h-4 w-4 text-gray-400" />
                  <span>Project Assets - Q3 Update</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Favorites">
                <CommandItem
                  onSelect={() => runCommand(() => navigate("/projects/1"))}
                >
                  <Star className="mr-2 h-4 w-4 text-amber-400" />
                  <span>Project: Website Redesign</span>
                </CommandItem>
                <CommandItem
                  onSelect={() => runCommand(() => navigate("/analytics"))}
                >
                  <Star className="mr-2 h-4 w-4 text-amber-400" />
                  <span>Executive Analytics Dashboard</span>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator />
            </>
          )}

          {!isNaturalLanguage && (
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
    </>
  );
}
