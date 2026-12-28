import "../styles/global.css";

import { AuthProvider } from "@components/AuthProvider";
import { GlobalProvider } from "@components/GlobalProvider";
import { ToastProvider } from "@components/Toasts";
import {
	MutationCache,
	QueryCache,
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query";
import { reportError } from "@utils/sentry";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { AppProps } from "next/app";
import Script from "next/script";
import { ThemeProvider } from "next-themes";

const queryClient = new QueryClient({
	queryCache: new QueryCache({ onError: reportError }),
	mutationCache: new MutationCache({ onError: reportError }),
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 60 * 8,
		},
	},
});

const MyApp = ({ Component, pageProps }: AppProps) => {
	return (
		<ThemeProvider attribute="class">
			<QueryClientProvider client={queryClient}>
				<AuthProvider>
					<GlobalProvider>
						<ToastProvider>
							<Component {...pageProps} />
							{process.env.NEXT_PUBLIC_VERCEL_ENV === "production" && (
								<>
									<Script
										src="https://plausible.io/js/script.js"
										data-domain="steelpoll.com"
									/>
									<SpeedInsights />
								</>
							)}
						</ToastProvider>
					</GlobalProvider>
				</AuthProvider>
			</QueryClientProvider>
		</ThemeProvider>
	);
};

export default MyApp;
