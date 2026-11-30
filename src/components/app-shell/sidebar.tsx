import Link from "next/link";
import { LogOut } from "lucide-react";
import { deconnexion } from "@/app/actions/auth";
import { Logo } from "@/components/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { libelleRole, liensNavigation } from "@/lib/permissions";
import { urlImageSure } from "@/lib/photos";
import { NavLinks } from "./nav-links";

const CLASSES_PANNEAU =
  "flex flex-col gap-6 rounded-panel bg-panel p-4 md:sticky md:top-4 md:w-[220px] md:shrink-0 md:self-start";

/** Barre latérale : logo, menu selon le rôle, utilisateur connecté. Lit la session, donc derrière un Suspense. */
export async function Sidebar() {
  const user = await getCurrentUser();
  const nomComplet = [user.prenom, user.nom].filter(Boolean).join(" ") || user.email || "Compte";
  const initiales =
    [user.prenom, user.nom]
      .filter(Boolean)
      .map((m) => m![0])
      .join("")
      .toUpperCase() || "?";

  return (
    <aside className={CLASSES_PANNEAU}>
      <Link href="/" aria-label="MATOS, retour au tableau de bord" className="self-start">
        <Logo className="text-3xl" />
      </Link>
      <NavLinks liens={liensNavigation(user.role)} />
      <div className="flex flex-col gap-3 border-t-2 border-line pt-4">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            {urlImageSure(user.avatar_url, "avatars") && (
              <AvatarImage src={urlImageSure(user.avatar_url, "avatars")!} alt="" />
            )}
            <AvatarFallback className="bg-surface-2 font-heading font-semibold text-ink">
              {initiales}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{nomComplet}</p>
            <p className="text-xs font-bold text-ink-muted">{libelleRole(user.role)}</p>
          </div>
        </div>
        <form action={deconnexion}>
          <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
            <LogOut aria-hidden="true" data-icon="inline-start" />
            Se déconnecter
          </Button>
        </form>
      </div>
    </aside>
  );
}

export function SidebarSkeleton() {
  return (
    <aside className={CLASSES_PANNEAU} aria-hidden="true">
      <Skeleton className="h-8 w-32 rounded-full" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded-full" />
        ))}
      </div>
    </aside>
  );
}
