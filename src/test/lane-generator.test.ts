import { describe, expect, it } from "vitest";
import { generateWorkout, recalculateWorkout, regenerateWorkoutBlock, sendOffFor, workoutValidationError } from "@/lib/lane/generator";
import { createDefaultParams, createSampleState } from "@/lib/lane/sample";
import { cssFromTest, parseTime } from "@/lib/lane/format";
import { DRILLS } from "@/lib/lane/drills";
import { PATTERNS } from "@/lib/lane/patterns";
import type { Goal, Workout } from "@/lib/lane/types";
const base = createDefaultParams();
const setsOf = (workout: Workout) => workout.blocks.flatMap((block) => block.sets);
describe("LANE workout rules", () => {
  it("never exceeds distance or duration and keeps pool multiples for every goal", () => {
    const goals: Goal[] = ["resistenza", "soglia", "sprint", "gara", "tecnica", "recupero", "fitness", "triathlon"];
    for (const goal of goals) for (const pool of [25, 50] as const) for (const maxDistance of [500, 2200, 8000]) for (const durationMin of [20, 60, 120]) {
      const workout = generateWorkout({ ...base, goal, pool, maxDistance, durationMin, seed: 7 });
      expect(workout.totalDistance).toBeLessThanOrEqual(maxDistance);
      expect(workout.estDurationSec).toBeLessThanOrEqual(durationMin * 60);
      expect(setsOf(workout).length).toBeGreaterThan(0);
      expect(workout.blocks.some((block) => block.kind === "main")).toBe(true);
      for (const set of setsOf(workout)) { expect(set.distance % pool).toBe(0); expect(set.sendOff % 5).toBe(0); }
    }
  });
  it("excludes breaststroke and mixed sets with knee limitations", () => {
    for (let seed=0; seed<30; seed++) {
      const workout=generateWorkout({...base, limitations:["ginocchia"], seed});
      expect(setsOf(workout).some((set)=>set.stroke === "RA" || set.stroke === "MX")).toBe(false);
    }
  });
  it("excludes butterfly and mixed sets when no butterfly is selected", () => {
    for (let seed=0; seed<30; seed++) expect(setsOf(generateWorkout({...base, limitations:["no_delfino"], seed})).some((set)=>set.stroke === "DF" || set.stroke === "MX")).toBe(false);
  });
  it("uses only included strokes and available equipment", () => {
    const workout=generateWorkout({...base, strokes:["DO"], mainStroke:"DO", equipment:[]});
    for(const set of setsOf(workout)){expect(set.stroke).toBe("DO");expect(set.equipment).toEqual([]);}
  });
  it("rounds CSS-based send-offs to five seconds", () => { expect(sendOffFor(100,3,100,6)).toBe(125); });
  it("keeps beginner repetitions at most 100 metres in the main set", () => { const workout=generateWorkout({...base,level:"principiante",seed:0}); for(const set of workout.blocks.find((block)=>block.kind === "main")?.sets ?? []) expect(set.distance).toBeLessThanOrEqual(100); });
  it("keeps regeneration inside global limits", () => { let workout=generateWorkout(base); for(let i=0;i<20;i++) { for(const block of workout.blocks) workout=regenerateWorkoutBlock(workout,block.id); expect(workoutValidationError(workout)).toBeNull(); } });
  it("rejects edited non-pool distances and non-five-second intervals", () => {
    const workout=generateWorkout(base); const set=setsOf(workout)[0]; if(!set) throw new Error("Missing generated set");
    const changed=(field: Partial<typeof set>)=>recalculateWorkout({...workout,blocks:[{...workout.blocks[0]!,sets:[{...set,...field}]}]});
    expect(workoutValidationError(changed({distance:26}))).toContain("multiplo di 25");
    expect(workoutValidationError(changed({sendOff:126}))).toContain("multiplo di 5");
    expect(workoutValidationError(changed({reps:1.5}))).toContain("intero");
  });
  it("rejects invalid time formats", () => { expect(parseTime("1:99")).toBeNull(); expect(parseTime("Infinity")).toBeNull(); expect(parseTime("1:42")).toBe(102); });
  it("calculates CSS from the 400/200 test", () => { expect(cssFromTest(448,244)).toBe(102); expect(cssFromTest(200,244)).toBeNull(); });
  it("includes thirty drills, twenty patterns, eight sessions and two plans", () => { expect(DRILLS.length).toBeGreaterThanOrEqual(30);expect(PATTERNS.length).toBeGreaterThanOrEqual(20);const state=createSampleState();expect(state.sessions).toHaveLength(8);expect(state.plans).toHaveLength(2); });
});
