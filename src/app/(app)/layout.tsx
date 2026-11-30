import { Suspense } from "react";
import { Sidebar, SidebarSkeleton } from "@/components/app-shell/sidebar";

/** Structure commune des pages connectées : barre latérale + contenu. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-4 p-4 md:flex-row">
      {/* La session se lit à chaque requête : la barre passe derrière un Suspense. */}
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 flex-1 rounded-panel bg-panel p-5 md:p-8">{children}</main>
    </div>
  );
}
