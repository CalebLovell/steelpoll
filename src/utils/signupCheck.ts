import { ExpectedError } from '@utils/sentry';

export const SIGNUP_CHECK_PATH = `/api/account/signup-check`;

const TIMEOUT_MS = 8000;

/**
 * Stops automated sign ups. Only a clear "this is a bot" answer blocks anyone:
 * if the check itself is slow, broken or blocked by a browser extension, the person can still sign up.
 */
export const assertNotBot = async (trap: string) => {
	const check = fetch(SIGNUP_CHECK_PATH, {
		method: `POST`,
		headers: { 'Content-Type': `application/json` },
		body: JSON.stringify({ trap }),
	}).then(
		res => res.status,
		() => null
	);
	const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), TIMEOUT_MS));
	if ((await Promise.race([check, timeout])) === 403) {
		throw new ExpectedError(
			`This looked like an automated sign up, so we stopped it. If you're a real person, please continue with GitHub or Google instead.`
		);
	}
};
