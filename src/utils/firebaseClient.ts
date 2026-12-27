import { getApps, initializeApp } from "firebase/app";

import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const app =
	getApps()[0] ??
	initializeApp({
		apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
		authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
		projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	});

export const auth = getAuth(app);
export const firestore = getFirestore(app);

// A local stand-in for Firebase, used by the browser tests and `yarn dev:sample`
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS) {
	connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
	connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
}
