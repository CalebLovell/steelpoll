import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/**
 * Fills the local Firebase emulators with sample polls, votes and an account, for the browser tests, the screenshots
 * and `yarn dev:sample`. It's safe to run again.
 */

// This must never touch the real database
if (
	!process.env.FIRESTORE_EMULATOR_HOST ||
	!process.env.FIREBASE_AUTH_EMULATOR_HOST
) {
	throw new Error("Run this through one of the scripts in package.json");
}

initializeApp({ projectId: process.env.GCLOUD_PROJECT });
const firestore = getFirestore();
const auth = getAuth();

const ALL_SYSTEMS = [
	{ id: 0, slug: "first-past-the-post" },
	{ id: 1, slug: "instant-runoff" },
	{ id: 2, slug: "STAR" },
];

/** How many people share a ballot, and their scores from 1 to 5 for each choice, in order. Higher scores rank higher */
type Ballots = [people: number, scores: number[]][];

interface SamplePoll {
	id: string;
	title: string;
	description?: string;
	choices: string[];
	ballots: Ballots;
	systems?: string[];
	isPrivate?: boolean;
	isProtected?: boolean;
	userId?: string;
	hoursAgo: number;
}

const POLLS: SamplePoll[] = [
	{
		// The most first choices, the last one standing and the best scores are three different places
		id: "sample-dinner",
		title: "Where should we eat on Friday?",
		description: "One poll counted three ways, with three different winners",
		choices: ["Tacos", "Ramen", "Pizza", "Thai", "Burgers"],
		ballots: [
			[8, [5, 1, 3, 2, 1]],
			[5, [1, 5, 4, 3, 1]],
			[4, [1, 4, 3, 5, 2]],
			[3, [2, 3, 5, 4, 1]],
			[2, [1, 3, 4, 2, 5]],
		],
		userId: "ada",
		hoursAgo: 3,
	},
	{
		id: "sample-movie",
		title: "Movie night pick",
		choices: ["Paddington 2", "Alien", "Spirited Away", "Heat"],
		ballots: [
			[6, [5, 1, 4, 2]],
			[4, [2, 5, 3, 4]],
			[5, [3, 2, 5, 1]],
		],
		hoursAgo: 20,
	},
	{
		id: "sample-hike",
		title: "Which trail for Saturday's hike?",
		choices: ["Ridge loop", "Lake path", "Waterfall"],
		ballots: [
			[3, [5, 2, 4]],
			[4, [1, 3, 5]],
		],
		systems: ["instant-runoff"],
		hoursAgo: 30,
	},
	{
		id: "sample-book",
		title: "Next book for the book club",
		description: "Members only, one vote each",
		choices: ["Piranesi", "Middlemarch", "Kindred"],
		ballots: [[2, [5, 3, 4]]],
		isProtected: true,
		userId: "ada",
		hoursAgo: 50,
	},
	{
		id: "sample-name",
		title: "What should we name the office plant?",
		choices: ["Fernie Sanders", "Leaf Erikson", "Robert Plant"],
		ballots: [
			[7, [2, 4, 5]],
			[5, [5, 3, 1]],
		],
		systems: ["first-past-the-post"],
		hoursAgo: 75,
	},
	{
		id: "sample-snack",
		title: "Best road trip snack",
		choices: ["Trail mix", "Pretzels", "Gummy bears", "Beef jerky"],
		ballots: [
			[4, [2, 4, 5, 1]],
			[3, [5, 3, 1, 4]],
		],
		systems: ["STAR"],
		hoursAgo: 100,
	},
	{
		id: "sample-private",
		title: "Surprise party date",
		choices: ["The 12th", "The 19th"],
		ballots: [[2, [5, 2]]],
		isPrivate: true,
		userId: "ada",
		hoursAgo: 5,
	},
	{
		id: "sample-empty",
		title: "Coffee or tea?",
		choices: ["Coffee", "Tea"],
		ballots: [],
		hoursAgo: 120,
	},
];

const toBallot = (scores: number[], systems: string[]) => {
	const byPreference = scores
		.map((value, choiceId) => ({ choiceId, value }))
		.sort((a, b) => b.value - a.value);
	return {
		...(systems.includes("first-past-the-post") && {
			firstPastThePost: { choiceId: byPreference[0].choiceId },
		}),
		...(systems.includes("instant-runoff") && {
			rankedChoice: byPreference.map(({ choiceId }, order) => ({
				choiceId,
				order,
			})),
		}),
		...(systems.includes("STAR") && {
			STAR: scores.map((value, choiceId) => ({ choiceId, value })),
		}),
	};
};

const savePoll = async (poll: SamplePoll) => {
	const systems = poll.systems ?? ALL_SYSTEMS.map((x) => x.slug);
	const createdAt = new Date(
		Date.now() - poll.hoursAgo * 60 * 60 * 1000,
	).toISOString();
	const ref = firestore.collection("polls").doc(poll.id);
	await firestore.recursiveDelete(ref);
	const batch = firestore.batch();
	batch.set(ref, {
		title: poll.title,
		description: poll.description ?? "",
		choices: poll.choices.map((choice, id) => ({ id, choice })),
		votingSystems: ALL_SYSTEMS.filter((x) => systems.includes(x.slug)),
		options: {
			private: poll.isPrivate ?? false,
			protected: poll.isProtected ?? false,
		},
		userId: poll.userId ?? null,
		createdAt,
		updatedAt: createdAt,
	});
	for (const [people, scores] of poll.ballots) {
		for (let i = 0; i < people; i++) {
			batch.set(ref.collection("results").doc(), {
				userId: null,
				pollId: poll.id,
				...toBallot(scores, systems),
				createdAt,
				updatedAt: createdAt,
			});
		}
	}
	await batch.commit();
};

const now = new Date().toISOString();
const ada = { name: "Ada", email: "ada@example.com" };
await auth.deleteUser("ada").catch(() => undefined);
await auth.createUser({
	uid: "ada",
	displayName: ada.name,
	email: ada.email,
	password: "sample-password",
});
await firestore
	.collection("users")
	.doc("ada")
	.set({ ...ada, providerId: "password", createdAt: now, updatedAt: now });
await Promise.all(POLLS.map(savePoll));
console.log(
	`Added ${POLLS.length} sample polls. Log in as ada@example.com with the password sample-password.`,
);
