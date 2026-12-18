import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, ChevronDown, Clock3, Heart, History, Star } from "lucide-react";
import { useLane } from "@/components/lane/LaneProvider";
import { Chip, LaneLine, Metric, PageHeader, SectionTitle, ZoneBadge } from "@/components/lane/signature";
import { fmtDate, fmtDuration } from "@/lib/lane/format";
import { GOALS, goalLabel } from "@/lib/lane/labels";
import type { CompletedSession, Goal, Workout } from "@/lib/lane/types";

export const Route = createFileRoute("/allenamenti")({
  validateSearch: (search: Record<string, unknown>): { tab?: string; goal?: string; distance?: string; period?: string } => ({
    ...(typeof search["tab"] === "string" ? { tab: search["tab"] } : {}),
    ...(typeof search["goal"] === "string" ? { goal: search["goal"] } : {}),
    ...(typeof search["distance"] === "string" ? { distance: search["distance"] } : {}),
    ...(typeof search["period"] === "string" ? { period: search["period"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Allenamenti e piani – TIGER LANE" },
    { name: "description", content: "Storico delle sessioni, allenamenti preferiti e calendario dei piani di nuoto multi-settimana." },
    { property: "og:title", content: "Il tuo diario di nuoto – TIGER LANE" },
    { property: "og:description", content: "Ogni sessione, ogni preferito e ogni settimana del tuo programma." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WorkoutsPage,
});

type Tab = "storico" | "salvati" | "piani" | "preferiti";
const selectClass = "min-h-11 rounded-[12px] border border-tile bg-deck px-3 text-xs text-foreground";

function WorkoutsPage() {
  const { state, toggleFavorite } = useLane();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = (["storico", "salvati", "piani", "preferiti"].includes(search.tab ?? "") ? search.tab : "storico") as Tab;
  const goal = GOALS.some((goal) => goal.value === search.goal) ? search.goal : "tutti";
  const distance = ["corti", "medi", "lunghi"].includes(search.distance ?? "") ? search.distance : "tutte";
  const period = ["7", "30"].includes(search.period ?? "") ? search.period : "tutti";
  const setTab = (tab: Tab) => { void navigate({ search: (previous) => ({ ...previous, tab }) }); };
  const setGoal = (goal: string) => { void navigate({ search: (previous) => ({ ...previous, goal }) }); };
  const setDistance = (distance: string) => { void navigate({ search: (previous) => ({ ...previous, distance }) }); };
  const setPeriod = (period: string) => { void navigate({ search: (previous) => ({ ...previous, period }) }); };
  const [expanded, setExpanded] = useState<string | null>(null);

  const inDistance = (meters: number) => distance === "tutte" || (distance === "corti" && meters < 2000) || (distance === "medi" && meters >= 2000 && meters <= 3000) || (distance === "lunghi" && meters > 3000);
  const inPeriod = (iso: string) => {
    if (period === "tutti") return true;
    const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - Number(period));
    return new Date(iso) >= cutoff;
  };
  const sessions = useMemo(() => state.sessions.filter((session) => (goal === "tutti" || session.goal === goal) && inDistance(session.distance) && inPeriod(session.date)), [state.sessions, goal, distance, period]);
  const saved = state.workouts.filter((workout) => (goal === "tutti" || workout.params.goal === goal) && inDistance(workout.totalDistance) && inPeriod(workout.createdAt) && (tab === "preferiti" ? workout.favorite : workout.saved));

  return (
    <div>
      <PageHeader eyebrow="Il tuo diario di bordo vasca" title="Allenamenti" description="Riguarda le sessioni, ritrova le schede migliori e segui il calendario." />
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        <Chip selected={tab === "storico"} onClick={() => setTab("storico")}><History className="h-4 w-4" />Storico</Chip>
        <Chip selected={tab === "salvati"} onClick={() => setTab("salvati")}><Star className="h-4 w-4" />Salvati</Chip>
        <Chip selected={tab === "piani"} onClick={() => setTab("piani")}><CalendarDays className="h-4 w-4" />Piani</Chip>
        <Chip selected={tab === "preferiti"} onClick={() => setTab("preferiti")}><Heart className="h-4 w-4" />Preferiti</Chip>
      </div>

      {tab !== "piani" && <div className="mb-6 grid grid-cols-1 gap-2 rounded-[14px] sm:grid-cols-3 border border-tile bg-deck/60 p-3">
        <select aria-label="Filtra per obiettivo" className={selectClass} value={goal} onChange={(event) => setGoal(event.target.value as "tutti" | Goal)}><option value="tutti">Tutti gli obiettivi</option>{GOALS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        <select aria-label="Filtra per distanza" className={selectClass} value={distance} onChange={(event) => setDistance(event.target.value)}><option value="tutte">Tutte le distanze</option><option value="corti">&lt; 2.000 m</option><option value="medi">2–3.000 m</option><option value="lunghi">&gt; 3.000 m</option></select>
        <select aria-label="Filtra per data" className={selectClass} value={period} onChange={(event) => setPeriod(event.target.value)}><option value="tutti">Ogni data</option><option value="7">Ultimi 7 giorni</option><option value="30">Ultimi 30 giorni</option></select>
      </div>}

      {tab === "storico" && <div className="space-y-3">
        {sessions.map((session, index) => <SessionRow key={session.id} session={session} expanded={expanded === session.id} onToggle={() => setExpanded(expanded === session.id ? null : session.id)} index={index} />)}
        {sessions.length === 0 && <EmptyFilters />}
      </div>}
      {(tab === "salvati" || tab === "preferiti") && <div className="grid gap-4 md:grid-cols-2">
        {saved.map((workout, index) => <WorkoutCard key={workout.id} workout={workout} index={index} onFavorite={() => toggleFavorite(workout.id)} />)}
        {saved.length === 0 && <EmptyFilters />}
      </div>}
      {tab === "piani" && <div className="space-y-6">{state.plans.map((plan) => <section key={plan.id} className="rounded-[16px] border border-tile bg-deck/80 p-5 animate-wave sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-widest text-pool">Dal {fmtDate(plan.startDate)}</p><h2 className="mt-1 font-display text-3xl font-semibold">{plan.name}</h2></div><span className="rounded-full bg-tile px-3 py-1 text-xs text-pool-light">{plan.days.length} sessioni</span></div>
        <LaneLine className="my-5" />
        <div className="space-y-5">{Array.from({ length: plan.weeks }, (_, week) => <div key={week}><h3 className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Settimana {week + 1}</h3><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{plan.days.filter((_, index) => Math.floor(index / (plan.days.length / plan.weeks)) === week).map((day) => <article key={`${day.date}-${day.title}`} className="rounded-[14px] border border-tile bg-background/50 p-4"><div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">{fmtDate(day.date)}</span><ZoneBadge zone={day.zone} /></div><h4 className="mt-3 font-display text-xl font-semibold">{day.title}</h4><div className="mt-2 flex items-center justify-between text-xs"><span>{goalLabel(day.goal)}</span><span className="font-mono text-pool-light">{day.distance.toLocaleString("it-IT")} m</span></div></article>)}</div></div>)}</div>
      </section>)}</div>}
    </div>
  );
}

function SessionRow({ session, expanded, onToggle, index }: { session: CompletedSession; expanded: boolean; onToggle: () => void; index: number }) {
  return <article className="overflow-hidden rounded-[14px] border border-tile bg-deck animate-wave" style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}>
    <button type="button" onClick={onToggle} className="flex w-full items-center gap-4 p-4 text-left sm:p-5" aria-expanded={expanded}>
      <div className="min-w-14 border-r border-tile pr-4 text-center"><span className="block font-mono text-xl font-bold text-pool">{new Date(session.date).getDate()}</span><span className="text-[10px] uppercase text-muted-foreground">{new Date(session.date).toLocaleDateString("it-IT", { month: "short" })}</span></div>
      <div className="min-w-0 flex-1"><h3 className="truncate font-display text-2xl font-semibold">{session.title}</h3><p className="mt-1 text-xs text-muted-foreground">{goalLabel(session.goal)} · RPE {session.rpe}/10</p></div>
      <div className="hidden gap-6 sm:flex"><span className="font-mono text-sm text-pool-light">{session.distance.toLocaleString("it-IT")} m</span><span className="font-mono text-sm text-muted-foreground">{fmtDuration(session.durationSec)}</span></div>
      <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`} />
    </button>
    {expanded && <div className="border-t border-tile bg-background/40 p-5"><div className="grid grid-cols-3 gap-2 sm:max-w-lg"><Metric label="Distanza" value={`${session.distance.toLocaleString("it-IT")} m`} /><Metric label="Durata" value={fmtDuration(session.durationSec)} /><Metric label="Vasche" value={String(session.laps.length)} /></div>{session.notes && <p className="mt-4 text-sm italic text-muted-foreground">{session.notes}</p>}<div className="mt-4 flex flex-wrap gap-2">{session.laps.slice(0, 8).map((lap) => <span key={lap.index} className="rounded-lg bg-tile/60 px-2 py-1 font-mono text-[10px] text-pool-light">V{lap.index} · {Math.floor(lap.timeSec / 60)}:{String(Math.round(lap.timeSec) % 60).padStart(2, "0")} · SWOLF {lap.swolf ?? "—"}</span>)}</div></div>}
  </article>;
}

function WorkoutCard({ workout, index, onFavorite }: { workout: Workout; index: number; onFavorite: () => void }) {
  return <article className="rounded-[16px] border border-tile bg-deck p-5 animate-wave" style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}>
    <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-muted-foreground">{fmtDate(workout.createdAt)} · {goalLabel(workout.params.goal)}</p><Link to="/allenamento/$id" params={{ id: workout.id }} className="mt-2 block font-display text-3xl font-semibold hover:text-pool">{workout.title}</Link></div><button type="button" onClick={onFavorite} className={`flex h-11 w-11 items-center justify-center rounded-full border ${workout.favorite ? "border-lane-yellow/40 bg-lane-yellow/10 text-lane-yellow" : "border-tile text-muted-foreground"}`} aria-label={workout.favorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"}><Heart className="h-5 w-5" fill={workout.favorite ? "currentColor" : "none"} /></button></div>
    <div className="mt-5 flex gap-5 font-mono text-sm"><span className="text-pool-light">{workout.totalDistance.toLocaleString("it-IT")} m</span><span className="inline-flex items-center gap-1 text-muted-foreground"><Clock3 className="h-4 w-4" />{fmtDuration(workout.estDurationSec)}</span></div>
    <Link to="/allenamento/$id" params={{ id: workout.id }} className="mt-5 flex min-h-11 items-center justify-center rounded-[12px] border border-pool/40 text-sm font-semibold text-pool hover:bg-pool/10">Apri la scheda</Link>
  </article>;
}

function EmptyFilters() {
  return <div className="relative col-span-full overflow-hidden rounded-[16px] border border-tile bg-deck p-10 text-center"><div className="caustics absolute inset-0" /><p className="relative font-display text-3xl">Nessuna sessione su questa traiettoria</p><p className="relative mt-2 text-sm text-muted-foreground">Prova ad allargare i filtri.</p></div>;
}
