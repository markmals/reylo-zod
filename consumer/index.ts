// An ESM consumer of the packed tarball. `mise run consumer` type-checks it against the published
// declarations and runs it under Node.
import { DurationParseError, formatDuration, parseDuration, type DurationUnit } from "reylo-zod";

function expectEqual(actual: unknown, expected: unknown, what: string): void {
    if (actual !== expected) {
        throw new Error(`${what}: expected ${String(expected)}, received ${String(actual)}`);
    }
}

const unit: DurationUnit = "ms";
expectEqual(parseDuration(`1h 30m 250${unit}`), 5_400_250, "parseDuration");
expectEqual(formatDuration(5_400_250), "1h 30m 250ms", "formatDuration");

let rejection: unknown;
try {
    parseDuration("1h 30x");
} catch (error) {
    rejection = error;
}
expectEqual(rejection instanceof DurationParseError, true, "rejection is a DurationParseError");
expectEqual((rejection as DurationParseError).index, 3, "DurationParseError.index");

// Never called: these lines prove the declarations are precise and the exports map is closed.
export async function publishedContract(): Promise<void> {
    // @ts-expect-error parseDuration takes a string.
    parseDuration(90);
    // @ts-expect-error "w" is not a DurationUnit.
    const week: DurationUnit = "w";
    // @ts-expect-error dist/ is not exported, so deep imports do not resolve.
    await import("reylo-zod/dist/index.js");
    expectEqual(week, "w", "unreachable");
}
