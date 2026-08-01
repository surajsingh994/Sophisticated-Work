import React, { createContext, useContext, useState, useCallback } from "react";
import { useAuth } from "./AuthContext";

type AnimationType = "sophisticated-completion";

interface DelightContextType {
  triggerTaskCompletion: (taskId: string, e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const ExecutionDelightContext = createContext<DelightContextType | null>(null);

export function ExecutionDelightProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('execution_delight_sound');
    return saved !== null ? saved === 'true' : true;
  });

  const toggleSound = (enabled: boolean) => {
    setSoundEnabled(enabled);
    localStorage.setItem('execution_delight_sound', enabled.toString());
  };

  const playCompletionSound = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = "sine";
      // A soft, elegant chime
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      oscillator.frequency.exponentialRampToValueAtTime(1760, audioCtx.currentTime + 0.1); // A6
      
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.6);
    } catch (e) {
      console.error("Audio playback failed", e);
    }
  }, [soundEnabled]);

  const triggerTaskCompletion = useCallback((taskId: string, e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    // 1. Play premium, calm sound
    playCompletionSound();
    
    // Get click coordinates
    const clientX = (e as any).clientX || window.innerWidth / 2;
    const clientY = (e as any).clientY || window.innerHeight / 2;

    // 2. Trigger primary sophisticated animation
    window.dispatchEvent(new CustomEvent("trigger-delight", { detail: { type: "sophisticated-completion", x: clientX, y: clientY } }));
  }, [playCompletionSound]);

  return (
    <ExecutionDelightContext.Provider value={{ triggerTaskCompletion, soundEnabled, setSoundEnabled }}>
      {children}
    </ExecutionDelightContext.Provider>
  );
}

export function useExecutionDelight() {
  const context = useContext(ExecutionDelightContext);
  if (!context) throw new Error("useExecutionDelight must be used within ExecutionDelightProvider");
  return context;
}
