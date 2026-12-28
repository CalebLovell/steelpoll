import { LockClosedIcon, LockOpenIcon } from "@heroicons/react/20/solid";

import type { Poll } from "@utils/pollTypes";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const VoteTitleSection = ({
	poll,
	creatorName,
}: {
	poll: Poll | null | undefined;
	creatorName: string | null;
}) => {
	const time = poll?.createdAt ? dayjs(poll?.createdAt).fromNow() : "";

	return (
		<div>
			<h1 className="text-brand-primary text-center text-3xl font-medium">
				{poll?.title}
				<span
					className="inline-flex items-center"
					title={poll?.options?.protected ? "Users Only" : "Open To All"}
				>
					{poll?.options?.protected ? (
						<LockClosedIcon className="ml-2 h-6 w-6" aria-hidden="true" />
					) : (
						<LockOpenIcon className="ml-2 h-6 w-6" aria-hidden="true" />
					)}
				</span>
			</h1>
			<h2 className="text-brand-primary mt-2 text-center text-base font-normal">
				{poll?.description}
			</h2>
			<p className="text-brand-secondary mt-2 text-center text-base">
				Poll created by {creatorName || "Anonymous"} {time}
			</p>
		</div>
	);
};
