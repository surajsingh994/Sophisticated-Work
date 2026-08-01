import React from 'react';
import { cn } from '../../lib/utils';

interface LogoProps {
  className?: string;
  forceDark?: boolean;
  forceLight?: boolean;
  iconOnly?: boolean;
}

export function Logo({ className, forceDark, forceLight, iconOnly }: LogoProps) {
  const lightLogo = "https://sm-agency.in/logo/Sophisticated_Work_Logo_White_bg.webp";
  const darkLogo = "https://sm-agency.in/logo/Sophisticated_Work_Logo_black_bg.webp";
  const iconLogo = "https://sm-agency.in/logo/Sophisticated_Work_favicon.webp";

  if (iconOnly) {
    return (
      <img
        src={iconLogo || undefined}
        alt="Sophisticated Work Icon"
        className={cn("w-auto object-contain", className)}
      />
    );
  }

  if (forceDark) {
    return (
      <img
        src={darkLogo || undefined}
        alt="Sophisticated Work Logo"
        className={cn("w-auto object-contain", className)}
      />
    );
  }

  if (forceLight) {
    return (
      <img
        src={lightLogo || undefined}
        alt="Sophisticated Work Logo"
        className={cn("w-auto object-contain", className)}
      />
    );
  }

  return (
    <>
      <img
        src={lightLogo || undefined}
        alt="Sophisticated Work Logo"
        className={cn("w-auto object-contain dark:hidden", className)}
      />
      <img
        src={darkLogo || undefined}
        alt="Sophisticated Work Logo"
        className={cn("w-auto object-contain hidden dark:block", className)}
      />
    </>
  );
}
