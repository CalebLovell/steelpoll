import { useQuery } from "@tanstack/react-query";

export const useUser = (userId: string | null) =>
	useQuery({
		queryKey: ["user", userId],
		queryFn: async () =>
			userId ? (await import("api/user")).getUser(userId) : null,
		enabled: !!userId,
	});
