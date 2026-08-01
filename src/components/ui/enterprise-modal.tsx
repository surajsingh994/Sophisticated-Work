import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

export interface EnterpriseModalProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  hideCloseButton?: boolean;
  contentClassName?: string;
  bodyClassName?: string;
}

export function EnterpriseModal({
  title,
  description,
  footer,
  hideCloseButton,
  contentClassName,
  bodyClassName,
  children,
  ...props
}: EnterpriseModalProps) {
  return (
    <DialogPrimitive.Root {...props}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-[50%] top-[50%] z-50 flex flex-col w-full max-w-[700px] max-h-[90vh] translate-x-[-50%] translate-y-[-50%] border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-level-4 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-2xl overflow-hidden focus:outline-none",
            contentClassName
          )}
        >
          {/* Header */}
          {(title || description) && (
            <div className="flex flex-col space-y-1.5 p-6 border-b border-gray-100 dark:border-gray-800 shrink-0 relative">
              {title && (
                <DialogPrimitive.Title className="text-lg font-semibold leading-none tracking-tight text-gray-900 dark:text-gray-50 pr-8">
                  {title}
                </DialogPrimitive.Title>
              )}
              {description && (
                <DialogPrimitive.Description className="text-sm text-gray-500 mt-2">
                  {description}
                </DialogPrimitive.Description>
              )}
              {!hideCloseButton && (
                <DialogPrimitive.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-gray-100 dark:bg-gray-800 data-[state=open]:text-gray-500">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
              )}
            </div>
          )}

          {/* Fallback close button if no header */}
          {!title && !description && !hideCloseButton && (
            <DialogPrimitive.Close className="absolute right-4 top-4 z-50 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-gray-100 dark:bg-gray-800 data-[state=open]:text-gray-500">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          )}

          {/* Scrollable Body */}
          <div className={cn("flex-1 overflow-y-auto p-6", bodyClassName)}>
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 p-6 border-t border-gray-100 dark:border-gray-800 shrink-0 bg-gray-50 dark:bg-gray-900/50">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
