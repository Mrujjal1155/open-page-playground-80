import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { Handshake, LayoutGrid, Store, Zap, TrendingUp, Pause, Play } from "lucide-react";

const STEPS = [
  { icon: Handshake, title: "Connect with Resellio", text: "Join as a reseller." },
  { icon: LayoutGrid, title: "Get our catalogue", text: "Access products on the website and Telegram bot." },
  { icon: Store, title: "Sell to your customers", text: "Through your website or Telegram bot." },
  { icon: Zap, title: "Automatic delivery", text: "Orders are delivered automatically — no manual work." },
  { icon: TrendingUp, title: "Earn a profit", text: "Keep the profit on every sale." },
];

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
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2400);
    return () => clearInterval(id);
  }, [playing]);

  const progress = (step / (STEPS.length - 1)) * 100;

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-md lg:col-span-5 lg:max-w-none">
      <span aria-hidden className="pointer-events-none absolute -bottom-3 -right-3 left-3 top-3 rounded-xl border hairline" />
      <div className="relative overflow-hidden rounded-xl border hairline bg-card shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b hairline px-5 py-3">
          <div className="min-w-0">
            <div className="truncate text-lg font-extrabold tracking-[0.18em] text-primary">
              RESELLIO
            </div>
            <div className="eyebrow truncate">{t("Resell with us")}</div>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border hairline px-2.5 py-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? t("Pause") : t("Play")}
          </button>
        </div>

        <ol className="relative p-5 sm:p-6">
          <span aria-hidden className="absolute bottom-10 left-[2.6rem] top-10 w-0.5 rounded-full bg-border sm:left-[2.85rem]">
            <span className="absolute inset-x-0 top-0 rounded-full bg-primary transition-all duration-700" style={{ height: `${progress}%` }} />
          </span>
          {STEPS.map((s, i) => {
            const done = i < step;
            const on = i === step;
            const Icon = s.icon;
            return (
              <li key={s.title} className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 py-2">
                <button
                  type="button"
                  onClick={() => { setStep(i); setPlaying(false); }}
                  aria-label={`${t("Step")} ${i + 1}: ${t(s.title)}`}
                  className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition-all duration-500 ${
                    on ? "scale-110 border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
                      : done ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {on ? <Icon className="h-4 w-4" strokeWidth={2} /> : <span className="text-sm font-bold">{i + 1}</span>}
                </button>
                <div className={`min-w-0 rounded-lg border px-3 py-2 transition-all duration-500 ${
                  on ? "translate-x-1 border-primary/40 bg-primary/5" : "border-transparent"
                }`}>
                  <div className={`text-sm font-bold ${on || done ? "text-foreground" : "text-muted-foreground"}`}>{t(s.title)}</div>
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
