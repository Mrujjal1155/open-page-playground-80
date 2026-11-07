import { useEffect, useState } from "react";

/**
 * Renders the current site logo — always the image uploaded in admin
 * (Website content → Brand logo), with no persisted old-logo fallback.
 * Nothing is bundled in the code, so there is no old logo to fall back to.
 */
export function BrandLogo({
  src,
  name,
  className,
  textClassName,
}: {
  src?: string | null | undefined;
  name?: string | null | undefined;
  className?: string | undefined;
  textClassName?: string | undefined;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const label = (name ?? "").trim();
  const effective = (src || "").trim();

  if (!effective || failed) {
    return <span className={textClassName || "font-semibold"}>{label || "RESELLIO"}</span>;
  }

  return (
    <img
      src={effective}
      alt={label ? `${label} logo` : "RESELLIO logo"}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
