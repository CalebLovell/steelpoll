import {
	ChartPieIcon,
	ClipboardDocumentCheckIcon,
	ClipboardDocumentIcon,
} from "@heroicons/react/20/solid";
import type { Poll } from "@utils/pollTypes";
import type { STARBallot } from "@utils/voteTypes";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import CopyToClipboard from "react-copy-to-clipboard";

export const VoteSTAR = ({
	poll,
	STAR,
	setSTAR,
}: {
	poll: Poll | undefined;
	STAR: STARBallot | undefined;
	setSTAR: (ballot: STARBallot | undefined) => void;
}) => {
	const [copied, setCopied] = React.useState(false);
	const router = useRouter();
	// @ts-expect-error
	const { pollId }: { pollId: string } = router.query;

	const setScore = (index: number, value: number) =>
		setSTAR(STAR?.map((x, i) => (i === index ? { ...x, value } : x)));

	return (
		<div>
			<p className="text-brand-primary mb-2 text-center text-lg font-medium sm:text-2xl">
				Score Then Automatic Runoff (STAR) Voting
			</p>
			<p className="text-md text-brand-secondary mb-4 text-center font-normal">
				Assign each choice a value from 1 to 5. 1 is the lowest score, 5 is the
				highest. All the votes will be added together. The top two choices will
				participate in an instant runoff round, where the option that more
				voters preferred between those two will become the winner!
			</p>
			<ul className="divide-y divide-gray-300 border border-gray-300 dark:divide-gray-700 dark:border-gray-700">
				{poll?.choices?.map((choice, i) => (
					<li
						key={choice?.id}
						className="bg-brand-primary flex items-center space-x-4 p-4"
					>
						<select
							className="bg-brand-secondary text-brand-primary w-20 rounded-md border-gray-300 dark:border-gray-700"
							id={`choice-${i + 1}`}
							name={`choice-${i + 1}`}
							value={STAR ? STAR[i]?.value : 3}
							onChange={(e) => setScore(i, Number(e.target.value))}
						>
							{[1, 2, 3, 4, 5].map((score) => (
								<option key={score} value={score}>
									{score}
								</option>
							))}
						</select>
						<label htmlFor={`choice-${i + 1}`} className="text-brand-primary">
							{choice?.choice}
						</label>
					</li>
				))}
			</ul>
			<div className="mt-4 flex flex-col justify-end md:flex-row">
				<Link
					href={`/poll/${pollId}/results`}
					className="btn-primary flex items-center justify-center px-4 py-1 text-center text-sm font-normal"
				>
					View Results
					<ChartPieIcon
						className="ml-2 h-5 w-5 text-white sm:h-4 sm:w-4"
						aria-hidden="true"
					/>
				</Link>
				<CopyToClipboard text={`https://www.steelpoll.com/poll/${pollId}`}>
					<button
						type="button"
						onClick={() => setCopied(true)}
						className="btn-primary mt-2 flex items-center justify-center px-4 py-1 text-center text-sm font-normal md:mt-0 md:ml-3"
					>
						<span className="block">Copy Link</span>
						{copied ? (
							<ClipboardDocumentCheckIcon
								className="ml-2 h-5 w-5 text-white sm:h-4 sm:w-4"
								aria-hidden="true"
							/>
						) : (
							<ClipboardDocumentIcon
								className="ml-2 h-5 w-5 text-white sm:h-4 sm:w-4"
								aria-hidden="true"
							/>
						)}
					</button>
				</CopyToClipboard>
			</div>
		</div>
	);
};
