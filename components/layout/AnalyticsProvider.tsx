"use client";

import { useEffect } from "react";
import { initClientAnalytics } from "@/lib/analytics/client";

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initClientAnalytics();
  }, []);

  return <>{children}</>;
}
