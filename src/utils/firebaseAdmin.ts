import { cert, getApps, initializeApp } from "firebase-admin/app";

import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

const app =
	getApps()[0] ??
	initializeApp(
		// The emulators have no real credentials. Firebase sets this variable when they run
		process.env.FIRESTORE_EMULATOR_HOST
			? { projectId }
			: {
					credential: cert({
						projectId,
						privateKey: process.env.FIREBASE_PRIVATE_KEY,
						clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
					}),
				},
	);

export const firestore = getFirestore(app);
export const auth = getAuth(app);
