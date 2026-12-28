import {
	ArchiveBoxIcon,
	ChartPieIcon,
	LockClosedIcon,
	LockOpenIcon,
} from "@heroicons/react/20/solid";
import type { Poll } from "@utils/pollTypes";
import dayjs from "dayjs";
import Link from "next/link";

const PollCard = ({ poll }: { poll: Poll }) => {
	return (
		<li
			key={poll.id}
			className="bg-brand-secondary col-span-1 space-y-3 rounded-lg p-4 shadow-sm"
		>
			<div className="flex items-center justify-between">
				<h2
					className="text-brand-primary mr-2 truncate text-sm font-medium"
					title={poll?.title}
				>
					{poll?.title}
				</h2>
				<div
					className={`flex items-center rounded-full px-2 ${poll?.options?.protected ? "bg-blue-100" : "bg-emerald-100"}`}
				>
					<p
						className={`w-20 text-center text-sm font-medium ${poll?.options?.protected ? "text-blue-800" : "text-emerald-800"}`}
					>
						{poll?.options?.protected ? "Users Only" : "Open To All"}
					</p>
					{poll?.options?.protected ? (
						<LockClosedIcon
							className={`ml-1 h-4 w-4 ${poll?.options?.protected ? "text-blue-800" : "text-emerald-800"}`}
							aria-hidden="true"
						/>
					) : (
						<LockOpenIcon
							className={`ml-1 h-4 w-4 ${poll?.options?.protected ? "text-blue-800" : "text-emerald-800"}`}
							aria-hidden="true"
						/>
					)}
				</div>
			</div>
			<p className="text-brand-secondary truncate text-sm">{`Created on ${dayjs(poll?.createdAt).format("MMMM D, YYYY")}`}</p>
			<div className="flex justify-between">
				<Link
					href={`poll/${poll?.id}`}
					className="ring-offset-brand-white dark:ring-offset-brand-lightGrey focus:ring-brand-blue flex items-center justify-center rounded-md text-sm font-medium focus:ring-2 focus:ring-offset-4 focus:outline-hidden"
				>
					<ArchiveBoxIcon
						className="text-brand-accent h-5 w-5"
						aria-hidden="true"
					/>
					<span className="text-brand-primary hover-brand ml-3">Vote Now</span>
				</Link>
				<Link
					href={`poll/${poll?.id}/results`}
					className="ring-offset-brand-white dark:ring-offset-brand-lightGrey focus:ring-brand-blue flex items-center justify-center rounded-md text-sm font-medium focus:ring-2 focus:ring-offset-4 focus:outline-hidden"
				>
					<ChartPieIcon
						className="text-brand-accent h-5 w-5"
						aria-hidden="true"
					/>
					<span className="text-brand-primary hover-brand ml-3">
						View Results
					</span>
				</Link>
			</div>
		</li>
	);
};

export const Polls = ({ polls }: { polls: Poll[] | null | undefined }) => {
	return (
		<ul className="my-4 grid w-full grid-cols-1 gap-6 md:grid-cols-2">
			{polls?.map((poll) => (
				<PollCard key={poll.id} poll={poll} />
			))}
		</ul>
	);
};
