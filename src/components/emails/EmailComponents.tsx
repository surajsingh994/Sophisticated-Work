import React from 'react';
import { cn } from "../../lib/utils";
import { AlertTriangle, Lock, ShieldCheck, HelpCircle } from "lucide-react";

export const EmailLogo = () => (
  <div className="flex flex-col items-center justify-center pt-8 pb-6">
    <div className="w-12 h-12 bg-[#067400] rounded-xl flex items-center justify-center mb-4">
      <span className="text-white font-bold text-2xl">S</span>
    </div>
    <h1 className="text-xl font-bold text-[#111827] tracking-tight m-0">Sophisticated Work</h1>
    <p className="text-sm text-[#6B7280] mt-1 font-medium">Built for Modern Marketers.</p>
  </div>
);

export const EmailFooter = () => (
  <div className="mt-12 pt-8 border-t border-[#E5E7EB] text-center">
    <div className="flex justify-center items-center gap-2 mb-6">
      <div className="w-6 h-6 bg-[#067400] rounded flex items-center justify-center">
        <span className="text-white font-bold text-xs">S</span>
      </div>
      <span className="text-[#111827] font-semibold text-sm tracking-tight">Sophisticated Work</span>
    </div>
    
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-6">
      {['Help Center', 'Documentation', 'Privacy Policy', 'Terms', 'Contact Support'].map((link) => (
        <a key={link} href="#" className="text-sm text-[#6B7280] hover:text-[#067400] transition-colors font-medium">
          {link}
        </a>
      ))}
    </div>
    
    <div className="flex justify-center gap-6 mb-6">
      {['LinkedIn', 'X', 'YouTube', 'Website'].map((social) => (
        <a key={social} href="#" className="text-xs text-[#6B7280] hover:text-[#111827] uppercase tracking-wider font-semibold">
          {social}
        </a>
      ))}
    </div>
    
    <p className="text-xs text-[#6B7280] leading-relaxed">
      © {new Date().getFullYear()} Sophisticated Work. All rights reserved.<br/>
      Built for Modern Marketers.
    </p>
  </div>
);

export const EmailButton = ({ children, variant = 'primary', className, ...props }: any) => {
  const baseClass = "inline-flex items-center justify-center px-6 py-3 text-sm font-semibold transition-all rounded-xl min-w-[200px] h-[48px]";
  const variants = {
    primary: "bg-[#067400] text-white hover:bg-[#16A34A] hover:shadow-lg hover:shadow-green-900/20",
    secondary: "bg-white text-[#111827] border-2 border-[#E5E7EB] hover:border-[#111827] hover:bg-gray-50",
    danger: "bg-[#DC2626] text-white hover:bg-red-700",
  };
  
  return (
    <a href="#" className={cn(baseClass, variants[variant as keyof typeof variants], className)} {...props}>
      {children}
    </a>
  );
};

export const EmailTitle = ({ children }: { children: React.ReactNode }) => (
  <h1 className="text-[28px] leading-tight font-bold text-[#111827] mb-4 tracking-tight">
    {children}
  </h1>
);

export const EmailText = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <p className={cn("text-base leading-[1.7] text-[#4B5563] mb-6", className)}>
    {children}
  </p>
);

export const EmailSecurityNotice = () => (
  <div className="mt-8 pt-6 border-t border-[#E5E7EB] flex gap-3">
    <ShieldCheck className="w-5 h-5 text-[#6B7280] shrink-0 mt-0.5" />
    <p className="text-sm text-[#6B7280] leading-relaxed">
      For your security, this link expires automatically. If you didn't request this action, you can safely ignore this email.
    </p>
  </div>
);

export const EmailInfoCard = ({ children, title }: { children: React.ReactNode, title?: string }) => (
  <div className="bg-[#F7F8FA] rounded-2xl p-6 border border-[#E5E7EB] mb-8">
    {title && <h3 className="text-sm font-semibold text-[#111827] uppercase tracking-wider mb-4">{title}</h3>}
    <div className="space-y-3">
      {children}
    </div>
  </div>
);

