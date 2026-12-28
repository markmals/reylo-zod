import { describe, expect, it } from "vitest";

import { DurationParseError, formatDuration, parseDuration } from "./index.ts";

describe("parseDuration", () => {
    it.each([
        ["0", 0],
        ["250ms", 250],
        ["1.5s", 1500],
        ["1h30m", 5_400_000],
        ["  1h 30m 250ms  ", 5_400_250],
        ["2d", 172_800_000],
    ])("parses %j as %d milliseconds", (text, expected) => {
        expect(parseDuration(text)).toBe(expected);
    });

    it.each([
        ["", 0],
        ["   ", 3],
        ["90 minutes", 0],
        ["1h30", 2],
        ["1h 30x", 3],
        ["-1s", 0],
    ])("rejects %j at index %d", (text, index) => {
        let error: unknown;
        try {
            parseDuration(text);
        } catch (thrown) {
            error = thrown;
        }
        expect(error).toBeInstanceOf(DurationParseError);
        expect(error).toMatchObject({ name: "DurationParseError", input: text, index });
    });
});

describe("formatDuration", () => {
    it.each([
        [0, "0ms"],
        [0.4, "0ms"],
        [1500, "1s 500ms"],
        [5_400_000, "1h 30m"],
        [90_061_001, "1d 1h 1m 1s 1ms"],
    ])("formats %d as %j", (milliseconds, expected) => {
        expect(formatDuration(milliseconds)).toBe(expected);
    });

    it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])("rejects %d", milliseconds => {
        expect(() => formatDuration(milliseconds)).toThrow(RangeError);
    });

    it("round-trips through parseDuration", () => {
        for (let milliseconds = 0; milliseconds < 200_000_000; milliseconds += 7_919_993) {
            expect(parseDuration(formatDuration(milliseconds))).toBe(milliseconds);
        }
    });
});
