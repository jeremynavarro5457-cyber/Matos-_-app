import { couleurSure } from "@/lib/equipements";
import { cn } from "@/lib/utils";

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((m) => m[0])
    .join("")
    .toUpperCase();

/**
 * Vignette d'un équipement : initiales sur la couleur de sa catégorie
 * (les photos arrivent en phase 10). Décorative : le nom est toujours écrit à côté.
 */
export function Vignette({
  nom,
  couleur,
  className,
}: {
  nom: string;
  couleur: string | null | undefined;
  className?: string;
}) {
  const c = couleur ? couleurSure(couleur) : null;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid size-[52px] shrink-0 place-items-center rounded-[18px] bg-surface-2 font-heading text-lg font-semibold text-ink",
        className,
      )}
      style={c ? { backgroundColor: `color-mix(in srgb, ${c} 40%, var(--surface))` } : undefined}
    >
      {initiales(nom)}
    </div>
  );
}
