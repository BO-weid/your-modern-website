/*
  Rose des vents WeiD — LA VRAIE marque (pas un fake).
  Le visuel est extrait du logo officiel WeiD (WeiD_logo_horizontal),
  charte Ascension : les rayons reprennent l'orange WeiD (#e77e23).
  Deux fichiers SVG dans /public/brand/ :
    - weid-compass-dark.svg  → étoile crème + rayons orange (sur fond navy)
    - weid-compass-light.svg → étoile navy + rayons orange (sur fond crème)
  variant "onDark"  : pour les fonds navy
  variant "onLight" : pour les sections crème
*/
export function CompassRose({
  className = "",
  variant = "onLight",
}: {
  className?: string;
  variant?: "onLight" | "onDark";
}) {
  const src =
    variant === "onDark"
      ? "/ascension/brand/weid-compass-dark.svg"
      : "/ascension/brand/weid-compass-light.svg";

  return (
    <img
      src={src}
      alt="Rose des vents WeiD"
      className={className}
      aria-hidden="true"
      draggable={false}
    />
  );
}
