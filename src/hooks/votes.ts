import { useToasts } from "@components/Toasts";
import { useMutation } from "@tanstack/react-query";
import { trackEvent } from "@utils/analytics";
import {
	calculateFPTPResults,
	calculateInstantRunoffResults,
	calculateSTARResults,
} from "@utils/calculateResults";
import type { Poll } from "@utils/pollTypes";
import { reportError } from "@utils/sentry";
import { rememberVoteInThisBrowser } from "@utils/votedPolls";
import type { CreateVoteRequest } from "@utils/voteTypes";
import { useRouter } from "next/router";
import * as React from "react";

const loadApi = () => import("api/votes");

export const useCreateVote = () => {
	const toasts = useToasts();
	const router = useRouter();
	return useMutation({
		mutationFn: async (newVote: CreateVoteRequest) =>
			(await loadApi()).createVote(newVote),
		onError: () => {
			toasts.addToast(
				"You may only vote once. If this is a protected poll, make sure you are logged in to be able to cast your vote.",
				{
					appearance: "error",
				},
			);
		},
		onSuccess: (_, vars) => {
			trackEvent("Vote Cast");
			rememberVoteInThisBrowser(vars.pollId);
			router.push(`/poll/${vars.pollId}/results`);
			toasts.addToast("You voted successfully!", { appearance: "success" });
		},
	});
};

export const useResults = (pollId: string, poll: Poll | null | undefined) => {
	const { addToast } = useToasts();
	// Undefined until the votes arrive
	const [votes, setVotes] = React.useState<CreateVoteRequest[]>();

	React.useEffect(() => {
		let isMounted = true;
		let unsubscribe: (() => void) | undefined;
		const onError = (error: Error) => {
			reportError(error);
			addToast(
				`Something went wrong trying to display this poll's results. Please try again later!`,
				{ appearance: "error" },
			);
		};
		loadApi()
			.then(({ watchVotes }) => {
				if (isMounted) unsubscribe = watchVotes(pollId, setVotes, onError);
			})
			.catch(onError);
		return () => {
			isMounted = false;
			unsubscribe?.();
			setVotes(undefined);
		};
	}, [pollId, addToast]);

	// Only false once we know, so the page doesn't say that nobody voted while it's still loading
	const hasAnyVotes = votes === undefined || votes.length > 0;

	if (votes && hasAnyVotes) {
		const fptpVotes = votes?.map((x) => x.firstPastThePost).filter((x) => !!x);
		const fptpResults =
			fptpVotes?.length > 0
				? calculateFPTPResults(fptpVotes, poll?.choices)
				: null;

		// Need to cast because .filter doesn't return correct types array
		const rankedChoiceVotes = votes
			?.map((x) => x.rankedChoice)
			.filter((x) => !!x);
		const rankedChoiceResults =
			rankedChoiceVotes?.length > 0
				? calculateInstantRunoffResults(rankedChoiceVotes, poll?.choices ?? [])
				: null;

		// Need to cast because .filter doesn't return correct types array
		const STARVotes = votes?.map((x) => x.STAR).filter((x) => !!x);
		const STARResults =
			STARVotes?.length > 0 ? calculateSTARResults(STARVotes) : null;

		return {
			hasAnyVotes,
			data: votes,
			votesCast: votes.length,
			fptpResults,
			rankedChoiceResults,
			STARResults,
		};
	} else {
		return { hasAnyVotes };
	}
};
