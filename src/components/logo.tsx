import { cn } from "@/lib/utils";

/** Logo MATOS en relief. Texte réel (pas une image), net sur tous les écrans. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("logo-relief inline-block text-4xl", className)} aria-label="MATOS">
      MATOS
    </span>
  );
}
