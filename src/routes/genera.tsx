import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Lock, LockOpen, Sparkles, Waves } from "lucide-react";
import { toast } from "sonner";
import { useLane } from "@/components/lane/LaneProvider";
import { Chip, LaneLine, PageHeader } from "@/components/lane/signature";
import { workoutGenerator } from "@/lib/lane/generator";
import { ATHLETE_TYPES, EQUIPMENT, GOALS, LEVELS, LIMITATIONS, STROKES, TECH_FOCUS } from "@/lib/lane/labels";
import { createDefaultParams } from "@/lib/lane/sample";
import type { Equipment, Goal, Limitation, Stroke, TechFocus, WorkoutParams } from "@/lib/lane/types";

export const Route = createFileRoute("/genera")({
  head: () => ({ meta: [
    { title: "Genera allenamento – TIGER LANE" },
    { name: "description", content: "Costruisci una sessione di nuoto su misura per durata, distanza, obiettivo, stili e attrezzi." },
    { property: "og:title", content: "Genera il tuo allenamento – TIGER LANE" },
    { property: "og:description", content: "La tua corsia, il tuo ritmo, il tuo allenamento." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: GeneratePage,
});

const inputClass = "min-h-12 w-full rounded-[14px] border border-tile bg-deck px-4 text-sm text-foreground focus:border-pool";

function GeneratePage() {
  const { state, hydrated, addWorkout } = useLane();
  const navigate = useNavigate();
  const [params, setParams] = useState<WorkoutParams>(() => createDefaultParams(state.profile ?? undefined));
  const [busy, setBusy] = useState(false);
  const patch = (next: Partial<WorkoutParams>) => setParams((current) => ({ ...current, ...next }));

  useEffect(() => {
    if (!hydrated || !state.profile) return;
    setParams((current) => ({
      ...current,
      goal: state.profile?.goal ?? current.goal,
      level: state.profile?.level ?? current.level,
      athleteType: state.profile?.type ?? current.athleteType,
      strokes: state.profile?.strokes ?? current.strokes,
      equipment: state.profile?.equipment ?? current.equipment,
      cssPer100: state.profile?.cssPer100 ?? current.cssPer100,
      pool: state.profile?.pool === "ow" ? 25 : (state.profile?.pool ?? current.pool),
    }));
  }, [hydrated, state.profile]);

  const toggle = <T extends string>(values: T[], value: T): T[] => values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
  const toggleStroke = (stroke: Stroke) => {
    if (params.strokes.length === 1 && params.strokes.includes(stroke)) {
      toast.error("Mantieni almeno uno stile");
      return;
    }
    const strokes = toggle(params.strokes, stroke);
    patch({ strokes, mainStroke: strokes.includes(params.mainStroke) ? params.mainStroke : (strokes[0] ?? "SL") });
  };

  const generate = async () => {
    setBusy(true);
    try {
      const workout = await workoutGenerator.generate({ ...params, seed: Date.now() });
      addWorkout(workout);
      toast.success(`${workout.totalDistance.toLocaleString("it-IT")} m pronti in corsia`);
      await navigate({ to: "/allenamento/$id", params: { id: workout.id } });
    } catch {
      toast.error("Non riesco a generare la sessione. Controlla i parametri.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="Coach locale · regole su misura" title="Costruisci la tua sessione" description="Scegli cosa hai a disposizione e come vuoi uscire dall’acqua. Al resto pensa TIGER LANE." />
      <div className="space-y-6">
        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave">
          <div className="mb-5 flex items-center justify-between"><h2 className="font-display text-2xl font-semibold">01 · Tempo e distanza</h2><span className="font-mono text-xs text-pool">IL TUO VOLUME</span></div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-[14px] border border-tile bg-background/50 p-4">
              <div className="flex items-center justify-between"><label htmlFor="duration" className="text-sm font-semibold">Durata disponibile</label><button type="button" onClick={() => patch({ lock: "duration" })} className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs ${params.lock === "duration" ? "bg-pool/10 text-pool" : "text-muted-foreground"}`} aria-pressed={params.lock === "duration"}>{params.lock === "duration" ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}Priorità</button></div>
              <p className="my-5 font-mono text-4xl font-bold text-pool-light">{params.durationMin}<span className="ml-2 text-base text-muted-foreground">min</span></p>
              <input id="duration" type="range" min="20" max="120" step="5" value={params.durationMin} onChange={(event) => patch({ durationMin: Number(event.target.value), lock: "duration" })} className="h-3 w-full accent-[var(--pool)]" />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground"><span>20 min</span><span>120 min</span></div>
            </div>
            <div className="rounded-[14px] border border-tile bg-background/50 p-4">
              <div className="flex items-center justify-between"><label htmlFor="distance" className="text-sm font-semibold">Distanza massima</label><button type="button" onClick={() => patch({ lock: "distance" })} className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs ${params.lock === "distance" ? "bg-pool/10 text-pool" : "text-muted-foreground"}`} aria-pressed={params.lock === "distance"}>{params.lock === "distance" ? <Lock className="h-4 w-4" /> : <LockOpen className="h-4 w-4" />}Priorità</button></div>
              <p className="my-5 font-mono text-4xl font-bold text-pool-light">{params.maxDistance.toLocaleString("it-IT")}<span className="ml-2 text-base text-muted-foreground">m</span></p>
              <input id="distance" type="range" min="500" max="8000" step="100" value={params.maxDistance} onChange={(event) => patch({ maxDistance: Number(event.target.value), lock: "distance" })} className="h-3 w-full accent-[var(--pool)]" />
              <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground"><span>500 m</span><span>8.000 m</span></div>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">La priorità guida il volume; entrambi i limiti restano comunque rigorosi.</p>
        </section>

        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave" style={{ animationDelay: "60ms" }}>
          <h2 className="mb-5 font-display text-2xl font-semibold">02 · Obiettivo e intensità</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GOALS.map((goal) => <Chip key={goal.value} selected={params.goal === goal.value} onClick={() => patch({ goal: goal.value as Goal })} className="h-auto min-h-16 px-3 text-center text-xs leading-snug">{goal.label}</Chip>)}
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div><label htmlFor="level" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Livello</label><select id="level" className={inputClass} value={params.level} onChange={(event) => patch({ level: event.target.value as WorkoutParams["level"] })}>{LEVELS.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}</select></div>
            <div><label htmlFor="athleteType" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tipo atleta</label><select id="athleteType" className={inputClass} value={params.athleteType} onChange={(event) => patch({ athleteType: event.target.value as WorkoutParams["athleteType"] })}>{ATHLETE_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></div>
          </div>
          <div className="mt-6 rounded-[14px] bg-tile/35 p-4">
            <div className="flex items-center justify-between"><label htmlFor="rpe" className="text-sm font-semibold">Intensità percepita desiderata</label><span className="font-mono text-2xl font-bold text-pool">{params.rpe}<span className="text-sm text-muted-foreground">/10</span></span></div>
            <input id="rpe" type="range" min="1" max="10" value={params.rpe} onChange={(event) => patch({ rpe: Number(event.target.value) })} className="mt-4 h-3 w-full accent-[var(--pool)]" />
            <div className="mt-2 flex justify-between text-[10px] text-muted-foreground"><span>Molto facile</span><span>Massimale</span></div>
          </div>
        </section>

        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave" style={{ animationDelay: "100ms" }}>
          <h2 className="mb-5 font-display text-2xl font-semibold">03 · Stili e attrezzi</h2>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Stili da includere</p>
          <div className="flex flex-wrap gap-2">{STROKES.map((stroke) => <Chip key={stroke.value} selected={params.strokes.includes(stroke.value)} onClick={() => toggleStroke(stroke.value)} ariaLabel={`${stroke.label}, ${params.strokes.includes(stroke.value) ? "incluso" : "escluso"}`}><Waves className="h-4 w-4" /><span className="font-mono">{stroke.short}</span><span className="hidden sm:inline">{stroke.label}</span></Chip>)}</div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="mainStroke" className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Stile prevalente</label><select id="mainStroke" className={inputClass} value={params.mainStroke} onChange={(event) => patch({ mainStroke: event.target.value as Stroke })}>{STROKES.filter((stroke) => params.strokes.includes(stroke.value)).map((stroke) => <option key={stroke.value} value={stroke.value}>{stroke.label}</option>)}</select></div>
            <div><span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Lunghezza vasca</span><div className="grid grid-cols-2 gap-2">{([25, 50] as const).map((pool) => <Chip key={pool} selected={params.pool === pool} onClick={() => patch({ pool })} className="font-mono">{pool} m</Chip>)}</div></div>
          </div>
          <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Attrezzi disponibili</p>
          <div className="flex flex-wrap gap-2">{EQUIPMENT.map((item) => <Chip key={item.value} selected={params.equipment.includes(item.value)} onClick={() => patch({ equipment: toggle(params.equipment, item.value) as Equipment[] })}>{item.label}</Chip>)}</div>
        </section>

        <section className="rounded-[16px] border border-tile bg-deck/80 p-5 sm:p-6 animate-wave" style={{ animationDelay: "140ms" }}>
          <h2 className="mb-5 font-display text-2xl font-semibold">04 · Dettagli del coach</h2>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Focus tecnico · facoltativo</p>
          <div className="flex flex-wrap gap-2">{TECH_FOCUS.map((focus) => <Chip key={focus.value} selected={params.techFocus.includes(focus.value)} onClick={() => patch({ techFocus: toggle(params.techFocus, focus.value) as TechFocus[] })}>{focus.label}</Chip>)}</div>
          <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Limitazioni</p>
          <div className="flex flex-wrap gap-2">{LIMITATIONS.map((limitation) => <Chip key={limitation.value} selected={params.limitations.includes(limitation.value)} onClick={() => patch({ limitations: toggle(params.limitations, limitation.value) as Limitation[] })}>{limitation.label}</Chip>)}</div>
        </section>

        <div className="sticky bottom-24 z-20 rounded-[16px] border border-pool/40 bg-abyss/95 p-3 shadow-glow lg:bottom-4">
          <LaneLine className="mb-3 px-2" />
          <button type="button" onClick={generate} disabled={busy} className="flex min-h-16 w-full items-center justify-center gap-3 rounded-[14px] bg-pool px-6 font-display text-2xl font-bold tracking-wide text-abyss transition-colors hover:bg-pool-light disabled:opacity-60">
            <Sparkles className="h-6 w-6" />{busy ? "Preparo la corsia…" : "Genera il mio allenamento"}<ArrowRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
