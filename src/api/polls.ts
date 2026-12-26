import { CreatePollRequest, Poll } from '@utils/pollTypes';

import firebase from '@utils/firebaseClient';

const firestore = firebase.firestore();

export const createPoll = async (newPoll: CreatePollRequest) => {
	const pollsCollectionRef = firestore.collection(`polls`);
	const pollDocumentRef = pollsCollectionRef.doc();
	const now = new Date().toISOString();
	await pollDocumentRef.set({
		...newPoll,
		createdAt: now,
		updatedAt: now,
	});
	return pollDocumentRef.id;
};

export const getPoll = async (polldId: string) => {
	const collectionRef = firestore.collection(`polls`);
	const docRef = collectionRef.doc(polldId);
	const snapshot = await docRef.get();
	const data = snapshot.data() as Poll;
	return data;
};

export const getPollsByUser = async (userId: string | null) => {
	const collectionRef = firestore.collection(`polls`);
	const docRef = collectionRef.where(`userId`, `==`, userId);
	const snapshot = await docRef.get();

	const polls: Poll[] = [];

	// @ts-ignore
	snapshot.forEach(doc => polls.push({ id: doc.id, ...doc.data() }));

	return polls.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};
