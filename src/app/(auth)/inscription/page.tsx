import type { Metadata } from "next";
import Link from "next/link";
import { InscriptionForm } from "@/components/auth/inscription-form";

export const metadata: Metadata = { title: "Créer un compte" };

export default function InscriptionPage() {
  return (
    <>
      <h1 className="mb-1 text-[1.7rem] font-semibold">Créer un compte</h1>
      <p className="mb-6 text-ink-muted">Quelques informations et vous pouvez emprunter du matériel.</p>
      <InscriptionForm />
      <p className="mt-6 text-center text-sm text-ink-muted">
        Vous avez déjà un compte ?{" "}
        <Link href="/login" className="font-extrabold text-status-accepte underline underline-offset-4">
          J&apos;ai déjà un compte
        </Link>
      </p>
    </>
  );
}
