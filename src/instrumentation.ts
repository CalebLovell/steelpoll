import * as Sentry from '@sentry/nextjs';

import { sentryOptions } from '@utils/sentry';

export const register = () => {
	Sentry.init(sentryOptions);
};

export const onRequestError = Sentry.captureRequestError;
