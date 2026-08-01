import React, { useState } from 'react';
import { Mail, Layout, Smartphone, Monitor, Code } from 'lucide-react';
import * as Templates from '../../components/emails/templates';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';

const TEMPLATESList = [
  { id: 'WelcomeEmail', name: '1. Welcome Email' },
  { id: 'EmailVerification', name: '2. Email Verification' },
  { id: 'PasswordReset', name: '3. Password Reset' },
  { id: 'WorkspaceInvitation', name: '4. Workspace Invitation' },
  { id: 'ProjectInvitation', name: '5. Project Invitation' },
  { id: 'TaskAssignment', name: '6. Task Assignment' },
  { id: 'TaskCompleted', name: '7. Task Completed' },
  { id: 'MentionNotification', name: '8. Mention Notification' },
  { id: 'CommentNotification', name: '9. Comment Notification' },
  { id: 'DailySummary', name: '10. Daily Summary' },
  { id: 'WeeklySummary', name: '11. Weekly Summary' },
  { id: 'WorkspaceCreated', name: '12. Workspace Created' },
  { id: 'RoleChanged', name: '13. Role Changed' },
  { id: 'AccountApproved', name: '14. Account Approved' },
  { id: 'AccountSuspended', name: '15. Account Suspended' },
  { id: 'StorageWarning', name: '16. Storage Warning' },
  { id: 'BillingReceipt', name: '17. Billing Receipt' },
  { id: 'Invoice', name: '18. Invoice' },
  { id: 'SubscriptionUpdated', name: '19. Subscription Updated' },
  { id: 'SecurityAlert', name: '20. Security Alert' },
  { id: 'NewLogin', name: '21. New Login' },
  { id: 'TwoFactorAuthentication', name: '22. Two-Factor Authentication' },
  { id: 'EmailChanged', name: '23. Email Changed' },
  { id: 'PasswordChanged', name: '24. Password Changed' },
  { id: 'WorkspaceOwnershipTransfer', name: '25. Workspace Ownership Transfer' },
];

export function EmailDesignSystem() {
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATESList[0].id);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  const SelectedComponent = (Templates as any)[selectedTemplate];

  return (
    <div className="flex h-full bg-gray-50 flex-col md:flex-row">
      {/* Sidebar for Template Selection */}
      <div className="w-full md:w-64 bg-white border-r border-gray-200 flex flex-col h-[300px] md:h-auto">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
          <div className="flex items-center gap-2 text-[#067400] font-semibold mb-1">
            <Mail className="w-5 h-5" />
            <span>Email Design System</span>
          </div>
          <p className="text-xs text-gray-500">Official Templates Library</p>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-2 space-y-1">
            {TEMPLATESList.map((template) => (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(template.id)}
                className={cn(
                  "w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                  selectedTemplate === template.id 
                    ? "bg-[#067400]/10 text-[#067400] font-medium" 
                    : "text-gray-600 hover:bg-gray-100"
                )}
              >
                {template.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 shrink-0">
          <h2 className="text-sm font-medium text-gray-900">
            {TEMPLATESList.find(t => t.id === selectedTemplate)?.name}
          </h2>
          
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('desktop')}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                viewMode === 'desktop' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('mobile')}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                viewMode === 'mobile' ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-900"
              )}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-auto bg-[#e5e5e5] p-4 sm:p-8 flex justify-center items-start">
          <div 
            className={cn(
              "bg-white shadow-2xl transition-all duration-300 ease-in-out w-full origin-top relative overflow-hidden",
              viewMode === 'mobile' ? "max-w-[375px] rounded-[32px] border-[8px] border-gray-900 min-h-[812px]" : "max-w-4xl min-h-[800px]"
            )}
          >
            {/* The Email Component renders its own background which is normally full width, 
                so we wrap it in a container that scales down if needed, but since it's responsive Tailwind, it's fine */}
            <div className="w-full h-full">
               {SelectedComponent && <SelectedComponent />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
