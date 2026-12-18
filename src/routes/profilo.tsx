import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Apple, Check, Download, Moon, Settings2, Sun, Watch } from "lucide-react";
import { toast } from "sonner";
import { useLane } from "@/components/lane/LaneProvider";
import { PwaInstallCard } from "@/components/lane/PwaInstallCard";
import { Chip, LaneLine, PageHeader, SectionTitle } from "@/components/lane/signature";
import { fmtTime, parseTime } from "@/lib/lane/format";
import { ATHLETE_TYPES, GOALS, LEVELS } from "@/lib/lane/labels";
import { createSampleProfile } from "@/lib/lane/sample";
import type { AthleteProfile } from "@/lib/lane/types";

export const Route = createFileRoute("/profilo")({
  head: () => ({ meta: [
    { title: "Profilo e impostazioni – TIGER LANE" },
    { name: "description", content: "Gestisci dati atleta, ritmo CSS, unità, tema e future integrazioni del tuo swim coach." },
    { property: "og:title", content: "Il tuo profilo atleta – TIGER LANE" },
    { property: "og:description", content: "Il coach si adatta a te, dentro e fuori dall'acqua." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProfilePage,
});

const inputClass = "min-h-12 w-full rounded-[12px] border border-tile bg-background px-3 text-sm text-foreground";

function ProfilePage() {
  const { state, hydrated, updateProfile, updateSettings } = useLane();
  const [profile, setProfile] = useState<AthleteProfile>(() => state.profile ?? createSampleProfile());
  const [css, setCss] = useState(fmtTime(profile.cssPer100));
  useEffect(() => {
    if (hydrated && state.profile) { setProfile(state.profile); setCss(fmtTime(state.profile.cssPer100)); }
  }, [hydrated, state.profile]);

  const save = () => {
    const parsed = parseTime(css);
    if (parsed === null || parsed <= 0 || !profile.name.trim()) { toast.error("Controlla nome e ritmo CSS"); return; }
    const changed = parsed !== profile.cssPer100;
    updateProfile({ ...profile, cssPer100: Math.round(parsed), cssHistory: changed ? [...profile.cssHistory, { date: new Date().toISOString().slice(0, 10), value: Math.round(parsed) }] : profile.cssHistory });
    toast.success("Profilo aggiornato");
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Il coach parte da te" title="Profilo e impostazioni" description="Mantieni aggiornati ritmo e preferenze: ogni nuova scheda partirà da qui." />
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave"><SectionTitle>Dati atleta</SectionTitle><div className="space-y-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nome<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} className={`${inputClass} mt-2 normal-case tracking-normal`} /></label>
          <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Livello<select value={profile.level} onChange={(event) => setProfile({ ...profile, level: event.target.value as AthleteProfile["level"] })} className={`${inputClass} mt-2`}>{LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}</select></label><label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tipo<select value={profile.type} onChange={(event) => setProfile({ ...profile, type: event.target.value as AthleteProfile["type"] })} className={`${inputClass} mt-2`}>{ATHLETE_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></label></div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Obiettivo principale<select value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value as AthleteProfile["goal"] })} className={`${inputClass} mt-2`}>{GOALS.map((goal) => <option key={goal.value} value={goal.value}>{goal.label}</option>)}</select></label>
          <div><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Vasca abituale</span><div className="mt-2 grid grid-cols-3 gap-2">{([25, 50, "ow"] as const).map((pool) => <Chip key={pool} selected={profile.pool === pool} onClick={() => setProfile({ ...profile, pool })} className="px-2 font-mono">{pool === "ow" ? "Acque libere" : `${pool} m`}</Chip>)}</div></div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Ritmo CSS · sec/100 m<div className="relative mt-2"><input value={css} onChange={(event) => setCss(event.target.value)} inputMode="numeric" aria-describedby="css-help" className={`${inputClass} font-mono text-xl`} /><Activity className="absolute right-4 top-3.5 h-5 w-5 text-pool" /></div></label><p id="css-help" className="-mt-2 text-xs text-muted-foreground">Formato m:ss. Serve a calcolare ritmi e ripartenze delle zone.</p>
          <button type="button" onClick={save} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-[14px] bg-pool font-display text-xl font-bold text-abyss"><Check className="h-5 w-5" />Salva profilo</button>
          <Link to="/onboarding" className="flex min-h-12 items-center justify-center rounded-[14px] border border-tile text-sm text-muted-foreground hover:border-pool hover:text-pool">Ripeti la configurazione guidata</Link>
        </div></section>

        <div className="space-y-6">
          <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave" style={{ animationDelay: "70ms" }}><SectionTitle>Esperienza</SectionTitle><div><p className="text-sm font-semibold">Tema</p><div className="mt-3 grid grid-cols-2 gap-2"><Chip selected={state.settings.theme === "dark"} onClick={() => updateSettings({ ...state.settings, theme: "dark" })}><Moon className="h-4 w-4" />Notte</Chip><Chip selected={state.settings.theme === "light"} onClick={() => updateSettings({ ...state.settings, theme: "light" })}><Sun className="h-4 w-4" />Giorno</Chip></div></div><LaneLine className="my-6" /><div><p className="text-sm font-semibold">Unità di misura</p><div className="mt-3 grid grid-cols-2 gap-2"><Chip selected={state.settings.units === "m"} onClick={() => updateSettings({ ...state.settings, units: "m" })} className="font-mono">Metri</Chip><Chip selected={state.settings.units === "yd"} onClick={() => updateSettings({ ...state.settings, units: "yd" })} className="font-mono">Yarde</Chip></div></div></section>
          <PwaInstallCard />
          <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6"><div className="flex items-center gap-3"><Settings2 className="h-5 w-5 text-pool" /><h2 className="font-display text-2xl font-semibold">Dati locali</h2></div><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Profilo, schede e sessioni restano su questo dispositivo. Nessun account richiesto.</p></section>
        </div>
      </div>

      <section className="mt-8"><SectionTitle>Integrazioni</SectionTitle><div className="grid gap-3 sm:grid-cols-2">{[
        { name: "Strava", desc: "Sincronizza automaticamente le nuotate", icon: Activity },
        { name: "Garmin", desc: "Importa tempi, vasche e SWOLF", icon: Watch },
        { name: "Apple Health", desc: "Collega gli allenamenti Apple Watch", icon: Apple },
        { name: "FIT / TCX / GPX", desc: "Importa una sessione da file", icon: Download },
      ].map(({ name, desc, icon: Icon }) => <article key={name} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[14px] border border-tile bg-deck/50 p-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-tile text-pool"><Icon className="h-6 w-6" /></span><div className="min-w-0 flex-1"><h3 className="font-display text-xl font-semibold">{name}</h3><p className="mt-1 text-xs text-muted-foreground">{desc}</p></div><button type="button" disabled className="col-start-2 justify-self-start shrink-0 rounded-full bg-tile px-3 py-1.5 text-[10px] font-semibold text-muted-foreground">Presto disponibile</button></article>)}</div></section>
    </div>
  );
}
