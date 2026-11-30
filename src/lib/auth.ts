import "server-only";
import { redirect } from "next/navigation";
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
export async function getCurrentUser(): Promise<Utilisateur> {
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
}
