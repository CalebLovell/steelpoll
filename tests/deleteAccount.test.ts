import { deleteUserData } from "@utils/deleteAccount";
import { firestore } from "@utils/firebaseAdmin";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("@utils/firebaseAdmin", async () => {
	const { initializeApp } = await import("firebase-admin/app");
	const { getFirestore } = await import("firebase-admin/firestore");
	return {
		firestore: getFirestore(
			initializeApp({ projectId: "demo-steelpoll-delete" }),
		),
	};
});

const read = async (path: string) => (await firestore.doc(path).get()).data();
const readVotes = async (pollId: string) =>
	(await firestore.collection(`polls/${pollId}/results`).get()).docs.map(
		(x) => ({ id: x.id, ...x.data() }),
	);

beforeEach(async () => {
	// This must never touch the real database
	if (!process.env.FIRESTORE_EMULATOR_HOST)
		throw new Error("Run this with yarn test:db");
	await firestore.recursiveDelete(firestore.collection("users"));
	await firestore.recursiveDelete(firestore.collection("polls"));

	await firestore.doc("users/ada").set({ name: "Ada" });
	await firestore.doc("users/bob").set({ name: "Bob" });
	await firestore.doc("polls/adas").set({ userId: "ada" });
	await firestore
		.doc("polls/adas/results/ada")
		.set({ userId: "ada", choice: 1 });
	await firestore
		.doc("polls/adas/results/bob")
		.set({ userId: "bob", choice: 2 });
	await firestore.doc("polls/bobs").set({ userId: "bob" });
	await firestore
		.doc("polls/bobs/results/ada")
		.set({ userId: "ada", choice: 3 });
	await firestore
		.doc("polls/bobs/results/bob")
		.set({ userId: "bob", choice: 4 });
});

it(`deletes the user's profile, polls and the votes on them`, async () => {
	await deleteUserData("ada");
	expect(await read("users/ada")).toBeUndefined();
	expect(await read("polls/adas")).toBeUndefined();
	expect(await readVotes("adas")).toEqual([]);
});

it("keeps their votes on other polls, without saying who cast them", async () => {
	await deleteUserData("ada");
	const votes = await readVotes("bobs");
	expect(votes).toHaveLength(2);
	expect(votes).toContainEqual({
		id: expect.not.stringMatching(/^ada$/),
		userId: null,
		choice: 3,
	});
});

it("leaves everyone else alone, and can be run again", async () => {
	await deleteUserData("ada");
	await deleteUserData("ada");
	expect(await read("users/bob")).toEqual({ name: "Bob" });
	expect(await read("polls/bobs")).toEqual({ userId: "bob" });
	expect(await readVotes("bobs")).toContainEqual({
		id: "bob",
		userId: "bob",
		choice: 4,
	});
});

it("handles more votes than fit in one batch", async () => {
	const batch = firestore.batch();
	for (let i = 0; i < 450; i++)
		batch.set(firestore.doc(`polls/adas/results/voter${i}`), { userId: null });
	await batch.commit();
	await deleteUserData("ada");
	expect(await readVotes("adas")).toEqual([]);
});
