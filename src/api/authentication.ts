import { LoginRequest, SignupRequest } from '@utils/userTypes';

import firebase from '@utils/firebaseClient';

export const createAuthWithEmail = async (signupRequest: SignupRequest) => {
	const res = await firebase.auth().createUserWithEmailAndPassword(signupRequest.email, signupRequest.password);
	return res;
};

export const resetPassword = async (email: string) => {
	const res = await firebase.auth().sendPasswordResetEmail(email);
	return res;
};

export const createAuthWithGithub = async () => {
	const github = new firebase.auth.GithubAuthProvider();
	const res = await firebase.auth().signInWithPopup(github);
	return res;
};

export const createAuthWithTwitter = async () => {
	const twitter = new firebase.auth.TwitterAuthProvider();
	const res = await firebase.auth().signInWithPopup(twitter);
	return res;
};

export const createAuthWithGoogle = async () => {
	const google = new firebase.auth.GoogleAuthProvider();
	const res = await firebase.auth().signInWithPopup(google);
	return res;
};

export const loginWithEmail = async (credentials: LoginRequest) => {
	const res = await firebase.auth().signInWithEmailAndPassword(credentials.email, credentials.password);
	return res;
};

export const authLogout = async () => {
	const res = await firebase.auth().signOut();
	return res;
};

// Firebase refuses to delete an account unless the user logged in within the last 5 minutes.
// Checked before anything is deleted, so that a refusal can't leave the account half deleted.
const RECENT_LOGIN_MS = 1000 * 60 * 4;

export const assertRecentLogin = async () => {
	const token = await firebase.auth().currentUser?.getIdTokenResult();
	if (!token || Date.now() - new Date(token.authTime).getTime() > RECENT_LOGIN_MS) {
		throw new Error(`For your security, please log out and log back in, then delete your account within a few minutes.`);
	}
};

export const deleteAuthUser = async () => {
	const res = await firebase.auth().currentUser?.delete();
	return res;
};
