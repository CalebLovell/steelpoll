import {
	AuthProvider,
	GithubAuthProvider,
	GoogleAuthProvider,
	User,
	createUserWithEmailAndPassword,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signInWithPopup,
	signOut,
	updateProfile,
} from 'firebase/auth';
import { LoginRequest, SignupRequest } from '@utils/userTypes';

import { ExpectedError, reportError } from '@utils/sentry';
import { assertNotBot } from '@utils/signupCheck';
import { auth } from '@utils/firebaseClient';
import { ensureUser } from './user';

const ensureProfile = ({ uid, displayName, email, providerData }: User) =>
	ensureUser({ uid, name: displayName, email, providerId: providerData[0]?.providerId ?? null });

// The person is already logged in by this point, so a problem with their profile shouldn't look like a failed login
const repairProfile = (user: User) => ensureProfile(user).catch(reportError);

export const signUpWithEmail = async ({ name, email, password, comment }: SignupRequest) => {
	await assertNotBot(comment);
	const { user } = await createUserWithEmailAndPassword(auth, email, password);
	// Also kept on the login itself, so the name isn't lost if saving the profile fails
	await updateProfile(user, { displayName: name });
	await ensureProfile(user);
};

export const loginWithEmail = async ({ email, password }: LoginRequest) => {
	const { user } = await signInWithEmailAndPassword(auth, email, password);
	await repairProfile(user);
};

const loginWithProvider = async (provider: AuthProvider) => {
	const { user } = await signInWithPopup(auth, provider);
	await repairProfile(user);
};

export const loginWithGithub = () => loginWithProvider(new GithubAuthProvider());
export const loginWithGoogle = () => loginWithProvider(new GoogleAuthProvider());

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);

export const logout = () => signOut(auth);

export const deleteAccount = async () => {
	const token = await auth.currentUser?.getIdToken();
	const res = await fetch(`/api/account/delete`, { method: `POST`, headers: { Authorization: `Bearer ${token}` } });
	if (!res.ok) {
		const body = await res.json().catch(() => null);
		// The server reports its own failures
		throw new ExpectedError(body?.error ?? `Something went wrong, and your account may not be fully deleted. Please try again.`);
	}
	await signOut(auth);
};