export const EmailInfoRow = ({ label, value }: { label: string, value: string | React.ReactNode }) => (
  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-200/60 last:border-0 last:pb-0 first:pt-0">
    <span className="text-sm text-[#6B7280] font-medium">{label}</span>
    <span className="text-sm font-semibold text-[#111827]">{value}</span>
  </div>
);

export const EmailBadge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger' }) => {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    success: "bg-green-100 text-[#067400]",
    warning: "bg-amber-100 text-amber-800",
    danger: "bg-red-100 text-red-800",
  };
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold", variants[variant])}>
      {children}
    </span>
  );
};

export const EmailAvatarStack = ({ count = 3 }: { count?: number }) => (
  <div className="flex -space-x-2 overflow-hidden">
    {[...Array(count)].map((_, i) => (
      <div key={i} className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
        <span className="text-xs font-medium text-gray-600">{String.fromCharCode(65 + i)}</span>
      </div>
    ))}
  </div>
);

export const EmailFeatureGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
    {children}
  </div>
);

export const EmailFeatureCard = ({ icon: Icon, title, description }: any) => (
  <div className="bg-[#F7F8FA] p-4 rounded-xl border border-[#E5E7EB]">
    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-[#067400] mb-3 shadow-sm border border-gray-100">
      <Icon className="w-4 h-4" />
    </div>
    <h4 className="text-sm font-bold text-[#111827] mb-1">{title}</h4>
    <p className="text-xs text-[#6B7280] leading-relaxed">{description}</p>
  </div>
);

export const EmailProjectCard = ({ name, description, status }: any) => (
  <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 mb-4 flex items-center justify-between">
    <div>
      <h4 className="text-sm font-bold text-[#111827] mb-0.5">{name}</h4>
      <p className="text-xs text-[#6B7280]">{description}</p>
    </div>
    <EmailBadge variant={status === 'Active' ? 'success' : 'default'}>{status}</EmailBadge>
  </div>
);

export const EmailTaskCard = ({ title, dueDate, assigneeInitials }: any) => (
  <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 mb-4 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-4 h-4 rounded-full border-2 border-gray-300"></div>
      <h4 className="text-sm font-medium text-[#111827]">{title}</h4>
    </div>
    <div className="flex items-center gap-3">
      <span className="text-xs text-[#6B7280]">{dueDate}</span>
      <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600">
        {assigneeInitials}
      </div>
    </div>
  </div>
);

export const EmailWorkspaceCard = ({ name, membersCount }: any) => (
  <div className="bg-[#F7F8FA] border border-[#E5E7EB] rounded-xl p-4 mb-4 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-[#067400] rounded-lg flex items-center justify-center text-white font-bold">
        {name.charAt(0)}
      </div>
      <div>
        <h4 className="text-sm font-bold text-[#111827] mb-0.5">{name}</h4>
        <p className="text-xs text-[#6B7280]">{membersCount} members</p>
      </div>
    </div>
  </div>
);

export const EmailTimelineItem = ({ title, description, time, isLast }: any) => (
  <div className="flex gap-4 relative">
    {!isLast && <div className="absolute top-2 left-1.5 w-0.5 h-full bg-gray-200"></div>}
    <div className="w-3 h-3 rounded-full bg-[#067400] relative z-10 mt-1.5 shrink-0 ring-4 ring-white"></div>
    <div className="pb-6">
      <div className="flex items-baseline gap-2 mb-1">
        <h4 className="text-sm font-bold text-[#111827]">{title}</h4>
        <span className="text-xs text-[#6B7280]">{time}</span>
      </div>
      <p className="text-sm text-[#6B7280]">{description}</p>
    </div>
  </div>
);

export const EmailDivider = () => (
  <hr className="border-0 border-t border-[#E5E7EB] my-8" />
);

export const EmailAlertBox = ({ children, type = 'warning' }: any) => {
  const styles = {
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    danger: "bg-red-50 border-red-200 text-red-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
    success: "bg-green-50 border-green-200 text-green-800",
  };
  return (
    <div className={`p-4 rounded-xl border mb-8 ${styles[type as keyof typeof styles]}`}>
      <p className="text-sm font-medium m-0 leading-relaxed">{children}</p>
    </div>
  );
};
