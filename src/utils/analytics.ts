declare global {
	interface Window {
		// Missing until the Plausible script loads, and when an ad blocker blocks it
		plausible?: (event: string) => void;
	}
}

type AnalyticsEvent = `Poll Created` | `Vote Cast` | `Account Created`;

// Counts an event in Plausible. The names match the goals in Plausible's settings for steelpoll.com, and no personal details are sent.
export const trackEvent = (name: AnalyticsEvent) => globalThis.window?.plausible?.(name);
