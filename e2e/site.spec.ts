import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = [
	"/",
	"/create",
	"/polls",
	"/poll/sample-dinner",
	"/poll/sample-dinner/results",
	"/signup",
	"/login",
	"/tech",
	"/privacy",
	"/terms",
	"/not-a-page",
];

for (const path of PAGES) {
	test(`${path} is accessible and fits the screen`, async ({ page }) => {
		for (const colorScheme of ["light", "dark"] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
			await page.goto(path);
			if (path.endsWith("/results")) {
				await page
					.getByText(/^Choice \d$/)
					.first()
					.waitFor();
			}
			const { violations } = await new AxeBuilder({ page }).analyze();
			const problems = violations.flatMap(({ id, nodes }) =>
				nodes.map((x) => `${colorScheme}: ${id}: ${x.html}`),
			);
			expect(problems).toEqual([]);
		}
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - innerWidth,
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});
}

test("every page in the sitemap works", async ({ request }) => {
	const sitemap = await (await request.get("/sitemap.xml")).text();
	const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
		([, url]) => url,
	);
	expect(urls.length).toBeGreaterThan(5);
	for (const url of urls) {
		const { pathname } = new URL(url);
		expect((await request.get(pathname)).status(), pathname).toBe(200);
	}
});

test("links to the site have a title, description and a full-size image", async ({
	page,
	request,
}) => {
	await page.goto("/create?utm_source=test");
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
		"href",
		"https://www.steelpoll.com/create",
	);
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
		"content",
		/Create a Poll/,
	);
	const url = await page
		.locator('meta[property="og:image"]')
		.getAttribute("content");
	const image = await request.get(new URL(url ?? "").pathname);
	const png = await image.body();
	expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("every icon loads", async ({ page, request }) => {
	await page.goto("/");
	const links = await page
		.locator('link[rel*="icon"]')
		.evaluateAll((all) => all.map((x) => x.getAttribute("href") ?? ""));
	const manifest = await (await request.get("/site.webmanifest")).json();
	const icons = manifest.icons.map((x: { src: string }) => x.src);
	expect(links.length + icons.length).toBe(6);
	for (const src of [...links, ...icons]) {
		expect((await request.get(src)).status(), src).toBe(200);
	}
});

test("security headers and security.txt are served", async ({ request }) => {
	const headers = (await request.get("/")).headers();
	expect(headers["content-security-policy"]).toContain("frame-ancestors");
	expect(headers["x-content-type-options"]).toBe("nosniff");
	expect(headers["x-powered-by"]).toBeUndefined();

	const text = await (await request.get("/.well-known/security.txt")).text();
	expect(text).toMatch(/^Contact: https:/m);
	const expires = text.match(/^Expires: (.+)$/m)?.[1] ?? "";
	expect(new Date(expires).getTime()).toBeGreaterThan(Date.now());
});

test("accounts can't be deleted without logging in", async ({ request }) => {
	expect((await request.get("/api/account/delete")).status()).toBe(405);
	expect((await request.post("/api/account/delete")).status()).toBe(401);
});
test("the About menu opens, closes and works with a keyboard", async ({
	page,
	isMobile,
}) => {
	test.skip(isMobile, "Phones have one menu for everything");
	await page.goto("/");
	const button = page.getByRole("button", { name: "About" });
	const link = page.getByRole("link", { name: /^Tech Stack Learn/ });

	await button.click();
	await expect(link).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(link).toBeHidden();
	await expect(button).toBeFocused();

	await button.click();
	// The empty edge of the page
	await page.mouse.click(10, 500);
	await expect(link).toBeHidden();

	await button.focus();
	await page.keyboard.press("Enter");
	await page.keyboard.press("Tab");
	await expect(link).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page).toHaveURL("/tech");
	await expect(link).toBeHidden();
});
