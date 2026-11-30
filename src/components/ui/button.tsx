import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * Boutons MATOS (docs/design-system.md, section 6) : pilules à contour épais.
 * Au survol le bouton se relève et montre une ombre pleine ; au clic il s'enfonce.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border-2 border-transparent text-sm font-extrabold whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:-translate-y-0.5 enabled:hover:shadow-press enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:pointer-events-none disabled:border-line disabled:bg-transparent disabled:text-ink-muted aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Action principale (envoyer, valider, créer)
        default: "border-primary bg-primary text-primary-foreground",
        // Action courante : contour bleu, fond transparent (le style signature)
        outline: "border-blue bg-transparent text-foreground hover:bg-blue-d",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        ghost: "text-foreground hover:bg-surface-2 hover:shadow-none",
        // Refuser, supprimer, annuler une demande
        destructive:
          "border-status-refuse bg-transparent text-status-refuse hover:bg-coral-d hover:text-white hover:shadow-[0_5px_0_#7e0f25]",
        link: "text-blue underline-offset-4 hover:underline hover:shadow-none",
      },
      size: {
        default:
          "h-10 gap-1.5 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-3 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-4 text-[0.85rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-7 text-base",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
