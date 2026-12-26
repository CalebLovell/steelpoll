import { CreatePollRequest, Poll } from '@utils/pollTypes';
import { createPoll, getPoll, getPollsByUser } from 'api/polls';
import { useMutation, useQuery } from '@tanstack/react-query';

import { trackEvent } from '@utils/analytics';
import { useRouter } from 'next/router';
import { useToasts } from '@components/Toasts';

export const useCreatePoll = () => {
	const toasts = useToasts();
	const router = useRouter();
	return useMutation({
		mutationFn: (newPoll: CreatePollRequest) => createPoll(newPoll),
		onError: (error: Error) => {
			toasts.addToast(error.message, { appearance: `error` });
		},
		onSuccess: newPollId => {
			trackEvent(`Poll Created`);
			router.push(`/poll/${newPollId}`);
			toasts.addToast(`Your poll was successfully created!`, { appearance: `success` });
		},
	});
};

export const usePoll = (pollId: string, initialData: Poll) =>
	useQuery({
		queryKey: [`poll`, pollId],
		queryFn: () => getPoll(pollId),
		initialData,
	});

export const useUserPolls = (userId: string | null) =>
	useQuery({
		queryKey: [`userPolls`, userId],
		queryFn: () => (userId ? getPollsByUser(userId) : []),
		enabled: !!userId,
		// Always refetch, so that a poll shows up here right after it is created
		staleTime: 0,
	});
