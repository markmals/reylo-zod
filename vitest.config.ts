import type { ViteUserConfig } from "vitest/config";

/** Tests beside the code in src/, and each fixture's tests against real SQLite in fixtures/. */
const config: ViteUserConfig = {
    test: {
        include: ["src/**/*.test.ts", "fixtures/*/*.test.ts"],
    },
};

export default config;
