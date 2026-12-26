import { GetServerSideProps } from 'next';
import { Poll } from '@utils/pollTypes';
import { User } from '@utils/userTypes';
import { firestore } from '@utils/firebaseAdmin';

// Server-only reads. These use the Admin SDK, which bypasses the Firestore security rules,
// so only return what the person viewing the page is allowed to see.

const PUBLIC_POLLS_LIMIT = 20;
// Private polls are filtered out in code, because filtering in the query as well as sorting needs a composite index
const RECENT_POLLS_TO_SCAN = 100;

const toPoll = (doc: FirebaseFirestore.DocumentSnapshot) => ({ ...doc.data(), id: doc.id } as Poll);

const isPossibleDocumentId = (id: string) => id !== `` && id !== `.` && id !== `..` && !id.includes(`/`) && !/^__.*__$/.test(id);

export const getPollById = async (pollId: string): Promise<Poll | null> => {
	if (!isPossibleDocumentId(pollId)) return null;
	const doc = await firestore.collection(`polls`).doc(pollId).get();
	return doc.exists ? toPoll(doc) : null;
};

export const getUserById = async (userId: string): Promise<User | null> => {
	const doc = await firestore.collection(`users`).doc(userId).get();
	return doc.exists ? (doc.data() as User) : null;
};

export const getRecentPublicPolls = async (): Promise<Poll[]> => {
	const snapshot = await firestore.collection(`polls`).orderBy(`createdAt`, `desc`).limit(RECENT_POLLS_TO_SCAN).get();
	return snapshot.docs
		.map(toPoll)
		.filter(poll => poll.options?.private === false)
		.slice(0, PUBLIC_POLLS_LIMIT);
};

export const getPollsByUserId = async (userId: string): Promise<Poll[]> => {
	const snapshot = await firestore.collection(`polls`).where(`userId`, `==`, userId).get();
	return snapshot.docs.map(toPoll).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export interface PollPageProps {
	poll: Poll;
	creatorName: string | null;
}

// Shared by the vote and results pages
export const getPollPageProps: GetServerSideProps = async ({ params }) => {
	const poll = typeof params?.pollId === `string` ? await getPollById(params.pollId) : null;
	if (!poll) return { notFound: true };
	const creator = poll.userId ? await getUserById(poll.userId) : null;
	// Only the name: everything returned here is visible to anyone who opens the poll
	const props: PollPageProps = { poll, creatorName: creator?.name ?? null };
	return { props };
};
