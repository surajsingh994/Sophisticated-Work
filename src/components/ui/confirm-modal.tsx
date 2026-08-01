import React from "react";
import { EnterpriseModal } from "./enterprise-modal";
import { Button } from "./button";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "primary";
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm", 
  cancelText = "Cancel",
  variant = "primary"
}: ConfirmModalProps) {
  return (
    <EnterpriseModal
      open={isOpen}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      contentClassName="max-w-sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>{cancelText}</Button>
          <Button 
            className={variant === "danger" ? "bg-red-600 hover:bg-red-700 text-white" : ""}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="pt-2">
        <p className="text-sm text-gray-600 dark:text-gray-400">{message}</p>
      </div>
    </EnterpriseModal>
  );
}
