import re

with open('src/components/projects/ProjectCard.tsx', 'r') as f:
    content = f.read()

target = """  const { updateProject } = useProjects();
  const { toggleFavorite, isFavorite } = usePreferences();
  const { tasks } = useTasks();
  const { members } = useMembers();
  const { user } = useAuth();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedTasks = projectTasks.filter((t) => t.status === "COMPLETED").length;
  const totalTasks = projectTasks.length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  const owner = members.find(m => m.id === project.ownerId);
  const isOwner = user?.id === project.ownerId;
  const isManager = project.managerIds?.includes(user?.id || "");
  const canEdit = isOwner || isManager;
  const favorite = isFavorite(`project_${project.id}`);"""

replacement = """  const { updateProject } = useProjects();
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
  
  const owner = members.find(m => m.id === project.ownerId);
  const isOwner = user?.id === project.ownerId;
  const isManager = project.managerIds?.includes(user?.id || "");
  const canEdit = isOwner || isManager;
  
  const favorite = preferences.pinnedProjects?.includes(project.id);
  const toggleFavorite = () => {
    const isPinned = preferences.pinnedProjects?.includes(project.id);
    if (isPinned) {
      updatePreferences({ pinnedProjects: (preferences.pinnedProjects || []).filter((id: string) => id !== project.id) });
    } else {
      updatePreferences({ pinnedProjects: [...(preferences.pinnedProjects || []), project.id] });
    }
  };"""

content = content.replace(target, replacement)

# We also need to fix where `toggleFavorite` is called:
# toggleFavorite(`project_${project.id}`);
content = content.replace('toggleFavorite(`project_${project.id}`);', 'toggleFavorite();')

with open('src/components/projects/ProjectCard.tsx', 'w') as f:
    f.write(content)
