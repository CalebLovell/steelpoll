import { expect, test } from "@playwright/test";
import { createPoll, signUp, vote } from "./helpers";

const PLURALITY = "First Past the Post";
const RANKED = "Ranked Choice";
const STAR = "Score then Automatic Runoff (STAR)";

test("create a poll, vote, and see the results of every voting system", async ({
	page,
}) => {
	const path = await createPoll(page, {
		title: "Best season",
		choices: ["Spring", "Summer", "Autumn"],
		systems: [PLURALITY, RANKED, STAR],
	});
	await page.getByRole("radio", { name: "Summer" }).click();
	await page.getByRole("combobox", { name: "Autumn" }).selectOption("5");
	await vote(page);

	await expect(page.getByText("Total Votes: 1")).toHaveCount(3);
	await expect(page.getByText(/^Winner:/)).toHaveText([
		/Summer/,
		/Spring/, // The ranking was left in its starting order
		/Autumn/,
	]);

	await page.goto(path);
	await expect(
		page.getByText("This browser has already voted on this poll."),
	).toBeVisible();
	await page.getByRole("button", { name: /Vote as someone else/ }).click();
	await vote(page);
	await expect(page.getByText("Total Votes: 2")).toHaveCount(3);
});

test("rank choices with only the keyboard", async ({ page }) => {
	await createPoll(page, {
		title: "Best pet",
		choices: ["Dog", "Cat", "Fish"],
		systems: [RANKED],
	});
	const fish = page.getByRole("button", { name: /Fish/ });
	await fish.focus();
	await page.keyboard.press("Space");
	for (let i = 0; i < 2; i++) {
		await page.keyboard.press("ArrowUp");
		// Each move has to finish before the next one starts
		await expect(page.getByText(/moved the item/)).toContainText(
			`to position ${2 - i}`,
		);
	}
	await page.keyboard.press("Space");
	await expect(fish).toHaveText(/1\s*Fish/);
	await vote(page);
	await expect(page.getByText(/^Winner:/)).toHaveText(/Fish/);
});

test("results update live when someone else votes", async ({
	page,
	browser,
}) => {
	const path = await createPoll(page, {
		title: "Best fruit",
		choices: ["Mango", "Pear", "Plum"],
		systems: [PLURALITY],
	});
	await page.goto(`${path}/results`);
	await expect(page.getByText(/Nobody has voted/)).toBeVisible();

	const friend = await browser.newPage();
	await friend.goto(path);
	await vote(friend);
	await expect(page.getByText("Total Votes: 1")).toBeVisible();
	await friend.close();
});

test("a poll needs a voting system and two choices", async ({ page }) => {
	await page.goto("/create");
	await page.getByLabel("Title").fill("Incomplete");
	for (const i of [0, 1, 2]) {
		await page.getByPlaceholder("Add a choice here...").nth(i).fill(`${i}`);
	}
	await page.getByRole("button", { name: "Submit" }).click();
	await expect(page.getByText(/at least one type of voting/)).toBeVisible();

	await page.getByLabel(PLURALITY).check();
	for (let i = 0; i < 2; i++) {
		await page.getByRole("button", { name: "Delete choice 1" }).click();
	}
	await page.getByRole("button", { name: "Submit" }).click();
	await expect(page.getByText(/between 2 and 20 choices/)).toBeVisible();
});

test("a protected poll takes one vote from each account and none from visitors", async ({
	page,
	browser,
}) => {
	const path = await createPoll(page, {
		title: "Members only",
		choices: ["Yes", "No", "Maybe"],
		systems: [PLURALITY],
		isProtected: true,
	});
	await page.getByRole("button", { name: "Vote", exact: true }).click();
	await expect(page.getByText(/This poll is protected/)).toBeVisible();

	const member = await browser.newPage();
	await signUp(member, "Grace");
	await member.goto(path);
	await vote(member);
	await member.goto(path);
	await member.getByRole("button", { name: "Vote", exact: true }).click();
	await expect(member.getByText(/You may only vote once/)).toBeVisible();
	await member.close();
});

test("the same votes can elect a different winner under each system", async ({
	page,
}) => {
	await page.goto("/poll/sample-dinner/results");
	await expect(page.getByText(/^Winner:/)).toHaveText([
		/Tacos/,
		/Ramen/,
		/Pizza/,
	]);
	await expect(page.getByText("How the runoff went")).toBeVisible();

	// The table and the chart use the same color for a choice
	const results = page.locator("section").first();
	const slice = results.locator("g", { hasText: /^Choice 3/ }).last();
	const color = await slice.locator("path").getAttribute("color");
	const dot = results.getByRole("row", { name: "Pizza" }).locator("span");
	await expect(dot).toHaveCSS("background-color", color ?? "");
});

test("private polls open by link, but aren't listed or indexed", async ({
	page,
}) => {
	await page.goto("/polls");
	await expect(
		page.getByRole("heading", { name: "Movie night pick" }),
	).toBeVisible();
	await expect(page.getByText("Surprise party date")).toHaveCount(0);

	await page.goto("/poll/sample-private");
	await expect(
		page.getByRole("heading", { name: "Surprise party date" }),
	).toBeVisible();
	await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
		"content",
		"noindex",
	);
});
