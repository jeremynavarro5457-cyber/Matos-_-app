import { Suspense } from "react";
import { DashboardAdmin } from "@/components/dashboard/dashboard-admin";
import { DashboardMembre } from "@/components/dashboard/dashboard-membre";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { aujourdhui } from "@/lib/format";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      {/* La session se lit à chaque requête : tout le tableau de bord passe derrière un Suspense. */}
      <Suspense fallback={<TableauSkeleton />}>
        <TableauDeBord />
      </Suspense>
    </div>
  );
}

async function TableauDeBord() {
  const user = await getCurrentUser();
  const jour = aujourdhui();

  return (
    <>
      <header>
        <h1 className="text-[1.7rem] font-semibold">Bonjour {user.prenom ?? "!"}</h1>
        <p className="text-ink-muted">
          {user.role === "admin"
            ? "Voici l'état du matériel et des prêts."
            : "Voici vos prêts et le matériel disponible."}
        </p>
      </header>
      {/* Le rôle vient de la base (profiles.role) ; l'admin et le membre n'ont pas le même écran. */}
      {user.role === "admin" ? (
        <DashboardAdmin aujourdhui={jour} />
      ) : (
        <DashboardMembre userId={user.id} aujourdhui={jour} />
      )}
    </>
  );
}

function TableauSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-16 w-72 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-48 rounded-tile" />
        ))}
      </div>
    </div>
  );
}
