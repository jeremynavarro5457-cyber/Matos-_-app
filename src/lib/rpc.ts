import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/types/database";

/**
 * Appels aux fonctions Postgres. Chaque réponse est revalidée avec zod :
 * on ne fait pas confiance à une donnée qui vient d'ailleurs que de notre code.
 * Les droits, eux, sont dans les fonctions (voir supabase/migrations).
 */
type Client = SupabaseClient<Database>;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const disponibiliteSchema = z.object({
  equipement_id: z.guid(),
  prete: z.boolean(),
  jusqu_au: date.nullable(),
});

const retardSchema = z.object({
  pret_id: z.guid(),
  equipement_id: z.guid(),
  equipement_nom: z.string(),
  emprunteur_id: z.guid(),
  emprunteur_prenom: z.string().nullable(),
  emprunteur_nom: z.string().nullable(),
  date_retour_prevue: date,
  jours_retard: z.number().int(),
});

const statsSchema = z.object({
  total: z.number().int(),
  disponibles: z.number().int(),
  pretes: z.number().int(),
  en_reparation: z.number().int(),
  demandes_en_attente: z.number().int(),
  en_retard: z.number().int(),
});

const periodeSchema = z.object({
  date_sortie: date,
  date_retour_prevue: date,
});

export type Disponibilite = z.infer<typeof disponibiliteSchema>;
export type PretEnRetard = z.infer<typeof retardSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type PeriodeOccupee = z.infer<typeof periodeSchema>;

/** Disponibilité de chaque équipement, indexée par id. Aucune identité d'emprunteur. */
export async function getDisponibilites(supabase: Client): Promise<Map<string, Disponibilite>> {
  const { data, error } = await supabase.rpc("get_disponibilites");
  if (error) throw new Error("Impossible de charger les disponibilités.");
  const lignes = z.array(disponibiliteSchema).parse(data);
  return new Map(lignes.map((l) => [l.equipement_id, l]));
}

/** Prêts en retard (l'admin les voit tous, un membre seulement les siens). */
export async function getPretsEnRetard(supabase: Client): Promise<PretEnRetard[]> {
  const { data, error } = await supabase.rpc("get_prets_en_retard");
  if (error) throw new Error("Impossible de charger les retards.");
  return z.array(retardSchema).parse(data);
}

/** Chiffres du tableau de bord. Réservé aux admins (refusé par la base sinon). */
export async function getStats(supabase: Client): Promise<Stats> {
  const { data, error } = await supabase.rpc("get_stats");
  if (error) throw new Error("Impossible de charger les chiffres.");
  return statsSchema.parse(z.array(statsSchema).length(1).parse(data)[0]);
}

/** Périodes déjà prises d'un équipement (dates seulement, jamais l'emprunteur). */
export async function getPeriodesOccupees(
  supabase: Client,
  equipementId: string,
): Promise<PeriodeOccupee[]> {
  const { data, error } = await supabase.rpc("get_periodes_occupees", {
    p_equipement_id: equipementId,
  });
  if (error) throw new Error("Impossible de charger les périodes déjà prises.");
  return z.array(periodeSchema).parse(data);
}

/** Marque un prêt « rendu » (responsable seulement). Renvoie la date de retour réelle, celle du serveur. */
export async function rendrePret(supabase: Client, pretId: string) {
  const { data, error } = await supabase.rpc("rendre_pret", { p_pret_id: pretId });
  if (error) return { ok: false, code: error.code } as const;
  return { ok: true, date: date.parse(data) } as const;
}
