import { beforeEach, expect, it, vi } from 'vitest';
import handler from '../pages/api/account/signup-check';

const bot = vi.hoisted(() => ({ check: async (): Promise<{ isBot: boolean }> => ({ isBot: false }) }));
vi.mock(`botid/server`, () => ({ checkBotId: () => bot.check() }));

const call = async (body: unknown, method = `POST`) => {
	const res = { statusCode: 0, setHeader: vi.fn(), status: (code: number) => ((res.statusCode = code), res), json: vi.fn() };
	await handler({ method, body, headers: {} } as any, res as any);
	return res.statusCode;
};

beforeEach(() => {
	bot.check = async () => ({ isBot: false });
	vi.spyOn(console, `warn`).mockImplementation(() => undefined);
});

it(`lets people through`, async () => expect(await call({ trap: `` })).toBe(200));

it(`refuses bots`, async () => {
	expect(await call({ trap: `anything` })).toBe(403);
	bot.check = async () => ({ isBot: true });
	expect(await call({ trap: `` })).toBe(403);
});

it(`doesn't refuse anyone when the check itself fails`, async () => {
	bot.check = async () => Promise.reject(new Error(`outage`));
	await expect(call({ trap: `` })).rejects.toThrow(`outage`);
});

it(`only answers POST`, async () => expect(await call({}, `GET`)).toBe(405));
