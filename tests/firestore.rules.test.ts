import { readFileSync } from "node:fs";
import {
	assertFails,
	assertSucceeds,
	initializeTestEnvironment,
	type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
	collection,
	deleteDoc,
	doc,
	getDoc,
	getDocs,
	limit,
	query,
	setDoc,
	updateDoc,
	where,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

let env: RulesTestEnvironment;
const now = "2026-01-01T00:00:00.000Z";

const makePoll = (overrides = {}) => ({
	title: "Lunch?",
	description: "",
	choices: [
		{ id: 0, choice: "Pizza" },
		{ id: 1, choice: "Salad" },
	],
	votingSystems: [{ id: 0, slug: "first-past-the-post" }],
	options: { private: false, protected: false },
	userId: null,
	createdAt: now,
	updatedAt: now,
	...overrides,
});

const makeVote = (pollId: string, overrides = {}) => ({
	pollId,
	userId: null,
	firstPastThePost: { choiceId: 0 },
	createdAt: now,
	updatedAt: now,
	...overrides,
});

const visitor = () => env.unauthenticatedContext().firestore() as any;
const as = (uid: string) => env.authenticatedContext(uid).firestore() as any;

beforeAll(async () => {
	env = await initializeTestEnvironment({
		projectId: "demo-steelpoll-rules",
		firestore: {
			host: "127.0.0.1",
			port: 8080,
			rules: readFileSync("firestore.rules", "utf8"),
		},
	});
});
afterAll(() => env.cleanup());

beforeEach(async () => {
	await env.clearFirestore();
	await env.withSecurityRulesDisabled(async (context) => {
		const db = context.firestore() as any;
		await setDoc(doc(db, "users/ada"), {
			name: "Ada",
			email: "ada@example.com",
		});
		await setDoc(doc(db, "polls/public"), makePoll());
		await setDoc(
			doc(db, "polls/private"),
			makePoll({ userId: "ada", options: { private: true, protected: false } }),
		);
		await setDoc(
			doc(db, "polls/protected"),
			makePoll({ options: { private: false, protected: true } }),
		);
	});
});

describe("users", () => {
	it("are only readable by themselves", async () => {
		await assertSucceeds(getDoc(doc(as("ada"), "users/ada")));
		await assertFails(getDoc(doc(visitor(), "users/ada")));
		await assertFails(getDoc(doc(as("bob"), "users/ada")));
	});

	it(`can't be listed`, async () => {
		await assertFails(getDocs(collection(visitor(), "users")));
		await assertFails(getDocs(query(collection(as("ada"), "users"), limit(1))));
	});

	it("can only create and delete their own profile", async () => {
		await assertSucceeds(setDoc(doc(as("bob"), "users/bob"), { name: "Bob" }));
		await assertFails(setDoc(doc(visitor(), "users/eve"), { name: "Eve" }));
		await assertFails(setDoc(doc(as("bob"), "users/eve"), { name: "Eve" }));
		await assertFails(deleteDoc(doc(as("bob"), "users/ada")));
		await assertSucceeds(deleteDoc(doc(as("ada"), "users/ada")));
	});
});

describe("polls", () => {
	const polls = (db: any) => collection(db, "polls");

	it("can be opened by anyone with the link", async () => {
		await assertSucceeds(getDoc(doc(visitor(), "polls/private")));
	});

	it("only list public polls and your own", async () => {
		await assertSucceeds(
			getDocs(query(polls(visitor()), where("options.private", "==", false))),
		);
		await assertFails(
			getDocs(query(polls(visitor()), where("options.private", "==", true))),
		);
		await assertFails(getDocs(polls(visitor())));
		await assertSucceeds(
			getDocs(query(polls(as("ada")), where("userId", "==", "ada"))),
		);
		await assertFails(
			getDocs(query(polls(as("bob")), where("userId", "==", "ada"))),
		);
	});

	it(`can be created by anyone, but not in someone else's name`, async () => {
		await assertSucceeds(setDoc(doc(visitor(), "polls/new1"), makePoll()));
		await assertSucceeds(
			setDoc(doc(as("ada"), "polls/new2"), makePoll({ userId: "ada" })),
		);
		await assertFails(
			setDoc(doc(visitor(), "polls/new3"), makePoll({ userId: "ada" })),
		);
	});

	it.each([
		["an empty title", { title: "" }],
		["a huge title", { title: "x".repeat(101) }],
		["one choice", { choices: [{ id: 0, choice: "Only" }] }],
		["unknown fields", { extra: true }],
		["missing options", { options: {} }],
	])(`can't be created with %s`, async (_, overrides) => {
		await assertFails(setDoc(doc(visitor(), "polls/bad"), makePoll(overrides)));
	});

	it(`can't be edited or deleted`, async () => {
		await assertFails(
			updateDoc(doc(as("ada"), "polls/private"), { title: "Changed" }),
		);
		await assertFails(deleteDoc(doc(as("ada"), "polls/private")));
	});
});

describe("votes", () => {
	const cast = (db: any, pollId: string, voteId: string, overrides = {}) =>
		setDoc(
			doc(db, `polls/${pollId}/results/${voteId}`),
			makeVote(pollId, overrides),
		);

	it("can be cast and read by anyone on an open poll", async () => {
		await assertSucceeds(cast(visitor(), "public", "random"));
		await assertSucceeds(
			getDocs(collection(visitor(), "polls/public/results")),
		);
	});

	it("need an account on a protected poll", async () => {
		await assertFails(cast(visitor(), "protected", "random"));
		await assertFails(cast(as("bob"), "protected", "random"));
		await assertSucceeds(
			cast(as("bob"), "protected", "bob", { userId: "bob" }),
		);
	});

	it(`can't be cast twice by the same user`, async () => {
		await assertSucceeds(
			cast(as("bob"), "protected", "bob", { userId: "bob" }),
		);
		await assertFails(cast(as("bob"), "protected", "bob", { userId: "bob" }));
		await assertFails(
			cast(as("bob"), "protected", "another", { userId: "bob" }),
		);
	});

	it(`can't be cast in someone else's name`, async () => {
		await assertFails(cast(visitor(), "public", "ada", { userId: "ada" }));
		await assertFails(cast(as("bob"), "public", "ada", { userId: "ada" }));
	});

	it(`can't be cast on a missing poll, for another poll, or with extra ballot entries`, async () => {
		await assertFails(cast(visitor(), "missing", "random"));
		await assertFails(
			cast(visitor(), "public", "random", { pollId: "protected" }),
		);
		await assertFails(
			cast(visitor(), "public", "random", {
				STAR: Array(3).fill({ choiceId: 0, value: 5 }),
			}),
		);
	});
});
