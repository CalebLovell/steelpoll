import { beforeEach, expect, it, vi } from 'vitest';
import { loginWithEmail, loginWithGoogle, signUpWithEmail } from './authentication';

const db = vi.hoisted(() => ({ profiles: {} as Record<string, any>, isDown: false }));
const user = vi.hoisted(() => ({
	uid: `u`,
	displayName: null as string | null,
	email: `ada@example.com`,
	providerData: [{ providerId: `password` }],
}));

vi.mock(`@utils/firebaseClient`, () => ({ auth: {}, firestore: {} }));
vi.mock(`firebase/auth`, () => ({
	createUserWithEmailAndPassword: async () => ({ user }),
	signInWithEmailAndPassword: async () => ({ user }),
	signInWithPopup: async () => ({ user }),
	updateProfile: async (_, { displayName }) => void (user.displayName = displayName),
	GoogleAuthProvider: class {},
	GithubAuthProvider: class {},
}));
vi.mock(`firebase/firestore`, () => ({
	doc: (_, __, id) => id,
	getDoc: async id => ({ exists: () => id in db.profiles, data: () => db.profiles[id] }),
	setDoc: async (id, data) => {
		if (db.isDown) throw new Error(`offline`);
		db.profiles[id] = data;
	},
}));

const signup = { name: `Ada`, email: `ada@example.com`, password: `secret`, comment: `` };

const plausible = vi.fn();

beforeEach(() => {
	plausible.mockClear();
	vi.stubGlobal(`window`, { plausible });
	db.profiles = {};
	db.isDown = false;
	user.displayName = null;
	vi.stubGlobal(`fetch`, async () => ({ status: 200 }));
});

it(`doesn't create a login for a bot`, async () => {
	vi.stubGlobal(`fetch`, async () => ({ status: 403 }));
	await expect(signUpWithEmail(signup)).rejects.toThrow(/GitHub or Google/);
	expect(db.profiles).toEqual({});
	expect(user.displayName).toBeNull();
});

it.each([
	[`is broken`, async () => ({ status: 500 })],
	[`is blocked`, () => Promise.reject(new TypeError(`Failed to fetch`))],
])(`still lets people sign up when the bot check %s`, async (_, fetchMock) => {
	vi.stubGlobal(`fetch`, fetchMock);
	await signUpWithEmail(signup);
	expect(db.profiles.u).toMatchObject({ name: `Ada` });
});

it(`still lets people sign up when the bot check never answers`, async () => {
	vi.useFakeTimers();
	vi.stubGlobal(`fetch`, () => new Promise(() => undefined));
	const result = signUpWithEmail(signup);
	await vi.advanceTimersByTimeAsync(8000);
	await result;
	vi.useRealTimers();
	expect(db.profiles.u).toMatchObject({ name: `Ada` });
});

it(`saves a profile when someone signs up`, async () => {
	await signUpWithEmail(signup);
	expect(db.profiles.u).toMatchObject({ name: `Ada`, email: `ada@example.com`, providerId: `password` });
	expect(plausible.mock.calls).toEqual([[`Account Created`]]);
});

it(`adds the missing profile, with its name, the next time they log in after an interrupted sign up`, async () => {
	db.isDown = true;
	await expect(signUpWithEmail(signup)).rejects.toThrow();
	db.isDown = false;
	await loginWithEmail(signup);
	expect(db.profiles.u).toMatchObject({ name: `Ada` });
});

it(`leaves an existing profile alone`, async () => {
	db.profiles.u = { name: `Original` };
	await loginWithEmail(signup);
	await loginWithGoogle();
	expect(db.profiles.u).toEqual({ name: `Original` });
	expect(plausible).not.toHaveBeenCalled();
});

it(`still logs in when the missing profile can't be saved`, async () => {
	db.isDown = true;
	await expect(loginWithEmail(signup)).resolves.toBeUndefined();
});
