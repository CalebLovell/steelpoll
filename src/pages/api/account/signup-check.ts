import { NextApiRequest, NextApiResponse } from 'next';

import { checkBotId } from 'botid/server';

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
	if (req.method !== `POST`) {
		res.setHeader(`Allow`, `POST`);
		return res.status(405).json({ error: `Method not allowed.` });
	}

	const filledTrap = !!req.body?.trap;
	// A failed check is an error rather than a refusal, so an outage doesn't turn real people away
	const { isBot } = await checkBotId({ advancedOptions: { headers: req.headers } });
	if (filledTrap || isBot) {
		console.warn(`Blocked a sign up:`, { filledTrap, isBot });
		return res.status(403).json({ error: `This looks automated.` });
	}
	return res.status(200).json({ success: true });
};

export default handler;
