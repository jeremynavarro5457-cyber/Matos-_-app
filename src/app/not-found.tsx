import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-[1.7rem] font-semibold">Page introuvable</h1>
      <p className="text-ink-muted">Cette page n&apos;existe pas ou a été supprimée.</p>
      <Link
        href="/"
        className="inline-flex h-10 items-center rounded-full border-2 border-blue px-5 text-sm font-extrabold hover:bg-blue-d"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
