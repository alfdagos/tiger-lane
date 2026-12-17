import { DRILLS, type Drill } from "./drills";
import { BLOCK_TITLES } from "./labels";
import { PATTERNS, type SetPattern } from "./patterns";
import type {
  Block,
  BlockKind,
  Equipment,
  Goal,
  Stroke,
  Workout,
  WorkoutParams,
  WorkoutProvider,
  WorkoutSet,
  Zone,
} from "./types";

const ZONE_LOAD: Record<Zone, number> = { 1: 0.6, 2: 0.8, 3: 1, 4: 1.25, 5: 1.6 };
const GOAL_ZONE: Record<Goal, Zone> = {
  resistenza: 2,
  soglia: 3,
  sprint: 5,
  gara: 4,
  tecnica: 2,
  recupero: 1,
  fitness: 2,
  triathlon: 2,
};
const REST: Record<Zone, number> = { 1: 15, 2: 20, 3: 25, 4: 40, 5: 60 };

const clampZone = (value: number): Zone => Math.max(1, Math.min(5, Math.round(value))) as Zone;
const round5 = (value: number) => Math.max(5, Math.round(value / 5) * 5);
const roundPool = (value: number, pool: 25 | 50) => Math.max(pool, Math.floor(value / pool) * pool);
const setDistance = (set: WorkoutSet) => set.reps * set.distance;

export function paceForZone(cssPer100: number, zone: Zone): number {
  if (zone === 1) return cssPer100 * 1.22 + 8;
  if (zone === 2) return cssPer100 * 1.12 + 4;
  if (zone === 3) return cssPer100;
  if (zone === 4) return cssPer100 * 0.94;
  return cssPer100 * 0.86;
}

export function sendOffFor(distance: number, zone: Zone, cssPer100: number, rpe = 6): number {
  const restAdjustment = 1 + (6 - rpe) * 0.035;
  const rest = REST[zone] * restAdjustment;
  return round5((distance / 100) * paceForZone(cssPer100, zone) + rest);
}

export function allowedStrokes(params: WorkoutParams): Stroke[] {
  const allowed = params.strokes.filter(
    (stroke) =>
      !(params.limitations.includes("ginocchia") && stroke === "RA") &&
      !(params.limitations.includes("no_delfino") && stroke === "DF") &&
      !(params.limitations.includes("spalle") && stroke === "DF") &&
      !(stroke === "MX" && (params.limitations.length > 0 || !["SL", "DO", "RA", "DF"].every((value) => params.strokes.includes(value as Stroke)))),
  );
  return allowed.length > 0 ? allowed : ["SL"];
}

function makeSet(
  id: string,
  reps: number,
  distance: number,
  stroke: Stroke,
  zone: Zone,
  params: WorkoutParams,
  extras: Partial<Pick<WorkoutSet, "equipment" | "drillId" | "notes" | "patternId">> = {},
): WorkoutSet {
  return {
    id,
    reps: Math.max(1, Math.round(reps)),
    distance: roundPool(distance, params.pool),
    stroke,
    zone,
    sendOff: sendOffFor(roundPool(distance, params.pool), zone, params.cssPer100, params.rpe),
    restSec: Math.round(REST[zone]),
    equipment: extras.equipment ?? [],
    ...("drillId" in extras ? { drillId: extras.drillId } : {}),
    ...("notes" in extras && extras.notes ? { notes: extras.notes } : {}),
    ...("patternId" in extras && extras.patternId ? { patternId: extras.patternId } : {}),
  };
}

function drillEquipment(drill: Drill, available: Equipment[]): Equipment[] {
  const wanted = drill.id.includes("kick") ? "tavoletta" : drill.id.includes("pull") ? "pullbuoy" : null;
  return wanted && available.includes(wanted) ? [wanted] : [];
}

interface Budget {
  meters: number;
  seconds: number;
}

function addSet(block: Block, set: WorkoutSet, budget: Budget, used: Budget): boolean {
  const remainingMeters = budget.meters - used.meters;
  const remainingSeconds = budget.seconds - used.seconds;
  if (remainingMeters < set.distance || remainingSeconds < set.sendOff) return false;
  const repsByMeters = Math.floor(remainingMeters / set.distance);
  const repsByTime = Math.floor(remainingSeconds / set.sendOff);
  const reps = Math.min(set.reps, repsByMeters, repsByTime);
  if (reps < 1) return false;
  const accepted = reps === set.reps ? set : { ...set, reps };
  block.sets.push(accepted);
  used.meters += setDistance(accepted);
  used.seconds += accepted.reps * accepted.sendOff;
  return true;
}

function emptyBlock(kind: BlockKind): Block {
  return { id: `${kind}-block`, kind, title: BLOCK_TITLES[kind], sets: [] };
}

function availableDrills(params: WorkoutParams, strokes: Stroke[]): Drill[] {
  const matches = DRILLS.filter(
    (drill) =>
      strokes.includes(drill.stroke) &&
      (params.techFocus.length === 0 || drill.focus.some((focus) => params.techFocus.includes(focus))),
  );
  const relaxed = DRILLS.filter((drill) => strokes.includes(drill.stroke));
  return matches.length >= 2 ? matches : relaxed.length > 0 ? relaxed : DRILLS.filter((drill) => drill.stroke === "SL");
}

