import { Snowflake } from "lucide-react";

/** Decorative only: never intercepts controls or reads account data. */
export function AdminWinterAtmosphere() {
  return (
    <div className="admin-winter-snow" aria-hidden="true">
      {Array.from({ length: 18 }, (_, index) => (
        <span key={index} className="admin-winter-flake">
          <Snowflake strokeWidth={1.25} />
        </span>
      ))}
    </div>
  );
}