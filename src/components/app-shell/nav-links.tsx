"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ClipboardList,
  Home,
  PackageSearch,
  Tags,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LienNavigation } from "@/lib/permissions";

const ICONES = {
  accueil: Home,
  catalogue: PackageSearch,
  categories: Tags,
  prets: BookOpen,
  gestion: ClipboardList,
  profil: UserRound,
} as const;

export function NavLinks({ liens }: { liens: LienNavigation[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale">
      <ul className="flex flex-wrap gap-2 md:flex-col md:gap-1">
        {liens.map(({ href, libelle, icone }) => {
          const Icone = ICONES[icone];
          const actif = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-full px-3.5 text-[0.94rem] whitespace-nowrap font-bold transition-colors hover:bg-surface-2",
                  actif ? "bg-surface-2 text-ink" : "text-ink-muted",
                )}
              >
                <Icone aria-hidden="true" className="size-4 shrink-0" />
                {libelle}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
