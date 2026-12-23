import type { StorybookConfig } from '@storybook/svelte-vite';

const astroStorybook = { title: 'Astro', url: 'http://localhost:6007' };

/**
 * Whether a Storybook answers at `url` within three seconds. One that answers with an error counts
 * too. Its error, or that it did not answer in time, is printed here, because the sidebar only says
 * that there are no stories.
 */
async function isRunning(url: string): Promise<boolean> {
	const index = `${url}/index.json`;

	try {
		const response = await fetch(index, { signal: AbortSignal.timeout(3_000) });

		if (!response.ok) {
			console.warn(`${index} answered ${response.status}: ${await response.text()}`);
		}

		return true;
	} catch (error) {
		if (error instanceof Error && error.name === 'TimeoutError') {
			console.warn(`${index} did not answer within three seconds, so it is left out.`);
		}

		return false;
	}
}

/**
 * The other Storybooks to show in the sidebar. Storybook checks refs only when it starts, and shows
 * one that did not answer then as an error until it is restarted. So the Astro Storybook is listed
 * only if it is already running.
 */
const runningRefs = async (
	_: unknown,
	{ configType }: { configType?: 'DEVELOPMENT' | 'PRODUCTION' }
): Promise<Record<string, typeof astroStorybook>> =>
	configType === 'DEVELOPMENT' && (await isRunning(astroStorybook.url))
		? { astro: astroStorybook }
		: {};

/** Svelte CSF is built into the Svelte frameworks since Storybook 11; the addon must not be listed. */
const config: StorybookConfig = {
	stories: ['../stories/**/*.stories.svelte'],
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs', '@storybook/addon-vitest'],
	framework: '@storybook/svelte-vite',
	refs: runningRefs
};

export default config;
