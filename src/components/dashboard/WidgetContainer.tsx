import React, { ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { MoreHorizontal, GripHorizontal, RefreshCw, X, Maximize2 } from "lucide-react";
import { Button } from "../ui/button";

interface WidgetContainerProps {
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  onRemove: (id: string) => void;
}

export function WidgetContainer({ id, title, icon, children, onRemove }: WidgetContainerProps) {
  return (
    <Card className="h-full flex flex-col shadow-sm border-gray-200 dark:border-gray-700">
      <CardHeader className="p-3 border-b border-gray-100 flex flex-row items-center justify-between space-y-0 sticky top-0 bg-white dark:bg-gray-900 z-10 rounded-t-xl">
        <div className="flex items-center gap-2 drag-handle cursor-move w-full">
          <GripHorizontal className="w-4 h-4 text-gray-400 hover:text-gray-600 dark:text-gray-400 transition-colors" />
          {icon && <div className="text-gray-500">{icon}</div>}
          <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-200">{title}</CardTitle>
        </div>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-400 hover:text-red-600" onClick={() => onRemove(id)}>
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-1 overflow-auto bg-gray-50 dark:bg-gray-800/30">
        {children}
      </CardContent>
    </Card>
  );
}
