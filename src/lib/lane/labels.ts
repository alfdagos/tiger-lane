import type { AthleteType, BlockKind, Equipment, Goal, Level, Limitation, Stroke, TechFocus, Zone } from "./types";

export const STROKES: { value: Stroke; label: string; short: string }[] = [
  { value: "SL", label: "Stile libero", short: "SL" },
  { value: "DO", label: "Dorso", short: "DO" },
  { value: "RA", label: "Rana", short: "RA" },
  { value: "DF", label: "Delfino", short: "DF" },
  { value: "MX", label: "Misti", short: "MX" },
];
export const ZONES: Record<Zone, { label: string; desc: string }> = {
  1: { label: "Recupero", desc: "Nuotata sciolta, respiro facile" },
  2: { label: "Aerobico", desc: "Ritmo continuo sostenibile" },
  3: { label: "Soglia", desc: "Ritmo CSS, impegnativo ma costante" },
  4: { label: "VO2max", desc: "Molto intenso, recuperi lunghi" },
  5: { label: "Sprint", desc: "Massima velocità" },
};
export const GOALS: { value: Goal; label: string }[] = [
  { value: "resistenza", label: "Resistenza aerobica" },
  { value: "soglia", label: "Soglia" },
  { value: "sprint", label: "Velocità / sprint" },
  { value: "gara", label: "Performance gara" },
  { value: "tecnica", label: "Tecnica" },
  { value: "recupero", label: "Recupero attivo" },
  { value: "fitness", label: "Dimagrimento / fitness" },
  { value: "triathlon", label: "Triathlon / acque libere" },
];
export const LEVELS: { value: Level; label: string }[] = [
  { value: "principiante", label: "Principiante" },
  { value: "intermedio", label: "Intermedio" },
  { value: "avanzato", label: "Avanzato" },
  { value: "agonista", label: "Agonista" },
];
export const ATHLETE_TYPES: { value: AthleteType; label: string }[] = [
  { value: "amatoriale", label: "Amatoriale" },
  { value: "fitness", label: "Fitness" },
  { value: "master", label: "Master" },
  { value: "triatleta", label: "Triatleta" },
  { value: "agonistico", label: "Agonistico / pro" },
];
export const EQUIPMENT: { value: Equipment; label: string }[] = [
  { value: "pinne", label: "Pinne" },
  { value: "palette", label: "Palette" },
  { value: "pullbuoy", label: "Pull buoy" },
  { value: "tavoletta", label: "Tavoletta" },
  { value: "snorkel", label: "Snorkel frontale" },
  { value: "elastico", label: "Elastico" },
];
export const TECH_FOCUS: { value: TechFocus; label: string }[] = [
  { value: "virate", label: "Virate" },
  { value: "subacquee", label: "Subacquee" },
  { value: "respirazione", label: "Respirazione" },
  { value: "gambe", label: "Battuta di gambe" },
  { value: "presa", label: "Presa / trazione" },
];
export const LIMITATIONS: { value: Limitation; label: string }[] = [
  { value: "spalle", label: "Spalle" },
  { value: "ginocchia", label: "Ginocchia (no rana)" },
  { value: "no_delfino", label: "Nessun delfino" },
];
export const BLOCK_TITLES: Record<BlockKind, string> = {
  warmup: "Riscaldamento",
  drill: "Tecnica / Drill",
  preset: "Pre-serie",
  main: "Serie principale",
  cooldown: "Defaticamento",
};
export const goalLabel = (g: Goal) => GOALS.find((x) => x.value === g)?.label ?? g;
export const strokeLabel = (s: Stroke) => STROKES.find((x) => x.value === s)?.label ?? s;
export const equipmentLabel = (e: Equipment) => EQUIPMENT.find((x) => x.value === e)?.label ?? e;
