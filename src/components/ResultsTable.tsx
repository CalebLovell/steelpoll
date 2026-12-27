import { StarIcon } from "@heroicons/react/20/solid";
import type { PollResults } from "@utils/calculateResults";
import { createChoiceColors } from "@utils/chartColors";
import type { Poll } from "@utils/pollTypes";

interface Props {
	results: PollResults;
	poll: Poll;
}

export const ResultsTable: React.FC<Props> = ({ results, poll }) => {
	const createColor = createChoiceColors(results.votes.map((d) => d.choiceId));
	return (
		<table className="bg-brand-primary max-w-2xl min-w-full divide-y divide-gray-500 rounded-lg md:w-full md:max-w-none md:min-w-min dark:divide-gray-700">
			<thead>
				<tr>
					<th
						scope="col"
						className="border-brand text-brand-secondary border-r px-3 py-3 text-left text-xs font-medium tracking-wider uppercase sm:px-4"
					>
						#
					</th>
					<th
						scope="col"
						className="text-brand-secondary px-3 py-3 text-left text-xs font-medium tracking-wider uppercase sm:px-4"
					>
						Choice
					</th>
					<th
						scope="col"
						className="text-brand-secondary px-3 py-3 text-left text-xs font-medium tracking-wider uppercase sm:px-4"
					>
						Vote Percent
					</th>
				</tr>
			</thead>
			<tbody className="divide-y divide-gray-500 dark:divide-gray-700">
				{[...results.votes]
					.sort((a, b) => b?.value - a?.value)
					.map((vote) => {
						const isWinner = results?.winners?.includes(vote.choiceId);
						const color = createColor(vote.choiceId);
						return (
							<tr key={vote.choiceId}>
								<td className="text-brand-primary flex items-center px-3 py-3 text-sm font-medium sm:px-4">
									<span
										aria-hidden="true"
										className="mr-2 h-3 w-3 rounded-full"
										style={{ backgroundColor: color }}
									/>
									{vote.choiceId + 1}
								</td>
								<td className="border-brand text-brand-primary border-l px-3 py-3 text-sm font-medium sm:px-4">
									{
										poll?.choices?.find((x) => x.id === Number(vote.choiceId))
											?.choice
									}
								</td>
								<td className="text-brand-primary flex items-center justify-between px-3 py-3 text-sm font-medium sm:px-4">
									{(vote?.value * 100).toFixed(1)}%
									{isWinner && (
										<StarIcon className="ml-2 h-5 w-5 text-amber-500" />
									)}
								</td>
							</tr>
						);
					})}
			</tbody>
		</table>
	);
};
