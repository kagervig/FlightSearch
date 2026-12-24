"use client";

/**
 * Client-side providers required for React Query and other context providers.
 * Wrapped separately so layout.tsx can remain a server component.
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { LiveDataPanel } from "@/components/LiveDataPanel";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <LiveDataPanel />
    </QueryClientProvider>
  );
}
