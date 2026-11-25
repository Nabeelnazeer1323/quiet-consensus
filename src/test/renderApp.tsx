import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";

export function renderApp() {
  const qc = new QueryClient();
  return render(
    <QueryClientProvider client={qc}>
      <Suspense fallback={null}>
        <AppShell />
      </Suspense>
    </QueryClientProvider>,
  );
}
