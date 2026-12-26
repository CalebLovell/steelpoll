import { collection, doc, orderBy, query, setDoc } from 'firebase/firestore';

import { CreateVoteRequest } from '@utils/voteTypes';
import { firestore } from '@utils/firebaseClient';

const getResultsCollection = (pollId: string) => collection(firestore, `polls`, pollId, `results`);

export const createVote = async (newVote: CreateVoteRequest) => {
	const results = getResultsCollection(newVote.pollId);
	// Storing a user's vote under their id is what limits them to one
	const voteRef = newVote.userId ? doc(results, newVote.userId) : doc(results);
	const now = new Date().toISOString();
	await setDoc(voteRef, { ...newVote, createdAt: now, updatedAt: now });
};

export const getResults = (pollId: string) => query(getResultsCollection(pollId), orderBy(`createdAt`));
