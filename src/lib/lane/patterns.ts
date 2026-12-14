import type { Goal } from "./types";

export interface PatternRow {
  reps: number;
  dist: number;
  /** Zone offset from the main zone of the session. */
  dz: number;
  stroke?: "main" | "im" | "alt";
  note?: string;
}

export interface SetPattern {
  id: string;
  name: string;
  kind: "piramide" | "scalata" | "negative" | "broken" | "im" | "costante" | "misto";
  goals: Goal[];
  rows: PatternRow[];
  needsIM?: boolean;
}

export const PATTERNS: SetPattern[] = [
  { id: "pyramid", name: "Piramide", kind: "piramide", goals: ["resistenza", "fitness", "triathlon"], rows: [{ reps: 1, dist: 100, dz: 0 }, { reps: 1, dist: 200, dz: 0 }, { reps: 1, dist: 300, dz: 0 }, { reps: 1, dist: 200, dz: 0 }, { reps: 1, dist: 100, dz: 1 }] },
  { id: "pyramid-rev", name: "Piramide inversa", kind: "piramide", goals: ["soglia", "resistenza"], rows: [{ reps: 1, dist: 300, dz: 0 }, { reps: 2, dist: 100, dz: 0 }, { reps: 4, dist: 50, dz: 1 }, { reps: 2, dist: 100, dz: 0 }] },
  { id: "descend-100", name: "Scalata 4×100", kind: "scalata", goals: ["soglia", "gara"], rows: [{ reps: 4, dist: 100, dz: 0, note: "Scala 1→4: ogni ripetuta più veloce" }] },
  { id: "descend-200", name: "Scalata 3×200", kind: "scalata", goals: ["resistenza", "soglia", "triathlon"], rows: [{ reps: 3, dist: 200, dz: 0, note: "Scala 1→3" }] },
  { id: "negative-400", name: "Negative split 400", kind: "negative", goals: ["resistenza", "triathlon", "gara"], rows: [{ reps: 2, dist: 400, dz: 0, note: "Seconda metà più veloce della prima" }] },
  { id: "negative-200", name: "Negative split 200", kind: "negative", goals: ["soglia", "gara"], rows: [{ reps: 4, dist: 200, dz: 0, note: "Seconda metà più veloce" }] },
  { id: "broken-200", name: "Broken 200", kind: "broken", goals: ["gara", "soglia"], rows: [{ reps: 4, dist: 50, dz: 1, note: "Broken: 10\" fermi tra i 50, poi recupero" }, { reps: 1, dist: 100, dz: -2 }] },
  { id: "broken-400", name: "Broken 400", kind: "broken", goals: ["gara", "resistenza"], rows: [{ reps: 4, dist: 100, dz: 1, note: "Broken: 10\" tra i 100" }, { reps: 1, dist: 200, dz: -2 }] },
  { id: "im-order", name: "IM in ordine", kind: "im", goals: ["tecnica", "gara", "resistenza"], needsIM: true, rows: [{ reps: 4, dist: 100, dz: 0, stroke: "im", note: "DF-DO-RA-SL" }] },
  { id: "im-reverse", name: "IM inverso", kind: "im", goals: ["tecnica", "fitness"], needsIM: true, rows: [{ reps: 4, dist: 100, dz: 0, stroke: "im", note: "SL-RA-DO-DF" }, { reps: 4, dist: 50, dz: 1, stroke: "alt" }] },
  { id: "constant-100", name: "Ripetute costanti", kind: "costante", goals: ["soglia", "resistenza", "fitness"], rows: [{ reps: 10, dist: 100, dz: 0, note: "Tempo costante, ±2\"" }] },
  { id: "ladder", name: "Scala 50-100-150-200", kind: "piramide", goals: ["resistenza", "fitness"], rows: [{ reps: 1, dist: 50, dz: 1 }, { reps: 1, dist: 100, dz: 0 }, { reps: 1, dist: 150, dz: 0 }, { reps: 1, dist: 200, dz: 0 }] },
  { id: "over-under", name: "Over-under", kind: "misto", goals: ["soglia", "triathlon"], rows: [{ reps: 4, dist: 100, dz: 1, note: "Sopra soglia" }, { reps: 4, dist: 100, dz: -1, note: "Sotto soglia" }] },
  { id: "sprint-25", name: "Sprint corti", kind: "costante", goals: ["sprint"], rows: [{ reps: 12, dist: 25, dz: 0, note: "Massima velocità, recupero completo" }, { reps: 1, dist: 100, dz: -4 }] },
  { id: "fartlek", name: "Fartlek", kind: "misto", goals: ["fitness", "triathlon", "resistenza"], rows: [{ reps: 6, dist: 150, dz: 0, note: "50 facile / 50 medio / 50 forte" }] },
  { id: "long-continuous", name: "Serie lunga continua", kind: "costante", goals: ["resistenza", "triathlon", "recupero"], rows: [{ reps: 1, dist: 1000, dz: 0, note: "Ritmo regolare, respirazione bilaterale" }] },
  { id: "swim-pull", name: "Swim / Pull alternato", kind: "misto", goals: ["resistenza", "fitness", "tecnica"], rows: [{ reps: 4, dist: 200, dz: 0, stroke: "alt", note: "Dispari nuotato, pari con pull buoy" }] },
  { id: "vo2-200", name: "VO2 200", kind: "costante", goals: ["soglia", "gara"], rows: [{ reps: 5, dist: 200, dz: 1, note: "Recupero lungo" }] },
  { id: "race-pace-50", name: "Ritmo gara 50", kind: "costante", goals: ["gara", "sprint"], rows: [{ reps: 8, dist: 50, dz: 0, note: "Ritmo gara 100/200" }, { reps: 2, dist: 100, dz: -3 }] },
  { id: "middle-400", name: "Mezzofondo 400", kind: "negative", goals: ["resistenza", "triathlon"], rows: [{ reps: 3, dist: 400, dz: 0, note: "Ogni 400 in negative split" }] },
  { id: "recovery-easy", name: "Nuotata facile a blocchi", kind: "costante", goals: ["recupero", "tecnica"], rows: [{ reps: 4, dist: 150, dz: 0, stroke: "alt", note: "Cambio stile ogni ripetuta" }] },
  { id: "sprint-50-build", name: "Progressivi 50", kind: "scalata", goals: ["sprint", "gara"], rows: [{ reps: 6, dist: 50, dz: -1, note: "Progressivo nella vasca" }, { reps: 6, dist: 25, dz: 0, note: "Sprint" }] },
];
