/**
 * A unit that {@link parseDuration} accepts and {@link formatDuration} emits.
 *
 * `d` is exactly 24 hours: a duration is elapsed time, not a calendar span.
 */
export type DurationUnit = "d" | "h" | "m" | "s" | "ms";

const MILLISECONDS_PER_UNIT: Readonly<Record<DurationUnit, number>> = {
    d: 86_400_000,
    h: 3_600_000,
    m: 60_000,
    s: 1000,
    ms: 1,
};

/** Largest first, the order in which {@link formatDuration} emits components. */
const UNITS: readonly DurationUnit[] = ["d", "h", "m", "s", "ms"];

/** One `<amount><unit>` component. `ms` precedes `m` so that `250ms` is not read as minutes. */
const COMPONENT = /(\d+(?:\.\d+)?)(ms|d|h|m|s)/y;
const WHITESPACE = /\s*/y;

/**
 * Thrown by {@link parseDuration} when its input is not a duration.
 *
 * @example
 * ```ts
 * try {
 *     parseDuration("90 minutes");
 * } catch (error) {
 *     if (error instanceof DurationParseError) {
 *         console.error(`Bad duration at index ${error.index}: ${error.input}`);
 *     }
 * }
 * ```
 */
export class DurationParseError extends Error {
    /** The text that failed to parse, exactly as it was passed. */
    readonly input: string;
    /** The index in {@link DurationParseError.input | input} where parsing stopped. */
    readonly index: number;

    constructor(input: string, index: number, reason: string) {
        super(`${reason} at index ${index} of duration ${JSON.stringify(input)}`);
        this.name = "DurationParseError";
        this.input = input;
        this.index = index;
    }
}

/**
 * Parses a human-readable duration such as `"1h 30m"` into milliseconds.
 *
 * The input is one or more components, each a non-negative decimal amount followed directly by a
 * {@link DurationUnit}, optionally separated by whitespace. A lone `"0"` is also accepted.
 *
 * @param text - The duration to parse, for example `"1h30m"`, `"1.5s"` or `"250ms"`.
 * @returns The total duration in milliseconds.
 * @throws {@link DurationParseError} When `text` is empty or contains anything that is not a
 * component.
 *
 * @example
 * ```ts
 * parseDuration("1h 30m"); // 5_400_000
 * parseDuration("1.5s"); // 1_500
 * ```
 */
export function parseDuration(text: string): number {
    let index = skipWhitespace(text, 0);
    if (index === text.length) {
        throw new DurationParseError(text, index, "Expected a duration");
    }
    if (text.slice(index).trimEnd() === "0") {
        return 0;
    }

    let total = 0;
    while (index < text.length) {
        COMPONENT.lastIndex = index;
        const match = COMPONENT.exec(text);
        if (match === null) {
            throw new DurationParseError(
                text,
                index,
                "Expected an amount followed by d, h, m, s or ms",
            );
        }
        const unit = match[2] as DurationUnit;
        total += Number(match[1]) * MILLISECONDS_PER_UNIT[unit];
        index = skipWhitespace(text, COMPONENT.lastIndex);
    }
    return total;
}

/**
 * Formats milliseconds as a duration that {@link parseDuration} reads back to the same value.
 *
 * The value is rounded to the nearest millisecond. Components run from days down to milliseconds,
 * and zero components are omitted.
 *
 * @param milliseconds - A finite, non-negative number of milliseconds.
 * @returns The duration, for example `"1h 30m"`, or `"0ms"` for zero.
 * @throws RangeError When `milliseconds` is negative, `NaN` or infinite.
 *
 * @example
 * ```ts
 * formatDuration(5_400_000); // "1h 30m"
 * formatDuration(90_061_001); // "1d 1h 1m 1s 1ms"
 * ```
 */
export function formatDuration(milliseconds: number): string {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) {
        throw new RangeError(`Expected a finite, non-negative duration, received ${milliseconds}`);
    }

    let remaining = Math.round(milliseconds);
    const components: string[] = [];
    for (const unit of UNITS) {
        const amount = Math.floor(remaining / MILLISECONDS_PER_UNIT[unit]);
        if (amount > 0) {
            components.push(`${amount}${unit}`);
            remaining -= amount * MILLISECONDS_PER_UNIT[unit];
        }
    }
    return components.length === 0 ? "0ms" : components.join(" ");
}

function skipWhitespace(text: string, from: number): number {
    WHITESPACE.lastIndex = from;
    WHITESPACE.exec(text);
    return WHITESPACE.lastIndex;
}
