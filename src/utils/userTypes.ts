export interface CreateUserRequest {
	uid: string;
	name: string | null;
	email: string | null;
	providerId: string | null;
}

export interface User {
	name: string;
	email: string;
	providerId: string;
	createdAt: string;
	updatedAt: string;
}

export interface SignupRequest {
	name: string;
	email: string;
	password: string;
	// A field people can't see, so only bots fill it in
	comment: string;
}

export interface LoginRequest {
	email: string;
	password: string;
}

export interface ChangePasswordRequest {
	userRef: string;
	newPassword: string;
}
