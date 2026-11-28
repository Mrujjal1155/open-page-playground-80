# Project memory

## Product intent & audience

- Web app with a home page driven by site/branding config (logo, menu, branding text).
- End-users likely Bengali-speaking (UI/communication in Bengali).

## Brand personality & voice

- Communication in Bengali; technical explanations kept plain and actionable.

## Visual design & UX direction

- Home page renders branding (logo + menu + branding text) from an initial "Start context" load.
- Must remain visible even when branding data fails — fall back to defaults rather than blanking the page.

## Decisions, constraints & rationale

- Framework: `vite-react`.
- Home page loader made fault-tolerant: failed Start context no longer throws "No Start context found" / white screen; branding degrades to defaults.
- Hosting: use Bolt preview as the "free live" view now; Cloudflare hosting explicitly deferred until later — do not push Cloudflare setup this turn.
- Build verified passing after the loader fix.

## Open questions & assumptions

- Exact source/shape of "Start context" (site config API, local store, CMS?) not yet confirmed — assumed to provide logo, menu, branding text.
- Timing/requirements for later Cloudflare hosting unspecified.
- Default branding fallback content not specified — currently placeholder defaults.