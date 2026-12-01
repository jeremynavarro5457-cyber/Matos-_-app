"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { aujourdhui } from "@/lib/format";
import { peutDemanderUnPret, peutGererLesPrets } from "@/lib/permissions";
import { ACTIONS_PRET, actionPretSchema } from "@/lib/prets";
import { rendrePret } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { demandePretSchema, erreurDates, type DemandePretValues } from "@/lib/validation/pret";

export type ResultatAction = { error: string };

/**
 * Demande de prêt. Le rôle est lu en base, l'emprunteur est TOUJOURS l'utilisateur connecté
 * (jamais une valeur du formulaire) et le statut est toujours « demande ».
 * La base vérifie aussi : RLS, dates cohérentes, pas de chevauchement, pas de réparation.
 */
export async function demanderPret(values: DemandePretValues): Promise<ResultatAction> {
  const parsed = demandePretSchema.safeParse(values);
  if (!parsed.success) return { error: "Vérifiez les dates saisies." };
  const { equipementId, dateSortie, dateRetourPrevue } = parsed.data;

  const message = erreurDates(dateSortie, dateRetourPrevue, aujourdhui());
  if (message) return { error: message };

  const user = await getCurrentUser();
  if (!peutDemanderUnPret(user.role)) {
    return { error: "Le responsable gère les prêts, il n'en demande pas." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("prets").insert({
    equipement_id: equipementId,
    emprunteur_id: user.id,
    date_sortie: dateSortie,
    date_retour_prevue: dateRetourPrevue,
    statut: "demande",
  });

  if (error) {
    if (error.code === "P0001") return { error: error.message };
    if (error.code === "42501") {
      return { error: "Cet équipement ne peut pas être demandé (en réparation ou introuvable)." };
    }
    if (error.code === "23503") return { error: "Cet équipement n'existe plus." };
    return { error: "Impossible d'envoyer la demande pour le moment. Réessayez dans un instant." };
  }

  revalidatePath("/prets");
  revalidatePath("/");
  redirect("/prets");
}

/**
 * Annuler sa demande (tant qu'elle est au statut « demande »).
 * Même sans cette vérification, la RLS refuse de supprimer le prêt d'un autre ou un prêt déjà accepté.
 */
export async function annulerDemande(pretId: string): Promise<ResultatAction | { ok: true }> {
  const id = z.guid().safeParse(pretId);
  if (!id.success) return { error: "Cette demande est introuvable." };

  const user = await getCurrentUser();
  if (!peutDemanderUnPret(user.role)) {
    return { error: "Le responsable n'a pas de demande à annuler." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("prets")
    .delete()
    .eq("id", id.data)
    .eq("emprunteur_id", user.id)
    .eq("statut", "demande")
    .select("id");

  if (error) return { error: "Impossible d'annuler la demande pour le moment. Réessayez dans un instant." };
  if (data.length === 0) {
    revalidatePath("/prets");
    return { error: "Cette demande ne peut plus être annulée : le responsable l'a déjà traitée." };
  }

  revalidatePath("/prets");
  revalidatePath("/");
  return { ok: true };
}

/**
 * Valider, refuser, marquer sorti ou rendu (responsable seulement).
 * L'UPDATE est conditionné au statut de départ : si un autre onglet ou un autre responsable a déjà
 * traité le prêt, rien n'est modifié. La base refuse aussi tout passage non autorisé (déclencheur).
 */
export async function changerStatutPret(
  pretId: string,
  action: string,
): Promise<ResultatAction | { ok: true; message: string }> {
  const id = z.guid().safeParse(pretId);
  const act = actionPretSchema.safeParse(action);
  if (!id.success || !act.success) return { error: "Action impossible : prêt introuvable." };

  const user = await getCurrentUser();
  if (!peutGererLesPrets(user.role)) return { error: "Action réservée au responsable." };

  const { de, vers, fait } = ACTIONS_PRET[act.data];
  const supabase = await createClient();

  // « Rendu » passe par la fonction rendre_pret : une seule instruction, date du serveur, rôle revérifié en base.
  if (act.data === "rendre") {
    const rendu = await rendrePret(supabase, id.data);
    if (!rendu.ok) {
      if (rendu.code === "P0001") {
        revalidatePath("/admin/prets");
        return { error: "Ce prêt n'est plus « sorti » : il a déjà changé de statut. La liste a été rafraîchie." };
      }
      return { error: "Impossible de marquer le prêt comme rendu pour le moment. Réessayez dans un instant." };
    }
    revalidatePath("/admin/prets");
    revalidatePath("/");
    revalidatePath("/equipements");
    return { ok: true, message: fait };
  }

  // Valider une demande refuse automatiquement (déclencheur en base) les autres demandes qui
  // chevauchent la même période : on les compte avant pour pouvoir l'annoncer au responsable.
  let autresDemandes = 0;
  if (act.data === "valider") {
    const { data: pret } = await supabase
      .from("prets")
      .select("equipement_id, date_sortie, date_retour_prevue")
      .eq("id", id.data)
      .maybeSingle();
    if (pret) {
      const { count } = await supabase
        .from("prets")
        .select("id", { count: "exact", head: true })
        .eq("equipement_id", pret.equipement_id)
        .eq("statut", "demande")
        .neq("id", id.data)
        .lte("date_sortie", pret.date_retour_prevue)
        .gte("date_retour_prevue", pret.date_sortie);
      autresDemandes = count ?? 0;
    }
  }

  const { data, error } = await supabase
    .from("prets")
    .update({ statut: vers })
    .eq("id", id.data)
    .eq("statut", de)
    .select("id");

  if (error) {
    // 23P01 : contrainte d'exclusion (période déjà prise par un autre prêt accepté ou sorti).
    if (error.code === "23P01") {
      return { error: "Impossible de valider : l'équipement est déjà prêté sur cette période." };
    }
    if (error.code === "P0001") return { error: error.message };
    return { error: "Impossible de modifier le prêt pour le moment. Réessayez dans un instant." };
  }
  if (data.length === 0) {
    revalidatePath("/admin/prets");
    return { error: "Ce prêt a déjà changé de statut. La liste a été rafraîchie." };
  }

  revalidatePath("/admin/prets");
  revalidatePath("/");
  revalidatePath("/equipements", "layout");
  revalidatePath("/prets");
  const suite =
    autresDemandes > 0
      ? ` ${autresDemandes === 1 ? "1 autre demande" : `${autresDemandes} autres demandes`} sur la même période ${autresDemandes === 1 ? "a été refusée" : "ont été refusées"} automatiquement.`
      : "";
  return { ok: true, message: fait + suite };
}
