import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** Pages ouvertes aux visiteurs. Tout le reste demande une connexion. */
const PAGES_PUBLIQUES = ["/login", "/inscription"];

/**
 * Rafraîchit la session Supabase puis applique la règle de base :
 * un visiteur va sur /login, un utilisateur connecté quitte /login et /inscription.
 * Ce n'est qu'un premier filtre : les vrais droits sont dans la base (RLS).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getClaims vérifie la signature du jeton (contrairement à getSession).
  const { data } = await supabase.auth.getClaims();
  const connecte = Boolean(data?.claims);
  const { pathname } = request.nextUrl;
  const pagePublique = PAGES_PUBLIQUES.includes(pathname);

  if (!connecte && !pagePublique) {
    return redirigerAvecCookies(request, response, "/login");
  }
  if (connecte && pagePublique) {
    return redirigerAvecCookies(request, response, "/");
  }
  return response;
}

function redirigerAvecCookies(request: NextRequest, source: NextResponse, chemin: string) {
  const url = request.nextUrl.clone();
  url.pathname = chemin;
  url.search = "";
  const redirection = NextResponse.redirect(url);
  source.cookies.getAll().forEach((cookie) => redirection.cookies.set(cookie));
  return redirection;
}
