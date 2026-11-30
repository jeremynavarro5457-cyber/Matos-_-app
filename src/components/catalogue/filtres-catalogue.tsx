import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ETATS, LIBELLE_ETAT, type Filtres } from "@/lib/equipements";

/**
 * Formulaire de filtres : un simple <form method="get">, sans JavaScript.
 * Les filtres vivent dans l'adresse (?q=…&categorie=…), donc la page se partage et se recharge.
 */
export function FiltresCatalogue({
  filtres,
  categories,
}: {
  filtres: Filtres;
  categories: { id: string; nom: string }[];
}) {
  const actifs = Boolean(filtres.q || filtres.categorie || filtres.etat || filtres.dispo);

  return (
    <form method="get" role="search" className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-[220px] flex-1">
        <label htmlFor="f-q" className="sr-only">
          Rechercher un équipement
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
        />
        <Input
          id="f-q"
          name="q"
          type="search"
          defaultValue={filtres.q ?? ""}
          placeholder="Rechercher un équipement…"
          maxLength={80}
          className="pl-10"
        />
      </div>

      <label htmlFor="f-categorie" className="sr-only">
        Catégorie
      </label>
      <NativeSelect id="f-categorie" name="categorie" defaultValue={filtres.categorie ?? ""}>
        <option value="">Toutes les catégories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.nom}
          </option>
        ))}
      </NativeSelect>

      <label htmlFor="f-etat" className="sr-only">
        État
      </label>
      <NativeSelect id="f-etat" name="etat" defaultValue={filtres.etat ?? ""}>
        <option value="">Tous les états</option>
        {ETATS.map((e) => (
          <option key={e} value={e}>
            {LIBELLE_ETAT[e]}
          </option>
        ))}
      </NativeSelect>

      {/* Bouton-case « Disponible seulement » : texte + couleur, jamais la couleur seule */}
      <label className="cursor-pointer">
        <input
          type="checkbox"
          name="dispo"
          value="1"
          defaultChecked={filtres.dispo === "1"}
          className="peer sr-only"
        />
        <span className="inline-flex h-11 items-center rounded-2xl border-2 border-green px-4 text-[0.86rem] font-extrabold transition-colors hover:bg-green/25 peer-checked:bg-green peer-checked:text-ink-on-accent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white">
          Disponible seulement
        </span>
      </label>

      <Button type="submit" variant="outline">
        Filtrer
      </Button>
      {actifs && (
        <Link href="/equipements" className="text-sm font-extrabold text-status-accepte underline underline-offset-4">
          Réinitialiser
        </Link>
      )}
    </form>
  );
}
