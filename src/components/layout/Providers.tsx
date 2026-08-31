"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { MissionConfigProvider } from "@/context/MissionConfigContext";
import { SettingsPanel } from "@/components/layout/SettingsPanel";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MissionConfigProvider>
        {children}
        <SettingsPanel />
      </MissionConfigProvider>
    </QueryClientProvider>
  );
}
