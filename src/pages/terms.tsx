import { PageWrapper } from "@components/PageWrapper";

const TermsPage = () => {
	const metadata = {
		title: "Terms of Use - SteelPoll",
		description: "Learn about the rules for using SteelPoll",
	};
	return (
		<PageWrapper metadata={metadata}>
			<main className="bg-brand-primary min-h-content page-container flex items-center justify-center">
				<div className="bg-brand-secondary my-4 max-w-2xl space-y-4 rounded-lg p-4 sm:p-8">
					<h1 className="text-brand-primary text-3xl font-semibold">
						Terms of Use
					</h1>
					<p className="text-md text-brand-secondary">
						SteelPoll is an open-source, personal project. Please follow basic
						rules of human decency when using this site.
					</p>
					<h2 className="text-brand-primary text-xl">Rules</h2>
					<p className="text-md text-brand-secondary">
						Do not use this site to attack or harass people. Do not create polls
						that are associated with any illegal, abusive, or hateful behavior.
					</p>
					<p className="text-md text-brand-secondary">
						Do not spam the database by creating fake polls, or voting
						repeatedly on the same poll for no reason. I do not want to have to
						rate limit anything, but I will if it becomes necessary.
					</p>
					<p className="text-md text-brand-secondary">
						I reserve the right to ban service to anyone breaking these rules,
						or otherwise engaging in behavior that breaks the spirit of the
						rules.
					</p>
					<h3 className="text-brand-primary text-xl">Contact</h3>
					<p className="text-md text-brand-secondary">
						If you have any questions about these terms of use, you can contact
						me at caleblovell1@gmail.com.
					</p>
				</div>
			</main>
		</PageWrapper>
	);
};

export default TermsPage;
