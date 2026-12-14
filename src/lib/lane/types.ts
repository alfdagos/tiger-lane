// LANE data model. Plain serializable types, ready for a future backend / file import.
export type Stroke = "SL" | "DO" | "RA" | "DF" | "MX";
export type Zone = 1 | 2 | 3 | 4 | 5;
export type Equipment = "pinne" | "palette" | "pullbuoy" | "tavoletta" | "snorkel" | "elastico";
export type PoolLength = 25 | 50;
export type HomePool = 25 | 50 | "ow";
export type Level = "principiante" | "intermedio" | "avanzato" | "agonista";
export type AthleteType = "amatoriale" | "fitness" | "master" | "triatleta" | "agonistico";
export type Goal =
  | "resistenza"
  | "soglia"
  | "sprint"
  | "gara"
  | "tecnica"
  | "recupero"
  | "fitness"
  | "triathlon";
export type TechFocus = "virate" | "subacquee" | "respirazione" | "gambe" | "presa";
export type Limitation = "spalle" | "ginocchia" | "no_delfino";
export type RecordDistance = 50 | 100 | 200 | 400 | 1500;
export type SessionSource = "manual" | "generated" | "strava" | "garmin" | "apple" | "file";

export interface AthleteProfile {
  name: string;
  level: Level;
  type: AthleteType;
  goal: Goal;
  pool: HomePool;
  strokes: Stroke[];
  equipment: Equipment[];
  /** Critical Swim Speed pace, seconds per 100 m. */
  cssPer100: number;
  css400?: number;
  css200?: number;
  cssHistory: { date: string; value: number }[];
  records: Partial<Record<RecordDistance, number>>;
}

export interface WorkoutParams {
  durationMin: number;
  maxDistance: number;
  lock: "duration" | "distance";
  goal: Goal;
  level: Level;
  athleteType: AthleteType;
  rpe: number;
  strokes: Stroke[];
  mainStroke: Stroke;
  equipment: Equipment[];
  pool: PoolLength;
  techFocus: TechFocus[];
  limitations: Limitation[];
  cssPer100: number;
  seed?: number;
}

export interface WorkoutSet {
  id: string;
  reps: number;
  distance: number;
  stroke: Stroke;
  zone: Zone;
  /** Send-off interval per rep, seconds (rounded to 5 s). */
  sendOff: number;
  restSec: number;
  equipment: Equipment[];
  drillId?: string;
  notes?: string;
  patternId?: string;
}

export type BlockKind = "warmup" | "drill" | "preset" | "main" | "cooldown";

export interface Block {
  id: string;
  kind: BlockKind;
  title: string;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  title: string;
  createdAt: string;
  params: WorkoutParams;
  blocks: Block[];
  totalDistance: number;
  estDurationSec: number;
  load: number;
  saved: boolean;
  favorite: boolean;
}

export interface Lap {
  index: number;
  timeSec: number;
  stroke: Stroke;
  strokeCount?: number;
  swolf?: number;
}

export interface CompletedSession {
  id: string;
  workoutId?: string;
  title: string;
  goal: Goal;
  date: string;
  durationSec: number;
  distance: number;
  rpe: number;
  laps: Lap[];
  notes?: string;
  source: SessionSource;
  zoneMeters: Record<Zone, number>;
  strokeMeters: Partial<Record<Stroke, number>>;
}

export interface PlanDay {
  date: string;
  title: string;
  goal: Goal;
  distance: number;
  zone: Zone;
}

export interface TrainingPlan {
  id: string;
  name: string;
  weeks: number;
  startDate: string;
  days: PlanDay[];
}

export interface Settings {
  theme: "dark" | "light";
  units: "m" | "yd";
}

export interface AppState {
  version: 1;
  profile: AthleteProfile | null;
  workouts: Workout[];
  sessions: CompletedSession[];
  plans: TrainingPlan[];
  settings: Settings;
  todayWorkoutId?: string;
}

/** Swap this for an AI-backed provider later (see src/integrations/openrouter.ts). */
export interface WorkoutProvider {
  name: string;
  generate(params: WorkoutParams): Promise<Workout>;
}
