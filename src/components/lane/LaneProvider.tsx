import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { createSampleState } from "@/lib/lane/sample";
import type { AppState, AthleteProfile, CompletedSession, Settings, Workout } from "@/lib/lane/types";

const STORAGE_KEY = "lane-swim-coach-v1";

interface LaneContextValue {
  state: AppState;
  hydrated: boolean;
  updateProfile: (profile: AthleteProfile) => void;
  updateSettings: (settings: Settings) => void;
  addWorkout: (workout: Workout) => void;
  updateWorkout: (workout: Workout) => void;
  deleteWorkout: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setTodayWorkout: (id: string) => void;
  completeSession: (session: CompletedSession) => void;
  resetDemo: () => void;
}

const LaneContext = createContext<LaneContextValue | null>(null);

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return (
    candidate.version === 1 &&
    Array.isArray(candidate.workouts) &&
    Array.isArray(candidate.sessions) &&
    Array.isArray(candidate.plans) &&
    typeof candidate.settings === "object"
  );
}

export function LaneProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({ version: 1, profile: null, workouts: [], sessions: [], plans: [], settings: { theme: "dark", units: "m" } });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      setState(createSampleState());
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isAppState(parsed)) setState(parsed);
      }
    } catch {
      setState(createSampleState());
      // A corrupted or unavailable local store should never block the coach.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private browsing or a full quota: keep the in-memory session usable.
    }
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.classList.toggle("light", state.settings.theme === "light");
    document.documentElement.classList.toggle("dark", state.settings.theme === "dark");
    document.documentElement.style.colorScheme = state.settings.theme;
  }, [state.settings.theme]);

  const value = useMemo<LaneContextValue>(() => ({
    state,
    hydrated,
    updateProfile: (profile) => setState((current) => ({ ...current, profile })),
    updateSettings: (settings) => setState((current) => ({ ...current, settings })),
    addWorkout: (workout) => setState((current) => ({
      ...current,
      workouts: [workout, ...current.workouts.filter((item) => item.id !== workout.id)],
      todayWorkoutId: workout.id,
    })),
    updateWorkout: (workout) => setState((current) => ({
      ...current,
      workouts: current.workouts.some((item) => item.id === workout.id)
        ? current.workouts.map((item) => (item.id === workout.id ? workout : item))
        : [workout, ...current.workouts],
    })),
    deleteWorkout: (id) => setState((current) => {
      const next = { ...current, workouts: current.workouts.filter((workout) => workout.id !== id) };
      if (current.todayWorkoutId === id) delete next.todayWorkoutId;
      return next;
    }),
    toggleFavorite: (id) => setState((current) => ({
      ...current,
      workouts: current.workouts.map((workout) => workout.id === id ? { ...workout, favorite: !workout.favorite } : workout),
    })),
    setTodayWorkout: (id) => setState((current) => ({ ...current, todayWorkoutId: id })),
    completeSession: (session) => setState((current) => ({
      ...current,
      sessions: [session, ...current.sessions.filter((item) => item.id !== session.id)],
    })),
    resetDemo: () => setState(createSampleState()),
  }), [state, hydrated]);

  return <LaneContext.Provider value={value}>{hydrated ? children : <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-abyss text-pool"><p className="font-display text-5xl font-bold tracking-widest">TIGER LANE</p><div className="h-1 w-44 rounded-full bg-pool" /><p role="status" className="text-sm text-pool-light">Preparo la tua corsia…</p></div>}</LaneContext.Provider>;
}

export function useLane(): LaneContextValue {
  const context = useContext(LaneContext);
  if (!context) throw new Error("useLane deve essere usato dentro LaneProvider");
  return context;
}
