import { spawn } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

/**
 * Takes the README's screenshots from the sample data, the way a 1920×1080 laptop shows the site.
 * Run with `yarn screenshots`, which starts the emulators and builds the site first, and commit the output.
 */

const PORT = 3108;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUTPUT_DIR = path.resolve(".github/assets/screenshots");

const PAGES = [
	{ name: "home", path: "/" },
	{ name: "create", path: "/create" },
	{ name: "polls", path: "/polls" },
	{ name: "vote", path: "/poll/sample-dinner" },
	{ name: "results", path: "/poll/sample-dinner/results" },
	{
		name: "results-dark",
		path: "/poll/sample-dinner/results",
		colorScheme: "dark" as const,
		// The ranked choice section
		section: "Ranked Choice Results",
	},
];

if (!process.env.FIRESTORE_EMULATOR_HOST) {
	throw new Error("Run this with `yarn screenshots`");
}

const server = spawn(
	process.execPath,
	["node_modules/next/dist/bin/next", "start", "-p", String(PORT)],
	{ stdio: "ignore" },
);

const waitForServer = async () => {
	for (let attempt = 0; attempt < 60; attempt++) {
		const isUp = await fetch(ORIGIN).then(
			(res) => res.ok,
			() => false,
		);
		if (isUp) return;
		await new Promise((resolve) => setTimeout(resolve, 500));
	}
	throw new Error("The site didn't start. Has it been built?");
};

const browser = await chromium.launch();
try {
	await waitForServer();
	await mkdir(OUTPUT_DIR, { recursive: true });
	for (const { name, path: route, colorScheme, section } of PAGES) {
		const page = await browser.newPage({
			viewport: { width: 1920, height: 1080 },
			colorScheme: colorScheme ?? "light",
			reducedMotion: "reduce",
		});
		const response = await page.goto(ORIGIN + route);
		if (!response?.ok()) {
			throw new Error(`${route} answered ${response?.status()}`);
		}
		await page.evaluate(() => document.fonts.ready);
		// Charts load after the page does
		if (route.endsWith("/results")) {
			await page
				.getByText(/^Choice \d$/)
				.first()
				.waitFor();
		}
		if (section) {
			await page.locator("section", { hasText: section }).evaluate((x) => {
				window.scrollBy({ top: x.getBoundingClientRect().top - 24 });
			});
		}
		const file = path.join(OUTPUT_DIR, `${name}.jpg`);
		await page.screenshot({
			path: file,
			type: "jpeg",
			quality: 85,
			animations: "disabled",
		});
		await page.close();
		console.log(
			`${name}.jpg: ${Math.round((await stat(file)).size / 1024)} KB`,
		);
	}
} finally {
	await browser.close();
	server.kill();
}
