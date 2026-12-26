// Ranked choice polls use the slug of the method that counts them. Both are voted on in the same way
export const BORDA = `ranked-choice`;
export const INSTANT_RUNOFF = `instant-runoff`;

export const isRankedChoice = (slug: string) => slug === BORDA || slug === INSTANT_RUNOFF;

export interface Choice {
	id: number;
	choice: string;
}

interface VotingSystem {
	id: number;
	slug: string;
}

export interface CreatePollRequest {
	title: string;
	description?: string;
	choices: Choice[];
	votingSystems: VotingSystem[];
	options: {
		private: boolean;
		protected: boolean;
	};
	userId: string | null;
}

export interface Poll {
	id: string;
	title: string;
	description?: string;
	choices: Choice[];
	votingSystems: VotingSystem[];
	options: {
		private: boolean;
		protected: boolean;
	};
	createdAt: string;
	updatedAt: string;
	userId: string;
}
