/**
 * Droits d'AFFICHAGE, centralisés ici (menus, boutons).
 * Attention : cacher un bouton ne protège rien. Chaque règle existe aussi
 * en policy dans la base (RLS), qui reste la vraie protection.
 */
export type Role = "user" | "admin";

/** Seul un membre demande un prêt. Le responsable gère, il ne demande jamais. */
export const peutDemanderUnPret = (role: Role) => role === "user";

/** Valider, refuser, marquer sorti ou rendu. */
export const peutGererLesPrets = (role: Role) => role === "admin";

/** Créer, modifier, supprimer matériel et catégories. */
export const peutGererLeMateriel = (role: Role) => role === "admin";

export const libelleRole = (role: Role) => (role === "admin" ? "Responsable" : "Membre");

export type LienNavigation = {
  href: string;
  libelle: string;
  icone: "accueil" | "catalogue" | "categories" | "prets" | "gestion" | "profil";
};

/** Menu de la barre latérale, selon le rôle (voir docs/ecrans.md, section 3). */
export function liensNavigation(role: Role): LienNavigation[] {
  return [
    { href: "/", libelle: "Tableau de bord", icone: "accueil" },
    { href: "/equipements", libelle: "Catalogue", icone: "catalogue" },
    { href: "/categories", libelle: "Catégories", icone: "categories" },
    peutDemanderUnPret(role)
      ? { href: "/prets", libelle: "Mes prêts", icone: "prets" }
      : { href: "/admin/prets", libelle: "Gestion des prêts", icone: "gestion" },
    { href: "/profil", libelle: "Profil", icone: "profil" },
  ];
}
