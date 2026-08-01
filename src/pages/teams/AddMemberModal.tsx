import React from "react";
import { X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { ProjectAssignment } from "../../components/shared/ProjectAssignment";
import { EnterpriseModal } from "../../components/ui/enterprise-modal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teamId: string;
}

export function AddMemberModal({ isOpen, onClose, teamId }: Props) {
  return (
    <EnterpriseModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title="Assign Team Members"
      footer={
        <Button onClick={onClose}>Done</Button>
      }
    >
      <ProjectAssignment mode="team" targetId={teamId} autoSync={true} />
    </EnterpriseModal>
  );
}