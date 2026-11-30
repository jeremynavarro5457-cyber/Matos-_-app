import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type Utilisateur = Pick<
  Tables<"profiles">,
  "id" | "prenom" | "nom" | "email" | "avatar_url"
> & { role: "user" | "admin" };

/**
 * Utilisateur connecté, avec son rôle lu EN BASE (profiles.role).
 * Le rôle ne vient jamais des métadonnées du jeton ni d'un formulaire.
 */
export const getCurrentUser = cache(async (): Promise<Utilisateur> => {
  // La session dépend de l'heure (expiration du jeton) : on demande à Next de ne pas pré-calculer cette partie.
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims.sub;
  if (!userId) redirect("/login");

  const { data: profil } = await supabase
    .from("profiles")
    .select("id, prenom, nom, email, avatar_url, role")
    .eq("id", userId)
    .single();
  if (!profil) redirect("/login");

  return { ...profil, role: profil.role === "admin" ? "admin" : "user" };
});
