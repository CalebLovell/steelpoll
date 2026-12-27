import { useToasts } from "@components/Toasts";
import { useMutation, useQuery } from "@tanstack/react-query";
import { trackEvent } from "@utils/analytics";
import type { CreatePollRequest, Poll } from "@utils/pollTypes";
import { useRouter } from "next/router";

const loadApi = () => import("api/polls");

export const useCreatePoll = () => {
	const toasts = useToasts();
	const router = useRouter();
	return useMutation({
		mutationFn: async (newPoll: CreatePollRequest) =>
			(await loadApi()).createPoll(newPoll),
		onError: (error: Error) => {
			toasts.addToast(error.message, { appearance: "error" });
		},
		onSuccess: (newPollId) => {
			trackEvent("Poll Created");
			router.push(`/poll/${newPollId}`);
			toasts.addToast("Your poll was successfully created!", {
				appearance: "success",
			});
		},
	});
};

export const usePoll = (pollId: string, initialData: Poll) =>
	useQuery({
		queryKey: ["poll", pollId],
		queryFn: async () => (await loadApi()).getPoll(pollId),
		initialData,
	});

export const useUserPolls = (userId: string | null) =>
	useQuery({
		queryKey: ["userPolls", userId],
		queryFn: async () =>
			userId ? (await loadApi()).getPollsByUser(userId) : [],
		enabled: !!userId,
		// Always refetch, so that a poll shows up here right after it is created
		staleTime: 0,
	});
