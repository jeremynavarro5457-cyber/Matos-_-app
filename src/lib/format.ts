/** Dates affichées en français. Les dates de la base sont des jours (AAAA-MM-JJ), sans heure : on évite tout décalage de fuseau. */
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const jourLong = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const enDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const formaterJour = (iso: string) => jourCourt.format(enDate(iso));
export const formaterJourLong = (iso: string) => jourLong.format(enDate(iso));

/** Date du jour au format AAAA-MM-JJ (jour UTC). À appeler seulement à la requête, jamais au chargement du module. */
export const aujourdhui = () => new Date().toISOString().slice(0, 10);

/** « 1 équipement » / « 3 équipements » */
export const pluriel = (n: number, singulier: string, plur = `${singulier}s`) =>
  `${n} ${n > 1 ? plur : singulier}`;
