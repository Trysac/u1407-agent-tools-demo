import { recordings } from "./recordings";
import type { Model, ModelContext, ModelDecision, Recording } from "./types";

/** Answer given for a request that has no recording. */
export const noRecordingText = "No recorded answer exists for this request in demo mode.";

const doneText = "That is everything I have recorded for this request.";

function say(text: string): ModelDecision {
  return { type: "final", text };
}

/** Lower-cases, trims and collapses whitespace so requests match recordings reliably. */
export function normalizeRequest(text: string): string {
  return text.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Creates a model that replays recorded responses, so the demo needs no API key and no network.
 * Tool results from the live orders API steer it: a denied write gets the recorded declined answer and
 * a tool error gets a generic answer that quotes the error message.
 */
export function createReplayModel(source: readonly Recording[] = recordings): Model {
  const byRequest = new Map<string, Recording>();
  for (const recording of source) {
    byRequest.set(normalizeRequest(recording.request), recording);
  }
  return {
    decide(context: ModelContext): ModelDecision {
      const recording = byRequest.get(normalizeRequest(context.request));
      if (recording === undefined) {
        return say(noRecordingText);
      }
      const last = context.history.at(-1);
      if (last?.status === "denied") {
        return say(recording.deniedFinal);
      }
      if (last?.status === "error") {
        return say(`I could not complete that: ${last.message}`);
      }
      return recording.steps[context.history.length] ?? say(doneText);
    },
  };
}
