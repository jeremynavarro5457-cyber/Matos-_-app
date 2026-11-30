import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type Client = SupabaseClient<Database>;

/** Prêts en cours d'un membre (demandés, acceptés ou sortis), le retour le plus proche d'abord. */
export async function getMesPretsEnCours(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("prets")
    .select("id, statut, date_sortie, date_retour_prevue, equipement:equipements(id, nom)")
    .eq("emprunteur_id", userId)
    .in("statut", ["demande", "accepte", "sorti"])
    .order("date_retour_prevue");
  if (error) throw new Error("Impossible de charger vos prêts.");
  return data;
}

/** Demandes en attente de validation (la base ne les montre qu'à l'admin). */
export async function getDemandesEnAttente(supabase: Client) {
  const { data, error } = await supabase
    .from("prets")
    .select(
      "id, date_sortie, date_retour_prevue, equipement:equipements(id, nom), emprunteur:profiles!prets_emprunteur_id_fkey(prenom, nom)",
    )
    .eq("statut", "demande")
    .order("created_at");
  if (error) throw new Error("Impossible de charger les demandes.");
  return data;
}

/** Tous les prêts d'un membre, les plus récents d'abord. La RLS ne lui montre de toute façon que les siens. */
export async function getMesPrets(supabase: Client, userId: string) {
  const { data, error } = await supabase
    .from("prets")
    .select("id, statut, date_sortie, date_retour_prevue, equipement:equipements(id, nom)")
    .eq("emprunteur_id", userId)
    .order("date_sortie", { ascending: false });
  if (error) throw new Error("Impossible de charger vos prêts.");
  return data;
}

/** Tous les prêts, pour le responsable (la RLS les montre à lui seul). Les demandes en attente d'abord. */
export async function getTousLesPrets(supabase: Client) {
  const { data, error } = await supabase
    .from("prets")
    .select(
      "id, statut, date_sortie, date_retour_prevue, equipement:equipements(id, nom), emprunteur:profiles!prets_emprunteur_id_fkey(prenom, nom)",
    )
    .order("date_sortie", { ascending: false });
  if (error) throw new Error("Impossible de charger les prêts.");
  return data;
}
