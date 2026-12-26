const STORAGE_KEY = `steelpoll-voted-polls`;
// Enough to be useful without growing forever
const MAX_POLLS = 500;

const read = (): string[] => {
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? `[]`);
		return Array.isArray(saved) ? saved : [];
	} catch {
		// Storage can be blocked or hold something unexpected, and neither should stop anyone from voting
		return [];
	}
};

/** Whether someone using this browser has voted on this poll. Clearing the browser's data resets this, so it's a reminder rather than a guarantee */
export const hasVotedInThisBrowser = (pollId: string) => read().includes(pollId);

export const rememberVoteInThisBrowser = (pollId: string) => {
	try {
		const others = read().filter(x => x !== pollId);
		localStorage.setItem(STORAGE_KEY, JSON.stringify([...others, pollId].slice(-MAX_POLLS)));
	} catch {
		// See above
	}
};
