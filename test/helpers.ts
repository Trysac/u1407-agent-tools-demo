import { AgentToolsError } from "../src/errors";

/** Runs an action and returns the code of the AgentToolsError it threw, if any. */
export function codeOf(action: () => unknown): string | undefined {
  try {
    action();
  } catch (error) {
    return error instanceof AgentToolsError ? error.code : "other";
  }
  return undefined;
}

/** Async variant of codeOf. */
export async function asyncCodeOf(run: () => Promise<unknown>): Promise<string | undefined> {
  try {
    await run();
  } catch (error) {
    return error instanceof AgentToolsError ? error.code : "other";
  }
  return undefined;
}
