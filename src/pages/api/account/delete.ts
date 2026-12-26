import { NextApiRequest, NextApiResponse } from 'next';

import { auth } from '@utils/firebaseAdmin';
import { deleteUserData } from '@utils/deleteAccount';
import { withSentry } from '@sentry/nextjs';

const RECENT_LOGIN_SECONDS = 60 * 5;

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	if (req.method !== `POST`) {
		res.setHeader(`Allow`, `POST`);
		return res.status(405).json({ error: `Method not allowed.` });
	}

	// The token is sent in a header rather than read from the cookie, so another website can't trigger this
	const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
	const user = token ? await auth.verifyIdToken(token, true).catch(() => null) : null;
	if (!user) return res.status(401).json({ error: `Please log in again to delete your account.` });

	if (Date.now() / 1000 - user.auth_time > RECENT_LOGIN_SECONDS) {
		return res.status(403).json({
			error: `For your security, please log out and log back in, then delete your account within a few minutes.`,
		});
	}

	// The login goes last, so that if anything fails the user can still log in and try again
	await deleteUserData(user.uid);
	await auth.deleteUser(user.uid);
	return res.status(200).json({ success: true });
};

export default withSentry(handler);
