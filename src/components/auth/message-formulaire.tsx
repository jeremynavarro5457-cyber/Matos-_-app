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
      ? "border-status-refuse text-status-refuse"
      : "border-green text-green";
  return (
    <p
      role={type === "erreur" ? "alert" : "status"}
      className={`rounded-3xl border-2 bg-surface px-4 py-3 text-sm font-bold ${couleur}`}
    >
      {children}
    </p>
  );
}
