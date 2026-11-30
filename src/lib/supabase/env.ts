// Seules l'URL du projet et la clé publique (publishable) existent côté code.
// Jamais de clé service_role ici.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Variables manquantes : NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (voir .env.example).",
  );
}

export const supabaseUrl: string = url;
export const supabasePublishableKey: string = publishableKey;
