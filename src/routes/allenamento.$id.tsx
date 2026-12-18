import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, FileDown, Play, RefreshCw, Save, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLane } from "@/components/lane/LaneProvider";
import { SetCard } from "@/components/lane/SetCard";
import { IntensityBar, LaneLine, LaneLogo, Metric, ZoneBadge } from "@/components/lane/signature";
import { drillById } from "@/lib/lane/drills";
import { fmtDist, fmtDuration, fmtTime } from "@/lib/lane/format";
import { goalLabel, STROKES, ZONES } from "@/lib/lane/labels";
import { recalculateWorkout, regenerateWorkoutBlock, workoutValidationError } from "@/lib/lane/generator";
import type { Stroke, WorkoutSet, Zone } from "@/lib/lane/types";

export const Route = createFileRoute("/allenamento/$id")({
  head: () => ({ meta: [
    { title: "Scheda allenamento – TIGER LANE" },
    { name: "description", content: "Blocchi, serie, ripartenze, drill e intensità del tuo allenamento di nuoto personalizzato." },
    { property: "og:title", content: "La tua scheda in corsia – TIGER LANE" },
    { property: "og:description", content: "Controlla ogni ripetuta e porta l'allenamento in Modalità Vasca." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WorkoutDetailPage,
});

const fieldClass = "min-h-12 w-full rounded-[12px] border border-tile bg-background px-3 text-sm text-foreground";

function WorkoutDetailPage() {
  const { id } = Route.useParams();
  const { state, updateWorkout } = useLane();
  const workout = state.workouts.find((item) => item.id === id);
  const [drillId, setDrillId] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ blockId: string; set: WorkoutSet } | null>(null);
  const drill = drillId ? drillById(drillId) : undefined;

  if (!workout) {
    return <div className="relative overflow-hidden rounded-[18px] border border-tile bg-deck p-10 text-center"><div className="caustics absolute inset-0" /><div className="relative"><h1 className="font-display text-4xl">Scheda non trovata</h1><p className="mt-3 text-sm text-muted-foreground">Potrebbe essere stata eliminata da questo dispositivo.</p><Link to="/genera" className="mt-6 inline-flex min-h-12 items-center rounded-[14px] bg-pool px-6 font-bold text-abyss">Genera un allenamento</Link></div></div>;
  }

  const share = async () => {
    const notation = workout.blocks.map((block) => `${block.title}\n${block.sets.map((set) => `${set.reps}×${set.distance} ${set.stroke} @ ${fmtTime(set.sendOff)} Z${set.zone}`).join("\n")}`).join("\n\n");
    const text = `${workout.title}\n${workout.totalDistance} m · ${fmtDuration(workout.estDurationSec)}\n\n${notation}\n\nCreato con TIGER LANE – Swim Coach`;
    try {
      if (navigator.share) await navigator.share({ title: workout.title, text });
      else { await navigator.clipboard.writeText(text); toast.success("Scheda copiata negli appunti"); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast.error("Condivisione non riuscita");
    }
  };

  const saveEdit = () => {
    if (!editing) return;
    const candidate = recalculateWorkout({
      ...workout,
      blocks: workout.blocks.map((block) => block.id === editing.blockId ? { ...block, sets: block.sets.map((set) => set.id === editing.set.id ? editing.set : set) } : block),
    });
    const error = workoutValidationError(candidate);
    if (error) { toast.error(error); return; }
    updateWorkout(candidate);
    setEditing(null);
    toast.success("Serie aggiornata");
  };

  const exportPdf = () => {
    const previousTitle = document.title;
    document.title = `${workout.title} - TIGER LANE`;
    try {
      window.print();
    } finally {
      document.title = previousTitle;
    }
  };

  return (
    <div className="mx-auto max-w-5xl workout-print-scope">
      <div className="workout-print-brand">
        <LaneLogo />
        <span className="workout-print-caption">Scheda allenamento</span>
      </div>
      <Link
        to="/allenamenti"
        className="workout-back-link mb-5 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-pool"
      >
        <ArrowLeft className="h-4 w-4" />
        Tutti gli allenamenti
      </Link>
      <header
        className="workout-overview relative overflow-hidden rounded-[18px] border border-pool/30 bg-deck p-5 shadow-glow sm:p-7 animate-wave"
      >
        <div className="caustics absolute inset-0 opacity-40" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[11px] uppercase tracking-widest text-pool">{goalLabel(workout.params.goal)}</span><ZoneBadge zone={workout.blocks.find((block) => block.kind === "main")?.sets[0]?.zone ?? 2} showLabel /></div>
          <h1 className="mt-4 font-display text-5xl font-bold leading-none sm:text-6xl">{workout.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">Vasca {workout.params.pool} m · RPE target {workout.params.rpe}/10 · CSS {fmtTime(workout.params.cssPer100)}/100m</p>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:max-w-xl"><Metric label="Totale" value={fmtDist(workout.totalDistance, state.settings.units)} /><Metric label="Durata stimata" value={fmtDuration(workout.estDurationSec)} /><Metric label="Carico" value={String(workout.load)} detail="punti" /></div>
          <div className="workout-intensity mt-6"><IntensityBar workout={workout} /></div>
          <div className="workout-actions mt-6 grid grid-cols-2 gap-2 sm:flex">
            <Link to="/vasca/$id" params={{ id: workout.id }} className="col-span-2 inline-flex min-h-14 items-center justify-center gap-2 rounded-[14px] bg-pool px-6 font-display text-xl font-bold text-abyss hover:bg-pool-light sm:flex-1"><Play className="h-5 w-5" fill="currentColor" />Avvia</Link>
            <button type="button" onClick={() => { updateWorkout({ ...workout, saved: !workout.saved }); toast.success(workout.saved ? "Rimosso dalle schede salvate" : "Scheda salvata"); }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-tile bg-tile/30 px-4 text-sm font-semibold">{workout.saved ? <Check className="h-4 w-4 text-kelp" /> : <Save className="h-4 w-4" />}{workout.saved ? "Salvata" : "Salva"}</button>
            <button type="button" onClick={share} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-tile bg-tile/30 px-4 text-sm font-semibold"><Share2 className="h-4 w-4" />Condividi</button>
            <button
              type="button"
              onClick={exportPdf}
              className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-[12px] border border-pool/50 bg-pool/10 px-4 text-sm font-semibold text-pool-light hover:bg-pool/20 sm:col-span-1"
            >
              <FileDown className="h-4 w-4" />
              Esporta PDF
            </button>
          </div>
        </div>
      </header>

      <div className="workout-blocks mt-8 space-y-7">
        {workout.blocks.map((block, blockIndex) => (
          <section key={block.id} className="workout-block animate-wave" style={{ animationDelay: `${blockIndex * 60}ms` }}>
            <div className="mb-3 flex items-end justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-widest text-pool">Blocco {String(blockIndex + 1).padStart(2, "0")}</p><h2 className="mt-1 font-display text-3xl font-semibold">{block.title}</h2></div><div className="flex items-center gap-3"><span className="font-mono text-xs text-muted-foreground">{block.sets.reduce((sum, set) => sum + set.reps * set.distance, 0).toLocaleString("it-IT")} m</span><button type="button" onClick={() => { const regenerated = regenerateWorkoutBlock(workout, block.id); if (regenerated === workout) { toast.error("Nessuna variante compatibile con i limiti attuali"); return; } updateWorkout(regenerated); toast.success(`${block.title} rigenerato`); }} className="flex min-h-11 items-center gap-2 rounded-[12px] border border-tile px-3 text-xs text-muted-foreground hover:border-pool hover:text-pool" aria-label={`Rigenera ${block.title}`}><RefreshCw className="h-4 w-4" /><span className="hidden sm:inline">Rigenera</span></button></div></div>
            <LaneLine className="mb-3 opacity-60" />
            <div className="space-y-3">{block.sets.map((set) => <SetCard key={set.id} set={set} pool={workout.params.pool} units={state.settings.units} onDrill={setDrillId} onEdit={() => setEditing({ blockId: block.id, set: { ...set } })} />)}</div>
          </section>
        ))}
      </div>

      <section className="workout-legend mt-9 rounded-[16px] border border-tile bg-deck/60 p-5">
        <h2 className="font-display text-2xl">Leggere la scheda</h2>
        <div className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <p><strong className="font-mono text-pool-light">4 × 100 SL</strong><br />Quattro ripetute da 100 metri a stile libero.</p>
          <p><strong className="font-mono text-pool-light">@ 1:50</strong><br />Ripartenza ogni 1 minuto e 50 secondi.</p>
          <p><strong className="font-mono text-pool-light">Z1–Z5</strong><br />Dal recupero facile alla massima velocità.</p>
          <p><strong className="font-mono text-pool-light">25 drill / 25 nuotato</strong><br />Alterna tecnica e stile completo in ogni 50.</p>
        </div>
      </section>

      <Dialog open={Boolean(drill)} onOpenChange={(open) => { if (!open) setDrillId(null); }}>
        <DialogContent className="border-tile bg-deck text-foreground sm:rounded-[18px]"><DialogHeader><DialogTitle className="font-display text-3xl uppercase tracking-wide">{drill?.name}</DialogTitle><DialogDescription className="text-pool">{drill ? `${drill.stroke} · ${drill.focus.join(" · ")}` : "Glossario drill"}</DialogDescription></DialogHeader><p className="text-base leading-relaxed text-muted-foreground">{drill?.description}</p><div className="rounded-[14px] border border-tile bg-background/50 p-4 text-sm"><strong className="text-pool-light">Consiglio del coach:</strong><p className="mt-1 text-muted-foreground">Esegui il drill senza forzare. Se perdi l’allineamento, riduci la velocità e ritrova la sensazione.</p></div></DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-tile bg-deck text-foreground sm:rounded-[18px]"><DialogHeader><DialogTitle className="font-display text-3xl uppercase">Modifica serie</DialogTitle><DialogDescription>I limiti di distanza e durata restano attivi.</DialogDescription></DialogHeader>
          {editing && <div className="grid grid-cols-2 gap-4">
            <label className="text-xs font-semibold">Ripetute<input type="number" min="1" max="100" value={editing.set.reps} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, reps: Math.max(1, Number(event.target.value)) } })} className={`${fieldClass} mt-2 font-mono`} /></label>
            <label className="text-xs font-semibold">Distanza (m)<input type="number" min={workout.params.pool} step={workout.params.pool} value={editing.set.distance} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, distance: Math.max(workout.params.pool, Number(event.target.value)) } })} className={`${fieldClass} mt-2 font-mono`} /></label>
            <label className="text-xs font-semibold">Stile<select value={editing.set.stroke} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, stroke: event.target.value as Stroke } })} className={`${fieldClass} mt-2`}>{STROKES.map((stroke) => <option key={stroke.value} value={stroke.value}>{stroke.label}</option>)}</select></label>
            <label className="text-xs font-semibold">Zona<select value={editing.set.zone} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, zone: Number(event.target.value) as Zone } })} className={`${fieldClass} mt-2`}>{([1, 2, 3, 4, 5] as Zone[]).map((zone) => <option key={zone} value={zone}>Z{zone} · {ZONES[zone].label}</option>)}</select></label>
            <label className="text-xs font-semibold">Ripartenza (sec)<input type="number" min="5" step="5" value={editing.set.sendOff} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, sendOff: Math.max(5, Number(event.target.value)) } })} className={`${fieldClass} mt-2 font-mono`} /></label>
            <label className="text-xs font-semibold">Recupero (sec)<input type="number" min="0" step="5" value={editing.set.restSec} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, restSec: Math.max(0, Number(event.target.value)) } })} className={`${fieldClass} mt-2 font-mono`} /></label>
            <label className="col-span-2 text-xs font-semibold">Note<textarea value={editing.set.notes ?? ""} onChange={(event) => setEditing({ ...editing, set: { ...editing.set, notes: event.target.value } })} className={`${fieldClass} mt-2 min-h-24 py-3`} /></label>
            <button type="button" onClick={saveEdit} className="col-span-2 min-h-14 rounded-[14px] bg-pool font-display text-xl font-bold text-abyss">Salva modifiche</button>
          </div>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
