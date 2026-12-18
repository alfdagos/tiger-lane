import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Award, TrendingDown } from "lucide-react";
import { useLane } from "@/components/lane/LaneProvider";
import { Chip, LaneLine, Metric, PageHeader, SectionTitle } from "@/components/lane/signature";
import { fmtTime } from "@/lib/lane/format";
import { strokeLabel, ZONES } from "@/lib/lane/labels";
import { monthlyMeters, strokeTotals, weeklyMeters, zoneTotals } from "@/lib/lane/stats";
import type { RecordDistance } from "@/lib/lane/types";

export const Route = createFileRoute("/progressi")({
  validateSearch: (search: Record<string, unknown>): { period?: string } => typeof search["period"] === "string" ? { period: search["period"] } : {},
  head: () => ({ meta: [
    { title: "Progressi nel nuoto – TIGER LANE" },
    { name: "description", content: "Metri, zone di intensità, stili, andamento CSS e record personali in un'unica visione." },
    { property: "og:title", content: "I tuoi progressi – TIGER LANE" },
    { property: "og:description", content: "Misura la costanza, il ritmo e ogni nuovo record personale." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProgressPage,
});

const zoneText = { 1: "text-kelp", 2: "text-pool-light", 3: "text-pool", 4: "text-lane-yellow", 5: "text-lane-red" } as const;
const zoneBg = { 1: "bg-kelp", 2: "bg-pool-light", 3: "bg-pool", 4: "bg-lane-yellow", 5: "bg-lane-red" } as const;

function ProgressPage() {
  const { state } = useLane();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const period = search.period === "mesi" ? "mesi" : "settimane";
  const setPeriod = (period: string) => { void navigate({ search: (previous) => ({ ...previous, period }) }); };
  const bars = period === "settimane" ? weeklyMeters(state.sessions) : monthlyMeters(state.sessions);
  const maxBar = Math.max(1, ...bars.map((bar) => bar.meters));
  const zones = zoneTotals(state.sessions);
  const maxZone = Math.max(1, ...zones.map((zone) => zone.meters));
  const strokes = strokeTotals(state.sessions);
  const maxStroke = Math.max(1, ...strokes.map((stroke) => stroke.meters));
  const totalMeters = state.sessions.reduce((sum, session) => sum + session.distance, 0);
  const totalSeconds = state.sessions.reduce((sum, session) => sum + session.durationSec, 0);
  const averageRpe = state.sessions.length ? state.sessions.reduce((sum, session) => sum + session.rpe, 0) / state.sessions.length : 0;
  const history = state.profile?.cssHistory ?? [];
  const values = history.map((point) => point.value);
  const min = Math.min(...values, 95);
  const max = Math.max(...values, 115);
  const points = history.map((point, index) => `${history.length === 1 ? 300 : 40 + index * (520 / (history.length - 1))},${190 - ((point.value - min) / Math.max(1, max - min)) * 140}`).join(" ");

  return (
    <div>
      <PageHeader eyebrow="Ogni vasca lascia un segno" title="I tuoi progressi" description="Volume, intensità e ritmo: guarda dove stai andando, non solo quanto hai nuotato." />
      <div className="grid grid-cols-3 gap-2 sm:gap-4"><Metric label="Metri totali" value={totalMeters.toLocaleString("it-IT")} detail={`${state.sessions.length} sessioni`} accent /><Metric label="Tempo in acqua" value={`${Math.round(totalSeconds / 3600)} h`} detail="nello storico" /><Metric label="RPE medio" value={averageRpe.toFixed(1)} detail="percezione dello sforzo" /></div>

      <section className="mt-6 rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave">
        <SectionTitle action={<div className="flex gap-1"><Chip selected={period === "settimane"} onClick={() => setPeriod("settimane")} className="min-h-9 px-3 text-[10px]">Settimane</Chip><Chip selected={period === "mesi"} onClick={() => setPeriod("mesi")} className="min-h-9 px-3 text-[10px]">Mesi</Chip></div>}>Volume {period === "settimane" ? "settimanale" : "mensile"}</SectionTitle>
        <div className="flex h-64 items-end gap-2 border-b border-tile pt-6 sm:gap-4" role="img" aria-label={`Grafico dei metri per ${period}`}>
          {bars.map((bar, index) => <div key={`${bar.label}-${index}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="font-mono text-[9px] text-muted-foreground sm:text-[10px]">{bar.meters > 0 ? (bar.meters / 1000).toFixed(1) : "0"}</span><div className="flex w-full flex-1 items-end"><div className={`w-full rounded-t-md transition-all duration-700 ${index === bars.length - 1 ? "bg-pool shadow-glow" : "bg-pool/35"}`} style={{ height: `${Math.max(2, (bar.meters / maxBar) * 100)}%` }} title={`${bar.meters} metri`} /></div><span className="h-8 truncate text-[9px] uppercase text-muted-foreground sm:text-[10px]">{bar.label}</span></div>)}
        </div>
        <p className="mt-3 text-[10px] uppercase tracking-widest text-muted-foreground">Valori in migliaia di metri</p>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6"><SectionTitle>Zone di intensità</SectionTitle><div className="space-y-4">{zones.map(({ zone, meters }) => <div key={zone}><div className="mb-2 flex items-center justify-between text-xs"><span className={`font-semibold ${zoneText[zone]}`}>Z{zone} · {ZONES[zone].label}</span><span className="font-mono text-muted-foreground">{meters.toLocaleString("it-IT")} m</span></div><div className="h-3 overflow-hidden rounded-full bg-tile/60"><div className={`h-full rounded-full transition-all duration-700 ${zoneBg[zone]}`} style={{ width: `${(meters / maxZone) * 100}%` }} /></div></div>)}</div></section>
        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6"><SectionTitle>Distribuzione per stile</SectionTitle><div className="space-y-5">{strokes.map(({ stroke, meters }) => <div key={stroke}><div className="mb-2 flex items-center justify-between"><span className="font-display text-xl font-semibold">{strokeLabel(stroke)} <span className="ml-1 font-mono text-xs text-pool">{stroke}</span></span><span className="font-mono text-xs text-muted-foreground">{meters.toLocaleString("it-IT")} m</span></div><div className="h-2 overflow-hidden rounded-full bg-tile/60"><div className="h-full rounded-full bg-pool-light transition-all duration-700" style={{ width: `${(meters / maxStroke) * 100}%` }} /></div></div>)}</div><LaneLine className="mt-7" /></section>
      </div>

      <section className="mt-6 rounded-[16px] border border-pool/30 bg-deck/80 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-mono text-[10px] uppercase tracking-widest text-pool">Critical Swim Speed</p><h2 className="mt-1 font-display text-3xl font-semibold">Il tuo ritmo soglia</h2></div>{history.length > 1 && <span className="inline-flex items-center gap-2 rounded-full bg-kelp/10 px-3 py-2 text-xs font-semibold text-kelp"><TrendingDown className="h-4 w-4" />−{Math.max(0, (history[0]?.value ?? 0) - (history.at(-1)?.value ?? 0))} sec /100m</span>}</div>
        <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-center"><div className="min-w-40"><p className="font-mono text-5xl font-bold tracking-tighter text-pool">{state.profile ? fmtTime(state.profile.cssPer100) : "—"}</p><p className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">secondi / 100 m</p></div><svg viewBox="0 0 600 220" className="min-w-0 flex-1" role="img" aria-label="Andamento storico del CSS"><line x1="35" y1="190" x2="570" y2="190" stroke="var(--tile)" /><line x1="35" y1="50" x2="570" y2="50" stroke="var(--tile)" strokeDasharray="5 7" /><polyline points={points} fill="none" stroke="var(--pool)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />{history.map((point, index) => { const x = history.length === 1 ? 300 : 40 + index * (520 / (history.length - 1)); const y = 190 - ((point.value - min) / Math.max(1, max - min)) * 140; return <g key={point.date}><circle cx={x} cy={y} r="7" fill="var(--deck)" stroke="var(--pool)" strokeWidth="4" /><text x={x} y="213" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11" fontFamily="JetBrains Mono, monospace">{new Date(`${point.date}T12:00:00`).toLocaleDateString("it-IT", { day: "2-digit", month: "short" })}</text><text x={x} y={y - 15} textAnchor="middle" fill="var(--pool-light)" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">{point.value}s</text></g>; })}</svg></div>
      </section>

      <section className="mt-8"><SectionTitle>Record personali</SectionTitle><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{([50, 100, 200, 400, 1500] as RecordDistance[]).map((distance) => { const record = state.profile?.records[distance]; return <article key={distance} className="relative overflow-hidden rounded-[14px] border border-tile bg-deck p-4"><Award className="absolute right-3 top-3 h-4 w-4 text-lane-yellow" /><p className="font-mono text-xs text-muted-foreground">{distance} m</p><p className="mt-3 font-mono text-2xl font-bold text-pool-light">{record ? `${Math.floor(record / 60)}:${(record % 60).toFixed(1).padStart(4, "0")}` : "—"}</p><p className="mt-2 text-[10px] uppercase tracking-widest text-lane-yellow">Personal best</p></article>; })}</div></section>
    </div>
  );
}
