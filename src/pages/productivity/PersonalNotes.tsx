import React from "react";
import { KnowledgeHub } from "../../components/knowledge/KnowledgeHub";

interface Props {
  searchQuery: string;
}

export function PersonalNotes({ searchQuery }: Props) {
  // We can pass searchQuery down if needed later, but for now we'll just render KnowledgeHub
  return (
    <div className="h-full w-full flex flex-col">
      <KnowledgeHub />
    </div>
  );
}
