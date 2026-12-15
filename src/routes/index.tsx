import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarPlus, Flame, Plus, TimerReset } from "lucide-react";
import { useLane } from "@/components/lane/LaneProvider";
import { IntensityBar, LaneLine, Metric, PageHeader, SectionTitle, TMark, TextLink, WeeklyRing, ZoneBadge } from "@/components/lane/signature";
import { fmtDate, fmtDist, fmtDuration } from "@/lib/lane/format";
import { goalLabel } from "@/lib/lane/labels";
import { trainingStreak, weekMeters } from "@/lib/lane/stats";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LANE – Il tuo Swim Coach" },
      { name: "description", content: "Il tuo allenamento di nuoto su misura, i metri della settimana e i progressi sempre a bordo vasca." },
      { property: "og:title", content: "LANE – Il tuo Swim Coach" },
      { property: "og:description", content: "Entra in acqua con un allenamento costruito per te." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { state } = useLane();
  const workout = state.workouts.find((item) => item.id === state.todayWorkoutId) ?? state.workouts[0];
  const lastSession = state.sessions[0];
  const meters = weekMeters(state.sessions);
  const streak = trainingStreak(state.sessions);
  const firstName = state.profile?.name ?? "Nuotatore";

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" })}
        title={`Ciao, ${firstName}`}
        description="La tua corsia è pronta. Guarda il programma e entra in acqua."
        action={<Link to="/genera" className="hidden min-h-12 items-center gap-2 rounded-[14px] bg-pool px-5 text-sm font-bold text-abyss shadow-glow transition-colors hover:bg-pool-light sm:inline-flex"><Plus className="h-5 w-5" />Genera allenamento</Link>}
      />

      {workout ? (
        <section className="relative overflow-hidden rounded-[18px] border border-pool/30 bg-deck shadow-glow animate-wave" aria-labelledby="today-title">
          <div className="caustics absolute inset-0 opacity-60" />
          <TMark className="absolute -top-2 right-10 opacity-60" />
          <div className="relative p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-lane-yellow px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-abyss">Oggi in corsia</span>
              <ZoneBadge zone={workout.blocks.find((block) => block.kind === "main")?.sets[0]?.zone ?? 2} showLabel />
            </div>
            <h2 id="today-title" className="mt-5 max-w-2xl font-display text-4xl font-bold leading-[0.95] sm:text-6xl">{workout.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{goalLabel(workout.params.goal)} · Vasca {workout.params.pool} m · CSS {Math.floor(workout.params.cssPer100 / 60)}:{String(workout.params.cssPer100 % 60).padStart(2, "0")}/100m</p>
            <div className="mt-7 grid grid-cols-3 gap-3 sm:max-w-xl">
              <Metric label="Distanza" value={fmtDist(workout.totalDistance, state.settings.units)} />
              <Metric label="Durata" value={fmtDuration(workout.estDurationSec)} />
              <Metric label="Carico" value={String(workout.load)} detail="punti" />
            </div>
            <div className="mt-7 max-w-3xl"><IntensityBar workout={workout} /></div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/vasca/$id" params={{ id: workout.id }} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-[14px] bg-pool px-6 font-display text-xl font-bold tracking-wide text-abyss transition-colors hover:bg-pool-light">
                Avvia allenamento <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/allenamento/$id" params={{ id: workout.id }} className="inline-flex min-h-14 items-center justify-center rounded-[14px] border border-tile bg-tile/40 px-6 text-sm font-semibold text-foreground hover:border-pool/60">Vedi la scheda</Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative overflow-hidden rounded-[18px] border border-tile bg-deck p-8 text-center">
          <div className="caustics absolute inset-0" />
          <div className="relative"><h2 className="font-display text-4xl">La corsia è libera</h2><Link to="/genera" className="mt-5 inline-flex min-h-14 items-center rounded-[14px] bg-pool px-6 font-bold text-abyss">Crea il primo allenamento</Link></div>
        </section>
      )}

      <div className="mt-9 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 animate-wave sm:p-6" style={{ animationDelay: "80ms" }}>
          <SectionTitle action={<TextLink to="/progressi">Tutti i progressi</TextLink>}>La tua settimana</SectionTitle>
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <WeeklyRing meters={meters} />
            <div className="w-full flex-1">
              <div className="grid grid-cols-2 gap-3">
                <Metric label="Streak" value={`${streak} ${streak === 1 ? "giorno" : "giorni"}`} detail="di continuità" accent />
                <Metric label="Sessioni" value={String(state.sessions.filter((session) => {
                  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7); return new Date(session.date) >= weekAgo;
                }).length)} detail="ultimi 7 giorni" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Ogni vasca conta. Il tuo obiettivo settimanale è <span className="font-mono text-pool-light">12.000 m</span>.</p>
            </div>
          </div>
          <LaneLine className="mt-5" progress={meters / 12000} />
        </section>

        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 animate-wave sm:p-6" style={{ animationDelay: "140ms" }}>
          <SectionTitle action={<TextLink to="/allenamenti">Vai allo storico</TextLink>}>Ultima uscita</SectionTitle>
          {lastSession ? (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div><p className="text-xs text-muted-foreground">{fmtDate(lastSession.date)}</p><h3 className="mt-1 font-display text-3xl font-semibold">{lastSession.title}</h3></div>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-kelp/10 text-kelp"><TimerReset className="h-5 w-5" /></span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <Metric label="Metri" value={lastSession.distance.toLocaleString("it-IT")} />
                <Metric label="Tempo" value={fmtDuration(lastSession.durationSec)} />
                <Metric label="RPE" value={`${lastSession.rpe}/10`} />
              </div>
              {lastSession.notes && <p className="mt-4 border-l-2 border-pool pl-3 text-sm italic text-muted-foreground">“{lastSession.notes}”</p>}
            </div>
          ) : <p className="text-sm text-muted-foreground">Completa una sessione per iniziare il tuo storico.</p>}
        </section>
      </div>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/genera" className="flex min-h-20 items-center gap-4 rounded-[14px] border border-tile bg-tile/30 p-5 hover:border-pool/50 sm:hidden"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pool text-abyss"><Plus /></span><span><span className="block font-display text-xl font-semibold">Genera allenamento</span><span className="text-xs text-muted-foreground">Su misura in meno di un minuto</span></span></Link>
        <div className="hidden items-center gap-4 rounded-[14px] border border-tile bg-deck p-5 sm:flex"><Flame className="h-6 w-6 text-lane-yellow" /><div><p className="font-display text-xl">Costanza prima di tutto</p><p className="text-xs text-muted-foreground">Il tuo ritmo cresce una sessione alla volta.</p></div></div>
        <Link to="/allenamenti" className="flex items-center gap-4 rounded-[14px] border border-tile bg-deck p-5 hover:border-pool/50"><CalendarPlus className="h-6 w-6 text-pool" /><div><p className="font-display text-xl">Piani multi-settimana</p><p className="text-xs text-muted-foreground">Due programmi pronti sul tuo calendario.</p></div></Link>
      </section>
    </div>
  );
}
