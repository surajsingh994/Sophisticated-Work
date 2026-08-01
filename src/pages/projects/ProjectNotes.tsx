import React, { useState, useEffect } from "react";
import { Project } from "../../types";
import { NotesView, NotesViewNote } from "../../components/notes/NotesView";
import { db } from "../../lib/firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { useAuth } from "../../contexts/AuthContext";

interface ProjectNotesProps {
  project: Project;
}

interface ProjectNoteData extends NotesViewNote {
  workspaceId: string;
  projectId: string;
  noteId: string;
  createdBy: string;
  updatedBy: string;
  isDeleted: boolean;
  isArchived: boolean;
  favorite: boolean;
  tags: string[];
  coverImage?: string;
  emoji?: string;
  sortOrder?: number;
}

export function ProjectNotes({ project }: ProjectNotesProps) {
  const [notes, setNotes] = useState<ProjectNoteData[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!project?.id || !project?.workspaceId) return;

    const q = query(
      collection(db, "projectNotes"),
      where("projectId", "==", project.id),
      where("workspaceId", "==", project.workspaceId),
      where("isDeleted", "==", false),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotes = snapshot.docs.map((doc) => ({
        ...(doc.data() as ProjectNoteData),
        id: doc.id,
        noteId: doc.id,
      }));
      setNotes(fetchedNotes);
    });

    return () => unsubscribe();
  }, [project.id, project.workspaceId]);

  const handleAddNote = async () => {
    if (!user || !project?.id || !project?.workspaceId) return;

    const now = new Date().toISOString();
    const newNote = {
      title: "Untitled Note",
      content: "",
      workspaceId: project.workspaceId,
      projectId: project.id,
      createdBy: user.id,
      updatedBy: user.id,
      createdAt: now,
      updatedAt: now,
      isPinned: false,
      isArchived: false,
      isDeleted: false,
      favorite: false,
      tags: [],
    };

    await addDoc(collection(db, "projectNotes"), newNote);
  };

  const handleUpdateNote = async (
    id: string,
    updates: Partial<NotesViewNote>,
  ) => {
    if (!user) return;
    const now = new Date().toISOString();
    await updateDoc(doc(db, "projectNotes", id), {
      ...updates,
      updatedBy: user.id,
      updatedAt: now,
    });
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">
          Project Notes
        </h2>
        <p className="text-sm text-gray-500">
          Collaborative notes for {project.name}
        </p>
      </div>
      <NotesView
        notes={notes}
        onAddNote={handleAddNote}
        onUpdateNote={handleUpdateNote}
        projectId={project.id}
      />
    </div>
  );
}
