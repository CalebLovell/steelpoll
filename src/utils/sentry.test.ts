import * as Sentry from '@sentry/nextjs';

import { ExpectedError, reportError } from './sentry';
import { beforeEach, expect, it, vi } from 'vitest';

import { FirebaseError } from 'firebase/app';

vi.mock(`@sentry/nextjs`, () => ({ captureException: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

it(`reports errors nobody planned for`, () => {
	const errors = [new Error(`Broken`), new FirebaseError(`invalid-argument`, `Broken`), new FirebaseError(`auth/new-problem`, `Broken`)];
	errors.forEach(reportError);
	expect(vi.mocked(Sentry.captureException).mock.calls).toEqual(errors.map(error => [error]));
});

it.each([
	new FirebaseError(`unavailable`, `Offline`),
	new FirebaseError(`auth/invalid-credential`, `Wrong password`),
	new ExpectedError(`Please log in again.`),
])(`doesn't report what happens in normal use: $message`, error => {
	reportError(error);
	expect(Sentry.captureException).not.toHaveBeenCalled();
});
