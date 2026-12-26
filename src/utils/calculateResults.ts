import { countBy } from 'lodash';

import { Choice } from './pollTypes';

export const calculateFPTPResults = (fptpVotes: { choiceId: number }[], choices: Choice[] | undefined) => {
	if (fptpVotes) {
		const voteInfo = countBy(fptpVotes.map(x => x.choiceId));

		const formatVotes = () => {
			const data: { choiceId: number; value: number }[] = [];
			for (const [key, value] of Object.entries(voteInfo)) {
				data.push({ choiceId: Number(key), value: value / fptpVotes.length });
			}
			return data;
		};

		const formattedVotes = formatVotes();

		const noVotesArray: { choiceId: number; value: number }[] = [];

		choices?.forEach(x => {
			const wasVotedFor = formattedVotes.some(y => y.choiceId === x.id);
			if (!wasVotedFor) noVotesArray.push({ choiceId: x.id, value: 0 });
		});

		const formattedPercentVotes = formattedVotes.concat(noVotesArray);

		const calculateWinners = () => {
			const highestVal = formattedPercentVotes.reduce((max, x) => (x.value > max ? x.value : max), formattedPercentVotes[0].value);
			const winners = formattedPercentVotes.filter(x => x.value === highestVal);
			return winners;
		};

		const winners = calculateWinners().map(x => x.choiceId);

		return { votes: formattedPercentVotes, winners };
	} else {
		return { votes: [], winners: [] };
	}
};

interface PointsHolder {
	choice: number;
	points: number;
}

// Only used for ranked choice polls created before SteelPoll switched to instant runoff, so that their winners don't change
export const calculateBordaResults = (rankedChoiceVotes: { choiceId: number; order: number }[][]) => {
	if (rankedChoiceVotes) {
		const allVotesArray: PointsHolder[][] = [];
		rankedChoiceVotes.forEach(vote => {
			const totalPoints = vote?.length;
			const voteArray: PointsHolder[] = [];
			if (totalPoints) {
				vote?.forEach(choice => {
					const points = totalPoints - choice?.order;
					const pointsVote = { choice: choice?.choiceId, points: points };
					voteArray.push(pointsVote);
				});
			}
			allVotesArray.push(voteArray);
		});

		const formatVotes = () => {
			const data = allVotesArray.flat();
			const formattedData: PointsHolder[] = [];
			data.forEach(x => {
				const choiceObjExists = formattedData.some(element => element[`choice`] === x.choice);
				if (choiceObjExists) {
					const foundItem = formattedData.find(element => element.choice === x.choice);
					foundItem ? (foundItem[`points`] = foundItem[`points`] + x.points) : null;
				} else {
					formattedData.push(x);
				}
			});

			let sum = 0;
			for (let i = 1; i <= rankedChoiceVotes[0]?.length; i++) {
				sum += i;
			}

			const totalPoints = rankedChoiceVotes?.length * sum;
			const percentsArray = formattedData.map(x => {
				return { choiceId: x.choice, value: x.points / totalPoints };
			});
			return percentsArray;
		};

		const formattedPercentVotes = formatVotes();

		const calculateWinners = () => {
			const highestVal = formattedPercentVotes.reduce((max, x) => (x.value > max ? x.value : max), formattedPercentVotes[0].value);
			const winners = formattedPercentVotes.filter(x => x.value === highestVal);
			return winners;
		};

		const winners = calculateWinners().map(x => x.choiceId);

		return { votes: formattedPercentVotes, winners };
	} else {
		return { votes: [], winners: [] };
	}
};

type STARBallot = { choiceId: number; value: number }[];
type RankedBallot = { choiceId: number; order: number }[];
type ScoreOnBallot<Ballot> = (ballot: Ballot, choiceId: number) => number;

// How many of the rivals this choice beats, where beating means more ballots prefer it to the rival
const countHeadToHeadWins = <Ballot>(ballots: Ballot[], scoreOnBallot: ScoreOnBallot<Ballot>, choiceId: number, rivals: number[]) =>
	rivals.filter(rival => {
		const margin = ballots.reduce((sum, ballot) => sum + Math.sign(scoreOnBallot(ballot, choiceId) - scoreOnBallot(ballot, rival)), 0);
		return margin > 0;
	}).length;

const getStars: ScoreOnBallot<STARBallot> = (ballot, choiceId) => ballot.find(x => x.choiceId === choiceId)?.value ?? 0;

// Higher is better, and leaving a choice off the ballot is worse than ranking it last
const getPreference: ScoreOnBallot<RankedBallot> = (ballot, choiceId) =>
	-(ballot.find(x => x.choiceId === choiceId)?.order ?? Number.MAX_SAFE_INTEGER);

const countFiveStars = (ballots: STARBallot[], choiceId: number) => ballots.filter(ballot => getStars(ballot, choiceId) === 5).length;

const keepHighest = (choiceIds: number[], getValue: (choiceId: number) => number) => {
	const highest = Math.max(...choiceIds.map(getValue));
	return choiceIds.filter(x => getValue(x) === highest);
};

