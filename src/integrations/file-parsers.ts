import type { CompletedSession } from "@/lib/lane/types";

/**
 * Future file-import boundary. Parsing must run in a worker/client module and return
 * the same CompletedSession shape used by manual and generated sessions.
 * TODO: implement FIT CRC/record decoding, TCX trackpoint mapping and GPX trkpt parsing.
 * TODO: validate timestamps, distance units and pool/open-water metadata before import.
 */
export async function parseFitFile(_file: File): Promise<CompletedSession> {
  throw new Error("Import FIT non ancora disponibile");
}

export async function parseTcxFile(_file: File): Promise<CompletedSession> {
  throw new Error("Import TCX non ancora disponibile");
}

export async function parseGpxFile(_file: File): Promise<CompletedSession> {
  throw new Error("Import GPX non ancora disponibile");
}
