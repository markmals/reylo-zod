/**
 * Reylo Zod's public API. Everything exported here is part of the published contract; anything
 * else in `src/` is internal and may change in any release.
 *
 * @packageDocumentation
 */

export { DurationParseError, formatDuration, parseDuration } from "./duration.ts";
export type { DurationUnit } from "./duration.ts";
