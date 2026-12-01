import { cn } from "@/lib/utils";

/**
 * Pastille de statut (design system, section 2).
 * Règle : un statut n'est jamais indiqué par la couleur seule, il y a toujours un texte et un point.
 * Les classes sont écrites en toutes lettres pour que Tailwind les détecte.
 */
const TONES = {
  demande: "text-status-demande",
  accepte: "text-status-accepte",
  sorti: "text-status-sorti",
  rendu: "text-status-rendu",
  refuse: "text-status-refuse",
  retard: "text-status-retard",
  dispo: "text-status-dispo",
  neuf: "text-etat-neuf",
  bon: "text-etat-bon",
  use: "text-etat-use",
  reparation: "text-etat-reparation",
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
        "inline-flex w-max max-w-full items-center gap-2 rounded-full bg-current/12 px-3 py-1 text-[0.84rem] font-extrabold",
        TONES[tone],
        className,
      )}
    >
      <i aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}
