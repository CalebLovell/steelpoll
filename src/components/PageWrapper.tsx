import { Footer } from "@components/Footer";
import { useGlobalState } from "@components/GlobalProvider";
import { Header } from "@components/Header";
import { MobileMenu } from "@components/MobileMenu";
import Head from "next/head";
import { useRouter } from "next/router";
import PlausibleProvider from "next-plausible";

const IMAGE = "https://www.steelpoll.com/og-image.png";

interface Props {
	metadata?: {
		title?: string;
		description?: string;
		// Asks search engines to leave the page out
		isPrivate?: boolean;
	};
	children?: React.ReactNode;
}

export const PageWrapper: React.FC<Props> = ({ metadata, children }) => {
	const { mobileNavOpen } = useGlobalState();
	const router = useRouter();

	const defaultMetadata = {
		title: "SteelPoll",
		description: "Create polls and get robust results instantly",
		...metadata,
	};
	const { title, description, isPrivate } = defaultMetadata;
	// Without anything a link might have added, such as ?utm_source
	const url = `https://www.steelpoll.com${router.asPath.split(/[?#]/)[0]}`;

	return (
		<>
			<PlausibleProvider domain="steelpoll.com">
				<Head>
					<title>{title}</title>
					<meta name="description" content={description} />
					<meta property="og:title" content={title} />
					<meta property="og:description" content={description} />
					<meta property="og:url" content={url} />
					<link rel="canonical" href={url} />
					<meta property="og:site_name" content="SteelPoll" />
					<meta property="og:type" content="website" />
					<meta property="og:image" content={IMAGE} />
					<meta property="og:image:width" content="1200" />
					<meta property="og:image:height" content="630" />
					<meta property="og:image:type" content="image/png" />
					<meta name="twitter:card" content="summary_large_image" />
					<meta name="twitter:site" content="@Caleb__Lovell" />
					<meta name="twitter:title" content={title} />
					<meta name="twitter:image" content={IMAGE} />
					<meta name="twitter:description" content={description} />
					<meta name="twitter:image:alt" content="SteelPoll" />
					{isPrivate && <meta name="robots" content="noindex" />}
				</Head>
			</PlausibleProvider>
			<Header />
			{mobileNavOpen ? <MobileMenu /> : null}
			{children}
			<Footer />
		</>
	);
};
