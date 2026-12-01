/** Message d'erreur (corail) ou d'information (vert), annoncé aux lecteurs d'écran. */
export function MessageFormulaire({
  type,
  children,
}: {
  type: "erreur" | "info";
  children: React.ReactNode;
}) {
  const couleur =
    type === "erreur"
      ? "text-status-refuse"
      : "text-green";
  return (
    <p
      role={type === "erreur" ? "alert" : "status"}
      className={`rounded-3xl bg-surface px-4 py-3 text-sm font-bold ${couleur}`}
    >
      {children}
    </p>
  );
}
