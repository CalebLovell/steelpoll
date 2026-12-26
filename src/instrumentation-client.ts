import * as Sentry from '@sentry/nextjs';

import { sentryOptions } from '@utils/sentry';

Sentry.init(sentryOptions);
