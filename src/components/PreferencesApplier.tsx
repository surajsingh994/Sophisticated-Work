import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function PreferencesApplier() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const root = document.documentElement;
    
    // Theme
    root.classList.remove('light', 'dark');
    if (user.themePreference === 'dark') {
      root.classList.add('dark');
    } else if (user.themePreference === 'light') {
      root.classList.add('light');
    } else {
      // System
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.add('light');
      }
    }

    // Density
    root.classList.remove('density-compact', 'density-comfortable', 'density-spacious');
    if (user.layoutDensity) {
      root.classList.add(`density-${user.layoutDensity}`);
    } else {
      root.classList.add('density-comfortable');
    }

  }, [user?.themePreference, user?.layoutDensity]);

  return null;
}
