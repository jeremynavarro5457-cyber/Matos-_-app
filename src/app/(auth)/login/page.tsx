import type { Metadata } from "next";
import Link from "next/link";
import { ConnexionForm } from "@/components/auth/connexion-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-1 text-[1.7rem] font-semibold">Connexion</h1>
      <p className="mb-6 text-ink-muted">Connectez-vous pour emprunter ou gérer du matériel.</p>
      <ConnexionForm />
      <p className="mt-6 text-center text-sm text-ink-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-extrabold text-status-accepte underline underline-offset-4">
          Créer un compte
        </Link>
      </p>
    </>
  );
}
