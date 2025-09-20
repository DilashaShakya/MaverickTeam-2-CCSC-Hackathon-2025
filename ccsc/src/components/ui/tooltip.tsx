"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  children: React.ReactNode;
}

interface TooltipTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
}

interface TooltipContentProps {
  children: React.ReactNode;
  className?: string;
}

const TooltipContext = React.createContext<{
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}>({
  isOpen: false,
  setIsOpen: () => {},
});

export function TooltipProvider({ children }: TooltipProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  
  return (
    <TooltipContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </TooltipContext.Provider>
  );
}

export function Tooltip({ children }: TooltipProps) {
  return <>{children}</>;
}

export function TooltipTrigger({ asChild, children }: TooltipTriggerProps) {
  const { setIsOpen } = React.useContext(TooltipContext);
  
  return (
    <div
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      className="inline-block"
    >
      {children}
    </div>
  );
}

export function TooltipContent({ children, className }: TooltipContentProps) {
  const { isOpen } = React.useContext(TooltipContext);
  
  if (!isOpen) return null;
  
  return (
    <div
      className={cn(
        "absolute z-50 px-3 py-2 text-sm text-white bg-gray-900 rounded-md shadow-lg",
        "bottom-full left-1/2 transform -translate-x-1/2 mb-2",
        "before:content-[''] before:absolute before:top-full before:left-1/2 before:transform before:-translate-x-1/2",
        "before:border-4 before:border-transparent before:border-t-gray-900",
        className
      )}
    >
      {children}
    </div>
  );
}
