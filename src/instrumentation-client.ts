import * as Sentry from '@sentry/nextjs';

import { SIGNUP_CHECK_PATH } from '@utils/signupCheck';
import { initBotId } from 'botid/client/core';
import { sentryOptions } from '@utils/sentry';

// Sent through our own server, because ad blockers block requests to Sentry
Sentry.init({ ...sentryOptions, tunnel: true });

// Every path that calls checkBotId on the server must be listed here
initBotId({ protect: [{ path: SIGNUP_CHECK_PATH, method: `POST` }] });
