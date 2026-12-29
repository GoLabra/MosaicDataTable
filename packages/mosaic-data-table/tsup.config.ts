import { defineConfig } from "tsup";

export default defineConfig({
    entry: { index: "index.ts", mui: "mui/index.ts" },
    format: ["cjs", "esm"], // Build for commonJS and ESmodules
    dts: true, // Generate declaration file (.d.ts)
    splitting: true, // Both entries have to share one copy of the core (its React context above all)
    sourcemap: true,
    clean: true,
    external: [
        'react',
        'react-dom',
        /^@mui\//,
        /^@emotion\//
    ],
});
