/** SessionStart: remembers how the project was, to know later what this session changed. */
import { config, fingerprint, git, saveState, state, stopIfDuplicated } from "./lib.mjs"

stopIfDuplicated("session-start.mjs")
if (config && state.start === undefined) {
  saveState({ start: fingerprint(), base: git("rev-parse", "HEAD")?.trim() ?? null })
}
