"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Resultat = { error: string } | { ok: true };

const TAILLE_MAX = 2 * 1024 * 1024;

/**
 * Envoi (et retrait) d'une image. Les contrôles ici (taille, type annoncé) ne sont qu'un confort :
 * le serveur relit la taille et la signature réelle du fichier avant de l'accepter.
 */
export function TeleverserImage({
  libelle,
  envoyer,
  retirer,
  aUneImage,
}: {
  libelle: string;
  envoyer: (formData: FormData) => Promise<Resultat>;
  retirer: () => Promise<Resultat>;
  aUneImage: boolean;
}) {
  const champ = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  function choisir(fichier: File | undefined) {
    if (!fichier) return;
    setErreur(null);
    if (fichier.size > TAILLE_MAX) {
      setErreur("Cette image dépasse 2 Mo. Choisissez-en une plus légère.");
      if (champ.current) champ.current.value = "";
      return;
    }
    const donnees = new FormData();
    donnees.set("image", fichier);
    demarrer(async () => {
      const resultat = await envoyer(donnees);
      if ("error" in resultat) setErreur(resultat.error);
      else toast.success("Image enregistrée.");
      if (champ.current) champ.current.value = "";
    });
  }

  function retirerImage() {
    setErreur(null);
    demarrer(async () => {
      const resultat = await retirer();
      if ("error" in resultat) setErreur(resultat.error);
      else toast.success("Image retirée.");
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <Label htmlFor="champ-image" className="text-sm font-bold">
        {libelle}
      </Label>
      <input
        ref={champ}
        id="champ-image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={enCours}
        onChange={(e) => choisir(e.target.files?.[0])}
        className="text-sm file:mr-3 file:cursor-pointer file:rounded-full file:border-2 file:border-blue file:bg-transparent file:px-4 file:py-2 file:font-extrabold file:text-foreground"
      />
      <p className="text-sm text-ink-muted">JPEG, PNG ou WebP, 2 Mo au maximum.</p>
      {enCours && <p role="status" className="text-sm font-bold">Envoi en cours…</p>}
      {aUneImage && (
        <Button type="button" variant="destructive" size="sm" className="w-max" onClick={retirerImage} disabled={enCours}>
          Retirer l&apos;image
        </Button>
      )}
    </div>
  );
}
