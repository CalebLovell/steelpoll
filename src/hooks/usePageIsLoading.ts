import * as React from 'react';

import { useRouter } from 'next/router';

export const usePageIsLoading = () => {
	const [pageIsLoading, setPageIsLoading] = React.useState(false);
	const router = useRouter();

	React.useEffect(() => {
		const onStart = () => setPageIsLoading(true);
		const onEnd = () => setPageIsLoading(false);

		router.events.on(`routeChangeStart`, onStart);
		router.events.on(`routeChangeComplete`, onEnd);
		router.events.on(`routeChangeError`, onEnd);

		// `off` only removes the exact function that was passed to `on`
		return () => {
			router.events.off(`routeChangeStart`, onStart);
			router.events.off(`routeChangeComplete`, onEnd);
			router.events.off(`routeChangeError`, onEnd);
		};
	}, [router.events]);

	return pageIsLoading;
};
