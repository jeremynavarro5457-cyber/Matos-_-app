import Image from "next/image";
import { couleurSure } from "@/lib/equipements";
import { urlImageSure } from "@/lib/photos";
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
 * Vignette d'un équipement : sa photo, ou à défaut les initiales sur la couleur de sa catégorie.
 * Décorative : le nom est toujours écrit à côté. La photo ne s'affiche que si elle vient du stockage du projet.
 */
export function Vignette({
  nom,
  couleur,
  photoUrl,
  className,
}: {
  nom: string;
  couleur: string | null | undefined;
  photoUrl?: string | null;
  className?: string;
}) {
  const c = couleur ? couleurSure(couleur) : null;
  const photo = urlImageSure(photoUrl, "equipements");
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative grid size-[52px] shrink-0 place-items-center overflow-hidden rounded-[18px] bg-surface-2 font-heading text-lg font-semibold text-ink",
        className,
      )}
      style={c ? { backgroundColor: `color-mix(in srgb, ${c} 40%, var(--surface))` } : undefined}
    >
      {photo ? (
        <Image src={photo} alt="" fill sizes="(min-width: 1024px) 480px, 160px" className="object-cover" />
      ) : (
        initiales(nom)
      )}
    </div>
  );
}
