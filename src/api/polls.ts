import { firestore } from "@utils/firebaseClient";
import type { CreatePollRequest, Poll } from "@utils/pollTypes";
import {
	collection,
	doc,
	getDoc,
	getDocs,
	query,
	setDoc,
	where,
} from "firebase/firestore";

export const createPoll = async (newPoll: CreatePollRequest) => {
	const pollRef = doc(collection(firestore, "polls"));
	const now = new Date().toISOString();
	await setDoc(pollRef, { ...newPoll, createdAt: now, updatedAt: now });
	return pollRef.id;
};

export const getPoll = async (pollId: string) => {
	const snapshot = await getDoc(doc(firestore, "polls", pollId));
	return snapshot.exists()
		? ({ ...snapshot.data(), id: snapshot.id } as Poll)
		: null;
};

export const getPollsByUser = async (userId: string) => {
	const snapshot = await getDocs(
		query(collection(firestore, "polls"), where("userId", "==", userId)),
	);
	const polls = snapshot.docs.map((x) => ({ ...x.data(), id: x.id }) as Poll);
	return polls.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};
