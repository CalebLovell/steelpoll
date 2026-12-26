import {
	AuthProvider,
	GithubAuthProvider,
	GoogleAuthProvider,
	TwitterAuthProvider,
	createUserWithEmailAndPassword,
	getAdditionalUserInfo,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signInWithPopup,
	signOut,
} from 'firebase/auth';
import { LoginRequest, SignupRequest } from '@utils/userTypes';

import { auth } from '@utils/firebaseClient';
import { createUser } from './user';

export const signUpWithEmail = async ({ name, email, password }: SignupRequest) => {
	const { user } = await createUserWithEmailAndPassword(auth, email, password);
	await createUser({ uid: user.uid, name, email, providerId: `password` });
};

export const loginWithEmail = async ({ email, password }: LoginRequest) => {
	await signInWithEmailAndPassword(auth, email, password);
};

const loginWithProvider = async (provider: AuthProvider) => {
	const credential = await signInWithPopup(auth, provider);
	const info = getAdditionalUserInfo(credential);
	if (info?.isNewUser) {
		const { uid, displayName, email } = credential.user;
		await createUser({ uid, name: displayName, email, providerId: info.providerId });
	}
};

export const loginWithGithub = () => loginWithProvider(new GithubAuthProvider());
export const loginWithTwitter = () => loginWithProvider(new TwitterAuthProvider());
export const loginWithGoogle = () => loginWithProvider(new GoogleAuthProvider());

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);

export const logout = () => signOut(auth);

export const deleteAccount = async () => {
	const token = await auth.currentUser?.getIdToken();
	const res = await fetch(`/api/account/delete`, { method: `POST`, headers: { Authorization: `Bearer ${token}` } });
	if (!res.ok) {
		const body = await res.json().catch(() => null);
		throw new Error(body?.error ?? `Something went wrong, and your account may not be fully deleted. Please try again.`);
	}
	await signOut(auth);
};
