import { PageWrapper } from "@components/PageWrapper";
import { ResultSection } from "@components/ResultSection";
import { VoteTitleSection } from "@components/VoteTitleSection";
import { ArchiveBoxIcon } from "@heroicons/react/20/solid";
import { usePoll } from "@hooks/polls";
import { useResults } from "@hooks/votes";
import { getPollPageProps, type PollPageProps } from "@utils/serverData";
import Link from "next/link";
import { useRouter } from "next/router";
import type * as React from "react";

const ResultsPage: React.FC<PollPageProps> = (props) => {
	const router = useRouter();
	// @ts-expect-error
	const { pollId }: { pollId: string } = router.query;
	const { data: poll } = usePoll(pollId, props.poll);
	const {
		hasAnyVotes,
		data: votes,
		votesCast,
		fptpResults,
		rankedChoiceResults,
		STARResults,
	} = useResults(pollId, poll);

	const metadata = {
		title: `Results: ${poll?.title}`,
		description: "View results in real-time now",
		isPrivate: poll?.options.private,
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex w-full justify-center">
				<div className="my-4 flex w-full max-w-4xl flex-col items-center space-y-4 sm:my-6 sm:space-y-6">
					<VoteTitleSection poll={poll} creatorName={props.creatorName} />
					{hasAnyVotes === false && (
						<div className="flex flex-col justify-center">
							<p className="text-md text-brand-primary pt-6 pb-4 text-center font-normal">
								Nobody has voted on this poll yet!
							</p>
							<Link
								href={`/poll/${pollId}`}
								className="btn-primary flex items-center justify-center px-4 py-1 text-center text-sm font-normal"
							>
								Vote Now
								<ArchiveBoxIcon
									className="ml-2 h-5 w-5 text-white sm:h-4 sm:w-4"
									aria-hidden="true"
								/>
							</Link>
						</div>
					)}
					{votes && poll && fptpResults && (
						<ResultSection
							title="First Past the Post Results"
							poll={poll}
							votesCast={votesCast}
							results={fptpResults}
						/>
					)}
					{votes && poll && rankedChoiceResults && (
						<ResultSection
							title="Ranked Choice Results"
							poll={poll}
							votesCast={votesCast}
							results={rankedChoiceResults}
						/>
					)}
					{votes && poll && STARResults && (
						<ResultSection
							title="Score Then Automatic Runoff (STAR) Results"
							poll={poll}
							votesCast={votesCast}
							results={STARResults}
						/>
					)}
				</div>
			</main>
		</PageWrapper>
	);
};

export const getServerSideProps = getPollPageProps;

export default ResultsPage;
