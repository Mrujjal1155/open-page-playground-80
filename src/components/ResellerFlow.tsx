import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { BrandLogo } from "@/components/BrandLogo";
import { Handshake, LayoutGrid, Store, Zap, TrendingUp, Pause, Play, Check } from "lucide-react";

const STEPS = [
  { icon: Handshake, title: "Connect with Resellio", text: "Join as a reseller." },
  { icon: LayoutGrid, title: "Get our catalogue", text: "Access products on the website and Telegram bot." },
  { icon: Store, title: "Sell to your customers", text: "Through your website or Telegram bot." },
  { icon: Zap, title: "Automatic delivery", text: "Orders are delivered automatically — no manual work." },
  { icon: TrendingUp, title: "Earn a profit", text: "Keep the profit on every sale." },
];
const STEP_MS = 2800;

/** Hero right-side panel: animated step-by-step reseller flow. */
export function ResellerFlow() {
  const t = useT();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), STEP_MS);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-md lg:col-span-5 lg:max-w-none">
      <style>{`
@keyframes rf-in{0%{opacity:0;transform:translateX(-10px) scale(.97)}100%{opacity:1;transform:none}}
@keyframes rf-ring{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.9);opacity:0}}
@keyframes rf-fill{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes rf-dot{0%{top:0;opacity:0}15%{opacity:1}85%{opacity:1}100%{top:100%;opacity:0}}
@keyframes rf-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes rf-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes rf-shine{0%{transform:translateX(-120%)}100%{transform:translateX(220%)}}
.rf-in{animation:rf-in .55s cubic-bezier(.16,1,.3,1) both}
.rf-ring{animation:rf-ring 1.6s ease-out infinite}
.rf-fill{transform-origin:top;animation:rf-fill .7s cubic-bezier(.16,1,.3,1) both}
.rf-dot{animation:rf-dot 1.4s ease-in-out infinite}
.rf-bar{transform-origin:left;animation:rf-bar ${STEP_MS}ms linear both}
.rf-float{animation:rf-float 3s ease-in-out infinite}
.rf-shine{animation:rf-shine 2.4s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.rf-in,.rf-ring,.rf-fill,.rf-dot,.rf-bar,.rf-float,.rf-shine{animation:none}}
      `}</style>
      <span aria-hidden className="pointer-events-none absolute -bottom-3 -right-3 left-3 top-3 rounded-xl border hairline" />
      <div className="relative overflow-hidden rounded-xl border hairline bg-card shadow-[0_30px_60px_-30px_color-mix(in_oklab,var(--primary)_45%,transparent)]">
        <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b hairline px-5 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="rf-float grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-primary/30 bg-primary/10 p-1">
              <BrandLogo name="RESELLIO" className="h-full w-full object-contain" textClassName="text-sm font-black text-primary" />
            </span>
            <div className="min-w-0">
              <div className="relative overflow-hidden truncate text-lg font-extrabold tracking-[0.18em] text-primary">
                RESELLIO
                <span aria-hidden className="rf-shine absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-background/70 to-transparent" />
              </div>
              <div className="eyebrow truncate">{t("Resell with us")}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border hairline px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? t("Pause") : t("Play")}
          </button>
          <span className="absolute inset-x-0 bottom-0 h-0.5 bg-border/40">
            {playing && <span key={step} className="rf-bar block h-full bg-primary" />}
          </span>
        </div>

        <ol className="p-5 sm:p-6">
          {STEPS.map((s, i) => {
            const done = i < step;
            const on = i === step;
            const Icon = s.icon;
            const last = i === STEPS.length - 1;
            return (
              <li key={s.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => { setStep(i); setPlaying(false); }}
                    aria-label={`${t("Step")} ${i + 1}: ${t(s.title)}`}
                    className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition-all duration-500 ${
                      on ? "scale-110 border-primary bg-primary text-primary-foreground"
                        : done ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    {on && <span aria-hidden className="rf-ring absolute inset-0 rounded-full bg-primary" />}
                    <span className="relative">
                      {on ? <Icon className="h-4 w-4" strokeWidth={2} /> : done ? <Check className="h-4 w-4" strokeWidth={2.5} /> : <span className="text-sm font-bold">{i + 1}</span>}
                    </span>
                  </button>
                  {!last && (
                    <span aria-hidden className="relative my-1 w-0.5 flex-1 min-h-6 rounded-full bg-border">
                      {done && <span className="rf-fill absolute inset-0 rounded-full bg-primary" />}
                      {on && playing && <span className="rf-dot absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />}
                    </span>
                  )}
                </div>
                <div
                  key={on ? `on-${step}` : s.title}
                  className={`mb-3 min-w-0 rounded-lg border px-3 py-2 transition-colors duration-500 ${
                    on ? "rf-in border-primary/40 bg-primary/5 shadow-[0_8px_24px_-12px_color-mix(in_oklab,var(--primary)_50%,transparent)]" : "border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold tabular-nums ${on || done ? "text-primary" : "text-muted-foreground"}`}>0{i + 1}</span>
                    <span className={`text-sm font-bold ${on || done ? "text-foreground" : "text-muted-foreground"}`}>{t(s.title)}</span>
                  </div>
                  <div className="text-xs leading-snug text-muted-foreground">{t(s.text)}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
