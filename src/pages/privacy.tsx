import { PageWrapper } from "@components/PageWrapper";

const PrivacyPage = () => {
	const metadata = {
		title: "Privacy Policy - SteelPoll",
		description: "Learn about how SteelPoll protects your privacy",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="bg-brand-primary min-h-content page-container flex items-center justify-center">
				<section className="bg-brand-secondary my-4 max-w-2xl space-y-4 rounded-lg p-4 sm:p-8">
					<h1 className="text-brand-primary text-3xl font-semibold">
						Privacy Policy
					</h1>
					<p className="text-md text-brand-secondary">
						SteelPoll is built to be completely private by default. I do not
						store any of your data except what you explicitly give me. SteelPoll
						opts out of Google fingerprinting and uses no tracking cookies to
						collect data.
					</p>
					<p className="text-md text-brand-secondary">
						Visits are counted anonymously with Plausible. If something breaks,
						a report of the error is sent to Sentry so that I can fix it. It
						says what went wrong and on which page and browser, but not who you
						are. When you sign up with an email address, Vercel, which hosts
						SteelPoll, checks your browser to make sure you are not a bot.
					</p>
					<p className="text-md text-brand-secondary">
						The only data that is associated to you in any way is all viewable
						from the account screen. From there, you can also delete your
						account at any time. Your account and your polls, including their
						votes, will be gone forever! Votes you cast on other people&apos;s
						polls will still be counted, but will no longer be linked to you.
					</p>
					<h2 className="text-brand-primary text-xl">Cookies</h2>
					<p className="text-md text-brand-secondary">
						The only cookies used are essential session cookies for
						authorization and authentication. If you create an account with
						SteelPoll, these will be used to help you log in and to create
						user-restricted polls.
					</p>
					<h3 className="text-brand-primary text-xl">Contact</h3>
					<p className="text-md text-brand-secondary">
						If you have any questions about this privacy policy, you can contact
						me at caleblovell1@gmail.com.
					</p>
				</section>
			</main>
		</PageWrapper>
	);
};

export default PrivacyPage;
