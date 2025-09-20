"use client";

import { useState, useEffect } from "react";

export function usePreloader(initialDelay: number = 0) {
  const [isLoading, setIsLoading] = useState(true);
  const [showPreloader, setShowPreloader] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, initialDelay);

    return () => clearTimeout(timer);
  }, [initialDelay]);

  const hidePreloader = () => {
    setShowPreloader(false);
  };

  return {
    isLoading,
    showPreloader,
    hidePreloader
  };
}
