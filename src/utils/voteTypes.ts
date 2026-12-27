export type STARBallot = { choiceId: number; value: number }[];
export type RankedBallot = { choiceId: number; order: number }[];

export interface CreateVoteRequest {
	userId: string | null;
	pollId: string;
	firstPastThePost?: { choiceId: number };
	rankedChoice?: RankedBallot;
	STAR?: STARBallot;
}
