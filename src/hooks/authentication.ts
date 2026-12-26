import {
	deleteAccount,
	loginWithEmail,
	loginWithGithub,
	loginWithGoogle,
	loginWithTwitter,
	logout,
	resetPassword,
	signUpWithEmail,
} from 'api/authentication';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useRouter } from 'next/router';
import { useToasts } from '@components/Toasts';

// Runs an authentication request, and shows whether it worked
const useAuthMutation = <Variables = void>(mutationFn: (variables: Variables) => Promise<void>, successMessage: string, onSuccess?: () => void) => {
	const { addToast } = useToasts();
	return useMutation({
		mutationFn,
		onError: (error: Error) => addToast(error.message, { appearance: `error` }),
		onSuccess: () => {
			onSuccess?.();
			addToast(successMessage, { appearance: `success` });
		},
	});
};

export const useEmailSignup = () => useAuthMutation(signUpWithEmail, `Logged in.`);
export const useEmailLogin = () => useAuthMutation(loginWithEmail, `Logged in.`);
export const useGithubLogin = () => useAuthMutation(loginWithGithub, `Logged in.`);
export const useTwitterLogin = () => useAuthMutation(loginWithTwitter, `Logged in.`);
export const useGoogleLogin = () => useAuthMutation(loginWithGoogle, `Logged in.`);
export const useResetPassword = () => useAuthMutation(resetPassword, `Email sent!`);

const useLeaveAccount = () => {
	const queryClient = useQueryClient();
	const router = useRouter();
	return () => {
		router.push(`/`);
		queryClient.clear();
	};
};

export const useLogout = () => useAuthMutation(logout, `Logged out.`, useLeaveAccount());
export const useDeleteAccount = () => useAuthMutation(deleteAccount, `Account deleted!`, useLeaveAccount());
