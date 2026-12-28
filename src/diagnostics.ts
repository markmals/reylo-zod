/**
 * Why reylo-zod wrote nothing: every problem it found in one run, each naming the query file,
 * table, column or parameter it is about.
 */
export class ReyloZodError extends Error {
    override name: string = "ReyloZodError";
    readonly problems: readonly string[];

    constructor(problems: readonly string[]) {
        super(
            problems.length === 1
                ? String(problems[0])
                : `${problems.length} problems:\n${problems.map(problem => `- ${problem}`).join("\n")}`,
        );
        this.problems = problems;
    }
}

/**
 * A slot reylo-zod cannot express. Mapping code throws it; the table or query being rendered
 * records it with its location and goes on, so one run reports every problem.
 */
export class Unsupported extends Error {
    override name: string = "Unsupported";
}

/**
 * Runs `render`, recording why it failed under `where` instead of throwing, and then returns
 * undefined. A failure other than `Unsupported` means the descriptor has a shape the preview
 * protocol did not have when this release was made.
 */
export function attempt<T>(problems: string[], where: string, render: () => T): T | undefined {
    try {
        return render();
    } catch (error) {
        problems.push(
            error instanceof Unsupported
                ? `${where}: ${error.message}`
                : `${where}: Reylo described it in a shape reylo-zod cannot read (${String(error)})`,
        );
        return undefined;
    }
}
