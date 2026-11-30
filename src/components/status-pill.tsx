import { cn } from "@/lib/utils";

/**
 * Pastille de statut (design system, section 2).
 * Règle : un statut n'est jamais indiqué par la couleur seule, il y a toujours un texte et un point.
 * Les classes sont écrites en toutes lettres pour que Tailwind les détecte.
 */
const TONES = {
  demande: "border-status-demande text-status-demande",
  accepte: "border-status-accepte text-status-accepte",
  sorti: "border-status-sorti text-status-sorti",
  rendu: "border-status-rendu text-status-rendu",
  refuse: "border-status-refuse text-status-refuse",
  retard: "border-status-retard text-status-retard",
  dispo: "border-status-dispo text-status-dispo",
  neuf: "border-etat-neuf text-etat-neuf",
  bon: "border-etat-bon text-etat-bon",
  use: "border-etat-use text-etat-use",
  reparation: "border-etat-reparation text-etat-reparation",
} as const;

export type StatusTone = keyof typeof TONES;

export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-max max-w-full items-center gap-2 rounded-full border-2 px-3 py-1 text-[0.84rem] font-extrabold",
        TONES[tone],
        className,
      )}
    >
      <i aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}
