import { getUser } from 'api/user';
import { useQuery } from '@tanstack/react-query';

export const useUser = (userId: string | null) =>
	useQuery({
		queryKey: [`user`, userId],
		queryFn: () => (userId ? getUser(userId) : null),
		enabled: !!userId,
	});
