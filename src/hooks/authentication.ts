import { useToasts } from "@components/Toasts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { getAuthErrorMessage } from "@utils/authErrors";
import type { LoginRequest, SignupRequest } from "@utils/userTypes";
import { useRouter } from "next/router";

// Already loaded by the time anyone clicks, because AuthProvider needs it too. That matters for the GitHub and Google
// windows, which browsers block if they open too long after the click
const loadApi = () => import("api/authentication");

// Runs an authentication request, and shows whether it worked
const useAuthMutation = <Variables = void>(
	mutationFn: (variables: Variables) => Promise<void>,
	successMessage: string,
	onSuccess?: () => void,
) => {
	const { addToast } = useToasts();
	return useMutation({
		mutationFn,
		onError: (error: Error) =>
			addToast(getAuthErrorMessage(error), { appearance: "error" }),
		onSuccess: () => {
			onSuccess?.();
			addToast(successMessage, { appearance: "success" });
		},
	});
};

export const useEmailSignup = () =>
	useAuthMutation(
		async (x: SignupRequest) => (await loadApi()).signUpWithEmail(x),
		"Logged in.",
	);
export const useEmailLogin = () =>
	useAuthMutation(
		async (x: LoginRequest) => (await loadApi()).loginWithEmail(x),
		"Logged in.",
	);
export const useGithubLogin = () =>
	useAuthMutation(
		async () => (await loadApi()).loginWithGithub(),
		"Logged in.",
	);
export const useGoogleLogin = () =>
	useAuthMutation(
		async () => (await loadApi()).loginWithGoogle(),
		"Logged in.",
	);

const useLeaveAccount = () => {
	const queryClient = useQueryClient();
	const router = useRouter();
	return () => {
		router.push("/");
		queryClient.clear();
	};
};

export const useLogout = () =>
	useAuthMutation(
		async () => (await loadApi()).logout(),
		"Logged out.",
		useLeaveAccount(),
	);
export const useDeleteAccount = () =>
	useAuthMutation(
		async () => (await loadApi()).deleteAccount(),
		"Account deleted!",
		useLeaveAccount(),
	);
