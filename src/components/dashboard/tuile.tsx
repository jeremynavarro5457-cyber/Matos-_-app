import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const COULEURS = {
  bleue: "tuile-bleue",
  violette: "tuile-violette",
  corail: "tuile-corail",
} as const;

/**
 * Grosse tuile colorée (design system : « Tuile »). Le chiffre en relief est décoratif
 * (aria-hidden) et répété en texte masqué dans le titre pour les lecteurs d'écran.
 * Tuile entière cliquable.
 */
export function Tuile({
  couleur,
  nombre,
  titre,
  texte,
  href,
}: {
  couleur: keyof typeof COULEURS;
  nombre: number;
  titre: string;
  texte: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        COULEURS[couleur],
        "group relative flex min-h-48 flex-col justify-end overflow-hidden rounded-tile p-5 text-white shadow-tile transition-transform hover:-translate-y-1",
      )}
    >
      <div className="numero-relief absolute top-1 left-4 text-[4.6rem] md:text-[5.6rem]" aria-hidden="true">
        {nombre}
      </div>
      <h3 className="pr-12 text-base font-extrabold">
        <span className="sr-only">{nombre} </span>
        {titre}
      </h3>
      <p className="max-w-[24ch] pr-12 text-sm">{texte}</p>
      <span
        aria-hidden="true"
        className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-white/20 transition-colors group-hover:bg-white/30"
      >
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}
