import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight, Waves } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { fmtDist } from "@/lib/lane/format";
import { ZONES } from "@/lib/lane/labels";
import type { Settings, Workout, Zone } from "@/lib/lane/types";

export function LaneLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group inline-flex items-center gap-3" aria-label="TIGER LANE, vai alla Home">
      <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[12px] border border-pool/50 bg-abyss text-pool shadow-glow">
        <Waves className="h-5 w-5" strokeWidth={2.4} />
        <span className="absolute inset-x-1 bottom-1 h-0.5 bg-lane-red" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[24px] font-bold tracking-[0.06em] text-foreground">TIGER LANE</span>
          <span className="block text-[9px] font-semibold uppercase tracking-[0.28em] text-pool">Swim Coach</span>
        </span>
      )}
    </Link>
  );
}

export function LaneLine({ progress, className }: { progress?: number; className?: string }) {
  const segments = Array.from({ length: 24 });
  const visible = progress === undefined ? 24 : Math.round(Math.max(0, Math.min(1, progress)) * 24);
  return (
    <div
      className={cn("flex h-2.5 w-full items-center gap-[3px] overflow-hidden", className)}
      role={progress === undefined ? "separator" : "progressbar"}
      aria-valuenow={progress === undefined ? undefined : Math.round(progress * 100)}
      aria-valuemin={progress === undefined ? undefined : 0}
      aria-valuemax={progress === undefined ? undefined : 100}
      aria-label={progress === undefined ? undefined : "Avanzamento"}
    >
      {segments.map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-full min-w-1 flex-1 rounded-full transition-opacity duration-500",
            index < 2 || index > 21 ? "bg-lane-red" : index % 2 === 0 ? "bg-pool" : "bg-chlorine",
            index >= visible && "opacity-15",
          )}
        />
      ))}
    </div>
  );
}

export function TMark({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none flex flex-col items-center", className)}>
      <span className="h-12 w-1 bg-pool/45" />
      <span className="h-1 w-16 bg-pool/45" />
    </div>
  );
}

const ZONE_CLASS: Record<Zone, string> = {
  1: "border-kelp/40 bg-kelp/10 text-kelp",
  2: "border-pool-light/40 bg-pool-light/10 text-pool-light",
  3: "border-pool/40 bg-pool/10 text-pool",
  4: "border-lane-yellow/40 bg-lane-yellow/10 text-lane-yellow",
  5: "border-lane-red/40 bg-lane-red/10 text-lane-red",
};
const ZONE_BAR: Record<Zone, string> = {
  1: "bg-kelp",
  2: "bg-pool-light",
  3: "bg-pool",
  4: "bg-lane-yellow",
  5: "bg-lane-red",
};

export function ZoneBadge({ zone, showLabel = false }: { zone: Zone; showLabel?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold", ZONE_CLASS[zone])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", ZONE_BAR[zone])} />
      Z{zone}{showLabel ? ` · ${ZONES[zone].label}` : ""}
    </span>
  );
}