const keepLowest = (choiceIds: number[], getValue: (choiceId: number) => number) => keepHighest(choiceIds, x => -getValue(x));

export interface RunoffRound {
	votes: { choiceId: number; count: number }[];
	eliminated: number[];
}

/**
 * Instant runoff voting: every ballot counts for its highest ranked choice that is still in. Until one choice has more
 * than half of the votes, the choice with the fewest is eliminated and its ballots move to their next choice.
 *
 * Ties for last place eliminate the choice that had fewer votes in the most recent round where they differed, then the
 * one that does worst head-to-head. Choices that are still tied are eliminated together, and if that would leave nobody,
 * the poll is a tie between them.
 */
export const calculateInstantRunoffResults = (ballots: RankedBallot[], choices: Choice[]) => {
	const rounds: RunoffRound[] = [];
	let remaining = choices.map(x => x.id);
	let winners: number[] = [];

	while (winners.length === 0 && remaining.length > 0) {
		const counts = new Map(remaining.map(x => [x, 0]));
		ballots.forEach(ballot => {
			const ranked = ballot.filter(x => counts.has(x.choiceId));
			if (ranked.length === 0) return;
			const favorite = ranked.reduce((best, x) => (x.order < best.order ? x : best)).choiceId;
			counts.set(favorite, (counts.get(favorite) ?? 0) + 1);
		});
		const getCount = (choiceId: number) => counts.get(choiceId) ?? 0;
		const total = remaining.reduce((sum, x) => sum + getCount(x), 0);
		if (total === 0) break;

		const votes = remaining.map(choiceId => ({ choiceId, count: getCount(choiceId) })).sort((a, b) => b.count - a.count);
		let eliminated: number[] = [];

		if (votes[0].count > total / 2) {
			winners = [votes[0].choiceId];
		} else {
			eliminated = keepLowest(remaining, getCount);
			for (const round of [...rounds].reverse()) {
				eliminated = keepLowest(eliminated, x => round.votes.find(y => y.choiceId === x)?.count ?? 0);
			}
			const tied = eliminated;
			eliminated = keepLowest(tied, x => countHeadToHeadWins(ballots, getPreference, x, tied));
			if (eliminated.length === remaining.length) {
				winners = remaining;
				eliminated = [];
			}
		}

		rounds.push({ votes, eliminated });
		remaining = remaining.filter(x => !eliminated.includes(x));
	}

	// Show the final round, where choices that were eliminated earlier have no votes left
	const finalVotes = rounds[rounds.length - 1]?.votes ?? [];
	const finalTotal = finalVotes.reduce((sum, x) => sum + x.count, 0);
	const votes = choices
		.map(({ id }) => ({ choiceId: id, value: finalTotal ? (finalVotes.find(x => x.choiceId === id)?.count ?? 0) / finalTotal : 0 }))
		.sort((a, b) => b.value - a.value);

	return { votes, winners, rounds };
};

/**
 * STAR voting: the two choices with the highest total scores go to a runoff, which is won by the one
 * scored higher on more ballots.
 *
 * Ties for a place in the runoff go to the choice that wins head-to-head, then the one with the most five star scores.
 * A tied runoff goes to the higher total score, then the most five star scores.
 * A tie that none of these can break is reported as a tie, rather than being decided arbitrarily.
 */
export const calculateSTARResults = (STARVotes: STARBallot[]) => {
	const pointsByChoice = new Map<number, number>();
	STARVotes.flat().forEach(x => pointsByChoice.set(x.choiceId, (pointsByChoice.get(x.choiceId) ?? 0) + x.value));
	if (pointsByChoice.size === 0) return { votes: [], winners: [] };

	const getPoints = (choiceId: number) => pointsByChoice.get(choiceId) ?? 0;
	const choiceIds = Array.from(pointsByChoice.keys());
	const totalPoints = choiceIds.reduce((sum, x) => sum + getPoints(x), 0);
	const votes = choiceIds.map(choiceId => ({ choiceId, value: getPoints(choiceId) / totalPoints })).sort((a, b) => b.value - a.value);

	// More than two choices only reach the runoff when the tie between them can't be broken
	let finalists: number[] = [];
	while (finalists.length < 2 && finalists.length < choiceIds.length) {
		const remaining = choiceIds.filter(x => !finalists.includes(x));
		const tiedOnScore = keepHighest(remaining, getPoints);
		const tiedHeadToHead = keepHighest(tiedOnScore, x => countHeadToHeadWins(STARVotes, getStars, x, tiedOnScore));
		finalists = finalists.concat(keepHighest(tiedHeadToHead, x => countFiveStars(STARVotes, x)));
	}

	const runoffWinners = keepHighest(finalists, x => countHeadToHeadWins(STARVotes, getStars, x, finalists));
	const winners = keepHighest(keepHighest(runoffWinners, getPoints), x => countFiveStars(STARVotes, x));

	return { votes, winners };
};
