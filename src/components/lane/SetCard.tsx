import { Info, Pencil, Repeat2 } from "lucide-react";
import { drillById } from "@/lib/lane/drills";
import { fmtDist, fmtTime } from "@/lib/lane/format";
import { equipmentLabel } from "@/lib/lane/labels";
import type { PoolLength, Settings, WorkoutSet } from "@/lib/lane/types";
import { ZoneBadge } from "./signature";

export function SetCard({ set, pool, units = "m", onEdit, onDrill, live = false }: {
  set: WorkoutSet;
  pool: PoolLength;
  units?: Settings["units"];
  onEdit?: () => void;
  onDrill?: (drillId: string) => void;
  live?: boolean;
}) {
  const drill = set.drillId ? drillById(set.drillId) : undefined;
  const total = set.reps * set.distance;
  const laps = Math.round(set.distance / pool);
  return (
    <article className="workout-set-card group rounded-[14px] border border-tile bg-deck p-4 transition-colors hover:border-pool/35 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="font-mono text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {set.reps} <span className="text-pool">×</span> {set.distance} <span className="text-pool-light">{set.stroke}</span>
              <span className="ml-2 font-normal text-muted-foreground">@ {fmtTime(set.sendOff)}</span>
              <span className="workout-print-rest">Rec. {set.restSec}″</span>
            </p>
            <ZoneBadge zone={set.zone} />
          </div>
          <div className="workout-set-meta mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="font-mono text-pool-light">{fmtDist(total, units)}</span>
            <span className="inline-flex items-center gap-1"><Repeat2 className="h-3.5 w-3.5" />{laps} {laps === 1 ? "vasca" : "vasche"} / rip.</span>
            <span>Rip. {set.restSec}″</span>
          </div>
        </div>
        {onEdit && !live && (
          <button type="button" onClick={onEdit} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-tile text-muted-foreground hover:border-pool hover:text-pool" aria-label="Modifica serie">
            <Pencil className="h-4 w-4" />
          </button>
        )}
      </div>
      {(set.equipment.length > 0 || drill || set.notes) && (
        <div className="mt-3 border-t border-tile/80 pt-3">
          {set.equipment.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {set.equipment.map((item) => <span key={item} className="rounded-md bg-tile/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-pool-light">{equipmentLabel(item)}</span>)}
            </div>
          )}
          {drill && (
            <>
              <button type="button" onClick={() => onDrill?.(drill.id)} className="flex items-center gap-2 text-left text-sm font-semibold text-pool hover:text-pool-light">
                <Info className="h-4 w-4 shrink-0" />{drill.name}<span className="text-xs font-normal text-muted-foreground">· apri glossario</span>
              </button>
              <p className="workout-print-drill">{drill.name}</p>
            </>
          )}
          {set.notes && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{set.notes}</p>}
        </div>
      )}
    </article>
  );
}
