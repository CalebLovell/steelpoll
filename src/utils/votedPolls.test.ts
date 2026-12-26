import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { hasVotedInThisBrowser, rememberVoteInThisBrowser } from './votedPolls';

let saved: Record<string, string>;

beforeEach(() => {
	saved = {};
	vi.stubGlobal(`localStorage`, {
		getItem: (key: string) => saved[key] ?? null,
		setItem: (key: string, value: string) => (saved[key] = value),
	});
});
afterEach(() => vi.unstubAllGlobals());

it(`remembers only the polls that were voted on`, () => {
	rememberVoteInThisBrowser(`a`);
	rememberVoteInThisBrowser(`b`);
	expect([`a`, `b`, `c`].map(hasVotedInThisBrowser)).toEqual([true, true, false]);
});

it(`forgets the oldest polls instead of growing forever`, () => {
	for (let i = 0; i <= 500; i++) rememberVoteInThisBrowser(`poll-${i}`);
	expect(hasVotedInThisBrowser(`poll-0`)).toBe(false);
	expect(hasVotedInThisBrowser(`poll-500`)).toBe(true);
});

it.each([`not json`, `{}`, `null`])(`copes with unexpected saved data: %s`, value => {
	vi.stubGlobal(`localStorage`, { getItem: () => value, setItem: () => undefined });
	expect(hasVotedInThisBrowser(`a`)).toBe(false);
});

it(`never stops a vote when storage is blocked`, () => {
	const blocked = () => {
		throw new Error(`Access denied`);
	};
	vi.stubGlobal(`localStorage`, { getItem: blocked, setItem: blocked });
	expect(() => rememberVoteInThisBrowser(`a`)).not.toThrow();
	expect(hasVotedInThisBrowser(`a`)).toBe(false);
});
