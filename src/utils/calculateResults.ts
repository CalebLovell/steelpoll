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

export const calculateRankedChoiceResults = (rankedChoiceVotes: { choiceId: number; order: number }[][]) => {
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

const scoreOnBallot = (ballot: STARBallot, choiceId: number) => ballot.find(x => x.choiceId === choiceId)?.value ?? 0;

// How many of the rivals this choice beats, where beating means more ballots scored it higher than the rival
const countHeadToHeadWins = (ballots: STARBallot[], choiceId: number, rivals: number[]) =>
	rivals.filter(rival => {
		const margin = ballots.reduce((sum, ballot) => sum + Math.sign(scoreOnBallot(ballot, choiceId) - scoreOnBallot(ballot, rival)), 0);
		return margin > 0;
	}).length;

const countFiveStars = (ballots: STARBallot[], choiceId: number) => ballots.filter(ballot => scoreOnBallot(ballot, choiceId) === 5).length;

const keepHighest = (choiceIds: number[], getValue: (choiceId: number) => number) => {
	const highest = Math.max(...choiceIds.map(getValue));
	return choiceIds.filter(x => getValue(x) === highest);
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
		const tiedHeadToHead = keepHighest(tiedOnScore, x => countHeadToHeadWins(STARVotes, x, tiedOnScore));
		finalists = finalists.concat(keepHighest(tiedHeadToHead, x => countFiveStars(STARVotes, x)));
	}

	const runoffWinners = keepHighest(finalists, x => countHeadToHeadWins(STARVotes, x, finalists));
	const winners = keepHighest(keepHighest(runoffWinners, getPoints), x => countFiveStars(STARVotes, x));

	return { votes, winners };
};
