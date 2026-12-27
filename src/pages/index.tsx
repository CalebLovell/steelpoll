import { PageWrapper } from "@components/PageWrapper";
import {
	ArchiveBoxIcon,
	ChartPieIcon,
	CheckIcon,
	PencilIcon,
	ShareIcon,
} from "@heroicons/react/20/solid";
import Link from "next/link";

const HomePage = () => {
	const instructions = [
		{
			name: "Create a Poll",
			description:
				"Choose between three types of polls depending on your needs",
			icon: PencilIcon,
		},
		{
			name: "Share It",
			description:
				"Copy and paste your unique poll URL and share it with your friends",
			icon: ShareIcon,
		},
		{
			name: "Cast Your Vote",
			description:
				"Use our simple, intuitive voting system to submit your opinion",
			icon: ArchiveBoxIcon,
		},
		{
			name: "Get Live Results",
			description:
				"Watch the results update in real-time as your friends cast their votes",
			icon: ChartPieIcon,
		},
	];

	const features = [
		{
			name: "Tracking Free",
			description: "Absolutely no tracking or selling of your data",
		},
		{
			name: "Blazing Fast",
			description: "SteelPoll was built with maximum speed in mind",
		},
		{
			name: "Control of Your Data",
			description:
				"Sick of this site? Completely delete your account whenever you want from the account tab",
		},
		{
			name: "Easy to Use",
			description:
				"SteelPoll makes creating and sharing polls as simple as possible",
		},
		{
			name: "Secure",
			description:
				"Create polls that are open to anyone or restricted to registered accounts only",
		},
		{
			name: "Private",
			description:
				"Create private polls only viewable by sharing your unique url",
		},
		{
			name: "Fully Accessible",
			description:
				"Built with keyboard only users and screen readers considered from the start",
		},
		{
			name: "Mobile Responsive",
			description: "Works on your phone, tablet or computer",
		},
	];

	const metadata = {
		title: "SteelPoll",
		description: "Create polls and get robust results instantly",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="bg-brand-primary page-container flex w-full flex-col items-center text-center">
				<section className="min-h-content flex flex-col justify-center space-y-8 pt-2">
					<h1 className="text-brand-primary text-4xl font-extrabold sm:text-5xl md:text-6xl">
						<span className="text-brand-primary">Create a </span>
						<span className="text-brand-steelDark dark:text-brand-steelLight">
							Steel
						</span>
						<span className="text-brand-gradient">Poll </span>
						<span className="text-brand-primary">in Seconds</span>
					</h1>
					<p className="text-brand-secondary mx-auto max-w-md text-base sm:text-lg md:max-w-3xl md:text-xl">
						Like a straw poll, but with more robust results. Discover the
						consensus answer to your question, or simply the most popular. No
						account or payment needed!
					</p>
					<div className="flex flex-col sm:flex-row sm:justify-center">
						<Link
							href="/create"
							className="btn-primary px-8 py-3 text-base font-medium md:px-10 md:py-4 md:text-lg"
						>
							Create a Poll
						</Link>
						<Link
							href="/polls"
							className="btn-secondary mt-3 px-8 py-3 text-base font-medium sm:mt-0 sm:ml-3 md:px-10 md:py-4 md:text-lg"
						>
							Explore Polls
						</Link>
					</div>
				</section>
				<section className="mb-20 flex max-w-6xl flex-col justify-center lg:mb-32 xl:mb-48">
					<h2 className="text-brand-accent text-lg font-semibold tracking-wider uppercase">
						How it works
					</h2>
					<p className="text-brand-primary mt-2 text-4xl font-extrabold tracking-tight sm:text-4xl">
						A Fun Way to Create Polls
					</p>
					<p className="text-brand-secondary mx-auto mt-5 max-w-prose text-xl">
						Create and share your poll, then watch the results roll in and
						update in real-time!
					</p>
					<div className="mt-12 grid grid-cols-1 gap-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
						{instructions.map((instruction) => (
							<div
								key={instruction.name}
								className="bg-brand-secondary relative rounded-lg px-6 pt-6 pb-8"
							>
								<div className="bg-brand-gradient absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 transform rounded-md p-3 shadow-lg">
									<instruction.icon
										className="h-6 w-6 text-white"
										aria-hidden="true"
									/>
								</div>
								<h3 className="text-brand-primary mt-8 text-lg font-medium tracking-tight">
									{instruction.name}
								</h3>
								<p className="text-brand-secondary mt-5 text-base">
									{instruction.description}
								</p>
							</div>
						))}
					</div>
				</section>
				<section className="mb-20 flex max-w-6xl flex-col justify-center lg:mb-32 xl:mb-48">
					<div className="mx-auto max-w-3xl text-center">
						<h3 className="text-brand-primary text-3xl font-extrabold">
							Why Choose SteelPoll?
						</h3>
						<p className="text-brand-secondary mt-4 text-lg">
							More robust, private polling than any alternatives, all for free!
						</p>
					</div>
					<dl className="mt-6 space-y-10 sm:mt-12 sm:grid sm:grid-cols-2 sm:space-y-0 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4 lg:gap-x-8">
						{features.map((feature) => (
							<div key={feature.name} className="relative">
								<CheckIcon
									className="absolute h-6 w-6 text-emerald-500"
									aria-hidden="true"
								/>
								<dt className="text-brand-primary text-lg leading-6 font-medium">
									{feature.name}
								</dt>
								<dd className="text-brand-secondary mt-2 text-base md:mt-5">
									{feature.description}
								</dd>
							</div>
						))}
					</dl>
				</section>
			</main>
		</PageWrapper>
	);
};

export default HomePage;
