import React from 'react';
import { cn } from "../../lib/utils";
import { EmailLogo, EmailFooter } from './EmailComponents';

export const EmailLayout = ({ children, previewText }: { children: React.ReactNode, previewText?: string }) => {
  return (
    <div className="min-h-screen bg-[#F7F8FA] py-8 sm:py-12 px-4 font-sans text-[#111827]">
      {/* Hidden preview text for email clients */}
      {previewText && (
        <div className="hidden" style={{ display: 'none', maxHeight: 0, overflow: 'hidden' }}>
          {previewText}
        </div>
      )}
      
      <div className="max-w-[600px] mx-auto">
        <EmailLogo />
        
        <div className="bg-white rounded-[16px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#E5E7EB] overflow-hidden">
          {children}
        </div>
        
        <EmailFooter />
      </div>
    </div>
  );
};

export const EmailHero = ({ icon: Icon, colorClass = "text-[#067400] bg-green-50" }: { icon: any, colorClass?: string }) => (
  <div className="h-32 bg-[#F7F8FA] border-b border-[#E5E7EB] flex items-center justify-center">
    <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm border border-black/5", colorClass)}>
      <Icon className="w-8 h-8" />
    </div>
  </div>
);

export const EmailBody = ({ children }: { children: React.ReactNode }) => (
  <div className="p-8 sm:p-10">
    {children}
  </div>
);
