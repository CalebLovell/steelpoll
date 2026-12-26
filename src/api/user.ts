import { CreateUserRequest, User } from '@utils/userTypes';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { firestore } from '@utils/firebaseClient';
import { trackEvent } from '@utils/analytics';

export const getUser = async (userId: string) => {
	const snapshot = await getDoc(doc(firestore, `users`, userId));
	return snapshot.exists() ? (snapshot.data() as User) : null;
};

/**
 * A login and its profile are saved separately, so a sign up that is interrupted leaves a login with no profile.
 * This adds the missing profile.
 */
export const ensureUser = async (user: CreateUserRequest) => {
	if (await getUser(user.uid)) return;
	await createUser(user);
	trackEvent(`Account Created`);
};

export const createUser = async ({ uid, name, email, providerId }: CreateUserRequest) => {
	const now = new Date().toISOString();
	await setDoc(doc(firestore, `users`, uid), { name, email, providerId, createdAt: now, updatedAt: now });
};
