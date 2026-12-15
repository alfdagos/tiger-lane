import { generateWorkout } from "./generator";
import type {
  AppState,
  AthleteProfile,
  CompletedSession,
  Goal,
  Lap,
  PlanDay,
  Stroke,
  TrainingPlan,
  WorkoutParams,
  Zone,
} from "./types";

const isoDaysAgo = (days: number) => {
  const date = new Date();
  date.setHours(11, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date.toISOString();
};

const isoDaysAhead = (days: number) => {
  const date = new Date();
  date.setHours(11, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

function makeLaps(distance: number, stroke: Stroke, pace: number): Lap[] {
  const count = Math.max(4, Math.min(16, Math.round(distance / 200)));
  return Array.from({ length: count }, (_, index) => {
    const timeSec = pace * 2 + (index % 3) * 2 - 2;
    const strokeCount = 34 + (index % 4);
    return { index: index + 1, timeSec, stroke, strokeCount, swolf: Math.round(timeSec + strokeCount) };
  });
}

interface SessionSeed {
  days: number;
  title: string;
  goal: Goal;
  distance: number;
  durationMin: number;
  rpe: number;
  stroke: Stroke;
  source?: CompletedSession["source"];
  zones: [number, number, number, number, number];
}

function makeSession(seed: SessionSeed, index: number): CompletedSession {
  const zoneMeters = {
    1: seed.zones[0],
    2: seed.zones[1],
    3: seed.zones[2],
    4: seed.zones[3],
    5: seed.zones[4],
  } as Record<Zone, number>;
  return {
    id: `session-demo-${index + 1}`,
    title: seed.title,
    goal: seed.goal,
    date: isoDaysAgo(seed.days),
    durationSec: seed.durationMin * 60,
    distance: seed.distance,
    rpe: seed.rpe,
    laps: makeLaps(seed.distance, seed.stroke, seed.durationMin * 60 / (seed.distance / 100) / 2),
    source: seed.source ?? "generated",
    zoneMeters,
    strokeMeters: { [seed.stroke]: Math.round(seed.distance * 0.78), DO: Math.round(seed.distance * 0.12), RA: Math.round(seed.distance * 0.1) },
    notes: index === 0 ? "Buone sensazioni, ultima serie in crescita." : undefined,
  };
}

export function createSampleProfile(): AthleteProfile {
  return {
    name: "Giulia",
    level: "intermedio",
    type: "master",
    goal: "soglia",
    pool: 25,
    strokes: ["SL", "DO", "RA", "DF", "MX"],
    equipment: ["pinne", "palette", "pullbuoy", "tavoletta", "snorkel"],
    cssPer100: 102,
    css400: 448,
    css200: 244,
    cssHistory: [
      { date: isoDaysAgo(105).slice(0, 10), value: 110 },
      { date: isoDaysAgo(75).slice(0, 10), value: 107 },
      { date: isoDaysAgo(45).slice(0, 10), value: 104 },
      { date: isoDaysAgo(15).slice(0, 10), value: 102 },
    ],
    records: { 50: 32.4, 100: 72.8, 200: 158, 400: 342, 1500: 1398 },
  };
}

export function createDefaultParams(profile = createSampleProfile()): WorkoutParams {
  return {
    durationMin: 60,
    maxDistance: 3000,
    lock: "duration",
    goal: profile.goal,
    level: profile.level,
    athleteType: profile.type,
    rpe: 6,
    strokes: profile.strokes,
    mainStroke: "SL",
    equipment: profile.equipment,
    pool: profile.pool === "ow" ? 25 : profile.pool,
    techFocus: [],
    limitations: [],
    cssPer100: profile.cssPer100,
    seed: 42,
  };
}

function makePlans(): TrainingPlan[] {
  const endurance: PlanDay[] = Array.from({ length: 12 }, (_, index) => {
    const week = Math.floor(index / 3);
    return {
      date: isoDaysAhead(2 + week * 7 + (index % 3) * 2),
      title: week === 3 ? "Test e scarico" : `Resistenza W${week + 1}.${(index % 3) + 1}`,
      goal: index % 3 === 1 ? "tecnica" : "resistenza",
      distance: 2200 + week * 250 + (index % 3) * 150,
      zone: week === 3 ? 1 : 2,
    };
  });
  const threshold: PlanDay[] = Array.from({ length: 12 }, (_, index) => {
    const week = Math.floor(index / 2);
    return {
      date: isoDaysAhead(34 + index * 3),
      title: `Soglia W${week + 1}.${(index % 2) + 1}`,
      goal: index % 2 === 0 ? "soglia" : "gara",
      distance: 2400 + week * 150,
      zone: index % 2 === 0 ? 3 : 4,
    };
  });
  return [
    { id: "plan-endurance", name: "4 settimane · Resistenza", weeks: 4, startDate: endurance[0]?.date ?? isoDaysAhead(2), days: endurance },
    { id: "plan-threshold", name: "6 settimane · Soglia", weeks: 6, startDate: threshold[0]?.date ?? isoDaysAhead(34), days: threshold },
  ];
}

export function createSampleState(): AppState {
  const profile = createSampleProfile();
  const workout = {
    ...generateWorkout({ ...createDefaultParams(profile), maxDistance: 2800, durationMin: 65, lock: "distance" as const }),
    id: "workout-demo-today",
    title: "Soglia in controllo · SL",
    saved: true,
    favorite: true,
  };
  const seeds: SessionSeed[] = [
    { days: 0, title: "Soglia 8 × 100", goal: "soglia", distance: 2800, durationMin: 58, rpe: 7, stroke: "SL", zones: [300, 500, 1600, 300, 100] },
    { days: 1, title: "Tecnica e subacquee", goal: "tecnica", distance: 2200, durationMin: 50, rpe: 4, stroke: "SL", source: "manual", zones: [500, 1200, 400, 100, 0] },
    { days: 3, title: "Fondo progressivo", goal: "resistenza", distance: 3200, durationMin: 66, rpe: 6, stroke: "SL", zones: [300, 2100, 700, 100, 0] },
    { days: 6, title: "Ritmo gara 50", goal: "gara", distance: 2500, durationMin: 55, rpe: 8, stroke: "SL", source: "garmin", zones: [400, 600, 700, 600, 200] },
    { days: 10, title: "Misti completi", goal: "tecnica", distance: 2400, durationMin: 54, rpe: 5, stroke: "MX", zones: [400, 1300, 600, 100, 0] },
    { days: 15, title: "Aerobico continuo", goal: "resistenza", distance: 3000, durationMin: 62, rpe: 5, stroke: "SL", source: "strava", zones: [300, 2300, 400, 0, 0] },
    { days: 22, title: "Sprint e recupero", goal: "sprint", distance: 1800, durationMin: 45, rpe: 8, stroke: "SL", zones: [400, 500, 300, 350, 250] },
    { days: 32, title: "Scarico rigenerante", goal: "recupero", distance: 1600, durationMin: 40, rpe: 3, stroke: "SL", source: "manual", zones: [1000, 600, 0, 0, 0] },
  ];
  return {
    version: 1,
    profile,
    workouts: [workout],
    sessions: seeds.map(makeSession),
    plans: makePlans(),
    settings: { theme: "dark", units: "m" },
    todayWorkoutId: workout.id,
  };
}
