import Link from "next/link";
import { Logo } from "@/components/logo";

// Page d'accueil provisoire : elle deviendra le tableau de bord (phase 8).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo className="text-6xl" />
      <p className="max-w-md text-ink-muted">
        Le prêt de matériel pour votre club, votre association ou votre équipe.
      </p>
      <Link
        href="/design"
        className="rounded-full border-2 border-blue px-5 py-2 font-extrabold hover:bg-blue-d"
      >
        Voir le design system
      </Link>
    </main>
  );
}
