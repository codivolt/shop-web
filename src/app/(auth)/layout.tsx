import type { ReactNode } from "react";

import { AmbientBackground } from "@/components/layout/ambient-background";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <AmbientBackground />
      <div className="relative z-10 min-h-screen">{children}</div>
    </div>
  );
}
