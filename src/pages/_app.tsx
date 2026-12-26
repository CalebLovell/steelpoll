import '../styles/global.css';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AppProps } from 'next/app';
import { AuthProvider } from '@components/AuthProvider';
import { GlobalProvider } from '@components/GlobalProvider';
import { ThemeProvider } from 'next-themes';
import { ToastProvider } from '@components/Toasts';

const logError = (error: Error) => console.log(error.message);

const queryClient = new QueryClient({
	queryCache: new QueryCache({ onError: logError }),
	mutationCache: new MutationCache({ onError: logError }),
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 60 * 8,
		},
	},
});

const MyApp = ({ Component, pageProps }: AppProps) => {
	return (
		<ThemeProvider attribute='class'>
			<QueryClientProvider client={queryClient}>
				<AuthProvider>
					<GlobalProvider>
						<ToastProvider>
							<Component {...pageProps} />
						</ToastProvider>
					</GlobalProvider>
				</AuthProvider>
			</QueryClientProvider>
		</ThemeProvider>
	);
};

export default MyApp;
