import { PageWrapper } from "@components/PageWrapper";
import Link from "next/link";

export const ErrorMessage = ({
	title,
	message,
}: {
	title: string;
	message: string;
}) => (
	<PageWrapper
		metadata={{ title: `${title} - SteelPoll`, description: message }}
	>
		<main className="bg-brand-primary min-h-content page-container flex flex-col items-center justify-center space-y-6 text-center">
			<h1 className="text-brand-primary text-4xl">{title}</h1>
			<p className="text-brand-primary text-xl">{message}</p>
			<div className="flex space-x-3">
				<Link href="/" className="btn-primary px-4 py-2 text-sm font-medium">
					Go Home
				</Link>
				<Link
					href="/polls"
					className="btn-secondary px-4 py-2 text-sm font-medium"
				>
					Explore Polls
				</Link>
			</div>
		</main>
	</PageWrapper>
);
