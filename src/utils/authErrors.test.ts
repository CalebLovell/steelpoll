import { FirebaseError } from "firebase/app";
import { expect, it } from "vitest";
import { getAuthErrorMessage } from "./authErrors";

it("explains how to log in when the email belongs to another login method", () => {
	const code = "auth/account-exists-with-different-credential";
	expect(
		getAuthErrorMessage(new FirebaseError(code, `Firebase: Error (${code}).`)),
	).toMatch(/log in the way you first signed up/);
});

it(`keeps the code of errors it doesn't know, so they can be looked up`, () => {
	expect(
		getAuthErrorMessage(
			new FirebaseError("auth/new-problem", "Firebase: Error"),
		),
	).toBe("Something went wrong. Please try again. (auth/new-problem)");
});

it("leaves our own messages alone", () => {
	expect(getAuthErrorMessage(new Error("Please log in again."))).toBe(
		"Please log in again.",
	);
});
