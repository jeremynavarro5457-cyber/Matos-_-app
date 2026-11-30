import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { deconnexion } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

// Page provisoire : elle deviendra le tableau de bord (phase 8).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo className="text-6xl" />
      {/* La session se lit à chaque requête : elle passe donc derrière un Suspense. */}
      <Suspense fallback={<Skeleton className="h-24 w-72 rounded-3xl" />}>
        <Accueil />
      </Suspense>
    </main>
  );
}

async function Accueil() {
  const user = await getCurrentUser();
  const libelleRole = user.role === "admin" ? "Responsable" : "Membre";

  return (
    <>
      <div>
        <h1 className="text-[1.7rem] font-semibold">Bonjour {user.prenom ?? "!"}</h1>
        <p className="text-ink-muted">
          {user.email} · {libelleRole}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/design"
          className="inline-flex h-10 items-center rounded-full border-2 border-blue px-5 font-extrabold hover:bg-blue-d"
        >
          Voir le design system
        </Link>
        <form action={deconnexion}>
          <Button type="submit" variant="ghost">
            Se déconnecter
          </Button>
        </form>
      </div>
    </>
  );
}
