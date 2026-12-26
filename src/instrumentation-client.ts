import * as Sentry from '@sentry/nextjs';

import { SIGNUP_CHECK_PATH } from '@utils/signupCheck';
import { initBotId } from 'botid/client/core';

Sentry.init({
	dsn: `https://efa1290915604f23b12e56c17569512c@o749062.ingest.sentry.io/5791314`,
	sampleRate: 0.2,
});

// Every path that calls checkBotId on the server must be listed here
initBotId({ protect: [{ path: SIGNUP_CHECK_PATH, method: `POST` }] });
