import { expect, test } from "@playwright/test";
import { createPoll, PASSWORD, signUp } from "./helpers";

test("sign up, log out, log back in, then delete the account", async ({
	page,
	isMobile,
}) => {
	const email = await signUp(page, "Lin");
	const path = await createPoll(page, {
		title: "Lin's poll",
		choices: ["A", "B", "C"],
		systems: ["First Past the Post"],
	});
	await expect(page.getByText(/Poll created by Lin/)).toBeVisible();

	await page.goto("/account");
	await expect(page.getByText(email)).toBeVisible();
	await expect(page.getByRole("heading", { name: "Lin's poll" })).toBeVisible();

	if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
	else await page.getByRole("button", { name: "Open user menu" }).click();
	await page.getByText(/^Log ?out$/i).click();
	await expect(page.getByText("Logged out.")).toBeVisible();

	await page.goto("/login");
	await page.getByLabel("Email Address").fill(email);
	const password = page.getByLabel("Password", { exact: true });
	const logIn = page.getByRole("button", { name: "Log In", exact: true });
	await password.fill("not-the-password");
	await logIn.click();
	await expect(page.getByRole("status")).toContainText(/password/i);
	await password.fill(PASSWORD);
	await logIn.click();
	await expect(page.getByText("Logged in.")).toBeVisible();

	await page.goto("/account");
	page.on("dialog", (dialog) => dialog.accept());
	await page.getByRole("button", { name: "Delete Account" }).click();
	await expect(page.getByText("Account deleted!")).toBeVisible();
	expect((await page.goto(path))?.status()).toBe(404);
});

test("the account page sends visitors to log in", async ({ page }) => {
	await page.goto("/account");
	await expect(page).toHaveURL(/\/login$/);
});
