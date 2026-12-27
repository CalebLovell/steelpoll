import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { app, usesEmulators } from "./firebaseApp";

export const firestore = getFirestore(app);

if (usesEmulators) connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
