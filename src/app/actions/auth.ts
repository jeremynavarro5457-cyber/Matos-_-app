"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  connexionSchema,
  inscriptionSchema,
  type ConnexionValues,
  type InscriptionValues,
} from "@/lib/validation/auth";

export type ActionResult = { error: string } | { info: string };

/** Connexion. La validation zod est refaite ici : celle du navigateur n'est qu'un confort. */
export async function connexion(values: ConnexionValues): Promise<ActionResult> {
  const parsed = connexionSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Vérifiez votre e-mail et votre mot de passe." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Message volontairement identique que l'e-mail existe ou non.
    return { error: "E-mail ou mot de passe incorrect. Vérifiez-les et réessayez." };
  }
  redirect("/");
}

/**
 * Inscription. On n'envoie que prénom et nom : le rôle n'est jamais fourni ici,
 * le déclencheur handle_new_user donne toujours le rôle « user ».
 */
export async function inscription(values: InscriptionValues): Promise<ActionResult> {
  const parsed = inscriptionSchema.safeParse(values);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };
  }
  const { prenom, nom, email, password } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { prenom, nom } },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return { error: "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt." };
    }
    if (error.code === "email_address_invalid") {
      return { error: "Cette adresse e-mail n'est pas acceptée. Utilisez une adresse réelle, par exemple prenom@ecole.fr." };
    }
    if (error.code === "over_email_send_rate_limit") {
      return { error: "Trop d'e-mails ont été envoyés récemment. Patientez une heure puis réessayez." };
    }
    if (error.code === "weak_password") {
      return { error: "Ce mot de passe est trop faible. Choisissez-en un plus long ou plus original." };
    }
    return { error: "Impossible de créer le compte pour le moment. Réessayez dans un instant." };
  }

  // E-mail déjà pris avec confirmation active : Supabase répond sans erreur mais sans identité.
  if (data.user && data.user.identities?.length === 0) {
    return { error: "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt." };
  }

  // Confirmation d'e-mail activée : pas de session tout de suite.
  if (!data.session) {
    return { info: "Compte créé. Ouvrez l'e-mail de confirmation que nous venons d'envoyer, puis connectez-vous." };
  }
  redirect("/");
}

export async function deconnexion() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
