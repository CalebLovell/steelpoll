import { CreateUserRequest, User } from '@utils/userTypes';
import { createUser, getUser } from 'api/user';
import { useMutation, useQuery } from 'react-query';

import { FirebaseError } from 'firebase-admin';
import { useToasts } from 'react-toast-notifications';

export const useUser = (userId: string | null | undefined, initialData: User | null) => {
	// @ts-ignore
	return useQuery([`user`, userId], () => getUser(userId), {
		enabled: !!userId,
		staleTime: 1000 * 60 * 60 * 24,
		initialData,
	});
};

export const useCreateUser = () => {
	const toasts = useToasts();
	return useMutation((user: CreateUserRequest) => createUser(user), {
		onError: (error: FirebaseError) => {
			toasts.addToast(error.message, { appearance: `error` });
		},
	});
};
