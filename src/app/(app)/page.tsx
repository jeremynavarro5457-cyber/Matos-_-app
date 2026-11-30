import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { libelleRole } from "@/lib/permissions";

// Page provisoire : elle deviendra le tableau de bord (étape suivante de la phase 8).
export default function Home() {
  return (
    <Suspense fallback={<Skeleton className="h-16 w-72 rounded-3xl" />}>
      <Accueil />
    </Suspense>
  );
}

async function Accueil() {
  const user = await getCurrentUser();
  return (
    <>
      <h1 className="text-[1.7rem] font-semibold">Bonjour {user.prenom ?? "!"}</h1>
      <p className="text-ink-muted">Connecté en tant que {libelleRole(user.role)}.</p>
    </>
  );
}