export function IntensityBar({ workout }: { workout: Workout }) {
  const sets = workout.blocks.flatMap((block) => block.sets);
  return (
    <div>
      <div className="flex h-4 w-full gap-[3px] overflow-hidden rounded-full bg-tile/60" role="img" aria-label="Distribuzione dell'intensità per distanza">
        {sets.map((set) => (
          <span
            key={set.id}
            className={cn("h-full min-w-[3px] transition-all duration-700", ZONE_BAR[set.zone])}
            style={{ width: `${(set.reps * set.distance / Math.max(1, workout.totalDistance)) * 100}%` }}
            title={`${set.reps} × ${set.distance} m, zona ${set.zone}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        {([1, 2, 3, 4, 5] as Zone[]).map((zone) => (
          <span key={zone} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className={cn("h-2 w-2 rounded-full", ZONE_BAR[zone])} /> Z{zone} {ZONES[zone].label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PaceClock({ seconds, className, label }: { seconds: number; className?: string; label?: string }) {
  const angle = (seconds % 60) * 6;
  const radians = (angle - 90) * (Math.PI / 180);
  const handX = 100 + Math.cos(radians) * 70;
  const handY = 100 + Math.sin(radians) * 70;
  return (
    <div className={cn("relative aspect-square w-full max-w-[260px]", className)}>
      <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={`Pace clock: ${seconds} secondi`}>
        <circle cx="100" cy="100" r="94" fill="var(--deck)" stroke="var(--tile)" strokeWidth="2" />
        <circle cx="100" cy="100" r="79" fill="none" stroke="var(--pool)" strokeOpacity="0.15" />
        {Array.from({ length: 60 }, (_, index) => (
          <line
            key={index}
            x1="100"
            y1={index % 5 === 0 ? "12" : "16"}
            x2="100"
            y2={index % 5 === 0 ? "25" : "21"}
            stroke={index % 15 === 0 ? "var(--lane-red)" : index % 5 === 0 ? "var(--chlorine)" : "var(--pool)"}
            strokeOpacity={index % 5 === 0 ? 0.9 : 0.45}
            strokeWidth={index % 5 === 0 ? 2.2 : 1}
            transform={`rotate(${index * 6} 100 100)`}
          />
        ))}
        <line x1="100" y1="100" x2={handX} y2={handY} stroke="var(--lane-red)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="100" r="6" fill="var(--lane-red)" />
        <text x="100" y="142" textAnchor="middle" fill="var(--chlorine)" fontFamily="JetBrains Mono, monospace" fontSize="18" fontWeight="700">
          {String(seconds % 60).padStart(2, "0")}
        </text>
      </svg>
      {label && <span className="absolute inset-x-0 top-[22%] text-center font-display text-sm font-semibold tracking-widest text-pool">{label}</span>}
    </div>
  );
}

export function WeeklyRing({ meters, target = 12000 }: { meters: number; target?: number }) {
  const progress = Math.max(0, Math.min(1, meters / target));
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" role="img" aria-label={`${meters} metri su obiettivo ${target}`}>
        <circle cx="90" cy="90" r={radius} fill="none" stroke="var(--tile)" strokeWidth="13" />
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="var(--pool)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className="transition-all duration-1000"
        />
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="90" y1="5" x2="90" y2="11" stroke="var(--pool-light)" strokeOpacity="0.35" transform={`rotate(${index * 30} 90 90)`} />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl font-bold tracking-tighter text-foreground">{meters.toLocaleString("it-IT")}</span>
        <span className="mt-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">di {(target / 1000).toLocaleString("it-IT")} km</span>
      </div>
    </div>
  );
}

export function Chip({ selected, children, onClick, ariaLabel, className }: {
  selected?: boolean;
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border px-4 py-2.5 text-sm font-semibold transition-all",
        selected ? "border-pool bg-pool/10 text-pool-light shadow-glow" : "border-tile bg-deck text-muted-foreground hover:border-pool/40 hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function PageHeader({ eyebrow, title, description, action }: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-7 flex items-end justify-between gap-4 animate-wave">
      <div>
        <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-pool">{eyebrow}</p>
        <h1 className="font-display text-4xl font-bold leading-none tracking-wide text-foreground sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function Metric({ label, value, detail, accent = false }: { label: string; value: string; detail?: string; accent?: boolean }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-tile bg-deck/70 p-3 sm:p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className={cn("mt-2 font-mono text-[clamp(0.9rem,2.8vw,1.25rem)] font-bold tracking-tight", accent ? "text-pool" : "text-foreground")}>{value}</p>
      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="font-display text-2xl font-semibold tracking-wide">{children}</h2>
      {action}
    </div>
  );
}

export function TextLink({ to, children }: { to: "/allenamenti" | "/genera" | "/progressi"; children: ReactNode }) {
  return <Link to={to} className="inline-flex items-center gap-1 text-xs font-semibold text-pool hover:text-pool-light">{children}<ArrowUpRight className="h-3.5 w-3.5" /></Link>;
}

export function distanceStyle(meters: number, units: Settings["units"]): CSSProperties {
  return { fontVariantNumeric: "tabular-nums", fontFamily: "var(--font-mono)", content: `"${fmtDist(meters, units)}"` };
}
