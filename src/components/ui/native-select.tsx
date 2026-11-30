import { cn } from "@/lib/utils";

/** Liste déroulante native (accessible et sans JavaScript), au style des champs MATOS. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 min-w-0 rounded-full border-2 border-line-strong bg-surface px-4 text-[0.94rem] text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}
