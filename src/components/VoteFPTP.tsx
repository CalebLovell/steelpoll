import { RadioGroup } from "@headlessui/react";

import {
	ChartPieIcon,
	ClipboardDocumentCheckIcon,
	ClipboardDocumentIcon,
} from "@heroicons/react/20/solid";
import type { Choice, Poll } from "@utils/pollTypes";
import Link from "next/link";
import { useRouter } from "next/router";
import * as React from "react";
import CopyToClipboard from "react-copy-to-clipboard";

function classNames(...classes: string[]) {
	return classes.filter(Boolean).join(" ");
}

export const VoteFPTP = ({
	poll,
	firstPastThePost,
	setFirstPastThePost,
}: {
	poll: Poll | undefined;
	firstPastThePost: Choice | undefined;
	setFirstPastThePost: (choice: Choice) => void;
}) => {
	const [copied, setCopied] = React.useState(false);
	const router = useRouter();
	// @ts-expect-error
	const { pollId }: { pollId: string } = router.query;

	return (
		<>
			<RadioGroup value={firstPastThePost} onChange={setFirstPastThePost}>
				<div className="mb-2 text-center">
					<RadioGroup.Label className="text-brand-primary text-lg font-medium sm:text-2xl">
						First Past The Post (Winner Take All) Voting
					</RadioGroup.Label>
				</div>
				<p className="text-md text-brand-secondary mb-4 text-center font-normal">
					Select one of the available choices. Whichever has the most votes will
					win!
				</p>
				<div className="bg-brand-primary mt-2 divide-y divide-gray-300 border border-gray-300 dark:divide-gray-700 dark:border-gray-700">
					{poll?.choices?.map((choice, i) => (
						<RadioGroup.Option
							key={choice.id}
							value={choice}
							className={({ checked }) =>
								classNames(
									i === 0 ? "" : "",
									i === poll?.choices?.length - 1 ? "" : "",
									checked ? "bg-indigo-100 dark:bg-gray-700" : "",
									"relative p-4 flex cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-blue",
								)
							}
						>
							{({ checked }) => (
								<div className="flex space-x-4">
									<div className="flex items-center">
										<span
											className={classNames(
												checked
													? "bg-brand-blue border-white dark:border-gray-700 outline-hidden ring-2 ring-offset-1 ring-brand-blue dark:ring-offset-gray-700"
													: "border-gray-500",
												"h-4 w-4 mt-0.5 cursor-pointer rounded-full border flex items-center justify-center",
											)}
											aria-hidden="true"
										>
											<span
												className={classNames(
													checked ? "bg-white dark:bg-gray-700" : "",
													"rounded-full w-1.5 h-1.5",
												)}
											/>
										</span>
									</div>
									<div className="flex flex-col">
										<RadioGroup.Label
											as="span"
											className={classNames(
												checked ? "text-brand-primary" : "text-brand-primary",
												"block text-sm font-medium",
											)}
										>
											{choice?.choice}
										</RadioGroup.Label>
									</div>
								</div>
							)}
						</RadioGroup.Option>
					))}
				</div>
			</RadioGroup>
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
		</>
	);
};
