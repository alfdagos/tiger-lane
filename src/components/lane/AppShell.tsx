import type { ReactNode } from "react";
import { CalendarDays, ChartNoAxesColumnIncreasing, CircleUserRound, Home, Plus, SwatchBook } from "lucide-react";
import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useLane } from "./LaneProvider";
import { LaneLogo } from "./signature";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/genera", label: "Genera", icon: Plus },
  { to: "/allenamenti", label: "Allenamenti", icon: CalendarDays },
  { to: "/progressi", label: "Progressi", icon: ChartNoAxesColumnIncreasing },
  { to: "/profilo", label: "Profilo", icon: CircleUserRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { state } = useLane();
  const immersive = pathname.startsWith("/vasca/") || pathname === "/onboarding";
  if (immersive) return <>{children}</>;

  return (
    <div className="min-h-screen bg-background bg-tiles">
      <a href="#contenuto" className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-lg bg-pool px-4 py-2 font-semibold text-abyss focus:translate-y-0">Vai al contenuto</a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-tile bg-background/95 px-5 py-7 lg:flex">
        <LaneLogo />
        <div className="my-8 h-px bg-tile" />
        <nav className="flex flex-col gap-2" aria-label="Navigazione principale">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              activeProps={{ className: "border-pool/50 bg-pool/10 text-pool-light shadow-glow" }}
              inactiveProps={{ className: "border-transparent text-muted-foreground hover:bg-tile/50 hover:text-foreground" }}
              className="flex min-h-12 items-center gap-3 rounded-[14px] border px-4 text-sm font-semibold transition-colors"
            >
              <Icon className="h-5 w-5" />{label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <Link to="/design-system" className="mb-5 flex items-center gap-2 px-2 text-xs text-muted-foreground hover:text-pool">
            <SwatchBook className="h-4 w-4" /> Design system
          </Link>
          <div className="rounded-[14px] border border-tile bg-deck p-4">
            <p className="text-xs text-muted-foreground">Atleta</p>
            <p className="mt-1 font-display text-xl font-semibold">{state.profile?.name ?? "Ospite"}</p>
            <p className="mt-1 font-mono text-xs text-pool">CSS {state.profile ? `${Math.floor(state.profile.cssPer100 / 60)}:${String(state.profile.cssPer100 % 60).padStart(2, "0")}` : "—"}/100m</p>
          </div>
        </div>
      </aside>
      <div className="lg:pl-60">
        <header className="flex h-20 items-center justify-between border-b border-tile/70 bg-background/90 px-5 lg:hidden">
          <LaneLogo />
          <Link to="/profilo" aria-label="Apri profilo" className="flex h-11 w-11 items-center justify-center rounded-full border border-tile bg-deck text-pool">
            <CircleUserRound className="h-5 w-5" />
          </Link>
        </header>
        <main id="contenuto" className="mx-auto w-full max-w-[1320px] px-4 pb-32 pt-7 sm:px-7 sm:pt-10 lg:px-10 lg:pb-12">
          {children}
        </main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-tile bg-background/95 px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden" aria-label="Navigazione principale mobile">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/" }}
            activeProps={{ className: "text-pool" }}
            inactiveProps={{ className: "text-muted-foreground" }}
            className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium", to === "/genera" && "relative")}
          >
            <span className={cn("flex h-8 w-12 items-center justify-center rounded-full", to === "/genera" && "bg-pool text-abyss")}>
              <Icon className="h-5 w-5" strokeWidth={to === "/genera" ? 2.5 : 2} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
