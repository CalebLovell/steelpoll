import { PageWrapper } from "@components/PageWrapper";
import { Polls } from "@components/Polls";
import type { Poll } from "@utils/pollTypes";
import { getRecentPublicPolls } from "@utils/serverData";

const PollsPage: React.FC<{ polls: Poll[] }> = ({ polls }) => {
	const metadata = {
		title: "Explore Polls - SteelPoll",
		description: "View the most recently created polls",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex justify-center">
				<div className="flex w-full max-w-7xl flex-col">
					<h1 className="text-brand-primary mt-4 py-3 text-center text-3xl font-bold">
						Explore Polls
					</h1>
					<Polls polls={polls} />
				</div>
			</main>
		</PageWrapper>
	);
};

export const getStaticProps = async () => {
	const polls = await getRecentPublicPolls();

	return {
		props: {
			polls,
		},
		revalidate: 60 * 10, // 10 minutes
	};
};

export default PollsPage;
