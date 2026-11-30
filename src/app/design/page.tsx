import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { StatusPill, type StatusTone } from "@/components/status-pill";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Design system" };

const TUILES = [
  { classe: "tuile-bleue", nombre: 9, titre: "Équipements disponibles", texte: "Prêts à être empruntés dès aujourd'hui." },
  { classe: "tuile-violette", nombre: 3, titre: "Demandes à valider", texte: "Des membres attendent ta réponse." },
  { classe: "tuile-corail", nombre: 1, titre: "Prêt en retard", texte: "À relancer rapidement." },
];

const STATUTS: { tone: StatusTone; label: string }[] = [
  { tone: "demande", label: "Demande envoyée" },
  { tone: "accepte", label: "Accepté · dès le 28 nov." },
  { tone: "sorti", label: "Sorti · retour le 4 déc." },
  { tone: "rendu", label: "Rendu" },
  { tone: "refuse", label: "Refusé" },
  { tone: "retard", label: "En retard · 5 j" },
];

const ETATS: { tone: StatusTone; label: string }[] = [
  { tone: "dispo", label: "Disponible" },
  { tone: "neuf", label: "Neuf" },
  { tone: "bon", label: "Bon état" },
  { tone: "use", label: "Usé" },
  { tone: "reparation", label: "En réparation" },
];

const SURFACES = [
  ["app", "bg-app"],
  ["panel", "bg-panel"],
  ["surface", "bg-surface"],
  ["surface-2", "bg-surface-2"],
  ["blue", "bg-blue"],
  ["violet", "bg-violet"],
  ["coral", "bg-coral"],
  ["green", "bg-green"],
  ["orange", "bg-orange"],
] as const;

export default function DesignPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Logo className="text-5xl" />
        <p className="text-ink-muted">
          Page de contrôle du design system : couleurs, polices, tuiles, statuts et composants.
        </p>
      </header>

      <section className="flex flex-col gap-4" aria-labelledby="t-typo">
        <h2 id="t-typo" className="text-xl font-semibold">Typographie</h2>
        <div className="rounded-card bg-surface p-5">
          <p className="font-heading text-3xl font-semibold">Titre en Fredoka</p>
          <p className="mt-2">Texte courant en Nunito : « Demander un prêt pour demain, jusqu&apos;à après-demain. »</p>
          <p className="mt-1 text-sm text-ink-muted">Texte secondaire en gris-bleu, lisible sur toutes les surfaces.</p>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="t-tuiles">
        <h2 id="t-tuiles" className="text-xl font-semibold">Tuiles</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TUILES.map((t) => (
            <article
              key={t.titre}
              className={`${t.classe} relative flex min-h-48 flex-col justify-end overflow-hidden rounded-tile p-5 text-white shadow-tile`}
            >
              <div className="numero-relief absolute left-4 top-1 text-[4.6rem] md:text-[5.6rem]" aria-hidden="true">
                {t.nombre}
              </div>
              <h3 className="text-base font-extrabold">
                <span className="sr-only">{t.nombre} </span>
                {t.titre}
              </h3>
              <p className="max-w-[24ch] text-sm">{t.texte}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="t-statuts">
        <h2 id="t-statuts" className="text-xl font-semibold">Statuts de prêt</h2>
        <div className="flex flex-wrap gap-3 rounded-card bg-surface p-5">
          {STATUTS.map((s) => (
            <StatusPill key={s.tone} tone={s.tone}>{s.label}</StatusPill>
          ))}
        </div>
        <h2 className="text-xl font-semibold">Disponibilité et état du matériel</h2>
        <div className="flex flex-wrap gap-3 rounded-card bg-surface p-5">
          {ETATS.map((s) => (
            <StatusPill key={s.tone} tone={s.tone}>{s.label}</StatusPill>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="t-compo">
        <h2 id="t-compo" className="text-xl font-semibold">Composants shadcn restylés par les tokens</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-card">
            <CardHeader><CardTitle>Boutons</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button>Demander</Button>
              <Button variant="outline">Voir</Button>
              <Button variant="secondary">Annuler</Button>
              <Button variant="ghost">Plus tard</Button>
              <Button variant="destructive">Refuser</Button>
              <Button disabled>Indisponible</Button>
            </CardContent>
          </Card>
          <Card className="rounded-card">
            <CardHeader><CardTitle>Champ de saisie</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Label htmlFor="demo-mail">E-mail</Label>
              <Input id="demo-mail" type="email" placeholder="prenom@exemple.fr" />
              <Label htmlFor="demo-err">Date de retour</Label>
              <Input id="demo-err" aria-invalid="true" defaultValue="2026-11-01" />
              <p className="text-sm text-status-refuse">Le retour doit être après la sortie.</p>
            </CardContent>
          </Card>
          <Card className="rounded-card">
            <CardHeader><CardTitle>Avatars et badges</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Avatar><AvatarFallback className="bg-blue text-ink-on-accent font-heading">JR</AvatarFallback></Avatar>
              <Avatar><AvatarFallback className="bg-green text-ink-on-accent font-heading">AB</AvatarFallback></Avatar>
              <Avatar><AvatarFallback className="bg-orange text-ink-on-accent font-heading">LM</AvatarFallback></Avatar>
              <Badge>Responsable</Badge>
              <Badge variant="secondary">Membre</Badge>
            </CardContent>
          </Card>
          <Card className="rounded-card">
            <CardHeader><CardTitle>Chargement</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="t-couleurs">
        <h2 id="t-couleurs" className="text-xl font-semibold">Palette</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-9">
          {SURFACES.map(([nom, classe]) => (
            <div key={nom} className="flex flex-col gap-1 text-xs text-ink-muted">
              <div className={`${classe} h-14 rounded-xl border border-line`} />
              {nom}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
