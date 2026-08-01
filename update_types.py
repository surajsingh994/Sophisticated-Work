import re

with open('src/types/index.ts', 'r') as f:
    content = f.read()

# Enhance the Note interface
note_target = """export interface Note {
  id: string;
  workspaceId?: string;
  userId: string;
  title: string;
  content: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}"""

note_replacement = """export interface Note {
  id: string;
  workspaceId?: string;
  userId: string;
  title: string;
  content: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  
  // Knowledge Hub Fields
  spaceId?: string;
  folderId?: string;
  coverImage?: string;
  icon?: string;
  tags?: string[];
  status?: "DRAFT" | "IN_REVIEW" | "APPROVED" | "PUBLISHED" | "ARCHIVED";
  collaborators?: string[];
  version?: number;
  type?: "DOCUMENT" | "WIKI" | "SOP" | "MEETING_NOTE" | "RESEARCH" | "TEMPLATE" | string;
}

export interface KnowledgeSpace {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  description?: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  isPrivate?: boolean;
  memberIds?: string[];
}

export interface KnowledgeFolder {
  id: string;
  name: string;
  spaceId: string;
  parentId?: string | null;
  icon?: string;
  color?: string;
  workspaceId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}"""

content = content.replace(note_target, note_replacement)

with open('src/types/index.ts', 'w') as f:
    f.write(content)
