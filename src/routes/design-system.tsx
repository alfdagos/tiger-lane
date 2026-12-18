import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Waves } from "lucide-react";
import { SetCard } from "@/components/lane/SetCard";
import { Chip, IntensityBar, LaneLine, LaneLogo, Metric, PaceClock, PageHeader, WeeklyRing, ZoneBadge } from "@/components/lane/signature";
import { generateWorkout } from "@/lib/lane/generator";
import { createDefaultParams } from "@/lib/lane/sample";
import { ZONES } from "@/lib/lane/labels";
import type { Zone } from "@/lib/lane/types";

export const Route = createFileRoute("/design-system")({
  head: () => ({ meta: [
    { title: "Design System – TIGER LANE Swim Coach" },
    { name: "description", content: "Colori, tipografia, zone e componenti del linguaggio visivo da bordo vasca di TIGER LANE." },
    { property: "og:title", content: "TIGER LANE Pool Design System" },
    { property: "og:description", content: "Un linguaggio visivo fatto di acqua, corsie, piastrelle e PaceClock." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DesignSystemPage,
});

const colors = [
  { name: "Abyss", token: "--abyss", className: "bg-abyss" },
  { name: "Deck", token: "--deck", className: "bg-deck" },
  { name: "Tile", token: "--tile", className: "bg-tile" },
  { name: "Pool", token: "--pool", className: "bg-pool" },
  { name: "Pool deep", token: "--pool-deep", className: "bg-pool-deep" },
  { name: "Pool light", token: "--pool-light", className: "bg-pool-light" },
  { name: "Chlorine", token: "--chlorine", className: "bg-chlorine" },
  { name: "Lane yellow", token: "--lane-yellow", className: "bg-lane-yellow" },
  { name: "Lane red", token: "--lane-red", className: "bg-lane-red" },
  { name: "Kelp", token: "--kelp", className: "bg-kelp" },
];

function DesignSystemPage() {
  const workout = useMemo(() => generateWorkout({ ...createDefaultParams(), seed: 7, maxDistance: 2200, durationMin: 55 }), []);
  const sampleSet = workout.blocks.find((block) => block.kind === "main")?.sets[0] ?? workout.blocks[0]?.sets[0];
  return <div>
    <PageHeader eyebrow="Poolside visual language · v1" title="TIGER LANE Design System" description="Ogni superficie richiama la piscina: funzionale al cronometro, leggibile dal bordo vasca, mai una dashboard generica." />
    <section className="rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><div className="flex items-center justify-between"><LaneLogo /><span className="font-mono text-[10px] uppercase tracking-widest text-pool">Dark / bordo vasca</span></div><LaneLine className="mt-7" /><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">{colors.map((color) => <div key={color.name}><div className={`h-20 rounded-[14px] border border-tile ${color.className}`} /><p className="mt-2 text-xs font-semibold">{color.name}</p><p className="font-mono text-[10px] text-muted-foreground">{color.token}</p></div>)}</div></section>

    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <section className="rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><h2 className="font-display text-3xl font-semibold">Tipografia</h2><div className="mt-6 border-b border-tile pb-6"><p className="text-[10px] uppercase tracking-widest text-muted-foreground">Display · Barlow Condensed</p><p className="mt-2 font-display text-6xl font-extrabold leading-none">CRONOMETRO 04</p></div><div className="mt-6 border-b border-tile pb-6"><p className="text-[10px] uppercase tracking-widest text-muted-foreground">Text · Inter</p><p className="mt-3 text-base leading-relaxed">Mantieni la bracciata lunga, espira con continuità e senti l’appoggio sull’acqua.</p></div><div className="mt-6"><p className="text-[10px] uppercase tracking-widest text-muted-foreground">Numeric · JetBrains Mono</p><p className="mt-3 font-mono text-3xl font-bold tracking-tight text-pool">4 × 100 @ 1:50</p><p className="mt-2 font-mono text-xl text-pool-light">1:42/100m · 2.800 m</p></div></section>
      <section className="rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><h2 className="font-display text-3xl font-semibold">Zone di intensità</h2><div className="mt-6 space-y-3">{([1, 2, 3, 4, 5] as Zone[]).map((zone) => <div key={zone} className="flex items-center justify-between rounded-[14px] border border-tile bg-background/40 p-4"><div><ZoneBadge zone={zone} showLabel /><p className="mt-2 text-xs text-muted-foreground">{ZONES[zone].desc}</p></div><span className={`h-10 w-2 rounded-full ${zone === 1 ? "bg-kelp" : zone === 2 ? "bg-pool-light" : zone === 3 ? "bg-pool" : zone === 4 ? "bg-lane-yellow" : "bg-lane-red"}`} /></div>)}</div></section>
    </div>

    <section className="mt-6 rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><h2 className="font-display text-3xl font-semibold">Componenti firma</h2><div className="mt-6 grid items-center gap-8 md:grid-cols-2"><div><p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">PaceClock · 60 tacche</p><PaceClock seconds={35} label="RIPARTENZA" className="mx-auto" /></div><div><p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Anello settimanale</p><WeeklyRing meters={8400} /></div></div><div className="mt-8"><p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">LaneLine · progresso</p><LaneLine progress={0.68} /></div><div className="mt-8"><p className="mb-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">IntensityBar</p><IntensityBar workout={workout} /></div></section>

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"><section className="rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><h2 className="mb-5 font-display text-3xl font-semibold">SetCard</h2>{sampleSet && <SetCard set={sampleSet} pool={25} onDrill={() => undefined} />}</section><section className="rounded-[16px] border border-tile bg-deck p-5 sm:p-7"><h2 className="font-display text-3xl font-semibold">Controlli</h2><div className="mt-5 flex flex-wrap gap-2"><Chip selected><Waves className="h-4 w-4" />SL</Chip><Chip>Dorso</Chip><Chip>Rana</Chip></div><div className="mt-5"><Metric label="Distanza" value="2.800 m" detail="volume totale" accent /></div><button type="button" className="mt-5 min-h-14 w-full rounded-[14px] bg-pool font-display text-xl font-bold text-abyss">AZIONE PRIMARIA</button></section></div>
  </div>;
}
