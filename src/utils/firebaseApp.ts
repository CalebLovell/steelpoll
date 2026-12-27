import { getApps, initializeApp } from "firebase/app";

// Firebase is large, so pages must not import it directly. The hooks and AuthProvider load it with `import()`,
// after the page is on screen. Login and the database are separate files, so a page only loads what it uses
export const app =
	getApps()[0] ??
	initializeApp({
		apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
		authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
		projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	});

// A local stand-in for Firebase, used by the browser tests and `yarn dev:sample`
export const usesEmulators = !!process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS;
