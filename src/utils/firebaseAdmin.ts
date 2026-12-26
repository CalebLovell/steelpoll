import { cert, getApps, initializeApp } from 'firebase-admin/app';

import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const app =
	getApps()[0] ??
	initializeApp({
		credential: cert({
			projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
			privateKey: process.env.FIREBASE_PRIVATE_KEY,
			clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
		}),
	});

export const firestore = getFirestore(app);
export const auth = getAuth(app);
