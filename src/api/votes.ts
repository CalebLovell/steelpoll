import { collection, doc, orderBy, query, setDoc } from 'firebase/firestore';

import { CreateVoteRequest } from '@utils/voteTypes';
import { ExpectedError } from '@utils/sentry';
import { FirebaseError } from 'firebase/app';
import { firestore } from '@utils/firebaseClient';

const getResultsCollection = (pollId: string) => collection(firestore, `polls`, pollId, `results`);

export const createVote = async (newVote: CreateVoteRequest) => {
	const results = getResultsCollection(newVote.pollId);
	// Storing a user's vote under their id is what limits them to one
	const voteRef = newVote.userId ? doc(results, newVote.userId) : doc(results);
	const now = new Date().toISOString();
	try {
		await setDoc(voteRef, { ...newVote, createdAt: now, updatedAt: now });
	} catch (error) {
		// The database refuses second votes, and votes on protected polls from people who aren't logged in
		if (error instanceof FirebaseError && error.code === `permission-denied`) throw new ExpectedError(error.message);
		throw error;
	}
};

export const getResults = (pollId: string) => query(getResultsCollection(pollId), orderBy(`createdAt`));