function choosePattern(params: WorkoutParams, strokes: Stroke[], seed: number): SetPattern {
  const candidates = PATTERNS.filter(
    (pattern) => pattern.goals.includes(params.goal) && (!pattern.needsIM || strokes.includes("MX")),
  );
  const fallback = PATTERNS.find((pattern) => pattern.id === "constant-100") ?? PATTERNS[0];
  if (!fallback) throw new Error("Nessuno schema di serie disponibile");
  return candidates[seed % candidates.length] ?? fallback;
}

function titleFor(goal: Goal, stroke: Stroke): string {
  const names: Record<Goal, string> = {
    resistenza: "Fondo aerobico",
    soglia: "Soglia controllata",
    sprint: "Velocità in corsia",
    gara: "Ritmo gara",
    tecnica: "Acqua e tecnica",
    recupero: "Scarico attivo",
    fitness: "Forma e continuità",
    triathlon: "Acque libere",
  };
  return `${names[goal]} · ${stroke}`;
}

function newId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  return `lane-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

export function recalculateWorkout(workout: Workout): Workout {
  let totalDistance = 0;
  let estDurationSec = 0;
  let load = 0;
  for (const block of workout.blocks) {
    for (const set of block.sets) {
      const meters = setDistance(set);
      totalDistance += meters;
      estDurationSec += set.reps * set.sendOff;
      load += meters * ZONE_LOAD[set.zone];
    }
  }
  return { ...workout, totalDistance, estDurationSec, load: Math.round(load / 10) };
}

export function generateWorkout(params: WorkoutParams): Workout {
  const strokes = allowedStrokes(params);
  const mainStroke = strokes.includes(params.mainStroke) ? params.mainStroke : (strokes[0] ?? "SL");
  const seed = Math.abs(Math.round(params.seed ?? Date.now()));
  const durationSec = params.durationMin * 60;
  const estimatedByTime = roundPool((durationSec * 100) / (params.cssPer100 * 1.3), params.pool);
  const targetDistance = params.lock === "distance" ? params.maxDistance : Math.min(params.maxDistance, estimatedByTime);
  const baseZone = clampZone(Math.min(params.level === "principiante" ? 3 : 5, GOAL_ZONE[params.goal] + (params.rpe >= 9 ? 1 : params.rpe <= 2 ? -1 : 0)));
  const drillRatio = params.goal === "tecnica" ? 0.18 : 0.12;
  const ratios: Record<BlockKind, number> = {
    warmup: 0.18,
    drill: drillRatio,
    preset: 0.06,
    main: params.goal === "tecnica" ? 0.46 : 0.54,
    cooldown: 0.1,
  };
  const blocks: Block[] = [];
  const usedTotal: Budget = { meters: 0, seconds: 0 };

  const budgetFor = (kind: BlockKind): Budget => ({
    meters: Math.min(
      roundPool(targetDistance * ratios[kind], params.pool),
      params.maxDistance - usedTotal.meters,
    ),
    seconds: Math.min(durationSec * ratios[kind], durationSec - usedTotal.seconds),
  });
  const commit = (block: Block, used: Budget) => {
    if (block.sets.length > 0) blocks.push(block);
    usedTotal.meters += used.meters;
    usedTotal.seconds += used.seconds;
  };

  const warmup = emptyBlock("warmup");
  const warmupUsed: Budget = { meters: 0, seconds: 0 };
  const warmupBudget = budgetFor("warmup");
  const firstDistance = Math.min(params.goal === "recupero" ? 400 : 300, warmupBudget.meters);
  if (firstDistance >= params.pool) {
    addSet(
      warmup,
      makeSet("warmup-swim", 1, firstDistance, mainStroke, 1, params, { notes: "Progressivo, respirazione regolare" }),
      warmupBudget,
      warmupUsed,
    );
  }
  addSet(
    warmup,
    makeSet("warmup-mix", 4, 50, strokes[1] ?? mainStroke, 2, params, { notes: "Cambio ritmo ogni 50" }),
    warmupBudget,
    warmupUsed,
  );
  commit(warmup, warmupUsed);

  const drill = emptyBlock("drill");
  const drillUsed: Budget = { meters: 0, seconds: 0 };
  const drillBudget = budgetFor("drill");
  const drills = availableDrills(params, strokes);
  for (let index = 0; index < 2 && drills.length > 0; index += 1) {
    const selected = drills[(seed + index * 3) % drills.length] ?? drills[0];
    if (!selected) break;
    addSet(
      drill,
      makeSet(`drill-${index}`, 4, 50, selected.stroke, 1, params, {
        drillId: selected.id,
        equipment: drillEquipment(selected, params.equipment),
        notes: "25 drill / 25 nuotato",
      }),
      drillBudget,
      drillUsed,
    );
  }
  commit(drill, drillUsed);

  const preset = emptyBlock("preset");
  const presetUsed: Budget = { meters: 0, seconds: 0 };
  const presetBudget = budgetFor("preset");
  addSet(
    preset,
    makeSet("preset-build", 4, 50, mainStroke, clampZone(baseZone - 1), params, {
      notes: "Attivazione progressiva 1→4",
    }),
    presetBudget,
    presetUsed,
  );
  commit(preset, presetUsed);

  const main = emptyBlock("main");
  const mainUsed: Budget = { meters: 0, seconds: 0 };
  const mainBudget = budgetFor("main");
  const maxRepDistance = params.level === "principiante" ? 100 : params.level === "intermedio" ? 400 : 1000;
  const pattern = choosePattern(params, strokes, seed);
  for (let cycle = 0; cycle < 2; cycle += 1) {
    let added = false;
    pattern.rows.forEach((row, index) => {
      const zone = clampZone(baseZone + row.dz);
      const stroke = row.stroke === "im" && strokes.includes("MX")
        ? "MX"
        : row.stroke === "alt"
          ? (strokes[(index + cycle + 1) % strokes.length] ?? mainStroke)
          : mainStroke;
      const equipment = pattern.id === "swim-pull" && params.equipment.includes("pullbuoy") ? ["pullbuoy" as Equipment] : [];
      added = addSet(
        main,
        makeSet(`main-${cycle}-${index}`, row.reps, Math.min(row.dist, maxRepDistance), stroke, zone, params, {
          ...(row.note ? { notes: row.note } : {}),
          patternId: pattern.id,
          equipment,
        }),
        mainBudget,
        mainUsed,
      ) || added;
    });
    if (!added) break;
  }
  // Small volumes must still contain a main set, even when a selected pattern is too long.
  if (main.sets.length === 0) {
    const distance = Math.min(100, Math.floor(mainBudget.meters / params.pool) * params.pool);
    if (distance >= params.pool) addSet(main, makeSet("main-fallback", 8, distance, mainStroke, baseZone, params), mainBudget, mainUsed);
  }
  commit(main, mainUsed);

  const cooldown = emptyBlock("cooldown");
  const cooldownUsed: Budget = { meters: 0, seconds: 0 };
  const cooldownBudget = budgetFor("cooldown");
  const cooldownDistance = Math.min(200, cooldownBudget.meters);
  if (cooldownDistance >= params.pool) {
    addSet(
      cooldown,
      makeSet("cooldown-easy", 1, cooldownDistance, strokes[0] ?? "SL", 1, params, {
        notes: "Molto facile, allunga la bracciata",
      }),
      cooldownBudget,
      cooldownUsed,
    );
  }
  commit(cooldown, cooldownUsed);

  return recalculateWorkout({
    id: newId(),
    title: titleFor(params.goal, mainStroke),
    createdAt: new Date().toISOString(),
    params,
    blocks,
    totalDistance: 0,
    estDurationSec: 0,
    load: 0,
    saved: false,
    favorite: false,
  });
}

export function regenerateWorkoutBlock(workout: Workout, blockId: string): Workout {
  const index = workout.blocks.findIndex((block) => block.id === blockId);
  if (index < 0) return workout;
  const kind = workout.blocks[index]?.kind;
  const regenerated = generateWorkout({
    ...workout.params,
    seed: (workout.params.seed ?? 1) + index * 97 + 31,
  });
  const replacement = regenerated.blocks.find((block) => block.kind === kind);
  if (!replacement) return workout;
  const blocks = workout.blocks.map((block) =>
    block.id === blockId ? { ...replacement, id: block.id, title: block.title } : block,
  );
  const candidate = recalculateWorkout({ ...workout, blocks, params: { ...workout.params, seed: (workout.params.seed ?? 1) + index * 97 + 31 } });
  // An edited neighbouring block must never let regeneration break the global limits.
  return workoutValidationError(candidate) ? workout : candidate;
}

export const workoutGenerator: WorkoutProvider = {
  name: "Motore locale LANE",
  async generate(params: WorkoutParams): Promise<Workout> {
    return generateWorkout(params);
  },
};

/** One invariant boundary for generated, edited and regenerated workouts. */
export function workoutValidationError(workout: Workout): string | null {
  const { params } = workout;
  if (workout.totalDistance > params.maxDistance) return `Supera il limite di ${params.maxDistance.toLocaleString("it-IT")} m`;
  if (workout.estDurationSec > params.durationMin * 60) return `Supera il limite di ${params.durationMin} minuti`;
  const strokes = allowedStrokes(params);
  for (const set of workout.blocks.flatMap((block) => block.sets)) {
    if (!Number.isInteger(set.reps) || set.reps < 1) return "Le ripetute devono essere un numero intero positivo";
    if (set.distance < params.pool || set.distance % params.pool !== 0) return `La distanza deve essere un multiplo di ${params.pool} m`;
    if (!Number.isFinite(set.sendOff) || set.sendOff < 5 || set.sendOff % 5 !== 0) return "La ripartenza deve essere un multiplo di 5 secondi";
    if (!Number.isFinite(set.restSec) || set.restSec < 0) return "Il recupero non può essere negativo";
    if (!strokes.includes(set.stroke)) return "Questo stile è escluso dalle preferenze o limitazioni";
  }
  return null;
}
