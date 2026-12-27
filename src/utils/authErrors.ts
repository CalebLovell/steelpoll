const messages: Record<string, string> = {
	"auth/account-exists-with-different-credential":
		"You already have an account with this email address. Please log in the way you first signed up.",
	"auth/email-already-in-use":
		"You already have an account with this email address. Please log in instead.",
	"auth/invalid-credential":
		"That email or password is incorrect. If you signed up with GitHub or Google, please use that instead.",
	"auth/user-disabled": "This account has been disabled.",
	"auth/invalid-email": "Please enter a valid email address.",
	"auth/weak-password":
		"Please choose a longer password, with at least 6 characters.",
	"auth/too-many-requests":
		"Too many attempts. Please wait a few minutes and try again.",
	"auth/network-request-failed": `We couldn't connect. Please check your internet connection and try again.`,
	"auth/popup-blocked":
		"Your browser blocked the login window. Please allow pop-ups for this site and try again.",
	"auth/popup-closed-by-user":
		"The login window was closed before you finished. Please try again.",
	"auth/cancelled-popup-request":
		"Another login window was opened. Please finish logging in there.",
};
messages["auth/wrong-password"] = messages["auth/invalid-credential"];
messages["auth/user-not-found"] = messages["auth/invalid-credential"];

export const isKnownAuthError = (code: string) => code in messages;

// Firebase's own messages only contain a code, such as "Firebase: Error (auth/invalid-credential)."
export const getAuthErrorMessage = (error: Error & { code?: string }) => {
	if (!error.code?.startsWith("auth/")) return error.message;
	return (
		messages[error.code] ??
		`Something went wrong. Please try again. (${error.code})`
	);
};
