import { useAuthUser } from "@components/AuthProvider";
import { LoadingSpinner } from "@components/LoadingSpinner";
import { PageWrapper } from "@components/PageWrapper";
import { useToasts } from "@components/Toasts";
import { VoteTitleSection } from "@components/VoteTitleSection";
import { usePoll } from "@hooks/polls";
import { usePageIsLoading } from "@hooks/usePageIsLoading";
import { useCreateVote } from "@hooks/votes";
import { newVoteRequestSchema } from "@utils/dataSchemas";
import { isRankedChoice } from "@utils/pollTypes";
import { reportError } from "@utils/sentry";
import { getPollPageProps, type PollPageProps } from "@utils/serverData";
import { hasVotedInThisBrowser } from "@utils/votedPolls";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import { assert, StructError } from "superstruct";

// Separate, so that a poll only loads the voting systems it uses
const VoteFPTP = dynamic(() =>
	import("@components/VoteFPTP").then((x) => x.VoteFPTP),
);
const VoteRankedChoice = dynamic(() =>
	import("@components/VoteRankedChoice").then((x) => x.VoteRankedChoice),
);
const VoteSTAR = dynamic(() =>
	import("@components/VoteSTAR").then((x) => x.VoteSTAR),
);

const PollPage: React.FC<PollPageProps> = (props) => {
	const authUser = useAuthUser();
	const router = useRouter();
	const pageIsLoading = usePageIsLoading();
	// @ts-expect-error
	const { pollId }: { pollId: string } = router.query;
	const { data: poll } = usePoll(pollId, props.poll);
	const { addToast } = useToasts();
	const { mutate: createVote, isPending: isLoading } = useCreateVote();
	// Checked after the page loads, because the server can't see what this browser has saved
	const [hasVoted, setHasVoted] = React.useState(false);
	React.useEffect(() => setHasVoted(hasVotedInThisBrowser(pollId)), [pollId]);
	const isRepeatVisitor = hasVoted && !authUser.isLoading && !authUser.id;
	const [firstPastThePost, setFirstPastThePost] = React.useState(
		poll?.choices[0],
	);
	const [rankedChoice, setRankedChoice] = React.useState(poll?.choices);
	const [STAR, setSTAR] = React.useState(
		poll?.choices?.map((x) => {
			return {
				choiceId: x.id,
				value: 3,
			};
		}),
	);

	const onSubmit = () => {
		const formattedFirstPastThePost = { choiceId: firstPastThePost?.id };
		const formattedRankedChoice = rankedChoice?.map((x, i) => {
			return {
				choiceId: x.id,
				order: i,
			};
		});
		const formattedData = {
			pollId: pollId,
			userId: authUser.id,
			...(poll?.votingSystems.some((x) => x.slug === "first-past-the-post") && {
				firstPastThePost: formattedFirstPastThePost,
			}),
			...(poll?.votingSystems.some((x) => isRankedChoice(x.slug)) && {
				rankedChoice: formattedRankedChoice,
			}),
			...(poll?.votingSystems.some((x) => x.slug === "STAR") && { STAR }),
		};
		try {
			assert(formattedData, newVoteRequestSchema);
			if (poll?.options.protected) {
				if (authUser.id) createVote(formattedData);
				else
					addToast(
						"This poll is protected. Please create an account to cast your vote!",
						{ appearance: "error" },
					);
			} else {
				createVote(formattedData);
			}
		} catch (error) {
			if (error instanceof StructError) {
				switch (error.key) {
					case "firstPastThePost":
						return addToast("Please select one choice.", {
							appearance: "error",
						});
					case "STAR":
					case "value":
						return addToast(
							"Please make sure all your STAR choices have values between 1 and 5.",
							{ appearance: "error" },
						);
					default:
						// Not the error itself, whose message contains what the person typed
						reportError(new Error(`Unexpected validation error: ${error.key}`));
						return addToast(
							"An unexpected error has been logged. Please try again later.",
							{ appearance: "error" },
						);
				}
			}
		}
	};

	const metadata = {
		title: `Vote: ${poll?.title}`,
		description: `Choose between: ${poll?.choices[0].choice}, ${poll?.choices[1].choice}...`,
		isPrivate: poll?.options.private,
	};

	if (isRepeatVisitor) {
		return (
			<PageWrapper metadata={metadata}>
				<main className="min-h-content bg-brand-primary page-container flex w-full justify-center">
					<div className="my-4 flex w-full max-w-4xl flex-col items-center space-y-4 sm:my-6 sm:space-y-6">
						<VoteTitleSection poll={poll} creatorName={props.creatorName} />
						<p className="text-md text-brand-primary pt-6 text-center font-normal">
							This browser has already voted on this poll.
						</p>
						<Link
							href={`/poll/${pollId}/results`}
							className="btn-primary flex items-center justify-center px-4 py-2 text-sm font-medium"
						>
							See the results
						</Link>
						<button
							type="button"
							onClick={() => setHasVoted(false)}
							className="link-brand text-sm"
						>
							Sharing this device? Vote as someone else
						</button>
					</div>
				</main>
			</PageWrapper>
		);
	}

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex w-full justify-center">
				<form className="my-4 flex w-full max-w-4xl flex-col space-y-4 sm:my-6 sm:space-y-6">
					<VoteTitleSection poll={poll} creatorName={props.creatorName} />
					{poll?.votingSystems?.some(
						(x) => x.slug === "first-past-the-post",
					) && (
						<section className="bg-brand-secondary w-full rounded-md p-4 sm:p-4">
							<VoteFPTP
								poll={poll}
								firstPastThePost={firstPastThePost}
								setFirstPastThePost={setFirstPastThePost}
							/>
						</section>
					)}
					{poll?.votingSystems?.some((x) => isRankedChoice(x?.slug)) && (
						<section className="bg-brand-secondary w-full rounded-md p-4 sm:p-4">
							<VoteRankedChoice
								poll={poll}
								rankedChoice={rankedChoice}
								setRankedChoice={setRankedChoice}
							/>
						</section>
					)}
					{poll?.votingSystems?.some((x) => x?.slug === "STAR") && (
						<section className="bg-brand-secondary w-full rounded-md p-4 sm:p-4">
							<VoteSTAR poll={poll} STAR={STAR} setSTAR={setSTAR} />
						</section>
					)}
					<button
						type="button"
						onClick={onSubmit}
						disabled={isLoading || pageIsLoading || authUser.isLoading}
						className="btn-primary flex items-center justify-center px-4 py-2 text-sm font-medium"
					>
						Vote
						{isLoading && <LoadingSpinner />}
					</button>
				</form>
			</main>
		</PageWrapper>
	);
};

export const getServerSideProps = getPollPageProps;

export default PollPage;
