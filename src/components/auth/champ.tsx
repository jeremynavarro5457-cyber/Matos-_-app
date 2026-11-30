import type { ComponentProps } from "react";
import type { FieldError } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ChampProps = Omit<ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  erreur?: FieldError;
};

/** Libellé + champ + message d'erreur relié (lecteurs d'écran : aria-invalid et aria-describedby). */
export function Champ({ id, label, erreur, ...props }: ChampProps) {
  const erreurId = `${id}-erreur`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-sm font-bold">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={erreur ? erreurId : undefined}
        {...props}
      />
      {erreur && (
        <p id={erreurId} className="px-2 text-sm font-semibold text-status-refuse">
          {erreur.message}
        </p>
      )}
    </div>
  );
}
