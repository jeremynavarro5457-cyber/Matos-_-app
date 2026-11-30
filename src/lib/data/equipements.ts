import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { Filtres } from "@/lib/equipements";
import { getDisponibilites } from "@/lib/rpc";

type Client = SupabaseClient<Database>;

/** Protège les caractères spéciaux de ilike (%, _ et \) : la recherche est un texte, pas un motif. */
const echapper = (texte: string) => texte.replace(/[\\%_]/g, (c) => `\\${c}`);

const COLONNES = "id, nom, description, etat, photo_url, categories(id, nom, couleur)";

export async function getCategories(supabase: Client) {
  const { data, error } = await supabase
    .from("categories")
    .select("id, nom, couleur, description")
    .order("nom");
  if (error) throw new Error("Impossible de charger les catégories.");
  return data;
}

/** Catégories avec leur nombre d'équipements. */
export async function getCategoriesAvecTotal(supabase: Client) {
  const { data, error } = await supabase
    .from("categories")
    .select("id, nom, couleur, description, equipements(count)")
    .order("nom");
  if (error) throw new Error("Impossible de charger les catégories.");
  return data.map((c) => ({
    id: c.id,
    nom: c.nom,
    couleur: c.couleur,
    description: c.description,
    total: c.equipements[0]?.count ?? 0,
  }));
}

export async function getEquipements(supabase: Client, filtres: Filtres) {
  let requete = supabase.from("equipements").select(COLONNES).order("nom");
  if (filtres.q) requete = requete.ilike("nom", `%${echapper(filtres.q)}%`);
  if (filtres.categorie) requete = requete.eq("category_id", filtres.categorie);
  if (filtres.etat) requete = requete.eq("etat", filtres.etat);
  const { data, error } = await requete;
  if (error) throw new Error("Impossible de charger le catalogue.");
  return data;
}

export async function getEquipement(supabase: Client, id: string) {
  const { data, error } = await supabase
    .from("equipements")
    .select(COLONNES)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Impossible de charger cet équipement.");
  return data;
}

/**
 * Historique des prêts d'un équipement. La base filtre déjà selon le rôle (RLS) :
 * un membre ne reçoit que SES prêts, l'admin les reçoit tous. On ne va chercher
 * le nom de l'emprunteur que pour l'admin.
 */
export async function getHistoriquePrets(supabase: Client, equipementId: string, estAdmin: boolean) {
  const colonnes = "id, statut, date_sortie, date_retour_prevue, date_retour_reelle";
  if (estAdmin) {
    const { data, error } = await supabase
      .from("prets")
      .select(`${colonnes}, emprunteur:profiles!prets_emprunteur_id_fkey(prenom, nom)`)
      .eq("equipement_id", equipementId)
      .order("date_sortie", { ascending: false });
    if (error) throw new Error("Impossible de charger l'historique.");
    return data.map((p) => ({ ...p, emprunteur: p.emprunteur }));
  }
  const { data, error } = await supabase
    .from("prets")
    .select(colonnes)
    .eq("equipement_id", equipementId)
    .order("date_sortie", { ascending: false });
  if (error) throw new Error("Impossible de charger vos prêts.");
  return data.map((p) => ({ ...p, emprunteur: null }));
}

export async function getNotes(supabase: Client, equipementId: string) {
  const { data, error } = await supabase
    .from("notes")
    .select("id, contenu, created_at, auteur_id, auteur:profiles!notes_auteur_id_fkey(prenom, nom)")
    .eq("equipement_id", equipementId)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Impossible de charger les notes.");
  return data;
}

/** Équipements empruntables tout de suite : ni en réparation, ni prêtés (voir get_disponibilites). */
export async function getNombreDisponibles(supabase: Client) {
  const [{ data, error }, dispos] = await Promise.all([
    supabase.from("equipements").select("id, etat"),
    getDisponibilites(supabase),
  ]);
  if (error) throw new Error("Impossible de compter le matériel disponible.");
  return data.filter((e) => e.etat !== "en_reparation" && !dispos.get(e.id)?.prete).length;
}
