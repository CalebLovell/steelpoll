import { defineConfig } from 'vitest/config';
import config from './vitest.config.mts';

// Tests that need the Firestore emulator. Run them with `yarn test:db`
export default defineConfig({
	...config,
	test: {
		include: [`tests/**/*.test.ts`],
		testTimeout: 20000,
	},
});
