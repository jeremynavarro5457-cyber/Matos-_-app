import { z } from "zod";
import type { StatusTone } from "@/components/status-pill";

export const ETATS = ["neuf", "bon", "use", "en_reparation"] as const;
export type Etat = (typeof ETATS)[number];

export const LIBELLE_ETAT: Record<Etat, string> = {
  neuf: "Neuf",
  bon: "Bon état",
  use: "Usé",
  en_reparation: "En réparation",
};

const TON_ETAT: Record<Etat, StatusTone> = {
  neuf: "neuf",
  bon: "bon",
  use: "use",
  en_reparation: "reparation",
};

/** La base stocke l'état en texte libre : on ne l'affiche qu'après l'avoir reconnu. */
export function lireEtat(valeur: string): Etat {
  const r = z.enum(ETATS).safeParse(valeur);
  return r.success ? r.data : "bon";
}

export const tonEtat = (etat: Etat) => TON_ETAT[etat];

export type Disponibilite =
  | { type: "reparation" }
  | { type: "prete"; jusquau: string | null; enRetard: boolean }
  | { type: "libre" };

/** « Prêté » = un prêt accepté ou sorti (voir get_disponibilites). Un équipement en réparation n'est pas empruntable. */
export function calculerDisponibilite(
  etat: Etat,
  dispo: { prete: boolean; jusqu_au: string | null } | undefined,
  jour: string,
): Disponibilite {
  if (etat === "en_reparation") return { type: "reparation" };
  // Retour prévu dépassé : on le dit (« Retour attendu depuis… »), sans jamais dire qui a l'équipement.
  if (dispo?.prete) {
    return {
      type: "prete",
      jusquau: dispo.jusqu_au,
      enRetard: dispo.jusqu_au !== null && dispo.jusqu_au < jour,
    };
  }
  return { type: "libre" };
}

/** Couleur de catégorie : on n'injecte dans un style que du hexadécimal vérifié. */
const couleurSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const couleurSure = (c: string) => {
  const r = couleurSchema.safeParse(c);
  return r.success ? r.data : null;
};

/** Filtres du catalogue lus dans l'adresse. Une valeur invalide est simplement ignorée. */
const premiere = (v: unknown) => (Array.isArray(v) ? v[0] : v);
export const filtresSchema = z.object({
  q: z.preprocess(premiere, z.string().trim().max(80).optional().catch(undefined)),
  categorie: z.preprocess(premiere, z.uuid().optional().catch(undefined)),
  etat: z.preprocess(premiere, z.enum(ETATS).optional().catch(undefined)),
  dispo: z.preprocess(premiere, z.literal("1").optional().catch(undefined)),
});
export type Filtres = z.infer<typeof filtresSchema>;
