import { firestore } from '@utils/firebaseAdmin';

type DocumentReference = FirebaseFirestore.DocumentReference;
type WriteBatch = FirebaseFirestore.WriteBatch;

// A batch holds at most 500 writes, and each item below needs up to two
const ITEMS_PER_BATCH = 200;

const inBatches = async <Item>(items: Item[], addToBatch: (batch: WriteBatch, item: Item) => void) => {
	for (let i = 0; i < items.length; i += ITEMS_PER_BATCH) {
		const batch = firestore.batch();
		items.slice(i, i + ITEMS_PER_BATCH).forEach(item => addToBatch(batch, item));
		await batch.commit();
	}
};

/**
 * Deletes everything stored about a user: their profile and their polls, along with the votes on those polls.
 * Votes they cast on other people's polls are kept so that the results don't change, but no longer say who cast them.
 *
 * This is safe to run again if it fails partway through.
 */
export const deleteUserData = async (userId: string) => {
	// Needs the collection group index in firestore.indexes.json. It runs first, so nothing is deleted if it fails
	const [votes, polls] = await Promise.all([
		firestore.collectionGroup(`results`).where(`userId`, `==`, userId).get(),
		firestore.collection(`polls`).where(`userId`, `==`, userId).get(),
	]);

	const ownPollIds = new Set(polls.docs.map(x => x.id));
	const votesElsewhere = votes.docs.filter(x => !ownPollIds.has(x.ref.parent.parent?.id ?? ``));
	// The user's id is also the id of the vote, so it has to move to a new document
	await inBatches(votesElsewhere, (batch, vote) => {
		batch.create(vote.ref.parent.doc(), { ...vote.data(), userId: null });
		batch.delete(vote.ref);
	});

	for (const poll of polls.docs) {
		// Votes go before their poll, because they can't be found again once it is gone
		const pollVotes: DocumentReference[] = await poll.ref.collection(`results`).listDocuments();
		await inBatches(pollVotes, (batch, vote) => batch.delete(vote));
		await poll.ref.delete();
	}

	await firestore.collection(`users`).doc(userId).delete();
};
