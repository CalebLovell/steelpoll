import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPollPageProps, getRecentPublicPolls } from "./serverData";

type Docs = Record<string, Record<string, unknown>>;
const db = vi.hoisted(() => ({ polls: {} as Docs, users: {} as Docs }));

// A minimal stand-in for the parts of the Admin SDK that serverData uses
vi.mock("@utils/firebaseAdmin", () => {
	const snapshot = (docs: Docs, id: string) => ({
		id,
		exists: id in docs,
		data: () => docs[id],
	});
	return {
		firestore: {
			collection: (name: `polls` | `users`) => ({
				doc: (id: string) => ({ get: async () => snapshot(db[name], id) }),
				orderBy: (field: string) => ({
					limit: (count: number) => ({
						get: async () => ({
							docs: Object.keys(db[name])
								.sort((a, b) =>
									String(db[name][b][field]).localeCompare(
										String(db[name][a][field]),
									),
								)
								.slice(0, count)
								.map((id) => snapshot(db[name], id)),
						}),
					}),
				}),
			}),
		},
	};
});

const makePoll = (overrides = {}) => ({
	title: "Lunch?",
	choices: [],
	votingSystems: [],
	options: { private: false, protected: false },
	createdAt: "2026-01-01T00:00:00.000Z",
	updatedAt: "2026-01-01T00:00:00.000Z",
	userId: null,
	...overrides,
});

const load = (pollId: string) =>
	getPollPageProps({ params: { pollId } } as any) as Promise<any>;

beforeEach(() => {
	db.polls = {};
	db.users = {};
});

describe("getPollPageProps", () => {
	it(`shows the not found page for a poll that doesn't exist`, async () => {
		expect(await load("missing")).toEqual({ notFound: true });
	});

	it.each(["a/b", "..", "__reserved__"])(
		"shows the not found page for the invalid id %s",
		async (id) => {
			expect(await load(id)).toEqual({ notFound: true });
		},
	);

	it(`only exposes the creator's name, never their email`, async () => {
		db.polls.p1 = makePoll({ userId: "u1" });
		db.users.u1 = {
			name: "Ada",
			email: "ada@example.com",
			providerId: "github.com",
		};
		const result = await load("p1");
		expect(result.props.creatorName).toBe("Ada");
		expect(JSON.stringify(result)).not.toContain("ada@example.com");
	});

	it("works for anonymous polls and deleted accounts", async () => {
		db.polls.p1 = makePoll();
		db.polls.p2 = makePoll({ userId: "deleted" });
		expect((await load("p1")).props).toMatchObject({
			poll: { id: "p1" },
			creatorName: null,
		});
		expect((await load("p2")).props.creatorName).toBeNull();
	});
});

describe("getRecentPublicPolls", () => {
	it("returns the 20 newest public polls, newest first", async () => {
		for (let day = 1; day <= 25; day++) {
			const date = `2026-01-${String(day).padStart(2, "0")}T00:00:00.000Z`;
			db.polls[`day${day}`] = makePoll({
				createdAt: date,
				options: { private: day === 25, protected: false },
			});
		}
		const ids = (await getRecentPublicPolls()).map((x) => x.id);
		expect(ids).toHaveLength(20);
		expect(ids[0]).toBe("day24");
		expect(ids[19]).toBe("day5");
	});
});
