import { Poll } from '@utils/pollTypes';
import { RunoffRound } from '@utils/calculateResults';

export const RunoffRounds = ({ rounds, poll }: { rounds: RunoffRound[]; poll: Poll }) => {
	const getName = (choiceId: number) => poll.choices.find(x => x.id === choiceId)?.choice;

	return (
		<div className='mt-4'>
			<h3 className='mb-2 font-semibold text-md text-brand-primary'>How the runoff went</h3>
			<ol className='space-y-2'>
				{rounds.map((round, i) => (
					<li key={i} className='p-3 text-sm rounded-md bg-brand-primary text-brand-primary'>
						<span className='font-semibold'>Round {i + 1}:</span> {round.votes.map(x => `${getName(x.choiceId)} (${x.count})`).join(`, `)}
						{round.eliminated.length > 0 && (
							<span className='block text-brand-secondary'>Eliminated: {round.eliminated.map(getName).join(`, `)}</span>
						)}
					</li>
				))}
			</ol>
		</div>
	);
};
