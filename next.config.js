/* eslint-disable @typescript-eslint/no-require-imports */
const { withSentryConfig } = require(`@sentry/nextjs/config`);

const nextConfig = {};

module.exports = withSentryConfig(nextConfig, {
	org: `caleb-lovell`,
	project: `steelpoll`,
	silent: true,
	telemetry: false,
	// A failed source map upload (e.g. an expired auth token) should not block a deploy
	errorHandler: error => console.warn(`Sentry: ${error.message}`),
});
