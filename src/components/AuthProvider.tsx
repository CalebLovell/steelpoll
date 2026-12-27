import type { User } from "firebase/auth";
import { useRouter } from "next/router";
import * as React from "react";

interface AuthUser {
	id: string | null;
	// True until Firebase has checked whether this browser is logged in
	isLoading: boolean;
}

const AuthContext = React.createContext<AuthUser>({
	id: null,
	isLoading: true,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	// Undefined until the first check finishes
	const [user, setUser] = React.useState<User | null | undefined>(undefined);
	React.useEffect(() => {
		let isMounted = true;
		let unsubscribe: (() => void) | undefined;
		import("api/authentication").then(({ watchUser }) => {
			if (isMounted) unsubscribe = watchUser(setUser);
		});
		return () => {
			isMounted = false;
			unsubscribe?.();
		};
	}, []);

	const id = user?.uid ?? null;
	const isLoading = user === undefined;
	const value = React.useMemo(() => ({ id, isLoading }), [id, isLoading]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthUser = () => React.useContext(AuthContext);

export const useRedirectIfLoggedIn = (path: string) => {
	const { id } = useAuthUser();
	const router = useRouter();
	// biome-ignore lint/correctness/useExhaustiveDependencies: the router changes on every navigation, which shouldn't redirect again
	React.useEffect(() => {
		if (id) router.replace(path);
	}, [id, path]);
};

export const useRedirectIfLoggedOut = (path: string) => {
	const { id, isLoading } = useAuthUser();
	const router = useRouter();
	// biome-ignore lint/correctness/useExhaustiveDependencies: the router changes on every navigation, which shouldn't redirect again
	React.useEffect(() => {
		if (!isLoading && !id) router.replace(path);
	}, [id, isLoading, path]);
};
