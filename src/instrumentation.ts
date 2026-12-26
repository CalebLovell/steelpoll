import * as Sentry from '@sentry/nextjs';

export const register = () => {
	Sentry.init({
		dsn: `https://efa1290915604f23b12e56c17569512c@o749062.ingest.sentry.io/5791314`,
		sampleRate: 0.2,
	});
};

export const onRequestError = Sentry.captureRequestError;
