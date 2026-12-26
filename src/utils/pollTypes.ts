export const INSTANT_RUNOFF = `instant-runoff`;

// Older polls were saved as `ranked-choice`, from when they used a Borda count. All of them now use instant runoff
export const isRankedChoice = (slug: string) => slug === INSTANT_RUNOFF || slug === `ranked-choice`;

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
