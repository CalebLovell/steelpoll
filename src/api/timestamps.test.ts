import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createPoll } from './polls';
import { createUser } from './user';
import { createVote } from './votes';

const saved = vi.hoisted(() => [] as { createdAt: string; updatedAt: string }[]);

vi.mock(`@utils/firebaseClient`, () => {
	const doc = () => ({ id: `id`, set: async data => saved.push(data), collection });
	const collection = () => ({ doc });
	return { default: { firestore: () => ({ collection }) } };
});

beforeEach(() => {
	saved.length = 0;
	vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

it.each([
	[`polls`, () => createPoll({} as any)],
	[`votes`, () => createVote({ pollId: `p`, userId: null })],
	[`users`, () => createUser({ uid: `u` })],
])(`stamps %s with the time they are saved, not the time the page loaded`, async (_, create) => {
	for (const time of [`2030-01-01T10:00:00.000Z`, `2030-01-01T11:00:00.000Z`]) {
		vi.setSystemTime(new Date(time));
		await create();
	}
	expect(saved.map(x => x.createdAt)).toEqual([`2030-01-01T10:00:00.000Z`, `2030-01-01T11:00:00.000Z`]);
	expect(saved.map(x => x.updatedAt)).toEqual(saved.map(x => x.createdAt));
});
