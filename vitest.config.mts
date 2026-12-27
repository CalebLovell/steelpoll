import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = (path: string) =>
	fileURLToPath(new URL(`./src/${path}`, import.meta.url));

export default defineConfig({
	resolve: {
		// Keep in step with `paths` in tsconfig.json
		alias: {
			"@utils": src("utils"),
			api: src("api"),
		},
	},
	test: {
		include: ["src/**/*.test.ts"],
	},
});
