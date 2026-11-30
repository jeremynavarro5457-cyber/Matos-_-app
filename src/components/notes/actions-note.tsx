"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { modifierNote, supprimerNote } from "@/app/actions/notes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NOTE_MAX } from "@/lib/validation/note";

/** Modifier ou supprimer SA note (suppression en deux temps). Les autres notes n'ont pas ces boutons. */
export function ActionsNote({ noteId, contenu }: { noteId: string; contenu: string }) {
  const [mode, setMode] = useState<"lecture" | "edition" | "suppression">("lecture");
  const [texte, setTexte] = useState(contenu);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  function enregistrer() {
    setErreur(null);
    demarrer(async () => {
      const resultat = await modifierNote(noteId, texte);
      if ("error" in resultat) {
        setErreur(resultat.error);
        return;
      }
      toast.success("Note modifiée.");
      setMode("lecture");
    });
  }

  function supprimer() {
    demarrer(async () => {
      const resultat = await supprimerNote(noteId);
      if ("error" in resultat) {
        toast.error(resultat.error);
        setMode("lecture");
        return;
      }
      toast.success("Note supprimée.");
    });
  }

  if (mode === "edition") {
    return (
      <div className="mt-2 flex flex-col gap-2">
        <Label htmlFor={`note-${noteId}`} className="sr-only">
          Modifier la note
        </Label>
        <Textarea
          id={`note-${noteId}`}
          rows={3}
          maxLength={NOTE_MAX}
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `note-${noteId}-erreur` : undefined}
        />
        {erreur && (
          <p id={`note-${noteId}-erreur`} role="alert" className="px-2 text-sm font-semibold text-status-refuse">
            {erreur}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="button" size="sm" onClick={enregistrer} disabled={enCours}>
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={enCours}
            onClick={() => {
              setTexte(contenu);
              setErreur(null);
              setMode("lecture");
            }}
          >
            Annuler
          </Button>
        </div>
      </div>
    );
  }

  if (mode === "suppression") {
    return (
      <div className="mt-2 flex items-center gap-2" role="group" aria-label="Confirmer la suppression de la note">
        <Button type="button" variant="destructive" size="sm" onClick={supprimer} disabled={enCours}>
          {enCours ? "Suppression…" : "Confirmer la suppression"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setMode("lecture")} disabled={enCours}>
          Garder
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-2 flex gap-2">
      <Button type="button" variant="ghost" size="sm" onClick={() => setMode("edition")}>
        Modifier
      </Button>
      <Button type="button" variant="destructive" size="sm" onClick={() => setMode("suppression")}>
        Supprimer
      </Button>
    </div>
  );
}
