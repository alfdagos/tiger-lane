import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Maximize2, Smartphone, Waves } from "lucide-react";
import { toast } from "sonner";
import { useLane } from "@/components/lane/LaneProvider";
import { LaneLine, LaneLogo, PaceClock, ZoneBadge } from "@/components/lane/signature";
import { fmtTime, parseTime } from "@/lib/lane/format";
import type { CompletedSession, Lap, Stroke, WorkoutSet, Zone } from "@/lib/lane/types";

export const Route = createFileRoute("/vasca/$id")({
  head: () => ({ meta: [
    { title: "Modalità Vasca – TIGER LANE" },
    { name: "description", content: "Allenamento live a caratteri grandi, ripartenze, PaceClock e conteggio delle vasche." },
    { property: "og:title", content: "Modalità Vasca – TIGER LANE" },
    { property: "og:description", content: "Un solo gesto per la prossima ripetuta." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PoolModePage,
});

function PoolModePage() {
  const { id } = Route.useParams();
  const { state, completeSession } = useLane();
  const navigate = useNavigate();
  const workout = state.workouts.find((item) => item.id === id);
  const flatSets = useMemo(() => workout?.blocks.flatMap((block) => block.sets.map((set) => ({ ...set, blockTitle: block.title }))) ?? [], [workout]);
  const [setIndex, setSetIndex] = useState(0);
  const [rep, setRep] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [repElapsed, setRepElapsed] = useState(0);
  const [laps, setLaps] = useState<Lap[]>([]);
  const [finished, setFinished] = useState(false);
  const [rpe, setRpe] = useState(workout?.params.rpe ?? 6);
  const [notes, setNotes] = useState("");
  const [customRepTime, setCustomRepTime] = useState("");
  const [durationMin, setDurationMin] = useState(0);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLock = useRef<WakeLockSentinel | null>(null);
  const current = flatSets[setIndex];

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => { setElapsed((value) => value + 1); setRepElapsed((value) => value + 1); }, 1000);
    return () => window.clearInterval(timer);
  }, [finished]);

  useEffect(() => () => { if (wakeLock.current && !wakeLock.current.released) void wakeLock.current.release(); }, []);

  if (!workout || !current) {
    return <div className="pool-mode flex min-h-screen flex-col items-center justify-center bg-abyss p-6 text-center text-chlorine"><LaneLogo /><h1 className="mt-8 font-display text-4xl">Allenamento non disponibile</h1><Link to="/" className="mt-6 flex min-h-14 items-center rounded-[14px] bg-pool px-6 font-bold text-abyss">Torna alla Home</Link></div>;
  }

  const requestWakeLock = async () => {
    try {
      const nav = navigator;
      if (!nav.wakeLock) { toast.error("Wake Lock non supportato su questo browser"); return; }
      wakeLock.current = await nav.wakeLock.request("screen");
      wakeLock.current.addEventListener("release", () => setWakeLockActive(false));
      setWakeLockActive(true);
      toast.success("Lo schermo resterà acceso");
    } catch { toast.error("Non riesco a mantenere attivo lo schermo"); }
  };

  const totalReps = flatSets.reduce((sum, set) => sum + set.reps, 0);
  const previousReps = flatSets.slice(0, setIndex).reduce((sum, set) => sum + set.reps, 0);
  const completedReps = previousReps + rep - 1;
  const remaining = Math.max(0, current.sendOff - repElapsed);

  const doneRep = () => {
    const custom = parseTime(customRepTime);
    // Optional input is a repetition time: divide it into pool-length laps.
    const lapCount = Math.round(current.distance / workout.params.pool);
    const lapTime = (custom ?? Math.max(1, repElapsed)) / lapCount;
    const nextLaps = [...laps, ...Array.from({ length: lapCount }, (_, index): Lap => ({ index: laps.length + index + 1, timeSec: lapTime, stroke: current.stroke }))];
    setLaps(nextLaps);
    setCustomRepTime("");
    setRepElapsed(0);
    if (rep < current.reps) { setRep((value) => value + 1); return; }
    if (setIndex < flatSets.length - 1) { setSetIndex((value) => value + 1); setRep(1); return; }
    setDurationMin(Math.max(1, Math.round(elapsed / 60)));
    setFinished(true);
    if (wakeLock.current && !wakeLock.current.released) void wakeLock.current.release();
    setWakeLockActive(false);
  };

  const saveSession = async () => {
    if (!Number.isFinite(durationMin) || durationMin < 1 || durationMin > 300) { toast.error("Inserisci una durata tra 1 e 300 minuti"); return; }
    const zoneMeters: Record<Zone, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const strokeMeters: Partial<Record<Stroke, number>> = {};
    for (const set of flatSets) {
      const meters = set.reps * set.distance;
      zoneMeters[set.zone] += meters;
      strokeMeters[set.stroke] = (strokeMeters[set.stroke] ?? 0) + meters;
    }
    const session: CompletedSession = {
      id: globalThis.crypto?.randomUUID?.() ?? `session-${Date.now()}`,
      workoutId: workout.id,
      title: workout.title,
      goal: workout.params.goal,
      date: new Date().toISOString(),
      durationSec: Math.max(1, durationMin) * 60,
      distance: workout.totalDistance,
      rpe,
      laps,
      ...(notes.trim() ? { notes: notes.trim() } : {}),
      source: "generated",
      zoneMeters,
      strokeMeters,
    };
    completeSession(session);
    toast.success("Sessione registrata nei progressi");
    await navigate({ to: "/progressi" });
  };

  if (finished) {
    return <div className="pool-mode min-h-screen bg-abyss bg-tiles px-4 py-7 text-chlorine sm:px-8"><div className="mx-auto max-w-2xl"><LaneLogo /><div className="mt-12 text-center"><span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-kelp text-abyss"><Check className="h-10 w-10" /></span><p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-kelp">Sessione completata</p><h1 className="mt-2 font-display text-6xl font-bold">Fuori dall’acqua.</h1><p className="mt-3 text-sm text-muted-foreground">{workout.totalDistance.toLocaleString("it-IT")} m · {totalReps} ripetute · {laps.length} vasche registrate</p></div><div className="mt-9 rounded-[18px] border border-tile bg-deck p-5 sm:p-7"><label htmlFor="final-rpe" className="flex items-center justify-between font-semibold">Come ti senti?<span className="font-mono text-3xl text-pool">{rpe}/10</span></label><input id="final-rpe" type="range" min="1" max="10" value={rpe} onChange={(event) => setRpe(Number(event.target.value))} className="mt-5 h-4 w-full accent-[var(--pool)]" /><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>Molto facile</span><span>Massimale</span></div><label htmlFor="actual-duration" className="mt-6 block text-sm font-semibold">Durata effettiva (minuti)</label><input id="actual-duration" type="number" min="1" max="300" value={durationMin} onChange={(event) => setDurationMin(Number(event.target.value))} className="mt-2 min-h-14 w-full rounded-[14px] border border-tile bg-background px-4 font-mono text-xl" /><label htmlFor="session-notes" className="mt-6 block text-sm font-semibold">Note · facoltative</label><textarea id="session-notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Sensazioni, tempi, cosa migliorare…" className="mt-2 min-h-28 w-full rounded-[14px] border border-tile bg-background p-4" /><button type="button" onClick={saveSession} className="mt-6 flex min-h-16 w-full items-center justify-center gap-2 rounded-[14px] bg-pool font-display text-2xl font-bold text-abyss"><Check className="h-6 w-6" />Salva la sessione</button></div></div></div>;
  }

  return (
    <div className="pool-mode min-h-screen bg-abyss text-chlorine">
      <header className="flex items-center justify-between border-b border-tile px-4 py-3 sm:px-7"><Link to="/allenamento/$id" params={{ id: workout.id }} aria-label="Esci dalla Modalità Vasca" className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-tile"><ArrowLeft className="h-6 w-6" /></Link><div className="text-center"><p className="font-display text-xl font-semibold tracking-widest">MODALITÀ VASCA</p><p className="font-mono text-[10px] text-pool">{fmtTime(elapsed)} · {completedReps}/{totalReps} RIPETUTE</p></div><button type="button" onClick={requestWakeLock} className={`flex h-12 w-12 items-center justify-center rounded-[14px] border ${wakeLockActive ? "border-kelp text-kelp" : "border-tile text-pool"}`} aria-label="Mantieni lo schermo acceso"><Smartphone className="h-6 w-6" /></button></header>
      <main className="mx-auto flex max-w-6xl flex-col px-4 py-5 sm:px-7">
        <LaneLine progress={completedReps / totalReps} />
        <div className="mt-5 flex items-center justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-widest text-pool">{current.blockTitle}</p><p className="mt-1 text-sm text-muted-foreground">Ripetuta <strong className="font-mono text-xl text-chlorine">{rep}</strong> di {current.reps}</p></div><ZoneBadge zone={current.zone} showLabel /></div>
        <section className="mt-5 rounded-[18px] border border-pool/50 bg-deck p-5 text-center shadow-glow sm:p-8" aria-live="polite">
          <p className="font-mono text-[clamp(2.8rem,9vw,6.5rem)] font-bold leading-none tracking-[-0.07em] text-chlorine">{current.reps} <span className="text-pool">×</span> {current.distance} <span className="text-pool-light">{current.stroke}</span></p>
          <p className="mt-4 font-mono text-xl text-pool-light">@ {fmtTime(current.sendOff)} <span className="mx-2 text-muted-foreground">·</span> {Math.round(current.distance / workout.params.pool)} {Math.round(current.distance / workout.params.pool) === 1 ? "vasca" : "vasche"}</p>
          {current.notes && <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">{current.notes}</p>}
        </section>
        <div className="mt-5 grid items-center gap-5 sm:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
          <PaceClock seconds={repElapsed} label="RIPARTENZA" className="mx-auto w-48 sm:w-full" />
          <div className="rounded-[18px] border border-tile bg-deck p-5 text-center sm:p-7"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Prossima ripartenza</p><p className={`mt-2 font-mono text-6xl font-bold tracking-tighter sm:text-7xl ${remaining <= 5 ? "text-lane-red" : "text-chlorine"}`}>{fmtTime(remaining)}</p><p className={`mt-2 font-display text-xl font-semibold ${remaining <= 5 ? "text-lane-red" : "text-pool"}`}>{remaining === 0 ? "VIA ORA" : remaining <= 5 ? "ULTIMI 5 SECONDI" : "RESPIRA · PREPARATI"}</p><div className="mx-auto mt-5 max-w-sm"><label htmlFor="rep-time" className="block text-left text-xs text-muted-foreground">Tempo ripetuta · facoltativo</label><input id="rep-time" value={customRepTime} onChange={(event) => setCustomRepTime(event.target.value)} placeholder="es. 1:38" inputMode="numeric" className="mt-2 min-h-14 w-full rounded-[14px] border border-tile bg-background px-4 text-center font-mono text-xl" /></div></div>
        </div>
        <button type="button" onClick={doneRep} className="mt-6 flex min-h-24 w-full items-center justify-center gap-4 rounded-[18px] bg-pool px-8 font-display text-4xl font-extrabold tracking-wide text-abyss shadow-glow active:bg-pool-light sm:min-h-28"><Check className="h-10 w-10" strokeWidth={3} />FATTO</button>
        <p className="mt-3 text-center text-xs text-muted-foreground">Un tocco registra il tempo e passa alla ripetuta successiva.</p>
      </main>
    </div>
  );
}
