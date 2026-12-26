import { CreateUserRequest, User } from '@utils/userTypes';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { firestore } from '@utils/firebaseClient';

export const getUser = async (userId: string) => {
	const snapshot = await getDoc(doc(firestore, `users`, userId));
	return snapshot.exists() ? (snapshot.data() as User) : null;
};

export const createUser = async ({ uid, name, email, providerId }: CreateUserRequest) => {
	const now = new Date().toISOString();
	await setDoc(doc(firestore, `users`, uid), { name, email, providerId, createdAt: now, updatedAt: now });
};
