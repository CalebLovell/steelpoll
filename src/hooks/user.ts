import { useQuery } from "@tanstack/react-query";
import { getUser } from "api/user";

export const useUser = (userId: string | null) =>
	useQuery({
		queryKey: ["user", userId],
		queryFn: () => (userId ? getUser(userId) : null),
		enabled: !!userId,
	});
