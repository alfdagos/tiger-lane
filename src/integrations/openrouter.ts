import type { WorkoutProvider } from "@/lib/lane/types";

/**
 * Reserved for a future server-side provider. Never put provider credentials in browser code.
 * When AI generation is enabled, use Lovable AI Gateway through a server function and keep
 * the same WorkoutProvider contract so the UI does not change.
 * TODO: add authenticated server call, schema validation, retries and local-rule fallback.
 */
export const openRouterProvider: Partial<WorkoutProvider> = {
  name: "AI coach (non configurato)",
};
