import { CompassRose } from "@/components/ascension/CompassRose";

/*
  Verrou (lockup) de marque "WeiD Ascension" — calqué sur le logo WeiD Talents :
  rose des vents à gauche, puis "WeiD" DOMINANT et "Ascension" dessous, en orange.
  → "beaucoup le WeiD, un peu l'Ascension".
  variant "onDark" = sur fond navy (WeiD crème), "onLight" = sur fond crème (WeiD navy).
  size : "sm" (footer) | "md" (navbar) | "lg" (hero éventuel).
*/
const SIZES = {
  sm: { mark: "h-8 w-8", weid: "text-lg", sub: "text-[0.6rem] tracking-[0.22em]" },
  md: { mark: "h-10 w-10", weid: "text-xl", sub: "text-[0.65rem] tracking-[0.22em]" },
  lg: { mark: "h-16 w-16", weid: "text-4xl", sub: "text-base tracking-[0.28em]" },
} as const;

export function Logo({
  variant = "onDark",
  size = "md",
  className = "",
}: {
  variant?: "onLight" | "onDark";
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  const weidColor = variant === "onDark" ? "text-cream" : "text-navy";

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <CompassRose className={s.mark} variant={variant} />
      <span className="flex flex-col leading-none">
        {/* Au survol d'un parent `.group` (ex. lien logo de la navbar), tout le
            lockup vire à l'orange (consigne Bénédicte). */}
        <span
          className={`font-display font-semibold ${s.weid} ${weidColor} transition-colors group-hover:text-orange-light`}
        >
          WeiD
        </span>
        <span
          className={`mt-1 font-display font-medium uppercase text-orange-light ${s.sub}`}
        >
          Ascension
        </span>
      </span>
    </span>
  );
}
