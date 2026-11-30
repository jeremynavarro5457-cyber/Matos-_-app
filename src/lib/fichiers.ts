/**
 * Contrôle des images envoyées (règle 8 du CLAUDE.md).
 * Storage ne vérifie que le type ANNONCÉ par le navigateur : on lit donc nous-mêmes
 * les premiers octets du fichier (signature PNG, JPEG ou WebP). SVG et tout le reste : refusés.
 */
export const TAILLE_MAX_IMAGE = 2 * 1024 * 1024; // 2 Mo, comme les buckets

export type ImageValide = { mime: "image/jpeg" | "image/png" | "image/webp"; extension: "jpg" | "png" | "webp" };

const ascii = (octets: Uint8Array, debut: number, fin: number) =>
  String.fromCharCode(...octets.subarray(debut, fin));

/** Type réel d'après les premiers octets, ou null si ce n'est pas une image autorisée. */
export function detecterImage(octets: Uint8Array): ImageValide | null {
  if (
    octets.length >= 8 &&
    octets[0] === 0x89 &&
    ascii(octets, 1, 4) === "PNG" &&
    octets[4] === 0x0d &&
    octets[5] === 0x0a &&
    octets[6] === 0x1a &&
    octets[7] === 0x0a
  ) {
    return { mime: "image/png", extension: "png" };
  }
  if (octets.length >= 3 && octets[0] === 0xff && octets[1] === 0xd8 && octets[2] === 0xff) {
    return { mime: "image/jpeg", extension: "jpg" };
  }
  if (octets.length >= 12 && ascii(octets, 0, 4) === "RIFF" && ascii(octets, 8, 12) === "WEBP") {
    return { mime: "image/webp", extension: "webp" };
  }
  return null;
}

export type LectureImage = { ok: true; octets: Uint8Array<ArrayBuffer>; image: ImageValide } | { ok: false; error: string };

/** Lit un fichier de formulaire et vérifie sa taille puis sa signature. Les messages disent quoi corriger. */
export async function lireImage(fichier: FormDataEntryValue | null): Promise<LectureImage> {
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { ok: false, error: "Choisissez une image à envoyer." };
  }
  if (fichier.size > TAILLE_MAX_IMAGE) {
    return { ok: false, error: "Cette image dépasse 2 Mo. Choisissez-en une plus légère." };
  }
  const octets = new Uint8Array(await fichier.arrayBuffer());
  const image = detecterImage(octets);
  if (!image) {
    return { ok: false, error: "Ce fichier n'est pas une image valide. Utilisez un JPEG, un PNG ou un WebP." };
  }
  return { ok: true, octets, image };
}
