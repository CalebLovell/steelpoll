import { expect, type Page } from "@playwright/test";

export const createPoll = async (
	page: Page,
	{
		title,
		choices,
		systems,
		isProtected = false,
	}: {
		title: string;
		choices: [string, string, string];
		systems: string[];
		isProtected?: boolean;
	},
) => {
	await page.goto("/create");
	await page.getByLabel("Title").fill(title);
	for (const [i, choice] of choices.entries()) {
		await page.getByPlaceholder("Add a choice here...").nth(i).fill(choice);
	}
	for (const system of systems) await page.getByLabel(system).check();
	if (isProtected) await page.getByLabel("Protected").check();
	await page.getByRole("button", { name: "Submit" }).click();
	await expect(page.getByRole("heading", { name: title })).toBeVisible();
	return new URL(page.url()).pathname;
};

export const vote = async (page: Page) => {
	await page.getByRole("button", { name: "Vote", exact: true }).click();
	await expect(page).toHaveURL(/\/results$/);
};

export const PASSWORD = "a-good-password";

/** Signs up with an address nobody else has used, so tests don't affect each other */
export const signUp = async (page: Page, name: string) => {
	const email = `${name.toLowerCase()}-${crypto.randomUUID()}@example.com`;
	await page.goto("/signup");
	await page.getByLabel("Name").fill(name);
	await page.getByLabel("Email Address").fill(email);
	await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
	await page.getByRole("button", { name: "Sign Up", exact: true }).click();
	await expect(page.getByText("Logged in.")).toBeVisible();
	return email;
};
