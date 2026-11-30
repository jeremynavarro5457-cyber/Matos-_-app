"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ajouterNote } from "@/app/actions/notes";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contenuNoteSchema, NOTE_MAX, type ContenuNoteValues } from "@/lib/validation/note";

/** Écrire une note sur un équipement. La validation ici est un confort : l'action serveur la refait. */
export function FormulaireNote({ equipementId }: { equipementId: string }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContenuNoteValues>({ resolver: zodResolver(contenuNoteSchema), defaultValues: { contenu: "" } });

  function envoyer(values: ContenuNoteValues) {
    setErreur(null);
    demarrer(async () => {
      const resultat = await ajouterNote(equipementId, values.contenu);
      if ("error" in resultat) {
        setErreur(resultat.error);
        return;
      }
      reset();
      toast.success("Note ajoutée.");
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="mb-4 flex flex-col gap-3">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <Label htmlFor="note-contenu" className="text-sm font-bold">
        Ajouter une note
      </Label>
      <Textarea
        id="note-contenu"
        rows={3}
        maxLength={NOTE_MAX}
        placeholder="Par exemple : objectif à nettoyer avant de le rendre."
        aria-invalid={errors.contenu ? true : undefined}
        aria-describedby={errors.contenu ? "note-contenu-erreur" : undefined}
        {...register("contenu")}
      />
      {errors.contenu && (
        <p id="note-contenu-erreur" className="px-2 text-sm font-semibold text-status-refuse">
          {errors.contenu.message}
        </p>
      )}
      <Button type="submit" variant="outline" className="w-max" disabled={enCours}>
        {enCours ? "Envoi…" : "Publier la note"}
      </Button>
    </form>
  );
}
