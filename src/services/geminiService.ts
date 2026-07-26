import type { OSINTGraph, OSINTMode } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function gatherIntelligence(
  target: string,
  mode: OSINTMode = "maltego",
  details?: Record<string, string>,
): Promise<OSINTGraph> {
  const response = await fetch(`${API_BASE}/api/investigate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ target, mode, details }),
  });

  const payload = (await response.json().catch(() => null)) as
    | OSINTGraph
    | { error?: string }
    | null;

  if (!response.ok) {
    throw new Error(
      payload && "error" in payload && payload.error
        ? payload.error
        : "Investigation request failed.",
    );
  }

  return payload as OSINTGraph;
}
