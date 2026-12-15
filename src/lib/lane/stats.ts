import type { CompletedSession, Stroke, Zone } from "./types";

export interface PeriodMeters {
  label: string;
  meters: number;
}

const dayKey = (date: Date) => date.toISOString().slice(0, 10);
const monday = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  const shift = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - shift);
  return copy;
};

export function weekMeters(sessions: CompletedSession[], now = new Date()): number {
  const start = monday(now);
  return sessions
    .filter((session) => new Date(session.date) >= start)
    .reduce((sum, session) => sum + session.distance, 0);
}

export function weeklyMeters(sessions: CompletedSession[], count = 8, now = new Date()): PeriodMeters[] {
  const current = monday(now);
  return Array.from({ length: count }, (_, index) => {
    const start = new Date(current);
    start.setDate(current.getDate() - (count - index - 1) * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return {
      label: start.toLocaleDateString("it-IT", { day: "numeric", month: "short" }),
      meters: sessions
        .filter((session) => {
          const date = new Date(session.date);
          return date >= start && date < end;
        })
        .reduce((sum, session) => sum + session.distance, 0),
    };
  });
}

export function monthlyMeters(sessions: CompletedSession[], count = 6, now = new Date()): PeriodMeters[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - index - 1), 1);
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return {
      label: date.toLocaleDateString("it-IT", { month: "short" }),
      meters: sessions
        .filter((session) => {
          const day = new Date(session.date);
          return day >= date && day < next;
        })
        .reduce((sum, session) => sum + session.distance, 0),
    };
  });
}

export function trainingStreak(sessions: CompletedSession[], now = new Date()): number {
  const days = new Set(sessions.map((session) => dayKey(new Date(session.date))));
  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function zoneTotals(sessions: CompletedSession[]): { zone: Zone; meters: number }[] {
  return ([1, 2, 3, 4, 5] as Zone[]).map((zone) => ({
    zone,
    meters: sessions.reduce((sum, session) => sum + (session.zoneMeters[zone] ?? 0), 0),
  }));
}

export function strokeTotals(sessions: CompletedSession[]): { stroke: Stroke; meters: number }[] {
  const strokes: Stroke[] = ["SL", "DO", "RA", "DF", "MX"];
  return strokes
    .map((stroke) => ({
      stroke,
      meters: sessions.reduce((sum, session) => sum + (session.strokeMeters[stroke] ?? 0), 0),
    }))
    .filter((item) => item.meters > 0);
}
