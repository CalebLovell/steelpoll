import * as React from 'react';

import { User, onAuthStateChanged } from 'firebase/auth';

import { auth } from '@utils/firebaseClient';
import { useRouter } from 'next/router';

interface AuthUser {
	id: string | null;
	// True until Firebase has checked whether this browser is logged in
	isLoading: boolean;
}

const AuthContext = React.createContext<AuthUser>({ id: null, isLoading: true });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	// Undefined until the first check finishes
	const [user, setUser] = React.useState<User | null | undefined>(undefined);
	React.useEffect(() => onAuthStateChanged(auth, setUser), []);

	const id = user?.uid ?? null;
	const isLoading = user === undefined;
	const value = React.useMemo(() => ({ id, isLoading }), [id, isLoading]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthUser = () => React.useContext(AuthContext);

export const useRedirectIfLoggedIn = (path: string) => {
	const { id } = useAuthUser();
	const router = useRouter();
	React.useEffect(() => {
		if (id) router.replace(path);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id, path]);
};

export const useRedirectIfLoggedOut = (path: string) => {
	const { id, isLoading } = useAuthUser();
	const router = useRouter();
	React.useEffect(() => {
		if (!isLoading && !id) router.replace(path);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id, isLoading, path]);
};
