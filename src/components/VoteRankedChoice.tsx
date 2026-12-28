import {
	DragDropContext,
	Draggable,
	Droppable,
	type DropResult,
} from "@hello-pangea/dnd";
import {
	ChartPieIcon,
	ClipboardDocumentCheckIcon,
	ClipboardDocumentIcon,
} from "@heroicons/react/20/solid";
import { Bars3Icon } from "@heroicons/react/24/outline";
import type { Choice, Poll } from "@utils/pollTypes";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import CopyToClipboard from "react-copy-to-clipboard";

export const VoteRankedChoice = ({
	poll,
	rankedChoice,
	setRankedChoice,
}: {
	poll: Poll | undefined;
	rankedChoice: Choice[] | undefined;
	setRankedChoice: (choices: Choice[]) => void;
}) => {
	const [copied, setCopied] = React.useState(false);
	const router = useRouter();
	// @ts-expect-error
	const { pollId }: { pollId: string } = router.query;

	const reorder = (result: DropResult) => {
		if (!result.destination || !rankedChoice) return;
		if (result.destination.index === result.source.index) return;
		const items = [...rankedChoice];
		const [moved] = items.splice(result.source.index, 1);
		items.splice(result.destination.index, 0, moved);
		setRankedChoice(items);
	};

	return (
		<div>
			<p className="text-brand-primary mb-2 text-center text-lg font-medium sm:text-2xl">
				Ranked Choice Voting
			</p>
			<p className="text-md text-brand-secondary mb-4 text-center font-normal">
				Rank each of the available choices from 1 to {poll?.choices.length},
				with your favorite first. The choice with the fewest votes is eliminated
				and its votes move to each voter&apos;s next choice, until one choice
				has more than half!
			</p>
			<DragDropContext onDragEnd={reorder}>
				<Droppable droppableId="ranked">
					{(droppableProvided) => (
						<div
							className="divide-y divide-gray-300 border border-gray-300 dark:divide-gray-700 dark:border-gray-700"
							{...droppableProvided.droppableProps}
							ref={droppableProvided.innerRef}
						>
							{rankedChoice?.map((choice, index) => (
								<Draggable
									key={choice.id}
									draggableId={choice.id.toString()}
									index={index}
								>
									{(draggableProvided, snapshot) => (
										<div
											ref={draggableProvided.innerRef}
											{...draggableProvided.draggableProps}
											{...draggableProvided.dragHandleProps}
											className={`focus-visible:ring-brand-blue z-10 flex items-center justify-between space-x-4 p-4 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset ${
												snapshot.isDragging
													? "bg-indigo-50 dark:bg-gray-700"
													: "bg-brand-primary"
											}`}
										>
											<div className="flex items-center space-x-4">
												<p className="text-brand-primary">{index + 1}</p>
												<p className="text-brand-primary">{choice?.choice}</p>
											</div>
											<div className="ml-auto">
												<Bars3Icon className="text-brand-primary h-5 w-5" />
											</div>
										</div>
									)}
								</Draggable>
							))}
							{droppableProvided.placeholder}
						</div>
					)}
				</Droppable>
			</DragDropContext>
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
