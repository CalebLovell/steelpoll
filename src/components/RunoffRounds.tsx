import type { RunoffRound } from "@utils/calculateResults";
import type { Poll } from "@utils/pollTypes";

export const RunoffRounds = ({
	rounds,
	poll,
}: {
	rounds: RunoffRound[];
	poll: Poll;
}) => {
	const getName = (choiceId: number) =>
		poll.choices.find((x) => x.id === choiceId)?.choice;

	return (
		<div className="mt-4">
			<h3 className="text-md text-brand-primary mb-2 font-semibold">
				How the runoff went
			</h3>
			<ol className="space-y-2">
				{rounds.map((round, i) => (
					<li
						// biome-ignore lint/suspicious/noArrayIndexKey: a round is its position, and rounds never move
						key={i}
						className="bg-brand-primary text-brand-primary rounded-md p-3 text-sm"
					>
						<span className="font-semibold">Round {i + 1}:</span>{" "}
						{round.votes
							.map((x) => `${getName(x.choiceId)} (${x.count})`)
							.join(", ")}
						{round.eliminated.length > 0 && (
							<span className="text-brand-secondary block">
								Eliminated: {round.eliminated.map(getName).join(", ")}
							</span>
						)}
					</li>
				))}
			</ol>
		</div>
	);
};
