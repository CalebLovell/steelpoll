import * as Sentry from "@sentry/nextjs";

import { isKnownAuthError } from "./authErrors";

// Shared by the browser (instrumentation-client.ts) and the server (instrumentation.ts)
export const sentryOptions = {
	dsn: "https://efa1290915604f23b12e56c17569512c@o749062.ingest.sentry.io/5791314",
	enabled:
		process.env.NODE_ENV === "production" &&
		!process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS,
	// Only what is needed to fix an error, such as the type of browser, and not who ran into it. Sentry collects all of these by default.
	dataCollection: {
		userInfo: false,
		cookies: false,
		httpHeaders: { request: { allow: ["user-agent"] }, response: false },
		httpBodies: [],
		urlQueryParams: false,
		databaseQueryData: false,
		stackFrameVariables: false,
	},
};

// An error whose message is for the person using the site, such as being asked to log in again
export class ExpectedError extends Error {}

// Things that happen in normal use, and that the person is already told about
const isExpected = (error: unknown) => {
	if (error instanceof ExpectedError) return true;
	// Checked by name, because importing Firebase here would add it to every page
	if (!(error instanceof Error) || error.name !== "FirebaseError") return false;
	const { code } = error as Error & { code: string };
	return code === "unavailable" || isKnownAuthError(code);
};

// Sentry only sees errors that nothing catches, so errors we catch have to be passed on
export const reportError = (error: unknown) => {
	if (!isExpected(error)) Sentry.captureException(error);
};
