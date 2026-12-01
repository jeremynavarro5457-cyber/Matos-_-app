"use client";

import { useEffect, useRef, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Formulaire de filtres qui s'applique tout seul : un changement de liste ou de case recharge
 * la liste tout de suite, la saisie dans la recherche attend 0,4 s après la dernière frappe.
 * Les filtres restent dans l'adresse (?q=…) ; sans JavaScript, la touche Entrée envoie toujours le formulaire.
 */
export function FormulaireFiltres({
  children,
  ...props
}: Omit<React.ComponentProps<"form">, "onChange" | "onSubmit">) {
  const router = useRouter();
  const chemin = usePathname();
  const [, demarrer] = useTransition();
  const minuteur = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(minuteur.current), []);

  function appliquer(form: HTMLFormElement) {
    const params = new URLSearchParams();
    for (const [nom, valeur] of new FormData(form)) {
      if (typeof valeur === "string" && valeur.trim() !== "") params.set(nom, valeur.trim());
    }
    const adresse = params.size > 0 ? `${chemin}?${params}` : chemin;
    demarrer(() => router.replace(adresse, { scroll: false }));
  }

  return (
    <form
      {...props}
      onChange={(e) => {
        const form = e.currentTarget;
        clearTimeout(minuteur.current);
        const cible = e.target;
        const saisie = cible instanceof HTMLInputElement && cible.type === "search";
        if (saisie) minuteur.current = setTimeout(() => appliquer(form), 400);
        else appliquer(form);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(minuteur.current);
        appliquer(e.currentTarget);
      }}
    >
      {children}
    </form>
  );
}
