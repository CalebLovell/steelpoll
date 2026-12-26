import { calculateBordaResults, calculateFPTPResults, calculateInstantRunoffResults, calculateSTARResults } from './calculateResults';
import { describe, expect, it } from 'vitest';

const [A, B, C] = [0, 1, 2];
const choices = [
	{ id: A, choice: `A` },
	{ id: B, choice: `B` },
	{ id: C, choice: `C` },
];

const shares = (votes: { choiceId: number; value: number }[]) => Object.fromEntries(votes.map(x => [x.choiceId, x.value]));

describe(`first past the post`, () => {
	const vote = (...choiceIds: number[]) =>
		calculateFPTPResults(
			choiceIds.map(choiceId => ({ choiceId })),
			choices
		);

	it(`picks the choice with the most votes`, () => {
		const { votes, winners } = vote(A, B, B, B);
		expect(winners).toEqual([B]);
		expect(shares(votes)).toEqual({ [A]: 0.25, [B]: 0.75, [C]: 0 });
	});

	it(`reports every winner of a tie`, () => {
		expect(vote(A, B).winners).toEqual([A, B]);
	});
});

describe(`Borda count (older ranked choice polls)`, () => {
	const vote = (...ballots: number[][]) => calculateBordaResults(ballots.map(b => b.map((choiceId, order) => ({ choiceId, order }))));

	it(`gives more points to higher rankings`, () => {
		const { votes, winners } = vote([A, B, C]);
		expect(winners).toEqual([A]);
		expect(shares(votes)).toEqual({ [A]: 3 / 6, [B]: 2 / 6, [C]: 1 / 6 });
	});

	it(`can prefer a broadly liked choice over the one with the most first places`, () => {
		// A has 3 of 5 first places but is last for everyone else: A 11 points, B 12, C 7
		expect(vote([A, B, C], [A, B, C], [A, B, C], [B, C, A], [B, C, A]).winners).toEqual([B]);
	});

	it(`reports every winner of a tie`, () => {
		expect(vote([A, B], [B, A]).winners).toEqual([A, B]);
	});
});

describe(`ranked choice (instant runoff)`, () => {
	const D = 3;
	const vote = (...ballots: number[][]) => {
		const ids = Array.from(new Set(ballots.flat())).sort();
		return calculateInstantRunoffResults(
			ballots.map(b => b.map((choiceId, order) => ({ choiceId, order }))),
			ids.map(id => ({ id, choice: String(id) }))
		);
	};
	const repeat = (count: number, ballot: number[]) => Array(count).fill(ballot);

	it(`stops as soon as a choice has more than half of the votes`, () => {
		const { winners, rounds, votes } = vote([A, B, C], [A, C, B], [B, C, A]);
		expect(winners).toEqual([A]);
		expect(rounds).toHaveLength(1);
		expect(shares(votes)).toEqual({ [A]: 2 / 3, [B]: 1 / 3, [C]: 0 });
	});

	it(`moves votes to the next choice when a choice is eliminated`, () => {
		// The standard Tennessee capital example: Memphis leads the first round, but Knoxville wins
		const [memphis, nashville, chattanooga, knoxville] = [A, B, C, D];
		const { winners, rounds } = vote(
			...repeat(42, [memphis, nashville, chattanooga, knoxville]),
			...repeat(26, [nashville, chattanooga, knoxville, memphis]),
			...repeat(15, [chattanooga, knoxville, nashville, memphis]),
			...repeat(17, [knoxville, chattanooga, nashville, memphis])
		);
		expect(winners).toEqual([knoxville]);
		expect(rounds.map(x => x.eliminated)).toEqual([[chattanooga], [nashville], []]);
		expect(rounds[2].votes).toEqual([
			{ choiceId: knoxville, count: 58 },
			{ choiceId: memphis, count: 42 },
		]);
	});

	it(`can pick a different winner than the Borda count`, () => {
		const ballots = [...repeat(3, [A, B, C]), ...repeat(2, [B, C, A])];
		expect(vote(...ballots).winners).toEqual([A]);
		expect(calculateBordaResults(ballots.map(b => b.map((choiceId, order) => ({ choiceId, order })))).winners).toEqual([B]);
	});

	it(`breaks a tie for last place by the previous round`, () => {
		// D goes first and its vote moves to C, so B and C tie on 3. C had fewer votes in the round before, so it goes next
		const { rounds, winners } = vote(...repeat(4, [A, B, C, D]), ...repeat(3, [B, A, C, D]), ...repeat(2, [C, B, A, D]), [D, C, B, A]);
		expect(rounds[0].eliminated).toEqual([D]);
		expect(rounds[1].eliminated).toEqual([C]);
		expect(winners).toEqual([B]);
	});

	it(`breaks a first round tie for last place head-to-head`, () => {
		// B and C have one vote each, but three of the four voters prefer B to C
		expect(vote([A, B, C], [A, B, C], [B, A, C], [C, A, B]).rounds[0].eliminated).toEqual([C]);
	});

	it(`reports a tie that nothing can break`, () => {
		expect(vote([A, B], [B, A]).winners).toEqual([A, B]);
		expect(vote([A, B, C], [B, C, A], [C, A, B]).winners).toEqual([A, B, C]);
	});

	it(`handles having no ballots`, () => {
		expect(calculateInstantRunoffResults([], choices).winners).toEqual([]);
	});
});

describe(`STAR`, () => {
	// Each ballot lists the scores for A, B, C... in order
	const vote = (...ballots: number[][]) => calculateSTARResults(ballots.map(b => b.map((value, choiceId) => ({ choiceId, value }))));

	it(`lets the runoff overturn the highest total score`, () => {
		// A scores 11 to B's 10, but two of the three voters prefer B
		const { votes, winners } = vote([5, 1, 1], [3, 4, 1], [3, 5, 1]);
		expect(votes.map(x => x.choiceId)).toEqual([A, B, C]);
		expect(winners).toEqual([B]);
	});

	it(`shows each choice's share of all points`, () => {
		expect(shares(vote([5, 3, 2]).votes)).toEqual({ [A]: 0.5, [B]: 0.3, [C]: 0.2 });
	});

	it(`only sends two choices to the runoff when the top two are tied on score`, () => {
		// A and B score 12, C scores 11. A beats B on two ballots to one, so C's one ballot must not matter
		const ballots = [
			[4, 3, 5],
			[5, 4, 1],
			[3, 5, 5],
		];
		expect(vote(...ballots).winners).toEqual([A]);
	});

	it(`breaks a tie for second place head-to-head`, () => {
		// A scores 9. B and C both score 8, but C beats B on two ballots to one, so A faces only C.
		// That runoff is tied at one ballot each, so A wins on total score
		const ballots = [
			[3, 4, 1],
			[2, 2, 3],
			[4, 2, 4],
		];
		expect(vote(...ballots).winners).toEqual([A]);
	});

	it(`breaks a tied runoff by total score`, () => {
		// One ballot each way, but A scores 8 to B's 6
		expect(vote([5, 2, 1], [3, 4, 1]).winners).toEqual([A]);
	});

	it(`reports a tie that nothing can break`, () => {
		expect(vote([3, 3, 3]).winners).toEqual([A, B, C]);
		expect(vote([5, 1, 1], [1, 5, 1]).winners).toEqual([A, B]);
	});

	it(`handles having no ballots`, () => {
		expect(vote()).toEqual({ votes: [], winners: [] });
	});
});
